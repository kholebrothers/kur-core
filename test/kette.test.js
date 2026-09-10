import test from 'node:test';
import assert from 'node:assert/strict';
import { kettenFenster } from '../domaene/kette.js';
test('Fibonacci-Stufen wachsen erst beim Überschreiten und enden bei 34', () => {
  for (const [lauf, erwartet] of [[0,5],[3,5],[5,5],[6,8],[8,8],[9,13],[13,13],[14,21],[21,21],[22,34],[40,34]]) {
    assert.equal(kettenFenster(Array(lauf).fill(true)), erwartet);
  }
});
test('Kalenderspannweite berücksichtigt einzelne Lücken', () => {
  assert.equal(kettenFenster([true,true,false,true,true,true,true,true,true]), 13);
  assert.equal(kettenFenster([true,true,false,false,true,true,true,true,true]), 5);
  assert.equal(kettenFenster([false,...Array(8).fill(true)]), 13);
});
