import assert from 'node:assert/strict';
import { test } from 'node:test';
import { elevationGain } from '../frontend/src/services/sessionTelemetry.ts';

test('elevation gain requires complete, consistent track provenance', () => {
  const points = [-5, 0, -2, 3].map(altitude => ({ source: 'device', altitude }));
  assert.equal(elevationGain(points), 10);
  assert.equal(elevationGain([]), null);
  for (const altitude of [null, undefined, NaN, Infinity]) {
    assert.equal(elevationGain([...points, { source: 'device', altitude }]), null);
  }
  assert.equal(elevationGain([...points, { source: 'demo', altitude: 3 }]), null);
  assert.equal(elevationGain([{ altitude: 5 }]), null);
  assert.equal(elevationGain([{ source: 'demo', altitude: 0 }]), 0);
});
