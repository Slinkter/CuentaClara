// @ts-check
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { crearApi, ErrorDeApi } from "../js/api/cuentaclara-api.js";

/** @param {string} ruta */
const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), "utf8"));
const MOV = "cuentaclara.v1.movimientos";
const PRES = "cuentaclara.v1.presupuestos";
const HOY = "2026-11-23";

/** Almacén en memoria con la misma forma que localStorage. */
function almacenFalso() {
  /** @type {Map<string, string>} */
  const datos = new Map();
  return {
    datos,
    getItem: (/** @type {string} */ k) => (datos.has(k) ? /** @type {string} */ (datos.get(k)) : null),
    setItem: (/** @type {string} */ k, /** @type {string} */ v) => void datos.set(k, v),
  };
}

/** @param {Record<string, any>} [extra] */
function nuevaApi(extra = {}) {
  const almacen = almacenFalso();
  const api = crearApi({
    almacen,
    semillaMovimientos: leer("../datos/movimientos.json"),
    semillaPresupuestos: leer("../datos/presupuestos.json"),
    hoy: () => HOY,
    ...extra,
  });
  return { api, almacen };
}

const entrada = { tipo: "gasto", categoria: "comida", monto: 12.5, fecha: "2026-11-22", descripcion: "Prueba" };

/** Captura el error de una promesa rechazada. @param {Promise<any>} p */
async function error(p) {
  try {
    await p;
  } catch (e) {
    return e;
  }
  return assert.fail("debía rechazar");
}

test("listarMovimientos: lee la semilla, devuelve Modelos y ordena por fecha descendente", async () => {
  const { api } = nuevaApi();
  const lista = await api.listarMovimientos("2026-11");
  assert.equal(lista.length, 17);
  assert.equal(lista[0].fecha, "2026-11-22");
  assert.equal(typeof lista[0].monto, "number");
  assert.equal(lista[0].categoria, "comida");
  assert.equal((await api.listarMovimientos("2026-10")).length, 7);
  assert.deepEqual(await api.listarMovimientos("2026-12"), []);
});

test("listarMovimientos: mes inválido es VALIDACION", async () => {
  const { api } = nuevaApi();
  const e = await error(api.listarMovimientos("2026-13"));
  assert.ok(e instanceof ErrorDeApi);
  assert.equal(e.codigo, "VALIDACION");
});

test("crearMovimiento: persiste en el almacén con formato DTO bajo cuentaclara.v1.*", async () => {
  const { api, almacen } = nuevaApi();
  const creado = await api.crearMovimiento(entrada);
  assert.equal(creado.id, "mov_0025");
  assert.equal(creado.creadoEn, HOY);
  assert.equal(creado.monto, 12.5);

  const guardado = JSON.parse(/** @type {string} */ (almacen.getItem(MOV)));
  assert.equal(guardado.length, 25);
  assert.deepEqual(guardado.at(-1), {
    id: "mov_0025",
    tipo: "GASTO",
    categoria: "COMIDA",
    monto_centimos: 1250,
    fecha: "2026-11-22",
    descripcion: "Prueba",
    creado_en: HOY,
  });
  assert.ok(almacen.getItem(PRES));
});

test("crearMovimiento: lo guardado sobrevive a una instancia nueva con el mismo almacén", async () => {
  const { api, almacen } = nuevaApi();
  await api.crearMovimiento(entrada);
  const otra = crearApi({ almacen, semillaMovimientos: [], semillaPresupuestos: {}, hoy: () => HOY });
  assert.equal((await otra.listarMovimientos("2026-11")).length, 18);
});

test("crearMovimiento: datos inválidos son VALIDACION con detalles en snake_case", async () => {
  const { api } = nuevaApi();
  const e = await error(api.crearMovimiento({ ...entrada, monto: 0, descripcion: "" }));
  assert.ok(e instanceof ErrorDeApi);
  assert.equal(e.codigo, "VALIDACION");
  assert.deepEqual(e.detalles.map((d) => d.campo).sort(), ["descripcion", "monto_centimos"]);
});

test("actualizarMovimiento: edita un movimiento del mes en curso y conserva creadoEn", async () => {
  const { api } = nuevaApi();
  const editado = await api.actualizarMovimiento("mov_0009", { ...entrada, monto: 20, descripcion: "Menú corregido" });
  assert.equal(editado.id, "mov_0009");
  assert.equal(editado.monto, 20);
  assert.equal(editado.creadoEn, "2026-11-02");
  const lista = await api.listarMovimientos("2026-11");
  assert.equal(lista.find((m) => m.id === "mov_0009")?.descripcion, "Menú corregido");
});

