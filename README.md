# incolla.it

Portale web, **REST API** e **MCP Server** per ispezionare testo incollato alla ricerca di caratteri invisibili, **Unicode Tag smuggling**, **Variation Selector smuggling**, **Trojan Source (Bidi overrides)**, **omoglifi mixed-script**, sequenze **ANSI** e pattern di **prompt injection** per agenti AI.

- **Zero-Retention & Zero-Cookie**: l'analisi sul portale web avviene **100% lato client nel browser**; gli endpoint API e MCP su Cloudflare Workers sono completamente stateless e non registrano mai il contenuto analizzato.
- **Motore condiviso (`@incolla/core`)**: TypeScript puro senza dipendenze runtime.
- **Accessibilità & Multilingua**: WCAG 2.2 AA (`<dialog>` nativo + Web Speech API), font `.woff2` 100% locali, CSP `'self'`, 4 lingue (`IT / EN / ES / 中文`).

## Struttura del Monorepo

```text
incolla.it/
├── packages/core/     # Motore deterministico di ispezione e sanificazione (@incolla/core)
├── apps/web/          # Portale web Vite + TypeScript (analisi 100% client-side)
└── apps/worker/       # Cloudflare Worker (Static Assets + REST API + MCP Streamable HTTP)
```

## Comandi rapidi

```bash
pnpm install
pnpm build       # Compila core, web e verifica worker
pnpm typecheck   # Type-check dell'intero monorepo
pnpm test        # Esegue i test di @incolla/core e @incolla/worker
pnpm dev:web     # Avvia il portale web in locale (Vite)
pnpm dev:worker  # Avvia il Worker + Assets in locale (Wrangler)
```

## REST API & MCP Server

| Endpoint | Metodo | Descrizione |
| --- | --- | --- |
| `/api/v1/health` | `GET` | Stato servizio, versione e policy zero-retention |
| `/api/v1/inspect` | `POST` | Ispeziona `{ "text": "...", "reportNonStandardSpaces": true }` (max 256 KB) |
| `/api/v1/sanitize` | `POST` | Sanifica `{ "text": "...", "options": { "normalizeHomoglyphs": false } }` |
| `/mcp` | `POST` | Server MCP Streamable HTTP (JSON-RPC 2.0) con tool `inspect_text` e `sanitize_text` |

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

## Deploy su Cloudflare Workers

```bash
pnpm build
pnpm --filter @incolla/worker deploy
```

---

Realizzato da [WebMarkeThink.it](https://www.webmarkethink.it)
