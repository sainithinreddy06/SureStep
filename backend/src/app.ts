import express, { type Express } from 'express';
import type { AppConfig } from './config.js';
import { AiService } from './ai-service.js';
import { EnvironmentService } from './environment-service.js';
import { errorHandler, notFoundHandler } from './errors.js';
import { createAuthVerifier, createFirebaseServices } from './firebase.js';
import { generalRateLimit, requestContext, requestTimeout, securityMiddleware } from './middleware.js';
import { MlService } from './ml-service.js';
import { FirestoreUserDataRepository } from './repository.js';
import { createApiRouter, type RouteDependencies } from './routes.js';

export function createApp(config: AppConfig, overrides: Partial<RouteDependencies> = {}): Express {
  const firebase = createFirebaseServices(config);
  const dependencies: RouteDependencies = {
    environment: new EnvironmentService(config),
    ml: new MlService(config),
    ai: new AiService(config),
    auth: createAuthVerifier(firebase),
    repository: firebase ? new FirestoreUserDataRepository(firebase.db, config) : null,
    ...overrides,
  };
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) app.set('trust proxy', 1);
  app.use(requestContext);
  app.use(...securityMiddleware(config));
  app.use(requestTimeout(config.requestTimeoutMs));
  app.use(generalRateLimit);
  app.use('/api/v1/vision/analyze', express.json({ limit: '11mb' }));
  app.use(express.json({ limit: '64kb' }));
  app.use('/api/v1', createApiRouter(dependencies));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
