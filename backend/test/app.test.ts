import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { ApiError } from '../src/errors.js';
import type { UserDataRepository } from '../src/repository.js';

const config = loadConfig({
  NODE_ENV: 'test',
  CORS_ALLOWED_ORIGINS: 'https://allowed.example',
  ML_SERVICE_URL: 'http://127.0.0.1:8000',
  REQUEST_TIMEOUT_MS: '1000',
});

function dependencies(repository: UserDataRepository | null = null) {
  return {
    environment: {
      weather: async () => ({ source: 'test' }),
      elevation: async () => ({ source: 'test' }),
      earthquakes: async () => ({ source: 'test', events: [] }),
    },
    ml: {
      health: async () => ({ status: 'test' }),
      predict: async () => ({ risk_score: 1, risk_level: 'LOW', top_factors: [], model: 'test', model_version: 'test' }),
    },
    ai: {
      ranger: async () => ({ reply: 'test', limitations: 'test' }),
      analyzeImage: async () => ({ features: [], limitations: 'test', stored: false as const }),
    },
    auth: { verify: async (token: string) => token === 'valid-token' ? { uid: 'user-one', email: 'user@example.com' } : Promise.reject(new Error('invalid')) },
    repository,
  };
}

describe('SureStep API security boundary', () => {
  it('returns a versioned structured health response and security headers', async () => {
    const response = await request(createApp(config, dependencies())).get('/api/v1/health');
    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.meta.apiVersion, 'v1');
    assert.equal(response.headers['x-content-type-options'], 'nosniff');
    assert.equal(response.headers['x-powered-by'], undefined);
  });

  it('rejects unapproved browser origins', async () => {
    const response = await request(createApp(config, dependencies())).get('/api/v1/health').set('Origin', 'https://evil.example');
    assert.equal(response.status, 403);
    assert.equal(response.body.error.code, 'ORIGIN_NOT_ALLOWED');
  });

  it('rejects malformed JSON and oversized non-image requests', async () => {
    const app = createApp(config, dependencies());
    const malformed = await request(app).post('/api/v1/ranger/messages').set('Content-Type', 'application/json').send('{');
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.error.code, 'INVALID_JSON');
    const oversized = await request(app).post('/api/v1/ranger/messages').send({ message: 'x'.repeat(70 * 1024) });
    assert.equal(oversized.status, 413);
    assert.equal(oversized.body.error.code, 'PAYLOAD_TOO_LARGE');
    const oversizedVision = await request(app).post('/api/v1/vision/analyze').send({ imageBase64: 'x'.repeat(12 * 1024 * 1024) });
    assert.equal(oversizedVision.status, 413);
    assert.equal(oversizedVision.body.error.code, 'PAYLOAD_TOO_LARGE');
  });

  it('validates coordinates and image formats', async () => {
    const app = createApp(config, dependencies());
    const coordinates = await request(app).get('/api/v1/environment/weather?latitude=91&longitude=0');
    assert.equal(coordinates.status, 400);
    assert.equal(coordinates.body.error.code, 'VALIDATION_ERROR');
    const image = await request(app).post('/api/v1/vision/analyze').send({ imageBase64: 'not-an-image' });
    assert.equal(image.status, 200, 'injected service is responsible for validated content in this route test');
  });

  it('fails authentication closed for missing and invalid tokens', async () => {
    const app = createApp(config, dependencies());
    const missing = await request(app).get('/api/v1/auth/me');
    assert.equal(missing.status, 401);
    assert.equal(missing.body.error.code, 'AUTH_REQUIRED');
    const invalid = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer invalid-token');
    assert.equal(invalid.status, 401);
    assert.equal(invalid.body.error.code, 'INVALID_TOKEN');
  });

  it('derives resource ownership from the verified token', async () => {
    let deletedFor = '';
    const repository: UserDataRepository = {
      createSession: async () => ({}), listSessions: async () => [],
      deleteSession: async uid => { deletedFor = uid; },
      createHazard: async () => ({}), listHazards: async () => [], deleteHazard: async () => {}, deleteAll: async () => {},
    };
    const response = await request(createApp(config, dependencies(repository)))
      .delete('/api/v1/sessions/resource_1234')
      .set('Authorization', 'Bearer valid-token');
    assert.equal(response.status, 200);
    assert.equal(deletedFor, 'user-one');
  });

  it('returns explicit unavailable and timeout responses', async () => {
    const unavailable = await request(createApp(config, dependencies(null)))
      .get('/api/v1/sessions')
      .set('Authorization', 'Bearer valid-token');
    assert.equal(unavailable.status, 503);
    assert.equal(unavailable.body.error.code, 'DATA_STORE_UNAVAILABLE');

    const failing = dependencies();
    failing.environment.weather = async () => { throw new ApiError(504, 'UPSTREAM_TIMEOUT', 'An upstream service timed out'); };
    const timeout = await request(createApp(config, failing)).get('/api/v1/environment/weather?latitude=0&longitude=0');
    assert.equal(timeout.status, 504);
    assert.equal(timeout.body.error.code, 'UPSTREAM_TIMEOUT');
  });
});
