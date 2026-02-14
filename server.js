import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import session from 'express-session';
import connectSessionSequelize from 'connect-session-sequelize';
import bcrypt from 'bcryptjs';
import Replicate from 'replicate';

import { sequelize, User, Style, SiteBlock, Setting, Generation, MenuLink } from './models/index.js';
import { buildAdmin } from './admin/index.js';
import { generateDesignSuggestion } from './services/v0Client.js';

const app = express();
const port = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

app.use(cors());
app.use(express.json());

// ─── Helper: Data URI from uploaded file ─────────────────────────
function toDataUri(file) {
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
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
        attributes: ['id', 'name', 'slug', 'description', 'previewImage', 'prompt', 'negativePrompt'],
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

  // ─── AI Restage (with generation logging) ────────────────────
  app.post('/api/restage', upload.single('image'), async (req, res) => {
    const startTime = Date.now();
    let generation = null;

    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Image file is required.' });
      }

      // Try to get token from DB settings first, then .env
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

      const userStyle = req.body.user_style || 'Modern';
      const structure = req.body.structure === 'depth' ? 'depth' : 'hough';

      // Get prompt from DB style if available
      let prompt = `Modern interior design, ${userStyle}, high quality, 4k`;
      let negativePrompt = 'low quality, blur, watermark';
      try {
        const styleRecord = await Style.findOne({ where: { slug: userStyle.toLowerCase().replace(/\s+/g, '-') } });
        if (styleRecord) {
          prompt = styleRecord.getDataValue('prompt');
          negativePrompt = styleRecord.getDataValue('negativePrompt') || negativePrompt;
        }
      } catch (_) { /* use default prompt */ }

      // Create generation log entry
      generation = await Generation.create({
        styleName: userStyle,
        prompt,
        status: 'processing',
      });

      const model = structure === 'depth' ? 'jagilley/controlnet-depth2img' : 'jagilley/controlnet-hough';
      const replicate = new Replicate({ auth: token });

      const input = {
        image: toDataUri(req.file),
        prompt,
        n_prompt: negativePrompt,
        a_prompt: 'best quality, extremely detailed interior',
        num_samples: 1,
        image_resolution: 768,
        ddim_steps: 20,
        scale: 9,
        eta: 0,
        structure,
      };

      const output = await replicate.run(model, { input });
      const outputUrl = Array.isArray(output) ? output[0] : output;

      if (!outputUrl || typeof outputUrl !== 'string') {
        if (generation) {
          await generation.update({ status: 'failed', errorMessage: 'Unexpected response format', processingTime: Date.now() - startTime });
        }
        return res.status(502).json({ error: 'Replicate returned an unexpected response format.' });
      }

      if (generation) {
        await generation.update({ status: 'completed', outputUrl, processingTime: Date.now() - startTime });
      }

      return res.json({ outputUrl });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      if (generation) {
        await generation.update({ status: 'failed', errorMessage: message, processingTime: Date.now() - startTime });
      }
      return res.status(500).json({ error: 'Failed to generate staged image.', details: message });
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
    await Style.bulkCreate([
      {
        name: 'Modern',
        slug: 'modern',
        prompt: 'Modern interior design, clean lines, neutral palette, contemporary furniture, natural light, high quality, 4k, photorealistic',
        negativePrompt: 'low quality, blur, watermark, cluttered, old furniture',
        description: 'Neutral tones, clean lines',
        previewImage: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
        isActive: true,
        order: 1,
      },
      {
        name: 'Industrial',
        slug: 'industrial',
        prompt: 'Industrial loft interior design, exposed brick, metal accents, dark wood, Edison bulbs, raw textures, high quality, 4k, photorealistic',
        negativePrompt: 'low quality, blur, watermark, colorful, plastic',
        description: 'Raw textures, dark accents',
        previewImage: 'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=900&q=80',
        isActive: true,
        order: 2,
      },
      {
        name: 'Minimalist',
        slug: 'minimalist',
        prompt: 'Minimalist Scandinavian interior design, white walls, bright open space, less furniture, natural materials, lots of natural light, high quality, 4k, photorealistic',
        negativePrompt: 'low quality, blur, watermark, cluttered, dark, heavy furniture',
        description: 'Bright space, less clutter',
        previewImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
        isActive: true,
        order: 3,
      },
    ]);
    console.log('✓ Default styles seeded (Modern, Industrial, Minimalist)');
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