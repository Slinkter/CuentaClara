// @ts-check
import test from "node:test";
import assert from "node:assert/strict";

import { leerMonto } from "../js/utils/moneda.js";

test("leerMonto: acepta punto decimal y espacio de miles", () => {
  assert.equal(leerMonto("25.50"), 25.5);
  assert.equal(leerMonto(" 10 000 "), 10000);
  assert.equal(leerMonto("10 000.01"), 10000.01);
  assert.equal(leerMonto(".5"), 0.5);
  assert.equal(leerMonto("5."), 5);
  assert.equal(leerMonto("-3"), -3); // el rango lo rechaza validarMovimiento
});

test("leerMonto: lo que no es un monto decimal da NaN", () => {
  for (const texto of ["", "   ", "abc", "1e3", "0x10", "12,5", "1.2.3", "Infinity", "S/ 5", "12.345", "10.000", "1.500", "12.500"]) {
    assert.ok(Number.isNaN(leerMonto(texto)), texto);
  }
});
