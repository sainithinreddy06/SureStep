import assert from 'node:assert/strict';
import http from 'node:http';
import { it } from 'node:test';
import { fetchJson } from '../src/external.js';

it('cancels a provider request at the configured timeout', async () => {
  const server = http.createServer((_req, res) => {
    setTimeout(() => res.end('{"late":true}'), 200);
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    await assert.rejects(fetchJson(`http://127.0.0.1:${address.port}`, { timeoutMs: 20 }), (error: unknown) => {
      return error instanceof Error && 'code' in error && error.code === 'UPSTREAM_TIMEOUT';
    });
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
  }
});
