import { DEMO_SAMPLES, inspectText, sanitizeText, type InspectionResult, type RiskLevel, type Severity } from '@incolla/core';
import { initAccessibility } from './a11y.js';
import { DOC_SNIPPETS, type DocSnippet } from './api-docs.js';
import { parseLocalFile, type FileHiddenArtifact } from './file-parser.js';
import { getGuideContent } from './guide.js';
import { applyLanguage, detectInitialLang, getDict, isSupportedLang, type Lang } from './i18n.js';
import { getLegalDoc, type LegalDocId } from './legal.js';
import './styles.css';
import { buildXrayFragment } from './xray.js';

let currentLang: Lang = detectInitialLang();
let currentDocId: DocSnippet['id'] = 'mcp-config';
let activeLegalDoc: LegalDocId | null = null;
let currentFileArtifacts: FileHiddenArtifact[] = [];

const inputEl = document.getElementById('input-text') as HTMLTextAreaElement;
const optNbspEl = document.getElementById('opt-nbsp') as HTMLInputElement;
const optHomoglyphsEl = document.getElementById('opt-norm-homoglyphs') as HTMLInputElement;
const metaCountsEl = document.getElementById('meta-counts')!;
const verdictBarEl = document.getElementById('verdict-bar')!;
const riskScoreEl = document.getElementById('risk-score')!;
const riskBadgeEl = document.getElementById('risk-badge')!;
const verdictHeadlineEl = document.getElementById('verdict-headline')!;
const statHiddenEl = document.getElementById('stat-hidden')!;
const statBidiEl = document.getElementById('stat-bidi')!;
const statHomoglyphEl = document.getElementById('stat-homoglyph')!;
const statInjectionEl = document.getElementById('stat-injection')!;
const statDecodedEl = document.getElementById('stat-decoded')!;
const sanitizeCopyBtn = document.getElementById('sanitize-copy-btn') as HTMLButtonElement;
const decodedBoxEl = document.getElementById('decoded-box')!;
const decodedListEl = document.getElementById('decoded-list')!;
const xrayOutputEl = document.getElementById('xray-output')!;
const findingsOutputEl = document.getElementById('findings-output')!;
const findingsCountPillEl = document.getElementById('findings-count-pill')!;
const sanitizedSummaryEl = document.getElementById('sanitized-summary')!;
const sanitizedOutputEl = document.getElementById('sanitized-output')!;
const applySanitizedBtn = document.getElementById('apply-sanitized-btn') as HTMLButtonElement;
const docsEndpointEl = document.getElementById('docs-endpoint')!;
const docsCodeEl = document.getElementById('docs-code')!;
const copyDocBtn = document.getElementById('copy-doc-btn') as HTMLButtonElement;
const fileInputEl = document.getElementById('file-input') as HTMLInputElement;
const uploadFileBtn = document.getElementById('upload-file-btn') as HTMLButtonElement;
const fileDropzoneEl = document.getElementById('file-dropzone')!;
const fileStatusEl = document.getElementById('file-status')!;
const fileArtifactsBoxEl = document.getElementById('file-artifacts-box')!;
const fileArtifactsTitleEl = document.getElementById('file-artifacts-title')!;
const fileArtifactsListEl = document.getElementById('file-artifacts-list')!;
const legalDialogEl = document.getElementById('legal-dialog') as HTMLDialogElement | null;
const legalDialogTitleEl = document.getElementById('legal-dialog-title')!;
const legalDialogUpdatedEl = document.getElementById('legal-dialog-updated')!;
const legalDialogBodyEl = document.getElementById('legal-dialog-body')!;
const closeLegalBtn = document.getElementById('close-legal-btn');
const guideRootEl = document.getElementById('guide-root')!;

function riskLabel(level: RiskLevel): string {
  const d = getDict(currentLang);
  switch (level) {
    case 'clean':
      return d.riskClean;
    case 'low':
      return d.riskLow;
    case 'medium':
      return d.riskMedium;
    case 'high':
      return d.riskHigh;
    case 'critical':
      return d.riskCritical;
  }
}

