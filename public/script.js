const restageForm = document.getElementById('restageForm');
const dropZone = document.getElementById('dropZone');
const imageInput = document.getElementById('imageInput');
const previewWrap = document.getElementById('previewWrap');
const previewImage = document.getElementById('previewImage');
const styleSelect = document.getElementById('styleSelect');
const styleCardsContainer = document.getElementById('styleCards');
const selectedStyleLabel = document.getElementById('selectedStyleLabel');
const selectedStyleLive = document.getElementById('selectedStyleLive');
const generateBtn = document.getElementById('generateBtn');
const generateBtnText = document.getElementById('generateBtnText');
const statusText = document.getElementById('statusText');
const resultSection = document.getElementById('resultSection');
const resultEmpty = document.getElementById('resultEmpty');
const resultLoading = document.getElementById('resultLoading');
const beforeImage = document.getElementById('beforeImage');
const afterImage = document.getElementById('afterImage');
const downloadResultBtn = document.getElementById('downloadResultBtn');
const trustCardsContainer = document.getElementById('trustCards');
const navLinksContainer = document.getElementById('navLinks');

// Model toggle elements
const modelSelect = document.getElementById('modelSelect');
const modelToggle = document.getElementById('modelToggle');
const modelModeHint = document.getElementById('modelModeHint');

// New input elements
const imageUrlInput = document.getElementById('imageUrlInput');
const loadUrlBtn = document.getElementById('loadUrlBtn');
const zillowUrlInput = document.getElementById('zillowUrlInput');
const loadZillowBtn = document.getElementById('loadZillowBtn');
const zillowBtnText = document.getElementById('zillowBtnText');
const zillowPicker = document.getElementById('zillowPicker');
const zillowPhotosGrid = document.getElementById('zillowPhotosGrid');
const zillowAddress = document.getElementById('zillowAddress');
const zillowPhotoCount = document.getElementById('zillowPhotoCount');
const closeZillowPicker = document.getElementById('closeZillowPicker');

let selectedFile = null;
let imageDataUri = null; // For URL/clipboard/Zillow images (base64)
let previewUrl = '';
let styleCards = [];
let availableModels = []; // loaded from /api/models
let selectedModelId = null; // null = default (first active model)

// ─── Icon map for trust cards ────────────────────────────────────
const ICON_MAP = {
  'shield-check': '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 12.5 10.8 15 16 9.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 3.8 5 6.8V12c0 4.4 3.2 7.8 7 8.9 3.8-1.1 7-4.5 7-8.9V6.8L12 3.8Z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'lightning': '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2 5 13h6l-1 9 9-12h-6l1-8Z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'home': '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3.5 10.5 12 4l8.5 6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 9.5V20h13V9.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 20v-5h4v5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'star': '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// ─── Security: validate file ─────────────────────────────────────
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];
const MAX_FILE_SIZE = 15 * 1024 * 1024;

function validateFile(file) {
  if (!file) return 'No file provided.';
  if (!ALLOWED_TYPES.includes(file.type)) return `Invalid file type: ${file.type}. Only JPEG, PNG, WebP, GIF are allowed.`;
  if (file.size > MAX_FILE_SIZE) return `Image too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Max 15MB.`;
  if (file.size < 100) return 'File too small to be a valid image.';
  return null;
}

async function validateImageMagicBytes(file) {
  const buf = await file.slice(0, 12).arrayBuffer();
  const b = new Uint8Array(buf);
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return true;            // JPEG
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return true; // PNG
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return true;            // GIF
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46
    && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return true; // WebP
  if (b[0] === 0x42 && b[1] === 0x4D) return true;                             // BMP
  return false;
}

// ─── Security helpers ────────────────────────────────────────────
function escapeHtml(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }
function sanitizeUrl(url) {
  if (!url) return '';
  if (/^(javascript|data|vbscript):/i.test(url)) return '';
  return url;
}

