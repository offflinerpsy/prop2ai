import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import session from 'express-session';
import connectSessionSequelize from 'connect-session-sequelize';
import bcrypt from 'bcryptjs';
import Replicate from 'replicate';
import { JSDOM } from 'jsdom';

import { sequelize, User, Style, SiteBlock, Setting, Generation, MenuLink, ReplicateModel } from './models/index.js';
import { buildAdmin } from './admin/index.js';
import { generateDesignSuggestion } from './services/v0Client.js';

const app = express();
const port = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    // Security: only allow image MIME types
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/tiff'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.mimetype}. Only JPEG, PNG, WebP, GIF, BMP, TIFF are allowed.`));
    }
  },
});

app.use(cors());
app.use(express.json({ limit: '20mb' }));

// ─── Security: rate limiting (simple in-memory) ─────────────────
const rateLimitMap = new Map();
function rateLimit(key, maxPerMinute = 10) {
  const now = Date.now();
  const windowMs = 60_000;
  if (!rateLimitMap.has(key)) rateLimitMap.set(key, []);
  const timestamps = rateLimitMap.get(key).filter(t => now - t < windowMs);
  if (timestamps.length >= maxPerMinute) return false;
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return true;
}

// Clean rate limit map every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, times] of rateLimitMap) {
    const valid = times.filter(t => now - t < 60_000);
    if (valid.length === 0) rateLimitMap.delete(key);
    else rateLimitMap.set(key, valid);
  }
}, 300_000);

// ─── Security: validate image URLs ──────────────────────────────
const BLOCKED_URL_PATTERNS = [
  /^file:/i,
  /^ftp:/i,
  /localhost/i,
  /127\.0\.0\.\d/,
  /10\.\d+\.\d+\.\d+/,
  /192\.168\.\d+\.\d+/,
  /172\.(1[6-9]|2\d|3[01])\.\d+\.\d+/,
  /\[::1\]/,
  /0\.0\.0\.0/,
];

function isUrlSafe(url) {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) return false;
    for (const pattern of BLOCKED_URL_PATTERNS) {
      if (pattern.test(url)) return false;
    }
    return true;
  } catch {
    return false;
  }
}

// ─── Helper: Data URI from uploaded file ─────────────────────────
function toDataUri(file) {
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
}

// ─── Helper: fetch image from URL → data URI ────────────────────
async function fetchImageAsDataUri(imageUrl) {
  if (!isUrlSafe(imageUrl)) {
    throw new Error('Invalid or blocked URL. Only public HTTP/HTTPS image URLs are allowed.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const resp = await fetch(imageUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept': 'image/*,*/*;q=0.8',
      },
      redirect: 'follow',
    });

    if (!resp.ok) throw new Error(`Failed to fetch image: HTTP ${resp.status}`);

    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      throw new Error(`URL does not point to an image (got ${contentType}).`);
    }

    const arrayBuffer = await resp.arrayBuffer();
    const maxSize = 15 * 1024 * 1024;
    if (arrayBuffer.byteLength > maxSize) {
      throw new Error(`Image is too large (${(arrayBuffer.byteLength / 1024 / 1024).toFixed(1)}MB). Max 15MB.`);
    }

    const base64 = Buffer.from(arrayBuffer).toString('base64');
    return `data:${contentType};base64,${base64}`;
  } finally {
    clearTimeout(timeout);
  }
}

// ─── Helper: extract Zillow photos from listing URL ─────────────
async function extractZillowPhotos(zillowUrl) {
  // Validate it's actually a Zillow URL
  const parsed = new URL(zillowUrl);
  if (!parsed.hostname.includes('zillow.com')) {
    throw new Error('Not a valid Zillow URL.');
  }

  // Extract zpid from URL
  const zpidMatch = zillowUrl.match(/(\d+)_zpid/);
  if (!zpidMatch) {
    throw new Error('Could not extract property ID (zpid) from Zillow URL.');
  }
  const zpid = zpidMatch[1];

  // Fetch the Zillow page
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);

  try {
    const resp = await fetch(zillowUrl, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'identity',
        'Cache-Control': 'no-cache',
      },
      redirect: 'follow',
    });

    if (!resp.ok) throw new Error(`Failed to fetch Zillow page: HTTP ${resp.status}`);

    const html = await resp.text();

    // Strategy 1: Extract from __NEXT_DATA__ JSON
    const photos = [];
    const nextDataMatch = html.match(/<script\s+id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
    if (nextDataMatch) {
      try {
        const data = JSON.parse(nextDataMatch[1]);
        // Navigate to photos in the nested structure
        const findPhotos = (obj, depth = 0) => {
          if (depth > 15 || photos.length >= 50) return;
          if (!obj || typeof obj !== 'object') return;
          if (Array.isArray(obj)) {
            for (const item of obj) findPhotos(item, depth + 1);
            return;
          }
          // Look for photo objects with url/mixedSources
          if (obj.url && typeof obj.url === 'string' && obj.url.includes('zillowstatic.com')) {
            photos.push({
              url: obj.url,
              caption: obj.caption || '',
            });
          }
          if (obj.mixedSources?.jpeg) {
            const sources = obj.mixedSources.jpeg;
            // Pick the largest available
            const best = sources.reduce((a, b) => ((b.width || 0) > (a.width || 0) ? b : a), sources[0]);
            if (best?.url) {
              photos.push({
                url: best.url,
                caption: obj.caption || '',
              });
            }
          }
          for (const val of Object.values(obj)) {
            findPhotos(val, depth + 1);
          }
        };
        findPhotos(data);
      } catch (_) { /* JSON parse failed, try next strategy */ }
    }

    // Strategy 2: Extract from preloaded Apollo/Redux state
    if (photos.length === 0) {
      const scriptMatches = html.matchAll(/"(https:\/\/photos\.zillowstatic\.com\/[^"]+)"/g);
      for (const m of scriptMatches) {
        if (photos.length >= 50) break;
        const url = m[1];
        // Skip tiny thumbnails
        if (url.includes('_a.') || url.includes('_b.') || url.includes('-cc_ft_')) continue;
        if (!photos.some(p => p.url === url)) {
          photos.push({ url, caption: '' });
        }
      }
    }

    // Strategy 3: Extract from meta tags and img tags
    if (photos.length === 0) {
      const dom = new JSDOM(html);
      const doc = dom.window.document;

      // OG images
      const ogImages = doc.querySelectorAll('meta[property="og:image"]');
      ogImages.forEach(meta => {
        const url = meta.getAttribute('content');
        if (url && url.includes('zillowstatic.com')) {
          photos.push({ url, caption: 'Listing photo' });
        }
      });

      // Img tags with zillow CDN
      const imgs = doc.querySelectorAll('img[src*="zillowstatic.com"]');
      imgs.forEach(img => {
        const url = img.getAttribute('src');
        if (url && !photos.some(p => p.url === url)) {
          photos.push({ url, caption: img.getAttribute('alt') || '' });
        }
      });
    }

    // Clean URLs: strip trailing backslashes, whitespace, control chars
    for (const p of photos) {
      p.url = p.url.replace(/[\\\s]+$/g, '').trim();
    }

    // Deduplicate by URL
    const seen = new Set();
    const deduped = photos.filter(p => {
      if (!p.url || seen.has(p.url)) return false;
      seen.add(p.url);
      return true;
    });

    return {
      zpid,
      address: extractZillowAddress(html),
      photos: deduped.slice(0, 30),
    };
  } finally {
    clearTimeout(timeout);
  }
}

