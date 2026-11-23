// @ts-check
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  validarMovimiento,
  puedeModificarMovimiento,
  filtrarMovimientos,
  calcularTotales,
} from "../js/logica/movimientos.js";
import { aMovimientos } from "../js/contratos/mapeadores.js";
import { formatearSoles } from "../js/utils/moneda.js";

const HOY = "2026-11-23";
const valido = { tipo: "gasto", categoria: "comida", monto: 25.5, fecha: HOY, descripcion: "Menú" };

/** @param {{ errores: { campo: string }[] }} res */
const campos = (res) => res.errores.map((e) => e.campo);

const movimientos = aMovimientos(JSON.parse(readFileSync(new URL("../datos/movimientos.json", import.meta.url), "utf8")));

test("validarMovimiento: una entrada correcta no tiene errores", () => {
  assert.deepEqual(validarMovimiento(valido, HOY), { ok: true, errores: [] });
});

test("monto: rechaza 0, negativos, 10000.01 y 3 decimales", () => {
  for (const monto of [0, -5, 10000.01, 10.123]) {
    const res = validarMovimiento({ ...valido, monto }, HOY);
    assert.equal(res.ok, false, `monto ${monto}`);
    assert.deepEqual(campos(res), ["monto"], `monto ${monto}`);
  }
});

test("monto: rechaza lo que no es número", () => {
  assert.deepEqual(campos(validarMovimiento({ ...valido, monto: /** @type {any} */ ("12") }, HOY)), ["monto"]);
  assert.deepEqual(campos(validarMovimiento({ ...valido, monto: Number.NaN }, HOY)), ["monto"]);
});

test("monto: acepta 0.01, 25.5, 10000 y 0.29 (sin error de coma flotante)", () => {
  for (const monto of [0.01, 25.5, 10000, 0.29]) {
    assert.equal(validarMovimiento({ ...valido, monto }, HOY).ok, true, `monto ${monto}`);
  }
});

test("fecha: acepta hoy y hoy - 60 días", () => {
  assert.equal(validarMovimiento({ ...valido, fecha: "2026-11-23" }, HOY).ok, true);
  assert.equal(validarMovimiento({ ...valido, fecha: "2026-09-24" }, HOY).ok, true);
});

test("fecha: rechaza mañana, hoy - 61 días y formatos inválidos", () => {
  for (const fecha of ["2026-11-24", "2026-09-23", "23/11/2026", "2026-02-30", ""]) {
    assert.deepEqual(campos(validarMovimiento({ ...valido, fecha }, HOY)), ["fecha"], fecha);
  }
});

test("categoría: rechaza gasto con categoría de ingreso y viceversa", () => {
  assert.deepEqual(campos(validarMovimiento({ ...valido, tipo: "gasto", categoria: "trabajo" }, HOY)), ["categoria"]);
  assert.deepEqual(campos(validarMovimiento({ ...valido, tipo: "ingreso", categoria: "comida" }, HOY)), ["categoria"]);
  assert.equal(validarMovimiento({ ...valido, tipo: "ingreso", categoria: "otros-ingresos" }, HOY).ok, true);
});

test("categoría y tipo: rechaza valores desconocidos", () => {
  assert.ok(campos(validarMovimiento({ ...valido, categoria: /** @type {any} */ ("lujos") }, HOY)).includes("categoria"));
  assert.ok(campos(validarMovimiento({ ...valido, tipo: /** @type {any} */ ("prestamo") }, HOY)).includes("tipo"));
});

test("descripción: rechaza vacía, solo espacios y 61 caracteres; acepta 60", () => {
  for (const descripcion of ["", "    ", "a".repeat(61)]) {
    assert.deepEqual(campos(validarMovimiento({ ...valido, descripcion }, HOY)), ["descripcion"], `"${descripcion}"`);
  }
  assert.equal(validarMovimiento({ ...valido, descripcion: "a".repeat(60) }, HOY).ok, true);
});

test("validarMovimiento: acumula todos los errores a la vez", () => {
  const res = validarMovimiento({ tipo: "gasto", categoria: "comida", monto: 0, fecha: "2026-11-24", descripcion: "" }, HOY);
  assert.deepEqual(campos(res).sort(), ["descripcion", "fecha", "monto"]);
});

test("puedeModificarMovimiento: solo el mismo mes (YYYY-MM) que hoy", () => {
  assert.equal(puedeModificarMovimiento({ fecha: "2026-11-02" }, HOY), true);
  assert.equal(puedeModificarMovimiento({ fecha: "2026-11-23" }, HOY), true);
  assert.equal(puedeModificarMovimiento({ fecha: "2026-10-31" }, HOY), false);
  assert.equal(puedeModificarMovimiento({ fecha: "2025-11-02" }, HOY), false);
});

test("filtrarMovimientos: por categoría, 'todas' y sin filtro", () => {
  assert.equal(filtrarMovimientos(movimientos, "todas").length, 24);
  assert.equal(filtrarMovimientos(movimientos, undefined).length, 24);
  const comida = filtrarMovimientos(movimientos, "comida");
  assert.ok(comida.length > 0 && comida.every((m) => m.categoria === "comida"));
});

test("calcularTotales: gastos, ingresos y balance en céntimos exactos", () => {
  const lista = /** @type {any[]} */ ([
    { tipo: "gasto", categoria: "comida", monto: 10.1 },
    { tipo: "gasto", categoria: "ocio", monto: 0.2 },
    { tipo: "ingreso", categoria: "trabajo", monto: 100 },
  ]);
  assert.deepEqual(calcularTotales(lista), { gastos: 10.3, ingresos: 100, balance: 89.7, cantidad: 3 });
  assert.deepEqual(calcularTotales([]), { gastos: 0, ingresos: 0, balance: 0, cantidad: 0 });
});

test("calcularTotales: mes real y total filtrado por categoría", () => {
  const noviembre = movimientos.filter((m) => m.fecha.startsWith("2026-11"));
  const t = calcularTotales(noviembre);
  assert.equal(t.ingresos, 1350);
  assert.equal(t.gastos, 1594.5);
  assert.equal(t.balance, -244.5);
  assert.equal(calcularTotales(filtrarMovimientos(noviembre, "comida")).gastos, 645.5);
});

test("formatearSoles: prefijo S/, miles con espacio y 2 decimales", () => {
  assert.equal(formatearSoles(18.5), "S/ 18.50");
  assert.equal(formatearSoles(1200), "S/ 1 200.00");
  assert.equal(formatearSoles(10000), "S/ 10 000.00");
  assert.equal(formatearSoles(645.5), "S/ 645.50");
  assert.equal(formatearSoles(0), "S/ 0.00");
});
