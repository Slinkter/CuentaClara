// @ts-check
// Acciones del estado del presupuesto. La API llega por parámetro; nunca se toca el DOM ni localStorage.
import { resumenPresupuestosDelMes } from "../logica/presupuesto.js";
import { mensajeDe } from "./movimientos.js";

/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */
/** @typedef {import("../modelos/tipos.js").Presupuesto} Presupuesto */
/** @typedef {import("../modelos/tipos.js").ResumenPresupuesto} ResumenPresupuesto */
/** @typedef {{ estado: "cargando" | "lista" | "vacio" | "error", mes: string, resumenes: ResumenPresupuesto[], error: string | null }} EstadoPresupuesto */
/** @typedef {{ listarMovimientos(mes: string): Promise<Movimiento[]>, listarPresupuestos(mes: string): Promise<Presupuesto[]>, guardarPresupuestos(mes: string, lista: Presupuesto[]): Promise<Presupuesto[]> }} ApiPresupuesto */

/** @type {EstadoPresupuesto} */
export const estadoInicialPresupuesto = { estado: "cargando", mes: "", resumenes: [], error: null };

/** Contador de pedidos por store: solo el último pedido puede escribir el estado. */
const pedidos = new WeakMap();

/**
 * Los montos consumidos salen de los gastos reales del mes. Estado "vacio" = el mes aún no tiene límites.
 * @param {ReturnType<typeof import("./store.js").crearStore<EstadoPresupuesto>>} store
 * @param {ApiPresupuesto} api
 * @param {string} mes YYYY-MM.
 */
export async function cargarPresupuesto(store, api, mes) {
  const pedido = (pedidos.get(store) ?? 0) + 1;
  pedidos.set(store, pedido);
  store.actualizar({ estado: "cargando", mes, error: null });
  try {
    const [movimientos, presupuestos] = await Promise.all([api.listarMovimientos(mes), api.listarPresupuestos(mes)]);
    if (pedido !== pedidos.get(store)) return;
    store.actualizar({
      estado: presupuestos.length ? "lista" : "vacio",
      resumenes: resumenPresupuestosDelMes(movimientos, presupuestos),
    });
  } catch (e) {
    if (pedido !== pedidos.get(store)) return;
    store.actualizar({ estado: "error", resumenes: [], error: mensajeDe(e) });
  }
}

/**
 * Si la API rechaza, el estado queda como estaba y se devuelve el error.
 * @param {ReturnType<typeof import("./store.js").crearStore<EstadoPresupuesto>>} store
 * @param {ApiPresupuesto} api
 * @param {string} mes YYYY-MM.
 * @param {Presupuesto[]} lista
 * @returns {Promise<{ ok: true } | { ok: false, error: { codigo: string, mensaje: string } }>}
 */
export async function guardarPresupuestos(store, api, mes, lista) {
  try {
    await api.guardarPresupuestos(mes, lista);
  } catch (e) {
    const codigo = /** @type {any} */ (e)?.codigo ?? "ERROR_INTERNO";
    return { ok: false, error: { codigo, mensaje: mensajeDe(e) } };
  }
  // Si Diego cambió de mes mientras se guardaba, recargar pisaría el mes nuevo.
  if (store.obtener().mes === mes) await cargarPresupuesto(store, api, mes);
  return { ok: true };
}
