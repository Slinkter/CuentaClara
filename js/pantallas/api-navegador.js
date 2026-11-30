// @ts-check
// API simulada para las pantallas en el navegador.
import { cargarSemilla, crearApi } from "../api/cuentaclara-api.js";

/** @typedef {ReturnType<typeof crearApi>} Api */

/**
 * [HU01-7] Se crea en la primera llamada: si la semilla falla, el error llega a la pantalla
 * y el siguiente intento vuelve a leerla.
 * @param {() => string} hoy Devuelve el día actual (YYYY-MM-DD) en cada llamada.
 * @returns {Pick<Api, "listarMovimientos" | "obtenerMovimiento" | "crearMovimiento" | "actualizarMovimiento" | "eliminarMovimiento">}
 */
export function apiDelNavegador(hoy) {
  /** @type {Promise<Api> | null} */
  let promesa = null;
  const obtener = () =>
    (promesa ??= cargarSemilla()
      .then((semillas) => {
        // [HU01-6] ?fallo=movimientos fuerza el estado de error.
        const fallo = new URLSearchParams(location.search).get("fallo");
        const fallar = fallo === "movimientos" ? fallo : undefined;
        return crearApi({ ...semillas, fallar, hoy, retardoMs: 300 });
      })
      .catch((e) => {
        promesa = null;
        throw e;
      }));
  return {
    listarMovimientos: async (mes) => (await obtener()).listarMovimientos(mes),
    obtenerMovimiento: async (id) => (await obtener()).obtenerMovimiento(id),
    crearMovimiento: async (entrada) => (await obtener()).crearMovimiento(entrada),
    actualizarMovimiento: async (id, entrada) => (await obtener()).actualizarMovimiento(id, entrada),
    eliminarMovimiento: async (id) => (await obtener()).eliminarMovimiento(id),
  };
}
