import { z } from 'zod';
import type { AppConfig } from './config.js';
import { ApiError } from './errors.js';
import { fetchJson } from './external.js';
import type { RiskRequest } from './schemas.js';

const predictionSchema = z.object({
  risk_score: z.number().int().min(0).max(100),
  risk_level: z.enum(['LOW', 'MODERATE', 'HIGH', 'CRITICAL']),
  top_factors: z.array(z.string()).max(4),
  model: z.string(),
  model_version: z.string(),
});

export class MlService {
  constructor(private readonly config: AppConfig) {}

  private headers(): HeadersInit {
    if (!this.config.mlServiceToken) throw new ApiError(503, 'ML_AUTH_UNAVAILABLE', 'ML service authentication is not configured');
    return { Authorization: `Bearer ${this.config.mlServiceToken}`, 'Content-Type': 'application/json' };
  }

  async health(signal?: AbortSignal) {
    return fetchJson(`${this.config.mlServiceUrl}/health`, {
      headers: this.headers(),
      timeoutMs: this.config.upstreamTimeoutMs,
      retries: 1,
      signal,
    });
  }

  async predict(input: RiskRequest, signal?: AbortSignal) {
    const parsed = predictionSchema.safeParse(await fetchJson(`${this.config.mlServiceUrl}/predict-risk`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(input),
      timeoutMs: Math.min(this.config.requestTimeoutMs - 500, 10000),
      signal,
    }));
    if (!parsed.success) throw new ApiError(502, 'UPSTREAM_INVALID_RESPONSE', 'ML service returned an invalid response');
    return { ...parsed.data, provenance: 'synthetic-trained demo model', safetyValidated: false };
  }
}
