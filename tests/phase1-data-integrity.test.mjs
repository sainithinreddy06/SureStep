import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// AI request and failure behavior moved to backend/test, where the real versioned
// Express router and services are exercised instead of a source-text VM stub.

test('community archive client is removed and checked-in Firestore rules deny all access', () => {
  assert.equal(existsSync(new URL('../frontend/src/services/firebase.ts', import.meta.url)), false);
  const rules = readFileSync(new URL('../frontend/firestore.rules', import.meta.url), 'utf8');
  assert.match(rules, /match \/\{document=\*\*\}/);
  assert.match(rules, /allow read, write: if false/);
  assert.doesNotMatch(rules, /if true/);
});