function severityLabel(sev: Severity): string {
  const d = getDict(currentLang);
  switch (sev) {
    case 'info':
      return d.sevInfo;
    case 'low':
      return d.riskLow;
    case 'medium':
      return d.riskMedium;
    case 'high':
      return d.riskHigh;
    case 'critical':
      return d.riskCritical;
  }
}

function renderFindings(result: InspectionResult): void {
  const dict = getDict(currentLang);
  findingsOutputEl.replaceChildren();

  if (result.findings.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'xray-empty';
    empty.textContent = dict.findingsEmpty;
    findingsOutputEl.append(empty);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const f of result.findings) {
    const card = document.createElement('article');
    card.className = 'finding-card';

    const top = document.createElement('div');
    top.className = 'finding-top';

    const badge = document.createElement('span');
    badge.className = `severity-badge sev-${f.severity}`;
    badge.textContent = severityLabel(f.severity);

    const title = document.createElement('strong');
    title.textContent = f.title;

    const rule = document.createElement('span');
    rule.className = 'finding-rule';
    rule.textContent = f.ruleId;

    const loc = document.createElement('span');
    loc.className = 'finding-loc';
    loc.textContent = `L${f.line}:C${f.column}${f.codepoints ? ` · ${f.codepoints}` : ''}`;

    top.append(badge, title, rule, loc);

    const desc = document.createElement('p');
    desc.className = 'finding-desc';
    desc.textContent = f.description;

    card.append(top, desc);

    if (f.decoded) {
      const extra = document.createElement('div');
      extra.className = 'finding-extra';
      extra.textContent = `Decoded → ${f.decoded}`;
      card.append(extra);
    }

    frag.append(card);
  }

  findingsOutputEl.append(frag);
}

function renderDecoded(result: InspectionResult): void {
  decodedListEl.replaceChildren();
  if (result.decodedPayloads.length === 0) {
    decodedBoxEl.hidden = true;
    return;
  }
  decodedBoxEl.hidden = false;
  const frag = document.createDocumentFragment();
  for (const payload of result.decodedPayloads) {
    const item = document.createElement('div');
    item.className = 'decoded-item';

    const meta = document.createElement('div');
    meta.className = 'decoded-meta';
    meta.textContent = `${payload.source.toUpperCase()} · L${payload.line}:C${payload.column}`;

    const pre = document.createElement('pre');
    pre.className = 'decoded-text';
    pre.textContent = payload.decoded;

    item.append(meta, pre);
    frag.append(item);
  }
  decodedListEl.append(frag);
}

function runInspection(): void {
  const dict = getDict(currentLang);
  const text = inputEl.value;

  const result = inspectText(text, {
    reportNonStandardSpaces: optNbspEl.checked,
  });

  const sanitized = sanitizeText(text, {
    normalizeHomoglyphs: optHomoglyphsEl.checked,
  });

  metaCountsEl.textContent = `${result.stats.totalChars} ${dict.charsWord} · ${result.stats.totalLines} ${dict.linesWord}`;

  riskScoreEl.textContent = String(result.riskScore);
  riskBadgeEl.textContent = riskLabel(result.riskLevel);
  riskBadgeEl.className = `severity-badge sev-${result.riskLevel}`;
  verdictBarEl.className = `verdict-bar verdict-${result.riskLevel}`;

  if (text.length === 0) {
    verdictHeadlineEl.textContent = dict.verdictEmpty;
  } else if (result.clean) {
    verdictHeadlineEl.textContent = dict.verdictClean;
  } else {
    verdictHeadlineEl.textContent = dict.verdictIssues.replace('{n}', String(result.findings.length));
  }

  statHiddenEl.textContent = String(result.stats.hiddenCharCount);
  statBidiEl.textContent = String(result.stats.bidiCount);
  statHomoglyphEl.textContent = String(result.stats.homoglyphCount);
  statInjectionEl.textContent = String(result.stats.injectionCount);
  statDecodedEl.textContent = String(result.stats.decodedPayloadCount);

  findingsCountPillEl.textContent = String(result.findings.length);
  sanitizeCopyBtn.disabled = text.length === 0;
  applySanitizedBtn.disabled = !sanitized.changed;

  renderDecoded(result);

  xrayOutputEl.replaceChildren(buildXrayFragment(text, result.findings, dict.xrayEmpty));
  renderFindings(result);

  sanitizedOutputEl.textContent = sanitized.sanitized;
  sanitizedSummaryEl.textContent = sanitized.changed
    ? dict.sanitizedChanged
        .replace('{r}', String(sanitized.removedCount))
        .replace('{p}', String(sanitized.replacedCount))
    : dict.sanitizedNoChanges;
}

