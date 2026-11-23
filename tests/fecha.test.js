// @ts-check
import test from "node:test";
import assert from "node:assert/strict";

import {
  esFechaIso,
  esMesIso,
  mesDe,
  diferenciaEnDias,
  esMesEnCurso,
  formatoLegible,
  etiquetaMes,
} from "../js/utils/fecha.js";

test("esFechaIso: valida formato y calendario real", () => {
  assert.equal(esFechaIso("2026-11-15"), true);
  assert.equal(esFechaIso("2028-02-29"), true);
  assert.equal(esFechaIso("2026-02-29"), false);
  assert.equal(esFechaIso("2026-13-01"), false);
  assert.equal(esFechaIso("15/11/2026"), false);
  assert.equal(esFechaIso("2026-1-5"), false);
});

test("esMesIso y mesDe", () => {
  assert.equal(esMesIso("2026-11"), true);
  assert.equal(esMesIso("2026-00"), false);
  assert.equal(esMesIso("2026-11-15"), false);
  assert.equal(mesDe("2026-11-15"), "2026-11");
});

test("diferenciaEnDias: sin errores de zona horaria ni de cambio de hora", () => {
  assert.equal(diferenciaEnDias("2026-11-01", "2026-11-23"), 22);
  assert.equal(diferenciaEnDias("2026-10-01", "2026-11-23"), 53);
  assert.equal(diferenciaEnDias("2026-11-23", "2026-11-01"), -22);
  assert.equal(diferenciaEnDias("2026-03-01", "2026-03-01"), 0);
});

test("esMesEnCurso: compara con 'hoy' recibido por parámetro", () => {
  assert.equal(esMesEnCurso("2026-11-05", "2026-11-23"), true);
  assert.equal(esMesEnCurso("2026-10-31", "2026-11-23"), false);
});

test("formatoLegible y etiquetaMes: es-PE", () => {
  assert.equal(formatoLegible("2026-11-05"), "05/11/2026");
  assert.equal(etiquetaMes("2026-11"), "Noviembre 2026");
});
