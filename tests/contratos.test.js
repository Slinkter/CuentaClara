// @ts-check
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  ErrorDeContrato,
  aMovimiento,
  aMovimientos,
  aCrearMovimientoDto,
  aPresupuesto,
  aPresupuestos,
  aGuardarPresupuestosDto,
  aErrorApi,
} from "../js/contratos/mapeadores.js";

/** @param {string} ruta */
const leerJson = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), "utf8"));

const dtoValido = {
  id: "mov_0009",
  tipo: "GASTO",
  categoria: "COMIDA",
  monto_centimos: 1850,
  fecha: "2026-11-02",
  descripcion: "Menú ejecutivo Miraflores",
  creado_en: "2026-11-02",
};

test("aMovimiento: céntimos a soles, enums a minúsculas y fecha preservada", () => {
  assert.deepEqual(aMovimiento(dtoValido), {
    id: "mov_0009",
    tipo: "gasto",
    categoria: "comida",
    monto: 18.5,
    fecha: "2026-11-02",
    descripcion: "Menú ejecutivo Miraflores",
    creadoEn: "2026-11-02",
  });
});

test("aMovimiento: OTROS_INGRESOS pasa a otros-ingresos", () => {
  const m = aMovimiento({ ...dtoValido, tipo: "INGRESO", categoria: "OTROS_INGRESOS" });
  assert.equal(m.tipo, "ingreso");
  assert.equal(m.categoria, "otros-ingresos");
});

test("aMovimientos: mapea una lista", () => {
  assert.equal(aMovimientos([dtoValido, { ...dtoValido, id: "mov_0010" }]).length, 2);
});

test("aCrearMovimientoDto: soles a céntimos con redondeo y categoría en MAYÚSCULAS", () => {
  assert.deepEqual(
    aCrearMovimientoDto({ tipo: "gasto", categoria: "comida", monto: 18.5, fecha: "2026-11-15", descripcion: "Menú" }),
    { tipo: "GASTO", categoria: "COMIDA", monto_centimos: 1850, fecha: "2026-11-15", descripcion: "Menú" },
  );
  assert.equal(
    aCrearMovimientoDto({ tipo: "gasto", categoria: "comida", monto: 0.29, fecha: "2026-11-15", descripcion: "x" }).monto_centimos,
    29,
  );
  assert.equal(
    aCrearMovimientoDto({ tipo: "ingreso", categoria: "otros-ingresos", monto: 150, fecha: "2026-11-15", descripcion: "x" }).categoria,
    "OTROS_INGRESOS",
  );
});

test("aCrearMovimientoDto: rechaza categoría desconocida o monto no numérico", () => {
  assert.throws(
    () => aCrearMovimientoDto({ tipo: "gasto", categoria: "lujos", monto: 5, fecha: "2026-11-15", descripcion: "x" }),
    ErrorDeContrato,
  );
  assert.throws(
    () => aCrearMovimientoDto({ tipo: "gasto", categoria: "comida", monto: Number.NaN, fecha: "2026-11-15", descripcion: "x" }),
    ErrorDeContrato,
  );
});

test("aPresupuesto y aPresupuestos: límite en soles", () => {
  assert.deepEqual(aPresupuesto({ categoria: "TRANSPORTE", limite_centimos: 20000 }), {
    categoria: "transporte",
    limite: 200,
  });
  assert.equal(aPresupuestos([{ categoria: "OCIO", limite_centimos: 0 }]).length, 1);
});

test("aGuardarPresupuestosDto: arma el cuerpo del PUT en céntimos y MAYÚSCULAS", () => {
  assert.deepEqual(aGuardarPresupuestosDto([{ categoria: "comida", limite: 600 }]), {
    presupuestos: [{ categoria: "COMIDA", limite_centimos: 60000 }],
  });
});

test("aErrorApi: mapea la forma uniforme de error", () => {
  assert.deepEqual(
    aErrorApi({ error: { codigo: "VALIDACION", mensaje: "Revisa", detalles: [{ campo: "monto_centimos", mensaje: "Inválido" }] } }),
    { codigo: "VALIDACION", mensaje: "Revisa", detalles: [{ campo: "monto_centimos", mensaje: "Inválido" }] },
  );
  assert.deepEqual(aErrorApi({ error: { codigo: "NO_ENCONTRADO", mensaje: "No existe" } }).detalles, []);
});

test("ErrorDeContrato: rechaza datos que rompen el contrato y nombra el campo", () => {
  const casos = [
    ["monto_centimos no entero", { ...dtoValido, monto_centimos: 18.5 }, "monto_centimos"],
    ["monto_centimos como texto", { ...dtoValido, monto_centimos: "1850" }, "monto_centimos"],
    ["monto_centimos fuera de rango", { ...dtoValido, monto_centimos: 1000001 }, "monto_centimos"],
    ["fecha con formato inválido", { ...dtoValido, fecha: "02/11/2026" }, "fecha"],
    ["fecha inexistente", { ...dtoValido, fecha: "2026-02-30" }, "fecha"],
    ["categoría desconocida", { ...dtoValido, categoria: "LUJOS" }, "categoria"],
    ["categoría en minúsculas", { ...dtoValido, categoria: "comida" }, "categoria"],
    ["tipo desconocido", { ...dtoValido, tipo: "PRESTAMO" }, "tipo"],
    ["gasto con categoría de ingreso", { ...dtoValido, categoria: "TRABAJO" }, "categoria"],
  ];
  for (const [nombre, dto, campo] of casos) {
    assert.throws(
      () => aMovimiento(dto),
      (e) => e instanceof ErrorDeContrato && e.campo === campo,
      nombre,
    );
  }
});

test("ErrorDeContrato: rechaza campos requeridos faltantes", () => {
  for (const campo of ["id", "tipo", "categoria", "monto_centimos", "fecha", "descripcion", "creado_en"]) {
    const dto = { ...dtoValido };
    delete dto[campo];
    assert.throws(
      () => aMovimiento(dto),
      (e) => e instanceof ErrorDeContrato && e.campo === campo,
      `falta ${campo}`,
    );
  }
  assert.throws(() => aPresupuesto({ categoria: "COMIDA" }), ErrorDeContrato);
  assert.throws(() => aPresupuesto({ categoria: "TRABAJO", limite_centimos: 100 }), ErrorDeContrato);
  assert.throws(() => aErrorApi({}), ErrorDeContrato);
});

test("datos/movimientos.json: los 24 registros se mapean sin errores", () => {
  const dtos = leerJson("../datos/movimientos.json");
  assert.equal(dtos.length, 24);
  const modelos = aMovimientos(dtos);
  assert.equal(modelos.length, 24);
  assert.ok(modelos.every((m) => Number.isFinite(m.monto) && m.monto > 0));
  assert.ok(modelos.some((m) => m.categoria === "otros-ingresos"));
});

test("datos/presupuestos.json: ambos meses se mapean sin errores", () => {
  const datos = leerJson("../datos/presupuestos.json");
  for (const mes of ["2026-10", "2026-11"]) {
    const lista = aPresupuestos(datos[mes]);
    assert.equal(lista.length, 6);
  }
  assert.equal(aPresupuestos(datos["2026-11"]).find((p) => p.categoria === "comida")?.limite, 600);
});
