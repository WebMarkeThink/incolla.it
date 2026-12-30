import { getPhishingContent } from './phishing.js';
import { initShell } from './shell.js';
import './styles.css';

const rootEl = document.getElementById('phishing-root')!;

function renderPhishing(lang: ReturnType<typeof shell.getLang>): void {
  const c = getPhishingContent(lang);
  rootEl.replaceChildren();
  const frag = document.createDocumentFragment();

  const head = document.createElement('div');
  head.className = 'section-head';
  const eyebrow = document.createElement('span');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = c.eyebrow;
  const h1 = document.createElement('h1');
  h1.textContent = c.title;
  const lead = document.createElement('p');
  lead.className = 'hero-lead';
  lead.textContent = c.lead;
  head.append(eyebrow, h1, lead);
  frag.append(head);

  // 4 Techniques
  const techBlock = document.createElement('div');
  techBlock.className = 'guide-block';
  const techH2 = document.createElement('h2');
  techH2.className = 'guide-subheading';
  techH2.textContent = c.techniquesTitle;
  const grid = document.createElement('div');
  grid.className = 'threats-grid';
  grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(300px, 1fr))';

  for (const t of c.techniques) {
    const card = document.createElement('article');
    card.className = 'example-card';

    const badge = document.createElement('span');
    badge.className = 'threat-code';
    badge.textContent = t.badge;

    const title = document.createElement('h3');
    title.textContent = t.title;

    const box1 = document.createElement('div');
    box1.className = 'compare-box compare-human';
    const l1 = document.createElement('span');
    l1.className = 'compare-label';
    l1.textContent = t.looksLikeLabel;
    const c1 = document.createElement('span');
    c1.className = 'compare-code';
    c1.textContent = t.looksLike;
    box1.append(l1, c1);

    const box2 = document.createElement('div');
    box2.className = 'compare-box compare-ai';
    const l2 = document.createElement('span');
    l2.className = 'compare-label';
    l2.textContent = t.realityLabel;
    const c2 = document.createElement('span');
    c2.className = 'compare-code';
    c2.textContent = t.reality;
    box2.append(l2, c2);

    const tip = document.createElement('p');
    tip.className = 'example-why';
    tip.textContent = t.tip;

    card.append(badge, title, box1, box2, tip);
    grid.append(card);
  }
  techBlock.append(techH2, grid);
  frag.append(techBlock);

  // 5-Point Checklist
  const checkBlock = document.createElement('div');
  checkBlock.className = 'guide-block';
  const checkH2 = document.createElement('h2');
  checkH2.className = 'guide-subheading';
  checkH2.textContent = c.checklistTitle;

  const checkCard = document.createElement('div');
  checkCard.className = 'checklist-card';
  const ol = document.createElement('ol');
  ol.className = 'checklist-list';
  for (const item of c.checklist) {
    const li = document.createElement('li');
    li.textContent = item;
    ol.append(li);
  }
  checkCard.append(ol);
  checkBlock.append(checkH2, checkCard);
  frag.append(checkBlock);

  // CTA Banner
  const banner = document.createElement('div');
  banner.className = 'callout-banner';
  const bannerText = document.createElement('div');
  const bh3 = document.createElement('h3');
  bh3.textContent = c.emlCalloutTitle;
  const bp = document.createElement('p');
  bp.textContent = c.emlCalloutDesc;
  bannerText.append(bh3, bp);

  const cta = document.createElement('a');
  cta.className = 'btn-primary';
  cta.href = `/?sample=homoglyph_spoof&lang=${lang}`;
  cta.textContent = c.emlCalloutBtn;
  cta.style.textDecoration = 'none';

  banner.append(bannerText, cta);
  frag.append(banner);

  rootEl.append(frag);
}

const shell = initShell((lang) => renderPhishing(lang));
renderPhishing(shell.getLang());
