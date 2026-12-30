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

  // Real-world anonymized banking phishing case study
  const cs = c.caseStudy;
  const caseBlock = document.createElement('div');
  caseBlock.className = 'guide-block';
  const caseH2 = document.createElement('h2');
  caseH2.className = 'guide-subheading';
  caseH2.textContent = cs.title;
  const caseSub = document.createElement('p');
  caseSub.className = 'section-lead';
  caseSub.style.marginBottom = '18px';
  caseSub.textContent = cs.subtitle;

  const caseGrid = document.createElement('div');
  caseGrid.className = 'case-study-grid';

  // Left: realistic anonymized email mockup
  const mock = document.createElement('div');
  mock.className = 'phish-mock';

  const stamp = document.createElement('div');
  stamp.className = 'phish-stamp';
  stamp.textContent = cs.stamp;

  const headers = document.createElement('div');
  headers.className = 'phish-headers';
  const r1 = document.createElement('div');
  const r1Lbl = document.createElement('strong');
  r1Lbl.textContent = `${cs.fromLabel} `;
  const r1Val = document.createElement('code');
  r1Val.className = 'phish-flag-inline';
  r1Val.textContent = cs.fromValue;
  r1.append(r1Lbl, r1Val);

  const r2 = document.createElement('div');
  const r2Lbl = document.createElement('strong');
  r2Lbl.textContent = `${cs.subjectLabel} `;
  r2.append(r2Lbl, document.createTextNode(cs.subjectValue));
  headers.append(r1, r2);

  const mockBody = document.createElement('div');
  mockBody.className = 'phish-mock-body';

  const fakeBadge = document.createElement('span');
  fakeBadge.className = 'phish-fake-badge';
  fakeBadge.textContent = cs.badgeText;

  const greet = document.createElement('p');
  greet.className = 'phish-greet';
  greet.textContent = cs.greeting;

  const p1 = document.createElement('p');
  p1.textContent = cs.body1;
  const p2 = document.createElement('p');
  p2.textContent = cs.body2;

  const fakeBtn = document.createElement('div');
  fakeBtn.className = 'phish-fake-cta';
  fakeBtn.textContent = cs.ctaFake;

  const linkCap = document.createElement('p');
  linkCap.className = 'phish-link-cap';
  linkCap.textContent = cs.linkCaption;

  const fakeUrl = document.createElement('div');
  fakeUrl.className = 'phish-fake-url';
  fakeUrl.textContent = cs.fakeLink;

  mockBody.append(fakeBadge, greet, p1, p2, fakeBtn, linkCap, fakeUrl);
  mock.append(stamp, headers, mockBody);

  // Right: 5 numbered red flags + CTA to Inspector
  const flagsPanel = document.createElement('div');
  flagsPanel.className = 'phish-flags-panel';
  const flagsTitle = document.createElement('h3');
  flagsTitle.textContent = cs.redFlagsTitle;
  flagsPanel.append(flagsTitle);

  for (const rf of cs.redFlags) {
    const row = document.createElement('div');
    row.className = 'red-flag-row';
    const num = document.createElement('span');
    num.className = 'red-flag-num';
    num.textContent = rf.num;
    const content = document.createElement('div');
    const rt = document.createElement('strong');
    rt.textContent = rf.title;
    const rd = document.createElement('p');
    rd.textContent = rf.detail;
    content.append(rt, rd);
    row.append(num, content);
    flagsPanel.append(row);
  }

  const tryCaseLink = document.createElement('a');
  tryCaseLink.className = 'btn-primary';
  tryCaseLink.href = `/?sample=banking_phishing&lang=${lang}`;
  tryCaseLink.textContent = cs.tryBtn;
  tryCaseLink.style.textDecoration = 'none';
  tryCaseLink.style.display = 'inline-block';
  tryCaseLink.style.marginTop = '8px';
  flagsPanel.append(tryCaseLink);

  caseGrid.append(mock, flagsPanel);
  caseBlock.append(caseH2, caseSub, caseGrid);
  frag.append(caseBlock);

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
