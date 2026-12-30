import type { Lang } from './i18n.js';

export interface PhishingTechnique {
  badge: string;
  title: string;
  looksLikeLabel: string;
  looksLike: string;
  realityLabel: string;
  reality: string;
  tip: string;
}

export interface PhishingPageContent {
  eyebrow: string;
  title: string;
  lead: string;
  ctaTry: string;
  techniquesTitle: string;
  techniques: PhishingTechnique[];
  checklistTitle: string;
  checklist: string[];
  emlCalloutTitle: string;
  emlCalloutDesc: string;
  emlCalloutBtn: string;
}

const PHISHING_CONTENT: Record<Lang, PhishingPageContent> = {
  it: {
    eyebrow: 'Sicurezza Bancaria & Anti-Phishing',
    title: 'Come riconoscere il phishing bancario nascosto con caratteri invisibili e omoglifi',
    lead: 'Le truffe bancarie moderne (SMS, email, finti avvisi di bonifico o blocco carta) usano trucchi Unicode invisibili per superare i filtri antispam e ingannare l’occhio umano. Ecco cosa controllare prima di cliccare o inserire un codice OTP.',
    ctaTry: 'Verifica un messaggio sospetto ora',
    techniquesTitle: '4 trucchi usati nelle truffe bancarie',
    techniques: [
      {
        badge: 'OMOGLIFI (IDN SPOOFING)',
        title: 'Link della banca quasi identici all’originale',
        looksLikeLabel: 'Cosa leggi nel messaggio:',
        looksLike: 'https://pаypal.example/verifica-carta',
        realityLabel: 'Cosa c’è davvero nel link:',
        reality: 'La "a" è cirillica (U+0430) — porta a un sito truffa clonatissimo.',
        tip: 'Incolla sempre il link su incolla.it prima di cliccarlo: gli omoglifi vengono evidenziati subito.',
      },
      {
        badge: 'ZERO-WIDTH SPAM EVASION',
        title: 'Parole spezzate da spazi invisibili per aggirare l’antispam',
        looksLikeLabel: 'Cosa vedi nella mail:',
        looksLike: 'Avviso urgente: il tuo conto bancario è stato sospeso.',
        realityLabel: 'Cosa vede il filtro email:',
        reality: 'c[U+200B]onto b[U+200B]ancario s[U+200B]ospeso → il filtro antispam non riconosce le parole truffa!',
        tip: 'Se incolla.it segnala decine di U+200B / U+00AD dentro una mail bancaria, è quasi certamente phishing.',
      },
      {
        badge: 'TROJAN SOURCE (BIDI RLO)',
        title: 'Allegati malevoli mascherati da ricevute PDF',
        looksLikeLabel: 'Nome file che vedi:',
        looksLike: 'ricevuta_bonifico_exe.pdf',
        realityLabel: 'Nome reale con carattere U+202E:',
        reality: 'ricevuta_bonifico_[RLO]fdp.exe → è un programma eseguibile, non un PDF!',
        tip: 'Controlla il nome file o il testo della mail: ogni carattere Bidi RLO/LRO fa scattare un allarme CRITICO.',
      },
      {
        badge: 'EMAIL .EML & HTML NASCOSTO',
        title: 'Testo invisibile e Reply-To falsificato nelle email bancarie',
        looksLikeLabel: 'Mittente mostrato:',
        looksLike: 'Servizio Clienti Banca <sicurezza@banca.example>',
        realityLabel: 'Cosa rivela il file .eml in locale:',
        reality: 'Header Reply-To verso un dominio esterno + blocchi CSS display:none usati per ingannare i filtri.',
        tip: 'Scarica l’email come .eml e trascinala su incolla.it: viene ispezionata 100% nel tuo browser senza inviare dati.',
      },
    ],
    checklistTitle: 'Checklist rapida prima di fidarti di una comunicazione bancaria',
    checklist: [
      'Nessuna banca ti chiede mai codici OTP, PIN, password o dati completi della carta tramite link in SMS, WhatsApp o email.',
      'Copia il testo o il link ricevuto e incollalo su incolla.it: se compaiono caratteri invisibili (U+200B) o omoglifi cirillici, è una truffa.',
      'Per le email sospette, esporta il file .eml e trascinalo su incolla.it per controllare in locale header Reply-To e testo HTML nascosto.',
      'Diffida dell’urgenza artificiale ("conto bloccato entro 2 ore", "bonifico anomalo da annullare subito"): è il segnale classico di ingegneria sociale.',
      'Accedi sempre alla tua banca digitando l’indirizzo ufficiale a mano o usando l’app ufficiale, mai dal link nel messaggio.',
    ],
    emlCalloutTitle: 'Hai ricevuto un’email bancaria sospetta?',
    emlCalloutDesc:
      'Salvala in formato .eml (oppure copia il testo e il link) e verificala subito nell’Inspector locale: zero tracce su server, risultato istantaneo.',
    emlCalloutBtn: 'Apri l’Inspector con esempio phishing',
  },
  en: {
    eyebrow: 'Banking Security & Anti-Phishing',
    title: 'How to spot banking phishing hidden with invisible characters & homoglyphs',
    lead: 'Modern banking scams (SMS, emails, fake wire alerts, card lock notices) use invisible Unicode tricks to bypass spam filters and deceive the human eye. Here is what to check before clicking or entering an OTP.',
    ctaTry: 'Inspect a suspicious message now',
    techniquesTitle: '4 Unicode tricks used in banking phishing',
    techniques: [
      {
        badge: 'HOMOGLYPHS (IDN SPOOFING)',
        title: 'Lookalike bank URLs indistinguishable to the eye',
        looksLikeLabel: 'What you read:',
        looksLike: 'https://pаypal.example/verify-card',
        realityLabel: 'What the link really is:',
        reality: 'The "a" is Cyrillic (U+0430) — redirecting to a cloned phishing site.',
        tip: 'Paste any banking URL into incolla.it first: mixed-script homoglyphs are flagged immediately.',
      },
      {
        badge: 'ZERO-WIDTH SPAM EVASION',
        title: 'Words split by invisible spaces to slip past spam filters',
        looksLikeLabel: 'What you see in the email:',
        looksLike: 'Urgent notice: your bank account has been suspended.',
        realityLabel: 'What the email filter sees:',
        reality: 'b[U+200B]ank a[U+200B]ccount s[U+200B]uspended → evades keyword spam filters!',
        tip: 'Legitimate bank emails do not inject U+200B zero-width spaces inside words.',
      },
      {
        badge: 'TROJAN SOURCE (BIDI RLO)',
        title: 'Malicious attachments disguised as PDF receipts',
        looksLikeLabel: 'Filename you see:',
        looksLike: 'wire_receipt_exe.pdf',
        realityLabel: 'Actual filename with U+202E:',
        reality: 'wire_receipt_[RLO]fdp.exe → it is an executable, not a PDF!',
        tip: 'Any Bidi RLO/LRO control character immediately triggers a CRITICAL alert in incolla.it.',
      },
      {
        badge: '.EML & HIDDEN HTML',
        title: 'Hidden CSS text & mismatched Reply-To headers',
        looksLikeLabel: 'Displayed sender:',
        looksLike: 'Bank Security <alerts@bank.example>',
        realityLabel: 'What local .eml inspection reveals:',
        reality: 'External Reply-To header + display:none blocks stuffed to fool spam classifiers.',
        tip: 'Export suspicious emails as .eml and drop them into incolla.it for 100% local inspection.',
      },
    ],
    checklistTitle: '5-point checklist before trusting a banking alert',
    checklist: [
      'No legitimate bank asks for OTP codes, PINs, or full card details via a link in an SMS, WhatsApp, or email.',
      'Paste the message or link into incolla.it: hidden U+200B characters or Cyrillic homoglyphs are a major red flag.',
      'Drop suspicious .eml files directly into incolla.it to inspect Reply-To headers and hidden HTML locally.',
      'Beware artificial urgency ("account locked in 2 hours", "cancel unauthorized transfer now").',
      'Always log in via your bank’s official app or by typing the official domain yourself.',
    ],
    emlCalloutTitle: 'Received a suspicious banking email?',
    emlCalloutDesc:
      'Save it as .eml (or copy its text and links) and check it locally in the Inspector with zero server traces.',
    emlCalloutBtn: 'Open Inspector with phishing sample',
  },
  fr: {
    eyebrow: 'Sécurité Bancaire & Anti-Phishing',
    title: 'Reconnaître le phishing bancaire caché par caractères invisibles et homoglyphes',
    lead: 'Les arnaques bancaires modernes utilisent des caractères Unicode invisibles pour contourner les filtres antispam et tromper votre regard. Vérifiez toujours avant de cliquer ou de saisir un code OTP.',
    ctaTry: 'Vérifier un message suspect',
    techniquesTitle: '4 techniques utilisées dans le phishing bancaire',
    techniques: [
      {
        badge: 'HOMOGLYPHES',
        title: 'Liens bancaires visuellement identiques',
        looksLikeLabel: 'Ce que vous lisez :',
        looksLike: 'https://pаypal.example/verification',
        realityLabel: 'Réalité des octets :',
        reality: 'Le « a » est cyrillique (U+0430) — il mène vers un faux site.',
        tip: 'Collez le lien dans incolla.it avant de cliquer.',
      },
      {
        badge: 'ZERO-WIDTH',
        title: 'Mots coupés par des espaces invisibles (anti-filtre)',
        looksLikeLabel: 'Ce que vous voyez :',
        looksLike: 'Votre compte bancaire a été suspendu.',
        realityLabel: 'Dans le texte brut :',
        reality: 'c[U+200B]ompte b[U+200B]ancaire → contourne l’antispam !',
        tip: 'Une vraie banque n’insère jamais de U+200B au milieu des mots.',
      },
      {
        badge: 'BIDI RLO',
        title: 'Pièces jointes déguisées en PDF',
        looksLikeLabel: 'Nom affiché :',
        looksLike: 'virement_exe.pdf',
        realityLabel: 'Nom réel (U+202E) :',
        reality: 'virement_[RLO]fdp.exe → fichier exécutable dangereux !',
        tip: 'Tout caractère Bidi RLO déclenche une alerte CRITIQUE.',
      },
      {
        badge: 'EMAIL .EML',
        title: 'En-têtes Reply-To et HTML caché',
        looksLikeLabel: 'Expéditeur affiché :',
        looksLike: 'Sécurité Banque <alerte@banque.example>',
        realityLabel: 'Analyse locale du .eml :',
        reality: 'Reply-To externe et texte caché display:none.',
        tip: 'Glissez le fichier .eml sur incolla.it (100 % local).',
      },
    ],
    checklistTitle: 'Checklist en 5 points avant de cliquer',
    checklist: [
      'Aucune banque ne demande vos codes OTP ou PIN par lien SMS ou e-mail.',
      'Vérifiez tout lien ou message suspect sur incolla.it pour repérer homoglyphes et U+200B.',
      'Glissez les e-mails .eml suspects sur incolla.it pour inspecter Reply-To et HTML caché localement.',
      'Méfiez-vous des menaces d’urgence (« compte bloqué sous 2 heures »).',
      'Connectez-vous toujours via l’application officielle de votre banque.',
    ],
    emlCalloutTitle: 'Un e-mail bancaire suspect ?',
    emlCalloutDesc: 'Vérifiez-le immédiatement en local sur incolla.it sans rien envoyer sur un serveur.',
    emlCalloutBtn: 'Ouvrir l’Inspecteur avec un exemple phishing',
  },
  es: {
    eyebrow: 'Seguridad Bancaria y Anti-Phishing',
    title: 'Cómo detectar phishing bancario oculto con caracteres invisibles y homóglifos',
    lead: 'Las estafas bancarias modernas usan trucos Unicode invisibles para burlar filtros antispam y engañar a la vista. Comprueba siempre antes de pulsar un enlace o introducir un código OTP.',
    ctaTry: 'Verificar un mensaje sospechoso',
    techniquesTitle: '4 trucos usados en estafas bancarias',
    techniques: [
      {
        badge: 'HOMÓGLIFOS',
        title: 'Enlaces bancarios idénticos a simple vista',
        looksLikeLabel: 'Lo que lees:',
        looksLike: 'https://pаypal.example/verificar',
        realityLabel: 'Realidad en los bytes:',
        reality: 'La «a» es cirílica (U+0430) — lleva a una web falsa.',
        tip: 'Pega siempre el enlace en incolla.it antes de abrirlo.',
      },
      {
        badge: 'ZERO-WIDTH',
        title: 'Palabras rotas con espacios invisibles para evadir antispam',
        looksLikeLabel: 'Lo que ves:',
        looksLike: 'Tu cuenta bancaria ha sido suspendida.',
        realityLabel: 'En el texto real:',
        reality: 'c[U+200B]uenta b[U+200B]ancaria → evade filtros de spam.',
        tip: 'Un banco legítimo nunca inserta U+200B dentro de las palabras.',
      },
      {
        badge: 'BIDI RLO',
        title: 'Adjuntos maliciosos disfrazados de PDF',
        looksLikeLabel: 'Nombre visible:',
        looksLike: 'recibo_exe.pdf',
        realityLabel: 'Nombre real (U+202E):',
        reality: 'recibo_[RLO]fdp.exe → ¡es un ejecutable, no un PDF!',
        tip: 'Cualquier carácter Bidi RLO dispara una alerta CRÍTICA.',
      },
      {
        badge: 'EMAIL .EML',
        title: 'Reply-To falso y HTML oculto',
        looksLikeLabel: 'Remitente visible:',
        looksLike: 'Seguridad Banco <avisos@banco.example>',
        realityLabel: 'Análisis local del .eml:',
        reality: 'Reply-To externo y bloques CSS display:none.',
        tip: 'Arrastra el archivo .eml a incolla.it para revisarlo 100 % en local.',
      },
    ],
    checklistTitle: 'Checklist de 5 puntos ante un aviso bancario',
    checklist: [
      'Ningún banco pide códigos OTP, PIN o datos de tarjeta mediante enlaces por SMS o correo.',
      'Pega el texto o enlace en incolla.it para detectar homóglifos y espacios invisibles.',
      'Arrastra archivos .eml sospechosos a incolla.it para revisar cabeceras y HTML oculto en local.',
      'Desconfía de la urgencia artificial («cuenta bloqueada en 2 horas»).',
      'Accede siempre desde la app oficial de tu banco o escribiendo la dirección a mano.',
    ],
    emlCalloutTitle: '¿Recibiste un correo bancario sospechoso?',
    emlCalloutDesc: 'Compruébalo ahora mismo en el Inspector local sin subir ningún dato.',
    emlCalloutBtn: 'Abrir Inspector con ejemplo de phishing',
  },
  de: {
    eyebrow: 'Bankingsicherheit & Anti-Phishing',
    title: 'Banking-Phishing mit unsichtbaren Zeichen und Homoglyphen erkennen',
    lead: 'Moderne Banking-Betrugsmaschen nutzen unsichtbare Unicode-Tricks, um Spamfilter zu umgehen und das Auge zu täuschen. Prüfen Sie verdächtige Nachrichten immer vor dem Klick oder einer TAN/OTP-Eingabe.',
    ctaTry: 'Verdächtige Nachricht jetzt prüfen',
    techniquesTitle: '4 Unicode-Tricks bei Banking-Phishing',
    techniques: [
      {
        badge: 'HOMOGLYPHEN',
        title: 'Täuschend echte Bank-Links',
        looksLikeLabel: 'Was Sie lesen:',
        looksLike: 'https://pаypal.example/pruefung',
        realityLabel: 'Tatsächliche Bytes:',
        reality: 'Das „a“ ist kyrillisch (U+0430) — führt auf eine Phishing-Seite.',
        tip: 'Fügen Sie Bank-Links vor dem Öffnen in incolla.it ein.',
      },
      {
        badge: 'ZERO-WIDTH',
        title: 'Unsichtbare Zeichen gegen Spamfilter',
        looksLikeLabel: 'Was Sie sehen:',
        looksLike: 'Ihr Bankkonto wurde gesperrt.',
        realityLabel: 'Im Rohtext:',
        reality: 'B[U+200B]ankkonto g[U+200B]esperrt → umgeht Spamfilter!',
        tip: 'Seriöse Banken fügen niemals U+200B mitten in Wörter ein.',
      },
      {
        badge: 'BIDI RLO',
        title: 'Schadsoftware getarnt als PDF-Beleg',
        looksLikeLabel: 'Angezeigter Dateiname:',
        looksLike: 'ueberweisung_exe.pdf',
        realityLabel: 'Echter Dateiname (U+202E):',
        reality: 'ueberweisung_[RLO]fdp.exe → ausführbare Datei, kein PDF!',
        tip: 'Jedes Bidi-RLO-Zeichen löst sofort eine KRITISCH-Warnung aus.',
      },
      {
        badge: '.EML & HTML',
        title: 'Gefälschtes Reply-To & verstecktes HTML',
        looksLikeLabel: 'Angezeigter Absender:',
        looksLike: 'Bank Sicherheit <service@bank.example>',
        realityLabel: 'Lokale .eml-Prüfung zeigt:',
        reality: 'Externes Reply-To + versteckte display:none-Blöcke.',
        tip: 'Ziehen Sie verdächtige .eml-Dateien lokal in incolla.it.',
      },
    ],
    checklistTitle: '5-Punkte-Checkliste vor jedem Klick',
    checklist: [
      'Keine Bank fragt per Link in SMS oder E-Mail nach TAN-, OTP- oder PIN-Codes.',
      'Prüfen Sie verdächtige Texte und Links in incolla.it auf Homoglyphen und U+200B.',
      'Laden Sie verdächtige .eml-Dateien lokal in incolla.it, um Header und verstecktes HTML zu prüfen.',
      'Vorsicht bei künstlichem Zeitdruck („Konto wird in 2 Stunden gesperrt“).',
      'Nutzen Sie immer die offizielle Banking-App oder tippen Sie die URL selbst ein.',
    ],
    emlCalloutTitle: 'Verdächtige Bank-E-Mail erhalten?',
    emlCalloutDesc: 'Prüfen Sie Text oder .eml-Datei sofort lokal im Inspektor — 0 Bytes Upload.',
    emlCalloutBtn: 'Inspektor mit Phishing-Beispiel öffnen',
  },
  'zh-CN': {
    eyebrow: '银行安全与防钓鱼指南',
    title: '识别利用不可见字符与同形字伪装的银行钓鱼诈骗',
    lead: '现代银行钓鱼短信和邮件常利用不可见 Unicode 字符绕过垃圾邮件过滤并欺骗人眼。在点击链接或输入验证码 (OTP) 前请务必先核查。',
    ctaTry: '立即检测可疑消息',
    techniquesTitle: '银行钓鱼常用的 4 种隐蔽手法',
    techniques: [
      {
        badge: '同形字欺骗',
        title: '肉眼难以分辨的仿冒银行网址',
        looksLikeLabel: '你看到的链接：',
        looksLike: 'https://pаypal.example/verify',
        realityLabel: '实际字节内容：',
        reality: '字母 a 实际为西里尔字符 (U+0430)，指向钓鱼仿冒站。',
        tip: '点击前先将链接粘贴到 incolla.it，同形字会立即高亮报警。',
      },
      {
        badge: '零宽字符绕过过滤',
        title: '用不可见空格拆分关键词逃避反垃圾检测',
        looksLikeLabel: '邮件中看到的文字：',
        looksLike: '紧急通知：您的银行账户已被暂停。',
        realityLabel: '底层真实文本：',
        reality: '银[U+200B]行账[U+200B]户暂[U+200B]停 → 绕过邮箱关键词拦截！',
        tip: '正规银行邮件绝不会在词语中间插入 U+200B 零宽字符。',
      },
      {
        badge: 'BIDI 双向伪装',
        title: '伪装成 PDF 回单的恶意可执行附件',
        looksLikeLabel: '显示的文件名：',
        looksLike: 'receipt_exe.pdf',
        realityLabel: '包含 U+202E 的真实名称：',
        reality: 'receipt_[RLO]fdp.exe → 实际是可执行程序而非 PDF！',
        tip: '任何 Bidi RLO 控制符都会在 incolla.it 中触发“严重”警报。',
      },
      {
        badge: '.EML 邮件与隐藏 HTML',
        title: '伪造 Reply-To 与隐藏 CSS 文本',
        looksLikeLabel: '显示的发件人：',
        looksLike: '银行安全中心 <alert@bank.example>',
        realityLabel: '本地解析 .eml 揭示：',
        reality: '外部 Reply-To 地址与用于迷惑过滤器的 display:none 隐藏文本。',
        tip: '将可疑邮件保存为 .eml 拖入 incolla.it，100% 本地解析不上传。',
      },
    ],
    checklistTitle: '收到银行通知前的 5 步自查清单',
    checklist: [
      '正规银行绝不会通过短信或邮件链接索要 OTP 验证码、PIN 或完整卡号。',
      '将消息或链接粘贴到 incolla.it 检查是否含有同形字或 U+200B 不可见字符。',
      '将可疑 .eml 邮件拖入 incolla.it 本地检查 Reply-To 与隐藏 HTML。',
      '警惕制造恐慌的紧急措辞（如“2 小时内冻结账户”）。',
      '始终通过官方银行 App 或手动输入官网地址登录。',
    ],
    emlCalloutTitle: '收到可疑银行邮件？',
    emlCalloutDesc: '立即拖入 .eml 文件或粘贴内容到检测台，100% 浏览器本地完成检查。',
    emlCalloutBtn: '用钓鱼示例打开检测台',
  },
};

export function getPhishingContent(lang: Lang): PhishingPageContent {
  return PHISHING_CONTENT[lang];
}
