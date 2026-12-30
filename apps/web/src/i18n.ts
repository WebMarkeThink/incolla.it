export type Lang = 'it' | 'en' | 'es' | 'zh-CN';

export const SUPPORTED_LANGS: readonly Lang[] = ['it', 'en', 'es', 'zh-CN'];

export interface Dictionary {
  metaTitle: string;
  metaDescription: string;
  langAnnounce: string;
  skipToContent: string;
  navInspector: string;
  navApiMcp: string;
  navThreats: string;
  a11yButton: string;
  privacyBadge: string;
  heroTitle: string;
  heroLead: string;
  samplesLabel: string;
  sampleUnicode: string;
  sampleBidi: string;
  sampleInjection: string;
  sampleHomoglyph: string;
  sampleClean: string;
  btnPaste: string;
  btnClear: string;
  inputLabel: string;
  inputPlaceholder: string;
  optNbsp: string;
  optHomoglyphs: string;
  btnSanitizeCopy: string;
  btnCopied: string;
  riskClean: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  riskCritical: string;
  verdictEmpty: string;
  verdictClean: string;
  verdictIssues: string;
  statHidden: string;
  statBidi: string;
  statHomoglyph: string;
  statInjection: string;
  statDecoded: string;
  decodedTitle: string;
  decodedSub: string;
  tabXray: string;
  tabFindings: string;
  tabSanitized: string;
  xrayEmpty: string;
  findingsEmpty: string;
  sanitizedNoChanges: string;
  sanitizedChanged: string;
  btnApplySanitized: string;
  apiEyebrow: string;
  apiTitle: string;
  apiLead: string;
  btnCopySnippet: string;
  threatsEyebrow: string;
  threatsTitle: string;
  t1Title: string;
  t1Desc: string;
  t2Title: string;
  t2Desc: string;
  t3Title: string;
  t3Desc: string;
  t4Title: string;
  t4Desc: string;
  t5Title: string;
  t5Desc: string;
  t6Title: string;
  t6Desc: string;
  footerPrivacy: string;
  footerCreditPrefix: string;
  a11yTitle: string;
  a11yClose: string;
  a11yFontSize: string;
  a11yContrast: string;
  a11yMotion: string;
  a11ySpacing: string;
  a11ySimpleFont: string;
  a11yLinks: string;
  a11yGuide: string;
  a11ySpeech: string;
  a11ySpeak: string;
  a11yStop: string;
  a11yReset: string;
  ttsUnsupported: string;
  ttsSpeaking: string;
  ttsStopped: string;
  charsWord: string;
  linesWord: string;
  sevInfo: string;
  ariaMainNav: string;
  ariaLangGroup: string;
  ariaWorkbench: string;
  ariaResultsTabs: string;
  ariaDocsTabs: string;
}

