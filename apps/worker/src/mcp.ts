import { CORE_VERSION, inspectText, sanitizeText, type SanitizeOptions } from '@incolla/core';
import {
  InvalidJsonError,
  PayloadTooLargeError,
  apiCorsHeaders,
  jsonResponse,
  readJsonWithLimit,
  securityHeaders,
} from './security.js';

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

const MCP_PROTOCOL_VERSION = '2025-03-26';

const MCP_TOOLS = [
  {
    name: 'inspect_text',
    description:
      'Inspects untrusted text for hidden Unicode characters, Unicode Tag ASCII smuggling, Variation Selector smuggling, Bidi Trojan Source overrides, mixed-script homoglyphs, ANSI escapes, and AI prompt injection patterns. Stateless & zero-retention.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The untrusted text to inspect (max 256 KB).',
        },
        reportNonStandardSpaces: {
          type: 'boolean',
          description: 'Whether to include non-standard whitespace (e.g. NBSP) as info findings. Defaults to true.',
        },
      },
      required: ['text'],
      additionalProperties: false,
    },
  },
  {
    name: 'sanitize_text',
    description:
      'Removes hidden Unicode tags, variation selector smuggling runs, zero-width characters, Bidi overrides, ANSI escapes, and control characters from text, returning the clean text and removal statistics.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to sanitize (max 256 KB).',
        },
        normalizeHomoglyphs: {
          type: 'boolean',
          description: 'Also replace Cyrillic/Greek homoglyphs with Latin equivalents. Defaults to false.',
        },
        normalizeSpaces: {
          type: 'boolean',
          description: 'Normalize non-standard spaces (e.g. NBSP) to standard ASCII spaces. Defaults to true.',
        },
      },
      required: ['text'],
      additionalProperties: false,
    },
  },
] as const;

function rpcSuccess(id: string | number | null, result: unknown): Response {
  return jsonResponse({ jsonrpc: '2.0', id, result }, 200);
}

function rpcError(
  id: string | number | null,
  code: number,
  message: string,
  httpStatus = 200,
): Response {
  return jsonResponse({ jsonrpc: '2.0', id, error: { code, message } }, httpStatus);
}

export async function handleMcpRequest(request: Request): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { ...apiCorsHeaders(), ...securityHeaders(true) },
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      {
        error: 'Method not allowed. Use POST with JSON-RPC 2.0 for stateless Streamable HTTP MCP.',
      },
      405,
      { Allow: 'POST, OPTIONS' },
    );
  }

  let payload: JsonRpcRequest;
  try {
    payload = await readJsonWithLimit<JsonRpcRequest>(request);
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return rpcError(null, -32000, err.message, 413);
    }
    if (err instanceof InvalidJsonError) {
      return rpcError(null, -32700, 'Parse error: invalid JSON', 400);
    }
    return rpcError(null, -32603, 'Internal error', 500);
  }

  if (!payload || typeof payload !== 'object' || payload.jsonrpc !== '2.0' || typeof payload.method !== 'string') {
    return rpcError(payload?.id ?? null, -32600, 'Invalid JSON-RPC 2.0 request', 400);
  }

  const id = payload.id ?? null;

  // Notifications have no id and expect 202 Accepted
  if (payload.method === 'notifications/initialized' || payload.method.startsWith('notifications/')) {
    return new Response(null, {
      status: 202,
      headers: { ...apiCorsHeaders(), ...securityHeaders(true) },
    });
  }

  switch (payload.method) {
    case 'initialize':
      return rpcSuccess(id, {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false },
        },
        serverInfo: {
          name: 'incolla-it',
          version: CORE_VERSION,
        },
      });

    case 'ping':
      return rpcSuccess(id, {});

    case 'tools/list':
      return rpcSuccess(id, { tools: MCP_TOOLS });

    case 'tools/call': {
      const params = payload.params;
      if (!params || typeof params !== 'object') {
        return rpcError(id, -32602, 'Invalid params for tools/call');
      }
      const toolName = params.name;
      const args = (params.arguments ?? {}) as Record<string, unknown>;

      if (toolName === 'inspect_text') {
        if (typeof args.text !== 'string') {
          return rpcError(id, -32602, 'Argument "text" must be a string.');
        }
        const reportNonStandardSpaces =
          typeof args.reportNonStandardSpaces === 'boolean' ? args.reportNonStandardSpaces : true;
        try {
          const result = inspectText(args.text, { reportNonStandardSpaces });
          return rpcSuccess(id, {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result, null, 2),
              },
            ],
            structuredContent: result,
            isError: false,
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Inspection failed';
          return rpcSuccess(id, {
            content: [{ type: 'text', text: msg }],
            isError: true,
          });
        }
      }

      if (toolName === 'sanitize_text') {
        if (typeof args.text !== 'string') {
          return rpcError(id, -32602, 'Argument "text" must be a string.');
        }
        const opts: SanitizeOptions = {
          normalizeHomoglyphs:
            typeof args.normalizeHomoglyphs === 'boolean' ? args.normalizeHomoglyphs : false,
          normalizeSpaces:
            typeof args.normalizeSpaces === 'boolean' ? args.normalizeSpaces : true,
        };
        const result = sanitizeText(args.text, opts);
        return rpcSuccess(id, {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
          structuredContent: result,
          isError: false,
        });
      }

      return rpcError(id, -32602, `Unknown tool: ${String(toolName)}`);
    }

    default:
      return rpcError(id, -32601, `Method not found: ${payload.method}`);
  }
}