function extractZillowAddress(html) {
  // Try meta title or og:title
  const titleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i)
    || html.match(/<title>([^<]+)<\/title>/i);
  if (titleMatch) {
    const title = titleMatch[1].split('|')[0].split('-')[0].trim();
    if (title && title.length > 5) return title;
  }
  return 'Zillow Listing';
}

// ─── Boot sequence ───────────────────────────────────────────────
async function boot() {
  // 1. Sync database (creates tables if not exist)
  await sequelize.sync();
  console.log('✓ Database synced (SQLite → data.db)');

  // 2. Seed defaults if empty
  await seedDefaults();

  // 3. Set up AdminJS
  const admin = buildAdmin();

  const SequelizeStore = connectSessionSequelize(session.Store);
  const sessionStore = new SequelizeStore({ db: sequelize, tableName: 'sessions' });
  sessionStore.sync();

  const { default: AdminJSExpress } = await import('@adminjs/express');

  const adminRouter = AdminJSExpress.buildAuthenticatedRouter(
    admin,
    {
      authenticate: async (email, password) => {
        const user = await User.findOne({ where: { email } });
        if (user && bcrypt.compareSync(password, user.getDataValue('password'))) {
          if (user.getDataValue('role') !== 'admin') return null;
          return { email: user.getDataValue('email'), role: user.getDataValue('role'), id: user.getDataValue('id') };
        }
        return null;
      },
      cookieName: 'adminjs',
      cookiePassword: process.env.ADMIN_COOKIE_SECRET || 'super-secret-cookie-password-change-me',
    },
    null,
    {
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      secret: process.env.SESSION_SECRET || 'session-secret-change-me',
      cookie: { maxAge: 24 * 60 * 60 * 1000 },
    },
  );

  app.use(admin.options.rootPath, adminRouter);
  console.log(`✓ AdminJS mounted at ${admin.options.rootPath}`);

  // 4. Static files (after admin to avoid conflicts)
  app.use(express.static('public'));

  // ─── API Routes ──────────────────────────────────────────────

  app.get('/health', (_req, res) => {
    res.json({ ok: true, admin: '/admin' });
  });

  // ─── Public: Get active styles ───────────────────────────────
  app.get('/api/styles', async (_req, res) => {
    try {
      const styles = await Style.findAll({
        where: { isActive: true },
        order: [['order', 'ASC']],
        attributes: ['id', 'name', 'slug', 'description', 'previewImage', 'prompt', 'negativePrompt', 'guidanceScale', 'steps', 'extraParams'],
      });
      res.json(styles);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load styles.' });
    }
  });

  // ─── Public: Get visible content blocks ──────────────────────
  app.get('/api/blocks', async (_req, res) => {
    try {
      const blocks = await SiteBlock.findAll({
        where: { isVisible: true },
        order: [['section', 'ASC'], ['order', 'ASC']],
      });
      res.json(blocks);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load blocks.' });
    }
  });

  // ─── Public: Get menu links ──────────────────────────────────
  app.get('/api/menu', async (_req, res) => {
    try {
      const links = await MenuLink.findAll({
        where: { isVisible: true },
        order: [['order', 'ASC']],
      });
      res.json(links);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load menu.' });
    }
  });

  // ─── Public: Get non-secret settings ─────────────────────────
  app.get('/api/settings/public', async (_req, res) => {
    try {
      const settings = await Setting.findAll({
        where: { isSecret: false },
        attributes: ['key', 'value', 'group'],
      });
      const obj = {};
      for (const s of settings) {
        obj[s.getDataValue('key')] = s.getDataValue('value');
      }
      res.json(obj);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load settings.' });
    }
  });

  // ─── Public: Dashboard stats ─────────────────────────────────
  app.get('/api/stats', async (_req, res) => {
    try {
      const totalUsers = await User.count();
      const totalGenerations = await Generation.count();
      const completedGenerations = await Generation.count({ where: { status: 'completed' } });
      const failedGenerations = await Generation.count({ where: { status: 'failed' } });
      const activeStyles = await Style.count({ where: { isActive: true } });
      res.json({ totalUsers, totalGenerations, completedGenerations, failedGenerations, activeStyles });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load stats.' });
    }
  });

  // ─── AI Restage (dynamic model/prompt from admin) ─────────
  app.post('/api/restage', upload.single('image'), async (req, res) => {
    const startTime = Date.now();
    let generation = null;

    try {
      // ── Rate limit ──
      const clientIp = req.ip || 'unknown';
      if (!rateLimit(`restage:${clientIp}`, 5)) {
        return res.status(429).json({ error: 'Too many generation requests. Please wait a minute.' });
      }

      // ── Resolve image input (file upload | URL | base64 data URI) ──
      let imageDataUri = null;

      if (req.file) {
        imageDataUri = toDataUri(req.file);
      } else if (req.body.image_url) {
        // Image from URL
        imageDataUri = await fetchImageAsDataUri(req.body.image_url);
      } else if (req.body.image_data) {
        // Base64 data URI (from clipboard paste or Zillow)
        const data = req.body.image_data;
        if (!data.startsWith('data:image/')) {
          return res.status(400).json({ error: 'Invalid image data. Must be a data:image/... URI.' });
        }
        // Validate size
        const base64Part = data.split(',')[1] || '';
        const sizeBytes = Buffer.from(base64Part, 'base64').length;
        if (sizeBytes > 15 * 1024 * 1024) {
          return res.status(400).json({ error: 'Image is too large. Max 15MB.' });
        }
        imageDataUri = data;
      } else {
        return res.status(400).json({ error: 'Image is required. Upload a file, paste from clipboard, or provide a URL.' });
      }

      // ── Get Replicate token (DB setting → .env fallback) ──
      let token = process.env.REPLICATE_API_TOKEN;
      try {
        const dbToken = await Setting.findOne({ where: { key: 'REPLICATE_API_TOKEN' } });
        if (dbToken && dbToken.getDataValue('value') && dbToken.getDataValue('value') !== 'YOUR_TOKEN_HERE') {
          token = dbToken.getDataValue('value');
        }
      } catch (_) { /* use env fallback */ }

      if (!token || token === 'YOUR_TOKEN_HERE') {
        return res.status(500).json({ error: 'Set a valid REPLICATE_API_TOKEN in admin settings or .env.' });
      }

      const userStyleSlug = req.body.user_style || 'modern';
      const requestedModelId = req.body.model_id; // optional: allow frontend to pick model

      // ── Resolve Style from DB ──
      let styleRecord = null;
      try {
        styleRecord = await Style.findOne({
          where: { slug: userStyleSlug.toLowerCase().replace(/\s+/g, '-') },
          include: [{ model: ReplicateModel, required: false }],
        });
      } catch (_) { /* fallback below */ }

      // ── Resolve ReplicateModel ──
      // Priority: explicit model_id from frontend → style's linked model → first active model → hardcoded fallback
      let modelRecord = null;
      if (requestedModelId) {
        modelRecord = await ReplicateModel.findByPk(requestedModelId);
      } else if (styleRecord && styleRecord.ReplicateModel) {
        modelRecord = styleRecord.ReplicateModel;
      }
      if (!modelRecord) {
        // Default: always pick img2img model (best quality)
        modelRecord = await ReplicateModel.findOne({
          where: { isActive: true, category: 'img2img' },
          order: [['order', 'ASC']],
        });
      }
      if (!modelRecord) {
        modelRecord = await ReplicateModel.findOne({
          where: { isActive: true },
          order: [['order', 'ASC']],
        });
      }

      // ── Build prompt (style overrides → model defaults → hardcoded fallback) ──
      const prompt = styleRecord?.getDataValue('prompt')
        || modelRecord?.getDataValue('defaultPrompt')
        || `Modern interior design, high quality, 4k`;

      const negativePrompt = styleRecord?.getDataValue('negativePrompt')
        || modelRecord?.getDataValue('defaultNegativePrompt')
        || 'low quality, blur, watermark';

      const additionalPrompt = styleRecord?.getDataValue('additionalPrompt')
        || modelRecord?.getDataValue('defaultAdditionalPrompt')
        || 'best quality, extremely detailed';

      // ── Build generation parameters (style overrides → model defaults) ──
      const steps = styleRecord?.getDataValue('steps')
        ?? modelRecord?.getDataValue('defaultSteps')
        ?? 20;

      const guidanceScale = styleRecord?.getDataValue('guidanceScale')
        ?? modelRecord?.getDataValue('defaultGuidanceScale')
        ?? 9;

      const imageResolution = styleRecord?.getDataValue('imageResolution')
        ?? modelRecord?.getDataValue('defaultImageResolution')
        ?? 768;

      const numSamples = styleRecord?.getDataValue('numSamples')
        ?? modelRecord?.getDataValue('defaultNumSamples')
        ?? 1;

      const eta = modelRecord?.getDataValue('defaultEta') ?? 0;
      const detectResolution = modelRecord?.getDataValue('defaultDetectResolution') ?? 512;

      // ── Resolve the Replicate model identifier ──
      const replicateModelId = modelRecord?.getDataValue('replicateId')
        || 'adirik/interior-design';

      const modelCategory = modelRecord?.getDataValue('category') || 'img2img';

      // ── Build input object based on model category ──
      let input = {};

      if (modelCategory === 'controlnet') {
        // ControlNet models (jagilley/controlnet-hough, controlnet-depth2img, etc.)
        // Note: ControlNet API expects some numeric params as strings
        input = {
          image: imageDataUri,
          prompt,
          n_prompt: negativePrompt,
          a_prompt: additionalPrompt,
          num_samples: String(numSamples),
          image_resolution: String(imageResolution),
          ddim_steps: steps,
          scale: guidanceScale,
          eta,
          detect_resolution: detectResolution,
        };
      } else if (modelCategory === 'depth') {
        // FLUX Depth/Canny Pro models — use control_image instead of image
        input = {
          prompt: `${prompt}, ${additionalPrompt}`,
          control_image: imageDataUri,
          num_inference_steps: steps,
          guidance: guidanceScale > 10 ? guidanceScale : 30, // FLUX uses 1-100 scale
          output_format: 'jpg',
        };
      } else if (modelCategory === 'inpaint') {
        // FLUX Fill Pro — inpainting/selective staging
        input = {
          prompt: `${prompt}, ${additionalPrompt}`,
          image: imageDataUri,
          num_inference_steps: steps,
          guidance: guidanceScale > 10 ? guidanceScale : 30,
          output_format: 'jpg',
        };
      } else {
        // img2img models (adirik/interior-design, etc.)
        input = {
          image: imageDataUri,
          prompt,
          negative_prompt: negativePrompt,
          guidance_scale: guidanceScale,
          num_inference_steps: steps,
          prompt_strength: 0.6, // default; overridden by model extraDefaults / style extraParams
        };
      }

      // ── Merge extra params (model defaults + style overrides) ──
      try {
        const modelExtras = modelRecord?.getDataValue('extraDefaults');
        if (modelExtras) Object.assign(input, JSON.parse(modelExtras));
      } catch (_) { /* skip invalid JSON */ }
      try {
        const styleExtras = styleRecord?.getDataValue('extraParams');
        if (styleExtras) Object.assign(input, JSON.parse(styleExtras));
      } catch (_) { /* skip invalid JSON */ }

      // ── If style has a fixed seed, apply it ──
      const seed = styleRecord?.getDataValue('seed');
      if (seed != null) input.seed = seed;

      // ── Create generation log entry ──
      generation = await Generation.create({
        styleName: styleRecord?.getDataValue('name') || userStyleSlug,
        modelName: replicateModelId,
        prompt,
        negativePrompt,
        fullInput: JSON.stringify(input, null, 2),
        status: 'processing',
        styleId: styleRecord?.getDataValue('id') || null,
        modelId: modelRecord?.getDataValue('id') || null,
      });

      // ── Run Replicate ──
      const replicate = new Replicate({ auth: token });

      let runTarget = replicateModelId;
      const versionHash = modelRecord?.getDataValue('version');
      if (versionHash) {
        runTarget = `${replicateModelId}:${versionHash}`;
      }

      console.log(`🚀 Running ${runTarget} for style "${styleRecord?.getDataValue('name') || userStyleSlug}"`);
      const output = await replicate.run(runTarget, { input });

      // ── Extract output URL ──
      let outputUrl = null;

      // Replicate SDK v1.x returns FileOutput objects (extends ReadableStream)
      // with .url() and .toString() methods
      if (output && typeof output === 'object' && typeof output.url === 'function') {
        // FileOutput — get URL directly
        outputUrl = output.url().href || output.toString();
      } else if (Array.isArray(output) && output.length > 0) {
        // ControlNet models return [edge_map, result] — always take the LAST image
        // img2img models may return [result] — last is also correct
        const target = output[output.length - 1];
        if (target && typeof target === 'object' && typeof target.url === 'function') {
          outputUrl = target.url().href || target.toString();
        } else if (typeof target === 'string') {
          outputUrl = target;
        }
      } else if (typeof output === 'string') {
        outputUrl = output;
      } else if (output && typeof output === 'object') {
        outputUrl = output.output?.[0] || JSON.stringify(output);
      }

      // Handle ReadableStream (some newer Replicate models return streams)
      if (outputUrl && typeof outputUrl === 'object' && typeof outputUrl.getReader === 'function') {
        const reader = outputUrl.getReader();
        const chunks = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
        }
        // Convert stream to base64 data URI (Node.js has no URL.createObjectURL)
        const totalLength = chunks.reduce((acc, c) => acc + c.length, 0);
        const merged = new Uint8Array(totalLength);
        let offset = 0;
        for (const chunk of chunks) { merged.set(chunk, offset); offset += chunk.length; }
        outputUrl = `data:image/png;base64,${Buffer.from(merged).toString('base64')}`;
      }

      if (!outputUrl || (typeof outputUrl !== 'string')) {
        if (generation) {
          await generation.update({
            status: 'failed',
            errorMessage: `Unexpected response format: ${JSON.stringify(output).slice(0, 500)}`,
            processingTime: Date.now() - startTime,
          });
        }
        return res.status(502).json({ error: 'Replicate returned an unexpected response format.' });
      }

      if (generation) {
        await generation.update({ status: 'completed', outputUrl, processingTime: Date.now() - startTime });
      }

      console.log(`✅ Generation completed in ${Date.now() - startTime}ms`);
      return res.json({ outputUrl });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Generation failed:', message);
      if (generation) {
        await generation.update({ status: 'failed', errorMessage: message, processingTime: Date.now() - startTime });
      }
      return res.status(500).json({ error: 'Failed to generate staged image.', details: message });
    }
  });

  // ─── Public: Get active AI models ────────────────────────────
  app.get('/api/models', async (_req, res) => {
    try {
      const models = await ReplicateModel.findAll({
        where: { isActive: true },
        order: [['order', 'ASC']],
        attributes: ['id', 'name', 'slug', 'replicateId', 'category', 'description', 'costPerRun'],
      });
      res.json(models);
    } catch (err) {
      res.status(500).json({ error: 'Failed to load models.' });
    }
  });

  // ─── GET proxy for external images (Zillow CDN etc.) ──────────
  app.get('/api/proxy-image', async (req, res) => {
    try {
      const url = req.query.url;
      if (!url || typeof url !== 'string') return res.status(400).end();
      if (!isUrlSafe(url)) return res.status(400).end();

      const clientIp = req.ip || 'unknown';
      if (!rateLimit(`proxy-img:${clientIp}`, 60)) return res.status(429).end();

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15_000);
      try {
        const resp = await fetch(url, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            'Accept': 'image/*,*/*;q=0.8',
            'Referer': 'https://www.zillow.com/',
          },
          redirect: 'follow',
        });
        if (!resp.ok) return res.status(502).end();
        const ct = resp.headers.get('content-type') || 'image/jpeg';
        if (!ct.startsWith('image/')) return res.status(502).end();
        res.set('Content-Type', ct);
        res.set('Cache-Control', 'public, max-age=3600');
        res.set('Access-Control-Allow-Origin', '*');
        const buf = Buffer.from(await resp.arrayBuffer());
        if (buf.length > 20 * 1024 * 1024) return res.status(413).end();
        res.send(buf);
      } finally { clearTimeout(timeout); }
    } catch { res.status(502).end(); }
  });

  // ─── Fetch image by URL (proxy) ──────────────────────────────
  app.post('/api/fetch-image', async (req, res) => {
    try {
      const clientIp = req.ip || 'unknown';
      if (!rateLimit(`fetch-image:${clientIp}`, 20)) {
        return res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
      }

      const { url } = req.body || {};
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'Please provide an image URL.' });
      }

      if (!isUrlSafe(url)) {
        return res.status(400).json({ error: 'Invalid or blocked URL. Only public HTTP/HTTPS image URLs are allowed.' });
      }

      const dataUri = await fetchImageAsDataUri(url);

      // Return the proxied image info
      const mimeMatch = dataUri.match(/^data:([^;]+);/);
      const mime = mimeMatch?.[1] || 'image/jpeg';
      const base64Data = dataUri.split(',')[1];
      const sizeBytes = Buffer.from(base64Data, 'base64').length;

      res.json({
        dataUri,
        mime,
        size: sizeBytes,
        originalUrl: url,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch image.';
      res.status(400).json({ error: message });
    }
  });

  // ─── Zillow listing photo extraction ─────────────────────────
  app.post('/api/zillow/photos', async (req, res) => {
    try {
      const clientIp = req.ip || 'unknown';
      if (!rateLimit(`zillow:${clientIp}`, 5)) {
        return res.status(429).json({ error: 'Too many Zillow requests. Please wait a minute.' });
      }

      const { url } = req.body || {};
      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'Please provide a Zillow listing URL.' });
      }

      if (!url.includes('zillow.com')) {
        return res.status(400).json({ error: 'Not a valid Zillow URL. Please paste a link from zillow.com.' });
      }

      const result = await extractZillowPhotos(url);

      if (!result.photos.length) {
        return res.status(404).json({
          error: 'Could not extract photos from this listing. Zillow may be blocking the request. Try pasting a direct image URL instead.',
          zpid: result.zpid,
          address: result.address,
        });
      }

      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to extract Zillow photos.';
      res.status(400).json({ error: message });
    }
  });

  // ─── Design Assist (v0 API) ──────────────────────────────────
  app.post('/api/design-assist', async (req, res) => {
    try {
      const { task, currentContext } = req.body || {};
      const result = await generateDesignSuggestion({ task, currentContext });
      return res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      return res.status(500).json({ error: 'Failed to get v0 design suggestion.', details: message });
    }
  });

  // ─── Start server ────────────────────────────────────────────
  app.listen(port, () => {
    console.log(`\n🏠 AI Room Renovator running at http://localhost:${port}`);
    console.log(`🔧 Admin panel: http://localhost:${port}/admin`);
    console.log(`   Login: admin@prop2ai.com / admin123\n`);
  });
}

