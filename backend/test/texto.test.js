const test = require('node:test');
const assert = require('node:assert/strict');
const { nombraA } = require('../src/services/texto');

const batata = { nombre: 'Batata', nombrePlural: 'Batatas', sinonimos: 'boniato,camote' };
const propio = { nombre: 'Papa negra', nombrePlural: null, sinonimos: null };
const morron = { nombre: 'Morrón', nombrePlural: 'Morrones', sinonimos: 'pimiento' };

test('nombraA reconoce sinónimos en plural y mayúsculas', () => {
  assert.equal(nombraA(batata, 'Boniatos'), true);
  assert.equal(nombraA(batata, 'Camotes'), true);
  assert.equal(nombraA(batata, 'BATATA'), true);
});

test('nombraA reconoce el plural de un ingrediente sin nombrePlural', () => {
  assert.equal(nombraA(propio, 'Papas negras'), true);
});

test('nombraA no confunde ingredientes distintos', () => {
  assert.equal(nombraA(batata, 'Papa'), false);
  assert.equal(nombraA(propio, 'Papa'), false);
});

test('nombraA reconoce sinónimos en plural con acentos', () => {
  assert.equal(nombraA(morron, 'pimientos'), true);
  assert.equal(nombraA(morron, 'morrones'), true);
  assert.equal(nombraA(morron, 'Morron'), true);
});
