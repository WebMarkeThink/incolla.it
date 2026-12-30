export type Lang = 'it' | 'en' | 'fr' | 'es' | 'de' | 'zh-CN';

export const SUPPORTED_LANGS: readonly Lang[] = ['it', 'en', 'fr', 'es', 'de', 'zh-CN'];

export interface Dictionary {
  metaTitle: string;
  metaDescription: string;
  langAnnounce: string;
  skipToContent: string;
  navInspector: string;
  navGuide: string;
  navPhishing: string;
  navApiMcp: string;
  homeCardsTitle: string;
  homeCardGuideDesc: string;
  homeCardPhishingDesc: string;
  homeCardApiDesc: string;
  homeOpenPage: string;
  aiResourcesTitle: string;
  aiResourcesDesc: string;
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
  btnUploadFile: string;
  dropHint: string;
  dropLocalNote: string;
  fileParsing: string;
  fileLoaded: string;
  fileHiddenTitle: string;
  fileError: string;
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
  sevInfo: string;
  verdictEmpty: string;
  verdictClean: string;
  verdictIssues: string;
  statHidden: string;
  statBidi: string;
  statHomoglyph: string;
  statInjection: string;
  statPhishing: string;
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
  donateLabel: string;
  linkPrivacy: string;
  linkCookie: string;
  linkLegal: string;
  disclaimerLabel: string;
  workbenchDisclaimer: string;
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
  ariaMainNav: string;
  ariaLangGroup: string;
  ariaWorkbench: string;
  ariaResultsTabs: string;
  ariaDocsTabs: string;
}

