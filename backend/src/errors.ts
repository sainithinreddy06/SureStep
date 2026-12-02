import type { ErrorRequestHandler, RequestHandler, Response } from 'express';
import { ZodError } from 'zod';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}

export function sendSuccess(res: Response, data: unknown, status = 200): void {
  if (res.headersSent) return;
  res.status(status).json({
    success: true,
    data,
    meta: { apiVersion: 'v1', requestId: res.locals.requestId },
  });
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new ApiError(404, 'NOT_FOUND', `No API route matches ${req.method} ${req.path}`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (res.headersSent) return;
  let apiError: ApiError;
  if (error instanceof ApiError) {
    apiError = error;
  } else if (error instanceof ZodError) {
    apiError = new ApiError(400, 'VALIDATION_ERROR', 'Request validation failed', error.flatten());
  } else if (error?.type === 'entity.too.large') {
    apiError = new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request body exceeds the endpoint limit');
  } else if (error instanceof SyntaxError && 'body' in error) {
    apiError = new ApiError(400, 'INVALID_JSON', 'Request body must contain valid JSON');
  } else {
    apiError = new ApiError(500, 'INTERNAL_ERROR', 'The server could not complete the request');
  }

  if (apiError.status >= 500) {
    console.error(JSON.stringify({
      level: 'error',
      requestId: res.locals.requestId,
      code: apiError.code,
      message: error instanceof Error ? error.message : 'Unknown error',
    }));
  }

  res.status(apiError.status).json({
    success: false,
    error: {
      code: apiError.code,
      message: apiError.message,
      ...(apiError.details === undefined ? {} : { details: apiError.details }),
    },
    meta: { apiVersion: 'v1', requestId: res.locals.requestId },
  });
};

export const asyncHandler = (handler: RequestHandler): RequestHandler => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};
