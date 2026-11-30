// @ts-check
import test from "node:test";
import assert from "node:assert/strict";

import { rutas, leerRutaMovimientos, leerRutaRegistrar, leerRutaPresupuesto, desplazarMes } from "../js/rutas.js";
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO } from "../js/modelos/tipos.js";

const DEF = "2026-11";

test("rutas.movimientos: ruta compartible literal con categoría", () => {
  assert.equal(rutas.movimientos("2026-11", "comida"), "movimientos.html#/2026-11/comida");
  assert.equal(rutas.movimientos("2026-10", "otros-ingresos"), "movimientos.html#/2026-10/otros-ingresos");
});

test("rutas.movimientos: sin categoría o con 'todas' omite el segmento", () => {
  assert.equal(rutas.movimientos("2026-11"), "movimientos.html#/2026-11");
  assert.equal(rutas.movimientos("2026-11", "todas"), "movimientos.html#/2026-11");
});

test("rutas.registrar, rutas.editar y rutas.presupuesto", () => {
  assert.equal(rutas.registrar(), "registrar.html");
  assert.equal(rutas.editar("mov_0009"), "registrar.html#/editar/mov_0009");
  assert.equal(rutas.editar("a/b c"), "registrar.html#/editar/a%2Fb%20c");
  assert.equal(rutas.presupuesto("2026-11"), "presupuesto.html#/2026-11");
});

test("rutas está congelado", () => {
  assert.equal(Object.isFrozen(rutas), true);
});

test("leerRutaMovimientos: mes y categoría válidos", () => {
  assert.deepEqual(leerRutaMovimientos("#/2026-10/comida", DEF), { mes: "2026-10", categoria: "comida", valida: true });
});

test("leerRutaMovimientos: solo el mes, o 'todas' explícito", () => {
  const esperado = { mes: "2026-10", categoria: "todas", valida: true };
  assert.deepEqual(leerRutaMovimientos("#/2026-10", DEF), esperado);
  assert.deepEqual(leerRutaMovimientos("#/2026-10/todas", DEF), esperado);
});

test("leerRutaMovimientos: acepta las 8 categorías de tipos.js", () => {
  const todas = [...CATEGORIAS_GASTO, ...CATEGORIAS_INGRESO];
  assert.equal(todas.length, 8);
  for (const { id } of todas) {
    assert.deepEqual(leerRutaMovimientos(`#/2026-11/${id}`, DEF), { mes: "2026-11", categoria: id, valida: true });
  }
});

test("leerRutaMovimientos: hash vacío cae en el mes por defecto y no es válido", () => {
  for (const hash of ["", "#", "#/"]) {
    assert.deepEqual(leerRutaMovimientos(hash, DEF), { mes: DEF, categoria: "todas", valida: false }, `"${hash}"`);
  }
});

test("leerRutaMovimientos: mes inválido conserva la categoría correcta", () => {
  assert.deepEqual(leerRutaMovimientos("#/2026-13", DEF), { mes: DEF, categoria: "todas", valida: false });
  assert.deepEqual(leerRutaMovimientos("#/2026-13/comida", DEF), { mes: DEF, categoria: "comida", valida: false });
  assert.deepEqual(leerRutaMovimientos("#/hola", DEF), { mes: DEF, categoria: "todas", valida: false });
});

test("leerRutaMovimientos: categoría inventada conserva el mes correcto", () => {
  for (const hash of ["#/2026-10/lujos", "#/2026-10/COMIDA"]) {
    assert.deepEqual(leerRutaMovimientos(hash, DEF), { mes: "2026-10", categoria: "todas", valida: false }, hash);
  }
});

test("leerRutaMovimientos: segmentos de más, barra final o sin '#/' no son válidos", () => {
  assert.deepEqual(leerRutaMovimientos("#/2026-10/comida/x", DEF), { mes: "2026-10", categoria: "comida", valida: false });
  assert.deepEqual(leerRutaMovimientos("#/2026-10/", DEF), { mes: "2026-10", categoria: "todas", valida: false });
  assert.deepEqual(leerRutaMovimientos("2026-10/comida", DEF), { mes: DEF, categoria: "todas", valida: false });
});

test("leerRutaRegistrar: sin hash es modo crear", () => {
  for (const hash of ["", "#"]) {
    assert.deepEqual(leerRutaRegistrar(hash), { modo: "crear", id: null, valida: true }, `"${hash}"`);
  }
});

test("leerRutaRegistrar: edición, con ida y vuelta de un id codificado", () => {
  assert.deepEqual(leerRutaRegistrar("#/editar/mov_0009"), { modo: "editar", id: "mov_0009", valida: true });
  const hash = rutas.editar("a/b c").slice("registrar.html".length);
  assert.deepEqual(leerRutaRegistrar(hash), { modo: "editar", id: "a/b c", valida: true });
});

test("leerRutaRegistrar: ruta inválida vuelve a modo crear sin lanzar errores", () => {
  const invalida = { modo: "crear", id: null, valida: false };
  for (const hash of ["#/editar", "#/editar/", "#/editar/a/b", "#/borrar/mov_0009", "#/mov_0009", "#editar/x", "#/editar/%E0%A4%A"]) {
    assert.deepEqual(leerRutaRegistrar(hash), invalida, hash);
  }
});

test("leerRutaPresupuesto: mes válido", () => {
  assert.deepEqual(leerRutaPresupuesto("#/2026-10", DEF), { mes: "2026-10", valida: true });
});

test("leerRutaPresupuesto: vacío o inválido cae en el mes por defecto", () => {
  for (const hash of ["", "#", "#/", "#/2026-13", "#/2026-10/comida", "#/2026-10/", "2026-10"]) {
    assert.deepEqual(leerRutaPresupuesto(hash, DEF), { mes: DEF, valida: false }, `"${hash}"`);
  }
});

test("desplazarMes: avanza y retrocede dentro del año", () => {
  assert.equal(desplazarMes("2026-11", -1), "2026-10");
  assert.equal(desplazarMes("2026-11", 1), "2026-12");
  assert.equal(desplazarMes("2026-11", 0), "2026-11");
});

test("desplazarMes: cambia de año en ambos sentidos", () => {
  assert.equal(desplazarMes("2026-01", -1), "2025-12");
  assert.equal(desplazarMes("2026-12", 1), "2027-01");
  assert.equal(desplazarMes("2026-03", -15), "2024-12");
});
