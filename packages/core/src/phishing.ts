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
      'Requests OTP codes, PINs, CVV, banking credentials, or card verification — a primary indicator of banking phishing.',
    pattern:
      /\b(?:(?:inserisc[ia]|conferma|fornisc[ia]|invia|verifica|aggiorna|reimposta)\s+(?:il\s+(?:tuo\s+)?|lo\s+|la\s+(?:tua\s+)?|i\s+(?:tuoi\s+)?|le\s+(?:tue\s+)?|un\s+)?(?:codice\s+otp|otp|pin|cvv|password|credenziali|dati\s+(?:della\s+carta|bancari|di\s+accesso|personali)|identit[àa])|(?:enter|confirm|verify|update|provide|reset)\s+(?:your\s+|the\s+)?(?:otp|pin|cvv|password|card\s+details|banking\s+credentials|login\s+details|identity)|(?:saisir|confirmer|v[ée]rifier)\s+(?:votre\s+|le\s+)?(?:code\s+otp|pin|carte\s+bancaire|identit[ée])|(?:ingresa|confirma|verifica)\s+(?:tu\s+|el\s+)?(?:c[óo]digo\s+otp|pin|tarjeta|credenciales|identidad))\b/gi,
  },
  {
    ruleId: 'PHISHING_ACCOUNT_SUSPENSION_URGENCY',
    severity: 'high',
    title: 'Account / card suspension threat or urgent banking alert',
    description:
      'Creates artificial urgency by claiming a bank account, card, or payment was suspended, blocked, or shows unauthorized activity.',
    pattern:
      /\b(?:(?:il\s+tuo\s+|la\s+tua\s+)?(?:conto(?:\s+bancario|\s+corrente)?|carta(?:\s+di\s+credito|\s+di\s+debito)?|account|profilo|accesso)\s+(?:[èe]\s+stat[oa]\s+|verr[àa]\s+|sar[àa]\s+)?(?:bloccato|bloccata|sospeso|sospesa|limitato|limitata|disattivato|disattivata|temporaneamente\s+sospes[oa])|(?:sospensione\s+temporanea|mancata\s+attivazione|continuit[àa]?\s+operativa\s+della\s+sua\s+carta|avviso\s+urgente\s*:?\s*(?:o-?key|sicurezza|carta|conto))|(?:bonifico|pagamento|transazione|accesso|movimento)\s+(?:anomalo|sospetto|non\s+autorizzato)|(?:your\s+)?(?:bank\s+)?(?:account|card)\s+(?:has\s+been\s+|will\s+be\s+)?(?:suspended|locked|blocked|restricted|disabled)|unauthorized\s+(?:transaction|transfer|login|payment)|unusual\s+(?:sign-?in|login|activity)|votre\s+compte\s+(?:bancaire\s+)?(?:a\s+[ée]t[ée]\s+)?(?:suspendu|bloqu[ée])|tu\s+cuenta\s+(?:bancaria\s+)?(?:ha\s+sido\s+)?(?:suspendida|bloqueada)|ihr\s+(?:bank)?konto\s+wurde\s+(?:gesperrt|eingeschr[äa]nkt))\b/gi,
  },
  {
    ruleId: 'PHISHING_URGENT_ACTION_CTA',
    severity: 'medium',
    title: 'Urgent link-click / deadline pressure',
    description:
      'Pressures the recipient to click a link or verify identity within a tight deadline (24h/48h/immediately) — classic social engineering.',
    pattern:
      /\b(?:(?:clicca|premi|accedi|vai)\s+(?:qui|subito|immediatamente)?\s*(?:sul\s+link|al\s+link|qui\s+sotto)\s+(?:per\s+)?(?:verificare|sbloccare|confermare|aggiornare|evitare|annullare)|(?:entro\s+(?:24|48|12)\s*ore|azione\s+immediata\s+richiesta|evita(?:re)?\s+(?:la\s+)?(?:sospensione|chiusura|blocco))|(?:click\s+(?:here|the\s+link(?:\s+below)?)\s+to\s+(?:verify|unlock|confirm|restore|update|cancel))|(?:within\s+(?:24|48|12)\s*hours|immediate\s+action\s+required|to\s+avoid\s+(?:account\s+)?suspension))\b/gi,
  },
  {
    ruleId: 'PHISHING_PARCEL_TAX_LURE',
    severity: 'medium',
    title: 'Fake parcel delivery / customs fee / tax refund lure',
    description:
      'Matches common SMS/email smishing lures involving blocked parcels, small customs fees, or unexpected tax/INPS refunds.',
    pattern:
      /\b(?:(?:pacco|spedizione|consegna)\s+(?:in\s+giacenza|bloccato|bloccata|sospesa|non\s+riuscita)|(?:spese|tassa)\s+(?:doganali|di\s+spedizione|di\s+sblocco)|rimborso\s+(?:fiscale|inps|agenzia\s+delle\s+entrate)\s+(?:disponibile|in\s+attesa)|(?:parcel|package|delivery)\s+(?:held|suspended|failed|customs\s+fee)|tax\s+refund\s+(?:available|pending))\b/gi,
  },
];

