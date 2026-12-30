<p align="center">
  <a href="https://incolla.it">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./brand/incolla-logo-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./brand/incolla-logo-light.svg" />
      <img alt="incolla.it" src="./brand/incolla-logo-light.svg" width="240" />
    </picture>
  </a>
</p>

<p align="center">
  <strong>Inspect hidden text, Unicode smuggling, banking phishing &amp; AI prompt injections — 100% locally in your browser, via REST API, or via remote MCP Server.</strong>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-C8FF00.svg?labelColor=14171A" /></a>
  <img alt="Zero Cookies" src="https://img.shields.io/badge/Privacy-Zero%20Cookies%20%26%20Zero%20Retention-15803D.svg" />
  <img alt="Languages" src="https://img.shields.io/badge/i18n-IT%20%7C%20EN%20%7C%20FR%20%7C%20ES%20%7C%20DE%20%7C%20%E4%B8%AD%E6%96%87-1D4ED8.svg" />
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Runtime-Cloudflare%20Workers-F38020.svg" />
</p>

---

## Multilingual Overview (`EN` · `IT` · `FR` · `ES` · `DE` · `中文`)

- **🇬🇧 English:** **incolla.it** is an open-source, zero-cookie, zero-retention workbench, REST API, and remote MCP Server that inspects untrusted text and local files (`.eml`, `.docx`, `.odt`, `.pdf`, `.doc`, `.html`) directly in your browser to uncover invisible Unicode characters, Unicode Tag smuggling, Trojan Source (Bidi) overrides, banking phishing homoglyphs, and AI prompt injections.
- **🇮🇹 Italiano:** **incolla.it** è un portale open-source zero-cookie e zero-retention, abbinato a REST API e MCP Server remoto, per ispezionare al 100% nel browser testi incollati e file locali (`.eml`, `.docx`, `.odt`, `.pdf`, `.doc`, `.html`) alla ricerca di caratteri invisibili, Unicode Tag smuggling, Trojan Source (Bidi), omoglifi di phishing bancario e prompt injection per agenti AI.
- **🇫🇷 Français:** **incolla.it** est un outil open-source sans cookie et sans rétention (portail web 100 % local, API REST et serveur MCP distant) permettant d'inspecter vos textes collés et fichiers locaux (`.eml`, `.docx`, `.odt`, `.pdf`, `.doc`, `.html`) pour détecter les caractères invisibles, l'Unicode smuggling, les contrôles Bidi (Trojan Source), les homoglyphes de phishing bancaire et les injections de prompts IA.
- **🇪🇸 Español:** **incolla.it** es un portal open-source sin cookies y con cero retención (web 100 % local en el navegador, API REST y servidor MCP remoto) para inspeccionar textos pegados y archivos locales (`.eml`, `.docx`, `.odt`, `.pdf`, `.doc`, `.html`) y detectar caracteres invisibles, Unicode smuggling, controles Bidi (Trojan Source), homóglifos de phishing bancario e inyecciones de prompts para agentes de IA.
- **🇩🇪 Deutsch:** **incolla.it** ist ein Open-Source-Portal ohne Cookies und ohne Datenspeicherung (100 % lokale Browser-Analyse, REST-API und Remote-MCP-Server), das eingefügte Texte und lokale Dateien (`.eml`, `.docx`, `.odt`, `.pdf`, `.doc`, `.html`) auf unsichtbare Unicode-Zeichen, Unicode-Tag-Smuggling, Trojan Source (Bidi), Banking-Phishing-Homoglyphen und KI-Prompt-Injections prüft.
- **🇨🇳 简体中文：** **incolla.it** 是一款开源、零 Cookie、零数据留存的检测工作台，同时提供无状态 REST API 与远程 MCP 服务。支持 100% 在浏览器本地解析粘贴文本及文件（`.eml`、`.docx`、`.odt`、`.pdf`、`.doc`、`.html`），即时识别不可见字符、Unicode 标签走私、Bidi 双向控制符（Trojan Source）、银行钓鱼同形字及针对 AI 代理的提示词注入。

---

## Preview / Anteprima del Portale

### 1. Inspector Workbench (X-Ray, Payload Decodificato & Sanitizer)
Analisi **100% locale nel browser** su testo incollato e file locali (`.eml`, `.docx`, `.odt`, `.pdf`, `.doc`, `.html`, `.md`, `.txt`, `.json`) — **0 byte inviati al server**.

![incolla.it Inspector Workbench](./docs/screenshots/home-inspector.png)

### 2. Guida Anti-Phishing Bancario (`/phishing/`)
Guida pratica in 6 lingue su omoglifi IDN, spazi zero-width per aggirare l'antispam, allegati Bidi `RLO` travestiti da PDF e analisi locale di email `.eml`.

![incolla.it Guida Anti-Phishing Bancario](./docs/screenshots/phishing-guide.png)

### 3. REST API, Remote MCP Server & AI/GEO Specs (`/api-mcp/`)
Snippet copiabili per client MCP (Claude, Cursor, Antigravity), chiamate REST stateless e file machine-readable (`/llms.txt`, `/llms-full.txt`, `/openapi.json`, `/mcp.json`).