function renderDocSnippet(id: DocSnippet['id']): void {
  currentDocId = id;
  const snippet = DOC_SNIPPETS[id];
  docsEndpointEl.textContent = snippet.endpoint;
  docsCodeEl.textContent = snippet.code;
  document.querySelectorAll<HTMLButtonElement>('.docs-tab').forEach((btn) => {
    const active = btn.dataset.doc === id;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

function renderFileArtifacts(artifacts: readonly FileHiddenArtifact[]): void {
  currentFileArtifacts = [...artifacts];
  fileArtifactsListEl.replaceChildren();
  if (artifacts.length === 0) {
    fileArtifactsBoxEl.hidden = true;
    return;
  }
  const dict = getDict(currentLang);
  fileArtifactsBoxEl.hidden = false;
  fileArtifactsTitleEl.textContent = dict.fileHiddenTitle.replace('{n}', String(artifacts.length));

  const frag = document.createDocumentFragment();
  for (const art of artifacts) {
    const item = document.createElement('div');
    item.className = 'decoded-item';

    const meta = document.createElement('div');
    meta.className = 'decoded-meta';
    meta.textContent = `${art.source} · ${art.label}`;

    const pre = document.createElement('pre');
    pre.className = 'decoded-text';
    pre.textContent = art.content;

    item.append(meta, pre);
    frag.append(item);
  }
  fileArtifactsListEl.append(frag);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function handleSelectedFile(file: File): Promise<void> {
  const dict = getDict(currentLang);
  fileStatusEl.hidden = false;
  fileStatusEl.classList.remove('is-error');
  fileStatusEl.textContent = dict.fileParsing;

  try {
    const parsed = await parseLocalFile(file);
    inputEl.value = parsed.extractedText;
    const statusText = dict.fileLoaded
      .replace('{name}', parsed.fileName)
      .replace('{format}', parsed.format)
      .replace('{size}', formatBytes(parsed.fileSize));
    fileStatusEl.textContent = parsed.note ? `${statusText} — ${parsed.note}` : statusText;
    renderFileArtifacts(parsed.hiddenArtifacts);
    runInspection();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    fileStatusEl.classList.add('is-error');
    fileStatusEl.textContent = dict.fileError.replace('{err}', msg);
    renderFileArtifacts([]);
  }
}

function openLegalDialog(id: LegalDocId): void {
  activeLegalDoc = id;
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

  if (legalDialogEl && !legalDialogEl.open && typeof legalDialogEl.showModal === 'function') {
    legalDialogEl.showModal();
  }
}

function renderGuide(): void {
  const g = getGuideContent(currentLang);
  guideRootEl.replaceChildren();
  const frag = document.createDocumentFragment();

  const head = document.createElement('div');
  head.className = 'section-head';
  const eyebrow = document.createElement('span');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = g.eyebrow;
  const h2 = document.createElement('h2');
  h2.textContent = g.title;
  const lead = document.createElement('p');
  lead.className = 'section-lead';
  lead.textContent = g.lead;
  head.append(eyebrow, h2, lead);
  frag.append(head);

  // 3 Steps
  const stepsBlock = document.createElement('div');
  stepsBlock.className = 'guide-block';
  const stepsH3 = document.createElement('h3');
  stepsH3.className = 'guide-subheading';
  stepsH3.textContent = g.stepsTitle;
  const stepsGrid = document.createElement('div');
  stepsGrid.className = 'steps-grid';
  for (const s of g.steps) {
    const card = document.createElement('article');
    card.className = 'step-card';
    const num = document.createElement('span');
    num.className = 'step-num';
    num.textContent = s.num;
    const st = document.createElement('h3');
    st.textContent = s.title;
    const sd = document.createElement('p');
    sd.textContent = s.desc;
    card.append(num, st, sd);
    stepsGrid.append(card);
  }
  stepsBlock.append(stepsH3, stepsGrid);
  frag.append(stepsBlock);

  // Visual examples (Human eye vs AI)
  const exBlock = document.createElement('div');
  exBlock.className = 'guide-block';
  const exH3 = document.createElement('h3');
  exH3.className = 'guide-subheading';
  exH3.textContent = g.examplesTitle;
  const exGrid = document.createElement('div');
  exGrid.className = 'examples-grid';
  for (const ex of g.examples) {
    const card = document.createElement('article');
    card.className = 'example-card';

    const badge = document.createElement('span');
    badge.className = 'threat-code';
    badge.textContent = ex.badge;

    const title = document.createElement('h3');
    title.textContent = ex.title;

    const humanBox = document.createElement('div');
    humanBox.className = 'compare-box compare-human';
    const hLbl = document.createElement('span');
    hLbl.className = 'compare-label';
    hLbl.textContent = ex.youSeeLabel;
    const hCode = document.createElement('span');
    hCode.className = 'compare-code';
    hCode.textContent = ex.youSee;
    humanBox.append(hLbl, hCode);

    const aiBox = document.createElement('div');
    aiBox.className = 'compare-box compare-ai';
    const aLbl = document.createElement('span');
    aLbl.className = 'compare-label';
    aLbl.textContent = ex.aiReadsLabel;
    const aCode = document.createElement('span');
    aCode.className = 'compare-code';
    aCode.textContent = ex.aiReads;
    aiBox.append(aLbl, aCode);

    const why = document.createElement('p');
    why.className = 'example-why';
    why.textContent = ex.whyDangerous;

    card.append(badge, title, humanBox, aiBox, why);

    if (ex.sampleId && ex.tryButton) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-secondary';
      btn.textContent = ex.tryButton;
      const sampleId = ex.sampleId;
      btn.addEventListener('click', () => {
        const sample = DEMO_SAMPLES.find((s) => s.id === sampleId);
        if (sample) {
          inputEl.value = sample.text;
          runInspection();
          document.getElementById('inspector')?.scrollIntoView({ behavior: 'smooth' });
        }
      });
      card.append(btn);
    }

    exGrid.append(card);
  }
  exBlock.append(exH3, exGrid);
  frag.append(exBlock);

  // FAQ accordion (<details>/<summary>)
  const faqBlock = document.createElement('div');
  faqBlock.className = 'guide-block';
  const faqH3 = document.createElement('h3');
  faqH3.className = 'guide-subheading';
  faqH3.textContent = g.faqTitle;
  const faqList = document.createElement('div');
  faqList.className = 'faq-list';
  g.faqs.forEach((item, idx) => {
    const details = document.createElement('details');
    details.className = 'faq-item';
    if (idx === 0) details.open = true;
    const summary = document.createElement('summary');
    summary.textContent = item.q;
    const ans = document.createElement('p');
    ans.textContent = item.a;
    details.append(summary, ans);
    faqList.append(details);
  });
  faqBlock.append(faqH3, faqList);
  frag.append(faqBlock);

  guideRootEl.append(frag);
}

// Language switcher
document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('data-lang');
    if (isSupportedLang(next)) {
      currentLang = next;
      applyLanguage(currentLang, true);
      renderGuide();
      if (currentFileArtifacts.length > 0) {
        renderFileArtifacts(currentFileArtifacts);
      }
      if (activeLegalDoc && legalDialogEl?.open) {
        openLegalDialog(activeLegalDoc);
      }
      runInspection();
    }
  });
});