const DICTIONARIES: Record<Lang, Dictionary> = {
  it: {
    metaTitle: 'incolla.it — Verifica testo nascosto, Unicode smuggling e prompt injection',
    metaDescription:
      'Ispeziona in locale qualsiasi testo incollato per scoprire caratteri invisibili, Unicode Tags, Trojan Source Bidi, omoglifi e comandi nascosti per agenti AI. Disponibile anche via REST API e MCP.',
    langAnnounce: 'Lingua impostata su Italiano',
    skipToContent: 'Vai al contenuto principale',
    navInspector: 'Inspector',
    navApiMcp: 'API & MCP',
    navThreats: 'Cosa rileva',
    a11yButton: 'Accessibilità',
    privacyBadge: 'Analisi 100% locale nel browser · Zero cookie · Zero retention',
    heroTitle: 'Scopri cosa si nasconde nel testo prima di incollarlo.',
    heroLead:
      'Verifica istantaneamente caratteri invisibili, Unicode Tag smuggling, override Bidi (Trojan Source), omoglifi e comandi nascosti per agenti AI. Usa il portale web o integra il motore via REST API e MCP.',
    samplesLabel: 'Esempi rapidi:',
    sampleUnicode: 'Unicode Smuggling',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: 'Prompt Injection',
    sampleHomoglyph: 'Omoglifi',
    sampleClean: 'Testo pulito',
    btnPaste: 'Incolla appunti',
    btnClear: 'Pulisci',
    inputLabel: 'Testo da ispezionare',
    inputPlaceholder: 'Incolla qui un testo, un prompt, un\'email, un blocco di codice o un messaggio ricevuto...',
    optNbsp: 'Segnala spazi non standard (NBSP)',
    optHomoglyphs: 'Normalizza omoglifi',
    btnSanitizeCopy: 'Sanifica e copia',
    btnCopied: 'Copiato!',
    riskClean: 'PULITO',
    riskLow: 'BASSO',
    riskMedium: 'MEDIO',
    riskHigh: 'ALTO',
    riskCritical: 'CRITICO',
    verdictEmpty: 'Incolla un testo per iniziare la verifica istantanea.',
    verdictClean: 'Nessun carattere nascosto o pattern sospetto rilevato.',
    verdictIssues: 'Rilevati {n} elementi sospetti da verificare prima dell\'uso.',
    statHidden: 'nascosti',
    statBidi: 'bidi',
    statHomoglyph: 'omoglifi',
    statInjection: 'injection',
    statDecoded: 'decodificati',
    decodedTitle: 'Payload nascosto decodificato',
    decodedSub: 'Contenuto invisibile estratto da Unicode Tags, Variation Selectors o Base64',
    tabXray: 'Vista X-Ray',
    tabFindings: 'Dettaglio rilievi',
    tabSanitized: 'Testo sanificato',
    xrayEmpty: 'La vista X-Ray mostrerà qui ogni carattere invisibile e il relativo codepoint.',
    findingsEmpty: 'Nessun rilievo trovato. Il testo risulta pulito.',
    sanitizedNoChanges: 'Nessuna modifica necessaria: il testo è già pulito.',
    sanitizedChanged: 'Rimossi {r} caratteri invisibili/controllo · Sostituiti {p} caratteri.',
    btnApplySanitized: 'Sostituisci nell\'editor',
    apiEyebrow: 'Per sviluppatori e agenti AI',
    apiTitle: 'Integra incolla.it via REST API e MCP Server',
    apiLead:
      'Lo stesso motore deterministico è esposto su Cloudflare Edge in modalità stateless e zero-retention. Collega il server MCP remoto al tuo agente AI oppure chiama gli endpoint REST dalla tua app.',
    btnCopySnippet: 'Copia snippet',
    threatsEyebrow: 'Motore deterministico @incolla/core',
    threatsTitle: 'Sei vettori di attacco ispezionati al singolo codepoint',
    t1Title: 'Unicode Tag Smuggling',
    t1Desc:
      'Decodifica caratteri Unicode Tag invisibili usati per nascondere istruzioni ASCII dentro testi apparentemente innocui.',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc:
      'Individua controlli bidirezionali (RLO, LRO, LRI, RLI, PDF) che invertono l\'ordine visivo di codice e comandi.',
    t3Title: 'Zero-Width & Variation Selectors',
    t3Desc:
      'Rileva spazi a larghezza zero, watermark invisibili e sequenze anomale di Variation Selectors usate per steganografia.',
    t4Title: 'Prompt Injection & Delimitatori',
    t4Desc:
      'Segnala override di istruzioni, role hijacking, falsi token di sistema, comandi tool e link Markdown di esfiltrazione.',
    t5Title: 'Omoglifi & Confusables',
    t5Desc:
      'Scopre caratteri Cirillici o Greci mescolati al Latino per falsificare domini, email, identificativi o aggirare filtri.',
    t6Title: 'Sequenze ANSI & Controlli',
    t6Desc:
      'Intercetta escape ANSI da terminale, byte NUL e backspace capaci di occultare output o alterare i log di agenti CLI.',
    footerPrivacy: 'Zero cookie, nessun tracciamento, nessun testo salvato.',
    footerCreditPrefix: 'Realizzato da',
    a11yTitle: 'Impostazioni di Accessibilità',
    a11yClose: 'Chiudi',
    a11yFontSize: 'Dimensione del testo',
    a11yContrast: 'Più contrasto',
    a11yMotion: 'Ferma le animazioni',
    a11ySpacing: 'Più spazio nel testo (WCAG 1.4.12)',
    a11ySimpleFont: 'Carattere semplice',
    a11yLinks: 'Sottolinea i collegamenti',
    a11yGuide: 'Guida di lettura',
    a11ySpeech: 'Lettura vocale locale (Web Speech API)',
    a11ySpeak: 'Leggi pagina',
    a11yStop: 'Ferma',
    a11yReset: 'Ripristina impostazioni predefinite',
    ttsUnsupported: 'Lettura vocale non supportata da questo browser.',
    ttsSpeaking: 'Lettura in corso...',
    ttsStopped: 'Lettura fermata.',
    charsWord: 'caratteri',
    linesWord: 'righe',
    sevInfo: 'INFO',
    ariaMainNav: 'Navigazione principale',
    ariaLangGroup: 'Selezione lingua',
    ariaWorkbench: 'Workbench di ispezione',
    ariaResultsTabs: 'Viste risultati',
    ariaDocsTabs: 'Esempi di integrazione',
  },
  en: {
    metaTitle: 'incolla.it — Inspect hidden text, Unicode smuggling & AI prompt injection',
    metaDescription:
      'Inspect pasted text locally in your browser to uncover invisible characters, Unicode Tags, Bidi Trojan Source overrides, homoglyphs, and hidden AI agent commands. Also available via REST API and MCP.',
    langAnnounce: 'Language switched to English',
    skipToContent: 'Skip to main content',
    navInspector: 'Inspector',
    navApiMcp: 'API & MCP',
    navThreats: 'What it detects',
    a11yButton: 'Accessibility',
    privacyBadge: '100% local in-browser analysis · Zero cookies · Zero retention',
    heroTitle: 'See what is hiding inside text before you paste it.',
    heroLead:
      'Instantly inspect invisible characters, Unicode Tag smuggling, Bidi Trojan Source overrides, homoglyphs, and hidden commands for AI agents. Use the web workbench or integrate via REST API and MCP.',
    samplesLabel: 'Quick samples:',
    sampleUnicode: 'Unicode Smuggling',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: 'Prompt Injection',
    sampleHomoglyph: 'Homoglyphs',
    sampleClean: 'Clean text',
    btnPaste: 'Paste clipboard',
    btnClear: 'Clear',
    inputLabel: 'Text to inspect',
    inputPlaceholder: 'Paste any text, prompt, email, code snippet, or untrusted message here...',
    optNbsp: 'Report non-standard spaces (NBSP)',
    optHomoglyphs: 'Normalize homoglyphs',
    btnSanitizeCopy: 'Sanitize & copy',
    btnCopied: 'Copied!',
    riskClean: 'CLEAN',
    riskLow: 'LOW',
    riskMedium: 'MEDIUM',
    riskHigh: 'HIGH',
    riskCritical: 'CRITICAL',
    verdictEmpty: 'Paste text above to start instant inspection.',
    verdictClean: 'No hidden characters or suspicious patterns detected.',
    verdictIssues: 'Detected {n} suspicious finding(s) to review before use.',
    statHidden: 'hidden',
    statBidi: 'bidi',
    statHomoglyph: 'homoglyphs',
    statInjection: 'injection',
    statDecoded: 'decoded',
    decodedTitle: 'Decoded hidden payload',
    decodedSub: 'Invisible content extracted from Unicode Tags, Variation Selectors, or Base64',
    tabXray: 'X-Ray View',
    tabFindings: 'Findings',
    tabSanitized: 'Sanitized Text',
    xrayEmpty: 'X-Ray view will highlight every invisible character and its Unicode codepoint here.',
    findingsEmpty: 'No findings detected. The text appears clean.',
    sanitizedNoChanges: 'No changes needed: the text is already clean.',
    sanitizedChanged: 'Removed {r} hidden/control chars · Replaced {p} chars.',
    btnApplySanitized: 'Replace in editor',
    apiEyebrow: 'For developers & AI agents',
    apiTitle: 'Integrate incolla.it via REST API & MCP Server',
    apiLead:
      'The exact same deterministic engine runs statelessly on Cloudflare Edge with zero retention. Connect the remote MCP server to your AI agent or call the REST endpoints from your app.',
    btnCopySnippet: 'Copy snippet',
    threatsEyebrow: 'Deterministic @incolla/core engine',
    threatsTitle: 'Six attack vectors inspected down to the codepoint',
    t1Title: 'Unicode Tag Smuggling',
    t1Desc:
      'Decodes invisible Unicode Tag characters used to conceal ASCII instructions inside benign-looking text.',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc:
      'Flags bidirectional controls (RLO, LRO, LRI, RLI, PDF) that visually reorder code and commands.',
    t3Title: 'Zero-Width & Variation Selectors',
    t3Desc:
      'Catches zero-width spaces, invisible watermarks, and anomalous Variation Selector runs used for steganography.',
    t4Title: 'Prompt Injection & Delimiters',
    t4Desc:
      'Detects instruction overrides, role hijacking, spoofed system tokens, agent tool directives, and Markdown exfiltration links.',
    t5Title: 'Homoglyphs & Confusables',
    t5Desc:
      'Spots Cyrillic or Greek lookalikes mixed with Latin letters to spoof domains, emails, identifiers, or bypass filters.',
    t6Title: 'ANSI Escapes & Controls',
    t6Desc:
      'Catches terminal ANSI escape sequences, NUL bytes, and backspaces that can hide output or spoof CLI agent logs.',
    footerPrivacy: 'Zero cookies, zero tracking, zero text stored.',
    footerCreditPrefix: 'Built by',
    a11yTitle: 'Accessibility Settings',
    a11yClose: 'Close',
    a11yFontSize: 'Text size',
    a11yContrast: 'Higher contrast',
    a11yMotion: 'Stop animations',
    a11ySpacing: 'Increased text spacing (WCAG 1.4.12)',
    a11ySimpleFont: 'Simple font',
    a11yLinks: 'Underline links',
    a11yGuide: 'Reading guide',
    a11ySpeech: 'Local voice reading (Web Speech API)',
    a11ySpeak: 'Read page',
    a11yStop: 'Stop',
    a11yReset: 'Reset to defaults',
    ttsUnsupported: 'Speech synthesis is not supported in this browser.',
    ttsSpeaking: 'Reading aloud...',
    ttsStopped: 'Reading stopped.',
    charsWord: 'chars',
    linesWord: 'lines',
    sevInfo: 'INFO',
    ariaMainNav: 'Main navigation',
    ariaLangGroup: 'Language selection',
    ariaWorkbench: 'Inspection workbench',
    ariaResultsTabs: 'Result views',
    ariaDocsTabs: 'Integration examples',
  },
  es: {
    metaTitle: 'incolla.it — Verifica texto oculto, Unicode smuggling y prompt injection',
    metaDescription:
      'Inspecciona en local cualquier texto pegado para descubrir caracteres invisibles, Unicode Tags, Trojan Source Bidi, homóglifos y comandos ocultos para agentes IA. Disponible también vía REST API y MCP.',
    langAnnounce: 'Idioma cambiado a Español',
    skipToContent: 'Ir al contenido principal',
    navInspector: 'Inspector',
    navApiMcp: 'API y MCP',
    navThreats: 'Qué detecta',
    a11yButton: 'Accesibilidad',
    privacyBadge: 'Análisis 100% local en el navegador · Cero cookies · Cero retención',
    heroTitle: 'Descubre qué se esconde en el texto antes de pegarlo.',
    heroLead:
      'Verifica al instante caracteres invisibles, Unicode Tag smuggling, controles Bidi (Trojan Source), homóglifos y comandos ocultos para agentes de IA. Usa el portal web o integra vía REST API y MCP.',
    samplesLabel: 'Ejemplos rápidos:',
    sampleUnicode: 'Unicode Smuggling',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: 'Prompt Injection',
    sampleHomoglyph: 'Homóglifos',
    sampleClean: 'Texto limpio',
    btnPaste: 'Pegar portapapeles',
    btnClear: 'Limpiar',
    inputLabel: 'Texto para inspeccionar',
    inputPlaceholder: 'Pega aquí un texto, prompt, correo, fragmento de código o mensaje recibido...',
    optNbsp: 'Reportar espacios no estándar (NBSP)',
    optHomoglyphs: 'Normalizar homóglifos',
    btnSanitizeCopy: 'Sanear y copiar',
    btnCopied: '¡Copiado!',
    riskClean: 'LIMPIO',
    riskLow: 'BAJO',
    riskMedium: 'MEDIO',
    riskHigh: 'ALTO',
    riskCritical: 'CRÍTICO',
    verdictEmpty: 'Pega un texto arriba para iniciar la verificación instantánea.',
    verdictClean: 'No se detectaron caracteres ocultos ni patrones sospechosos.',
    verdictIssues: 'Se detectaron {n} hallazgos sospechosos para revisar antes de usar.',
    statHidden: 'ocultos',
    statBidi: 'bidi',
    statHomoglyph: 'homóglifos',
    statInjection: 'inyección',
    statDecoded: 'decodificados',
    decodedTitle: 'Carga útil oculta decodificada',
    decodedSub: 'Contenido invisible extraído de Unicode Tags, Variation Selectors o Base64',
    tabXray: 'Vista Rayos X',
    tabFindings: 'Detalle de hallazgos',
    tabSanitized: 'Texto saneado',
    xrayEmpty: 'La vista Rayos X mostrará aquí cada carácter invisible con su punto de código Unicode.',
    findingsEmpty: 'No se encontraron hallazgos. El texto está limpio.',
    sanitizedNoChanges: 'No se requieren cambios: el texto ya está limpio.',
    sanitizedChanged: 'Eliminados {r} caracteres ocultos/control · Reemplazados {p} caracteres.',
    btnApplySanitized: 'Reemplazar en el editor',
    apiEyebrow: 'Para desarrolladores y agentes IA',
    apiTitle: 'Integra incolla.it vía REST API y Servidor MCP',
    apiLead:
      'El mismo motor determinista se ejecuta en Cloudflare Edge sin estado y sin retención. Conecta el servidor MCP remoto a tu agente IA o llama a los endpoints REST.',
    btnCopySnippet: 'Copiar código',
    threatsEyebrow: 'Motor determinista @incolla/core',
    threatsTitle: 'Seis vectores de ataque inspeccionados al detalle',
    t1Title: 'Unicode Tag Smuggling',
    t1Desc:
      'Decodifica caracteres Unicode Tag invisibles usados para ocultar instrucciones ASCII dentro de textos inocuos.',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc:
      'Detecta controles bidireccionales (RLO, LRO, LRI, RLI, PDF) que invierten el orden visual de código y comandos.',
    t3Title: 'Zero-Width y Variation Selectors',
    t3Desc:
      'Encuentra espacios de ancho cero, marcas de agua invisibles y secuencias anómalas de Variation Selectors.',
    t4Title: 'Prompt Injection y Delimitadores',
    t4Desc:
      'Identifica anulaciones de instrucciones, secuestro de rol, tokens falsos del sistema y enlaces Markdown de exfiltración.',
    t5Title: 'Homóglifos y Confusables',
    t5Desc:
      'Descubre letras cirílicas o griegas mezcladas con latinas para suplantar dominios, correos o evadir filtros.',
    t6Title: 'Secuencias ANSI y Controles',
    t6Desc:
      'Intercepta códigos ANSI de terminal, bytes NUL y retrocesos capaces de ocultar salidas o alterar logs.',
    footerPrivacy: 'Cero cookies, sin rastreo, ningún texto guardado.',
    footerCreditPrefix: 'Desarrollado por',
    a11yTitle: 'Ajustes de Accesibilidad',
    a11yClose: 'Cerrar',
    a11yFontSize: 'Tamaño del texto',
    a11yContrast: 'Más contraste',
    a11yMotion: 'Detener animaciones',
    a11ySpacing: 'Más espacio en el texto (WCAG 1.4.12)',
    a11ySimpleFont: 'Fuente simple',
    a11yLinks: 'Subrayar enlaces',
    a11yGuide: 'Guía de lectura',
    a11ySpeech: 'Lectura de voz local (Web Speech API)',
    a11ySpeak: 'Leer página',
    a11yStop: 'Detener',
    a11yReset: 'Restablecer valores predeterminados',
    ttsUnsupported: 'La síntesis de voz no es compatible con este navegador.',
    ttsSpeaking: 'Leyendo en voz alta...',
    ttsStopped: 'Lectura detenida.',
    charsWord: 'caracteres',
    linesWord: 'líneas',
    sevInfo: 'INFO',
    ariaMainNav: 'Navegación principal',
    ariaLangGroup: 'Selección de idioma',
    ariaWorkbench: 'Panel de inspección',
    ariaResultsTabs: 'Vistas de resultados',
    ariaDocsTabs: 'Ejemplos de integración',
  },
  'zh-CN': {
    metaTitle: 'incolla.it — 检测隐藏文本、Unicode 走私与 AI 提示词注入',
    metaDescription:
      '在浏览器本地即时检查粘贴的文本，发现不可见字符、Unicode 标签走私、Bidi 特洛伊源、同形异义字符以及隐藏的 AI 代理指令。同时提供 REST API 与 MCP 服务。',
    langAnnounce: '语言已切换为简体中文',
    skipToContent: '跳转到主要内容',
    navInspector: '检测台',
    navApiMcp: 'API 与 MCP',
    navThreats: '检测能力',
    a11yButton: '无障碍设置',
    privacyBadge: '100% 浏览器本地分析 · 零 Cookie · 零数据留存',
    heroTitle: '在粘贴之前，看清文本中隐藏的一切。',
    heroLead:
      '即时检测不可见字符、Unicode 标签走私、Bidi 双向控制符（Trojan Source）、同形字欺骗以及针对 AI 代理的隐藏提示词注入。支持网页端、REST API 与远程 MCP 服务。',
    samplesLabel: '快速示例：',
    sampleUnicode: 'Unicode 走私',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: '提示词注入',
    sampleHomoglyph: '同形字欺骗',
    sampleClean: '干净文本',
    btnPaste: '粘贴剪贴板',
    btnClear: '清空',
    inputLabel: '待检测文本',
    inputPlaceholder: '在此粘贴任意文本、提示词、邮件、代码片段或收到的消息……',
    optNbsp: '提示非标准空格 (NBSP)',
    optHomoglyphs: '规范化同形字',
    btnSanitizeCopy: '净化并复制',
    btnCopied: '已复制！',
    riskClean: '安全',
    riskLow: '低风险',
    riskMedium: '中风险',
    riskHigh: '高风险',
    riskCritical: '严重',
    verdictEmpty: '粘贴文本即可开始即时检测。',
    verdictClean: '未检测到隐藏字符或可疑指令模式。',
    verdictIssues: '共发现 {n} 项可疑内容，请在使用前核查。',
    statHidden: '隐藏字符',
    statBidi: '双向控制',
    statHomoglyph: '同形字',
    statInjection: '提示注入',
    statDecoded: '已解码载荷',
    decodedTitle: '已解码的隐藏载荷',
    decodedSub: '从 Unicode 标签、变体选择器或 Base64 中提取的不可见内容',
    tabXray: 'X 光视图',
    tabFindings: '详细发现',
    tabSanitized: '净化后文本',
    xrayEmpty: 'X 光视图将在此逐一标出所有不可见字符及其 Unicode 码位。',
    findingsEmpty: '未发现风险项，文本干净。',
    sanitizedNoChanges: '无需修改：文本本身已干净。',
    sanitizedChanged: '已移除 {r} 个隐藏/控制字符 · 已替换 {p} 个字符。',
    btnApplySanitized: '替换到编辑器',
    apiEyebrow: '面向开发者与 AI 代理',
    apiTitle: '通过 REST API 与 MCP 服务集成 incolla.it',
    apiLead:
      '同一确定性检测引擎运行于 Cloudflare Edge，无状态且零留存。可将远程 MCP 服务器接入你的 AI 代理，或在应用中调用 REST 接口。',
    btnCopySnippet: '复制代码',
    threatsEyebrow: '@incolla/core 确定性引擎',
    threatsTitle: '逐码位检测六大隐蔽攻击向量',
    t1Title: 'Unicode 标签走私',
    t1Desc: '解码隐藏在普通文本中的不可见 Unicode Tag 字符，揭露暗藏的 ASCII 指令。',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc: '识别双向控制符（RLO、LRO、LRI、RLI、PDF），防止代码和命令在视觉上被重排欺骗。',
    t3Title: '零宽字符与变体选择器',
    t3Desc: '捕获零宽空格、不可见水印以及用于隐写术的连续变体选择器序列。',
    t4Title: '提示词注入与伪造分隔符',
    t4Desc: '检测覆盖系统指令、角色劫持、伪造系统标记、代理工具调用及 Markdown 数据外泄链接。',
    t5Title: '同形字与混淆字符',
    t5Desc: '识别混入拉丁字母中的西里尔或希腊形近字，防范域名、邮箱伪造与过滤器绕过。',
    t6Title: 'ANSI 转义与控制字符',
    t6Desc: '拦截终端 ANSI 转义序列、NUL 字节与退格符，防止隐藏 CLI 日志或篡改代理输出。',
    footerPrivacy: '零 Cookie、无追踪、不保存任何文本。',
    footerCreditPrefix: '技术支持：',
    a11yTitle: '无障碍设置',
    a11yClose: '关闭',
    a11yFontSize: '文字大小',
    a11yContrast: '更高对比度',
    a11yMotion: '停止动画',
    a11ySpacing: '增大文字间距 (WCAG 1.4.12)',
    a11ySimpleFont: '简洁字体',
    a11yLinks: '为链接添加下划线',
    a11yGuide: '阅读引导条',
    a11ySpeech: '本地语音朗读 (Web Speech API)',
    a11ySpeak: '朗读页面',
    a11yStop: '停止',
    a11yReset: '恢复默认设置',
    ttsUnsupported: '当前浏览器不支持本地语音合成。',
    ttsSpeaking: '正在朗读……',
    ttsStopped: '已停止朗读。',
    charsWord: '字符',
    linesWord: '行',
    sevInfo: '提示',
    ariaMainNav: '主导航',
    ariaLangGroup: '语言选择',
    ariaWorkbench: '文本检测工作台',
    ariaResultsTabs: '结果视图',
    ariaDocsTabs: '集成示例',
  },
};

