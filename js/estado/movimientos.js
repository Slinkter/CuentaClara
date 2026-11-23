// @ts-check
// Acciones del estado de movimientos. La API llega por parámetro; nunca se toca el DOM ni localStorage.

/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */
/** @typedef {{ estado: "cargando" | "lista" | "vacio" | "error", mes: string, movimientos: Movimiento[], error: string | null }} EstadoMovimientos */

/** @type {EstadoMovimientos} */
export const estadoInicialMovimientos = { estado: "cargando", mes: "", movimientos: [], error: null };

/** Contador de pedidos por store: solo el último pedido puede escribir el estado. */
const pedidos = new WeakMap();

/** @param {unknown} e */
export const mensajeDe = (e) => (e instanceof Error ? e.message : "No pudimos cargar los datos.");

/**
 * Siempre termina en lista, vacio o error; nunca queda en cargando.
 * @param {ReturnType<typeof import("./store.js").crearStore<EstadoMovimientos>>} store
 * @param {{ listarMovimientos(mes: string): Promise<Movimiento[]> }} api
 * @param {string} mes YYYY-MM.
 */
export async function cargarMes(store, api, mes) {
  const pedido = (pedidos.get(store) ?? 0) + 1;
  pedidos.set(store, pedido);
  store.actualizar({ estado: "cargando", mes, error: null });
  try {
    const movimientos = await api.listarMovimientos(mes);
    if (pedido !== pedidos.get(store)) return;
    store.actualizar({ estado: movimientos.length ? "lista" : "vacio", movimientos });
  } catch (e) {
    if (pedido !== pedidos.get(store)) return;
    store.actualizar({ estado: "error", movimientos: [], error: mensajeDe(e) });
  }
}

/**
 * Si la API rechaza, la lista queda como estaba y se devuelve el error.
 * @param {ReturnType<typeof import("./store.js").crearStore<EstadoMovimientos>>} store
 * @param {{ eliminarMovimiento(id: string): Promise<void>, listarMovimientos(mes: string): Promise<Movimiento[]> }} api
 * @param {string} id
 * @returns {Promise<{ ok: true } | { ok: false, error: { codigo: string, mensaje: string } }>}
 */
export async function eliminarMovimiento(store, api, id) {
  try {
    await api.eliminarMovimiento(id);
  } catch (e) {
    const codigo = /** @type {any} */ (e)?.codigo ?? "ERROR_INTERNO";
    return { ok: false, error: { codigo, mensaje: mensajeDe(e) } };
  }
  await cargarMes(store, api, store.obtener().mes);
  return { ok: true };
}