// ─── Dynamic data loaders ────────────────────────────────────────
// Task icons (SVG) for style cards
const TASK_ICONS = {
  'quick-clean': '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 9l2 2 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'fresh-walls': '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 10V7h3M17 14v3h-3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'repaint-light': '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'empty-renovated': '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0v-4a1 1 0 011-1h2a1 1 0 011 1v4m-4 0h4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'basic-staging': '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'full-staging': '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'renovation-preview': '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'curb-appeal': '<svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

async function loadStyles() {
  try {
    const res = await fetch('/api/styles');
    const styles = await res.json();
    if (!styles.length) return;

    styleCardsContainer.innerHTML = '';
    styleCardsContainer.className = 'grid gap-2 grid-cols-2 sm:grid-cols-4';

    styles.forEach((style, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'style-card group relative flex flex-col items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 py-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400';
      btn.dataset.style = style.name;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
      btn.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');

      const icon = TASK_ICONS[style.slug] || TASK_ICONS['quick-clean'];

      btn.innerHTML = `
        <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-slate-200 transition">${icon}</div>
        <p class="text-xs font-semibold text-slate-900 leading-tight">${escapeHtml(style.name)}</p>
        <p class="text-[10px] leading-tight text-slate-400">${escapeHtml(style.description || '')}</p>
        <div class="style-selected-bar absolute inset-x-0 bottom-0 h-0.5 rounded-b-xl bg-slate-900 ${i === 0 ? 'opacity-100' : 'opacity-0'}"></div>`;
      styleCardsContainer.appendChild(btn);
    });

    styleCards = Array.from(styleCardsContainer.querySelectorAll('.style-card'));
    attachStyleCardListeners();
    if (styles[0]) setStyle(styles[0].name);
  } catch (err) { console.warn('Failed to load styles from API, using fallback'); }
}

async function loadNavMenu() {
  if (!navLinksContainer) return;
  try {
    const res = await fetch('/api/menu');
    const links = await res.json();
    if (!links.length) return;
    navLinksContainer.innerHTML = '';
    links.forEach(link => {
      const a = document.createElement('a');
      a.href = sanitizeUrl(link.url);
      a.textContent = link.label;
      a.className = 'hover:text-slate-900 transition';
      if (link.target === '_blank') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      navLinksContainer.appendChild(a);
    });
  } catch (err) { console.warn('Failed to load nav menu'); }
}

// ─── Load models ─────────────────────────────────────────────────
async function loadModels() {
  try {
    const res = await fetch('/api/models');
    availableModels = await res.json();
    if (!availableModels.length) return;

    // Pick the first active model (server returns sorted by order)
    const primary = availableModels[0];
    if (primary && modelSelect) {
      selectedModelId = primary.id;
      modelSelect.value = primary.id;
    }
  } catch (err) { console.warn('Failed to load models'); }
}

// ─── Image quality detection ─────────────────────────────────────
function checkImageQuality(img) {
  const infoEl = document.getElementById('imageQualityInfo');
  if (!infoEl) return;

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const megapixels = (w * h / 1_000_000).toFixed(1);

  if (w < 400 || h < 400) {
    infoEl.className = 'rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800';
    infoEl.innerHTML = `⚠️ <strong>Low resolution</strong> (${w}×${h}, ${megapixels}MP) — results may have artifacts. Use a higher-res photo for best quality.`;
    infoEl.classList.remove('hidden');
  } else if (w < 800 || h < 800) {
    infoEl.className = 'rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700';
    infoEl.innerHTML = `📐 Image: ${w}×${h} (${megapixels}MP) — acceptable quality.`;
    infoEl.classList.remove('hidden');
  } else {
    infoEl.className = 'rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700';
    infoEl.innerHTML = `✓ Image: ${w}×${h} (${megapixels}MP) — great quality.`;
    infoEl.classList.remove('hidden');
  }
}

// ─── UI state management ─────────────────────────────────────────
function setResultState(state) {
  if (resultEmpty) resultEmpty.classList.toggle('hidden', state !== 'empty');
  if (resultLoading) resultLoading.classList.toggle('hidden', state !== 'loading');
  if (resultSection) resultSection.classList.toggle('hidden', state !== 'ready');
}

function updateFlowStep(activeStep) {
  for (const step of [1, 2, 3]) {
    const c = document.getElementById(`step-${step}-circle`);
    const l = document.getElementById(`step-${step}-label`);
    if (!c || !l) continue;
    if (step <= activeStep) {
      c.className = 'flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white';
      l.className = 'text-sm font-semibold text-slate-900';
    } else {
      c.className = 'flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-500';
      l.className = 'text-sm font-semibold text-slate-500';
    }
  }
}

function setStatus(message, type = 'info') {
  if (!statusText) return;
  if (!message) { statusText.textContent = ''; statusText.className = 'mt-4 hidden rounded-xl border px-4 py-3 text-sm'; return; }
  const cls = { info: 'border-slate-200 bg-slate-50 text-slate-700', success: 'border-emerald-200 bg-emerald-50 text-emerald-700', error: 'border-red-200 bg-red-50 text-red-700' };
  statusText.textContent = message;
  statusText.className = `mt-4 rounded-xl border px-4 py-3 text-sm ${cls[type] || cls.info}`;
}

function setGeneratingState(on) {
  generateBtn.disabled = on;
  if (generateBtnText) generateBtnText.textContent = on ? 'Generating...' : 'Generate Magic';
}

function setStyle(name) {
  if (styleSelect) styleSelect.value = name;
  if (selectedStyleLabel) selectedStyleLabel.textContent = name;
  if (selectedStyleLive) selectedStyleLive.textContent = `Selected: ${name}`;
  for (const card of styleCards) {
    const active = card.dataset.style === name;
    card.setAttribute('aria-pressed', active ? 'true' : 'false');
    card.setAttribute('aria-checked', active ? 'true' : 'false');
    const bar = card.querySelector('.style-selected-bar');
    const iconWrap = card.querySelector('div:first-child');
    if (active) {
      card.classList.remove('border-slate-200');
      card.classList.add('border-slate-900', 'bg-slate-50', 'shadow-md');
      if (bar) { bar.classList.remove('opacity-0'); bar.classList.add('opacity-100'); }
      if (iconWrap) { iconWrap.classList.remove('bg-slate-100', 'text-slate-600'); iconWrap.classList.add('bg-slate-900', 'text-white'); }
    } else {
      card.classList.remove('border-slate-900', 'bg-slate-50', 'shadow-md');
      card.classList.add('border-slate-200');
      if (bar) { bar.classList.remove('opacity-100'); bar.classList.add('opacity-0'); }
      if (iconWrap) { iconWrap.classList.remove('bg-slate-900', 'text-white'); iconWrap.classList.add('bg-slate-100', 'text-slate-600'); }
    }
  }
}

// ─── Image input methods ─────────────────────────────────────────
function setFile(file) {
  selectedFile = file;
  imageDataUri = null;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  previewWrap.classList.remove('hidden');
  setResultState('empty');
  updateFlowStep(2);
  setStatus('');
  // Check image quality after load
  const img = new Image();
  img.onload = () => checkImageQuality(img);
  img.src = previewUrl;
}

function setImageFromDataUri(dataUri, label = 'Image loaded') {
  selectedFile = null;
  imageDataUri = dataUri;
  if (previewUrl && previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
  previewUrl = dataUri;
  previewImage.src = dataUri;
  previewWrap.classList.remove('hidden');
  setResultState('empty');
  updateFlowStep(2);
  setStatus(label, 'success');
  // Check image quality after load
  const img = new Image();
  img.onload = () => checkImageQuality(img);
  img.src = dataUri;
}

// ─── File upload (click + drag) ──────────────────────────────────
dropZone.addEventListener('click', () => imageInput.click());
dropZone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); imageInput.click(); } });

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('border-slate-500', 'bg-slate-50', 'shadow-lg', 'shadow-slate-200/60');
});
dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('border-slate-500', 'bg-slate-50', 'shadow-lg', 'shadow-slate-200/60');
});

