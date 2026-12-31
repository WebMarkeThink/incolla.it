import { strFromU8, unzipSync } from 'fflate';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

export const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB client-side guard

export interface FileHiddenArtifact {
  source: string;
  label: string;
  content: string;
}

export interface ParsedFileResult {
  fileName: string;
  fileSize: number;
  format: string;
  extractedText: string;
  hiddenArtifacts: FileHiddenArtifact[];
  note?: string;
}

function getExtension(name: string): string {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx + 1).toLowerCase() : '';
}

function decodeBytesSmart(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    // Many real-world Italian/European .eml files use ISO-8859-1 / Windows-1252 (=E0 -> à, =E8 -> è)
    try {
      return new TextDecoder('windows-1252').decode(bytes);
    } catch {
      return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    }
  }
}

export function decodeQuotedPrintable(input: string): string {
  const unfolded = input.replace(/=\r?\n/g, '');
  const bytes: number[] = [];
  for (let i = 0; i < unfolded.length; i++) {
    const ch = unfolded[i]!;
    if (ch === '=' && i + 2 < unfolded.length && /^[0-9A-Fa-f]{2}$/.test(unfolded.slice(i + 1, i + 3))) {
      bytes.push(parseInt(unfolded.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(unfolded.charCodeAt(i) & 0xff);
    }
  }
  return decodeBytesSmart(new Uint8Array(bytes));
}

function decodeBase64Utf8(input: string): string {
  try {
    const clean = input.replace(/\s+/g, '');
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return decodeBytesSmart(bytes);
  } catch {
    return input;
  }
}

function decodeRfc2047(value: string): string {
  return value.replace(/=\?([^?]+)\?([BQ])\?([^?]*)\?=/gi, (_m, _charset: string, enc: string, data: string) => {
    if (enc.toUpperCase() === 'B') {
      return decodeBase64Utf8(data);
    }
    return decodeQuotedPrintable(data.replace(/_/g, ' '));
  });
}

function extractEmailDomain(headerVal: string): string | null {
  const m = /@([a-z0-9.-]+\.[a-z]{2,})/i.exec(headerVal);
  return m?.[1]?.toLowerCase() ?? null;
}

function inspectHtmlString(html: string, sourceLabel: string): { text: string; artifacts: FileHiddenArtifact[] } {
  const artifacts: FileHiddenArtifact[] = [];
  const doc = new DOMParser().parseFromString(html, 'text/html');

  // 1. HTML comments
  const walker = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT);
  let commentNode = walker.nextNode();
  while (commentNode) {
    const val = (commentNode.nodeValue ?? '').trim();
    if (val.length > 0 && !val.startsWith('[if ')) {
      artifacts.push({
        source: sourceLabel,
        label: 'HTML comment (<!-- ... -->)',
        content: val.slice(0, 600),
      });
    }
    commentNode = walker.nextNode();
  }

  // 2. CSS-hidden elements (display:none, visibility:hidden, opacity:0, font-size:0, color:transparent/white)
  const hiddenStyleRegex =
    /(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\.0+)?(?:\s*;|$)|font-size\s*:\s*0(?:px|pt|em|rem)?(?:\s*;|$)|color\s*:\s*(?:transparent|#fff(?:fff)?\b|white\b|rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0\s*\))|(?:left|top|right|bottom)\s*:\s*-\d{3,}(?:px|em|rem)?|text-indent\s*:\s*-\d{3,}(?:px|em|rem)?|clip\s*:\s*rect\(\s*0)/i;

  doc.querySelectorAll<HTMLElement>('[style], [hidden], template').forEach((el) => {
    const style = el.getAttribute('style') ?? '';
    const isHiddenAttr = el.hasAttribute('hidden') || el.tagName === 'TEMPLATE';
    if (isHiddenAttr || hiddenStyleRegex.test(style)) {
      const content = (el.textContent ?? '').trim();
      if (content.length > 0) {
        artifacts.push({
          source: sourceLabel,
          label: isHiddenAttr ? `Hidden <${el.tagName.toLowerCase()}>` : `CSS hidden (${style.slice(0, 60)})`,
          content: content.slice(0, 600),
        });
      }
    }
  });

  // 3. Extract all <a href> and <form action> URLs (crucial for HTML phishing emails!)
  const extractedUrls = new Set<string>();
  doc.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((a) => {
    const href = (a.getAttribute('href') ?? '').trim();
    if (/^https?:\/\//i.test(href)) {
      extractedUrls.add(href);
      // Detect link text spoofing (visible text looks like a URL to a different domain)
      const visible = (a.textContent ?? '').trim();
      if (/^https?:\/\//i.test(visible)) {
        try {
          const visHost = new URL(visible).hostname.toLowerCase();
          const realHost = new URL(href).hostname.toLowerCase();
          if (visHost !== realHost) {
            artifacts.push({
              source: sourceLabel,
              label: `Deceptive link mismatch (${visHost} → ${realHost})`,
              content: `Visible: ${visible}\nActual href: ${href}`,
            });
          }
        } catch {
          // ignore malformed visible URL
        }
      }
    }
  });

  doc.querySelectorAll<HTMLFormElement>('form[action]').forEach((form) => {
    const action = (form.getAttribute('action') ?? '').trim();
    if (/^https?:\/\//i.test(action)) {
      extractedUrls.add(action);
      artifacts.push({
        source: sourceLabel,
        label: 'Embedded HTML <form> submission target',
        content: action,
      });
    }
  });

  // Remove script/style before extracting readable text
  doc.querySelectorAll('script, style').forEach((el) => el.remove());
  const visibleText = (doc.body?.textContent ?? '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  const urlLines = extractedUrls.size > 0 ? `\n\n[HTML Links]\n${Array.from(extractedUrls).join('\n')}` : '';
  return { text: `${visibleText}${urlLines}`.trim(), artifacts };
}

function decodePartBody(partBody: string, encoding: string): string {
  if (encoding.includes('base64')) return decodeBase64Utf8(partBody);
  if (encoding.includes('quoted-printable')) return decodeQuotedPrintable(partBody);
  return partBody;
}

function parseMimeEntity(
  rawHeaderBlock: string,
  rawBodyBlock: string,
  sections: string[],
  artifacts: FileHiddenArtifact[],
  depth: number,
): void {
  if (depth > 8) return;

  const unfolded = rawHeaderBlock.replace(/\r?\n[ \t]+/g, ' ');
  const contentType = (/^content-type:\s*(.+)$/im.exec(unfolded)?.[1] ?? 'text/plain').trim();
  const ctLower = contentType.toLowerCase();
  const transferEncoding = (/^content-transfer-encoding:\s*(.+)$/im.exec(unfolded)?.[1] ?? '').trim().toLowerCase();

  if (ctLower.includes('multipart/')) {
    const bMatch = /boundary\s*=\s*(?:"([^"]+)"|([^;\s]+))/i.exec(contentType);
    const boundary = bMatch?.[1] ?? bMatch?.[2] ?? '';
    if (boundary) {
      const delimiter = `--${boundary}`;
      const rawParts = rawBodyBlock.split(delimiter);
      for (let i = 1; i < rawParts.length; i++) {
        const part = rawParts[i]!;
        if (part.startsWith('--')) break; // closing boundary
        const trimmedPart = part.replace(/^\r?\n/, '');
        const pSplit = trimmedPart.search(/\r?\n\r?\n/);
        if (pSplit < 0) continue;
        const pHead = trimmedPart.slice(0, pSplit);
        const pBody = trimmedPart.slice(pSplit).replace(/^\r?\n\r?\n/, '').replace(/\r?\n$/, '');
        parseMimeEntity(pHead, pBody, sections, artifacts, depth + 1);
      }
      return;
    }
  }

  if (ctLower.includes('text/html')) {
    const decodedHtml = decodePartBody(rawBodyBlock, transferEncoding);
    const htmlRes = inspectHtmlString(decodedHtml, 'EML text/html');
    artifacts.push(...htmlRes.artifacts);
    if (htmlRes.text) sections.push(htmlRes.text);
    return;
  }

  if (ctLower.includes('text/plain') || ctLower.startsWith('text/')) {
    const decoded = decodePartBody(rawBodyBlock, transferEncoding).trim();
    if (decoded) sections.push(decoded);
  }
}

export function parseEml(raw: string): { text: string; artifacts: FileHiddenArtifact[] } {
  const artifacts: FileHiddenArtifact[] = [];
  const sections: string[] = [];

  const splitIdx = raw.search(/\r?\n\r?\n/);
  const headerBlock = splitIdx >= 0 ? raw.slice(0, splitIdx) : raw;
  const bodyBlock = splitIdx >= 0 ? raw.slice(splitIdx).replace(/^\r?\n\r?\n/, '') : '';

  const unfoldedHeaders = headerBlock.replace(/\r?\n[ \t]+/g, ' ');
  const headerLines = unfoldedHeaders.split(/\r?\n/);
  const keyHeaders: string[] = [];
  let fromVal = '';
  let replyToVal = '';
  let returnPathVal = '';

  for (const line of headerLines) {
    const colon = line.indexOf(':');
    if (colon <= 0) continue;
    const name = line.slice(0, colon).trim();
    const val = decodeRfc2047(line.slice(colon + 1).trim());
    const lower = name.toLowerCase();
    if (['from', 'to', 'reply-to', 'subject', 'return-path', 'date'].includes(lower)) {
      keyHeaders.push(`${name}: ${val}`);
    }
    if (lower === 'from') fromVal = val;
    if (lower === 'reply-to') replyToVal = val;
    if (lower === 'return-path') returnPathVal = val;
  }

  if (keyHeaders.length > 0) {
    sections.push(keyHeaders.join('\n'));
  }

  // Flag sender domain mismatches (From vs Reply-To / Return-Path)
  const fromDom = extractEmailDomain(fromVal);
  const replyDom = extractEmailDomain(replyToVal);
  const returnDom = extractEmailDomain(returnPathVal);
  if (fromDom && replyDom && fromDom !== replyDom) {
    artifacts.push({
      source: 'EML Headers',
      label: `Reply-To domain mismatch (${fromDom} ≠ ${replyDom})`,
      content: `From: ${fromVal}\nReply-To: ${replyToVal}`,
    });
  }
  if (fromDom && returnDom && fromDom !== returnDom && !returnDom.endsWith(`.${fromDom}`)) {
    artifacts.push({
      source: 'EML Headers',
      label: `Return-Path domain mismatch (${fromDom} ≠ ${returnDom})`,
      content: `From: ${fromVal}\nReturn-Path: ${returnPathVal}`,
    });
  }

  const bodySections: string[] = [];
  parseMimeEntity(headerBlock, bodyBlock, bodySections, artifacts, 0);

  if (bodySections.length > 0) {
    sections.push(...bodySections);
  } else if (bodyBlock.trim().length > 0) {
    // Fallback if non-standard EML structure
    sections.push(bodyBlock.trim().slice(0, 50_000));
  }

  return { text: sections.filter(Boolean).join('\n\n'), artifacts };
}

export interface PastedStructuredResult {
  detectedKind: 'eml' | 'html';
  extractedText: string;
  hiddenArtifacts: FileHiddenArtifact[];
}

const RAW_EMAIL_HEADER_REGEX =
  /^(?:from|to|subject|date|return-path|reply-to|delivered-to|received|mime-version|content-type|message-id|da|a|oggetto|inviato|rispondi\s+a|de|objet|von|betreff):[ \t]+.+/gim;

/**
 * Automatically detects raw RFC 5322 email source (with headers/MIME) or raw HTML pasted into the textarea.
 */
export function parsePastedStructuredContent(raw: string): PastedStructuredResult | null {
  const headSample = raw.slice(0, 16_000);
  const headerMatches = headSample.match(RAW_EMAIL_HEADER_REGEX);
  const hasBlankLineSplit = /\r?\n\r?\n/.test(raw);
  const hasFromOrMime = /^(?:from|return-path|delivered-to|received|mime-version|content-type|da|de|von):/im.test(headSample);

  if (headerMatches && headerMatches.length >= 2 && hasFromOrMime && hasBlankLineSplit) {
    const parsed = parseEml(raw);
    return {
      detectedKind: 'eml',
      extractedText: parsed.text,
      hiddenArtifacts: parsed.artifacts,
    };
  }

  if (/<(?:!doctype\s+html|html\b|body\b|a\s+[^>]*href=|form\s+[^>]*action=|div\s+[^>]*style=|span\s+[^>]*style=|!--)/i.test(raw)) {
    const parsed = inspectHtmlString(raw, 'Pasted HTML');
    if (parsed.artifacts.length > 0 || parsed.text.includes('[HTML Links]')) {
      return {
        detectedKind: 'html',
        extractedText: parsed.text,
        hiddenArtifacts: parsed.artifacts,
      };
    }
  }

  return null;
}


function isNearWhite(color: string): boolean {
  if (!/^[0-9A-F]{6}$/.test(color)) return false;
  const r = parseInt(color.slice(0, 2), 16);
  const g = parseInt(color.slice(2, 4), 16);
  const b = parseInt(color.slice(4, 6), 16);
  return r >= 0xf0 && g >= 0xf0 && b >= 0xf0;
}

function parseDocx(buffer: Uint8Array): { text: string; artifacts: FileHiddenArtifact[] } {
  const files = unzipSync(buffer);
  const artifacts: FileHiddenArtifact[] = [];
  const paragraphs: string[] = [];
  const parser = new DOMParser();

  const xmlTargets = Object.keys(files).filter((k) =>
    /^word\/(?:document|comments|header\d*|footer\d*|footnotes|endnotes)\.xml$/i.test(k),
  );

  for (const target of xmlTargets) {
    const bytes = files[target];
    if (!bytes) continue;
    const xmlStr = strFromU8(bytes);
    const xmlDoc = parser.parseFromString(xmlStr, 'application/xml');

    const pNodes = xmlDoc.getElementsByTagNameNS('*', 'p');
    for (let i = 0; i < pNodes.length; i++) {
      const p = pNodes[i]!;
      const runs = p.getElementsByTagNameNS('*', 'r');
      const pTexts: string[] = [];

      for (let r = 0; r < runs.length; r++) {
        const run = runs[r]!;
        const tNodes = run.getElementsByTagNameNS('*', 't');
        let runText = '';
        for (let t = 0; t < tNodes.length; t++) {
          runText += tNodes[t]?.textContent ?? '';
        }
        if (!runText) continue;
        pTexts.push(runText);

        // Check hidden run properties: w:vanish, w:webHidden, white color FFFFFF, tiny font sz <= 2 (1pt)
        const rPr = run.getElementsByTagNameNS('*', 'rPr')[0];
        if (rPr) {
          const isVanish =
            rPr.getElementsByTagNameNS('*', 'vanish').length > 0 ||
            rPr.getElementsByTagNameNS('*', 'webHidden').length > 0;
          const colorEl = rPr.getElementsByTagNameNS('*', 'color')[0];
          const colorVal = (colorEl?.getAttribute('w:val') ?? colorEl?.getAttribute('val') ?? '').toUpperCase();
          const szEl = rPr.getElementsByTagNameNS('*', 'sz')[0];
          const szVal = Number(szEl?.getAttribute('w:val') ?? szEl?.getAttribute('val') ?? NaN);

          if (isVanish) {
            artifacts.push({ source: target, label: 'DOCX hidden text (<w:vanish/>)', content: runText });
          } else if (isNearWhite(colorVal)) {
            artifacts.push({ source: target, label: `DOCX near-white text (#${colorVal})`, content: runText });
          } else if (Number.isFinite(szVal) && szVal <= 2) {
            artifacts.push({ source: target, label: `DOCX micro font (${szVal / 2}pt)`, content: runText });
          }
        }
      }

      if (pTexts.length > 0) {
        paragraphs.push(pTexts.join(''));
      }
    }
  }

  // Extract metadata properties
  const coreXml = files['docProps/core.xml'];
  if (coreXml) {
    const doc = parser.parseFromString(strFromU8(coreXml), 'application/xml');
    const metaTags = ['title', 'subject', 'creator', 'keywords', 'description'];
    for (const tag of metaTags) {
      const el = doc.getElementsByTagNameNS('*', tag)[0];
      const val = el?.textContent?.trim();
      if (val) {
        paragraphs.push(`[meta:${tag}] ${val}`);
      }
    }
  }

  return { text: paragraphs.join('\n'), artifacts };
}

function parseOdt(buffer: Uint8Array): { text: string; artifacts: FileHiddenArtifact[] } {
  const files = unzipSync(buffer);
  const artifacts: FileHiddenArtifact[] = [];
  const paragraphs: string[] = [];
  const parser = new DOMParser();

  const contentBytes = files['content.xml'];
  if (contentBytes) {
    const xmlDoc = parser.parseFromString(strFromU8(contentBytes), 'application/xml');

    // Find hidden style names (text:display="none")
    const hiddenStyles = new Set<string>();
    const styles = xmlDoc.getElementsByTagNameNS('*', 'style');
    for (let i = 0; i < styles.length; i++) {
      const s = styles[i]!;
      const sName = s.getAttribute('style:name') ?? s.getAttribute('name');
      const props = s.getElementsByTagNameNS('*', 'text-properties')[0];
      const disp = props?.getAttribute('text:display') ?? props?.getAttribute('display');
      if (sName && disp === 'none') {
        hiddenStyles.add(sName);
      }
    }

    const pNodes = xmlDoc.getElementsByTagNameNS('*', 'p');
    for (let i = 0; i < pNodes.length; i++) {
      const p = pNodes[i]!;
      const txt = p.textContent ?? '';
      if (txt.trim()) paragraphs.push(txt);
    }

    // Check spans with hidden style
    if (hiddenStyles.size > 0) {
      const spans = xmlDoc.getElementsByTagNameNS('*', 'span');
      for (let i = 0; i < spans.length; i++) {
        const sp = spans[i]!;
        const st = sp.getAttribute('text:style-name') ?? sp.getAttribute('style-name') ?? '';
        if (hiddenStyles.has(st) && sp.textContent?.trim()) {
          artifacts.push({
            source: 'content.xml',
            label: 'ODT hidden text (text:display="none")',
            content: sp.textContent.trim(),
          });
        }
      }
    }

    // Annotations / comments
    const notes = xmlDoc.getElementsByTagNameNS('*', 'annotation');
    for (let i = 0; i < notes.length; i++) {
      const noteText = notes[i]?.textContent?.trim();
      if (noteText) {
        artifacts.push({ source: 'content.xml', label: 'ODT annotation/comment', content: noteText });
      }
    }
  }

  const metaBytes = files['meta.xml'];
  if (metaBytes) {
    const metaDoc = parser.parseFromString(strFromU8(metaBytes), 'application/xml');
    for (const tag of ['title', 'subject', 'description', 'keyword']) {
      const el = metaDoc.getElementsByTagNameNS('*', tag)[0];
      const val = el?.textContent?.trim();
      if (val) paragraphs.push(`[meta:${tag}] ${val}`);
    }
  }

  return { text: paragraphs.join('\n'), artifacts };
}


function rgbArgsNearWhite(args: unknown[]): boolean {
  if (args.length === 1 && typeof args[0] === 'string') {
    const hex = args[0].replace('#', '').toUpperCase();
    return isNearWhite(hex);
  }
  const nums = args.slice(0, 3).map((v) => Number(v));
  if (nums.length < 3 || nums.some((n) => !Number.isFinite(n))) return false;
  const scaled = nums.every((n) => n <= 1) ? nums.map((n) => n * 255) : nums;
  return scaled.every((n) => n >= 0xf0);
}

function pdfTextFromArgs(args: unknown[]): string {
  const first = args[0];
  if (typeof first === 'string') return first;
  if (!Array.isArray(first)) return '';
  let out = '';
  for (const part of first) {
    if (typeof part === 'string') out += part;
    else if (part && typeof part === 'object' && 'unicode' in part && typeof (part as { unicode?: unknown }).unicode === 'string') {
      out += (part as { unicode: string }).unicode;
    }
  }
  return out;
}

async function parsePdf(buffer: Uint8Array): Promise<{ text: string; artifacts: FileHiddenArtifact[] }> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

  const artifacts: FileHiddenArtifact[] = [];
  const pages: string[] = [];

  const loadingTask = pdfjsLib.getDocument({ data: buffer, useSystemFonts: true });
  const pdf = await loadingTask.promise;

  // Metadata
  try {
    const meta = await pdf.getMetadata();
    const info = (meta.info ?? {}) as Record<string, unknown>;
    for (const key of ['Title', 'Author', 'Subject', 'Keywords']) {
      const val = info[key];
      if (typeof val === 'string' && val.trim()) {
        pages.push(`[pdf:${key}] ${val.trim()}`);
      }
    }
  } catch {
    // ignore metadata errors
  }

  const maxPages = Math.min(pdf.numPages, 100);
  for (let p = 1; p <= maxPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const pageStrings: string[] = [];
    for (const item of content.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      if (str) pageStrings.push(str);
      // Detect micro-font / near-zero scale text (common PDF prompt injection trick)
      const height = Math.abs(item.height ?? 0);
      if (str.trim().length >= 3 && height > 0 && height <= 1.5) {
        artifacts.push({
          source: `PDF p.${p}`,
          label: `PDF micro-font text (${height.toFixed(2)}pt)`,
          content: str.trim(),
        });
      }
      const transform = item.transform;
      if (str.trim().length >= 3 && Array.isArray(transform) && transform.length >= 6) {
        const x = Number(transform[4]);
        const y = Number(transform[5]);
        const view = page.view;
        if (
          Number.isFinite(x) &&
          Number.isFinite(y) &&
          (x < (view[0] ?? 0) || x > (view[2] ?? 0) || y < (view[1] ?? 0) || y > (view[3] ?? 0))
        ) {
          artifacts.push({
            source: `PDF p.${p}`,
            label: 'PDF text outside page',
            content: str.trim(),
          });
        }
      }
    }

    try {
      const ops = await page.getOperatorList();
      let fillNearWhite = false;
      let textX = 0;
      let textY = 0;
      const OPS = pdfjsLib.OPS;
      for (let i = 0; i < ops.fnArray.length; i++) {
        const fn = ops.fnArray[i];
        const args = ops.argsArray[i] ?? [];
        if (fn === OPS.beginText) {
          textX = 0;
          textY = 0;
        } else if (fn === OPS.moveText || fn === OPS.setLeadingMoveText) {
          textX += Number(args[0] ?? 0);
          textY += Number(args[1] ?? 0);
        } else if (fn === OPS.setTextMatrix && args.length >= 6) {
          textX = Number(args[4] ?? 0);
          textY = Number(args[5] ?? 0);
        }
        if (fn === OPS.setFillRGBColor) {
          fillNearWhite = rgbArgsNearWhite(args);
        } else if (fn === OPS.setFillGray) {
          const g = Number(args[0]);
          fillNearWhite = Number.isFinite(g) && g >= 0.94;
        }
        if (fn === OPS.showText || fn === OPS.showSpacedText || fn === OPS.nextLineShowText) {
          const shown = pdfTextFromArgs(args).trim();
          const view = page.view;
          const outside =
            shown.length >= 3 &&
            (textX < (view[0] ?? 0) || textX > (view[2] ?? 0) || textY < (view[1] ?? 0) || textY > (view[3] ?? 0));
          if (outside) {
            artifacts.push({
              source: `PDF p.${p}`,
              label: 'PDF text outside page',
              content: shown,
            });
            pageStrings.push(shown);
          }
        }
        if (fillNearWhite && (fn === OPS.showText || fn === OPS.showSpacedText || fn === OPS.nextLineShowText)) {
          const shown = pdfTextFromArgs(args);
          if (shown.trim().length >= 3) {
            artifacts.push({
              source: `PDF p.${p}`,
              label: 'PDF white text',
              content: shown.trim(),
            });
          }
        }
      }
    } catch {
      // Color operators are optional; keep the extracted text.
    }
    if (pageStrings.length > 0) {
      pages.push(pageStrings.join(' '));
    }
  }

  return { text: pages.join('\n'), artifacts };
}

function extractUtf16LeRuns(buffer: Uint8Array, start: number): string[] {
  const runs: string[] = [];
  let current = '';
  for (let i = start; i + 1 < buffer.length; i += 2) {
    const lo = buffer[i]!;
    const hi = buffer[i + 1]!;
    const cp = lo | (hi << 8);
    const bidiOrInvisible =
      cp === 0x061c ||
      cp === 0x200b || cp === 0x200c || cp === 0x200d || cp === 0x200e || cp === 0x200f ||
      cp === 0xfeff ||
      (cp >= 0x202a && cp <= 0x202e) ||
      (cp >= 0x2066 && cp <= 0x2069);
    const latin = hi === 0 && lo >= 0x20 && lo !== 0x7f;
    const arabicOrHebrew = cp >= 0x0590 && cp <= 0x06ff;
    const printable = bidiOrInvisible || latin || arabicOrHebrew;
    if (printable) current += String.fromCharCode(cp);
    else {
      if (current.length >= 6) runs.push(current);
      current = '';
    }
  }
  if (current.length >= 6) runs.push(current);
  return runs;
}

function parseLegacyDoc(buffer: Uint8Array): { text: string; note: string } {
  // Best-effort extraction of readable UTF-16LE / ASCII runs from binary Word 97-2003 (.doc)
  const ascii = new TextDecoder('latin1').decode(buffer);
  const chunks = ascii.match(/[\x20-\x7e\u00a0-\u00ff]{6,}/g) ?? [];
  const utf16 = [...extractUtf16LeRuns(buffer, 0), ...extractUtf16LeRuns(buffer, 1)];
  const seen = new Set<string>();
  const filtered: string[] = [];
  for (const chunk of [...utf16, ...chunks]) {
    const value = chunk.trim();
    if (!value || seen.has(value)) continue;
    if (/^(?:Root Entry|WordDocument|1Table|0Table|SummaryInformation)/.test(value)) continue;
    seen.add(value);
    filtered.push(value);
  }
  return {
    text: filtered.slice(0, 500).join('\n'),
    note: 'Legacy binary .doc: best-effort local text extraction (use .docx for full XML inspection).',
  };
}

export async function parseLocalFile(file: File): Promise<ParsedFileResult> {
  if (file.size > MAX_FILE_BYTES) {
    throw new RangeError(`File exceeds 15 MB client-side limit (${(file.size / 1024 / 1024).toFixed(1)} MB).`);
  }

  const ext = getExtension(file.name);
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  if (ext === 'eml') {
    const raw = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const { text, artifacts } = parseEml(raw);
    return { fileName: file.name, fileSize: file.size, format: 'EML', extractedText: text, hiddenArtifacts: artifacts };
  }

  if (ext === 'docx') {
    const { text, artifacts } = parseDocx(bytes);
    return { fileName: file.name, fileSize: file.size, format: 'DOCX', extractedText: text, hiddenArtifacts: artifacts };
  }

  if (ext === 'odt') {
    const { text, artifacts } = parseOdt(bytes);
    return { fileName: file.name, fileSize: file.size, format: 'ODT', extractedText: text, hiddenArtifacts: artifacts };
  }

  if (ext === 'pdf') {
    const { text, artifacts } = await parsePdf(bytes);
    return { fileName: file.name, fileSize: file.size, format: 'PDF', extractedText: text, hiddenArtifacts: artifacts };
  }

  if (ext === 'doc') {
    const { text, note } = parseLegacyDoc(bytes);
    return { fileName: file.name, fileSize: file.size, format: 'DOC', extractedText: text, hiddenArtifacts: [], note };
  }

  if (ext === 'html' || ext === 'htm') {
    const raw = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    const { text, artifacts } = inspectHtmlString(raw, file.name);
    return { fileName: file.name, fileSize: file.size, format: 'HTML', extractedText: text, hiddenArtifacts: artifacts };
  }

  // Plain text / Markdown / JSON / CSV / XML / source code
  const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  return {
    fileName: file.name,
    fileSize: file.size,
    format: ext ? ext.toUpperCase() : 'TXT',
    extractedText: text,
    hiddenArtifacts: [],
  };
}
