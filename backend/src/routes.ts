import { Router } from 'express';
import type { AuthVerifier } from './firebase.js';
import { asyncHandler, sendSuccess } from './errors.js';
import { providerRateLimit, requireAuth } from './middleware.js';
import type { AiServiceContract } from './ai-service.js';
import { requireRepository, type UserDataRepository } from './repository.js';
import { coordinatesQuerySchema, hazardCreateSchema, listQuerySchema, rangerRequestSchema, resourceIdSchema, riskRequestSchema, sessionCreateSchema, visionRequestSchema } from './schemas.js';

export interface RouteDependencies {
  environment: {
    weather(latitude: number, longitude: number, signal?: AbortSignal): Promise<unknown>;
    elevation(latitude: number, longitude: number, signal?: AbortSignal): Promise<unknown>;
    earthquakes(latitude: number, longitude: number, signal?: AbortSignal): Promise<unknown>;
  };
  ml: {
    health(signal?: AbortSignal): Promise<unknown>;
    predict(input: ReturnType<typeof riskRequestSchema.parse>, signal?: AbortSignal): Promise<unknown>;
  };
  ai: AiServiceContract;
  auth: AuthVerifier | null;
  repository: UserDataRepository | null;
}

export function createApiRouter(deps: RouteDependencies): Router {
  const router = Router();
  const authenticated = requireAuth(deps.auth);

  router.get('/health', (_req, res) => sendSuccess(res, { status: 'ok', checkedAt: new Date().toISOString() }));
  router.get('/status', providerRateLimit, asyncHandler(async (req, res) => {
    let ml: unknown = { status: 'unavailable' };
    try { ml = await deps.ml.health(req.cancellationSignal); } catch { /* explicit degraded status */ }
    sendSuccess(res, { api: 'available', ml, authentication: deps.auth ? 'configured' : 'unavailable', dataStore: deps.repository ? 'configured' : 'unavailable' });
  }));

  router.get('/environment/weather', providerRateLimit, asyncHandler(async (req, res) => {
    const { latitude, longitude } = coordinatesQuerySchema.parse(req.query);
    sendSuccess(res, await deps.environment.weather(latitude, longitude, req.cancellationSignal));
  }));
  router.get('/environment/elevation', providerRateLimit, asyncHandler(async (req, res) => {
    const { latitude, longitude } = coordinatesQuerySchema.parse(req.query);
    sendSuccess(res, await deps.environment.elevation(latitude, longitude, req.cancellationSignal));
  }));
  router.get('/environment/earthquakes', providerRateLimit, asyncHandler(async (req, res) => {
    const { latitude, longitude } = coordinatesQuerySchema.parse(req.query);
    sendSuccess(res, await deps.environment.earthquakes(latitude, longitude, req.cancellationSignal));
  }));

  router.post('/risk/predict', providerRateLimit, asyncHandler(async (req, res) => sendSuccess(res, await deps.ml.predict(riskRequestSchema.parse(req.body), req.cancellationSignal))));
  router.post('/vision/analyze', providerRateLimit, asyncHandler(async (req, res) => sendSuccess(res, await deps.ai.analyzeImage(visionRequestSchema.parse(req.body).imageBase64, req.cancellationSignal))));
  router.post('/ranger/messages', providerRateLimit, asyncHandler(async (req, res) => sendSuccess(res, await deps.ai.ranger(rangerRequestSchema.parse(req.body), req.cancellationSignal))));

  router.get('/auth/me', authenticated, (req, res) => sendSuccess(res, { uid: req.auth!.uid, email: req.auth!.email ?? null }));
  router.get('/sessions', authenticated, asyncHandler(async (req, res) => sendSuccess(res, await requireRepository(deps.repository).listSessions(req.auth!.uid, listQuerySchema.parse(req.query).limit))));
  router.post('/sessions', authenticated, asyncHandler(async (req, res) => sendSuccess(res, await requireRepository(deps.repository).createSession(req.auth!.uid, sessionCreateSchema.parse(req.body)), 201)));
  router.delete('/sessions/:id', authenticated, asyncHandler(async (req, res) => { await requireRepository(deps.repository).deleteSession(req.auth!.uid, resourceIdSchema.parse(req.params.id)); sendSuccess(res, { deleted: true }); }));
  router.get('/hazard-reports', authenticated, asyncHandler(async (req, res) => sendSuccess(res, await requireRepository(deps.repository).listHazards(req.auth!.uid, listQuerySchema.parse(req.query).limit))));
  router.post('/hazard-reports', authenticated, asyncHandler(async (req, res) => sendSuccess(res, await requireRepository(deps.repository).createHazard(req.auth!.uid, hazardCreateSchema.parse(req.body)), 201)));
  router.delete('/hazard-reports/:id', authenticated, asyncHandler(async (req, res) => { await requireRepository(deps.repository).deleteHazard(req.auth!.uid, resourceIdSchema.parse(req.params.id)); sendSuccess(res, { deleted: true }); }));
  router.delete('/account/data', authenticated, asyncHandler(async (req, res) => { await requireRepository(deps.repository).deleteAll(req.auth!.uid); sendSuccess(res, { deleted: true }); }));
  return router;
}
