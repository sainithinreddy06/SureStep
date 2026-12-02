import crypto from 'node:crypto';
import cors from 'cors';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import type { AppConfig } from './config.js';
import { ApiError } from './errors.js';
import type { AuthVerifier } from './firebase.js';

export const requestContext: RequestHandler = (req, res, next) => {
  const supplied = req.header('x-request-id');
  res.locals.requestId = supplied && /^[A-Za-z0-9._-]{8,128}$/.test(supplied) ? supplied : crypto.randomUUID();
  res.setHeader('x-request-id', res.locals.requestId);
  next();
};

export function securityMiddleware(config: AppConfig): RequestHandler[] {
  const allowed = new Set(config.corsOrigins);
  return [
    helmet({ contentSecurityPolicy: false }),
    cors({
      credentials: false,
      methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Authorization', 'Content-Type', 'X-Request-Id'],
      origin(origin, callback) {
        if (!origin || allowed.has(origin)) return callback(null, true);
        callback(new ApiError(403, 'ORIGIN_NOT_ALLOWED', 'Request origin is not allowed'));
      },
    }),
    (req, _res, next) => {
      if (config.requireHttps && req.protocol !== 'https') {
        return next(new ApiError(400, 'HTTPS_REQUIRED', 'HTTPS is required'));
      }
      next();
    },
  ];
}

export function requestTimeout(timeoutMs: number): RequestHandler {
  return (req, res, next) => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort(new Error('request timeout'));
      if (!res.headersSent) next(new ApiError(504, 'REQUEST_TIMEOUT', 'The request timed out'));
    }, timeoutMs);
    req.on('aborted', () => controller.abort(new Error('client aborted request')));
    res.on('close', () => {
      clearTimeout(timer);
      if (!res.writableEnded) controller.abort(new Error('connection closed'));
    });
    res.on('finish', () => clearTimeout(timer));
    req.cancellationSignal = controller.signal;
    next();
  };
}

function clientKey(req: Request): string {
  return req.auth?.uid ?? ipKeyGenerator(req.ip || 'unknown');
}

export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: clientKey,
  handler: (_req, _res, next) => next(new ApiError(429, 'RATE_LIMITED', 'Too many requests; try again later')),
});

export const providerRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  keyGenerator: clientKey,
  handler: (_req, _res, next) => next(new ApiError(429, 'PROVIDER_QUOTA_EXCEEDED', 'Provider request quota exceeded; try again later')),
});

export function requireAuth(verifier: AuthVerifier | null): RequestHandler {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!verifier) throw new ApiError(503, 'AUTH_UNAVAILABLE', 'Authentication service is unavailable');
      const header = req.header('authorization');
      const match = /^Bearer ([A-Za-z0-9._~-]+)$/.exec(header ?? '');
      if (!match) throw new ApiError(401, 'AUTH_REQUIRED', 'A Firebase ID token is required');
      req.auth = await verifier.verify(match[1]);
      next();
    } catch (error) {
      if (error instanceof ApiError) return next(error);
      next(new ApiError(401, 'INVALID_TOKEN', 'The authentication token is invalid, expired, or revoked'));
    }
  };
}
