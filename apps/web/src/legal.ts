import type { Lang } from './i18n.js';

export type LegalDocId = 'privacy' | 'cookie' | 'legal';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  title: string;
  updated: string;
  sections: LegalSection[];
}

export const COMPANY_INFO = {
  name: 'Caput Mundi Italia s.r.l.',
  vat: 'IT05080860967',
  sdi: '6EWHWLT',
  legalAddress: 'Via Luigi Ornato 134, 20162 Milano (MI), Italia',
  operationalAddress: 'Via Santini 1, 20015 Parabiago (MI), Italia',
  privacyEmail: 'privacy@caputmundi.eu',
  brandName: 'WebMarkeThink.it',
  brandUrl: 'https://www.webmarkethink.it',
} as const;

const LEGAL_DOCS: Record<Lang, Record<LegalDocId, LegalDocument>> = {
  it: {
    privacy: {
      title: 'Informativa sulla Privacy (Art. 13 GDPR 2016/679)',
      updated: 'Aggiornata al 2026',
      sections: [
        {
          heading: '1. Titolare del trattamento',
          paragraphs: [
            `${COMPANY_INFO.name} — Sede Legale: ${COMPANY_INFO.legalAddress} — Sede Operativa: ${COMPANY_INFO.operationalAddress} — P.IVA / C.F.: ${COMPANY_INFO.vat} — Codice Univoco: ${COMPANY_INFO.sdi}.`,
            `Contatto privacy: ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: '2. Trattamento dei testi e dei file analizzati (Zero-Retention)',
          paragraphs: [
            'Sul portale web incolla.it l’analisi dei testi incollati e dei file caricati (.eml, .docx, .odt, .pdf, .doc, .html, .txt, ecc.) avviene al 100% localmente nel browser dell’utente. Nessun testo o file viene mai trasmesso, caricato o memorizzato sui nostri server.',
            'Per chi utilizza volontariamente gli endpoint REST API (/api/v1/*) o il server MCP remoto (/mcp), l’elaborazione avviene in memoria in modalità completamente stateless su Cloudflare Workers: il contenuto inviato viene analizzato e scartato immediatamente al termine della risposta, senza salvataggio su database né inclusione nei log applicativi.',
          ],
        },
        {
          heading: '3. Dati tecnici di navigazione e preferenze locali',
          paragraphs: [
            'Il sito non utilizza cookie né sistemi di tracciamento o profilazione. Le preferenze di lingua e accessibilità sono salvate esclusivamente nel localStorage del browser dell’utente e restano sotto il suo pieno controllo.',
            'I font tipografici sono serviti in locale dal dominio stesso senza collegamenti a Google Fonts o CDN terzi.',
          ],
        },
        {
          heading: '4. Diritti dell’interessato',
          paragraphs: [
            `Ai sensi degli artt. 15–22 del Regolamento UE 2016/679 (GDPR), puoi esercitare in qualsiasi momento i diritti di accesso, rettifica, cancellazione, limitazione, opposizione e reclamo al Garante scrivendo a ${COMPANY_INFO.privacyEmail}.`,
          ],
        },
      ],
    },
    cookie: {
      title: 'Cookie Policy — Portale Zero Cookie',
      updated: 'Aggiornata al 2026',
      sections: [
        {
          heading: '1. Nessun cookie installato',
          paragraphs: [
            'incolla.it è progettato secondo il principio Privacy-by-Design e non installa alcun cookie tecnico, analitico o di profilazione, né cookie di terze parti.',
            'Non essendo presenti cookie né traccianti di terze parti, non è necessario alcun banner di consenso preventivo.',
          ],
        },
        {
          heading: '2. Archiviazione locale tecnica (localStorage)',
          paragraphs: [
            'Solo quando l’utente seleziona una lingua o attiva opzioni nel pannello di accessibilità WCAG 2.2 AA (es. dimensione testo, contrasto elevato), tali preferenze vengono memorizzate localmente nel browser (chiavi incolla_lang e incolla_a11y_v1) e non vengono mai trasmesse a terzi.',
          ],
        },
        {
          heading: '3. Risorse 100% locali',
          paragraphs: [
            'Tutti i font (.woff2), gli script, i parser file (incluso il worker PDF.js) e gli stili sono ospitati localmente sul dominio, protetti da Content Security Policy (CSP) restrittiva.',
          ],
        },
      ],
    },
    legal: {
      title: 'Note Legali e Dati Aziendali',
      updated: 'Aggiornata al 2026',
      sections: [
        {
          heading: 'Dati societari',
          paragraphs: [
            `Ragione sociale: ${COMPANY_INFO.name}`,
            `Partita IVA / Codice Fiscale: ${COMPANY_INFO.vat}`,
            `Codice Univoco (SDI): ${COMPANY_INFO.sdi}`,
            `Sede Legale: ${COMPANY_INFO.legalAddress}`,
            `Sede Operativa: ${COMPANY_INFO.operationalAddress}`,
            `Email Privacy & Informazioni: ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: 'Natura del servizio e limitazione di responsabilità',
          paragraphs: [
            'incolla.it è uno strumento diagnostico deterministico pensato per aiutare utenti, sviluppatori e sistemi di intelligenza artificiale a individuare caratteri invisibili, anomalie Unicode e pattern noti di prompt injection.',
            'Il servizio viene fornito "così com’è" a scopo informativo e di supporto alla sicurezza: l’assenza di segnalazioni non garantisce l’assoluta innocuità di un documento o di un messaggio.',
          ],
        },
      ],
    },
  },
  en: {
    privacy: {
      title: 'Privacy Policy (Art. 13 GDPR 2016/679)',
      updated: 'Updated 2026',
      sections: [
        {
          heading: '1. Data Controller',
          paragraphs: [
            `${COMPANY_INFO.name} — Registered Office: ${COMPANY_INFO.legalAddress} — Operational Office: ${COMPANY_INFO.operationalAddress} — VAT / Tax ID: ${COMPANY_INFO.vat} — SDI Code: ${COMPANY_INFO.sdi}.`,
            `Privacy contact: ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: '2. Zero-Retention Processing of Text & Files',
          paragraphs: [
            'On the incolla.it web portal, all pasted text and uploaded files (.eml, .docx, .odt, .pdf, .doc, .html, .txt, etc.) are analyzed 100% locally inside your browser. No text or file is ever transmitted, uploaded, or stored on our servers.',
            'When calling the optional REST API (/api/v1/*) or remote MCP server (/mcp), processing is strictly stateless in memory on Cloudflare Workers: submitted text is inspected and discarded immediately upon response, never saved to a database or written to logs.',
          ],
        },
        {
          heading: '3. Local Preferences & Zero Third-Party Calls',
          paragraphs: [
            'This site uses zero cookies and zero analytics/tracking scripts. Language and accessibility preferences are stored solely in your browser localStorage. All web fonts are self-hosted locally with no external CDNs.',
          ],
        },
        {
          heading: '4. Data Subject Rights',
          paragraphs: [
            `Under Articles 15–22 of EU Regulation 2016/679 (GDPR), you may exercise your rights of access, rectification, erasure, restriction, and objection at any time by writing to ${COMPANY_INFO.privacyEmail}.`,
          ],
        },
      ],
    },
    cookie: {
      title: 'Cookie Policy — Zero-Cookie Portal',
      updated: 'Updated 2026',
      sections: [
        {
          heading: '1. No Cookies Set',
          paragraphs: [
            'incolla.it is built with Privacy-by-Design and does not set any technical, analytics, advertising, or third-party cookies.',
          ],
        },
        {
          heading: '2. Browser localStorage',
          paragraphs: [
            'Only your chosen interface language (incolla_lang) and WCAG 2.2 AA accessibility preferences (incolla_a11y_v1) are saved locally in your browser storage.',
          ],
        },
      ],
    },
    legal: {
      title: 'Legal Notice & Company Details',
      updated: 'Updated 2026',
      sections: [
        {
          heading: 'Company Details',
          paragraphs: [
            `Company: ${COMPANY_INFO.name}`,
            `VAT / Tax ID: ${COMPANY_INFO.vat} · SDI: ${COMPANY_INFO.sdi}`,
            `Registered Office: ${COMPANY_INFO.legalAddress}`,
            `Operational Office: ${COMPANY_INFO.operationalAddress}`,
            `Email: ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: 'Disclaimer',
          paragraphs: [
            'incolla.it is a deterministic diagnostic tool designed to uncover hidden Unicode characters, Bidi overrides, homoglyphs, and known prompt injection patterns. It is provided "as is" as a security aid and does not replace comprehensive security review.',
          ],
        },
      ],
    },
  },
  fr: {
    privacy: {
      title: 'Politique de Confidentialité (Art. 13 RGPD 2016/679)',
      updated: 'Mis à jour en 2026',
      sections: [
        {
          heading: '1. Responsable du traitement',
          paragraphs: [
            `${COMPANY_INFO.name} — Siège social : ${COMPANY_INFO.legalAddress} — Bureau opérationnel : ${COMPANY_INFO.operationalAddress} — TVA : ${COMPANY_INFO.vat} — Code SDI : ${COMPANY_INFO.sdi}.`,
            `Contact confidentialité : ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: '2. Analyse 100 % locale et Zéro Rétention',
          paragraphs: [
            'Sur le portail web incolla.it, l’analyse des textes collés et des fichiers chargés (.eml, .docx, .odt, .pdf, .doc, .html, .txt) s’effectue intégralement dans votre navigateur. Aucun fichier ni texte n’est jamais envoyé ni conservé sur nos serveurs.',
            'Pour les appels volontaires à l’API REST (/api/v1/*) ou au serveur MCP (/mcp), le traitement est sans état (stateless) en mémoire sur Cloudflare Workers : le contenu est immédiatement détruit après la réponse et n’est jamais journalisé.',
          ],
        },
        {
          heading: '3. Vos droits (RGPD)',
          paragraphs: [
            `Conformément aux articles 15 à 22 du RGPD, vous pouvez exercer vos droits en écrivant à ${COMPANY_INFO.privacyEmail}.`,
          ],
        },
      ],
    },
    cookie: {
      title: 'Politique de Cookies — Zéro Cookie',
      updated: 'Mis à jour en 2026',
      sections: [
        {
          heading: '1. Aucun cookie déposé',
          paragraphs: [
            'incolla.it ne dépose aucun cookie technique, analytique, publicitaire ou tiers. Toutes les polices (.woff2) et bibliothèques sont hébergées localement.',
          ],
        },
        {
          heading: '2. Préférences locales (localStorage)',
          paragraphs: [
            'Seules vos préférences de langue (incolla_lang) et d’accessibilité WCAG 2.2 AA (incolla_a11y_v1) sont conservées localement dans votre navigateur.',
          ],
        },
      ],
    },
    legal: {
      title: 'Mentions Légales',
      updated: 'Mis à jour en 2026',
      sections: [
        {
          heading: 'Éditeur du site',
          paragraphs: [
            `Société : ${COMPANY_INFO.name}`,
            `TVA intracommunautaire : ${COMPANY_INFO.vat} · SDI : ${COMPANY_INFO.sdi}`,
            `Siège social : ${COMPANY_INFO.legalAddress}`,
            `Bureau opérationnel : ${COMPANY_INFO.operationalAddress}`,
            `Email : ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: 'Responsabilité',
          paragraphs: [
            'incolla.it est un outil de diagnostic déterministe fourni « en l’état » pour aider à détecter les caractères invisibles et les injections de prompts connues.',
          ],
        },
      ],
    },
  },
  es: {
    privacy: {
      title: 'Política de Privacidad (Art. 13 RGPD 2016/679)',
      updated: 'Actualizado en 2026',
      sections: [
        {
          heading: '1. Responsable del tratamiento',
          paragraphs: [
            `${COMPANY_INFO.name} — Sede Legal: ${COMPANY_INFO.legalAddress} — Sede Operativa: ${COMPANY_INFO.operationalAddress} — NIF/IVA: ${COMPANY_INFO.vat} — Código SDI: ${COMPANY_INFO.sdi}.`,
            `Contacto de privacidad: ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: '2. Análisis 100 % local y Cero Retención',
          paragraphs: [
            'En el portal web incolla.it, el análisis de textos pegados y archivos cargados (.eml, .docx, .odt, .pdf, .doc, .html, .txt) se realiza íntegramente en su navegador. Ningún archivo ni texto se sube ni se almacena en nuestros servidores.',
            'En la API REST (/api/v1/*) y el servidor MCP (/mcp), el procesamiento es sin estado (stateless) en memoria sobre Cloudflare Workers y el contenido se descarta de inmediato sin quedar registrado en logs.',
          ],
        },
        {
          heading: '3. Derechos del interesado',
          paragraphs: [
            `De acuerdo con los artículos 15–22 del RGPD, puede ejercer sus derechos escribiendo a ${COMPANY_INFO.privacyEmail}.`,
          ],
        },
      ],
    },
    cookie: {
      title: 'Política de Cookies — Cero Cookies',
      updated: 'Actualizado en 2026',
      sections: [
        {
          heading: '1. Sin cookies',
          paragraphs: [
            'incolla.it no instala cookies técnicas, analíticas ni de terceros. Todas las fuentes (.woff2) y scripts se sirven localmente.',
          ],
        },
        {
          heading: '2. Almacenamiento local (localStorage)',
          paragraphs: [
            'Solo se guardan localmente en su navegador el idioma elegido (incolla_lang) y los ajustes de accesibilidad WCAG 2.2 AA (incolla_a11y_v1).',
          ],
        },
      ],
    },
    legal: {
      title: 'Aviso Legal y Datos de la Empresa',
      updated: 'Actualizado en 2026',
      sections: [
        {
          heading: 'Datos corporativos',
          paragraphs: [
            `Razón social: ${COMPANY_INFO.name}`,
            `IVA / NIF: ${COMPANY_INFO.vat} · SDI: ${COMPANY_INFO.sdi}`,
            `Sede Legal: ${COMPANY_INFO.legalAddress}`,
            `Sede Operativa: ${COMPANY_INFO.operationalAddress}`,
            `Email: ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: 'Exención de responsabilidad',
          paragraphs: [
            'incolla.it es una herramienta de diagnóstico determinista suministrada "tal cual" como apoyo para identificar caracteres invisibles y patrones de inyección de prompts.',
          ],
        },
      ],
    },
  },
  de: {
    privacy: {
      title: 'Datenschutzerklärung (Art. 13 DSGVO 2016/679)',
      updated: 'Stand 2026',
      sections: [
        {
          heading: '1. Verantwortlicher',
          paragraphs: [
            `${COMPANY_INFO.name} — Rechtssitz: ${COMPANY_INFO.legalAddress} — Betriebssitz: ${COMPANY_INFO.operationalAddress} — USt-IdNr.: ${COMPANY_INFO.vat} — SDI-Code: ${COMPANY_INFO.sdi}.`,
            `Datenschutzkontakt: ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: '2. 100 % lokale Analyse & Zero-Retention',
          paragraphs: [
            'Auf dem Webportal incolla.it erfolgt die Prüfung eingefügter Texte und geladener Dateien (.eml, .docx, .odt, .pdf, .doc, .html, .txt) vollständig lokal in Ihrem Browser. Es werden keinerlei Dateien oder Texte an unsere Server übertragen oder gespeichert.',
            'Bei Nutzung der optionalen REST-API (/api/v1/*) oder des MCP-Servers (/mcp) erfolgt die Verarbeitung zustandslos im Arbeitsspeicher auf Cloudflare Workers; Inhalte werden sofort verworfen und niemals protokolliert.',
          ],
        },
        {
          heading: '3. Betroffenenrechte',
          paragraphs: [
            `Gemäß Art. 15–22 DSGVO können Sie Ihre Rechte jederzeit per E-Mail an ${COMPANY_INFO.privacyEmail} geltend machen.`,
          ],
        },
      ],
    },
    cookie: {
      title: 'Cookie-Richtlinie — Zero-Cookie-Portal',
      updated: 'Stand 2026',
      sections: [
        {
          heading: '1. Keine Cookies',
          paragraphs: [
            'incolla.it setzt keinerlei technische, analytische oder Drittanbieter-Cookies. Alle Schriftarten (.woff2) und Skripte werden lokal ausgeliefert.',
          ],
        },
        {
          heading: '2. Lokaler Speicher (localStorage)',
          paragraphs: [
            'Lediglich Ihre Sprachauswahl (incolla_lang) und Barrierefreiheits-Einstellungen nach WCAG 2.2 AA (incolla_a11y_v1) werden lokal im Browser gespeichert.',
          ],
        },
      ],
    },
    legal: {
      title: 'Impressum & Unternehmensangaben',
      updated: 'Stand 2026',
      sections: [
        {
          heading: 'Unternehmensdaten',
          paragraphs: [
            `Firma: ${COMPANY_INFO.name}`,
            `USt-IdNr.: ${COMPANY_INFO.vat} · SDI: ${COMPANY_INFO.sdi}`,
            `Rechtssitz: ${COMPANY_INFO.legalAddress}`,
            `Betriebssitz: ${COMPANY_INFO.operationalAddress}`,
            `E-Mail: ${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: 'Haftungsausschluss',
          paragraphs: [
            'incolla.it ist ein deterministisches Diagnosewerkzeug zur Erkennung unsichtbarer Zeichen und bekannter Prompt-Injection-Muster und wird ohne Gewähr als Sicherheitsunterstützung bereitgestellt.',
          ],
        },
      ],
    },
  },
  'zh-CN': {
    privacy: {
      title: '隐私政策（欧盟 GDPR 第 13 条）',
      updated: '2026 年更新',
      sections: [
        {
          heading: '1. 数据控制者',
          paragraphs: [
            `${COMPANY_INFO.name} — 注册地址：${COMPANY_INFO.legalAddress} — 运营地址：${COMPANY_INFO.operationalAddress} — 税号 (VAT)：${COMPANY_INFO.vat} — 电子发票代码 (SDI)：${COMPANY_INFO.sdi}。`,
            `隐私联系邮箱：${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: '2. 100% 本地处理与零留存',
          paragraphs: [
            '在 incolla.it 网页端，所有粘贴的文本和拖入的文件（.eml、.docx、.odt、.pdf、.doc、.html、.txt 等）均 100% 在您的浏览器本地解析，绝不会上传、传输或存储在任何服务器上。',
            '如您主动调用 REST API（/api/v1/*）或远程 MCP 服务（/mcp），分析过程在 Cloudflare Workers 内存中无状态运行，响应结束后立即丢弃内容，不写入数据库或日志。',
          ],
        },
        {
          heading: '3. 数据主体权利',
          paragraphs: [
            `依据欧盟 GDPR 第 15–22 条，您可随时通过 ${COMPANY_INFO.privacyEmail} 联系我们行使访问、更正、删除等权利。`,
          ],
        },
      ],
    },
    cookie: {
      title: 'Cookie 政策 — 零 Cookie 站点',
      updated: '2026 年更新',
      sections: [
        {
          heading: '1. 不使用任何 Cookie',
          paragraphs: [
            'incolla.it 遵循隐私优先设计，不设置任何技术型、统计型、广告型或第三方 Cookie。所有字体（.woff2）与脚本均由本地服务器提供。',
          ],
        },
        {
          heading: '2. 浏览器本地存储（localStorage）',
          paragraphs: [
            '仅在您切换语言（incolla_lang）或启用 WCAG 2.2 AA 无障碍选项（incolla_a11y_v1）时，相关偏好才会保存在您的浏览器本地。',
          ],
        },
      ],
    },
    legal: {
      title: '法律声明与公司信息',
      updated: '2026 年更新',
      sections: [
        {
          heading: '公司信息',
          paragraphs: [
            `公司名称：${COMPANY_INFO.name}`,
            `税号 (VAT)：${COMPANY_INFO.vat} · SDI：${COMPANY_INFO.sdi}`,
            `注册地址：${COMPANY_INFO.legalAddress}`,
            `运营地址：${COMPANY_INFO.operationalAddress}`,
            `联系邮箱：${COMPANY_INFO.privacyEmail}`,
          ],
        },
        {
          heading: '免责声明',
          paragraphs: [
            'incolla.it 是一款确定性安全检测工具，按“现状”提供，用于辅助识别不可见字符、Unicode 混淆与已知提示词注入模式。',
          ],
        },
      ],
    },
  },
};

export function getLegalDoc(lang: Lang, id: LegalDocId): LegalDocument {
  return LEGAL_DOCS[lang][id];
}
