import assert from 'node:assert/strict';
import { test } from 'node:test';
import { versionDestination } from '../lib/reference-routing.ts';

test('switching versions preserves a shared operation and falls back for a missing operation', () => {
  const v2 = { id: 'v2', firstSlug: 'sends/getroutes', slugs: ['sends/getroutes', 'sends/createquote'] };
  assert.equal(versionDestination(v2, 'sends/createquote'), '/reference/v2/sends/createquote');
  assert.equal(versionDestination(v2, 'receives/refund'), '/reference/v2/sends/getroutes');
});