const DICTIONARIES: Record<Lang, Dictionary> = {
  it: {
    metaTitle: 'incolla.it — Verifica testo nascosto, file locali, Unicode smuggling e prompt injection',
    metaDescription:
      'Ispeziona 100% nel browser testi incollati e file (.eml, .docx, .odt, .pdf, .doc, .html) per scoprire caratteri invisibili, Unicode Tags, Trojan Source Bidi, omoglifi e prompt injection. Zero cookie, zero tracce su server.',
    langAnnounce: 'Lingua impostata su Italiano',
    skipToContent: 'Vai al contenuto principale',
    navInspector: 'Inspector',
    navGuide: 'Guida & FAQ',
    navPhishing: 'Phishing Bancario',
    navApiMcp: 'API & MCP',
    homeCardsTitle: 'Approfondisci e integra',
    homeCardGuideDesc: 'Confronti visivi occhio umano vs AI, istruzioni in 3 passi e domande frequenti.',
    homeCardPhishingDesc: 'Omoglifi, link clonati, allegati Bidi e analisi locale di email bancarie .eml.',
    homeCardApiDesc: 'Endpoint REST stateless, server MCP remoto, OpenAPI 3.1 e file llms.txt per bot AI.',
    homeOpenPage: 'Apri sezione →',
    aiResourcesTitle: 'Risorse Machine-Readable per Bot AI e Motori di Ricerca',
    aiResourcesDesc: 'Specifiche Markdown e JSON esposte direttamente sul dominio per agenti AI, crawler e SDK.',
    navThreats: 'Cosa rileva',
    a11yButton: 'Accessibilità',
    privacyBadge: 'Analisi 100% locale nel browser · Zero cookie · Zero tracce su server',
    heroTitle: 'Scopri cosa si nasconde in testi e file prima di incollarli.',
    heroLead:
      'Verifica istantaneamente testo incollato o file (.eml, .docx, .odt, .pdf, .doc, .html) direttamente nel browser: caratteri invisibili, Unicode smuggling, Trojan Source Bidi, omoglifi e comandi nascosti per agenti AI.',
    samplesLabel: 'Esempi:',
    sampleUnicode: 'Unicode Smuggling',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: 'Prompt Injection',
    sampleHomoglyph: 'Omoglifi',
    sampleClean: 'Testo pulito',
    btnPaste: 'Incolla appunti',
    btnClear: 'Pulisci',
    btnUploadFile: 'Carica file locale',
    dropHint: 'Trascina qui un file (.eml, .docx, .odt, .pdf, .doc, .html, .md, .txt, .json)',
    dropLocalNote: 'Letto solo nella memoria del tuo browser — nessun invio al server',
    fileParsing: 'Analisi locale del file in corso...',
    fileLoaded: 'File analizzato in locale (0 byte inviati al server): {name} ({format}, {size})',
    fileHiddenTitle: 'Contenuto nascosto rilevato nella struttura del file ({n})',
    fileError: 'Impossibile leggere il file in locale: {err}',
    inputLabel: 'Testo da ispezionare',
    inputPlaceholder: 'Incolla qui un testo, un prompt, un\'email o trascina un file (.eml, .docx, .odt, .pdf, .doc)...',
    optNbsp: 'Segnala spazi non standard (NBSP)',
    optHomoglyphs: 'Normalizza omoglifi',
    btnSanitizeCopy: 'Sanifica e copia',
    btnCopied: 'Copiato!',
    riskClean: 'PULITO',
    riskLow: 'BASSO',
    riskMedium: 'MEDIO',
    riskHigh: 'ALTO',
    riskCritical: 'CRITICO',
    sevInfo: 'INFO',
    verdictEmpty: 'Incolla un testo o trascina un file per iniziare la verifica istantanea.',
    verdictClean: 'Nessun carattere nascosto o pattern sospetto rilevato.',
    verdictIssues: 'Rilevati {n} elementi sospetti da verificare prima dell\'uso.',
    statHidden: 'nascosti',
    statBidi: 'bidi',
    statHomoglyph: 'omoglifi',
    statInjection: 'injection',
    statPhishing: 'phishing',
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
    t1Desc: 'Decodifica caratteri Unicode Tag invisibili usati per nascondere istruzioni ASCII dentro testi apparentemente innocui.',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc: 'Individua controlli bidirezionali (RLO, LRO, LRI, RLI, PDF) che invertono l\'ordine visivo di codice e comandi.',
    t3Title: 'Zero-Width & Variation Selectors',
    t3Desc: 'Rileva spazi a larghezza zero, watermark invisibili e sequenze anomale di Variation Selectors usate per steganografia.',
    t4Title: 'Prompt Injection & Delimitatori',
    t4Desc: 'Segnala override di istruzioni, role hijacking, falsi token di sistema, comandi tool e link Markdown di esfiltrazione.',
    t5Title: 'Omoglifi & Confusables',
    t5Desc: 'Scopre caratteri Cirillici o Greci mescolati al Latino per falsificare domini, email, identificativi o aggirare filtri.',
    t6Title: 'Documenti, Email & ANSI',
    t6Desc: 'Ispeziona in locale .eml, .docx, .odt, .pdf, .html (commenti, <w:vanish/>, testo bianco/micro) ed escape ANSI.',
    footerPrivacy: 'Zero cookie, nessun tracciamento, nessun testo o file salvato.',
    footerCreditPrefix: 'Realizzato da',
    donateLabel: 'Sostieni con PayPal',
    linkPrivacy: 'Privacy Policy',
    linkCookie: 'Cookie Policy (Zero Cookie)',
    linkLegal: 'Note Legali',
    disclaimerLabel: 'Avvertenza:',
    workbenchDisclaimer:
      'incolla.it è uno strumento diagnostico deterministico fornito "così com\'è" a supporto della verifica: l\'assenza di segnalazioni non garantisce l\'assoluta innocuità di un testo o file.',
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
    ariaMainNav: 'Navigazione principale',
    ariaLangGroup: 'Selezione lingua',
    ariaWorkbench: 'Workbench di ispezione',
    ariaResultsTabs: 'Viste risultati',
    ariaDocsTabs: 'Esempi di integrazione',
  },
  en: {
    metaTitle: 'incolla.it — Inspect hidden text, local files, Unicode smuggling & AI prompt injection',
    metaDescription:
      'Inspect pasted text and local files (.eml, .docx, .odt, .pdf, .doc, .html) 100% in your browser to uncover invisible characters, Unicode Tags, Bidi Trojan Source, homoglyphs, and prompt injections. Zero cookies, zero server traces.',
    langAnnounce: 'Language switched to English',
    skipToContent: 'Skip to main content',
    navInspector: 'Inspector',
    navGuide: 'Guide & FAQ',
    navPhishing: 'Banking Phishing',
    navApiMcp: 'API & MCP',
    homeCardsTitle: 'Learn & integrate',
    homeCardGuideDesc: 'Human-eye vs AI comparisons, 3-step instructions, and plain-language FAQ.',
    homeCardPhishingDesc: 'Homoglyphs, cloned bank links, Bidi attachments, and local .eml inspection.',
    homeCardApiDesc: 'Stateless REST endpoints, remote MCP server, OpenAPI 3.1, and llms.txt specs.',
    homeOpenPage: 'Open page →',
    aiResourcesTitle: 'Machine-Readable Specs for AI Bots & Search Engines',
    aiResourcesDesc: 'Markdown and JSON specifications served directly on the domain for AI agents and crawlers.',
    navThreats: 'What it detects',
    a11yButton: 'Accessibility',
    privacyBadge: '100% local in-browser analysis · Zero cookies · Zero server traces',
    heroTitle: 'See what hides inside text and files before you paste them.',
    heroLead:
      'Instantly inspect pasted text or local files (.eml, .docx, .odt, .pdf, .doc, .html) directly in your browser: invisible characters, Unicode smuggling, Bidi Trojan Source, homoglyphs, and hidden AI agent commands.',
    samplesLabel: 'Samples:',
    sampleUnicode: 'Unicode Smuggling',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: 'Prompt Injection',
    sampleHomoglyph: 'Homoglyphs',
    sampleClean: 'Clean text',
    btnPaste: 'Paste clipboard',
    btnClear: 'Clear',
    btnUploadFile: 'Load local file',
    dropHint: 'Drop a file here (.eml, .docx, .odt, .pdf, .doc, .html, .md, .txt, .json)',
    dropLocalNote: 'Parsed strictly in your browser memory — zero bytes sent to any server',
    fileParsing: 'Parsing file locally...',
    fileLoaded: 'File inspected locally (0 bytes uploaded): {name} ({format}, {size})',
    fileHiddenTitle: 'Hidden content detected in file structure ({n})',
    fileError: 'Unable to parse file locally: {err}',
    inputLabel: 'Text to inspect',
    inputPlaceholder: 'Paste text, prompt, email or drop a local file (.eml, .docx, .odt, .pdf, .doc)...',
    optNbsp: 'Report non-standard spaces (NBSP)',
    optHomoglyphs: 'Normalize homoglyphs',
    btnSanitizeCopy: 'Sanitize & copy',
    btnCopied: 'Copied!',
    riskClean: 'CLEAN',
    riskLow: 'LOW',
    riskMedium: 'MEDIUM',
    riskHigh: 'HIGH',
    riskCritical: 'CRITICAL',
    sevInfo: 'INFO',
    verdictEmpty: 'Paste text or drop a file above to start instant inspection.',
    verdictClean: 'No hidden characters or suspicious patterns detected.',
    verdictIssues: 'Detected {n} suspicious finding(s) to review before use.',
    statHidden: 'hidden',
    statBidi: 'bidi',
    statHomoglyph: 'homoglyphs',
    statInjection: 'injection',
    statPhishing: 'phishing',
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
    t1Desc: 'Decodes invisible Unicode Tag characters used to conceal ASCII instructions inside benign-looking text.',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc: 'Flags bidirectional controls (RLO, LRO, LRI, RLI, PDF) that visually reorder code and commands.',
    t3Title: 'Zero-Width & Variation Selectors',
    t3Desc: 'Catches zero-width spaces, invisible watermarks, and anomalous Variation Selector runs used for steganography.',
    t4Title: 'Prompt Injection & Delimiters',
    t4Desc: 'Detects instruction overrides, role hijacking, spoofed system tokens, agent tool directives, and Markdown exfiltration links.',
    t5Title: 'Homoglyphs & Confusables',
    t5Desc: 'Spots Cyrillic or Greek lookalikes mixed with Latin letters to spoof domains, emails, identifiers, or bypass filters.',
    t6Title: 'Documents, Emails & ANSI',
    t6Desc: 'Inspects .eml, .docx, .odt, .pdf, .html locally (HTML comments, <w:vanish/>, white/micro text) and terminal ANSI escapes.',
    footerPrivacy: 'Zero cookies, zero tracking, zero text or files stored.',
    footerCreditPrefix: 'Built by',
    donateLabel: 'Support via PayPal',
    linkPrivacy: 'Privacy Policy',
    linkCookie: 'Cookie Policy (Zero Cookie)',
    linkLegal: 'Legal Notice',
    disclaimerLabel: 'Disclaimer:',
    workbenchDisclaimer:
      'incolla.it is a deterministic diagnostic tool provided "as is" to assist security checks: the absence of alerts does not guarantee that a text or file is completely safe.',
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
    ariaMainNav: 'Main navigation',
    ariaLangGroup: 'Language selection',
    ariaWorkbench: 'Inspection workbench',
    ariaResultsTabs: 'Result views',
    ariaDocsTabs: 'Integration examples',
  },
  fr: {
    metaTitle: 'incolla.it — Vérifier texte caché, fichiers locaux, Unicode smuggling et prompt injection',
    metaDescription:
      'Inspectez 100 % localement dans votre navigateur vos textes collés et fichiers (.eml, .docx, .odt, .pdf, .doc, .html) pour détecter caractères invisibles, Unicode Tags, Trojan Source Bidi et injections de prompts.',
    langAnnounce: 'Langue définie sur le Français',
    skipToContent: 'Aller au contenu principal',
    navInspector: 'Inspecteur',
    navGuide: 'Guide & FAQ',
    navPhishing: 'Phishing Bancaire',
    navApiMcp: 'API & MCP',
    homeCardsTitle: 'Approfondir et intégrer',
    homeCardGuideDesc: 'Comparaisons œil humain vs IA, guide en 3 étapes et FAQ.',
    homeCardPhishingDesc: 'Homoglyphes, faux liens bancaires, pièces jointes Bidi et analyse .eml locale.',
    homeCardApiDesc: 'API REST stateless, serveur MCP distant, OpenAPI 3.1 et llms.txt.',
    homeOpenPage: 'Ouvrir →',
    aiResourcesTitle: 'Ressources Machine-Readable pour Bots IA & Moteurs',
    aiResourcesDesc: 'Spécifications Markdown et JSON directement accessibles pour agents IA et crawlers.',
    navThreats: 'Détections',
    a11yButton: 'Accessibilité',
    privacyBadge: 'Analyse 100 % locale dans le navigateur · Zéro cookie · Zéro trace serveur',
    heroTitle: 'Découvrez ce qui se cache dans vos textes et fichiers avant de les coller.',
    heroLead:
      'Analysez instantanément du texte collé ou des fichiers (.eml, .docx, .odt, .pdf, .doc, .html) dans votre navigateur : caractères invisibles, Unicode smuggling, Trojan Source Bidi, homoglyphes et commandes cachées pour agents IA.',
    samplesLabel: 'Exemples :',
    sampleUnicode: 'Unicode Smuggling',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: 'Prompt Injection',
    sampleHomoglyph: 'Homoglyphes',
    sampleClean: 'Texte propre',
    btnPaste: 'Coller presse-papiers',
    btnClear: 'Effacer',
    btnUploadFile: 'Charger un fichier local',
    dropHint: 'Glissez un fichier ici (.eml, .docx, .odt, .pdf, .doc, .html, .md, .txt, .json)',
    dropLocalNote: 'Lu uniquement dans la mémoire de votre navigateur — aucun envoi serveur',
    fileParsing: 'Analyse locale du fichier en cours...',
    fileLoaded: 'Fichier analysé en local (0 octet envoyé) : {name} ({format}, {size})',
    fileHiddenTitle: 'Contenu caché détecté dans la structure du fichier ({n})',
    fileError: 'Impossible de lire le fichier en local : {err}',
    inputLabel: 'Texte à inspecter',
    inputPlaceholder: 'Collez un texte, un prompt, un e-mail ou glissez un fichier (.eml, .docx, .odt, .pdf, .doc)...',
    optNbsp: 'Signaler les espaces non standard (NBSP)',
    optHomoglyphs: 'Normaliser les homoglyphes',
    btnSanitizeCopy: 'Nettoyer et copier',
    btnCopied: 'Copié !',
    riskClean: 'PROPRE',
    riskLow: 'FAIBLE',
    riskMedium: 'MOYEN',
    riskHigh: 'ÉLEVÉ',
    riskCritical: 'CRITIQUE',
    sevInfo: 'INFO',
    verdictEmpty: 'Collez un texte ou glissez un fichier pour lancer la vérification.',
    verdictClean: 'Aucun caractère caché ni motif suspect détecté.',
    verdictIssues: '{n} élément(s) suspect(s) détecté(s) à vérifier avant utilisation.',
    statHidden: 'cachés',
    statBidi: 'bidi',
    statHomoglyph: 'homoglyphes',
    statInjection: 'injection',
    statPhishing: 'phishing',
    statDecoded: 'décodés',
    decodedTitle: 'Charge utile cachée décodée',
    decodedSub: 'Contenu invisible extrait des Unicode Tags, Variation Selectors ou Base64',
    tabXray: 'Vue Rayons X',
    tabFindings: 'Détail des alertes',
    tabSanitized: 'Texte nettoyé',
    xrayEmpty: 'La vue Rayons X affichera ici chaque caractère invisible et son point de code.',
    findingsEmpty: 'Aucune alerte détectée. Le texte semble propre.',
    sanitizedNoChanges: 'Aucune modification nécessaire : le texte est déjà propre.',
    sanitizedChanged: '{r} caractères cachés/contrôle supprimés · {p} caractères remplacés.',
    btnApplySanitized: 'Remplacer dans l\'éditeur',
    apiEyebrow: 'Pour développeurs et agents IA',
    apiTitle: 'Intégrez incolla.it via API REST et Serveur MCP',
    apiLead:
      'Le même moteur déterministe s’exécute sans état sur Cloudflare Edge sans aucune rétention. Connectez le serveur MCP distant à votre agent IA ou appelez l’API REST.',
    btnCopySnippet: 'Copier l\'extrait',
    threatsEyebrow: 'Moteur déterministe @incolla/core',
    threatsTitle: 'Six vecteurs d\'attaque inspectés au point de code près',
    t1Title: 'Unicode Tag Smuggling',
    t1Desc: 'Décode les caractères Unicode Tag invisibles servant à dissimuler des instructions ASCII dans un texte anodin.',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc: 'Repère les contrôles bidirectionnels (RLO, LRO, LRI, RLI, PDF) inversant visuellement l’ordre du code.',
    t3Title: 'Zero-Width & Variation Selectors',
    t3Desc: 'Détecte les espaces de largeur nulle, filigranes invisibles et suites anormales de Variation Selectors.',
    t4Title: 'Prompt Injection & Délimiteurs',
    t4Desc: 'Signale les contournements d’instructions, détournements de rôle, faux jetons système et liens Markdown d’exfiltration.',
    t5Title: 'Homoglyphes & Confusables',
    t5Desc: 'Identifie les lettres cyrilliques ou grecques mêlées au latin pour usurper des domaines ou contourner des filtres.',
    t6Title: 'Documents, E-mails & ANSI',
    t6Desc: 'Inspecte localement .eml, .docx, .odt, .pdf, .html (commentaires, <w:vanish/>, texte blanc/micro) et séquences ANSI.',
    footerPrivacy: 'Zéro cookie, aucun suivi, aucun texte ni fichier enregistré.',
    footerCreditPrefix: 'Réalisé par',
    donateLabel: 'Soutenir avec PayPal',
    linkPrivacy: 'Confidentialité',
    linkCookie: 'Politique Cookies (Zéro Cookie)',
    linkLegal: 'Mentions Légales',
    disclaimerLabel: 'Avertissement :',
    workbenchDisclaimer:
      'incolla.it est un outil de diagnostic déterministe fourni « en l’état » : l’absence d’alerte ne garantit pas l’innocuité absolue d’un texte ou d’un fichier.',
    a11yTitle: 'Paramètres d\'Accessibilité',
    a11yClose: 'Fermer',
    a11yFontSize: 'Taille du texte',
    a11yContrast: 'Contraste élevé',
    a11yMotion: 'Arrêter les animations',
    a11ySpacing: 'Espacement accru (WCAG 1.4.12)',
    a11ySimpleFont: 'Police simple',
    a11yLinks: 'Souligner les liens',
    a11yGuide: 'Guide de lecture',
    a11ySpeech: 'Lecture vocale locale (Web Speech API)',
    a11ySpeak: 'Lire la page',
    a11yStop: 'Arrêter',
    a11yReset: 'Réinitialiser',
    ttsUnsupported: 'La synthèse vocale n\'est pas prise en charge par ce navigateur.',
    ttsSpeaking: 'Lecture en cours...',
    ttsStopped: 'Lecture arrêtée.',
    charsWord: 'caractères',
    linesWord: 'lignes',
    ariaMainNav: 'Navigation principale',
    ariaLangGroup: 'Sélection de la langue',
    ariaWorkbench: 'Atelier d\'inspection',
    ariaResultsTabs: 'Vues des résultats',
    ariaDocsTabs: 'Exemples d\'intégration',
  },
  es: {
    metaTitle: 'incolla.it — Verifica texto oculto, archivos locales, Unicode smuggling y prompt injection',
    metaDescription:
      'Inspecciona 100 % en local textos pegados y archivos (.eml, .docx, .odt, .pdf, .doc, .html) para descubrir caracteres invisibles, Unicode Tags, Trojan Source Bidi, homóglifos y prompt injection.',
    langAnnounce: 'Idioma cambiado a Español',
    skipToContent: 'Ir al contenido principal',
    navInspector: 'Inspector',
    navGuide: 'Guía y FAQ',
    navPhishing: 'Phishing Bancario',
    navApiMcp: 'API y MCP',
    homeCardsTitle: 'Aprende e integra',
    homeCardGuideDesc: 'Comparaciones ojo humano vs IA, guía en 3 pasos y preguntas frecuentes.',
    homeCardPhishingDesc: 'Homóglifos, enlaces bancarios clonados, adjuntos Bidi y análisis .eml local.',
    homeCardApiDesc: 'Endpoints REST stateless, servidor MCP remoto, OpenAPI 3.1 y llms.txt.',
    homeOpenPage: 'Abrir →',
    aiResourcesTitle: 'Recursos Machine-Readable para Bots IA y Buscadores',
    aiResourcesDesc: 'Especificaciones Markdown y JSON servidas en el dominio para agentes IA y crawlers.',
    navThreats: 'Qué detecta',
    a11yButton: 'Accesibilidad',
    privacyBadge: 'Análisis 100 % local en el navegador · Cero cookies · Cero rastros en servidor',
    heroTitle: 'Descubre qué se esconde en textos y archivos antes de pegarlos.',
    heroLead:
      'Verifica al instante texto pegado o archivos locales (.eml, .docx, .odt, .pdf, .doc, .html) en tu navegador: caracteres invisibles, Unicode smuggling, Trojan Source Bidi, homóglifos y comandos ocultos para agentes IA.',
    samplesLabel: 'Ejemplos:',
    sampleUnicode: 'Unicode Smuggling',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: 'Prompt Injection',
    sampleHomoglyph: 'Homóglifos',
    sampleClean: 'Texto limpio',
    btnPaste: 'Pegar portapapeles',
    btnClear: 'Limpiar',
    btnUploadFile: 'Cargar archivo local',
    dropHint: 'Arrastra un archivo aquí (.eml, .docx, .odt, .pdf, .doc, .html, .md, .txt, .json)',
    dropLocalNote: 'Procesado solo en la memoria de tu navegador — cero bytes enviados al servidor',
    fileParsing: 'Analizando archivo localmente...',
    fileLoaded: 'Archivo analizado en local (0 bytes subidos): {name} ({format}, {size})',
    fileHiddenTitle: 'Contenido oculto detectado en la estructura del archivo ({n})',
    fileError: 'No se pudo leer el archivo localmente: {err}',
    inputLabel: 'Texto para inspeccionar',
    inputPlaceholder: 'Pega aquí un texto, prompt, correo o arrastra un archivo (.eml, .docx, .odt, .pdf, .doc)...',
    optNbsp: 'Reportar espacios no estándar (NBSP)',
    optHomoglyphs: 'Normalizar homóglifos',
    btnSanitizeCopy: 'Sanear y copiar',
    btnCopied: '¡Copiado!',
    riskClean: 'LIMPIO',
    riskLow: 'BAJO',
    riskMedium: 'MEDIO',
    riskHigh: 'ALTO',
    riskCritical: 'CRÍTICO',
    sevInfo: 'INFO',
    verdictEmpty: 'Pega un texto o arrastra un archivo para iniciar la verificación.',
    verdictClean: 'No se detectaron caracteres ocultos ni patrones sospechosos.',
    verdictIssues: 'Se detectaron {n} hallazgos sospechosos para revisar antes de usar.',
    statHidden: 'ocultos',
    statBidi: 'bidi',
    statHomoglyph: 'homóglifos',
    statInjection: 'inyección',
    statPhishing: 'phishing',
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
    t1Desc: 'Decodifica caracteres Unicode Tag invisibles usados para ocultar instrucciones ASCII dentro de textos inocuos.',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc: 'Detecta controles bidireccionales (RLO, LRO, LRI, RLI, PDF) que invierten el orden visual de código y comandos.',
    t3Title: 'Zero-Width y Variation Selectors',
    t3Desc: 'Encuentra espacios de ancho cero, marcas de agua invisibles y secuencias anómalas de Variation Selectors.',
    t4Title: 'Prompt Injection y Delimitadores',
    t4Desc: 'Identifica anulaciones de instrucciones, secuestro de rol, tokens falsos del sistema y enlaces Markdown de exfiltración.',
    t5Title: 'Homóglifos y Confusables',
    t5Desc: 'Descubre letras cirílicas o griegas mezcladas con latinas para suplantar dominios, correos o evadir filtros.',
    t6Title: 'Documentos, Correos y ANSI',
    t6Desc: 'Inspecciona en local .eml, .docx, .odt, .pdf, .html (comentarios, <w:vanish/>, texto blanco/micro) y códigos ANSI.',
    footerPrivacy: 'Cero cookies, sin rastreo, ningún texto ni archivo guardado.',
    footerCreditPrefix: 'Desarrollado por',
    donateLabel: 'Apoyar con PayPal',
    linkPrivacy: 'Privacidad',
    linkCookie: 'Política de Cookies (Cero Cookies)',
    linkLegal: 'Aviso Legal',
    disclaimerLabel: 'Aviso:',
    workbenchDisclaimer:
      'incolla.it es una herramienta de diagnóstico determinista proporcionada "tal cual": la ausencia de alertas no garantiza la inocuidad absoluta de un texto o archivo.',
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
    ariaMainNav: 'Navegación principal',
    ariaLangGroup: 'Selección de idioma',
    ariaWorkbench: 'Panel de inspección',
    ariaResultsTabs: 'Vistas de resultados',
    ariaDocsTabs: 'Ejemplos de integración',
  },
  de: {
    metaTitle: 'incolla.it — Versteckten Text, lokale Dateien, Unicode-Smuggling & Prompt Injection prüfen',
    metaDescription:
      'Prüfen Sie eingefügten Text und lokale Dateien (.eml, .docx, .odt, .pdf, .doc, .html) zu 100 % im Browser auf unsichtbare Zeichen, Unicode Tags, Trojan Source Bidi, Homoglyphen und Prompt Injections.',
    langAnnounce: 'Sprache auf Deutsch umgestellt',
    skipToContent: 'Zum Hauptinhalt springen',
    navInspector: 'Inspektor',
    navGuide: 'Leitfaden & FAQ',
    navPhishing: 'Banking-Phishing',
    navApiMcp: 'API & MCP',
    homeCardsTitle: 'Wissen & Integration',
    homeCardGuideDesc: 'Menschliches Auge vs. KI, 3-Schritte-Anleitung und verständliche FAQ.',
    homeCardPhishingDesc: 'Homoglyphen, gefälschte Bank-Links, Bidi-Anhänge und lokale .eml-Prüfung.',
    homeCardApiDesc: 'Zustandslose REST-API, Remote-MCP-Server, OpenAPI 3.1 und llms.txt.',
    homeOpenPage: 'Öffnen →',
    aiResourcesTitle: 'Maschinenlesbare Ressourcen für KI-Bots & Suchmaschinen',
    aiResourcesDesc: 'Markdown- und JSON-Spezifikationen direkt auf der Domain für KI-Agenten und Crawler.',
    navThreats: 'Erkennung',
    a11yButton: 'Barrierefreiheit',
    privacyBadge: '100 % lokale Browser-Analyse · Keine Cookies · Keine Server-Spuren',
    heroTitle: 'Sehen Sie, was sich in Texten und Dateien verbirgt, bevor Sie sie einfügen.',
    heroLead:
      'Prüfen Sie eingefügten Text oder lokale Dateien (.eml, .docx, .odt, .pdf, .doc, .html) sofort im Browser: unsichtbare Zeichen, Unicode-Smuggling, Trojan Source Bidi, Homoglyphen und versteckte KI-Befehle.',
    samplesLabel: 'Beispiele:',
    sampleUnicode: 'Unicode-Smuggling',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: 'Prompt Injection',
    sampleHomoglyph: 'Homoglyphen',
    sampleClean: 'Sauberer Text',
    btnPaste: 'Aus Zwischenablage',
    btnClear: 'Leeren',
    btnUploadFile: 'Lokale Datei laden',
    dropHint: 'Datei hier ablegen (.eml, .docx, .odt, .pdf, .doc, .html, .md, .txt, .json)',
    dropLocalNote: 'Wird nur im Arbeitsspeicher Ihres Browsers gelesen — kein Upload auf Server',
    fileParsing: 'Datei wird lokal analysiert...',
    fileLoaded: 'Datei lokal geprüft (0 Bytes hochgeladen): {name} ({format}, {size})',
    fileHiddenTitle: 'Versteckter Inhalt in der Dateistruktur erkannt ({n})',
    fileError: 'Datei konnte lokal nicht gelesen werden: {err}',
    inputLabel: 'Zu prüfender Text',
    inputPlaceholder: 'Text, Prompt, E-Mail einfügen oder Datei hier ablegen (.eml, .docx, .odt, .pdf, .doc)...',
    optNbsp: 'Nicht-Standard-Leerzeichen (NBSP) melden',
    optHomoglyphs: 'Homoglyphen normalisieren',
    btnSanitizeCopy: 'Bereinigen & kopieren',
    btnCopied: 'Kopiert!',
    riskClean: 'SAUBER',
    riskLow: 'NIEDRIG',
    riskMedium: 'MITTEL',
    riskHigh: 'HOCH',
    riskCritical: 'KRITISCH',
    sevInfo: 'INFO',
    verdictEmpty: 'Text einfügen oder Datei ablegen, um die Prüfung zu starten.',
    verdictClean: 'Keine unsichtbaren Zeichen oder verdächtigen Muster erkannt.',
    verdictIssues: '{n} verdächtige Funde zur Prüfung vor der Verwendung erkannt.',
    statHidden: 'versteckt',
    statBidi: 'bidi',
    statHomoglyph: 'homoglyphen',
    statInjection: 'injection',
    statPhishing: 'phishing',
    statDecoded: 'dekodiert',
    decodedTitle: 'Dekodierte versteckte Nutzlast',
    decodedSub: 'Unsichtbarer Inhalt aus Unicode Tags, Variation Selectors oder Base64 extrahiert',
    tabXray: 'Röntgen-Ansicht',
    tabFindings: 'Detailfunde',
    tabSanitized: 'Bereinigter Text',
    xrayEmpty: 'Die Röntgen-Ansicht zeigt hier jedes unsichtbare Zeichen samt Unicode-Codepunkt.',
    findingsEmpty: 'Keine Funde erkannt. Der Text ist sauber.',
    sanitizedNoChanges: 'Keine Änderungen erforderlich: Der Text ist bereits sauber.',
    sanitizedChanged: '{r} versteckte/Steuerzeichen entfernt · {p} Zeichen ersetzt.',
    btnApplySanitized: 'Im Editor ersetzen',
    apiEyebrow: 'Für Entwickler & KI-Agenten',
    apiTitle: 'incolla.it per REST-API & MCP-Server integrieren',
    apiLead:
      'Dieselbe deterministische Engine läuft zustandslos und ohne Speicherung auf Cloudflare Edge. Verbinden Sie den MCP-Server mit Ihrem KI-Agenten oder nutzen Sie die REST-Endpunkte.',
    btnCopySnippet: 'Snippet kopieren',
    threatsEyebrow: 'Deterministische @incolla/core Engine',
    threatsTitle: 'Sechs Angriffsvektoren bis auf den einzelnen Codepunkt geprüft',
    t1Title: 'Unicode Tag Smuggling',
    t1Desc: 'Dekodiert unsichtbare Unicode-Tag-Zeichen, die ASCII-Anweisungen in harmlosem Text verbergen.',
    t2Title: 'Trojan Source (Bidi)',
    t2Desc: 'Erkennt bidirektionale Steuerzeichen (RLO, LRO, LRI, RLI, PDF), die Code visuell umkehren.',
    t3Title: 'Zero-Width & Variation Selectors',
    t3Desc: 'Findet Nullbreiten-Leerzeichen, unsichtbare Wasserzeichen und auffällige Variation-Selector-Folgen.',
    t4Title: 'Prompt Injection & Trennzeichen',
    t4Desc: 'Meldet Anweisungs-Overrides, Rollen-Hijacking, gefälschte System-Tokens und Markdown-Exfiltration.',
    t5Title: 'Homoglyphen & Confusables',
    t5Desc: 'Entdeckt kyrillische oder griechische Zeichen in lateinischen Wörtern zum Domain- oder Filter-Spoofing.',
    t6Title: 'Dokumente, E-Mails & ANSI',
    t6Desc: 'Prüft lokal .eml, .docx, .odt, .pdf, .html (Kommentare, <w:vanish/>, Weiß-/Mikrotext) und ANSI-Sequenzen.',
    footerPrivacy: 'Keine Cookies, kein Tracking, keine gespeicherten Texte oder Dateien.',
    footerCreditPrefix: 'Erstellt von',
    donateLabel: 'Mit PayPal unterstützen',
    linkPrivacy: 'Datenschutz',
    linkCookie: 'Cookie-Richtlinie (Zero Cookie)',
    linkLegal: 'Impressum',
    disclaimerLabel: 'Hinweis:',
    workbenchDisclaimer:
      'incolla.it ist ein deterministisches Diagnosewerkzeug, das ohne Gewähr bereitgestellt wird: Das Fehlen von Warnungen garantiert nicht die absolute Unbedenklichkeit eines Textes oder einer Datei.',
    a11yTitle: 'Barrierefreiheits-Einstellungen',
    a11yClose: 'Schließen',
    a11yFontSize: 'Textgröße',
    a11yContrast: 'Höherer Kontrast',
    a11yMotion: 'Animationen stoppen',
    a11ySpacing: 'Mehr Textabstand (WCAG 1.4.12)',
    a11ySimpleFont: 'Einfache Schriftart',
    a11yLinks: 'Links unterstreichen',
    a11yGuide: 'Lesehilfe',
    a11ySpeech: 'Lokale Sprachausgabe (Web Speech API)',
    a11ySpeak: 'Seite vorlesen',
    a11yStop: 'Stopp',
    a11yReset: 'Zurücksetzen',
    ttsUnsupported: 'Sprachausgabe wird von diesem Browser nicht unterstützt.',
    ttsSpeaking: 'Vorlesen aktiv...',
    ttsStopped: 'Vorlesen gestoppt.',
    charsWord: 'Zeichen',
    linesWord: 'Zeilen',
    ariaMainNav: 'Hauptnavigation',
    ariaLangGroup: 'Sprachauswahl',
    ariaWorkbench: 'Prüfbereich',
    ariaResultsTabs: 'Ergebnisansichten',
    ariaDocsTabs: 'Integrationsbeispiele',
  },
  'zh-CN': {
    metaTitle: 'incolla.it — 本地检测隐藏文本、文件、Unicode 走私与 AI 提示词注入',
    metaDescription:
      '100% 在浏览器本地检测粘贴文本与文件（.eml、.docx、.odt、.pdf、.doc、.html），发现不可见字符、Unicode 标签走私、Bidi 特洛伊源、同形字与提示词注入。零 Cookie、服务器不留痕。',
    langAnnounce: '语言已切换为简体中文',
    skipToContent: '跳转到主要内容',
    navInspector: '检测台',
    navGuide: '指南与 FAQ',
    navPhishing: '银行防钓鱼',
    navApiMcp: 'API 与 MCP',
    homeCardsTitle: '深入了解与集成',
    homeCardGuideDesc: '人眼与 AI 视角对比、3 步使用说明与常见问题解答。',
    homeCardPhishingDesc: '识别同形字仿冒银行网址、Bidi 伪装附件与本地 .eml 邮件检测。',
    homeCardApiDesc: '无状态 REST 接口、远程 MCP 服务、OpenAPI 3.1 与 llms.txt 规范。',
    homeOpenPage: '进入页面 →',
    aiResourcesTitle: '面向 AI 机器人与搜索引擎的机器可读规范',
    aiResourcesDesc: '直接部署在域名下的 Markdown 与 JSON 规范文件，方便 AI 代理与爬虫索引。',
    navThreats: '检测能力',
    a11yButton: '无障碍设置',
    privacyBadge: '100% 浏览器本地分析 · 零 Cookie · 服务器零痕迹',
    heroTitle: '在粘贴或打开之前，看清文本与文件中隐藏的一切。',
    heroLead:
      '直接在浏览器本地检测粘贴的文本或文件（.eml、.docx、.odt、.pdf、.doc、.html）：不可见字符、Unicode 走私、Bidi 双向控制符、同形字欺骗以及针对 AI 代理的隐藏指令。',
    samplesLabel: '示例：',
    sampleUnicode: 'Unicode 走私',
    sampleBidi: 'Trojan Source (Bidi)',
    sampleInjection: '提示词注入',
    sampleHomoglyph: '同形字欺骗',
    sampleClean: '干净文本',
    btnPaste: '粘贴剪贴板',
    btnClear: '清空',
    btnUploadFile: '加载本地文件',
    dropHint: '将文件拖放至此（.eml、.docx、.odt、.pdf、.doc、.html、.md、.txt、.json）',
    dropLocalNote: '仅在您的浏览器内存中解析 — 0 字节上传至服务器',
    fileParsing: '正在本地解析文件……',
    fileLoaded: '已在本地解析文件（0 字节上传）：{name}（{format}，{size}）',
    fileHiddenTitle: '在文件结构中发现隐藏内容（{n}）',
    fileError: '无法在本地解析文件：{err}',
    inputLabel: '待检测文本',
    inputPlaceholder: '在此粘贴文本、提示词、邮件，或拖入本地文件（.eml、.docx、.odt、.pdf、.doc）……',
    optNbsp: '提示非标准空格 (NBSP)',
    optHomoglyphs: '规范化同形字',
    btnSanitizeCopy: '净化并复制',
    btnCopied: '已复制！',
    riskClean: '安全',
    riskLow: '低风险',
    riskMedium: '中风险',
    riskHigh: '高风险',
    riskCritical: '严重',
    sevInfo: '提示',
    verdictEmpty: '粘贴文本或拖入文件即可开始即时检测。',
    verdictClean: '未检测到隐藏字符或可疑指令模式。',
    verdictIssues: '共发现 {n} 项可疑内容，请在使用前核查。',
    statHidden: '隐藏字符',
    statBidi: '双向控制',
    statHomoglyph: '同形字',
    statInjection: '提示注入',
    statPhishing: '钓鱼风险',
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
    t6Title: '文档、邮件与 ANSI 序列',
    t6Desc: '本地解析 .eml、.docx、.odt、.pdf、.html（隐藏注释、<w:vanish/>、白字/微字）与终端 ANSI 转义。',
    footerPrivacy: '零 Cookie、无追踪、不保存任何文本或文件。',
    footerCreditPrefix: '技术支持：',
    donateLabel: '通过 PayPal 支持我们',
    linkPrivacy: '隐私政策',
    linkCookie: 'Cookie 政策（零 Cookie）',
    linkLegal: '法律声明',
    disclaimerLabel: '免责提示：',
    workbenchDisclaimer:
      'incolla.it 是一款按“现状”提供的确定性安全检测工具：未检出告警并不保证文本或文件绝对安全。',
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
  if (nav.startsWith('fr')) return 'fr';
  if (nav.startsWith('de')) return 'de';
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

  const isHome = window.location.pathname === '/' || window.location.pathname === '/index.html';
  if (isHome) {
    document.title = dict.metaTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', dict.metaDescription);
    }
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
