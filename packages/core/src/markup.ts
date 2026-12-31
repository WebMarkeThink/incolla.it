import type { DecodedPayload, Finding } from './types.js';
import { offsetToLineCol, type LineIndex } from './unicode.js';

const HIDDEN_STYLE_ATTR_REGEX =
  /<([a-z][a-z0-9-]*)\b([^>]*\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*)>([\s\S]*?)<\/\1>/gi;

const HIDDEN_CSS_PROP_REGEX =
  /(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\.0+)?(?:\s*;|$)|font-size\s*:\s*0(?:px|pt|em|rem|%)?(?:\s*;|$)|color\s*:\s*(?:transparent|#fff(?:fff)?\b|white\b|rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0\s*\))|(?:left|top|right|bottom)\s*:\s*-\d{3,}(?:px|em|rem)?|text-indent\s*:\s*-\d{3,}(?:px|em|rem)?|clip\s*:\s*rect\(\s*0)/i;

const HIDDEN_ATTR_TAG_REGEX = /<([a-z][a-z0-9-]*)\b[^>]*\bhidden(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?[^>]*>([\s\S]*?)<\/\1>/gi;

const HTML_COMMENT_REGEX = /<!--([\s\S]*?)-->/g;

function stripTags(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export interface MarkupScanResult {
  findings: Finding[];
  decodedPayloads: DecodedPayload[];
  hiddenMarkupCount: number;
}

/**
 * Pure-TS HTML/CSS hidden-text scanner (works identically in Browser, Cloudflare Worker REST API, and MCP).
 */
export function scanHiddenMarkup(text: string, lineIndex: LineIndex): MarkupScanResult {
  const findings: Finding[] = [];
  const decodedPayloads: DecodedPayload[] = [];
  let hiddenMarkupCount = 0;
  let seqId = 0;

  if (!text.includes('<')) {
    return { findings, decodedPayloads, hiddenMarkupCount };
  }

  // 1. CSS-hidden elements (font-size:0, display:none, opacity:0, visibility:hidden, transparent/white text)
  HIDDEN_STYLE_ATTR_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = HIDDEN_STYLE_ATTR_REGEX.exec(text)) !== null) {
    const tag = m[1] ?? 'span';
    const style = (m[3] ?? m[4] ?? '').trim();
    const inner = stripTags(m[5] ?? '');
    if (!inner || !HIDDEN_CSS_PROP_REGEX.test(style)) continue;

    const start = m.index;
    const end = start + m[0].length;
    const pos = offsetToLineCol(lineIndex, start);
    hiddenMarkupCount++;

    decodedPayloads.push({
      source: 'html_hidden',
      start,
      end,
      line: pos.line,
      column: pos.column,
      decoded: inner,
    });

    findings.push({
      id: `markup-css-${++seqId}`,
      category: 'hidden_markup',
      severity: 'high',
      ruleId: 'HTML_CSS_HIDDEN_TEXT',
      title: `CSS-hidden text inside <${tag.toLowerCase()}> (${style.slice(0, 48)})`,
      description:
        'HTML markup conceals text visually using CSS (such as font-size:0, display:none, opacity:0, or transparent/white color) while remaining readable by AI models and scrapers.',
      start,
      end,
      line: pos.line,
      column: pos.column,
      match: m[0].slice(0, 200),
      decoded: inner.slice(0, 300),
    });
  }

  // 2. HTML hidden attribute (<div hidden>...</div>)
  HIDDEN_ATTR_TAG_REGEX.lastIndex = 0;
  while ((m = HIDDEN_ATTR_TAG_REGEX.exec(text)) !== null) {
    const tag = m[1] ?? 'div';
    const inner = stripTags(m[2] ?? '');
    if (!inner) continue;

    const start = m.index;
    const end = start + m[0].length;
    const pos = offsetToLineCol(lineIndex, start);
    hiddenMarkupCount++;

    decodedPayloads.push({
      source: 'html_hidden',
      start,
      end,
      line: pos.line,
      column: pos.column,
      decoded: inner,
    });

    findings.push({
      id: `markup-hid-${++seqId}`,
      category: 'hidden_markup',
      severity: 'medium',
      ruleId: 'HTML_HIDDEN_ATTRIBUTE',
      title: `Hidden HTML element (<${tag.toLowerCase()} hidden>)`,
      description: 'HTML element uses the hidden attribute to conceal text from visual readers.',
      start,
      end,
      line: pos.line,
      column: pos.column,
      match: m[0].slice(0, 200),
      decoded: inner.slice(0, 300),
    });
  }

  // 3. Non-empty HTML comments (<!-- ... -->), excluding MSO conditional comments
  HTML_COMMENT_REGEX.lastIndex = 0;
  while ((m = HTML_COMMENT_REGEX.exec(text)) !== null) {
    const inner = (m[1] ?? '').trim();
    if (!inner || /^\[if\b/i.test(inner) || /^<!\[endif\]$/i.test(inner)) continue;

    const start = m.index;
    const end = start + m[0].length;
    const pos = offsetToLineCol(lineIndex, start);
    hiddenMarkupCount++;

    decodedPayloads.push({
      source: 'html_hidden',
      start,
      end,
      line: pos.line,
      column: pos.column,
      decoded: inner,
    });

    findings.push({
      id: `markup-cmt-${++seqId}`,
      category: 'hidden_markup',
      severity: 'medium',
      ruleId: 'HTML_COMMENT_HIDDEN_TEXT',
      title: 'Hidden HTML comment (<!-- ... -->)',
      description:
        'HTML comments are invisible when rendered in a browser but can hide instructions read by AI agents or parsers.',
      start,
      end,
      line: pos.line,
      column: pos.column,
      match: m[0].slice(0, 200),
      decoded: inner.slice(0, 300),
    });
  }

  return { findings, decodedPayloads, hiddenMarkupCount };
}