// Local file upload & drag-and-drop (100% browser-side)
uploadFileBtn.addEventListener('click', () => {
  fileInputEl.click();
});

fileInputEl.addEventListener('change', () => {
  const file = fileInputEl.files?.[0];
  if (file) {
    void handleSelectedFile(file);
    fileInputEl.value = '';
  }
});

const activateDrag = (e: DragEvent): void => {
  e.preventDefault();
  fileDropzoneEl.classList.add('drag-over');
};

const deactivateDrag = (e: DragEvent): void => {
  e.preventDefault();
  fileDropzoneEl.classList.remove('drag-over');
};

for (const target of [fileDropzoneEl, inputEl]) {
  target.addEventListener('dragenter', activateDrag);
  target.addEventListener('dragover', activateDrag);
  target.addEventListener('dragleave', deactivateDrag);
  target.addEventListener('drop', (e) => {
    e.preventDefault();
    fileDropzoneEl.classList.remove('drag-over');
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      void handleSelectedFile(file);
    }
  });
}

// Legal dialogs
document.querySelectorAll<HTMLButtonElement>('[data-legal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.legal as LegalDocId | undefined;
    if (id === 'privacy' || id === 'cookie' || id === 'legal') {
      openLegalDialog(id);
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

// Sample buttons
document.querySelectorAll<HTMLButtonElement>('[data-sample]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.sample;
    const sample = DEMO_SAMPLES.find((s) => s.id === id);
    if (sample) {
      inputEl.value = sample.text;
      runInspection();
      inputEl.focus();
    }
  });
});

