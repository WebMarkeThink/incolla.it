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

  return {
    getLang: () => currentLang,
    openLegal,
  };
}
