import { CORE_VERSION, inspectText, sanitizeText, type SanitizeOptions } from '@incolla/core';
import { handleMcpRequest } from './mcp.js';
import {
  InvalidJsonError,
  MAX_PAYLOAD_BYTES,
  PayloadTooLargeError,
  apiCorsHeaders,
  jsonResponse,
  readJsonWithLimit,
  securityHeaders,
} from './security.js';

export interface Env {
  ASSETS?: Fetcher;
}

interface InspectBody {
  text?: unknown;
  reportNonStandardSpaces?: unknown;
}

interface SanitizeBody {
  text?: unknown;
  options?: SanitizeOptions;
}

function logMetric(event: string, meta: Record<string, string | number | boolean>): void {
  // Zero-retention structured JSON telemetry: NEVER logs user text or payloads
  console.log(JSON.stringify({ service: 'incolla-it', event, ...meta }));
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    // 1. MCP Server endpoint (Streamable HTTP)
    if (pathname === '/mcp') {
      const res = await handleMcpRequest(request);
      logMetric('mcp_request', { method: request.method, status: res.status });
      return res;
    }

    // 2. REST API CORS preflight
    if (pathname.startsWith('/api/') && request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...apiCorsHeaders(), ...securityHeaders(true) },
      });
    }

    // 3. Health endpoint
    if (pathname === '/api/v1/health' && request.method === 'GET') {
      return jsonResponse({
        service: 'incolla.it',
        status: 'ok',
        version: CORE_VERSION,
        zeroRetention: true,
        maxPayloadBytes: MAX_PAYLOAD_BYTES,
        endpoints: {
          inspect: 'POST /api/v1/inspect',
          sanitize: 'POST /api/v1/sanitize',
          mcp: 'POST /mcp',
        },
      });
    }

    // 4. Inspect endpoint
    if (pathname === '/api/v1/inspect') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405, { Allow: 'POST, OPTIONS' });
      }
      try {
        const body = await readJsonWithLimit<InspectBody>(request);
        if (!body || typeof body !== 'object' || typeof body.text !== 'string') {
          return jsonResponse({ error: 'Field "text" (string) is required.' }, 400);
        }
        const reportNonStandardSpaces =
          typeof body.reportNonStandardSpaces === 'boolean' ? body.reportNonStandardSpaces : true;

        const result = inspectText(body.text, { reportNonStandardSpaces });
        logMetric('api_inspect', {
          status: 200,
          inputLength: body.text.length,
          riskLevel: result.riskLevel,
          findingCount: result.findings.length,
        });
        return jsonResponse(result, 200);
      } catch (err) {
        if (err instanceof PayloadTooLargeError) {
          return jsonResponse({ error: err.message }, 413);
        }
        if (err instanceof InvalidJsonError || err instanceof RangeError) {
          return jsonResponse({ error: err.message }, 400);
        }
        return jsonResponse({ error: 'Internal inspection error.' }, 500);
      }
    }

    // 5. Sanitize endpoint
    if (pathname === '/api/v1/sanitize') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405, { Allow: 'POST, OPTIONS' });
      }
      try {
        const body = await readJsonWithLimit<SanitizeBody>(request);
        if (!body || typeof body !== 'object' || typeof body.text !== 'string') {
          return jsonResponse({ error: 'Field "text" (string) is required.' }, 400);
        }
        const safeOpts: SanitizeOptions = {};
        if (body.options && typeof body.options === 'object') {
          const o = body.options;
          if (typeof o.removeUnicodeTags === 'boolean') safeOpts.removeUnicodeTags = o.removeUnicodeTags;
          if (typeof o.removeVariationSelectors === 'boolean') safeOpts.removeVariationSelectors = o.removeVariationSelectors;
          if (typeof o.removeZeroWidth === 'boolean') safeOpts.removeZeroWidth = o.removeZeroWidth;
          if (typeof o.removeBidiControls === 'boolean') safeOpts.removeBidiControls = o.removeBidiControls;
          if (typeof o.removeAnsiEscapes === 'boolean') safeOpts.removeAnsiEscapes = o.removeAnsiEscapes;
          if (typeof o.removeControlChars === 'boolean') safeOpts.removeControlChars = o.removeControlChars;
          if (typeof o.normalizeSpaces === 'boolean') safeOpts.normalizeSpaces = o.normalizeSpaces;
          if (typeof o.normalizeHomoglyphs === 'boolean') safeOpts.normalizeHomoglyphs = o.normalizeHomoglyphs;
        }
        const result = sanitizeText(body.text, safeOpts);
        logMetric('api_sanitize', {
          status: 200,
          inputLength: body.text.length,
          removedCount: result.removedCount,
          replacedCount: result.replacedCount,
        });
        return jsonResponse(result, 200);
      } catch (err) {
        if (err instanceof PayloadTooLargeError) {
          return jsonResponse({ error: err.message }, 413);
        }
        if (err instanceof InvalidJsonError) {
          return jsonResponse({ error: err.message }, 400);
        }
        return jsonResponse({ error: 'Internal sanitization error.' }, 500);
      }
    }

    // 6. Unknown /api/* route
    if (pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Endpoint not found.' }, 404);
    }

    // 7. Static web portal assets with strict security headers
    if (env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      const headers = new Headers(assetRes.headers);
      const sec = securityHeaders(false);
      for (const [k, v] of Object.entries(sec)) {
        if (!headers.has(k)) {
          headers.set(k, v);
        }
      }
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }

    return jsonResponse({ error: 'Not found.' }, 404);
  },
};
