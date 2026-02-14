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

let selectedFile = null;
let previewUrl = '';
let styleCards = [];

// ─── Icon map for trust cards ────────────────────────────────────
const ICON_MAP = {
  'shield-check': '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 12.5 10.8 15 16 9.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 3.8 5 6.8V12c0 4.4 3.2 7.8 7 8.9 3.8-1.1 7-4.5 7-8.9V6.8L12 3.8Z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'lightning': '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2 5 13h6l-1 9 9-12h-6l1-8Z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'home': '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3.5 10.5 12 4l8.5 6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 9.5V20h13V9.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 20v-5h4v5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  'star': '<svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// ─── Dynamic data loaders ────────────────────────────────────────

async function loadStyles() {
  try {
    const res = await fetch('/api/styles');
    const styles = await res.json();
    if (!styles.length) return;

    styleCardsContainer.innerHTML = '';
    const cols = styles.length <= 3 ? styles.length : 3;
    styleCardsContainer.className = `grid gap-3 sm:grid-cols-${cols}`;

    styles.forEach((style, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'style-card group relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300';
      btn.dataset.style = style.name;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
      btn.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');

      const img = style.previewImage
        ? `<img src="${style.previewImage}" alt="${style.name} style" class="h-24 w-full object-cover" />`
        : `<div class="flex h-24 w-full items-center justify-center bg-slate-100 text-2xl font-bold text-slate-300">${style.name[0]}</div>`;

      btn.innerHTML = `
        ${img}
        <div class="p-3">
          <p class="text-sm font-semibold text-slate-900">${style.name}</p>
          <p class="mt-1 text-xs text-slate-500">${style.description || ''}</p>
        </div>
        <div class="style-selected-bar absolute inset-x-0 bottom-0 h-1 bg-slate-900 ${i === 0 ? 'opacity-100' : 'opacity-0'}"></div>
      `;
      styleCardsContainer.appendChild(btn);
    });

    styleCards = Array.from(styleCardsContainer.querySelectorAll('.style-card'));
    attachStyleCardListeners();
    if (styles[0]) setStyle(styles[0].name);
  } catch (err) {
    console.warn('Failed to load styles from API, using fallback');
  }
}

// Trust cards are now static in HTML — no dynamic loading needed

async function loadNavMenu() {
  if (!navLinksContainer) return;
  try {
    const res = await fetch('/api/menu');
    const links = await res.json();
    if (!links.length) return;

    navLinksContainer.innerHTML = '';
    links.forEach(link => {
      const a = document.createElement('a');
      a.href = link.url;
      a.textContent = link.label;
      a.className = 'hover:text-slate-900 transition';
      if (link.target === '_blank') {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      navLinksContainer.appendChild(a);
    });
  } catch (err) {
    console.warn('Failed to load nav menu');
  }
}

function setResultState(state) {
  if (resultEmpty) {
    resultEmpty.classList.toggle('hidden', state !== 'empty');
  }
  if (resultLoading) {
    resultLoading.classList.toggle('hidden', state !== 'loading');
  }
  if (resultSection) {
    resultSection.classList.toggle('hidden', state !== 'ready');
  }
}

function updateFlowStep(activeStep) {
  const steps = [1, 2, 3];
  for (const step of steps) {
    const circle = document.getElementById(`step-${step}-circle`);
    const label = document.getElementById(`step-${step}-label`);
    if (!circle || !label) {
      continue;
    }

    if (step <= activeStep) {
      circle.className = 'flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-sm';
      label.className = 'text-sm font-semibold text-slate-900';
    } else {
      circle.className = 'flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-400';
      label.className = 'text-sm font-semibold text-slate-400';
    }
  }
}

function setStatus(message, type = 'info') {
  if (!statusText) {
    return;
  }

  if (!message) {
    statusText.textContent = '';
    statusText.className = 'mt-4 hidden rounded-xl border px-4 py-3 text-sm';
    return;
  }

  const typeClassMap = {
    info: 'border-slate-200 bg-slate-50 text-slate-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    error: 'border-red-200 bg-red-50 text-red-700'
  };

  statusText.textContent = message;
  statusText.className = `mt-4 rounded-xl border px-4 py-3 text-sm ${typeClassMap[type] || typeClassMap.info}`;
}

function setGeneratingState(isGenerating) {
  generateBtn.disabled = isGenerating;
  if (generateBtnText) {
    generateBtnText.textContent = isGenerating ? 'Generating...' : 'Generate Magic';
  }
}

function setStyle(styleName) {
  if (styleSelect) {
    styleSelect.value = styleName;
  }
  if (selectedStyleLabel) {
    selectedStyleLabel.textContent = styleName;
  }
  if (selectedStyleLive) {
    selectedStyleLive.textContent = `Selected style: ${styleName}`;
  }

  for (const card of styleCards) {
    const isActive = card.dataset.style === styleName;
    card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    card.setAttribute('aria-checked', isActive ? 'true' : 'false');
    const selectedBar = card.querySelector('.style-selected-bar');
    if (isActive) {
      card.classList.remove('border-slate-200');
      card.classList.add('border-slate-500', 'bg-slate-50', 'ring-2', 'ring-slate-300', 'shadow-md');
      if (selectedBar) {
        selectedBar.classList.remove('opacity-0');
        selectedBar.classList.add('opacity-100');
      }
    } else {
      card.classList.remove('border-slate-500', 'bg-slate-50', 'ring-2', 'ring-slate-300', 'shadow-md');
      card.classList.add('border-slate-200');
      if (selectedBar) {
        selectedBar.classList.remove('opacity-100');
        selectedBar.classList.add('opacity-0');
      }
    }
  }
}

function setFile(file) {
  selectedFile = file;
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  previewWrap.classList.remove('hidden');
  setResultState('empty');
  updateFlowStep(2);
  setStatus('');
}

function validateFile(file) {
  if (!file.type.startsWith('image/')) {
    return 'Please upload a valid image file.';
  }
  if (file.size > 15 * 1024 * 1024) {
    return 'Image is too large. Please use a file under 15MB.';
  }
  return null;
}

dropZone.addEventListener('click', () => imageInput.click());

dropZone.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    imageInput.click();
  }
});

