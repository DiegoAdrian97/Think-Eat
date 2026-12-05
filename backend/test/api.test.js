const test = require('node:test');
const assert = require('node:assert/strict');

// Estos casos fallan la validación antes de tocar la base
process.env.DATABASE_URL = process.env.DATABASE_URL || '';
const app = require('../src/index.js');

let servidor;
let base;

test.before(async () => {
  await new Promise((ok) => { servidor = app.listen(0, ok); });
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

test.after(() => new Promise((ok) => servidor.close(ok)));

const post = (ruta, cuerpo) => fetch(`${base}${ruta}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: cuerpo,
});

test('JSON roto devuelve 400', async () => {
  const res = await post('/sugerencias', '{malo');
  assert.equal(res.status, 400);
});

test('sugerencias con items null devuelve 400', async () => {
  const res = await post('/sugerencias', JSON.stringify({ items: [null] }));
  assert.equal(res.status, 400);
});

test('ingrediente con nombre muy corto devuelve 400', async () => {
  const res = await post('/ingredientes', JSON.stringify({ nombre: 'a' }));
  assert.equal(res.status, 400);
});
