// @ts-check
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { crearStore } from "../js/estado/store.js";
import { cargarMes, eliminarMovimiento, estadoInicialMovimientos } from "../js/estado/movimientos.js";
import { cargarPresupuesto, guardarPresupuestos, estadoInicialPresupuesto } from "../js/estado/presupuesto.js";
import { crearApi } from "../js/api/cuentaclara-api.js";

/** @param {string} ruta */
const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, import.meta.url), "utf8"));

function nuevaApi(extra = {}) {
  const datos = new Map();
  return crearApi({
    almacen: { getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => void datos.set(k, v) },
    semillaMovimientos: leer("../datos/movimientos.json"),
    semillaPresupuestos: leer("../datos/presupuestos.json"),
    hoy: () => "2026-11-23",
    ...extra,
  });
}

test("store: el estado está congelado y actualizar crea un objeto nuevo", () => {
  const store = crearStore({ a: 1, lista: [1] });
  const antes = store.obtener();
  assert.equal(Object.isFrozen(antes), true);
  store.actualizar({ a: 2 });
  assert.equal(store.obtener().a, 2);
  assert.equal(antes.a, 1);
  assert.notEqual(store.obtener(), antes);
  assert.throws(() => {
    "use strict";
    /** @type {any} */ (store.obtener()).a = 3;
  }, TypeError);
});

test("store: suscribir notifica cada cambio y devuelve cómo desuscribirse", () => {
  const store = crearStore({ n: 0 });
  /** @type {number[]} */
  const vistos = [];
  const baja = store.suscribir((estado) => vistos.push(estado.n));
  store.actualizar({ n: 1 });
  store.actualizar((e) => ({ n: e.n + 1 }));
  baja();
  store.actualizar({ n: 9 });
  assert.deepEqual(vistos, [1, 2]);
});

test("cargarMes: termina en 'lista' con los movimientos del mes", async () => {
  const store = crearStore(estadoInicialMovimientos);
  /** @type {string[]} */
  const fases = [];
  store.suscribir((e) => fases.push(e.estado));
  await cargarMes(store, nuevaApi(), "2026-11");
  assert.deepEqual(fases, ["cargando", "lista"]);
  assert.equal(store.obtener().estado, "lista");
  assert.equal(store.obtener().mes, "2026-11");
  assert.equal(store.obtener().movimientos.length, 17);
});

test("cargarMes: un mes sin datos termina en 'vacio'", async () => {
  const store = crearStore(estadoInicialMovimientos);
  await cargarMes(store, nuevaApi(), "2026-12");
  assert.equal(store.obtener().estado, "vacio");
  assert.deepEqual(store.obtener().movimientos, []);
});

test("cargarMes: si la API falla termina en 'error' y nunca queda en 'cargando'", async () => {
  const store = crearStore(estadoInicialMovimientos);
  await cargarMes(store, nuevaApi({ fallar: "movimientos" }), "2026-11");
  assert.equal(store.obtener().estado, "error");
  assert.ok(store.obtener().error);

  const raro = crearStore(estadoInicialMovimientos);
  await cargarMes(raro, { listarMovimientos: () => Promise.reject(new TypeError("boom")) }, "2026-11");
  assert.equal(raro.obtener().estado, "error");
});

test("cargarMes: la respuesta lenta de un pedido viejo no pisa al pedido nuevo (++pedido)", async () => {
  const respuestas = {
    "2026-10": { retardo: 40, datos: [{ id: "viejo", fecha: "2026-10-01" }] },
    "2026-11": { retardo: 1, datos: [{ id: "nuevo", fecha: "2026-11-01" }] },
  };
  const api = {
    listarMovimientos: (/** @type {"2026-10" | "2026-11"} */ mes) =>
      new Promise((resolver) => setTimeout(() => resolver(respuestas[mes].datos), respuestas[mes].retardo)),
  };
  const store = crearStore(estadoInicialMovimientos);
  await Promise.all([cargarMes(store, /** @type {any} */ (api), "2026-10"), cargarMes(store, /** @type {any} */ (api), "2026-11")]);
  assert.equal(store.obtener().mes, "2026-11");
  assert.deepEqual(store.obtener().movimientos.map((m) => m.id), ["nuevo"]);
  assert.equal(store.obtener().estado, "lista");
});

