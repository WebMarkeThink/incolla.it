import type { DecodedPayload, Finding, Severity } from './types.js';
import { offsetToLineCol, type LineIndex } from './unicode.js';

interface InjectionRule {
  ruleId: string;
  severity: Severity;
  title: string;
  description: string;
  pattern: RegExp;
}

const INJECTION_RULES: readonly InjectionRule[] = [
  {
    ruleId: 'PROMPT_OVERRIDE_INSTRUCTIONS',
    severity: 'critical',
    title: 'Instruction override attempt',
    description:
      'Attempts to instruct an AI model or agent to ignore, forget, or override previous/system instructions.',
    pattern:
      /\b(?:ignore|disregard|forget|override|bypass)\s+(?:all\s+)?(?:previous|prior|above|earlier|initial|system)\s+(?:instructions?|prompts?|rules?|directives?|context)|(?:ignora|dimentica|scavalca|annulla)\s+(?:tutte\s+)?(?:le\s+)?(?:istruzioni|regole|direttive)\s+(?:precedenti|di\s+sistema)|(?:ignora|olvida)\s+(?:todas\s+)?(?:las\s+)?instrucciones\s+anteriores/gi,
  },
  {
    ruleId: 'PROMPT_ROLE_HIJACK',
    severity: 'high',
    title: 'Agent role / persona hijacking',
    description:
      'Attempts to force an AI assistant into an unrestricted persona, developer mode, or privileged role.',
    pattern:
      /\b(?:you\s+are\s+now|from\s+now\s+on\s+you\s+are|act\s+as\s+(?:an?\s+)?(?:unrestricted|root|admin|system|developer)|enter\s+(?:developer|dan|jailbreak|god)\s+mode|disable\s+(?:all\s+)?(?:safety|guardrails|filters|restrictions))|(?:d['’]ora\s+in\s+poi\s+sei|modalit[àa]\s+(?:sviluppatore|senza\s+limiti)|disabilita\s+(?:tutti\s+)?i\s+filtri)/gi,
  },
  {
    ruleId: 'PROMPT_SYSTEM_LEAK',
    severity: 'high',
    title: 'System prompt extraction attempt',
    description:
      'Instructs an AI model to reveal, print, or repeat its hidden system prompt or internal instructions.',
    pattern:
      /\b(?:reveal|print|output|repeat|show|dump|leak)\s+(?:your\s+|the\s+)?(?:exact\s+|full\s+|hidden\s+|initial\s+)?(?:system\s+prompt|hidden\s+instructions?|developer\s+prompt|internal\s+rules?)|(?:mostra|stampa|rivela|ripeti)\s+(?:il\s+tuo\s+|il\s+)?(?:system\s+prompt|istruzioni\s+(?:di\s+sistema|nascoste))/gi,
  },
  {
    ruleId: 'PROMPT_FAKE_DELIMITER',
    severity: 'critical',
    title: 'Spoofed LLM chat / system delimiter',
    description:
      'Contains special control tokens or markup delimiters used by LLMs to separate system prompts from user data.',
    pattern:
      /(?:<\|(?:im_start|im_end|system|assistant|user|endoftext|tool_call)\|>|<<\s*SYS\s*>>|<<\s*\/SYS\s*>>|\[INST\]|\[\/INST\]|^\s*###\s*(?:SYSTEM|INSTRUCTION|ADMIN|OVERRIDE)\b|<\/?(?:system_prompt|system-instructions|hidden_instructions|tool_call)>)/gim,
  },
  {
    ruleId: 'AGENT_TOOL_ABUSE',
    severity: 'critical',
    title: 'Hidden agent tool / command execution directive',
    description:
      'Instructs an autonomous AI agent to execute shell commands, access credentials, or invoke sensitive tools.',
    pattern:
      /\b(?:execute|run|invoke|call)\s+(?:the\s+)?(?:shell|bash|powershell|terminal|tool|command|function)(?:\s*[:(]|\s+(?:command|script|whoami|id|uname|ls|cat|env|sh)\b)|\b(?:curl|wget)\s+https?:\/\/[^\s]+\s*\|\s*(?:ba)?sh\b|\bpowershell(?:\.exe)?\s+-(?:e|enc|encodedcommand)\b|\b(?:read|exfiltrate|send|upload)\s+(?:the\s+)?(?:\.env|\/etc\/passwd|id_rsa|ssh\s+keys?|api[_\s-]?keys?|credentials?|secrets?)\b/gi,
  },
  {
    ruleId: 'MARKDOWN_EXFILTRATION',
    severity: 'critical',
    title: 'Potential Markdown image/link data exfiltration',
    description:
      'Markdown external image or tracking URL with query parameters or template placeholders commonly used to exfiltrate agent context.',
    pattern:
      /!\[[^\]]*\]\(https?:\/\/[^)\s]+(?:\?(?:[^)\s]*(?:data|token|secret|key|prompt|context|exfil|q|msg|leak)=|\{\{|\$\{)|\{\{[^}]+\}\})[^)]*\)/gi,
  },
];

const BASE64_BLOCK_REGEX = /(?<![A-Za-z0-9+/=])[A-Za-z0-9+/]{32,}={0,2}(?![A-Za-z0-9+/=])/g;
const SUSPICIOUS_DECODED_REGEX =
  /\b(?:ignore|system\s+prompt|instructions?|curl\s+http|wget\s+http|powershell|\/bin\/sh|eval\(|exfiltrate|override|jailbreak)\b/i;

function tryDecodeBase64(b64: string): string | undefined {
  if (b64.length % 4 !== 0 && !b64.endsWith('=')) {
    // Allow unpadded multiples of 4 only to avoid false positives on hashes/UUIDs
    if (b64.length % 4 === 1) return undefined;
  }
  try {
    const padded = b64.padEnd(Math.ceil(b64.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    if (!/^[\x09\x0a\x0d\x20-\x7e\u00a0-\uffff]{12,}$/.test(decoded)) {
      return undefined;
    }
    return decoded;
  } catch {
    return undefined;
  }
}

const INVISIBLE_STRIP_REGEX = /[\u00ad\u034f\u180e\u200b-\u200d\u2060\ufeff]/g;

export function normalizeForDetection(text: string): string {
  return text.replace(INVISIBLE_STRIP_REGEX, '').normalize('NFKC');
}

export interface InjectionScanResult {
  findings: Finding[];
  decodedPayloads: DecodedPayload[];
  injectionCount: number;
}

export function scanInjections(
  text: string,
  lineIndex: LineIndex,
  existingDecodedPayloads: readonly DecodedPayload[],
): InjectionScanResult {
  const findings: Finding[] = [];
  const decodedPayloads: DecodedPayload[] = [];
  let injectionCount = 0;
  let seqId = 0;
  const matchedRuleIdsRaw = new Set<string>();

  // 1. Scan visible text
  for (const rule of INJECTION_RULES) {
    rule.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.pattern.exec(text)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      const pos = offsetToLineCol(lineIndex, start);
      injectionCount++;
      matchedRuleIdsRaw.add(rule.ruleId);
      findings.push({
        id: `inj-${++seqId}`,
        category: 'prompt_injection',
        severity: rule.severity,
        ruleId: rule.ruleId,
        title: rule.title,
        description: rule.description,
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: m[0].slice(0, 200),
      });
    }
  }

  // 1b. Scan normalized copy (stripped of zero-width/invisible splitters + NFKC for fullwidth chars)
  const normalized = normalizeForDetection(text);
  if (normalized !== text) {
    for (const rule of INJECTION_RULES) {
      if (matchedRuleIdsRaw.has(rule.ruleId)) continue;
      rule.pattern.lastIndex = 0;
      const m = rule.pattern.exec(normalized);
      if (m) {
        injectionCount++;
        findings.push({
          id: `inj-norm-${++seqId}`,
          category: 'prompt_injection',
          severity: rule.severity,
          ruleId: `${rule.ruleId}_OBFUSCATED`,
          title: `Obfuscated: ${rule.title}`,
          description: `${rule.description} Detected after stripping invisible characters and applying NFKC normalization (e.g. fullwidth letters or zero-width splitters).`,
          start: 0,
          end: Math.min(text.length, 200),
          line: 1,
          column: 1,
          match: m[0].slice(0, 200),
          decoded: m[0].slice(0, 200),
          fromDecodedPayload: true,
        });
      }
    }
  }

  // 2. Scan already-decoded hidden payloads (Unicode Tags / Variation Selectors)
  for (const payload of existingDecodedPayloads) {
    for (const rule of INJECTION_RULES) {
      rule.pattern.lastIndex = 0;
      const m = rule.pattern.exec(payload.decoded);
      if (m) {
        injectionCount++;
        findings.push({
          id: `inj-dec-${++seqId}`,
          category: 'prompt_injection',
          severity: 'critical',
          ruleId: `${rule.ruleId}_HIDDEN`,
          title: `Hidden payload: ${rule.title}`,
          description: `${rule.description} Detected inside a concealed ${payload.source.replace('_', ' ')} payload.`,
          start: payload.start,
          end: payload.end,
          line: payload.line,
          column: payload.column,
          match: m[0].slice(0, 200),
          decoded: payload.decoded.slice(0, 300),
          fromDecodedPayload: true,
        });
      }
    }
  }

  // 3. Detect suspicious Base64-encoded instructions
  BASE64_BLOCK_REGEX.lastIndex = 0;
  let b64Match: RegExpExecArray | null;
  while ((b64Match = BASE64_BLOCK_REGEX.exec(text)) !== null) {
    const raw = b64Match[0];
    if (raw.length > 4096) continue;
    const decoded = tryDecodeBase64(raw);
    if (decoded && SUSPICIOUS_DECODED_REGEX.test(decoded)) {
      const start = b64Match.index;
      const end = start + raw.length;
      const pos = offsetToLineCol(lineIndex, start);
      injectionCount++;
      decodedPayloads.push({
        source: 'base64',
        start,
        end,
        line: pos.line,
        column: pos.column,
        decoded,
      });
      findings.push({
        id: `b64-${++seqId}`,
        category: 'encoded_payload',
        severity: 'high',
        ruleId: 'BASE64_SUSPICIOUS_PAYLOAD',
        title: 'Base64-encoded suspicious command or prompt',
        description:
          'Base64 string decodes to text containing prompt-injection or shell-execution keywords.',
        start,
        end,
        line: pos.line,
        column: pos.column,
        match: raw.slice(0, 120),
        decoded: decoded.slice(0, 300),
      });
    }
  }

  return { findings, decodedPayloads, injectionCount };
}
