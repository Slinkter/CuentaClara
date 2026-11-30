// @ts-check
// Rutas hash compartibles de las 3 pantallas (Capa 5). Funciones puras: reciben el hash como texto.
// Si un parser devuelve valida: false, la pantalla corrige la URL (history.replaceState) con el constructor.
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO } from "./modelos/tipos.js";
import { esMesIso } from "./utils/fecha.js";

/** @typedef {import("./modelos/tipos.js").Categoria} Categoria */
/** @typedef {Categoria | "todas"} FiltroCategoria */

/** @type {ReadonlySet<string>} */
const FILTROS = new Set(["todas", ...[...CATEGORIAS_GASTO, ...CATEGORIAS_INGRESO].map((c) => c.id)]);

export const rutas = Object.freeze({
  /**
   * @param {string} mes YYYY-MM.
   * @param {FiltroCategoria} [categoria]
   */
  movimientos: (mes, categoria) =>
    !categoria || categoria === "todas" ? `movimientos.html#/${mes}` : `movimientos.html#/${mes}/${categoria}`,
  registrar: () => "registrar.html",
  /** @param {string} id */
  editar: (id) => `registrar.html#/editar/${encodeURIComponent(id)}`,
  /** @param {string} mes YYYY-MM. */
  presupuesto: (mes) => `presupuesto.html#/${mes}`,
});

/**
 * @param {string} hash
 * @returns {string[] | null} Segmentos tras "#/", o null si el hash no empieza así.
 */
function segmentos(hash) {
  return hash.startsWith("#/") ? hash.slice(2).split("/") : null;
}

/**
 * Conserva cada segmento correcto y reemplaza solo el malo, para que la URL corregida no pierda información.
 * @param {string} hash Ej. "#/2026-11/comida".
 * @param {string} mesPorDefecto YYYY-MM.
 * @returns {{ mes: string, categoria: FiltroCategoria, valida: boolean }}
 */
export function leerRutaMovimientos(hash, mesPorDefecto) {
  const partes = segmentos(hash) ?? [];
  const [mes = "", categoria] = partes;
  const mesOk = esMesIso(mes);
  const categoriaOk = categoria === undefined || FILTROS.has(categoria);
  return {
    mes: mesOk ? mes : mesPorDefecto,
    categoria: /** @type {FiltroCategoria} */ (categoria !== undefined && categoriaOk ? categoria : "todas"),
    valida: mesOk && categoriaOk && partes.length <= 2,
  };
}

/**
 * @param {string} hash "" o "#" para crear; "#/editar/<id>" para editar.
 * @returns {{ modo: "crear" | "editar", id: string | null, valida: boolean }}
 */
export function leerRutaRegistrar(hash) {
  if (hash === "" || hash === "#") return { modo: "crear", id: null, valida: true };
  const partes = segmentos(hash);
  if (partes?.length === 2 && partes[0] === "editar" && partes[1] !== "") {
    try {
      return { modo: "editar", id: decodeURIComponent(partes[1]), valida: true };
    } catch {
      // "%" mal formado: se trata como ruta inválida
    }
  }
  return { modo: "crear", id: null, valida: false };
}

/**
 * @param {string} hash Ej. "#/2026-11".
 * @param {string} mesPorDefecto YYYY-MM.
 * @returns {{ mes: string, valida: boolean }}
 */
export function leerRutaPresupuesto(hash, mesPorDefecto) {
  const partes = segmentos(hash);
  const valida = partes?.length === 1 && esMesIso(partes[0]);
  return { mes: partes && valida ? partes[0] : mesPorDefecto, valida };
}

/**
 * @param {string} mes YYYY-MM válido.
 * @param {number} delta Meses a avanzar (negativo retrocede).
 * @returns {string} YYYY-MM.
 */
export function desplazarMes(mes, delta) {
  const [anio, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(anio, m - 1 + delta, 1)).toISOString().slice(0, 7);
}
