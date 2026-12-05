const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluar } = require('../src/services/sugerencias');

// Arma un ingrediente de receta a mano (sin base)
const ri = (id, nombre, { cantidad = 100, esBasico = false, esOpcional = false, categoria = 'Verduras' } = {}) => ({
  esOpcional,
  cantidad,
  tamanio: null,
  unidad: { tipo: 'masa', factorBase: 1, abreviatura: 'g' },
  ingrediente: {
    id, nombre, esBasico, equivaleAId: null, pesoUnidadGr: null, tieneTamanio: false, categoria: { nombre: categoria },
  },
});
const receta = (...ingredientes) => ({ porciones: 4, ingredientes });
const heladera = (...pares) => new Map(pares.map(([id, valor]) => [id, { valor, medida: 'g' }]));

test('con todos los principales y de sobra: 100% y nada falta', () => {
  const ev = evaluar(receta(ri(1, 'Papa'), ri(2, 'Cebolla')), heladera([1, 500], [2, 500]));
  assert.equal(ev.compatibilidad, 100);
  assert.deepEqual(ev.faltan, []);
  assert.equal(ev.porcionesPosibles, null);
});

test('con la mitad de la cantidad alcanza para la mitad de las porciones', () => {
  const ev = evaluar(receta(ri(1, 'Papa')), heladera([1, 50]));
  assert.equal(ev.porcionesPosibles, 2);
});

test('un condimento faltante va a faltanMenores y pesa menos que un principal', () => {
  const comino = ri(3, 'Comino', { categoria: 'Condimentos y especias' });
  const sinCondimento = evaluar(receta(ri(1, 'Papa'), comino), heladera([1, 500]));
  assert.deepEqual(sinCondimento.faltan, []);
  assert.deepEqual(sinCondimento.faltanMenores, ['Comino']);
  // cobertura 1 / 1.3 -> 65.4 + 15 = 80
  assert.equal(sinCondimento.compatibilidad, 80);

  const sinPrincipal = evaluar(receta(ri(1, 'Papa'), ri(2, 'Cebolla')), heladera([1, 500]));
  assert.deepEqual(sinPrincipal.faltan, ['Cebolla']);
  assert.ok(sinCondimento.compatibilidad > sinPrincipal.compatibilidad);
});

test('solo con un condimento (ningún principal) no hay coincidencia', () => {
  const comino = ri(3, 'Comino', { categoria: 'Condimentos y especias' });
  assert.equal(evaluar(receta(ri(1, 'Papa'), comino), heladera([3, 50])), null);
});

test('un ingrediente básico que no tenés no cuenta como faltante', () => {
  const ev = evaluar(receta(ri(1, 'Papa'), ri(4, 'Sal', { esBasico: true })), heladera([1, 500]));
  assert.deepEqual(ev.faltan, []);
  assert.deepEqual(ev.faltanMenores, []);
  assert.equal(ev.compatibilidad, 100);
});
