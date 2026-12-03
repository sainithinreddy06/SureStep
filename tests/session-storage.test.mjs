import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';

test('session writes preserve existing data on read, parse and write failures and allow retry', () => {
  let raw = JSON.stringify([{ id: 'older' }]);
  let blocked = false;
  let readBlocked = false;
  const source = stripTypeScriptTypes(readFileSync('frontend/src/services/storageService.ts', 'utf8'))
    .replace(/^import[^;]+;/m, '').replace(/^export /gm, '');
  const { saveHikeSession, deleteHikeSession } = runInNewContext(source + '\n({ saveHikeSession, deleteHikeSession })', {
    localStorage: {
      getItem() { if (readBlocked) throw Error('blocked'); return raw; },
      setItem(key, value) { if (blocked) throw Error('quota'); raw = value; },
    },
  });
  const original = raw;
  blocked = true;
  assert.throws(() => saveHikeSession({ id: 'new' }), /quota/);
  assert.throws(() => deleteHikeSession('older'), /quota/);
  assert.equal(raw, original);
  blocked = false;
  readBlocked = true;
  assert.throws(() => saveHikeSession({ id: 'new' }), /blocked/);
  assert.equal(raw, original);
  readBlocked = false;
  for (const damaged of ['{', '{}', '[null]']) {
    raw = damaged;
    assert.throws(() => saveHikeSession({ id: 'new' }));
    assert.throws(() => deleteHikeSession('older'));
    assert.equal(raw, damaged);
  }
  raw = original;
  assert.equal(saveHikeSession({ id: 'new' }).length, 2);
  assert.equal(saveHikeSession({ id: 'new' }).length, 2);
  assert.equal(deleteHikeSession('older').length, 1);
});