dropZone.addEventListener('drop', async (e) => {
  e.preventDefault();
  dropZone.classList.remove('border-slate-500', 'bg-slate-50', 'shadow-lg', 'shadow-slate-200/60');
  const file = e.dataTransfer?.files?.[0];
  if (!file) { setStatus('Please drop an image file.', 'error'); return; }
  const err = validateFile(file);
  if (err) { setStatus(err, 'error'); return; }
  const valid = await validateImageMagicBytes(file);
  if (!valid) { setStatus('File does not appear to be a valid image (magic bytes check failed).', 'error'); return; }
  setFile(file);
});

imageInput.addEventListener('change', async () => {
  const file = imageInput.files?.[0];
  if (!file) return;
  const err = validateFile(file);
  if (err) { setStatus(err, 'error'); return; }
  const valid = await validateImageMagicBytes(file);
  if (!valid) { setStatus('File does not appear to be a valid image.', 'error'); return; }
  setFile(file);
});

// ─── Clipboard paste (Ctrl+V anywhere on page) ──────────────────
document.addEventListener('paste', async (e) => {
  const tag = e.target?.tagName?.toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;

  const items = e.clipboardData?.items;
  if (!items) return;

  for (const item of items) {
    if (item.type.startsWith('image/')) {
      e.preventDefault();
      const file = item.getAsFile();
      if (!file) continue;
      const err = validateFile(file);
      if (err) { setStatus(err, 'error'); return; }
      const valid = await validateImageMagicBytes(file);
      if (!valid) { setStatus('Pasted data does not appear to be a valid image.', 'error'); return; }
      const reader = new FileReader();
      reader.onload = () => setImageFromDataUri(reader.result, 'Image pasted from clipboard ✓');
      reader.onerror = () => setStatus('Failed to read pasted image.', 'error');
      reader.readAsDataURL(file);
      return;
    }
  }

  // Check if pasted text is an image URL
  const text = e.clipboardData?.getData('text')?.trim();
  if (text && /^https?:\/\/.+\.(jpg|jpeg|png|webp|gif|bmp)(\?.*)?$/i.test(text)) {
    e.preventDefault();
    if (imageUrlInput) imageUrlInput.value = text;
    loadImageFromUrl(text);
  }
});

