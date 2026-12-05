import { test } from 'node:test'
import assert from 'node:assert/strict'
import { interpretar } from './interpretar.js'
import { coincide } from './texto.js'

const unidades = [
  { id: 1, abreviatura: 'g', tipo: 'masa' },
  { id: 2, abreviatura: 'kg', tipo: 'masa' },
  { id: 3, abreviatura: 'l', tipo: 'volumen' },
  { id: 4, abreviatura: 'u', tipo: 'conteo' },
]

const ing = (id, nombre, unidadDefaultId, extra = {}) => ({ id, nombre, nombrePlural: null, sinonimos: null, unidadDefaultId, tieneTamanio: false, ...extra })
const aceite = ing(1, 'Aceite', 3)
const aceiteOliva = ing(2, 'Aceite de oliva', 3)
const leche = ing(3, 'Leche', 3)
const cremaLeche = ing(4, 'Crema de leche', 3)
const cebolla = ing(5, 'Cebolla', 4, { nombrePlural: 'Cebollas', tieneTamanio: true })
const cebollaVerdeo = ing(6, 'Cebolla de verdeo', 4, { nombrePlural: 'Cebollas de verdeo' })
const carnePicada = ing(7, 'Carne picada', 2)
const harina = ing(8, 'Harina', 1)
const quesoCremoso = ing(9, 'Queso cremoso', 1, { sinonimos: 'queso de maquina,tybo' })
const ingredientes = [aceite, aceiteOliva, leche, cremaLeche, cebolla, cebollaVerdeo, carnePicada, harina, quesoCremoso]

test('aceite de oliva', () => {
  assert.equal(interpretar('aceite de oliva', ingredientes, unidades).ingrediente, aceiteOliva)
})

test('crema de leche', () => {
  assert.equal(interpretar('crema de leche', ingredientes, unidades).ingrediente, cremaLeche)
})

test('2 cebollas de verdeo', () => {
  const r = interpretar('2 cebollas de verdeo', ingredientes, unidades)
  assert.equal(r.ingrediente, cebollaVerdeo)
  assert.equal(r.cantidad, 2)
})

test('2 cebollas medianas', () => {
  const r = interpretar('2 cebollas medianas', ingredientes, unidades)
  assert.equal(r.ingrediente, cebolla)
  assert.equal(r.cantidad, 2)
  assert.equal(r.tamanio, 'mediano')
})

test('queso de maquina', () => {
  assert.equal(interpretar('queso de maquina', ingredientes, unidades).ingrediente, quesoCremoso)
})

test('medio kilo de carne picada', () => {
  const r = interpretar('medio kilo de carne picada', ingredientes, unidades)
  assert.equal(r.ingrediente, carnePicada)
  assert.equal(r.cantidad, 0.5)
  assert.equal(r.unidad.abreviatura, 'kg')
})

test('1.000 g de harina', () => {
  const r = interpretar('1.000 g de harina', ingredientes, unidades)
  assert.equal(r.ingrediente, harina)
  assert.equal(r.cantidad, 1000)
})

test('1.5 kg de carne picada', () => {
  assert.equal(interpretar('1.5 kg de carne picada', ingredientes, unidades).cantidad, 1.5)
})

test('leche 1 litro', () => {
  const r = interpretar('leche 1 litro', ingredientes, unidades)
  assert.equal(r.ingrediente, leche)
  assert.equal(r.cantidad, 1)
  assert.equal(r.unidad.abreviatura, 'l')
})

test('coincide con plurales', () => {
  assert.equal(coincide(carnePicada, 'carnes picadas'), true)
  assert.equal(coincide(cebolla, 'cebollas'), true)
})

test('coincide no rompe con consultas cortas', () => {
  const lista = [{ nombre: 'Tomate' }, { nombre: 'Arroz' }, { nombre: 'Ananá' }, { nombre: 'Ajo' }]
  const [tomate, arroz, , ajo] = lista
  assert.equal(coincide(tomate, 'as'), false)
  assert.equal(coincide(arroz, 'as'), false)
  assert.equal(coincide(tomate, 's'), false)
  assert.equal(coincide(ajo, 'ajos'), true)
})
