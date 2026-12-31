import type { Finding } from '@incolla/core';

/**
 * Safely renders the X-Ray inspection view into a DocumentFragment (ZERO innerHTML).
 * Overlapping findings are resolved by preferring the highest-priority span starting earliest.
 */
export function buildXrayFragment(
  text: string,
  findings: readonly Finding[],
  emptyMessage: string,
): DocumentFragment {
  const frag = document.createDocumentFragment();

  if (!text) {
    const empty = document.createElement('span');
    empty.className = 'xray-empty';
    empty.textContent = emptyMessage;
    frag.append(empty);
    return frag;
  }

  // Filter out findings that come only from decoded payloads (their parent unicode_tag span is already in text)
  const directFindings = findings
    .filter((f) => !f.fromDecodedPayload && f.end > f.start)
    .sort((a, b) => a.start - b.start || b.end - a.end);

  let cursor = 0;

  for (const f of directFindings) {
    if (f.start < cursor) {
      // Skip overlapping span already highlighted
      continue;
    }
    if (f.start > cursor) {
      frag.append(document.createTextNode(text.slice(cursor, f.start)));
    }

    const token = document.createElement('span');
    token.className = `xray-token xray-${f.severity}`;
    token.setAttribute('title', `${f.title} (${f.codepoints ?? f.ruleId})`);

    switch (f.category) {
      case 'unicode_tag':
        token.textContent = f.decoded
          ? `[TAG: "${f.decoded.slice(0, 80)}${f.decoded.length > 80 ? '…' : ''}"]`
          : `[${f.codepoints ?? 'UNICODE_TAG'}]`;
        break;
      case 'variation_selector':
        token.textContent = f.decoded
          ? `[VS: "${f.decoded.slice(0, 80)}"]`
          : `[${f.codepoints ?? 'VS'}]`;
        break;
      case 'bidi_control':
      case 'zero_width':
      case 'control_char':
      case 'non_standard_space':
        token.textContent = `[${f.codepoints ?? f.category.toUpperCase()}]`;
        break;
      case 'ansi_escape':
        token.textContent = `[ANSI ${f.match.replace(/\x1b/g, 'ESC')}]`;
        break;
      case 'homoglyph':
        token.textContent = `${f.match} [≠ ${f.decoded ?? ''}]`;
        break;
      case 'prompt_injection':
      case 'encoded_payload':
      case 'phishing':
      case 'hidden_markup':
        token.textContent = f.match;
        break;
    }

    frag.append(token);
    cursor = f.end;
  }

  if (cursor < text.length) {
    frag.append(document.createTextNode(text.slice(cursor)));
  }

  return frag;
}