// ─── Image URL loading ──────────────────────────────────────────
async function loadImageFromUrl(url) {
  if (!url) { setStatus('Please enter an image URL.', 'error'); return; }
  try {
    setStatus('Loading image from URL...', 'info');
    if (loadUrlBtn) { loadUrlBtn.disabled = true; loadUrlBtn.textContent = '...'; }

    const resp = await fetch('/api/fetch-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Failed to load image.');

    setImageFromDataUri(data.dataUri, `Image loaded from URL (${(data.size / 1024).toFixed(0)}KB) ✓`);
  } catch (err) {
    setStatus(err.message || 'Failed to load image from URL.', 'error');
  } finally {
    if (loadUrlBtn) { loadUrlBtn.disabled = false; loadUrlBtn.textContent = 'Load'; }
  }
}

if (loadUrlBtn) loadUrlBtn.addEventListener('click', () => loadImageFromUrl(imageUrlInput?.value?.trim()));
if (imageUrlInput) imageUrlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadImageFromUrl(imageUrlInput.value.trim()); } });

// ─── Zillow listing photo extraction ────────────────────────────
async function loadZillowPhotos(url) {
  if (!url) { setStatus('Please enter a Zillow listing URL.', 'error'); return; }
  if (!url.includes('zillow.com')) { setStatus('Not a Zillow URL. Please paste a zillow.com link.', 'error'); return; }

  try {
    setStatus('Extracting photos from Zillow listing...', 'info');
    if (loadZillowBtn) loadZillowBtn.disabled = true;
    if (zillowBtnText) zillowBtnText.textContent = '...';

    const resp = await fetch('/api/zillow/photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Failed to extract Zillow photos.');
    if (!data.photos?.length) { setStatus('No photos found in this Zillow listing.', 'error'); return; }

    showZillowPicker(data);
  } catch (err) {
    setStatus(err.message || 'Failed to extract Zillow photos.', 'error');
  } finally {
    if (loadZillowBtn) loadZillowBtn.disabled = false;
    if (zillowBtnText) zillowBtnText.textContent = 'Zillow';
  }
}

let selectedZillowIndex = -1; // track which Zillow photo is currently selected

