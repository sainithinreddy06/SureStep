import assert from 'node:assert/strict';
import { it } from 'node:test';
import { AiService } from '../src/ai-service.js';
import { loadConfig } from '../src/config.js';

const service = new AiService(loadConfig({ NODE_ENV: 'test' }));

it('rejects invalid image encodings before contacting the model provider', async () => {
  await assert.rejects(service.analyzeImage('data:image/gif;base64,AAAA'), (error: unknown) => {
    return error instanceof Error && 'code' in error && error.code === 'INVALID_IMAGE';
  });
});

it('does not accept images larger than eight megabytes', async () => {
  const payload = `data:image/jpeg;base64,${Buffer.alloc(8 * 1024 * 1024 + 1).toString('base64')}`;
  await assert.rejects(service.analyzeImage(payload), (error: unknown) => {
    return error instanceof Error && 'code' in error && error.code === 'INVALID_IMAGE';
  });
});