test("actualizarMovimiento: mes anterior es FUERA_DE_MES_ACTUAL; inexistente es NO_ENCONTRADO", async () => {
  const { api } = nuevaApi();
  const fuera = await error(api.actualizarMovimiento("mov_0001", entrada));
  assert.ok(fuera instanceof ErrorDeApi);
  assert.equal(fuera.codigo, "FUERA_DE_MES_ACTUAL");
  const noExiste = await error(api.actualizarMovimiento("mov_9999", entrada));
  assert.equal(noExiste.codigo, "NO_ENCONTRADO");
});

test("actualizarMovimiento: aplica las mismas validaciones que crear", async () => {
  const { api } = nuevaApi();
  const e = await error(api.actualizarMovimiento("mov_0009", { ...entrada, fecha: "2026-11-24" }));
  assert.equal(e.codigo, "VALIDACION");
  assert.equal(e.detalles[0].campo, "fecha");
});

test("eliminarMovimiento: borra del mes en curso; mes anterior es FUERA_DE_MES_ACTUAL", async () => {
  const { api } = nuevaApi();
  await api.eliminarMovimiento("mov_0009");
  assert.equal((await api.listarMovimientos("2026-11")).length, 16);
  const fuera = await error(api.eliminarMovimiento("mov_0001"));
  assert.equal(fuera.codigo, "FUERA_DE_MES_ACTUAL");
  assert.equal((await api.listarMovimientos("2026-10")).length, 7);
  assert.equal((await error(api.eliminarMovimiento("mov_9999"))).codigo, "NO_ENCONTRADO");
});

test("presupuestos: lista por mes y devuelve [] si el mes no tiene límites", async () => {
  const { api } = nuevaApi();
  const lista = await api.listarPresupuestos("2026-11");
  assert.equal(lista.length, 6);
  assert.deepEqual(lista[0], { categoria: "comida", limite: 600 });
  assert.deepEqual(await api.listarPresupuestos("2026-12"), []);
});

test("guardarPresupuestos: mezcla por categoría, persiste en céntimos y valida", async () => {
  const { api, almacen } = nuevaApi();
  const lista = await api.guardarPresupuestos("2026-11", [{ categoria: "comida", limite: 700 }]);
  assert.equal(lista.length, 6);
  assert.equal(lista.find((p) => p.categoria === "comida")?.limite, 700);
  const guardado = JSON.parse(/** @type {string} */ (almacen.getItem(PRES)));
  assert.deepEqual(guardado["2026-11"][0], { categoria: "COMIDA", limite_centimos: 70000 });

  const nuevo = await api.guardarPresupuestos("2026-12", [{ categoria: "ocio", limite: 150.5 }]);
  assert.deepEqual(nuevo, [{ categoria: "ocio", limite: 150.5 }]);

  const e = await error(api.guardarPresupuestos("2026-11", [{ categoria: "comida", limite: 10000.01 }]));
  assert.equal(e.codigo, "VALIDACION");
  assert.equal(e.detalles[0].campo, "limite_centimos");
});

test("modo fallo: solo el recurso indicado responde ERROR_INTERNO", async () => {
  const { api } = nuevaApi({ fallar: "movimientos" });
  const e = await error(api.listarMovimientos("2026-11"));
  assert.ok(e instanceof ErrorDeApi);
  assert.equal(e.codigo, "ERROR_INTERNO");
  assert.equal((await api.listarPresupuestos("2026-11")).length, 6);

  const { api: api2 } = nuevaApi({ fallar: "presupuesto" });
  assert.equal((await error(api2.listarPresupuestos("2026-11"))).codigo, "ERROR_INTERNO");
  assert.equal((await api2.listarMovimientos("2026-11")).length, 17);
});

test("obtenerMovimiento: devuelve el Modelo de cualquier mes; inexistente es NO_ENCONTRADO; respeta ?fallo", async () => {
  const { api } = nuevaApi();
  assert.equal((await api.obtenerMovimiento("mov_0009")).monto, 18.5);
  assert.equal((await api.obtenerMovimiento("mov_0001")).fecha, "2026-10-01");
  const noExiste = await error(api.obtenerMovimiento("mov_9999"));
  assert.ok(noExiste instanceof ErrorDeApi);
  assert.equal(noExiste.codigo, "NO_ENCONTRADO");

  const { api: conFallo } = nuevaApi({ fallar: "movimientos" });
  assert.equal((await error(conFallo.obtenerMovimiento("mov_0009"))).codigo, "ERROR_INTERNO");
});

test("crearMovimiento: un id eliminado no se reutiliza, ni con otra instancia sobre el mismo almacén", async () => {
  const { api, almacen } = nuevaApi();
  await api.eliminarMovimiento("mov_0024"); // el mayor de la semilla, borrado antes de crear nada
  const primero = await api.crearMovimiento(entrada);
  assert.equal(primero.id, "mov_0025");
  await api.eliminarMovimiento(primero.id);
  const otra = crearApi({ almacen, hoy: () => HOY });
  assert.equal((await otra.crearMovimiento(entrada)).id, "mov_0026");
});