![incolla.it REST API & MCP Server](./docs/screenshots/api-mcp.png)

---

## Caratteristiche Principali / Key Features

- **Motore deterministico condiviso (`@incolla/core`)**: TypeScript puro senza dipendenze runtime.
  - **Unicode Tag Smuggling** (`U+E0000–U+E007F`) con decodifica automatica del payload ASCII nascosto.
  - **Variation Selector Smuggling** (`U+FE00–U+FE0F`, `U+E0100–U+E01EF`).
  - **Trojan Source / Bidi Overrides** (`CVE-2021-42574`: `RLO`, `LRO`, `LRI`, `RLI`, `PDF`, ecc.).
  - **Zero-Width & Format Characters** (`U+200B`, `U+FEFF`, `U+00AD`, `U+2060`, ecc.).
  - **Mixed-Script Homoglyphs / Confusables** (Cirillico/Greco + Latino su domini, email e identificativi).
  - **ANSI Terminal Escapes & Control Bytes** (`NUL`, `BS`, CSI/OSC).
  - **AI Prompt Injection & Agent Directives**: override di istruzioni, role hijacking, delimitatori fasulli (`<|im_start|>`, `### SYSTEM`), comandi tool/shell, Markdown exfiltration URLs e Base64 sospetto — anche dentro payload nascosti decodificati.
- **Analisi File 100% Client-Side (Zero Upload)**:
  - `.eml` (MIME headers, `Reply-To`, `base64`/`quoted-printable`, HTML/CSS nascosto)
  - `.docx` (`<w:vanish/>`, testo bianco `#FFFFFF`, micro-font, commenti, metadati)
  - `.odt` (`text:display="none"`, annotazioni, metadati)
  - `.pdf` (estrazione locale tramite `pdfjs-dist` lazy-loaded con worker locale, metadati e micro-font)
  - `.doc`, `.html`, `.md`, `.txt`, `.json`, `.csv`, `.xml`
- **Privacy & Accessibilità by Design**:
  - **Zero Cookie**, zero tracciamento, font `.woff2` 100% locali, CSP restrittiva `'self'`, zero `innerHTML`/`eval`.
  - **6 lingue complete**: Italiano (`it`), English (`en`), Français (`fr`), Español (`es`), Deutsch (`de`), 中文 (`zh-CN`).
  - **Pannello Accessibilità WCAG 2.2 AA** (`<dialog>` nativo, 4 dimensioni testo, 6 switch, guida di lettura, Web Speech API locale).

---

## Struttura del Monorepo

```text
incolla.it/
├── packages/core/       # Motore deterministico di ispezione e sanificazione (@incolla/core)
├── apps/web/            # Portale multi-pagina Vite + TypeScript (/, /guida/, /phishing/, /api-mcp/)
├── apps/worker/         # Cloudflare Worker (Static Assets + REST API + MCP Streamable HTTP)
├── brand/               # Kit logo vettoriale SVG (icon, light lockup, dark lockup)
└── docs/screenshots/    # Screenshot del portale
```

---

## REST API & Remote MCP Server

| Endpoint | Metodo | Descrizione |
| --- | --- | --- |
| `/api/v1/health` | `GET` | Stato servizio, versione e policy zero-retention |
| `/api/v1/inspect` | `POST` | Ispeziona `{ "text": "...", "reportNonStandardSpaces": true }` (max 256 KB) |
| `/api/v1/sanitize` | `POST` | Sanifica `{ "text": "...", "options": { "normalizeHomoglyphs": false } }` |
| `/mcp` | `POST` | Server MCP Streamable HTTP (JSON-RPC 2.0) con tool `inspect_text` e `sanitize_text` |
| `/llms.txt` · `/llms-full.txt` | `GET` | Documentazione Markdown per bot AI e motori di ricerca AI |
| `/openapi.json` · `/mcp.json` | `GET` | Specifiche machine-readable OpenAPI 3.1 e manifesto MCP |

### Configurazione Client MCP

```json
{
  "mcpServers": {
    "incolla": {
      "url": "https://incolla.it/mcp",
      "transport": "streamable-http"
    }
  }
}
```

---

## Sviluppo Locale & Deploy

```bash
pnpm install
pnpm build       # Compila core, web (multi-pagina) e verifica worker
pnpm typecheck   # Type-check dell'intero monorepo
pnpm test        # Esegue i test di @incolla/core e @incolla/worker
pnpm dev:web     # Avvia il portale web in locale (Vite)
pnpm --filter @incolla/worker deploy   # Deploy su Cloudflare Workers
```

---

## Sostieni il progetto & Licenza

- **Licenza:** [MIT](./LICENSE) — **Caput Mundi Italia s.r.l.** ([WebMarkeThink.it](https://www.webmarkethink.it))
- **Sicurezza:** vedi [SECURITY.md](./SECURITY.md)
- **Donazioni:** [Sostieni con PayPal](https://www.paypal.com/donate/?hosted_button_id=AT3LAVENWV3GU)
