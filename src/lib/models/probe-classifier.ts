import { STORAGE_LIMITS } from '@/config/limits';
import { ProbeResult } from './types';

const SECRET_PATTERNS = [
  /sk-[a-zA-Z0-9_-]{16,}/g,
  /sk-ant-[a-zA-Z0-9_-]{16,}/g,
  /sk-or-[a-zA-Z0-9_-]{16,}/g,
  /AIza[0-9A-Za-z_-]{20,}/g,
  /gsk_[0-9A-Za-z_-]{20,}/g,
  /Bearer\s+[a-zA-Z0-9._-]{16,}/gi,
];

/**
 * Strips any accidental API keys or tokens from provider error messages before storing or returning.
 */
export function sanitizeProviderError(message: string): string {
  if (!message) return 'Unknown provider error.';
  let clean = message;
  for (const pat of SECRET_PATTERNS) {
    clean = clean.replace(pat, '[REDACTED]');
  }
  return clean.slice(0, 300);
}

/**
 * Reads JSON from a Response while enforcing a maximum byte size limit.
 */
export async function readJsonWithSizeLimit<T = any>(
  res: Response,
  maxBytes: number = STORAGE_LIMITS.MODEL_MANAGER.MAX_LIST_RESPONSE_BYTES
): Promise<T> {
  const contentLength = res.headers.get('content-length');
  if (contentLength && Number(contentLength) > maxBytes) {
    throw new Error(`Provider response exceeded maximum allowed size (${Math.round(maxBytes / (1024 * 1024))} MB).`);
  }

  const text = await res.text();
  if (Buffer.byteLength(text, 'utf8') > maxBytes) {
    throw new Error(`Provider response exceeded maximum allowed size (${Math.round(maxBytes / (1024 * 1024))} MB).`);
  }

  return JSON.parse(text) as T;
}

/**
 * Retries transient 5xx / network errors up to `maxRetries` times with exponential backoff.
 */
export async function fetchWithRetry(
  url: string,
  init: RequestInit,
  options: { maxRetries?: number; timeoutMs?: number; fetcher?: typeof fetch } = {}
): Promise<Response> {
  const maxRetries = options.maxRetries ?? 2;
  const timeoutMs = options.timeoutMs ?? 15000;
  const fetcher = options.fetcher ?? fetch;

  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetcher(url, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.status >= 500 && attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Network request failed');
}

/**
 * Classifies an HTTP status + error message from a probe request into working / rate_limited / not_available / error.
 */
export function classifyProbeResponse(
  httpStatus: number,
  rawMessage: string,
  latencyMs?: number
): ProbeResult {
  const cleanMsg = sanitizeProviderError(rawMessage);
  const lower = cleanMsg.toLowerCase();

  if (httpStatus >= 200 && httpStatus < 300) {
    return {
      status: 'working',
      detail: 'Test request succeeded.',
      httpStatus,
      latencyMs,
    };
  }

  // Quota limit 0 or explicit permission/billing restriction -> not_available (check before 429)
  if (
    lower.includes('limit: 0') ||
    lower.includes('limit 0') ||
    lower.includes('quota exceeded: 0') ||
    lower.includes('not available on your') ||
    lower.includes('does not have access') ||
    lower.includes('not enabled for') ||
    lower.includes('billing') ||
    lower.includes('upgrade your plan')
  ) {
    return {
      status: 'not_available',
      detail: 'Not available on this key, probably needs a paid plan or access.',
      httpStatus,
      latencyMs,
    };
  }

  if (
    httpStatus === 429 ||
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota')
  ) {
    return {
      status: 'rate_limited',
      detail: 'Rate limited or quota reached — try again later.',
      httpStatus,
      latencyMs,
      shouldPauseBatch: true,
    };
  }

  if (
    httpStatus === 403 ||
    httpStatus === 404 ||
    lower.includes('permission denied') ||
    lower.includes('model not found') ||
    lower.includes('not_found') ||
    lower.includes('does not exist')
  ) {
    return {
      status: 'not_available',
      detail: 'Not available on this key, probably needs a paid plan or access.',
      httpStatus,
      latencyMs,
    };
  }

  if (httpStatus === 401) {
    return {
      status: 'error',
      detail: 'Authentication failed (401). Please check or reconnect your API key.',
      httpStatus,
      latencyMs,
    };
  }

  return {
    status: 'error',
    detail: cleanMsg || `Provider returned HTTP ${httpStatus}.`,
    httpStatus,
    latencyMs,
  };
}

/**
 * Classifies a thrown exception (e.g., TimeoutError, network failure) during probing.
 */
export function classifyProbeException(err: unknown, latencyMs?: number): ProbeResult {
  const msg = err instanceof Error ? err.message : String(err);
  const name = err instanceof Error ? err.name : '';
  if (name === 'TimeoutError' || msg.toLowerCase().includes('timeout') || msg.toLowerCase().includes('aborted')) {
    return {
      status: 'error',
      detail: 'Probe request timed out.',
      latencyMs,
    };
  }
  return {
    status: 'error',
    detail: sanitizeProviderError(msg),
    latencyMs,
  };
}

export function defaultCapabilities() {
  return {
    text: true,
    vision: false,
    audio_input: false,
    audio_output: false,
    structured_output: false,
    tool_use: false,
    reasoning: false,
    streaming: true,
  };
}
