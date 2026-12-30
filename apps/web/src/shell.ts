import { initAccessibility } from './a11y.js';
import { applyLanguage, detectInitialLang, isSupportedLang, type Lang } from './i18n.js';
import { getLegalDoc, type LegalDocId } from './legal.js';

export interface ShellController {
  getLang: () => Lang;
  openLegal: (id: LegalDocId) => void;
}

export function initShell(onLangChange?: (lang: Lang) => void): ShellController {
  let currentLang: Lang = detectInitialLang();
  let activeLegalDoc: LegalDocId | null = null;

  const legalDialogEl = document.getElementById('legal-dialog') as HTMLDialogElement | null;
  const legalDialogTitleEl = document.getElementById('legal-dialog-title');
  const legalDialogUpdatedEl = document.getElementById('legal-dialog-updated');
  const legalDialogBodyEl = document.getElementById('legal-dialog-body');
  const closeLegalBtn = document.getElementById('close-legal-btn');

  const openLegal = (id: LegalDocId): void => {
    activeLegalDoc = id;
    if (!legalDialogEl || !legalDialogTitleEl || !legalDialogUpdatedEl || !legalDialogBodyEl) return;
    const doc = getLegalDoc(currentLang, id);
    legalDialogTitleEl.textContent = doc.title;
    legalDialogUpdatedEl.textContent = doc.updated;
    legalDialogBodyEl.replaceChildren();

    const frag = document.createDocumentFragment();
    for (const sec of doc.sections) {
      const sectionEl = document.createElement('section');
      sectionEl.className = 'legal-section';

      const h3 = document.createElement('h3');
      h3.textContent = sec.heading;
      sectionEl.append(h3);

      for (const para of sec.paragraphs) {
        const p = document.createElement('p');
        p.textContent = para;
        sectionEl.append(p);
      }
      frag.append(sectionEl);
    }
    legalDialogBodyEl.append(frag);

    if (!legalDialogEl.open && typeof legalDialogEl.showModal === 'function') {
      legalDialogEl.showModal();
    }
  };

  // Language switcher
  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-lang');
      if (isSupportedLang(next)) {
        currentLang = next;
        applyLanguage(currentLang, true);
        if (activeLegalDoc && legalDialogEl?.open) {
          openLegal(activeLegalDoc);
        }
        onLangChange?.(currentLang);
      }
    });
  });

  // Legal modal triggers
  document.querySelectorAll<HTMLButtonElement>('[data-legal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.legal as LegalDocId | undefined;
      if (id === 'privacy' || id === 'cookie' || id === 'legal') {
        openLegal(id);
      }
    });
  });

  closeLegalBtn?.addEventListener('click', () => {
    legalDialogEl?.close();
  });

  legalDialogEl?.addEventListener('click', (e) => {
    if (e.target === legalDialogEl) {
      legalDialogEl.close();
    }
  });

  applyLanguage(currentLang, false);
  initAccessibility(() => currentLang);

  // Register offline-first PWA Service Worker
  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // ignore SW registration failure in restricted contexts
      });
    });
  }

  // Optional 1-click PWA install button when supported by browser
  interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  }
  const installBtn = document.getElementById('install-app-btn') as HTMLButtonElement | null;
  let deferredPrompt: BeforeInstallPromptEvent | null = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    if (installBtn) installBtn.hidden = false;
  });

  installBtn?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.hidden = true;
  });

  return {
    getLang: () => currentLang,
    openLegal,
  };
}