dropZone.addEventListener('dragover', (event) => {
  event.preventDefault();
  dropZone.classList.add('border-slate-500', 'bg-slate-50', 'shadow-lg', 'shadow-slate-200/60');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('border-slate-500', 'bg-slate-50', 'shadow-lg', 'shadow-slate-200/60');
});

dropZone.addEventListener('drop', (event) => {
  event.preventDefault();
  dropZone.classList.remove('border-slate-500', 'bg-slate-50', 'shadow-lg', 'shadow-slate-200/60');

  const file = event.dataTransfer?.files?.[0];
  if (!file) {
    setStatus('Please drop an image file.', 'error');
    return;
  }

  const fileError = validateFile(file);
  if (fileError) {
    setStatus(fileError, 'error');
    return;
  }

  setFile(file);
});

imageInput.addEventListener('change', () => {
  const file = imageInput.files?.[0];
  if (!file) {
    return;
  }

  const fileError = validateFile(file);
  if (fileError) {
    setStatus(fileError, 'error');
    return;
  }

  setFile(file);
});

function attachStyleCardListeners() {
  for (const card of styleCards) {
    card.addEventListener('click', () => {
      const styleName = card.dataset.style;
      if (styleName) {
        setStyle(styleName);
        updateFlowStep(selectedFile ? 2 : 1);
      }
    });

    card.addEventListener('keydown', (event) => {
      const currentIndex = styleCards.indexOf(card);
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        const nextIndex = (currentIndex + 1) % styleCards.length;
        styleCards[nextIndex].focus();
        const styleName = styleCards[nextIndex].dataset.style;
        if (styleName) {
          setStyle(styleName);
        }
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        const prevIndex = (currentIndex - 1 + styleCards.length) % styleCards.length;
        styleCards[prevIndex].focus();
        const styleName = styleCards[prevIndex].dataset.style;
        if (styleName) {
          setStyle(styleName);
        }
      }
    });
  }
}

restageForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!selectedFile) {
    setStatus('Please upload a room photo first.', 'error');
    return;
  }

  try {
    setGeneratingState(true);
    updateFlowStep(3);
    setResultState('loading');
    setStatus('Generating renovated room image...', 'info');

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('user_style', styleSelect.value);
    formData.append('structure', 'hough');

    const response = await fetch('/api/restage', {
      method: 'POST',
      body: formData
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || 'Failed to generate image.');
    }

    beforeImage.src = previewUrl;
    afterImage.src = payload.outputUrl;
    if (downloadResultBtn) {
      downloadResultBtn.href = payload.outputUrl;
    }
    setResultState('ready');
    setStatus('Done. Use the slider to compare before and after.', 'success');
  } catch (error) {
    updateFlowStep(selectedFile ? 2 : 1);
    setResultState('empty');
    setStatus(error.message || 'Unexpected error happened.', 'error');
  } finally {
    setGeneratingState(false);
  }
});

// ─── Init ────────────────────────────────────────────────────────
updateFlowStep(1);
setResultState('empty');

// Load dynamic content from admin panel
Promise.all([loadStyles(), loadNavMenu()]).catch(() => {});