import type { DecodedPayload, Finding } from './types.js';

export interface LineIndex {
  starts: number[];
}

export function buildLineIndex(text: string): LineIndex {
  const starts: number[] = [0];
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 0x0a) {
      starts.push(i + 1);
    }
  }
  return { starts };
}

export function offsetToLineCol(index: LineIndex, offset: number): { line: number; column: number } {
  const starts = index.starts;
  let lo = 0;
  let hi = starts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const midStart = starts[mid] ?? 0;
    if (midStart <= offset) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  const lineIdx = Math.max(0, hi);
  const lineStart = starts[lineIdx] ?? 0;
  return {
    line: lineIdx + 1,
    column: offset - lineStart + 1,
  };
}

export function formatCodepoint(cp: number): string {
  return `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;
}

export const ZERO_WIDTH_MAP: ReadonlyMap<number, string> = new Map([
  [0x00ad, 'SOFT HYPHEN'],
  [0x034f, 'COMBINING GRAPHEME JOINER'],
  [0x061c, 'ARABIC LETTER MARK'],
  [0x115f, 'HANGUL CHOSEONG FILLER'],
  [0x1160, 'HANGUL JUNGSEONG FILLER'],
  [0x17b4, 'KHMER VOWEL INHERENT AQ'],
  [0x17b5, 'KHMER VOWEL INHERENT AA'],
  [0x180e, 'MONGOLIAN VOWEL SEPARATOR'],
  [0x200b, 'ZERO WIDTH SPACE'],
  [0x200c, 'ZERO WIDTH NON-JOINER'],
  [0x200d, 'ZERO WIDTH JOINER'],
  [0x2060, 'WORD JOINER'],
  [0x2061, 'FUNCTION APPLICATION'],
  [0x2062, 'INVISIBLE TIMES'],
  [0x2063, 'INVISIBLE SEPARATOR'],
  [0x2064, 'INVISIBLE PLUS'],
  [0x2800, 'BRAILLE PATTERN BLANK'],
  [0x3164, 'HANGUL FILLER'],
  [0xfeff, 'ZERO WIDTH NO-BREAK SPACE (BOM)'],
  [0xffa0, 'HALFWIDTH HANGUL FILLER'],
]);

export const BIDI_MAP: ReadonlyMap<number, { name: string; highRisk: boolean }> = new Map([
  [0x202a, { name: 'LEFT-TO-RIGHT EMBEDDING (LRE)', highRisk: true }],
  [0x202b, { name: 'RIGHT-TO-LEFT EMBEDDING (RLE)', highRisk: true }],
  [0x202c, { name: 'POP DIRECTIONAL FORMATTING (PDF)', highRisk: true }],
  [0x202d, { name: 'LEFT-TO-RIGHT OVERRIDE (LRO)', highRisk: true }],
  [0x202e, { name: 'RIGHT-TO-LEFT OVERRIDE (RLO)', highRisk: true }],
  [0x2066, { name: 'LEFT-TO-RIGHT ISOLATE (LRI)', highRisk: true }],
  [0x2067, { name: 'RIGHT-TO-LEFT ISOLATE (RLI)', highRisk: true }],
  [0x2068, { name: 'FIRST STRONG ISOLATE (FSI)', highRisk: true }],
  [0x2069, { name: 'POP DIRECTIONAL ISOLATE (PDI)', highRisk: true }],
  [0x200e, { name: 'LEFT-TO-RIGHT MARK (LRM)', highRisk: false }],
  [0x200f, { name: 'RIGHT-TO-LEFT MARK (RLM)', highRisk: false }],
]);

export const NON_STANDARD_SPACE_MAP: ReadonlyMap<number, string> = new Map([
  [0x00a0, 'NO-BREAK SPACE'],
  [0x1680, 'OGHAM SPACE MARK'],
  [0x2000, 'EN QUAD'],
  [0x2001, 'EM QUAD'],
  [0x2002, 'EN SPACE'],
  [0x2003, 'EM SPACE'],
  [0x2004, 'THREE-PER-EM SPACE'],
  [0x2005, 'FOUR-PER-EM SPACE'],
  [0x2006, 'SIX-PER-EM SPACE'],
  [0x2007, 'FIGURE SPACE'],
  [0x2008, 'PUNCTUATION SPACE'],
  [0x2009, 'THIN SPACE'],
  [0x200a, 'HAIR SPACE'],
  [0x2028, 'LINE SEPARATOR'],
  [0x2029, 'PARAGRAPH SEPARATOR'],
  [0x202f, 'NARROW NO-BREAK SPACE'],
  [0x205f, 'MEDIUM MATHEMATICAL SPACE'],
  [0x3000, 'IDEOGRAPHIC SPACE'],
]);

export function isUnicodeTag(cp: number): boolean {
  return cp >= 0xe0000 && cp <= 0xe007f;
}

export function isVariationSelector(cp: number): boolean {
  return (cp >= 0xfe00 && cp <= 0xfe0f) || (cp >= 0xe0100 && cp <= 0xe01ef);
}

export function isControlChar(cp: number): boolean {
  if (cp === 0x09 || cp === 0x0a || cp === 0x0d) return false;
  return (cp >= 0x00 && cp <= 0x1f) || (cp >= 0x7f && cp <= 0x9f);
}

function decodeVariationSelectors(codepoints: number[]): string | undefined {
  if (codepoints.length < 2) return undefined;
  const bytes: number[] = [];
  for (const cp of codepoints) {
    if (cp >= 0xfe00 && cp <= 0xfe0f) {
      bytes.push(cp - 0xfe00);
    } else if (cp >= 0xe0100 && cp <= 0xe01ef) {
      bytes.push(cp - 0xe0100 + 16);
    }
  }
  try {
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes));
    // Only consider decoded if mostly printable text
    if (/^[\x09\x0a\x0d\x20-\x7e\u00a0-\uffff]{2,}$/.test(decoded)) {
      return decoded;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export interface UnicodeScanResult {
  findings: Finding[];
  decodedPayloads: DecodedPayload[];
  hiddenCharCount: number;
  bidiCount: number;
}

const ANSI_ESCAPE_REGEX = /\x1b(?:\[[0-9;?]*[ -/]*[@-~]|\][^\x07\x1b]*(?:\x07|\x1b\\)|[@-Z\\-_])/g;

export function scanUnicode(
  text: string,
  lineIndex: LineIndex,
  reportNonStandardSpaces: boolean,
): UnicodeScanResult {
  const findings: Finding[] = [];
  const decodedPayloads: DecodedPayload[] = [];
  let hiddenCharCount = 0;
  let bidiCount = 0;
  let seqId = 0;

  // 1. Scan ANSI escape sequences first and record covered ranges
  const ansiRanges: Array<{ start: number; end: number }> = [];
  ANSI_ESCAPE_REGEX.lastIndex = 0;
  let ansiMatch: RegExpExecArray | null;
  while ((ansiMatch = ANSI_ESCAPE_REGEX.exec(text)) !== null) {
    const start = ansiMatch.index;
    const end = start + ansiMatch[0].length;
    ansiRanges.push({ start, end });
    const pos = offsetToLineCol(lineIndex, start);
    hiddenCharCount += ansiMatch[0].length;
    findings.push({
      id: `ansi-${++seqId}`,
      category: 'ansi_escape',
      severity: 'high',
      ruleId: 'ANSI_ESCAPE_SEQUENCE',
      title: 'ANSI terminal escape sequence',
      description:
        'Contains terminal escape codes that can hide text, spoof output, or manipulate CLI/agent logs.',
      start,
      end,
      line: pos.line,
      column: pos.column,
      match: ansiMatch[0],
      codepoints: `U+001B (${ansiMatch[0].length} chars)`,
    });
  }

  const isInsideAnsi = (offset: number): boolean => {
    for (const r of ansiRanges) {
      if (offset >= r.start && offset < r.end) return true;
    }
    return false;
  };

  // 2. Single-pass codepoint walk for Unicode Tags, Variation Selectors, Zero-Width, Bidi, Controls, Spaces
  let i = 0;
  while (i < text.length) {
    const cp = text.codePointAt(i);
    if (cp === undefined) break;
    const charLen = cp > 0xffff ? 2 : 1;

    if (isInsideAnsi(i)) {
      i += charLen;
      continue;
    }

    // 2a. Unicode Tag block smuggling (U+E0000 - U+E007F)
    if (isUnicodeTag(cp)) {
      const start = i;
      const decodedChars: string[] = [];
      let count = 0;
      let firstCp = cp;
      let lastCp = cp;
      while (i < text.length) {
        const nextCp = text.codePointAt(i);
        if (nextCp === undefined || !isUnicodeTag(nextCp)) break;
        const step = nextCp > 0xffff ? 2 : 1;
        lastCp = nextCp;
        count++;
        if (nextCp >= 0xe0020 && nextCp <= 0xe007e) {
          decodedChars.push(String.fromCharCode(nextCp - 0xe0000));
        } else if (nextCp === 0xe000a) {
          decodedChars.push('\n');
        }
        i += step;
      }
      const end = i;
      hiddenCharCount += count;
      const pos = offsetToLineCol(lineIndex, start);
      const decoded = decodedChars.join('');
      if (decoded.length > 0) {
        decodedPayloads.push({
          source: 'unicode_tag',
          start,
          end,
          line: pos.line,
          column: pos.column,
          decoded,
        });
      }
      findings.push({
        id: `utag-${++seqId}`,
        category: 'unicode_tag',
        severity: 'critical',
        ruleId: 'UNICODE_TAG_SMUGGLING',
        title: `Hidden Unicode Tag sequence (${count} chars)`,
        description:
          'Invisible Unicode Tag characters (U+E0000–U+E007F) are commonly used for ASCII smuggling to inject hidden instructions into AI models.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: text.slice(start, end),
        codepoints: count === 1 ? formatCodepoint(firstCp) : `${formatCodepoint(firstCp)}..${formatCodepoint(lastCp)} (${count})`,
        decoded: decoded.length > 0 ? decoded : undefined,
      });
      continue;
    }

    // 2b. Variation Selectors smuggling (2+ consecutive variation selectors)
    if (isVariationSelector(cp)) {
      const start = i;
      const cps: number[] = [];
      while (i < text.length) {
        const nextCp = text.codePointAt(i);
        if (nextCp === undefined || !isVariationSelector(nextCp)) break;
        cps.push(nextCp);
        i += nextCp > 0xffff ? 2 : 1;
      }
      // A single VS15/VS16 after an emoji/char is normal; 2+ consecutive VS is anomalous/smuggling
      if (cps.length >= 2) {
        const end = i;
        hiddenCharCount += cps.length;
        const pos = offsetToLineCol(lineIndex, start);
        const decoded = decodeVariationSelectors(cps);
        if (decoded) {
          decodedPayloads.push({
            source: 'variation_selector',
            start,
            end,
            line: pos.line,
            column: pos.column,
            decoded,
          });
        }
        findings.push({
          id: `vs-${++seqId}`,
          category: 'variation_selector',
          severity: decoded ? 'critical' : 'high',
          ruleId: 'VARIATION_SELECTOR_SMUGGLING',
          title: `Variation Selector smuggling (${cps.length} selectors)`,
          description:
            'Consecutive Unicode Variation Selectors can conceal arbitrary hidden bytes/text attached to a single visible character or emoji.',
          start,
          end,
          line: pos.line,
          column: pos.column,
          match: text.slice(start, end),
          codepoints: `${formatCodepoint(cps[0]!)} (${cps.length}x)`,
          decoded,
        });
      }
      continue;
    }

    // 2c. Bidi control characters (Trojan Source)
    const bidi = BIDI_MAP.get(cp);
    if (bidi) {
      const start = i;
      const end = i + charLen;
      const pos = offsetToLineCol(lineIndex, start);
      bidiCount++;
      hiddenCharCount++;
      findings.push({
        id: `bidi-${++seqId}`,
        category: 'bidi_control',
        severity: bidi.highRisk ? 'critical' : 'medium',
        ruleId: bidi.highRisk ? 'BIDI_TROJAN_SOURCE' : 'BIDI_MARK',
        title: `Bidi control: ${bidi.name}`,
        description: bidi.highRisk
          ? 'Bidirectional override/isolate control can visually reorder text or code (Trojan Source, CVE-2021-42574) so humans see something different from machines.'
          : 'Bidirectional directional mark can alter visual text ordering.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: text.slice(start, end),
        codepoints: formatCodepoint(cp),
      });
      i += charLen;
      continue;
    }

    // 2d. Zero-width & invisible format characters
    const zwName = ZERO_WIDTH_MAP.get(cp);
    if (zwName) {
      // Group consecutive identical zero-width chars to avoid flooding findings
      const start = i;
      let count = 0;
      while (i < text.length && text.codePointAt(i) === cp) {
        count++;
        i += charLen;
      }
      const end = i;
      hiddenCharCount += count;
      const pos = offsetToLineCol(lineIndex, start);
      findings.push({
        id: `zw-${++seqId}`,
        category: 'zero_width',
        severity: count >= 3 || cp === 0x200b || cp === 0xfeff ? 'medium' : 'low',
        ruleId: 'INVISIBLE_ZERO_WIDTH',
        title: count > 1 ? `${zwName} (×${count})` : zwName,
        description:
          'Invisible zero-width or filler character that can watermark text, split keywords to evade filters, or hide steganographic payloads.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: text.slice(start, end),
        codepoints: count > 1 ? `${formatCodepoint(cp)} ×${count}` : formatCodepoint(cp),
      });
      continue;
    }

    // 2e. Control characters (C0/C1)
    if (isControlChar(cp)) {
      const start = i;
      const end = i + charLen;
      const pos = offsetToLineCol(lineIndex, start);
      hiddenCharCount++;
      findings.push({
        id: `ctrl-${++seqId}`,
        category: 'control_char',
        severity: cp === 0x00 || cp === 0x08 ? 'high' : 'medium',
        ruleId: 'CONTROL_CHARACTER',
        title: `Control character (${formatCodepoint(cp)})`,
        description:
          'Non-printable ASCII/Unicode control character that can truncate strings (NUL), overwrite preceding text (BS), or disrupt parsers.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: text.slice(start, end),
        codepoints: formatCodepoint(cp),
      });
      i += charLen;
      continue;
    }

    // 2f. Non-standard spaces
    if (reportNonStandardSpaces) {
      const spaceName = NON_STANDARD_SPACE_MAP.get(cp);
      if (spaceName) {
        const start = i;
        let count = 0;
        while (i < text.length && text.codePointAt(i) === cp) {
          count++;
          i += charLen;
        }
        const end = i;
        const pos = offsetToLineCol(lineIndex, start);
        findings.push({
          id: `sp-${++seqId}`,
          category: 'non_standard_space',
          severity: 'info',
          ruleId: 'NON_STANDARD_WHITESPACE',
          title: count > 1 ? `${spaceName} (×${count})` : spaceName,
          description:
            'Non-standard Unicode whitespace character that looks like a regular space but may bypass exact string checks or carry hidden encoding.',
          start,
          end,
          line: pos.line,
          column: pos.column,
          match: text.slice(start, end),
          codepoints: count > 1 ? `${formatCodepoint(cp)} ×${count}` : formatCodepoint(cp),
        });
        continue;
      }
    }

    i += charLen;
  }

  return { findings, decodedPayloads, hiddenCharCount, bidiCount };
}
