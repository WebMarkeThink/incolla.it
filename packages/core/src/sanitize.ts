import { CONFUSABLE_TO_LATIN } from './homoglyphs.js';
import type { FindingCategory, SanitizeOptions, SanitizeResult } from './types.js';
import {
  BIDI_MAP,
  NON_STANDARD_SPACE_MAP,
  ZERO_WIDTH_MAP,
  isControlChar,
  isUnicodeTag,
  isVariationSelector,
} from './unicode.js';

const ANSI_ESCAPE_REGEX = /\x1b(?:\[[0-9;?]*[ -/]*[@-~]|\][^\x07\x1b]*(?:\x07|\x1b\\)|[@-Z\\-_])/g;

export function sanitizeText(text: string, options: SanitizeOptions = {}): SanitizeResult {
  const opts: Required<SanitizeOptions> = {
    removeUnicodeTags: options.removeUnicodeTags ?? true,
    removeVariationSelectors: options.removeVariationSelectors ?? true,
    removeZeroWidth: options.removeZeroWidth ?? true,
    removeBidiControls: options.removeBidiControls ?? true,
    removeAnsiEscapes: options.removeAnsiEscapes ?? true,
    removeControlChars: options.removeControlChars ?? true,
    normalizeSpaces: options.normalizeSpaces ?? true,
    normalizeHomoglyphs: options.normalizeHomoglyphs ?? false,
  };

  let removedCount = 0;
  let replacedCount = 0;
  const removedByCategory: Partial<Record<FindingCategory, number>> = {};

  const bump = (cat: FindingCategory, n = 1): void => {
    removedByCategory[cat] = (removedByCategory[cat] ?? 0) + n;
  };

  // 1. Strip ANSI escape sequences first
  let working = text;
  if (opts.removeAnsiEscapes) {
    working = working.replace(ANSI_ESCAPE_REGEX, (m) => {
      removedCount += m.length;
      bump('ansi_escape', 1);
      return '';
    });
  }

  // 2. Walk codepoints
  const out: string[] = [];
  let i = 0;
  while (i < working.length) {
    const cp = working.codePointAt(i);
    if (cp === undefined) break;
    const step = cp > 0xffff ? 2 : 1;
    const ch = working.slice(i, i + step);

    if (opts.removeUnicodeTags && isUnicodeTag(cp)) {
      removedCount++;
      bump('unicode_tag');
      i += step;
      continue;
    }

    if (opts.removeVariationSelectors && isVariationSelector(cp)) {
      // Remove runs of 2+ variation selectors (preserve single standard emoji VS15/VS16)
      let runEnd = i;
      let runLen = 0;
      while (runEnd < working.length) {
        const nextCp = working.codePointAt(runEnd);
        if (nextCp === undefined || !isVariationSelector(nextCp)) break;
        runLen++;
        runEnd += nextCp > 0xffff ? 2 : 1;
      }
      if (runLen >= 2) {
        removedCount += runLen;
        bump('variation_selector', runLen);
        i = runEnd;
        continue;
      }
      out.push(ch);
      i += step;
      continue;
    }

    if (opts.removeBidiControls && BIDI_MAP.has(cp)) {
      removedCount++;
      bump('bidi_control');
      i += step;
      continue;
    }

    if (opts.removeZeroWidth && ZERO_WIDTH_MAP.has(cp)) {
      removedCount++;
      bump('zero_width');
      i += step;
      continue;
    }

    if (opts.removeControlChars && isControlChar(cp)) {
      removedCount++;
      bump('control_char');
      i += step;
      continue;
    }

    if (opts.normalizeSpaces && NON_STANDARD_SPACE_MAP.has(cp)) {
      const replacement = cp === 0x2028 || cp === 0x2029 ? '\n' : ' ';
      out.push(replacement);
      replacedCount++;
      bump('non_standard_space');
      i += step;
      continue;
    }

    if (opts.normalizeHomoglyphs) {
      const confusable = CONFUSABLE_TO_LATIN.get(ch);
      if (confusable) {
        out.push(confusable.latin);
        replacedCount++;
        bump('homoglyph');
        i += step;
        continue;
      }
    }

    out.push(ch);
    i += step;
  }

  const sanitized = out.join('');
  return {
    sanitized,
    changed: sanitized !== text,
    removedCount,
    replacedCount,
    removedByCategory,
  };
}