test("eliminarMovimiento: quita el movimiento y recarga la lista", async () => {
  const api = nuevaApi();
  const store = crearStore(estadoInicialMovimientos);
  await cargarMes(store, api, "2026-11");
  const res = await eliminarMovimiento(store, api, "mov_0009");
  assert.deepEqual(res, { ok: true });
  assert.equal(store.obtener().movimientos.length, 16);
  assert.equal(store.obtener().movimientos.some((m) => m.id === "mov_0009"), false);
});

test("eliminarMovimiento: un mes anterior devuelve FUERA_DE_MES_ACTUAL y deja la lista intacta", async () => {
  const api = nuevaApi();
  const store = crearStore(estadoInicialMovimientos);
  await cargarMes(store, api, "2026-10");
  const res = await eliminarMovimiento(store, api, "mov_0001");
  assert.equal(res.ok, false);
  assert.equal(res.error?.codigo, "FUERA_DE_MES_ACTUAL");
  assert.equal(store.obtener().estado, "lista");
  assert.equal(store.obtener().movimientos.length, 7);
});

test("cargarPresupuesto: calcula los resúmenes del mes y termina en 'lista'", async () => {
  const store = crearStore(estadoInicialPresupuesto);
  await cargarPresupuesto(store, nuevaApi(), "2026-11");
  const e = store.obtener();
  assert.equal(e.estado, "lista");
  assert.equal(e.resumenes.length, 6);
  assert.equal(e.resumenes.find((r) => r.categoria === "comida")?.avisoTexto, "Te pasaste por S/ 45.50");
});

test("cargarPresupuesto: sin límites guardados termina en 'vacio'; con fallo, en 'error'", async () => {
  const vacio = crearStore(estadoInicialPresupuesto);
  await cargarPresupuesto(vacio, nuevaApi(), "2026-12");
  assert.equal(vacio.obtener().estado, "vacio");

  const roto = crearStore(estadoInicialPresupuesto);
  await cargarPresupuesto(roto, nuevaApi({ fallar: "presupuesto" }), "2026-11");
  assert.equal(roto.obtener().estado, "error");
});

test("guardarPresupuestos: persiste el límite y recalcula barras y avisos", async () => {
  const api = nuevaApi();
  const store = crearStore(estadoInicialPresupuesto);
  await cargarPresupuesto(store, api, "2026-11");
  const res = await guardarPresupuestos(store, api, "2026-11", [{ categoria: "comida", limite: 1000 }]);
  assert.deepEqual(res, { ok: true });
  const comida = store.obtener().resumenes.find((r) => r.categoria === "comida");
  assert.equal(comida?.limite, 1000);
  assert.equal(comida?.estado, "normal");
});

test("guardarPresupuestos: un límite inválido devuelve VALIDACION y no cambia el estado", async () => {
  const api = nuevaApi();
  const store = crearStore(estadoInicialPresupuesto);
  await cargarPresupuesto(store, api, "2026-11");
  const res = await guardarPresupuestos(store, api, "2026-11", [{ categoria: "comida", limite: 10001 }]);
  assert.equal(res.ok, false);
  assert.equal(res.error?.codigo, "VALIDACION");
  assert.equal(store.obtener().resumenes.find((r) => r.categoria === "comida")?.limite, 600);
});

test("guardarPresupuestos: cambiar de mes antes de la respuesta conserva el mes nuevo", async () => {
  const base = nuevaApi();
  /** @type {() => void} */
  let responder = () => {};
  const api = {
    ...base,
    guardarPresupuestos: (/** @type {string} */ mes, /** @type {any[]} */ lista) =>
      new Promise((resolver) => (responder = () => resolver(base.guardarPresupuestos(mes, lista)))),
  };
  const store = crearStore(estadoInicialPresupuesto);
  await cargarPresupuesto(store, api, "2026-11");
  const guardado = guardarPresupuestos(store, api, "2026-11", [{ categoria: "comida", limite: 700 }]);
  await cargarPresupuesto(store, api, "2026-10");
  responder();
  assert.deepEqual(await guardado, { ok: true });
  assert.equal(store.obtener().mes, "2026-10");
  assert.equal(store.obtener().resumenes.find((r) => r.categoria === "comida")?.gastado, 450);
});

test("guardarPresupuestos: guardar una categoría conserva los otros 5 límites", async () => {
  const api = nuevaApi();
  const store = crearStore(estadoInicialPresupuesto);
  await cargarPresupuesto(store, api, "2026-11");
  await guardarPresupuestos(store, api, "2026-11", [{ categoria: "ocio", limite: 0 }]);
  assert.deepEqual(
    store.obtener().resumenes.map((r) => r.limite),
    [600, 200, 800, 150, 0, 100],
  );
});
