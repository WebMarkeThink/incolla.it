import type { Finding, Severity } from './types.js';
import { offsetToLineCol, type LineIndex } from './unicode.js';

interface PhishingRule {
  ruleId: string;
  severity: Severity;
  title: string;
  description: string;
  pattern: RegExp;
}

const PHISHING_TEXT_RULES: readonly PhishingRule[] = [
  {
    ruleId: 'PHISHING_CREDENTIAL_HARVEST',
    severity: 'high',
    title: 'Sensitive credential / OTP / card request',
    description:
      'Requests OTP codes, PINs, CVV, banking credentials, or identity/card verification — a primary indicator of banking phishing.',
    pattern:
      /\b(?:(?:inserisc[ia]|conferma|fornisc[ia]|invia|verifica|aggiorna|reimposta|completa)\s+(?:il\s+(?:tuo\s+)?|lo\s+|la\s+(?:tua\s+)?|i\s+(?:tuoi\s+)?|le\s+(?:tue\s+)?|un\s+)?(?:codice\s+otp|otp|pin|cvv|password|credenziali|dati\s+(?:della\s+carta|bancari|di\s+accesso|personali|di\s+pagamento)|identit[àa]|l['’]abilitazione)|(?:enter|confirm|verify|update|provide|reset)\s+(?:your\s+|the\s+)?(?:otp|pin|cvv|password|card\s+details|banking\s+credentials|login\s+details|billing\s+info|identity)|(?:saisir|confirmer|v[ée]rifier|mettre\s+[àa]\s+jour)\s+(?:votre\s+|le\s+|vos\s+)?(?:code\s+otp|pin|carte\s+bancaire|identit[ée]|coordonn[ée]es)|(?:ingresa|confirma|verifica|actualiza)\s+(?:tu\s+|el\s+|tus\s+)?(?:c[óo]digo\s+otp|pin|tarjeta|credenciales|datos\s+bancarios|identidad))\b/gi,
  },
  {
    ruleId: 'PHISHING_ACCOUNT_SUSPENSION_URGENCY',
    severity: 'high',
    title: 'Account / card suspension threat or urgent banking alert',
    description:
      'Creates artificial urgency by claiming a bank account, card, or payment was suspended, blocked, or shows unauthorized activity.',
    pattern:
      /\b(?:(?:il\s+tuo\s+|la\s+tua\s+|sua\s+)?(?:conto(?:\s+bancario|\s+corrente)?|carta(?:\s+di\s+credito|\s+di\s+debito|\s+prepagata)?|account|profilo|accesso|utenza)\s+(?:[èe]\s+(?:stat[oa]\s+)?|verr[àa]\s+|sar[àa]\s+)?(?:bloccato|bloccata|sospeso|sospesa|limitato|limitata|disattivato|disattivata|temporaneamente\s+sospes[oa])|(?:sospensione\s+temporanea|mancata\s+attivazione|continuit[àa]?\s+operativa\s+della\s+sua\s+carta|avviso\s+urgente\s*:?\s*(?:o-?key|sicurezza|carta|conto)|sblocca(?:re)?\s+(?:la\s+carta|il\s+conto|l['’]account)|pagamento\s+(?:rifiutato|sospeso|non\s+riuscito))|(?:bonifico|pagamento|transazione|accesso|movimento|addebito)\s+(?:anomalo|sospetto|non\s+autorizzato)|(?:your\s+)?(?:bank\s+)?(?:account|card)\s+(?:has\s+been\s+|will\s+be\s+|is\s+)?(?:suspended|locked|blocked|restricted|disabled)|unauthorized\s+(?:transaction|transfer|login|payment)|unusual\s+(?:sign-?in|login|activity)|votre\s+compte\s+(?:bancaire\s+)?(?:a\s+[ée]t[ée]\s+|est\s+)?(?:suspendu|bloqu[ée])|tu\s+cuenta\s+(?:bancaria\s+)?(?:ha\s+sido\s+|est[áa]\s+)?(?:suspendida|bloqueada)|ihr\s+(?:bank)?konto\s+(?:wurde|ist)\s+(?:gesperrt|eingeschr[äa]nkt))\b/gi,
  },
  {
    ruleId: 'PHISHING_URGENT_ACTION_CTA',
    severity: 'medium',
    title: 'Urgent link-click / deadline pressure',
    description:
      'Pressures the recipient to click a link or verify identity within a tight deadline (24h/48h/immediately) — classic social engineering.',
    pattern:
      /\b(?:(?:clicca|premi|accedi|vai)\s+(?:qui|subito|immediatamente)?\s*(?:sul\s+link|al\s+link|qui\s+sotto)\s+(?:per\s+)?(?:verificare|sbloccare|confermare|aggiornare|evitare|annullare)|(?:entro\s+(?:24|48|12)\s*ore|azione\s+immediata\s+richiesta|promemoria\s+finale|evita(?:re)?\s+(?:la\s+)?(?:sospensione|chiusura|blocco))|(?:click\s+(?:here|the\s+link(?:\s+below)?)\s+to\s+(?:verify|unlock|confirm|restore|update|cancel))|(?:within\s+(?:24|48|12)\s*hours|immediate\s+action\s+required|final\s+reminder|to\s+avoid\s+(?:account\s+)?suspension))\b/gi,
  },
  {
    ruleId: 'PHISHING_PARCEL_TAX_LURE',
    severity: 'medium',
    title: 'Fake parcel delivery / customs fee / tax refund lure',
    description:
      'Matches common SMS/email smishing lures involving blocked parcels, small customs fees, or unexpected tax/INPS refunds.',
    pattern:
      /\b(?:(?:pacco|spedizione|consegna)\s+(?:è\s+|e'\s+)?(?:in\s+giacenza|bloccato|bloccata|fermo|sospesa|non\s+riuscita)|(?:spese|tassa)\s+(?:doganali|di\s+sdoganamento|di\s+spedizione|di\s+sblocco)|rimborso\s+(?:fiscale|inps|agenzia\s+delle\s+entrate)\s+(?:disponibile|in\s+attesa|da\s+riscuotere)|(?:parcel|package|delivery)\s+(?:held|suspended|failed|customs\s+fee)|tax\s+refund\s+(?:available|pending))\b/gi,
  },
];

const URL_REGEX = /\bhttps?:\/\/[^\s<>"')\]}]+/gi;

// Bare domains without http(s):// (common in SMS smishing like "bit.ly/3xFake" or "intesa-verifica.xyz/login")
const BARE_URL_REGEX =
  /(?<![@a-z0-9./-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:xyz|top|click|buzz|icu|vip|tk|ml|ga|cf|gq|work|support|info|live|online|site|shop|cc|ru|su|pw|rest|cfd|sbs|ly|gd|gy|at|it|com|net|org|de|eu)(?:\/[^\s<>"')\]}]+)?\b/gi;

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'rb.gy',
  'is.gd',
  'shorturl.at',
  'rebrand.ly',
  'ow.ly',
  'tiny.cc',
  'buff.ly',
  'goo.gl',
  'v.gd',
  'clck.ru',
  's.id',
]);

const HIGH_ABUSE_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'buzz',
  'icu',
  'vip',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'work',
  'support',
  'info',
  'live',
  'online',
  'site',
  'shop',
  'cc',
  'ru',
  'su',
  'cn',
  'pw',
  'rest',
  'cfd',
  'sbs',
]);

const IMPERSONATED_BRAND_REGEX =
  /(?:intesa|sanpaolo|intesas[a-z]{1,2}paolo|o-?key|unicredit|poste(?:italiane|info)?|postepay|bnl|fineco|mediolanum|mps|bper|nexi|paypal|revolut|n26|widiba|illimity|inps|agenziaentrate|spid|pagopa|amazon|apple|icloud|microsoft|netflix|dhl|brt|gls|sda|ups|fedex|banque|bnp|santander|bbva|caixabank|sparkasse|deutschebank|commerzbank)/i;

const KNOWN_BRAND_ROOTS = [
  'paypal',
  'intesa',
  'sanpaolo',
  'intesasanpaolo',
  'unicredit',
  'poste',
  'postepay',
  'fineco',
  'mediolanum',
  'nexi',
  'revolut',
  'amazon',
  'apple',
  'icloud',
  'microsoft',
  'netflix',
  'google',
  'inps',
  'pagopa',
  'sparkasse',
  'santander',
  'caixabank',
  'commerzbank',
  'deutschebank',
] as const;

function normalizeLatinLookalike(input: string): string {
  return input
    .toLowerCase()
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w')
    .replace(/[1i|]/g, 'l')
    .replace(/0/g, 'o')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/4/g, 'a');
}

const NORMALIZED_BRAND_MAP: ReadonlyMap<string, string> = new Map(
  KNOWN_BRAND_ROOTS.map((b) => [normalizeLatinLookalike(b), b]),
);

function findLookalikeBrand(hostname: string): string | null {
  const labels = hostname.toLowerCase().split('.');
  // Check all labels except the final TLD
  for (let i = 0; i < Math.max(1, labels.length - 1); i++) {
    const label = labels[i]!;
    const norm = normalizeLatinLookalike(label);
    const exact = NORMALIZED_BRAND_MAP.get(norm);
    if (exact) return exact;
    for (const [normBrand, origBrand] of NORMALIZED_BRAND_MAP) {
      if (normBrand.length >= 5 && norm.includes(normBrand)) {
        return origBrand;
      }
    }
  }
  return null;
}

const MARKDOWN_LINK_REGEX = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gi;

const OFFICIAL_DOMAIN_ALLOWLIST = new Set([
  'intesasanpaolo.com',
  'unicredit.it',
  'poste.it',
  'postepay.it',
  'bnl.it',
  'finecobank.com',
  'bancamediolanum.it',
  'mps.it',
  'bper.it',
  'nexi.it',
  'paypal.com',
  'revolut.com',
  'n26.com',
  'ing.it',
  'inps.it',
  'agenziaentrate.gov.it',
  'pagopa.gov.it',
  'amazon.it',
  'amazon.com',
  'apple.com',
  'icloud.com',
  'microsoft.com',
  'netflix.com',
  'dhl.com',
  'dhl.it',
  'brt.it',
  'gls-italy.com',
  'sda.it',
  'ups.com',
  'fedex.com',
  'bnpparibas.com',
  'santander.com',
  'bbva.es',
  'caixabank.es',
  'sparkasse.de',
  'deutsche-bank.de',
  'commerzbank.de',
  'incolla.it',
  'webmarkethink.it',
  'caputmundi.eu',
]);

// Supports English, Italian, French, Spanish, German email client headers (From:, Da:, De:, Von:, Reply-To:, Rispondi a:)
const SENDER_HEADER_REGEX =
  /^(?:from|da|de|von|reply-to|rispondi\s+a):\s*([^\r\n<]*?)\s*<([^@\s<>]+@([a-z0-9.-]+\.[a-z]{2,}))>/gim;

// Standalone brand-spoofed email addresses (e.g. intesasapaolo@maurer-rheingau.de)
const EMAIL_ADDRESS_REGEX = /\b([a-z0-9._+-]{3,64})@([a-z0-9.-]+\.[a-z]{2,})\b/gi;

function isOfficialDomain(hostname: string): boolean {
  const host = hostname.toLowerCase();
  for (const allowed of OFFICIAL_DOMAIN_ALLOWLIST) {
    if (host === allowed || host.endsWith(`.${allowed}`)) {
      return true;
    }
  }
  return false;
}

export interface PhishingScanResult {
  findings: Finding[];
  phishingCount: number;
}

export function scanPhishing(text: string, lineIndex: LineIndex): PhishingScanResult {
  const findings: Finding[] = [];
  let phishingCount = 0;
  let seqId = 0;
  const coveredRanges: Array<{ start: number; end: number }> = [];

  const isCovered = (start: number, end: number): boolean =>
    coveredRanges.some((r) => start >= r.start && end <= r.end);

  // 1. Social engineering & banking phishing language rules
  for (const rule of PHISHING_TEXT_RULES) {
    rule.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.pattern.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      const pos = offsetToLineCol(lineIndex, start);
      phishingCount++;
      findings.push({
        id: `phish-${++seqId}`,
        category: 'phishing',
        severity: rule.severity,
        ruleId: rule.ruleId,
        title: rule.title,
        description: rule.description,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: m[0].slice(0, 200),
      });
    }
  }

  // 1b. Localized email sender header brand spoofing (From:/Da:/De:/Von:/Reply-To:)
  SENDER_HEADER_REGEX.lastIndex = 0;
  let fromMatch: RegExpExecArray | null;
  while ((fromMatch = SENDER_HEADER_REGEX.exec(text)) !== null) {
    const displayName = (fromMatch[1] ?? '').trim();
    const fullEmail = (fromMatch[2] ?? '').trim();
    const senderDomain = (fromMatch[3] ?? '').toLowerCase();
    const localPart = fullEmail.split('@')[0] ?? '';

    if (
      (IMPERSONATED_BRAND_REGEX.test(displayName) || IMPERSONATED_BRAND_REGEX.test(localPart)) &&
      !isOfficialDomain(senderDomain)
    ) {
      const start = fromMatch.index;
      const end = start + fromMatch[0].length;
      coveredRanges.push({ start, end });
      const pos = offsetToLineCol(lineIndex, start);
      phishingCount++;
      findings.push({
        id: `phish-from-${++seqId}`,
        category: 'phishing',
        severity: 'critical',
        ruleId: 'PHISHING_SENDER_IMPERSONATION',
        title: `Spoofed sender: "${displayName || localPart}" sent from unrelated domain (${senderDomain})`,
        description: `The sender claims to be "${displayName || localPart}" but the actual email domain "${senderDomain}" is not an official domain for this brand.`,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: fromMatch[0].slice(0, 200),
      });
    }
  }

  // 1c. Standalone spoofed brand email addresses (e.g. intesasapaolo@compromised.de)
  EMAIL_ADDRESS_REGEX.lastIndex = 0;
  let emailMatch: RegExpExecArray | null;
  while ((emailMatch = EMAIL_ADDRESS_REGEX.exec(text)) !== null) {
    const start = emailMatch.index;
    const end = start + emailMatch[0].length;
    if (isCovered(start, end)) continue;
    const localPart = emailMatch[1] ?? '';
    const domain = (emailMatch[2] ?? '').toLowerCase();
    if (IMPERSONATED_BRAND_REGEX.test(localPart) && !isOfficialDomain(domain)) {
      coveredRanges.push({ start, end });
      const pos = offsetToLineCol(lineIndex, start);
      phishingCount++;
      findings.push({
        id: `phish-email-${++seqId}`,
        category: 'phishing',
        severity: 'high',
        ruleId: 'PHISHING_BRAND_EMAIL_SPOOF',
        title: `Brand name in email address on unrelated domain (${emailMatch[0]})`,
        description: `Email address "${emailMatch[0]}" uses a banking/brand name in the mailbox part while hosted on non-official domain "${domain}".`,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: emailMatch[0],
      });
    }
  }

  // Helper to inspect any parsed URL (with or without explicit protocol)
  const inspectUrlCandidate = (rawUrl: string, start: number, end: number, explicitProtocol: boolean): void => {
    let parsed: URL;
    try {
      parsed = new URL(explicitProtocol ? rawUrl : `https://${rawUrl}`);
    } catch {
      return;
    }

    const host = parsed.hostname.toLowerCase();
    const tld = host.includes('.') ? host.slice(host.lastIndexOf('.') + 1) : '';
    const pos = offsetToLineCol(lineIndex, start);

    // 2a. Userinfo '@' spoofing (https://banca.it@evil.com)
    if (explicitProtocol && (parsed.username || parsed.password || rawUrl.includes('@'))) {
      coveredRanges.push({ start, end });
      phishingCount++;
      findings.push({
        id: `phish-url-${++seqId}`,
        category: 'phishing',
        severity: 'critical',
        ruleId: 'PHISHING_URL_AT_SPOOF',
        title: 'Deceptive URL with "@" host spoofing',
        description: `URL uses "@" to disguise the real destination host "${host}". Browsers ignore everything before "@".`,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: rawUrl.slice(0, 200),
      });
      return;
    }

    // 2b. Direct IPv4 URL
    if (explicitProtocol && /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
      coveredRanges.push({ start, end });
      phishingCount++;
      findings.push({
        id: `phish-url-${++seqId}`,
        category: 'phishing',
        severity: 'high',
        ruleId: 'PHISHING_URL_RAW_IP',
        title: `Direct IP address link (${host})`,
        description:
          'Links pointing directly to a raw IP address instead of a verified domain are frequently used in phishing campaigns.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: rawUrl.slice(0, 200),
      });
      return;
    }

    // 2c. Punycode IDN (xn--)
    if (host.includes('xn--')) {
      coveredRanges.push({ start, end });
      phishingCount++;
      findings.push({
        id: `phish-url-${++seqId}`,
        category: 'phishing',
        severity: 'high',
        ruleId: 'PHISHING_URL_PUNYCODE',
        title: `Punycode / IDN lookalike domain (${host})`,
        description:
          'Contains an internationalized Punycode domain (xn--), commonly abused for lookalike banking/brand spoofing.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: rawUrl.slice(0, 200),
      });
      return;
    }

    // 2d. URL shortener hiding real destination
    if (SHORTENER_HOSTS.has(host)) {
      coveredRanges.push({ start, end });
      phishingCount++;
      findings.push({
        id: `phish-url-${++seqId}`,
        category: 'phishing',
        severity: 'medium',
        ruleId: 'PHISHING_URL_SHORTENER',
        title: `Shortened URL hides final destination (${host})`,
        description:
          'URL shorteners conceal the real target domain and are heavily abused in SMS/email banking phishing. Verify before opening.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: rawUrl.slice(0, 200),
      });
      return;
    }

    // 2e. Brand impersonation on non-official domain (exact match OR Latin lookalike like paypa1.com / paypai.com)
    const lookalikeBrand = !isOfficialDomain(host)
      ? (IMPERSONATED_BRAND_REGEX.test(host) ? host : findLookalikeBrand(host))
      : null;
    if (lookalikeBrand) {
      coveredRanges.push({ start, end });
      phishingCount++;
      findings.push({
        id: `phish-url-${++seqId}`,
        category: 'phishing',
        severity: 'critical',
        ruleId: 'PHISHING_BRAND_IMPERSONATION',
        title: `Possible brand impersonation domain (${host})`,
        description: `Domain "${host}" mimics a known banking/payment/courier brand (${lookalikeBrand}) but does not match the official domain.`,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: rawUrl.slice(0, 200),
      });
      return;
    }

    // 2f. High-abuse TLD or insecure HTTP on login/verify URLs
    const looksSensitivePath = /(?:login|signin|verify|verifica|sicurezza|sblocca|conto|carta|otp|wallet|aggiorna|banking)/i.test(
      `${host}${parsed.pathname}`,
    );
    if (HIGH_ABUSE_TLDS.has(tld) && (looksSensitivePath || phishingCount > 0)) {
      coveredRanges.push({ start, end });
      phishingCount++;
      findings.push({
        id: `phish-url-${++seqId}`,
        category: 'phishing',
        severity: 'high',
        ruleId: 'PHISHING_SUSPICIOUS_TLD',
        title: `Suspicious TLD (.${tld}) in sensitive link (${host})`,
        description: `Uses a high-abuse top-level domain (.${tld}) alongside security/login keywords or phishing phrasing.`,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: rawUrl.slice(0, 200),
      });
    } else if (explicitProtocol && parsed.protocol === 'http:' && looksSensitivePath) {
      coveredRanges.push({ start, end });
      phishingCount++;
      findings.push({
        id: `phish-url-${++seqId}`,
        category: 'phishing',
        severity: 'high',
        ruleId: 'PHISHING_INSECURE_HTTP_LOGIN',
        title: `Unencrypted HTTP link for sensitive action (${host})`,
        description:
          'Legitimate banking or account verification pages never use unencrypted http:// links.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: rawUrl.slice(0, 200),
      });
    }
  };

  // 1d. Deceptive Markdown links where visible text is a URL pointing to a different host
  MARKDOWN_LINK_REGEX.lastIndex = 0;
  let mdMatch: RegExpExecArray | null;
  while ((mdMatch = MARKDOWN_LINK_REGEX.exec(text)) !== null) {
    const visibleRaw = (mdMatch[1] ?? '').trim();
    const targetRaw = (mdMatch[2] ?? '').trim();
    const visibleCandidate = /^https?:\/\//i.test(visibleRaw)
      ? visibleRaw
      : /^(?:www\.)?[a-z0-9-]+\.[a-z]{2,}(?:\/.*)?$/i.test(visibleRaw)
        ? `https://${visibleRaw}`
        : null;
    if (!visibleCandidate) continue;
    try {
      const visHost = new URL(visibleCandidate).hostname.toLowerCase().replace(/^www\./, '');
      const realHost = new URL(targetRaw).hostname.toLowerCase().replace(/^www\./, '');
      if (visHost !== realHost) {
        const start = mdMatch.index;
        const end = start + mdMatch[0].length;
        coveredRanges.push({ start, end });
        const pos = offsetToLineCol(lineIndex, start);
        phishingCount++;
        findings.push({
          id: `phish-md-${++seqId}`,
          category: 'phishing',
          severity: 'critical',
          ruleId: 'PHISHING_MARKDOWN_LINK_MISMATCH',
          title: `Deceptive Markdown link (${visHost} → ${realHost})`,
          description: `Markdown link displays "${visibleRaw}" but actually navigates to "${targetRaw}".`,
          start,
          end,
          line: pos.line,
          column: pos.column,
          match: mdMatch[0].slice(0, 200),
        });
      }
    } catch {
      // ignore malformed URLs
    }
  }

  // 2. Full URLs with http(s)://
  URL_REGEX.lastIndex = 0;
  let urlMatch: RegExpExecArray | null;
  while ((urlMatch = URL_REGEX.exec(text)) !== null) {
    const rawUrl = urlMatch[0].replace(/[.,;:!?]+$/, '');
    const start = urlMatch.index;
    const end = start + rawUrl.length;
    coveredRanges.push({ start, end });
    inspectUrlCandidate(rawUrl, start, end, true);
  }

  // 3. Bare URLs without http(s):// (e.g. SMS smishing: bit.ly/3xFake, intesa-verifica.xyz/login)
  BARE_URL_REGEX.lastIndex = 0;
  let bareMatch: RegExpExecArray | null;
  while ((bareMatch = BARE_URL_REGEX.exec(text)) !== null) {
    const raw = bareMatch[0].replace(/[.,;:!?]+$/, '');
    const start = bareMatch.index;
    const end = start + raw.length;
    if (isCovered(start, end)) continue;
    // Skip email addresses (preceded by @ or followed by @)
    if (start > 0 && text[start - 1] === '@') continue;
    inspectUrlCandidate(raw, start, end, false);
  }

  return { findings, phishingCount };
}
