import {
  BENCHMARKS,
  centigradeToFahrenheit,
  fahrenheitToCentigrade,
  centigradeToKelvin,
  formatTemperature,
  formatInputNumber,
  parseTemperatureInput,
  describeTemperature
} from './converter.js';

const STORAGE_KEYS = {
  theme: 'c2f_theme',
  precision: 'c2f_precision',
  history: 'c2f_history'
};

const MAX_HISTORY_ITEMS = 8;

const state = {
  centigrade: 20,
  fahrenheit: 68,
  activeSource: 'centigrade', // 'centigrade' | 'fahrenheit'
  precision: 2,
  history: []
};

const dom = {
  instrument: document.getElementById('converter-instrument'),
  centigradeField: document.getElementById('centigrade-field'),
  fahrenheitField: document.getElementById('fahrenheit-field'),
  centigradeInput: document.getElementById('centigrade-input'),
  fahrenheitInput: document.getElementById('fahrenheit-input'),
  incCentigrade: document.getElementById('inc-centigrade'),
  decCentigrade: document.getElementById('dec-centigrade'),
  incFahrenheit: document.getElementById('inc-fahrenheit'),
  decFahrenheit: document.getElementById('dec-fahrenheit'),
  swapBtn: document.getElementById('swap-direction-btn'),
  slider: document.getElementById('temperature-slider'),
  gaugeFill: document.getElementById('gauge-fill'),
  thermalLabel: document.getElementById('thermal-label'),
  kelvinReadout: document.getElementById('kelvin-readout'),
  physicsWarning: document.getElementById('physics-warning'),
  formulaReadout: document.getElementById('formula-readout'),
  copyBtn: document.getElementById('copy-result-btn'),
  saveBtn: document.getElementById('save-history-btn'),
  clearBtn: document.getElementById('clear-btn'),
  benchmarksList: document.getElementById('benchmarks-list'),
  historySection: document.getElementById('history-section'),
  historyList: document.getElementById('history-list'),
  clearHistoryBtn: document.getElementById('clear-history-btn'),
  precisionButtons: Array.from(document.querySelectorAll('.precision-btn')),
  themeToggle: document.getElementById('theme-toggle')
};

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : raw;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

function initTheme() {
  const saved = readStorage(STORAGE_KEYS.theme, '');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved === 'dark' || saved === 'light' ? saved : prefersDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  writeStorage(STORAGE_KEYS.theme, next);
}

function loadPreferences() {
  const savedPrecision = Number(readStorage(STORAGE_KEYS.precision, '2'));
  if ([0, 1, 2].includes(savedPrecision)) {
    state.precision = savedPrecision;
  }

  try {
    const savedHistory = JSON.parse(readStorage(STORAGE_KEYS.history, '[]'));
    if (Array.isArray(savedHistory)) {
      state.history = savedHistory
        .filter((item) => typeof item?.c === 'number' && Number.isFinite(item.c))
        .slice(0, MAX_HISTORY_ITEMS);
    }
  } catch {
    state.history = [];
  }
}