function showZillowPicker(data) {
  if (!zillowPicker || !zillowPhotosGrid) return;
  zillowPicker.classList.remove('hidden');
  selectedZillowIndex = -1;
  if (zillowAddress) zillowAddress.textContent = data.address || 'Zillow Listing';
  if (zillowPhotoCount) zillowPhotoCount.textContent = `${data.photos.length} photos — click to preview, then select`;
  const badge = document.getElementById('zillowSelectedBadge');
  if (badge) badge.classList.add('hidden');
  zillowPhotosGrid.innerHTML = '';

  data.photos.forEach((photo, i) => {
    // Use thumbUrl for fast grid loading, full url for preview/selection
    const thumbSrc = photo.thumbUrl || photo.url;
    const thumbProxyUrl = `/api/proxy-image?url=${encodeURIComponent(thumbSrc)}`;
    const fullProxyUrl = `/api/proxy-image?url=${encodeURIComponent(photo.url)}`;
    const div = document.createElement('div');
    div.className = 'zillow-thumb relative cursor-pointer overflow-hidden rounded-xl border-2 border-transparent bg-slate-100 transition hover:border-blue-400 hover:shadow-md';
    div.dataset.index = i;
    div.innerHTML = `
      <img src="${thumbProxyUrl}" alt="${escapeHtml(photo.caption || `Photo ${i + 1}`)}" class="h-28 sm:h-32 w-full object-cover" loading="lazy" />
      <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent px-2 pb-1.5 pt-4">
        <span class="text-[11px] font-medium text-white/90 drop-shadow">${escapeHtml(photo.caption || `Photo ${i + 1}`)}</span>
      </div>
      <div class="zillow-check pointer-events-none absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow opacity-0 transition"><svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
    div.addEventListener('click', () => openZillowPreview(photo.url, fullProxyUrl, photo.caption || `Photo ${i + 1}`, i, data.photos.length));
    zillowPhotosGrid.appendChild(div);
  });

  // Store photos data for prev/next navigation
  zillowPhotosGrid._photosData = data.photos;

  setStatus(`Found ${data.photos.length} photos from "${escapeHtml(data.address)}". Click any photo to preview.`, 'success');
}

function highlightSelectedZillowThumb(index) {
  selectedZillowIndex = index;
  const thumbs = zillowPhotosGrid?.querySelectorAll('.zillow-thumb');
  if (!thumbs) return;
  thumbs.forEach((t, i) => {
    const check = t.querySelector('.zillow-check');
    if (i === index) {
      t.classList.remove('border-transparent');
      t.classList.add('border-emerald-400', 'ring-2', 'ring-emerald-200');
      if (check) check.classList.remove('opacity-0');
    } else {
      t.classList.remove('border-emerald-400', 'ring-2', 'ring-emerald-200');
      t.classList.add('border-transparent');
      if (check) check.classList.add('opacity-0');
    }
  });
  const badge = document.getElementById('zillowSelectedBadge');
  if (badge) badge.classList.remove('hidden');
}

// ─── Zillow photo lightbox preview ─────────────────────────────
function openZillowPreview(originalUrl, proxyUrl, caption, index, total) {
  // Remove existing lightbox if any
  let lb = document.getElementById('zillowLightbox');
  if (lb) lb.remove();

  lb = document.createElement('div');
  lb.id = 'zillowLightbox';
  lb.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-label', 'Photo preview');

  lb.innerHTML = `
    <div class="relative flex flex-col items-center w-full max-w-4xl mx-4 max-h-[90vh]">
      <!-- Close -->
      <button id="lbClose" title="Close" class="absolute -top-3 -right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-lg hover:bg-white transition">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" stroke-linecap="round"/></svg>
      </button>
      <!-- Prev / Next -->
      <button id="lbPrev" title="Previous" class="absolute left-2 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white transition ${index === 0 ? 'opacity-30 pointer-events-none' : ''}">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <button id="lbNext" title="Next" class="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-slate-700 shadow hover:bg-white transition ${index >= total - 1 ? 'opacity-30 pointer-events-none' : ''}">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5l7 7-7 7" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <!-- Image -->
      <div class="overflow-hidden rounded-2xl bg-black shadow-2xl w-full">
        <img id="lbImage" src="${proxyUrl}" alt="${escapeHtml(caption)}" class="w-full max-h-[75vh] object-contain cursor-zoom-in" />
      </div>
      <!-- Bottom bar -->
      <div class="mt-3 flex items-center gap-3">
        <span class="text-sm text-white/80">${index + 1} / ${total}</span>
        <span class="text-sm text-white/60">${escapeHtml(caption)}</span>
        <button id="lbSelect" class="ml-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 transition">
          Use this photo
        </button>
      </div>
    </div>`;

  document.body.appendChild(lb);

  // Zoom toggle
  const img = lb.querySelector('#lbImage');
  let zoomed = false;
  img.addEventListener('click', () => {
    zoomed = !zoomed;
    img.style.cursor = zoomed ? 'zoom-out' : 'zoom-in';
    img.style.maxHeight = zoomed ? 'none' : '75vh';
    img.style.transform = zoomed ? 'scale(1.8)' : 'scale(1)';
    img.style.transition = 'transform 0.3s ease';
  });

  // Close
  const closeLb = () => lb.remove();
  lb.querySelector('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });

  // Escape key
  const onKey = (e) => {
    if (e.key === 'Escape') { closeLb(); document.removeEventListener('keydown', onKey); }
    if (e.key === 'ArrowRight' && index < total - 1) navigateZillowPreview(index + 1);
    if (e.key === 'ArrowLeft' && index > 0) navigateZillowPreview(index - 1);
  };
  document.addEventListener('keydown', onKey);

  // Prev / Next navigation
  lb.querySelector('#lbPrev').addEventListener('click', (e) => { e.stopPropagation(); if (index > 0) navigateZillowPreview(index - 1); });
  lb.querySelector('#lbNext').addEventListener('click', (e) => { e.stopPropagation(); if (index < total - 1) navigateZillowPreview(index + 1); });

  // Select this photo
  lb.querySelector('#lbSelect').addEventListener('click', (e) => {
    e.stopPropagation();
    closeLb();
    selectZillowPhoto(originalUrl, index);
  });
}

function navigateZillowPreview(newIndex) {
  const photos = zillowPhotosGrid?._photosData;
  if (!photos || !photos[newIndex]) return;
  const lb = document.getElementById('zillowLightbox');
  if (lb) lb.remove();
  const p = photos[newIndex];
  const proxyUrl = `/api/proxy-image?url=${encodeURIComponent(p.url)}`;
  openZillowPreview(p.url, proxyUrl, p.caption || `Photo ${newIndex + 1}`, newIndex, photos.length);
}

async function selectZillowPhoto(photoUrl, index) {
  try {
    setStatus('Loading selected Zillow photo...', 'info');
    const resp = await fetch('/api/fetch-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: photoUrl }),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Failed to load photo.');

    setImageFromDataUri(data.dataUri, 'Zillow photo loaded ✓ — pick another photo anytime from the gallery above');
    // Keep picker visible, highlight selected thumb
    if (typeof index === 'number') highlightSelectedZillowThumb(index);
    // Don't hide the picker anymore — user can pick another photo
  } catch (err) {
    setStatus(err.message || 'Failed to load Zillow photo.', 'error');
  }
}

if (loadZillowBtn) loadZillowBtn.addEventListener('click', () => loadZillowPhotos(zillowUrlInput?.value?.trim()));
if (zillowUrlInput) zillowUrlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadZillowPhotos(zillowUrlInput.value.trim()); } });
if (closeZillowPicker) closeZillowPicker.addEventListener('click', () => { if (zillowPicker) zillowPicker.classList.add('hidden'); });

// ─── Style card listeners ───────────────────────────────────────
function attachStyleCardListeners() {
  for (const card of styleCards) {
    card.addEventListener('click', () => {
      const s = card.dataset.style;
      if (s) { setStyle(s); updateFlowStep(selectedFile || imageDataUri ? 2 : 1); }
    });
    card.addEventListener('keydown', (e) => {
      const idx = styleCards.indexOf(card);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault(); const n = (idx + 1) % styleCards.length; styleCards[n].focus(); if (styleCards[n].dataset.style) setStyle(styleCards[n].dataset.style);
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault(); const p = (idx - 1 + styleCards.length) % styleCards.length; styleCards[p].focus(); if (styleCards[p].dataset.style) setStyle(styleCards[p].dataset.style);
      }
    });
  }
}

// ─── Form submit (Generate Magic) ───────────────────────────────
restageForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!selectedFile && !imageDataUri) {
    setStatus('Please upload a room photo, paste from clipboard, or enter an image URL.', 'error');
    return;
  }

  try {
    setGeneratingState(true);
    updateFlowStep(3);
    setResultState('loading');
    setStatus('Generating renovated room image...', 'info');

    let response;

    if (selectedFile) {
      // Standard file upload
      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('user_style', styleSelect.value);
      if (selectedModelId) formData.append('model_id', selectedModelId);
      response = await fetch('/api/restage', { method: 'POST', body: formData });
    } else if (imageDataUri) {
      // Data URI from clipboard/URL/Zillow
      const body = { user_style: styleSelect.value, image_data: imageDataUri };
      if (selectedModelId) body.model_id = selectedModelId;
      response = await fetch('/api/restage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    }

    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Failed to generate image.');

    beforeImage.src = previewUrl;
    afterImage.src = payload.outputUrl;
    if (downloadResultBtn) downloadResultBtn.href = payload.outputUrl;
    setResultState('ready');
    setStatus('Done! Use the slider to compare before and after. ✓', 'success');
  } catch (error) {
    updateFlowStep(selectedFile || imageDataUri ? 2 : 1);
    setResultState('empty');
    setStatus(error.message || 'Unexpected error.', 'error');
  } finally {
    setGeneratingState(false);
  }
});

// ─── Init ────────────────────────────────────────────────────────
updateFlowStep(1);
setResultState('empty');
Promise.all([loadStyles(), loadNavMenu(), loadModels()]).then(() => {
}).catch(() => {});

// ─── Fullscreen Before/After comparison lightbox ────────────────
function openFullscreenComparison() {
  const bSrc = beforeImage?.src;
  const aSrc = afterImage?.src;
  if (!bSrc || !aSrc) return;

  let fb = document.getElementById('fullscreenCompare');
  if (fb) fb.remove();

  fb = document.createElement('div');
  fb.id = 'fullscreenCompare';
  fb.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-sm';
  fb.setAttribute('role', 'dialog');
  fb.setAttribute('aria-label', 'Fullscreen before/after comparison');

  fb.innerHTML = `
    <div class="relative flex flex-col items-center w-full max-w-6xl mx-4 max-h-[95vh]">
      <!-- Close -->
      <button id="fsClose" title="Close (Esc)" class="absolute -top-2 -right-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-lg hover:bg-white transition">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12" stroke-linecap="round"/></svg>
      </button>
      <!-- Comparison slider -->
      <div class="w-full overflow-hidden rounded-2xl bg-black shadow-2xl">
        <img-comparison-slider class="h-full w-full" value="50">
          <img slot="first" src="${bSrc}" alt="Before" class="w-full" style="max-height:85vh; object-fit:contain;" />
          <img slot="second" src="${aSrc}" alt="After" class="w-full" style="max-height:85vh; object-fit:contain;" />
        </img-comparison-slider>
      </div>
      <!-- Bottom labels -->
      <div class="mt-3 flex items-center gap-6 text-sm font-semibold text-white/80">
        <span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-red-400"></span> Before</span>
        <span class="flex items-center gap-1.5"><span class="h-2.5 w-2.5 rounded-full bg-emerald-400"></span> After</span>
        <span class="text-white/40 text-xs ml-2">Drag slider to compare · Esc to close</span>
      </div>
    </div>`;

  document.body.appendChild(fb);
  document.body.style.overflow = 'hidden';

  const closeFb = () => { fb.remove(); document.body.style.overflow = ''; };
  fb.querySelector('#fsClose').addEventListener('click', closeFb);
  fb.addEventListener('click', (e) => { if (e.target === fb) closeFb(); });

  const onKey = (e) => {
    if (e.key === 'Escape') { closeFb(); document.removeEventListener('keydown', onKey); }
  };
  document.addEventListener('keydown', onKey);
}

// Attach fullscreen triggers
const comparisonContainer = document.getElementById('comparisonContainer');
const fullscreenCompareBtn = document.getElementById('fullscreenCompareBtn');
if (comparisonContainer) comparisonContainer.addEventListener('click', (e) => {
  // Don't trigger fullscreen when user is dragging the slider handle
  if (e.target.closest('img-comparison-slider') && e.target.tagName !== 'IMG') return;
  openFullscreenComparison();
});
if (fullscreenCompareBtn) fullscreenCompareBtn.addEventListener('click', openFullscreenComparison);

// ─── "Try another photo" button ─────────────────────────────────
const tryAnotherBtn = document.getElementById('tryAnotherBtn');
if (tryAnotherBtn) {
  tryAnotherBtn.addEventListener('click', () => {
    // If Zillow picker has photos, show it and scroll to it
    const hasZillowPhotos = zillowPhotosGrid?.querySelectorAll('.zillow-thumb')?.length > 0;
    if (zillowPicker && hasZillowPhotos) {
      zillowPicker.classList.remove('hidden');
      zillowPicker.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      // Otherwise scroll to upload area
      dropZone?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    setResultState('empty');
    updateFlowStep(selectedFile || imageDataUri ? 2 : 1);
    setStatus('Upload or select another photo to try a different room.', 'info');
  });
}