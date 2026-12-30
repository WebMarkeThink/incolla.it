import type { Finding } from './types.js';
import { formatCodepoint, offsetToLineCol, type LineIndex } from './unicode.js';

/**
 * Common Cyrillic, Greek, and Fullwidth confusables that visually mimic ASCII Latin letters.
 */
export const CONFUSABLE_TO_LATIN: ReadonlyMap<string, { latin: string; script: string }> = new Map([
  // Cyrillic lowercase
  ['\u0430', { latin: 'a', script: 'Cyrillic' }], // а
  ['\u0435', { latin: 'e', script: 'Cyrillic' }], // е
  ['\u043e', { latin: 'o', script: 'Cyrillic' }], // о
  ['\u0440', { latin: 'p', script: 'Cyrillic' }], // р
  ['\u0441', { latin: 'c', script: 'Cyrillic' }], // с
  ['\u0443', { latin: 'y', script: 'Cyrillic' }], // у
  ['\u0445', { latin: 'x', script: 'Cyrillic' }], // х
  ['\u0456', { latin: 'i', script: 'Cyrillic' }], // і
  ['\u0458', { latin: 'j', script: 'Cyrillic' }], // ј
  ['\u0455', { latin: 's', script: 'Cyrillic' }], // ѕ
  ['\u04bb', { latin: 'h', script: 'Cyrillic' }], // һ
  ['\u0501', { latin: 'd', script: 'Cyrillic' }], // ԁ
  ['\u051b', { latin: 'q', script: 'Cyrillic' }], // ԛ
  ['\u051d', { latin: 'w', script: 'Cyrillic' }], // ԝ
  // Cyrillic uppercase
  ['\u0410', { latin: 'A', script: 'Cyrillic' }], // А
  ['\u0412', { latin: 'B', script: 'Cyrillic' }], // В
  ['\u0415', { latin: 'E', script: 'Cyrillic' }], // Е
  ['\u041a', { latin: 'K', script: 'Cyrillic' }], // К
  ['\u041c', { latin: 'M', script: 'Cyrillic' }], // М
  ['\u041d', { latin: 'H', script: 'Cyrillic' }], // Н
  ['\u041e', { latin: 'O', script: 'Cyrillic' }], // О
  ['\u0420', { latin: 'P', script: 'Cyrillic' }], // Р
  ['\u0421', { latin: 'C', script: 'Cyrillic' }], // С
  ['\u0422', { latin: 'T', script: 'Cyrillic' }], // Т
  ['\u0425', { latin: 'X', script: 'Cyrillic' }], // Х
  ['\u0406', { latin: 'I', script: 'Cyrillic' }], // І
  ['\u0405', { latin: 'S', script: 'Cyrillic' }], // Ѕ
  // Greek
  ['\u0391', { latin: 'A', script: 'Greek' }], // Α
  ['\u0392', { latin: 'B', script: 'Greek' }], // Β
  ['\u0395', { latin: 'E', script: 'Greek' }], // Ε
  ['\u0396', { latin: 'Z', script: 'Greek' }], // Ζ
  ['\u0397', { latin: 'H', script: 'Greek' }], // Η
  ['\u0399', { latin: 'I', script: 'Greek' }], // Ι
  ['\u039a', { latin: 'K', script: 'Greek' }], // Κ
  ['\u039c', { latin: 'M', script: 'Greek' }], // Μ
  ['\u039d', { latin: 'N', script: 'Greek' }], // Ν
  ['\u039f', { latin: 'O', script: 'Greek' }], // Ο
  ['\u03a1', { latin: 'P', script: 'Greek' }], // Ρ
  ['\u03a4', { latin: 'T', script: 'Greek' }], // Τ
  ['\u03a7', { latin: 'X', script: 'Greek' }], // Χ
  ['\u03bf', { latin: 'o', script: 'Greek' }], // ο
  ['\u03b1', { latin: 'a', script: 'Greek' }], // α
  ['\u03b5', { latin: 'e', script: 'Greek' }], // ε
  ['\u03b9', { latin: 'i', script: 'Greek' }], // ι
  ['\u03ba', { latin: 'k', script: 'Greek' }], // κ
  ['\u03bd', { latin: 'v', script: 'Greek' }], // ν
  ['\u03c1', { latin: 'p', script: 'Greek' }], // ρ
]);

function isAsciiLatin(ch: string): boolean {
  const code = ch.charCodeAt(0);
  return (code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a);
}

export interface HomoglyphScanResult {
  findings: Finding[];
  homoglyphCount: number;
}

const WORD_REGEX = /[\p{L}\p{N}._-]+/gu;

export function scanHomoglyphs(text: string, lineIndex: LineIndex): HomoglyphScanResult {
  const findings: Finding[] = [];
  let homoglyphCount = 0;
  let seqId = 0;

  WORD_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = WORD_REGEX.exec(text)) !== null) {
    const token = match[0];
    const tokenStart = match.index;

    let hasAsciiLatin = false;
    const confusables: Array<{ char: string; offset: number; latin: string; script: string; cp: number }> = [];

    for (let i = 0; i < token.length; i++) {
      const ch = token[i]!;
      if (isAsciiLatin(ch)) {
        hasAsciiLatin = true;
      } else {
        const info = CONFUSABLE_TO_LATIN.get(ch);
        if (info) {
          confusables.push({
            char: ch,
            offset: tokenStart + i,
            latin: info.latin,
            script: info.script,
            cp: ch.codePointAt(0)!,
          });
        }
      }
    }

    // Flag mixed-script tokens (Latin + Cyrillic/Greek confusable in the same word/domain/identifier)
    if (hasAsciiLatin && confusables.length > 0) {
      homoglyphCount += confusables.length;
      const first = confusables[0]!;
      const pos = offsetToLineCol(lineIndex, tokenStart);
      const normalized = [...token]
        .map((c) => CONFUSABLE_TO_LATIN.get(c)?.latin ?? c)
        .join('');
      const cpList = confusables
        .slice(0, 4)
        .map((c) => `${formatCodepoint(c.cp)}→'${c.latin}'`)
        .join(', ');

      findings.push({
        id: `homo-${++seqId}`,
        category: 'homoglyph',
        severity: 'high',
        ruleId: 'MIXED_SCRIPT_HOMOGLYPH',
        title: `Mixed-script homoglyph spoofing in "${token}"`,
        description: `Mixes Latin with ${first.script} lookalike characters (${cpList}). Visually resembles "${normalized}" and can spoof domains, identifiers, or bypass keyword filters.`,
        start: tokenStart,
        end: tokenStart + token.length,
        line: pos.line,
        column: pos.column,
        match: token,
        codepoints: cpList,
        decoded: normalized,
      });
    }
  }

  return { findings, homoglyphCount };
}
