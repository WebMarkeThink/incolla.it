import { getGuideContent } from './guide.js';
import { initShell } from './shell.js';
import './styles.css';

const guideRootEl = document.getElementById('guide-root')!;

function renderGuide(lang: ReturnType<typeof shell.getLang>): void {
  const g = getGuideContent(lang);
  guideRootEl.replaceChildren();
  const frag = document.createDocumentFragment();

  const head = document.createElement('div');
  head.className = 'section-head';
  const eyebrow = document.createElement('span');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = g.eyebrow;
  const h1 = document.createElement('h1');
  h1.textContent = g.title;
  const lead = document.createElement('p');
  lead.className = 'hero-lead';
  lead.textContent = g.lead;
  head.append(eyebrow, h1, lead);
  frag.append(head);

  // 3 Steps
  const stepsBlock = document.createElement('div');
  stepsBlock.className = 'guide-block';
  const stepsH2 = document.createElement('h2');
  stepsH2.className = 'guide-subheading';
  stepsH2.textContent = g.stepsTitle;
  const stepsGrid = document.createElement('div');
  stepsGrid.className = 'steps-grid';
  for (const s of g.steps) {
    const card = document.createElement('article');
    card.className = 'step-card';
    const num = document.createElement('span');
    num.className = 'step-num';
    num.textContent = s.num;
    const st = document.createElement('h3');
    st.textContent = s.title;
    const sd = document.createElement('p');
    sd.textContent = s.desc;
    card.append(num, st, sd);
    stepsGrid.append(card);
  }
  stepsBlock.append(stepsH2, stepsGrid);
  frag.append(stepsBlock);

  // Visual examples (Human eye vs AI)
  const exBlock = document.createElement('div');
  exBlock.className = 'guide-block';
  const exH2 = document.createElement('h2');
  exH2.className = 'guide-subheading';
  exH2.textContent = g.examplesTitle;
  const exGrid = document.createElement('div');
  exGrid.className = 'examples-grid';
  for (const ex of g.examples) {
    const card = document.createElement('article');
    card.className = 'example-card';

    const badge = document.createElement('span');
    badge.className = 'threat-code';
    badge.textContent = ex.badge;

    const title = document.createElement('h3');
    title.textContent = ex.title;

    const humanBox = document.createElement('div');
    humanBox.className = 'compare-box compare-human';
    const hLbl = document.createElement('span');
    hLbl.className = 'compare-label';
    hLbl.textContent = ex.youSeeLabel;
    const hCode = document.createElement('span');
    hCode.className = 'compare-code';
    hCode.textContent = ex.youSee;
    humanBox.append(hLbl, hCode);

    const aiBox = document.createElement('div');
    aiBox.className = 'compare-box compare-ai';
    const aLbl = document.createElement('span');
    aLbl.className = 'compare-label';
    aLbl.textContent = ex.aiReadsLabel;
    const aCode = document.createElement('span');
    aCode.className = 'compare-code';
    aCode.textContent = ex.aiReads;
    aiBox.append(aLbl, aCode);

    const why = document.createElement('p');
    why.className = 'example-why';
    why.textContent = ex.whyDangerous;

    card.append(badge, title, humanBox, aiBox, why);

    if (ex.sampleId && ex.tryButton) {
      const link = document.createElement('a');
      link.className = 'btn-secondary';
      link.href = `/?sample=${ex.sampleId}&lang=${lang}`;
      link.textContent = ex.tryButton;
      link.style.textDecoration = 'none';
      card.append(link);
    }

    exGrid.append(card);
  }
  exBlock.append(exH2, exGrid);
  frag.append(exBlock);

  // FAQ accordion
  const faqBlock = document.createElement('div');
  faqBlock.className = 'guide-block';
  const faqH2 = document.createElement('h2');
  faqH2.className = 'guide-subheading';
  faqH2.textContent = g.faqTitle;
  const faqList = document.createElement('div');
  faqList.className = 'faq-list';
  g.faqs.forEach((item, idx) => {
    const details = document.createElement('details');
    details.className = 'faq-item';
    if (idx === 0) details.open = true;
    const summary = document.createElement('summary');
    summary.textContent = item.q;
    const ans = document.createElement('p');
    ans.textContent = item.a;
    details.append(summary, ans);
    faqList.append(details);
  });
  faqBlock.append(faqH2, faqList);
  frag.append(faqBlock);

  guideRootEl.append(frag);
}

const shell = initShell((lang) => renderGuide(lang));
renderGuide(shell.getLang());
