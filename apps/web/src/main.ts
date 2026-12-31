import { DEMO_SAMPLES, inspectText, sanitizeText, type InspectionResult, type RiskLevel, type Severity } from '@incolla/core';
import { parseLocalFile, parsePastedStructuredContent, type FileHiddenArtifact } from './file-parser.js';
import { getDict } from './i18n.js';
import { initShell } from './shell.js';
import './styles.css';
import { buildXrayFragment } from './xray.js';

let currentFileArtifacts: FileHiddenArtifact[] = [];
let hasLoadedFile = false;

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
const statPhishingEl = document.getElementById('stat-phishing')!;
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
const fileInputEl = document.getElementById('file-input') as HTMLInputElement;
const uploadFileBtn = document.getElementById('upload-file-btn') as HTMLButtonElement;
const fileDropzoneEl = document.getElementById('file-dropzone')!;
const fileStatusEl = document.getElementById('file-status')!;
const fileArtifactsBoxEl = document.getElementById('file-artifacts-box')!;
const fileArtifactsTitleEl = document.getElementById('file-artifacts-title')!;
const fileArtifactsListEl = document.getElementById('file-artifacts-list')!;

const shell = initShell(() => {
  if (currentFileArtifacts.length > 0) {
    renderFileArtifacts(currentFileArtifacts);
  }
  runInspection();
});

