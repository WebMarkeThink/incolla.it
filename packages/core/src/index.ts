import { scanHomoglyphs } from './homoglyphs.js';
import { scanInjections } from './injection.js';
import { scanPhishing } from './phishing.js';
import { sanitizeText } from './sanitize.js';
import { DEMO_SAMPLES, encodeUnicodeTags } from './samples.js';
import type {
  Finding,
  FindingCategory,
  InspectOptions,
  InspectionResult,
  InspectionStats,
  RiskLevel,
  Severity,
} from './types.js';
import { buildLineIndex, scanUnicode } from './unicode.js';
import { normalizeForDetection } from './injection.js';

export const CORE_VERSION = '0.1.0';
export const DEFAULT_MAX_LENGTH = 262_144; // 256 KB

const SEVERITY_WEIGHT: Record<Severity, number> = {
  info: 2,
  low: 8,
  medium: 18,
  high: 35,
  critical: 55,
};

function computeRisk(findings: readonly Finding[]): { riskScore: number; riskLevel: RiskLevel } {
  if (findings.length === 0) {
    return { riskScore: 0, riskLevel: 'clean' };
  }
  let score = 0;
  let hasCritical = false;
  let hasHigh = false;
  for (const f of findings) {
    score += SEVERITY_WEIGHT[f.severity];
    if (f.severity === 'critical') hasCritical = true;
    if (f.severity === 'high') hasHigh = true;
  }
  const capped = Math.min(100, score);
  let riskLevel: RiskLevel;
  if (hasCritical || capped >= 75) {
    riskLevel = 'critical';
  } else if (hasHigh || capped >= 45) {
    riskLevel = 'high';
  } else if (capped >= 20) {
    riskLevel = 'medium';
  } else {
    riskLevel = 'low';
  }
  return { riskScore: capped, riskLevel };
}

function emptyCategoryCounts(): Record<FindingCategory, number> {
  return {
    unicode_tag: 0,
    variation_selector: 0,
    zero_width: 0,
    bidi_control: 0,
    ansi_escape: 0,
    control_char: 0,
    non_standard_space: 0,
    homoglyph: 0,
    prompt_injection: 0,
    encoded_payload: 0,
    phishing: 0,
  };
}

function emptySeverityCounts(): Record<Severity, number> {
  return {
    info: 0,
    low: 0,
    medium: 0,
    high: 0,
    critical: 0,
  };
}

export function inspectText(input: string, options: InspectOptions = {}): InspectionResult {
  const maxLength = options.maxLength ?? DEFAULT_MAX_LENGTH;
  if (input.length > maxLength) {
    throw new RangeError(`Input exceeds maximum length of ${maxLength} characters.`);
  }

  const reportNonStandardSpaces = options.reportNonStandardSpaces ?? true;
  const lineIndex = buildLineIndex(input);

  const unicodeRes = scanUnicode(input, lineIndex, reportNonStandardSpaces);
  const homoglyphRes = scanHomoglyphs(input, lineIndex);
  const injectionRes = scanInjections(input, lineIndex, unicodeRes.decodedPayloads);
  const phishingRes = scanPhishing(input, lineIndex);

  const decodedPayloads = [...unicodeRes.decodedPayloads, ...injectionRes.decodedPayloads];
  const findings = [
    ...unicodeRes.findings,
    ...homoglyphRes.findings,
    ...injectionRes.findings,
    ...phishingRes.findings,
  ].sort((a, b) => a.start - b.start || a.end - b.end);


  const hiddenHtml =
    /<(?:span|div|p|font|td|a)\b[^>]*(?:style\s*=\s*["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0|font-size\s*:\s*0|color\s*:\s*(?:#fff(?:fff)?|white))[^"']*["']|\shidden(?:\s|>|=))[^>]*>[\s\S]*?<\/(?:span|div|p|font|td|a)>|<!--([\s\S]*?)-->/gi;
  hiddenHtml.lastIndex = 0;
  let hiddenMatch: RegExpExecArray | null;
  while ((hiddenMatch = hiddenHtml.exec(input)) !== null) {
    const start = hiddenMatch.index;
    const end = start + hiddenMatch[0].length;
    findings.push({
      id: `html-hidden-${findings.length + 1}`,
      category: 'encoded_payload',
      severity: 'medium',
      ruleId: 'HTML_HIDDEN_CONTENT',
      title: 'Hidden HTML content',
      description: 'HTML hides text with a comment, display:none, visibility:hidden, opacity:0, font-size:0, white text, or the hidden attribute.',
      start,
      end,
      line: 1,
      column: start + 1,
      match: hiddenMatch[0].slice(0, 200),
    });
  }

  const normalizedPhish = normalizeForDetection(input);
  if (normalizedPhish !== input) {
    const extra = scanPhishing(normalizedPhish, buildLineIndex(normalizedPhish));
    const seen = new Set(findings.map((f) => f.ruleId));
    for (const f of extra.findings) {
      if (seen.has(f.ruleId)) continue;
      findings.push({ ...f, id: `${f.id}-norm` });
      seen.add(f.ruleId);
    }
  }

  const findingsBySeverity = emptySeverityCounts();
  const findingsByCategory = emptyCategoryCounts();
  for (const f of findings) {
    findingsBySeverity[f.severity]++;
    findingsByCategory[f.category]++;
  }

  const { riskScore, riskLevel } = computeRisk(findings);

  let totalCodepoints = 0;
  for (const _ of input) {
    totalCodepoints++;
  }

  const stats: InspectionStats = {
    totalChars: input.length,
    totalCodepoints,
    totalLines: lineIndex.starts.length,
    hiddenCharCount: unicodeRes.hiddenCharCount,
    bidiCount: unicodeRes.bidiCount,
    homoglyphCount: homoglyphRes.homoglyphCount,
    injectionCount: injectionRes.injectionCount,
    phishingCount: phishingRes.phishingCount,
    decodedPayloadCount: decodedPayloads.length,
    findingsBySeverity,
    findingsByCategory,
  };

  return {
    version: CORE_VERSION,
    riskScore,
    riskLevel,
    clean: findings.length === 0,
    stats,
    decodedPayloads,
    findings,
  };
}

export { sanitizeText, DEMO_SAMPLES, encodeUnicodeTags };
export type * from './types.js';
