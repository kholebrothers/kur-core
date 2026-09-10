import test from 'node:test';
import assert from 'node:assert/strict';
import { tageslicht } from '../domaene/sonne.js';
test('Berlin hat längere Sommertage und kürzere Wintertage', () => {
  assert.ok(tageslicht('2026-06-21', 52.52) > 16);
  assert.ok(tageslicht('2026-12-21', 52.52) < 8);
});
test('Polartag und Polarnacht bleiben endlich', () => {
  assert.equal(tageslicht('2026-06-21', 80), 24);
  assert.equal(tageslicht('2026-12-21', 80), 0);
});