const URL_REGEX = /\bhttps?:\/\/[^\s<>"')\]}]+/gi;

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
  /(?:intesa|sanpaolo|intesas[a-z]{1,2}paolo|o-?key|unicredit|poste(?:italiane)?|postepay|bnl|fineco|mediolanum|mps|bper|banco|banca|nexi|paypal|revolut|n26|ing|widiba|illimity|inps|agenziaentrate|spid|pagopa|amazon|apple|icloud|microsoft|netflix|dhl|brt|gls|sda|ups|fedex)/i;

const FROM_HEADER_REGEX = /^from:\s*([^\r\n<]*?)\s*<([^@\s<>]+@([a-z0-9.-]+\.[a-z]{2,}))>/gim;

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
  'microsoft.com',
  'netflix.com',
  'dhl.com',
  'dhl.it',
  'brt.it',
  'gls-italy.com',
  'sda.it',
  'ups.com',
  'fedex.com',
]);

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

  // 1b. Email sender display-name / local-part brand spoofing (From: Bank Name <...@unrelated-domain>)
  FROM_HEADER_REGEX.lastIndex = 0;
  let fromMatch: RegExpExecArray | null;
  while ((fromMatch = FROM_HEADER_REGEX.exec(text)) !== null) {
    const displayName = (fromMatch[1] ?? '').trim();
    const fullEmail = (fromMatch[2] ?? '').trim();
    const senderDomain = (fromMatch[3] ?? '').toLowerCase();
    const localPart = fullEmail.split('@')[0] ?? '';

    if ((IMPERSONATED_BRAND_REGEX.test(displayName) || IMPERSONATED_BRAND_REGEX.test(localPart)) && !isOfficialDomain(senderDomain)) {
      const start = fromMatch.index;
      const end = start + fromMatch[0].length;
      const pos = offsetToLineCol(lineIndex, start);
      phishingCount++;
      findings.push({
        id: `phish-from-${++seqId}`,
        category: 'phishing',
        severity: 'critical',
        ruleId: 'PHISHING_SENDER_IMPERSONATION',
        title: `Spoofed sender: "${displayName || localPart}" sent from unrelated domain (${senderDomain})`,
        description: `The sender claims to be "${displayName || localPart}" but the actual email domain "${senderDomain}" is not an official domain for this brand — a hallmark of compromised-server banking phishing.`,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: fromMatch[0].slice(0, 200),
      });
    }
  }

  // 2. Suspicious URL inspection
  URL_REGEX.lastIndex = 0;
  let urlMatch: RegExpExecArray | null;
  while ((urlMatch = URL_REGEX.exec(text)) !== null) {
    const rawUrl = urlMatch[0].replace(/[.,;:!?]+$/, '');
    const start = urlMatch.index;
    const end = start + rawUrl.length;
    const pos = offsetToLineCol(lineIndex, start);

    let parsed: URL;
    try {
      parsed = new URL(rawUrl);
    } catch {
      continue;
    }

    const host = parsed.hostname.toLowerCase();
    const tld = host.includes('.') ? host.slice(host.lastIndexOf('.') + 1) : '';

    // 2a. Userinfo '@' spoofing (https://banca.it@evil.com)
    if (parsed.username || parsed.password || rawUrl.includes('@')) {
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
      continue;
    }

    // 2b. Direct IPv4 URL
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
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
      continue;
    }

    // 2c. Punycode IDN (xn--)
    if (host.includes('xn--')) {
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
      continue;
    }

    // 2d. URL shortener hiding real destination
    if (SHORTENER_HOSTS.has(host)) {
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
      continue;
    }

    // 2e. Brand impersonation on non-official domain
    if (IMPERSONATED_BRAND_REGEX.test(host) && !isOfficialDomain(host)) {
      phishingCount++;
      findings.push({
        id: `phish-url-${++seqId}`,
        category: 'phishing',
        severity: 'critical',
        ruleId: 'PHISHING_BRAND_IMPERSONATION',
        title: `Possible brand impersonation domain (${host})`,
        description: `Domain "${host}" contains a known banking/payment/courier brand name but does not match the official domain.`,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: rawUrl.slice(0, 200),
      });
      continue;
    }

    // 2f. High-abuse TLD or insecure HTTP on login/verify URLs
    const looksSensitivePath = /(?:login|signin|verify|verifica|sicurezza|sblocca|conto|carta|otp|wallet|aggiorna|banking)/i.test(
      `${host}${parsed.pathname}`,
    );
    if (HIGH_ABUSE_TLDS.has(tld) && (looksSensitivePath || phishingCount > 0)) {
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
    } else if (parsed.protocol === 'http:' && looksSensitivePath) {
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
  }

  return { findings, phishingCount };
}