function riskLabel(level: RiskLevel): string {
  const d = getDict(shell.getLang());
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
  const d = getDict(shell.getLang());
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
  const dict = getDict(shell.getLang());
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

function renderFileArtifacts(artifacts: readonly FileHiddenArtifact[]): void {
  currentFileArtifacts = [...artifacts];
  fileArtifactsListEl.replaceChildren();
  if (artifacts.length === 0) {
    fileArtifactsBoxEl.hidden = true;
    return;
  }
  const dict = getDict(shell.getLang());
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
  const dict = getDict(shell.getLang());
  fileStatusEl.hidden = false;
  fileStatusEl.classList.remove('is-error');
  fileStatusEl.textContent = dict.fileParsing;

  try {
    const parsed = await parseLocalFile(file);
    hasLoadedFile = true;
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


function mergeFileArtifacts(result: InspectionResult, artifacts: readonly FileHiddenArtifact[]): void {
  if (artifacts.length === 0) return;
  const weights: Record<Severity, number> = { info: 2, low: 8, medium: 18, high: 35, critical: 55 };
  for (const art of artifacts) {
    const deceptive = /deceptive link mismatch/i.test(art.label);
    const nested = inspectText(art.content, { reportNonStandardSpaces: true });
    for (const finding of nested.findings) {
      result.findings.push({
        ...finding,
        id: `file-${result.findings.length + 1}-${finding.id}`,
        description: `${finding.description} Found inside hidden file content: ${art.label}.`,
      });
    }
    result.findings.push({
      id: `file-hidden-${result.findings.length + 1}`,
      category: deceptive ? 'phishing' : 'encoded_payload',
      severity: deceptive ? 'high' : 'medium',
      ruleId: deceptive ? 'PHISHING_LINK_MISMATCH' : 'FILE_HIDDEN_CONTENT',
      title: art.label,
      description: `Hidden content extracted from the file (${art.source}).`,
      start: 0,
      end: 0,
      line: 1,
      column: 1,
      match: art.content.slice(0, 200),
    });
  }

  let score = 0;
  let hasCritical = false;
  let hasHigh = false;
  const bySeverity = { info: 0, low: 0, medium: 0, high: 0, critical: 0 };
  for (const f of result.findings) {
    score += weights[f.severity];
    bySeverity[f.severity]++;
    if (f.severity === 'critical') hasCritical = true;
    if (f.severity === 'high') hasHigh = true;
  }
  const capped = Math.min(100, score);
  result.riskScore = capped;
  if (hasCritical || capped >= 75) result.riskLevel = 'critical';
  else if (hasHigh || capped >= 45) result.riskLevel = 'high';
  else if (capped >= 20) result.riskLevel = 'medium';
  else result.riskLevel = 'low';
  result.clean = result.findings.length === 0;
  result.stats.findingsBySeverity = bySeverity;
  result.stats.injectionCount = result.findings.filter((f) => f.category === 'prompt_injection').length;
  result.stats.phishingCount = result.findings.filter((f) => f.category === 'phishing').length;
}

function runInspection(): void {
  const dict = getDict(shell.getLang());
  const rawText = inputEl.value;

  // Auto-detect pasted raw RFC 5322 email source (with headers/MIME) or raw HTML
  let textToInspect = rawText;
  if (!hasLoadedFile) {
    const structured = parsePastedStructuredContent(rawText);
    if (structured) {
      textToInspect = structured.extractedText;
      renderFileArtifacts(structured.hiddenArtifacts);
      fileStatusEl.hidden = false;
      fileStatusEl.classList.remove('is-error');
      fileStatusEl.textContent =
        structured.detectedKind === 'eml'
          ? 'EML / MIME auto-decoded locally (0 bytes uploaded)'
          : 'HTML auto-parsed locally (links & hidden blocks extracted)';
    } else {
      renderFileArtifacts([]);
      fileStatusEl.hidden = true;
      fileStatusEl.textContent = '';
    }
  }

  const result = inspectText(textToInspect, {
    maxLength: Math.max(262_144, textToInspect.length),
    reportNonStandardSpaces: optNbspEl.checked,
  });
  mergeFileArtifacts(result, currentFileArtifacts);

  const sanitized = sanitizeText(textToInspect, {
    normalizeHomoglyphs: optHomoglyphsEl.checked,
  });

  metaCountsEl.textContent = `${result.stats.totalChars} ${dict.charsWord} · ${result.stats.totalLines} ${dict.linesWord}`;

  riskScoreEl.textContent = String(result.riskScore);
  riskBadgeEl.textContent = riskLabel(result.riskLevel);
  riskBadgeEl.className = `severity-badge sev-${result.riskLevel}`;
  verdictBarEl.className = `verdict-bar verdict-${result.riskLevel}`;

  if (rawText.length === 0) {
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
  statPhishingEl.textContent = String(result.stats.phishingCount);
  statDecodedEl.textContent = String(result.stats.decodedPayloadCount);

  findingsCountPillEl.textContent = String(result.findings.length);
  sanitizeCopyBtn.disabled = rawText.length === 0;
  applySanitizedBtn.disabled = !sanitized.changed;

  renderDecoded(result);

  xrayOutputEl.replaceChildren(buildXrayFragment(textToInspect, result.findings, dict.xrayEmpty));
  renderFindings(result);

  sanitizedOutputEl.textContent = sanitized.sanitized;
  sanitizedSummaryEl.textContent = sanitized.changed
    ? dict.sanitizedChanged
        .replace('{r}', String(sanitized.removedCount))
        .replace('{p}', String(sanitized.replacedCount))
    : dict.sanitizedNoChanges;
}

// Local file upload & drag-and-drop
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

// Sample buttons
document.querySelectorAll<HTMLButtonElement>('[data-sample]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.sample;
    const sample = DEMO_SAMPLES.find((s) => s.id === id);
    if (sample) {
      hasLoadedFile = false;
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
    hasLoadedFile = false;
    inputEl.value = text;
    runInspection();
  } catch {
    inputEl.focus();
  }
});

document.getElementById('clear-btn')?.addEventListener('click', () => {
  hasLoadedFile = false;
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
    sanitizeCopyBtn.textContent = getDict(shell.getLang()).btnCopied;
    window.setTimeout(() => {
      sanitizeCopyBtn.textContent = getDict(shell.getLang()).btnSanitizeCopy;
    }, 1500);
  } catch {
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

inputEl.addEventListener('input', () => {
  hasLoadedFile = false;
  runInspection();
});
optNbspEl.addEventListener('change', runInspection);
optHomoglyphsEl.addEventListener('change', runInspection);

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

// Load sample from ?sample= query param or default unicode_smuggling
const requestedSample = new URLSearchParams(window.location.search).get('sample');
const initialSample =
  DEMO_SAMPLES.find((s) => s.id === requestedSample) ??
  DEMO_SAMPLES.find((s) => s.id === 'unicode_smuggling');
if (initialSample) {
  inputEl.value = initialSample.text;
}
runInspection();
