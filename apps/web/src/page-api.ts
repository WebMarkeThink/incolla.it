import { DOC_SNIPPETS, type DocSnippet } from './api-docs.js';
import { getDict } from './i18n.js';
import { initShell } from './shell.js';
import './styles.css';

let currentDocId: DocSnippet['id'] = 'mcp-config';

const docsEndpointEl = document.getElementById('docs-endpoint')!;
const docsCodeEl = document.getElementById('docs-code')!;
const copyDocBtn = document.getElementById('copy-doc-btn') as HTMLButtonElement;

const shell = initShell();

function renderDocSnippet(id: DocSnippet['id']): void {
  currentDocId = id;
  const snippet = DOC_SNIPPETS[id];
  docsEndpointEl.textContent = snippet.endpoint;
  docsCodeEl.textContent = snippet.code;
  document.querySelectorAll<HTMLButtonElement>('.docs-tab').forEach((btn) => {
    const active = btn.dataset.doc === id;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
}

document.querySelectorAll<HTMLButtonElement>('.docs-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = btn.dataset.doc as DocSnippet['id'] | undefined;
    if (id && id in DOC_SNIPPETS) {
      renderDocSnippet(id);
    }
  });
});

copyDocBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(DOC_SNIPPETS[currentDocId].code);
    const dict = getDict(shell.getLang());
    copyDocBtn.textContent = dict.btnCopied;
    window.setTimeout(() => {
      copyDocBtn.textContent = getDict(shell.getLang()).btnCopySnippet;
    }, 1500);
  } catch {
    // ignore
  }
});

renderDocSnippet('mcp-config');
