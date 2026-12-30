import { DEMO_SAMPLES, inspectText, sanitizeText, type InspectionResult, type RiskLevel, type Severity } from '@incolla/core';
import { initAccessibility } from './a11y.js';
import { DOC_SNIPPETS, type DocSnippet } from './api-docs.js';
import { applyLanguage, detectInitialLang, getDict, isSupportedLang, type Lang } from './i18n.js';
import './styles.css';
import { buildXrayFragment } from './xray.js';

let currentLang: Lang = detectInitialLang();
let currentDocId: DocSnippet['id'] = 'mcp-config';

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

// Language switcher
document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('data-lang');
    if (isSupportedLang(next)) {
      currentLang = next;
      applyLanguage(currentLang, true);
      runInspection();
    }
  });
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
// Load default Unicode Smuggling demo on first load so the user immediately sees X-Ray + Decoded Payload in action
const initialSample = DEMO_SAMPLES.find((s) => s.id === 'unicode_smuggling');
if (initialSample) {
  inputEl.value = initialSample.text;
}
runInspection();
