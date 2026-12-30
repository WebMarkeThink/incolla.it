# Security Policy

## Reporting a Vulnerability or Detection Bypass

**incolla.it** is maintained by **Caput Mundi Italia s.r.l.** ([WebMarkeThink.it](https://www.webmarkethink.it)).

If you discover a security vulnerability in the web portal, Cloudflare Worker REST API, MCP Server, or a novel hidden-text / Unicode / prompt-injection bypass in `@incolla/core`:

- **Do not** open a public GitHub issue for exploitable vulnerabilities.
- Send a responsible disclosure report to: **privacy@caputmundi.eu** (subject: `[SECURITY] incolla.it`).
- Include a minimal reproduction snippet or PoC and expected vs actual behavior.

## Security Guarantees

- **Zero-Cookie & Zero-Retention**: Web portal inspection of pasted text and local files (`.eml`, `.docx`, `.odt`, `.pdf`, `.doc`, `.html`) runs 100% client-side in browser memory.
- **Stateless API / MCP**: The Cloudflare Worker enforces a `256 KB` streaming body limit, sets `Cache-Control: no-store`, and never logs inspected payloads.
- **Hardened Frontend**: Strict `'self'` CSP, 100% self-hosted `.woff2` fonts, and zero `innerHTML` / `eval` sinks.
