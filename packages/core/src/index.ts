import { scanHomoglyphs } from './homoglyphs.js';
import { normalizeForDetection, scanInjections } from './injection.js';
import { scanHiddenMarkup } from './markup.js';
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
    hidden_markup: 0,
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
  const markupRes = scanHiddenMarkup(input, lineIndex);
  const homoglyphRes = scanHomoglyphs(input, lineIndex);
  const preDecodedPayloads = [...unicodeRes.decodedPayloads, ...markupRes.decodedPayloads];
  const injectionRes = scanInjections(input, lineIndex, preDecodedPayloads);
  const phishingRes = scanPhishing(input, lineIndex);

  // Also run phishing detection on NFKC + invisible-stripped copy (e.g. "c\u200Bonto b\u200Bancario s\u200Bospeso" or fullwidth URLs)
  const extraPhishingFindings: Finding[] = [];
  const normalizedForPhish = normalizeForDetection(input);
  if (normalizedForPhish !== input) {
    const extraPhish = scanPhishing(normalizedForPhish, buildLineIndex(normalizedForPhish));
    const seenPhishRules = new Set(phishingRes.findings.map((f) => f.ruleId));
    for (const f of extraPhish.findings) {
      if (seenPhishRules.has(f.ruleId)) continue;
      seenPhishRules.add(f.ruleId);
      extraPhishingFindings.push({
        ...f,
        id: `${f.id}-norm`,
        fromDecodedPayload: true,
      });
    }
  }

  const decodedPayloads = [...preDecodedPayloads, ...injectionRes.decodedPayloads];
  const findings = [
    ...unicodeRes.findings,
    ...markupRes.findings,
    ...homoglyphRes.findings,
    ...injectionRes.findings,
    ...phishingRes.findings,
    ...extraPhishingFindings,
  ].sort((a, b) => a.start - b.start || a.end - b.end);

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
    hiddenCharCount: unicodeRes.hiddenCharCount + markupRes.hiddenMarkupCount,
    bidiCount: unicodeRes.bidiCount,
    homoglyphCount: homoglyphRes.homoglyphCount,
    injectionCount: injectionRes.injectionCount,
    phishingCount: phishingRes.phishingCount + extraPhishingFindings.length,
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
