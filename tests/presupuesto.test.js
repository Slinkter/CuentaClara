// @ts-check
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { calcularEstadoPresupuesto, resumenPresupuestosDelMes } from "../js/logica/presupuesto.js";
import { aMovimientos, aPresupuestos } from "../js/contratos/mapeadores.js";

/** @param {string} ruta */
const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), "utf8"));

test("porcentaje: gastado entre límite, y límite 0 no divide por cero", () => {
  assert.equal(calcularEstadoPresupuesto(100, 200).porcentaje, 50);
  assert.equal(Math.round(calcularEstadoPresupuesto(645.5, 600).porcentaje), 108);
  const sinLimite = calcularEstadoPresupuesto(50, 0);
  assert.equal(sinLimite.porcentaje, 0);
  assert.equal(sinLimite.estado, "normal");
  assert.equal(Number.isFinite(sinLimite.porcentaje), true);
  assert.equal(calcularEstadoPresupuesto(0, 0).porcentaje, 0);
});

test("menos de 80 %: estado normal, sin aviso", () => {
  assert.deepEqual(calcularEstadoPresupuesto(159.2, 200), { porcentaje: 79.6, estado: "normal", avisoTexto: "" });
  assert.equal(calcularEstadoPresupuesto(0, 200).estado, "normal");
});

test("80 % exacto y 95 %: Cerca del límite", () => {
  for (const gastado of [160, 190]) {
    const r = calcularEstadoPresupuesto(gastado, 200);
    assert.equal(r.estado, "cerca", `gastado ${gastado}`);
    assert.equal(r.avisoTexto, "Cerca del límite");
  }
});

test("100 % exacto sigue siendo Cerca del límite (el exceso empieza al pasar el 100 %)", () => {
  const r = calcularEstadoPresupuesto(200, 200);
  assert.equal(r.estado, "cerca");
  assert.equal(r.avisoTexto, "Cerca del límite");
  assert.equal(r.porcentaje, 100);
});

test("más de 100 %: excedido con el texto exacto 'Te pasaste por S/ X'", () => {
  assert.equal(calcularEstadoPresupuesto(645.5, 600).estado, "excedido");
  assert.equal(calcularEstadoPresupuesto(645.5, 600).avisoTexto, "Te pasaste por S/ 45.50");
  assert.equal(calcularEstadoPresupuesto(200.01, 200).avisoTexto, "Te pasaste por S/ 0.01");
  assert.equal(calcularEstadoPresupuesto(1250.5, 200).avisoTexto, "Te pasaste por S/ 1 050.50");
});

test("resumenPresupuestosDelMes: las 6 categorías de gasto con los datos reales de noviembre", () => {
  const movimientos = aMovimientos(leer("../datos/movimientos.json")).filter((m) => m.fecha.startsWith("2026-11"));
  const presupuestos = aPresupuestos(leer("../datos/presupuestos.json")["2026-11"]);
  const resumenes = resumenPresupuestosDelMes(movimientos, presupuestos);

  assert.deepEqual(
    resumenes.map((r) => r.categoria),
    ["comida", "transporte", "vivienda", "servicios", "ocio", "otros"],
  );
  const por = Object.fromEntries(resumenes.map((r) => [r.categoria, r]));

  assert.equal(por.comida.etiqueta, "Comida");
  assert.equal(por.comida.gastado, 645.5);
  assert.equal(por.comida.limite, 600);
  assert.equal(por.comida.estado, "excedido");
  assert.equal(por.comida.avisoTexto, "Te pasaste por S/ 45.50");

  assert.equal(por.transporte.gastado, 170);
  assert.equal(por.transporte.estado, "cerca");
  assert.equal(por.transporte.avisoTexto, "Cerca del límite");

  for (const categoria of ["vivienda", "servicios", "ocio", "otros"]) {
    assert.equal(por[categoria].estado, "normal", categoria);
  }
});

test("resumenPresupuestosDelMes: ignora ingresos y una categoría sin límite queda en 0 y normal", () => {
  const movimientos = /** @type {any[]} */ ([
    { tipo: "gasto", categoria: "ocio", monto: 30 },
    { tipo: "ingreso", categoria: "trabajo", monto: 500 },
  ]);
  const resumenes = resumenPresupuestosDelMes(movimientos, []);
  assert.equal(resumenes.length, 6);
  const ocio = resumenes.find((r) => r.categoria === "ocio");
  assert.equal(ocio?.gastado, 30);
  assert.equal(ocio?.limite, 0);
  assert.equal(ocio?.estado, "normal");
  assert.equal(resumenes.reduce((s, r) => s + r.gastado, 0), 30);
});