const STORAGE_KEY = 'incolla_lang';

export function isSupportedLang(value: string | null): value is Lang {
  return value !== null && (SUPPORTED_LANGS as readonly string[]).includes(value);
}

export function detectInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (isSupportedLang(queryLang)) return queryLang;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isSupportedLang(saved)) return saved;
  } catch {
    // ignore storage restrictions
  }

  const nav = (navigator.language || 'it').toLowerCase();
  if (nav.startsWith('zh')) return 'zh-CN';
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('en')) return 'en';
  return 'it';
}

export function getDict(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}

export function applyLanguage(lang: Lang, announce = false): Dictionary {
  const dict = DICTIONARIES[lang];
  document.documentElement.lang = lang;
  document.title = dict.metaTitle;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', dict.metaDescription);
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore
  }

  const url = new URL(window.location.href);
  url.searchParams.set('lang', lang);
  window.history.replaceState(null, '', url.toString());

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n') as keyof Dictionary | null;
    if (key && key in dict) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder') as keyof Dictionary | null;
    if (key && key in dict) {
      el.setAttribute('placeholder', dict[key]);
    }
  });

  document.querySelectorAll<HTMLElement>('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria') as keyof Dictionary | null;
    if (key && key in dict) {
      el.setAttribute('aria-label', dict[key]);
    }
  });

  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((btn) => {
    const isCurrent = btn.getAttribute('data-lang') === lang;
    btn.setAttribute('aria-pressed', String(isCurrent));
  });

  if (announce) {
    const announcer = document.getElementById('live-announcer');
    if (announcer) {
      announcer.textContent = dict.langAnnounce;
    }
  }

  return dict;
}