function setPrecision(nextPrecision) {
  state.precision = nextPrecision;
  writeStorage(STORAGE_KEYS.precision, String(nextPrecision));

  dom.precisionButtons.forEach((btn) => {
    const active = Number(btn.dataset.precision) === nextPrecision;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (state.centigrade !== null) {
    if (state.activeSource === 'centigrade') {
      dom.fahrenheitInput.value = formatInputNumber(state.fahrenheit, state.precision);
    } else {
      dom.centigradeInput.value = formatInputNumber(state.centigrade, state.precision);
    }
  }
  renderReadouts();
  renderBenchmarks();
  renderHistory();
}

function updateActiveSource(source) {
  state.activeSource = source;
  dom.centigradeField.classList.toggle('is-primary', source === 'centigrade');
  dom.fahrenheitField.classList.toggle('is-primary', source === 'fahrenheit');
  dom.swapBtn.classList.toggle('is-swapped', source === 'fahrenheit');
}

function applyCentigrade(centigrade, { updateCentigradeInput = true } = {}) {
  updateActiveSource('centigrade');

  if (centigrade === null) {
    state.centigrade = null;
    state.fahrenheit = null;
    if (updateCentigradeInput) dom.centigradeInput.value = '';
    dom.fahrenheitInput.value = '';
    renderReadouts();
    renderBenchmarks();
    return;
  }

  state.centigrade = centigrade;
  state.fahrenheit = centigradeToFahrenheit(centigrade);

  if (updateCentigradeInput) {
    dom.centigradeInput.value = formatInputNumber(state.centigrade, state.precision);
  }
  dom.fahrenheitInput.value = formatInputNumber(state.fahrenheit, state.precision);

  renderReadouts();
  renderBenchmarks();
}

function applyFahrenheit(fahrenheit, { updateFahrenheitInput = true } = {}) {
  updateActiveSource('fahrenheit');

  if (fahrenheit === null) {
    state.centigrade = null;
    state.fahrenheit = null;
    if (updateFahrenheitInput) dom.fahrenheitInput.value = '';
    dom.centigradeInput.value = '';
    renderReadouts();
    renderBenchmarks();
    return;
  }

  state.fahrenheit = fahrenheit;
  state.centigrade = fahrenheitToCentigrade(fahrenheit);

  if (updateFahrenheitInput) {
    dom.fahrenheitInput.value = formatInputNumber(state.fahrenheit, state.precision);
  }
  dom.centigradeInput.value = formatInputNumber(state.centigrade, state.precision);

  renderReadouts();
  renderBenchmarks();
}

function renderReadouts() {
  if (state.centigrade === null || state.fahrenheit === null) {
    dom.instrument.dataset.tone = 'mild';
    dom.gaugeFill.style.width = '0%';
    dom.thermalLabel.textContent = 'Enter a temperature';
    dom.kelvinReadout.textContent = '— K';
    dom.physicsWarning.hidden = true;
    dom.formulaReadout.textContent = '°F = (°C × 9/5) + 32';
    return;
  }

  const info = describeTemperature(state.centigrade);
  dom.instrument.dataset.tone = info.tone;
  dom.gaugeFill.style.width = `${info.gaugePercent}%`;
  dom.slider.value = String(Math.max(-50, Math.min(150, state.centigrade)));
  dom.thermalLabel.textContent = info.label;

  const kelvin = centigradeToKelvin(state.centigrade);
  dom.kelvinReadout.textContent = `${formatTemperature(kelvin, state.precision)} K`;
  dom.physicsWarning.hidden = !info.belowAbsoluteZero;

  const cStr = formatInputNumber(state.centigrade, state.precision);
  const fStr = formatTemperature(state.fahrenheit, state.precision);
  const fInputStr = formatInputNumber(state.fahrenheit, state.precision);
  const cFormatted = formatTemperature(state.centigrade, state.precision);

  if (state.activeSource === 'centigrade') {
    dom.formulaReadout.textContent = `(${cStr} × 9/5) + 32 = ${fStr} °F`;
  } else {
    dom.formulaReadout.textContent = `(${fInputStr} − 32) × 5/9 = ${cFormatted} °C`;
  }
}

function renderBenchmarks() {
  dom.benchmarksList.innerHTML = '';

  BENCHMARKS.forEach((mark) => {
    const f = centigradeToFahrenheit(mark.centigrade);
    const isSelected =
      state.centigrade !== null && Math.abs(state.centigrade - mark.centigrade) < 0.005;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `benchmark-${mark.id}`;
    btn.className = `benchmark-btn${isSelected ? ' is-selected' : ''}`;
    btn.setAttribute('role', 'listitem');
    btn.title = mark.note;
    btn.innerHTML = `
      <span class="benchmark-name">${mark.label}</span>
      <span class="benchmark-values">${formatInputNumber(mark.centigrade, 2)} °C → ${formatInputNumber(f, state.precision)} °F</span>
    `;
    btn.addEventListener('click', () => {
      applyCentigrade(mark.centigrade);
      dom.centigradeInput.focus();
    });
    dom.benchmarksList.appendChild(btn);
  });
}

function saveCurrentToHistory() {
  if (state.centigrade === null || state.fahrenheit === null) return;

  const roundedC = Number(formatTemperature(state.centigrade, 2));
  const filtered = state.history.filter((entry) => Math.abs(entry.c - roundedC) > 1e-6);
  state.history = [{ c: roundedC }, ...filtered].slice(0, MAX_HISTORY_ITEMS);
  writeStorage(STORAGE_KEYS.history, JSON.stringify(state.history));
  renderHistory();
  flashButtonLabel(dom.saveBtn, 'Saved');
}

function renderHistory() {
  if (state.history.length === 0) {
    dom.historySection.hidden = true;
    dom.historyList.innerHTML = '';
    return;
  }

  dom.historySection.hidden = false;
  dom.historyList.innerHTML = '';

  state.history.forEach((entry, index) => {
    const f = centigradeToFahrenheit(entry.c);
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = `history-item-${index}`;
    btn.className = 'history-item-btn';
    btn.innerHTML = `
      <span>${formatInputNumber(entry.c, state.precision)} °C</span>
      <span class="history-arrow" aria-hidden="true">→</span>
      <span>${formatTemperature(f, state.precision)} °F</span>
    `;
    btn.addEventListener('click', () => {
      applyCentigrade(entry.c);
    });
    li.appendChild(btn);
    dom.historyList.appendChild(li);
  });
}

function flashButtonLabel(button, temporaryLabel) {
  const original = button.dataset.originalLabel || button.textContent;
  button.dataset.originalLabel = original;
  button.textContent = temporaryLabel;
  window.clearTimeout(Number(button.dataset.timeoutId));
  button.dataset.timeoutId = String(
    window.setTimeout(() => {
      button.textContent = original;
    }, 1200)
  );
}

async function copyResult() {
  if (state.centigrade === null || state.fahrenheit === null) return;
  const text = `${formatInputNumber(state.centigrade, state.precision)} °C = ${formatTemperature(state.fahrenheit, state.precision)} °F`;
  try {
    await navigator.clipboard.writeText(text);
    flashButtonLabel(dom.copyBtn, 'Copied');
  } catch {
    // Fallback selection copy
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    flashButtonLabel(dom.copyBtn, 'Copied');
  }
}

function bindEvents() {
  dom.centigradeInput.addEventListener('input', (event) => {
    const parsed = parseTemperatureInput(event.target.value);
    applyCentigrade(parsed, { updateCentigradeInput: false });
  });

  dom.fahrenheitInput.addEventListener('input', (event) => {
    const parsed = parseTemperatureInput(event.target.value);
    applyFahrenheit(parsed, { updateFahrenheitInput: false });
  });

  dom.incCentigrade.addEventListener('click', () => {
    const base = state.centigrade ?? 0;
    applyCentigrade(Math.round((base + 1) * 100) / 100);
  });

  dom.decCentigrade.addEventListener('click', () => {
    const base = state.centigrade ?? 0;
    applyCentigrade(Math.round((base - 1) * 100) / 100);
  });

  dom.incFahrenheit.addEventListener('click', () => {
    const base = state.fahrenheit ?? 32;
    applyFahrenheit(Math.round((base + 1) * 100) / 100);
  });

  dom.decFahrenheit.addEventListener('click', () => {
    const base = state.fahrenheit ?? 32;
    applyFahrenheit(Math.round((base - 1) * 100) / 100);
  });

  dom.swapBtn.addEventListener('click', () => {
    if (state.activeSource === 'centigrade') {
      updateActiveSource('fahrenheit');
      dom.fahrenheitInput.focus();
      dom.fahrenheitInput.select();
    } else {
      updateActiveSource('centigrade');
      dom.centigradeInput.focus();
      dom.centigradeInput.select();
    }
    renderReadouts();
  });

  dom.slider.addEventListener('input', (event) => {
    applyCentigrade(Number(event.target.value));
  });

  dom.copyBtn.addEventListener('click', copyResult);
  dom.saveBtn.addEventListener('click', saveCurrentToHistory);

  dom.clearBtn.addEventListener('click', () => {
    applyCentigrade(null);
    dom.centigradeInput.focus();
  });

  dom.clearHistoryBtn.addEventListener('click', () => {
    state.history = [];
    writeStorage(STORAGE_KEYS.history, '[]');
    renderHistory();
  });

  dom.precisionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPrecision(Number(btn.dataset.precision));
    });
  });

  dom.themeToggle.addEventListener('click', toggleTheme);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      applyCentigrade(null);
      dom.centigradeInput.focus();
    } else if (
      event.key === 'Enter' &&
      (document.activeElement === dom.centigradeInput || document.activeElement === dom.fahrenheitInput)
    ) {
      saveCurrentToHistory();
    }
  });
}

function init() {
  initTheme();
  loadPreferences();
  bindEvents();
  setPrecision(state.precision);
  applyCentigrade(state.centigrade);
}

init();
