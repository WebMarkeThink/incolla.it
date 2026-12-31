import {
  DEMO_SAMPLES,
  inspectText,
  sanitizeText,
  type Finding,
  type InspectionResult,
  type RiskLevel,
  type Severity,
} from '@incolla/core';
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

const SEVERITY_WEIGHT: Record<Severity, number> = {
  info: 2,
  low: 8,
  medium: 18,
  high: 35,
  critical: 55,
};

function mergeFileArtifactsIntoResult(
  base: InspectionResult,
  artifacts: readonly FileHiddenArtifact[],
): InspectionResult {
  if (artifacts.length === 0) return base;

  const findings: Finding[] = [...base.findings];
  const decodedPayloads = [...base.decodedPayloads];
  const stats = {
    ...base.stats,
    findingsBySeverity: { ...base.stats.findingsBySeverity },
    findingsByCategory: { ...base.stats.findingsByCategory },
  };

  let artSeq = 0;
  for (const art of artifacts) {
    const isDeceptiveLink = /deceptive link mismatch/i.test(art.label);
    const isPhishingArtifact =
      isDeceptiveLink || /domain mismatch|<form>/i.test(art.label);

    const category = isPhishingArtifact ? 'phishing' : 'hidden_markup';
    const severity: Severity = isDeceptiveLink
      ? 'critical'
      : isPhishingArtifact || /vanish|white|micro|css hidden|display="none"/i.test(art.label)
        ? 'high'
        : 'medium';

    const artFinding: Finding = {
      id: `file-art-${++artSeq}`,
      category,
      severity,
      ruleId: isDeceptiveLink
        ? 'FILE_DECEPTIVE_LINK_MISMATCH'
        : isPhishingArtifact
          ? 'FILE_PHISHING_ARTIFACT'
          : 'FILE_HIDDEN_CONTENT',
      title: `${art.source}: ${art.label}`,
      description: isPhishingArtifact
        ? 'Suspicious link or header mismatch detected inside file structure.'
        : 'Hidden text or concealed element detected inside file structure (invisible to normal visual inspection).',
      start: 0,
      end: 0,
      line: 1,
      column: 1,
      match: art.content.slice(0, 200),
      decoded: art.content.slice(0, 300),
      fromDecodedPayload: true,
    };

    findings.push(artFinding);
    stats.findingsBySeverity[severity]++;
    stats.findingsByCategory[category]++;
    if (isPhishingArtifact) {
      stats.phishingCount++;
    } else {
      stats.hiddenCharCount++;
    }

    // Recursively inspect the artifact content itself (catches prompt injections inside HTML comments / DOCX vanish / etc.)
    if (art.content.trim().length > 0) {
      const sub = inspectText(art.content, {
        maxLength: Math.max(262_144, art.content.length),
        reportNonStandardSpaces: false,
      });
      for (const sf of sub.findings) {
        // Avoid duplicating an identical HTML comment/CSS finding already represented by artFinding
        if (sf.category === 'hidden_markup' && !isPhishingArtifact) continue;
        const promoted: Finding = {
          ...sf,
          id: `file-sub-${artSeq}-${sf.id}`,
          title: `[${art.source}] ${sf.title}`,
          fromDecodedPayload: true,
        };
        findings.push(promoted);
        stats.findingsBySeverity[promoted.severity]++;
        stats.findingsByCategory[promoted.category]++;
        if (promoted.category === 'prompt_injection' || promoted.category === 'encoded_payload') {
          stats.injectionCount++;
        } else if (promoted.category === 'phishing') {
          stats.phishingCount++;
        } else if (promoted.category === 'bidi_control') {
          stats.bidiCount++;
        } else if (promoted.category === 'homoglyph') {
          stats.homoglyphCount++;
        }
      }
      for (const dp of sub.decodedPayloads) {
        decodedPayloads.push(dp);
      }
    }
  }

  stats.decodedPayloadCount = decodedPayloads.length;

  // Recompute risk score & level across all merged findings
  let score = 0;
  let hasCritical = false;
  let hasHigh = false;
  for (const f of findings) {
    score += SEVERITY_WEIGHT[f.severity];
    if (f.severity === 'critical') hasCritical = true;
    if (f.severity === 'high') hasHigh = true;
  }
  const riskScore = Math.min(100, score);
  let riskLevel: RiskLevel;
  if (findings.length === 0) {
    riskLevel = 'clean';
  } else if (hasCritical || riskScore >= 75) {
    riskLevel = 'critical';
  } else if (hasHigh || riskScore >= 45) {
    riskLevel = 'high';
  } else if (riskScore >= 20) {
    riskLevel = 'medium';
  } else {
    riskLevel = 'low';
  }

  return {
    ...base,
    riskScore,
    riskLevel,
    clean: findings.length === 0,
    stats,
    decodedPayloads,
    findings,
  };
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

  const baseResult = inspectText(textToInspect, {
    maxLength: Math.max(262_144, textToInspect.length),
    reportNonStandardSpaces: optNbspEl.checked,
  });

  // Merge file/HTML hidden artifacts into the final verdict & recursively inspect their text
  const result = mergeFileArtifactsIntoResult(baseResult, currentFileArtifacts);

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