// ─── Seed defaults ───────────────────────────────────────────────
async function seedDefaults() {
  // Seed admin user
  const adminCount = await User.count({ where: { role: 'admin' } });
  if (adminCount === 0) {
    await User.create({
      email: 'admin@prop2ai.com',
      password: bcrypt.hashSync('admin123', 10),
      role: 'admin',
      name: 'Admin',
    });
    console.log('✓ Default admin created (admin@prop2ai.com / admin123)');
  }

  // Seed default styles
  const styleCount = await Style.count();
  if (styleCount === 0) {
    // Ensure default model exists first
    let defaultModel = await ReplicateModel.findOne({ where: { slug: 'sdxl-lightning' } });
    if (!defaultModel) {
      defaultModel = await ReplicateModel.create({
        name: 'Interior Design (adirik)',
        slug: 'sdxl-lightning',
        replicateId: 'adirik/interior-design',
        version: '76604baddc85b1b4616e1c6475eca080da339c8875bd4996705440484a6eac38',
        description: 'Realistic interior design model — redesigns rooms preserving structure. 1.8M+ runs on Replicate.',
        category: 'img2img',
        defaultPrompt: 'A modern, beautifully designed living room with elegant furniture, natural lighting, and a clean aesthetic',
        defaultNegativePrompt: 'lowres, watermark, banner, logo, contactinfo, text, deformed, blurry, blur, out of focus, out of frame, surreal, ugly, cartoon, anime, 3d render, CGI, plastic look, waxy textures, illustration, painting, sketch, floating objects, deformed furniture, impossible architecture, oversaturated, jpeg artifacts',
        defaultAdditionalPrompt: 'best quality, extremely detailed interior, photorealistic, DSLR photography, f/2.8, professional real estate listing photo, soft natural daylight, accurate shadows, straight verticals, rectilinear perspective',
        defaultSteps: 30,
        defaultGuidanceScale: 7.5,
        defaultImageResolution: 768,
        defaultNumSamples: 1,
        defaultEta: 0,
        defaultDetectResolution: 512,
        extraDefaults: JSON.stringify({
          prompt_strength: 0.6,
        }),
        costPerRun: '~$0.055',
        inputNotes: 'Params: image, prompt, negative_prompt, guidance_scale, num_inference_steps, prompt_strength (0-1), seed. No num_outputs.',
        isActive: true,
        order: 1,
      });
      console.log('✓ Default Replicate model seeded (Interior Design SDXL Lightning)');
    }

    // Also seed ControlNet models for reference
    const controlnetCount = await ReplicateModel.count({ where: { category: 'controlnet' } });
    if (controlnetCount === 0) {
      await ReplicateModel.bulkCreate([
        {
          name: 'ControlNet Hough (Lines)',
          slug: 'controlnet-hough',
          replicateId: 'jagilley/controlnet-hough',
          version: '854e8727697a057c525cdb45ab037f64ecca770a1769cc52287c2e56472a247b',
          description: 'ControlNet with M-LSD line detection — strictly preserves walls, windows, doors, and architectural lines. Best for structure-safe staging.',
          category: 'controlnet',
          defaultPrompt: 'Modern interior design, elegant furniture, natural lighting, high quality, 4k, photorealistic',
          defaultNegativePrompt: 'longbody, lowres, bad anatomy, bad hands, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality',
          defaultAdditionalPrompt: 'best quality, extremely detailed, professional interior photography',
          defaultSteps: 20,
          defaultGuidanceScale: 9,
          defaultImageResolution: 768,
          extraDefaults: JSON.stringify({ value_threshold: 0.1, distance_threshold: 0.1 }),
          costPerRun: '~$0.008',
          inputNotes: 'ControlNet MLSD. Params: image, prompt, a_prompt, n_prompt, num_samples, image_resolution, ddim_steps, scale, eta, detect_resolution, value_threshold, distance_threshold.',
          isActive: true,
          order: 10,
        },
        {
          name: 'ControlNet Depth',
          slug: 'controlnet-depth',
          replicateId: 'jagilley/controlnet-depth2img',
          description: 'ControlNet with depth estimation — preserves room depth and 3D spatial layout.',
          category: 'controlnet',
          defaultPrompt: 'Modern interior design, elegant furniture, natural lighting, high quality, 4k, photorealistic',
          defaultNegativePrompt: 'longbody, lowres, bad anatomy, bad hands, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality',
          defaultAdditionalPrompt: 'best quality, extremely detailed, professional interior photography',
          defaultSteps: 20,
          defaultGuidanceScale: 9,
          defaultImageResolution: 768,
          costPerRun: '~$0.008',
          inputNotes: 'ControlNet Depth. Params: image, prompt, a_prompt, n_prompt, num_samples, image_resolution, ddim_steps, scale, eta, detect_resolution.',
          isActive: false,
          order: 11,
        },
      ]);
      console.log('✓ ControlNet models seeded (inactive — for reference)');
    }

    // Seed FLUX premium models (top-tier from research)
    const fluxCount = await ReplicateModel.count({ where: { slug: 'flux-depth-pro' } });
    if (fluxCount === 0) {
      await ReplicateModel.bulkCreate([
        {
          name: 'FLUX Depth Pro (Premium)',
          slug: 'flux-depth-pro',
          replicateId: 'black-forest-labs/flux-depth-pro',
          description: 'FLUX.1 Depth Pro — best-in-class structure preservation via depth conditioning. 9/10 geometry fidelity. Premium quality.',
          category: 'depth',
          defaultPrompt: 'A beautifully designed modern interior with elegant furniture, natural materials, warm ambient lighting, photorealistic professional real estate photography, 8K UHD',
          defaultNegativePrompt: 'lowres, watermark, text, deformed, blurry, cartoon, anime, 3d render, CGI, plastic, illustration',
          defaultAdditionalPrompt: 'best quality, extremely detailed, DSLR, f/2.8, soft natural daylight',
          defaultSteps: 28,
          defaultGuidanceScale: 7.5,
          defaultImageResolution: 1024,
          extraDefaults: JSON.stringify({ guidance: 30, prompt_upsampling: true }),
          costPerRun: '~$0.05',
          inputNotes: 'FLUX Depth Pro. Params: prompt, control_image, guidance (1-100), num_inference_steps, prompt_upsampling, output_format. Depth-conditioned — preserves room geometry extremely well.',
          isActive: false,
          order: 2,
        },
        {
          name: 'FLUX Fill Pro (Inpainting)',
          slug: 'flux-fill-pro',
          replicateId: 'black-forest-labs/flux-fill-pro',
          description: 'FLUX.1 Fill Pro — advanced inpainting/outpainting. Best for selective staging (add/remove furniture while keeping rest pixel-perfect).',
          category: 'inpaint',
          defaultPrompt: 'Modern designer furniture, elegant decor, natural lighting, professional real estate photography',
          defaultNegativePrompt: 'lowres, watermark, text, deformed, blurry, cartoon, anime',
          defaultAdditionalPrompt: 'best quality, photorealistic, seamless blend',
          defaultSteps: 28,
          defaultGuidanceScale: 30,
          extraDefaults: JSON.stringify({ prompt_upsampling: true }),
          costPerRun: '~$0.05',
          inputNotes: 'FLUX Fill Pro. Params: prompt, image, mask, guidance (1-100), num_inference_steps, prompt_upsampling, output_format. Requires a mask image for inpainting regions.',
          isActive: false,
          order: 3,
        },
        {
          name: 'FLUX Canny Pro (Edge)',
          slug: 'flux-canny-pro',
          replicateId: 'black-forest-labs/flux-canny-pro',
          description: 'FLUX.1 Canny Pro — edge-conditioned generation. Preserves fine architectural details (moldings, trim, window frames).',
          category: 'depth',
          defaultPrompt: 'A beautifully designed modern interior, elegant furniture, natural lighting, photorealistic, 8K UHD',
          defaultNegativePrompt: 'lowres, watermark, text, deformed, blurry, cartoon, anime, 3d render',
          defaultAdditionalPrompt: 'best quality, extremely detailed, professional photography',
          defaultSteps: 28,
          defaultGuidanceScale: 30,
          extraDefaults: JSON.stringify({ prompt_upsampling: true }),
          costPerRun: '~$0.05',
          inputNotes: 'FLUX Canny Pro. Params: prompt, control_image, guidance (1-100), num_inference_steps, prompt_upsampling, output_format. Preserves edge structure from input.',
          isActive: false,
          order: 4,
        },
      ]);
      console.log('✓ FLUX premium models seeded (inactive — enable in admin to use)');
    }

    // Research-backed prompt tokens (v2 — proven by community testing)
    const CAMERA = 'chest-height camera angle, 24mm wide-angle lens, straight verticals, rectilinear lines';
    const PHOTO = 'professional real estate listing photography, DSLR, 8K UHD, photorealistic';
    const LIGHT = 'soft natural daylight from windows, warm ambient lighting, accurate shadows and reflections';
    const NEG_ARCH = 'impossible architecture, broken walls, altered room layout, different room shape, moved windows, moved doors, changed ceiling height, distorted perspective, warped geometry, bent lines';
    const NEG_CGI = 'cartoon, anime, 3d render, CGI, plastic look, waxy textures, illustration, painting, sketch, drawing, oversaturated';
    const NEG_Q = 'lowres, watermark, banner, logo, text, deformed, blurry, out of focus, surreal, ugly, cropped, worst quality, low quality, jpeg artifacts';

    await Style.bulkCreate([
      {
        name: 'Quick Clean', slug: 'quick-clean', order: 1,
        prompt: `The same room photographed after professional cleaning — all clutter trash junk and personal items removed, clean hardwood floors with natural grain visible, stain-free smooth walls in the same existing paint color, freshly cleaned surfaces, same furniture arrangement preserved exactly, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
        negativePrompt: `${NEG_Q}, ${NEG_ARCH}, ${NEG_CGI}, new furniture, different paint color, renovation, remodel, changed layout, added decor`,
        description: 'Remove clutter, trash & stains — keep everything else',
        extraParams: JSON.stringify({ prompt_strength: 0.45 }),
        guidanceScale: 7.5, steps: 30,
        isActive: true, modelId: defaultModel.id,
      },
      {
        name: 'Fresh Walls', slug: 'fresh-walls', order: 2,
        prompt: `The same room with freshly painted smooth clean walls in the same existing color, repaired nail holes and scuff marks, clean white baseboards, same furniture and layout preserved exactly, polished surfaces, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
        negativePrompt: `${NEG_Q}, ${NEG_ARCH}, ${NEG_CGI}, different wall color, new furniture, renovation, wallpaper, accent wall, different layout`,
        description: 'Clean & repaint walls same color — hide damage & marks',
        extraParams: JSON.stringify({ prompt_strength: 0.35 }),
        guidanceScale: 7.5, steps: 30,
        isActive: true, modelId: defaultModel.id,
      },
      {
        name: 'Repaint & Light', slug: 'repaint-light', order: 3,
        prompt: `The same room with walls freshly painted in a warm modern greige tone, new brushed-nickel modern flush-mount ceiling light fixtures, clean warm 3000K ambient lighting throughout, same furniture arrangement, oiled oak flooring visible, ${CAMERA}, ${PHOTO}`,
        negativePrompt: `${NEG_Q}, ${NEG_ARCH}, ${NEG_CGI}, completely different room, different furniture, major renovation, construction`,
        description: 'Fresh neutral wall color + modern lighting fixtures',
        extraParams: JSON.stringify({ prompt_strength: 0.50 }),
        guidanceScale: 7.5, steps: 30,
        isActive: true, modelId: defaultModel.id,
      },
      {
        name: 'Empty & Renovated', slug: 'empty-renovated', order: 4,
        prompt: `A clean empty renovated room with absolutely no furniture, freshly painted crisp white walls, refinished white oak hardwood floors with visible grain, modern clean white baseboards, updated brushed-nickel light fixtures, bright and airy atmosphere with sunlight streaming through clean windows, move-in ready condition, ${CAMERA}, ${PHOTO}`,
        negativePrompt: `${NEG_Q}, ${NEG_ARCH}, ${NEG_CGI}, furniture, clutter, personal items, old surfaces, stains, dark, gloomy`,
        description: 'Show empty room after renovation — clean & move-in ready',
        extraParams: JSON.stringify({ prompt_strength: 0.65 }),
        guidanceScale: 7.5, steps: 30,
        isActive: true, modelId: defaultModel.id,
      },
      {
        name: 'Basic Staging', slug: 'basic-staging', order: 5,
        prompt: `A professionally staged living room: a linen-upholstered modern sofa in warm greige, a walnut coffee table with tapered legs, a soft wool area rug in cream, two ceramic table lamps, a small stack of coffee table books, one potted fiddle-leaf fig plant, clean white walls, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
        negativePrompt: `${NEG_Q}, ${NEG_ARCH}, ${NEG_CGI}, cluttered, overcrowded, personal items, excessive decoration, cheap furniture, dark, floating objects`,
        description: 'Add essential furniture to empty room — clean & inviting',
        extraParams: JSON.stringify({ prompt_strength: 0.75 }),
        guidanceScale: 7.5, steps: 30,
        isActive: true, modelId: defaultModel.id,
      },
      {
        name: 'Full Staging', slug: 'full-staging', order: 6,
        prompt: `A magazine-quality professionally staged luxury interior: a bouclé fabric sectional sofa in ivory, honed travertine coffee table, woven jute area rug, statement abstract art on walls, cashmere throw draped over armchair, ceramic vase with fresh eucalyptus, brass accent lighting, indoor monstera plant, coordinated linen curtains, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
        negativePrompt: `${NEG_Q}, ${NEG_ARCH}, ${NEG_CGI}, cluttered, cheap, messy, personal items, dated, plastic furniture, fake plants`,
        description: 'Full professional staging — furniture, decor, art, plants',
        extraParams: JSON.stringify({ prompt_strength: 0.80 }),
        guidanceScale: 7.5, steps: 35,
        isActive: true, modelId: defaultModel.id,
      },
      {
        name: 'Renovation Preview', slug: 'renovation-preview', order: 7,
        prompt: `A completely renovated modern interior: new wide-plank white oak hardwood floors, fresh crisp white paint on walls, quartz waterfall countertops, matte black modern cabinet hardware, new undermount farmhouse sink, modern brass pendant lighting, floor-to-ceiling tiled backsplash in subway pattern, designer furniture staging, ${LIGHT}, ${CAMERA}, ${PHOTO}`,
        negativePrompt: `${NEG_Q}, ${NEG_ARCH}, ${NEG_CGI}, old, dated, worn, damaged, construction debris, tools, unfinished, demolition`,
        description: 'Show what room looks like after full renovation',
        extraParams: JSON.stringify({ prompt_strength: 0.85 }),
        guidanceScale: 7.5, steps: 35,
        isActive: true, modelId: defaultModel.id,
      },
      {
        name: 'Curb Appeal', slug: 'curb-appeal', order: 8,
        prompt: `A house exterior with excellent curb appeal: freshly painted trim in crisp white, well-maintained professional landscaping with emerald green lawn, trimmed boxwood hedges, clean pressure-washed concrete driveway, welcoming covered front porch with potted ferns, modern matte black house numbers, warm path lighting along walkway, colorful flower beds with seasonal blooms, blue sky with soft clouds, golden hour warm sunlight, ${PHOTO}`,
        negativePrompt: `${NEG_Q}, ${NEG_CGI}, dead grass, weeds, peeling paint, broken fence, trash, damaged roof, dark, night, snow, abandoned, haunted`,
        description: 'Improve exterior — landscaping, paint, curb appeal',
        extraParams: JSON.stringify({ prompt_strength: 0.60 }),
        guidanceScale: 7.5, steps: 30,
        isActive: true, modelId: defaultModel.id,
      },
    ]);
    console.log('✓ 8 task-based styles seeded (Quick Clean → Curb Appeal)');
  }

  // Seed default settings
  const settingCount = await Setting.count();
  if (settingCount === 0) {
    await Setting.bulkCreate([
      {
        key: 'SITE_TITLE',
        value: 'AI Room Renovator',
        description: 'Site title shown in the browser tab and hero section',
        group: 'branding',
        isSecret: false,
      },
      {
        key: 'SITE_SUBTITLE',
        value: 'Turn distressed rooms into listing-ready interiors',
        description: 'Main tagline displayed on the home page',
        group: 'branding',
        isSecret: false,
      },
      {
        key: 'REPLICATE_API_TOKEN',
        value: process.env.REPLICATE_API_TOKEN || 'YOUR_TOKEN_HERE',
        description: 'Replicate API token for AI image generation',
        group: 'api',
        isSecret: true,
      },
      {
        key: 'MAX_FILE_SIZE_MB',
        value: '15',
        description: 'Maximum upload file size in megabytes',
        group: 'general',
        isSecret: false,
      },
      {
        key: 'DEFAULT_IMAGE_RESOLUTION',
        value: '768',
        description: 'Output image resolution for Replicate model',
        group: 'general',
        isSecret: false,
      },
    ]);
    console.log('✓ Default settings seeded');
  }

  // Seed default trust blocks
  const blockCount = await SiteBlock.count();
  if (blockCount === 0) {
    await SiteBlock.bulkCreate([
      {
        section: 'hero',
        title: 'Turn distressed rooms into listing-ready interiors',
        subtitle: 'Upload a real room photo, choose a style, and generate a renovated version that keeps wall geometry intact.',
        order: 1,
        isVisible: true,
      },
      {
        section: 'trust',
        title: 'No signup required',
        subtitle: 'Upload and generate instantly.',
        icon: 'shield-check',
        order: 1,
        isVisible: true,
      },
      {
        section: 'trust',
        title: 'Fast generation',
        subtitle: 'Typical processing in under 1 minute.',
        icon: 'lightning',
        order: 2,
        isVisible: true,
      },
      {
        section: 'trust',
        title: 'Realtor-ready output',
        subtitle: 'Clean visuals for listing presentation.',
        icon: 'home',
        order: 3,
        isVisible: true,
      },
    ]);
    console.log('✓ Default content blocks seeded');
  }

  // Seed default menu links
  const menuCount = await MenuLink.count();
  if (menuCount === 0) {
    await MenuLink.bulkCreate([
      { label: 'Home', url: '/', order: 1, isVisible: true },
      { label: 'Admin', url: '/admin', order: 2, isVisible: true, target: '_blank' },
    ]);
    console.log('✓ Default menu links seeded');
  }
}

// ─── Start ───────────────────────────────────────────────────────
boot().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});