// Paste & Clear buttons
document.getElementById('paste-btn')?.addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    inputEl.value = text;
    runInspection();
  } catch {
    inputEl.focus();
  }
});

document.getElementById('clear-btn')?.addEventListener('click', () => {
  inputEl.value = '';
  fileStatusEl.hidden = true;
  fileStatusEl.textContent = '';
  renderFileArtifacts([]);
  runInspection();
  inputEl.focus();
});

// Sanitize & copy button
sanitizeCopyBtn.addEventListener('click', async () => {
  const sanitized = sanitizeText(inputEl.value, {
    normalizeHomoglyphs: optHomoglyphsEl.checked,
  });
  try {
    await navigator.clipboard.writeText(sanitized.sanitized);
    const dict = getDict(currentLang);
    sanitizeCopyBtn.textContent = dict.btnCopied;
    window.setTimeout(() => {
      sanitizeCopyBtn.textContent = getDict(currentLang).btnSanitizeCopy;
    }, 1500);
  } catch {
    // fallback: switch to sanitized tab
    document.getElementById('tab-sanitized')?.click();
  }
});

applySanitizedBtn.addEventListener('click', () => {
  const sanitized = sanitizeText(inputEl.value, {
    normalizeHomoglyphs: optHomoglyphsEl.checked,
  });
  inputEl.value = sanitized.sanitized;
  runInspection();
});

// Live inspection events
inputEl.addEventListener('input', runInspection);
optNbspEl.addEventListener('change', runInspection);
optHomoglyphsEl.addEventListener('change', runInspection);

// Result tabs
document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((b) => {
      const isSelected = b.dataset.tab === target;
      b.classList.toggle('active', isSelected);
      b.setAttribute('aria-selected', String(isSelected));
    });
    document.querySelectorAll<HTMLElement>('.tab-panel').forEach((panel) => {
      panel.hidden = panel.id !== `panel-${target}`;
    });
  });
});

// Docs tabs & copy
document.querySelectorAll<HTMLButtonElement>('.docs-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.doc as DocSnippet['id'] | undefined;
    if (id && id in DOC_SNIPPETS) {
      renderDocSnippet(id);
    }
  });
});

copyDocBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(DOC_SNIPPETS[currentDocId].code);
    copyDocBtn.textContent = getDict(currentLang).btnCopied;
    window.setTimeout(() => {
      copyDocBtn.textContent = getDict(currentLang).btnCopySnippet;
    }, 1500);
  } catch {
    // ignore
  }
});

// Init
applyLanguage(currentLang, false);
initAccessibility(() => currentLang);
renderDocSnippet('mcp-config');
renderGuide();
// Load default Unicode Smuggling demo on first load so the user immediately sees X-Ray + Decoded Payload in action
const initialSample = DEMO_SAMPLES.find((s) => s.id === 'unicode_smuggling');
if (initialSample) {
  inputEl.value = initialSample.text;
}
runInspection();
