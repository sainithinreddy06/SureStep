import { z } from 'zod';

const optionalSecret = z.preprocess(value => typeof value === 'string' && value.trim() === '' ? undefined : value, z.string().min(1).optional());
const optionalLongSecret = z.preprocess(value => typeof value === 'string' && value.trim() === '' ? undefined : value, z.string().min(24).optional());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CORS_ALLOWED_ORIGINS: z.string().default('http://localhost:5173'),
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
  REQUIRE_HTTPS: z.enum(['true', 'false']).optional(),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120000).default(25000),
  UPSTREAM_TIMEOUT_MS: z.coerce.number().int().min(500).max(30000).default(6000),
  ML_SERVICE_URL: z.string().url().default('http://127.0.0.1:8000'),
  ML_SERVICE_TOKEN: optionalLongSecret,
  GEMINI_API_KEY: optionalSecret,
  FIREBASE_PROJECT_ID: optionalSecret,
  FIREBASE_SERVICE_ACCOUNT_JSON: optionalSecret,
  SESSION_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(365),
  HAZARD_RETENTION_DAYS: z.coerce.number().int().min(1).max(3650).default(90),
});

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  corsOrigins: string[];
  trustProxy: boolean;
  requireHttps: boolean;
  requestTimeoutMs: number;
  upstreamTimeoutMs: number;
  mlServiceUrl: string;
  mlServiceToken?: string;
  geminiApiKey?: string;
  firebaseProjectId?: string;
  firebaseServiceAccountJson?: string;
  sessionRetentionDays: number;
  hazardRetentionDays: number;
}

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const env = envSchema.parse(source);
  const corsOrigins = [...new Set(env.CORS_ALLOWED_ORIGINS.split(',').map(value => value.trim()).filter(Boolean))];
  if (env.NODE_ENV === 'production' && !env.ML_SERVICE_URL.startsWith('https://')) {
    throw new Error('ML_SERVICE_URL must use HTTPS in production');
  }

  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    corsOrigins,
    trustProxy: env.TRUST_PROXY === 'true',
    requireHttps: env.REQUIRE_HTTPS ? env.REQUIRE_HTTPS === 'true' : env.NODE_ENV === 'production',
    requestTimeoutMs: env.REQUEST_TIMEOUT_MS,
    upstreamTimeoutMs: env.UPSTREAM_TIMEOUT_MS,
    mlServiceUrl: env.ML_SERVICE_URL.replace(/\/$/, ''),
    mlServiceToken: env.ML_SERVICE_TOKEN,
    geminiApiKey: env.GEMINI_API_KEY,
    firebaseProjectId: env.FIREBASE_PROJECT_ID,
    firebaseServiceAccountJson: env.FIREBASE_SERVICE_ACCOUNT_JSON,
    sessionRetentionDays: env.SESSION_RETENTION_DAYS,
    hazardRetentionDays: env.HAZARD_RETENTION_DAYS,
  };
}
