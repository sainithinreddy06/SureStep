import { ApiError } from './errors.js';

interface FetchJsonOptions extends RequestInit {
  timeoutMs: number;
  retries?: number;
  signal?: AbortSignal;
}

function retryable(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

export async function fetchJson(url: string, options: FetchJsonOptions): Promise<unknown> {
  const { timeoutMs, retries = 0, signal, ...init } = options;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const timeoutSignal = AbortSignal.timeout(timeoutMs);
    const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
    try {
      const response = await fetch(url, { ...init, signal: combined });
      if (!response.ok) {
        if (attempt < retries && retryable(response.status)) continue;
        throw new ApiError(response.status === 429 ? 503 : 502, 'UPSTREAM_ERROR', 'An upstream service is unavailable');
      }
      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) throw new ApiError(502, 'UPSTREAM_INVALID_RESPONSE', 'An upstream service returned an invalid response');
      return await response.json();
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (signal?.aborted) throw new ApiError(499, 'REQUEST_CANCELLED', 'The request was cancelled');
      if (attempt >= retries) throw new ApiError(504, 'UPSTREAM_TIMEOUT', 'An upstream service timed out');
    }
  }
  throw new ApiError(502, 'UPSTREAM_ERROR', 'An upstream service is unavailable');
}
