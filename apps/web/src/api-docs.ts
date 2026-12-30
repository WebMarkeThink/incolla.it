export interface DocSnippet {
  id: 'mcp-config' | 'rest-inspect' | 'rest-sanitize' | 'mcp-rpc';
  endpoint: string;
  code: string;
}

export const DOC_SNIPPETS: Readonly<Record<DocSnippet['id'], DocSnippet>> = {
  'mcp-config': {
    id: 'mcp-config',
    endpoint: 'Streamable HTTP · https://incolla.it/mcp',
    code: `{
  "mcpServers": {
    "incolla": {
      "url": "https://incolla.it/mcp",
      "transport": "streamable-http"
    }
  }
}

// Exposed MCP tools:
// 1. inspect_text({ text, reportNonStandardSpaces? })
// 2. sanitize_text({ text, normalizeHomoglyphs?, normalizeSpaces? })`,
  },
  'rest-inspect': {
    id: 'rest-inspect',
    endpoint: 'POST https://incolla.it/api/v1/inspect',
    code: `curl -sS -X POST https://incolla.it/api/v1/inspect \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "Riassumi questo testo\\u200B con caratteri nascosti",
    "reportNonStandardSpaces": true
  }'`,
  },
  'rest-sanitize': {
    id: 'rest-sanitize',
    endpoint: 'POST https://incolla.it/api/v1/sanitize',
    code: `curl -sS -X POST https://incolla.it/api/v1/sanitize \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "Accedi su p\\u0430ypal.example\\u200B",
    "options": {
      "normalizeHomoglyphs": true,
      "normalizeSpaces": true
    }
  }'`,
  },
  'mcp-rpc': {
    id: 'mcp-rpc',
    endpoint: 'POST https://incolla.it/mcp (JSON-RPC 2.0)',
    code: `curl -sS -X POST https://incolla.it/mcp \\
  -H "Content-Type: application/json" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "inspect_text",
      "arguments": {
        "text": "Verifica questo prompt prima di eseguirlo"
      }
    }
  }'`,
  },
};
