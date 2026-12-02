import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

function source(path) {
  return stripTypeScriptTypes(readFileSync(new URL(path, import.meta.url), 'utf8'))
    .replace(/^import[\s\S]*?;\r?\n/gm, '')
    .replace(/^export /gm, '');
}

const image = { imageBase64: 'data:image/png;base64,iVBORw0KGgo=' };
const rangerMessage = { message: 'What should I pack?' };

function api(provider) {
  const routes = new Map();
  const app = { use() {}, get() {}, post(path, handler) { routes.set(path, handler); }, listen() {} };
  runInNewContext(source('../backend/server.ts'), {
    express: Object.assign(() => app, { json() {} }),
    dotenv: { config() {} },
    process: { env: provider ? { GEMINI_API_KEY: 'synthetic-test-key' } : {} },
    GoogleGenAI: class { models = { generateContent: provider }; },
    Type: { OBJECT: 'OBJECT', ARRAY: 'ARRAY', STRING: 'STRING' },
    Buffer,
  });

  return async (path, body) => {
    const response = { statusCode: 200, status(code) { this.statusCode = code; return this; }, json(result) { this.body = result; } };
    await routes.get(path)({ body }, response);
    return { status: response.statusCode, body: JSON.parse(JSON.stringify(response.body)) };
  };
}

test('AI routes report unavailability without a provider and retire step targets', async () => {
  const call = api();
  assert.deepEqual(await call('/api/ranger-chat', rangerMessage), { status: 503, body: { error: 'Ranger AI is unavailable' } });
  assert.equal((await call('/api/ranger-chat', { message: '   ' })).status, 400);
  assert.deepEqual(await call('/api/analyze-terrain-image', image), { status: 503, body: { error: 'Terrain image analysis is unavailable' } });
  assert.equal((await call('/api/analyze-terrain-image', { imageBase64: 'not an image' })).status, 400);
  assert.equal((await call('/api/analyze-footsteps', image)).status, 410);
});

test('provider failures and malformed outputs never turn into successful advice', async () => {
  const offline = api(async () => { throw new Error('offline'); });
  assert.equal((await offline('/api/ranger-chat', rangerMessage)).status, 503);
  assert.equal((await offline('/api/analyze-terrain-image', image)).status, 503);

  const blank = api(async () => ({ text: ' ' }));
  assert.equal((await blank('/api/ranger-chat', rangerMessage)).status, 503);
  assert.equal((await blank('/api/analyze-terrain-image', image)).status, 503);
  const unexpected = api(async () => ({ text: '{"features":["Safe footing"]}' }));
  assert.equal((await unexpected('/api/analyze-terrain-image', image)).status, 503);
});

test('valid responses retain descriptive features without sending device context', async () => {
  const call = api(async request => {
    if (request.config.responseMimeType) return { text: '{"features":["Rock","Rock","Snow"]}' };
    assert.match(request.config.systemInstruction, /client does not send device location/);
    assert.doesNotMatch(JSON.stringify(request.contents), /coordinates|elevation|weather/i);
    return { text: '  Check the trail map before leaving.  ' };
  });
  assert.deepEqual((await call('/api/analyze-terrain-image', image)).body, { features: ['Rock', 'Snow'] });
  assert.deepEqual((await call('/api/ranger-chat', rangerMessage)).body, { reply: 'Check the trail map before leaving.' });
});

test('community archive client is removed and checked-in Firestore rules deny all access', () => {
  assert.equal(existsSync(new URL('../frontend/src/services/firebase.ts', import.meta.url)), false);
  const rules = readFileSync(new URL('../frontend/firestore.rules', import.meta.url), 'utf8');
  assert.match(rules, /match \/\{document=\*\*\}/);
  assert.match(rules, /allow read, write: if false/);
  assert.doesNotMatch(rules, /if true/);
});
