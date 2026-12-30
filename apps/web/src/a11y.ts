import { getDict, type Lang } from './i18n.js';

interface A11yState {
  scale: 100 | 112 | 125 | 138;
  highContrast: boolean;
  reduceMotion: boolean;
  textSpacing: boolean;
  simpleFont: boolean;
  underlineLinks: boolean;
  readingGuide: boolean;
  speechRate: 0.8 | 1 | 1.25;
}

const DEFAULT_STATE: A11yState = {
  scale: 100,
  highContrast: false,
  reduceMotion: false,
  textSpacing: false,
  simpleFont: false,
  underlineLinks: false,
  readingGuide: false,
  speechRate: 1,
};

const STORAGE_KEY = 'incolla_a11y_v1';
const VALID_SCALES = new Set([100, 112, 125, 138]);
const VALID_RATES = new Set([0.8, 1, 1.25]);

function loadState(): A11yState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      scale: VALID_SCALES.has(Number(parsed.scale)) ? (Number(parsed.scale) as A11yState['scale']) : 100,
      highContrast: parsed.highContrast === true,
      reduceMotion: parsed.reduceMotion === true,
      textSpacing: parsed.textSpacing === true,
      simpleFont: parsed.simpleFont === true,
      underlineLinks: parsed.underlineLinks === true,
      readingGuide: parsed.readingGuide === true,
      speechRate: VALID_RATES.has(Number(parsed.speechRate))
        ? (Number(parsed.speechRate) as A11yState['speechRate'])
        : 1,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState(state: A11yState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function applyState(state: A11yState): void {
  const root = document.documentElement;
  root.style.setProperty('--font-scale', `${state.scale}%`);
  root.setAttribute('data-contrast', state.highContrast ? 'high' : 'normal');
  root.setAttribute('data-reduce-motion', String(state.reduceMotion));
  root.setAttribute('data-text-spacing', String(state.textSpacing));
  root.setAttribute('data-simple-font', String(state.simpleFont));
  root.setAttribute('data-underline-links', String(state.underlineLinks));
  root.setAttribute('data-reading-guide', String(state.readingGuide));

  document.querySelectorAll<HTMLButtonElement>('.scale-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.scale) === state.scale));
  });

  document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.rate) === state.speechRate));
  });

  document.querySelectorAll<HTMLButtonElement>('[data-a11y-toggle]').forEach((btn) => {
    const key = btn.dataset.a11yToggle as keyof A11yState | undefined;
    if (key && typeof state[key] === 'boolean') {
      btn.setAttribute('aria-checked', String(state[key]));
    }
  });
}

function speechLocale(lang: Lang): string {
  switch (lang) {
    case 'it':
      return 'it-IT';
    case 'en':
      return 'en-US';
    case 'fr':
      return 'fr-FR';
    case 'es':
      return 'es-ES';
    case 'de':
      return 'de-DE';
    case 'zh-CN':
      return 'zh-CN';
  }
}

export function initAccessibility(getCurrentLang: () => Lang): void {
  let state = loadState();
  applyState(state);

  const dialog = document.getElementById('a11y-dialog') as HTMLDialogElement | null;
  const openBtn = document.getElementById('open-a11y-btn');
  const closeBtn = document.getElementById('close-a11y-btn');
  const resetBtn = document.getElementById('a11y-reset-btn');
  const guide = document.getElementById('reading-guide');
  const playBtn = document.getElementById('tts-play-btn');
  const stopBtn = document.getElementById('tts-stop-btn');
  const ttsStatus = document.getElementById('tts-status');

  openBtn?.addEventListener('click', () => {
    if (dialog && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }
  });

  closeBtn?.addEventListener('click', () => {
    dialog?.close();
  });

  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) {
      dialog.close();
    }
  });

  document.querySelectorAll<HTMLButtonElement>('.scale-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.scale);
      if (VALID_SCALES.has(val)) {
        state = { ...state, scale: val as A11yState['scale'] };
        applyState(state);
        saveState(state);
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-a11y-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.a11yToggle as keyof A11yState | undefined;
      if (key && typeof state[key] === 'boolean') {
        state = { ...state, [key]: !state[key] };
        applyState(state);
        saveState(state);
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rate = Number(btn.dataset.rate);
      if (VALID_RATES.has(rate)) {
        state = { ...state, speechRate: rate as A11yState['speechRate'] };
        applyState(state);
        saveState(state);
      }
    });
  });

  window.addEventListener('pointermove', (e) => {
    if (state.readingGuide && guide) {
      guide.style.top = `${e.clientY}px`;
    }
  });

  playBtn?.addEventListener('click', () => {
    const dict = getDict(getCurrentLang());
    if (!('speechSynthesis' in window)) {
      if (ttsStatus) ttsStatus.textContent = dict.ttsUnsupported;
      return;
    }
    window.speechSynthesis.cancel();
    const main = document.getElementById('main-content');
    const text = (main?.innerText ?? '').trim().slice(0, 4000);
    if (!text) return;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = speechLocale(getCurrentLang());
    utter.rate = state.speechRate;
    utter.onstart = () => {
      if (ttsStatus) ttsStatus.textContent = dict.ttsSpeaking;
    };
    utter.onend = () => {
      if (ttsStatus) ttsStatus.textContent = dict.ttsStopped;
    };
    window.speechSynthesis.speak(utter);
  });

  stopBtn?.addEventListener('click', () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (ttsStatus) ttsStatus.textContent = getDict(getCurrentLang()).ttsStopped;
  });

  resetBtn?.addEventListener('click', () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    state = { ...DEFAULT_STATE };
    applyState(state);
    saveState(state);
    if (ttsStatus) ttsStatus.textContent = '';
  });
}
