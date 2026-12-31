export type Severity = 'info' | 'low' | 'medium' | 'high' | 'critical';

export type RiskLevel = 'clean' | 'low' | 'medium' | 'high' | 'critical';

export type FindingCategory =
  | 'unicode_tag'
  | 'variation_selector'
  | 'zero_width'
  | 'bidi_control'
  | 'ansi_escape'
  | 'control_char'
  | 'non_standard_space'
  | 'homoglyph'
  | 'prompt_injection'
  | 'encoded_payload'
  | 'phishing'
  | 'hidden_markup';

export interface Finding {
  id: string;
  category: FindingCategory;
  severity: Severity;
  ruleId: string;
  title: string;
  description: string;
  /** UTF-16 start index in original input */
  start: number;
  /** UTF-16 end index (exclusive) in original input */
  end: number;
  /** 1-based line number */
  line: number;
  /** 1-based column number */
  column: number;
  /** Raw matched snippet (truncated if very long) */
  match: string;
  /** Codepoint representation e.g. "U+200B" or "U+E0061..U+E0074" */
  codepoints?: string;
  /** Decoded hidden text when applicable (Unicode Tags, Variation Selectors, Base64) */
  decoded?: string;
  /** Whether this finding came from analyzing a decoded hidden payload */
  fromDecodedPayload?: boolean;
}

export interface DecodedPayload {
  source: 'unicode_tag' | 'variation_selector' | 'base64' | 'html_hidden';
  start: number;
  end: number;
  line: number;
  column: number;
  decoded: string;
}

export interface InspectionStats {
  totalChars: number;
  totalCodepoints: number;
  totalLines: number;
  hiddenCharCount: number;
  bidiCount: number;
  homoglyphCount: number;
  injectionCount: number;
  phishingCount: number;
  decodedPayloadCount: number;
  findingsBySeverity: Record<Severity, number>;
  findingsByCategory: Record<FindingCategory, number>;
}

export interface InspectionResult {
  version: string;
  riskScore: number;
  riskLevel: RiskLevel;
  clean: boolean;
  stats: InspectionStats;
  decodedPayloads: DecodedPayload[];
  findings: Finding[];
}

export interface InspectOptions {
  /** Maximum characters to inspect (defaults to 262144) */
  maxLength?: number;
  /** Include non-standard spaces like NBSP as info findings (default: true) */
  reportNonStandardSpaces?: boolean;
}

export interface SanitizeOptions {
  removeUnicodeTags?: boolean;
  removeVariationSelectors?: boolean;
  removeZeroWidth?: boolean;
  removeBidiControls?: boolean;
  removeAnsiEscapes?: boolean;
  removeControlChars?: boolean;
  normalizeSpaces?: boolean;
  normalizeHomoglyphs?: boolean;
}

export interface SanitizeResult {
  sanitized: string;
  changed: boolean;
  removedCount: number;
  replacedCount: number;
  removedByCategory: Partial<Record<FindingCategory, number>>;
}
