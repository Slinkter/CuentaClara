// @ts-check
// Modelos de CuentaClara (Capa 2). Tipos y constantes sin lógica ni acceso al DOM.

/** @typedef {"gasto" | "ingreso"} TipoMovimiento */
/** @typedef {"comida" | "transporte" | "vivienda" | "servicios" | "ocio" | "otros"} CategoriaGasto */
/** @typedef {"trabajo" | "otros-ingresos"} CategoriaIngreso */
/** @typedef {CategoriaGasto | CategoriaIngreso} Categoria */

/**
 * @typedef {Object} Movimiento
 * @property {string} id
 * @property {TipoMovimiento} tipo
 * @property {Categoria} categoria
 * @property {number} monto Soles (18.5 = S/ 18.50).
 * @property {string} fecha YYYY-MM-DD.
 * @property {string} descripcion
 * @property {string} creadoEn YYYY-MM-DD.
 */

/**
 * @typedef {Object} Presupuesto
 * @property {CategoriaGasto} categoria
 * @property {number} limite Soles.
 */

/**
 * Resultado calculado por la lógica; no viaja por la API.
 * @typedef {Object} ResumenPresupuesto
 * @property {CategoriaGasto} categoria
 * @property {string} etiqueta Nombre visible de la categoría.
 * @property {number} limite Soles.
 * @property {number} gastado Soles.
 * @property {number} porcentaje 0 o más. Más de 100 significa excedido.
 * @property {"normal" | "cerca" | "excedido"} estado
 * @property {string} avisoTexto "", "Cerca del límite" o "Te pasaste por S/ X".
 * @property {boolean} definido true si hay registro de límite, aunque sea 0.
 */

/**
 * @typedef {Object} ErrorApi
 * @property {string} codigo
 * @property {string} mensaje
 * @property {{ campo: string, mensaje: string }[]} detalles
 */

/** Categorías fijas con etiqueta visible. @type {ReadonlyArray<{ id: CategoriaGasto, etiqueta: string }>} */
export const CATEGORIAS_GASTO = Object.freeze([
  { id: "comida", etiqueta: "Comida" },
  { id: "transporte", etiqueta: "Transporte" },
  { id: "vivienda", etiqueta: "Vivienda" },
  { id: "servicios", etiqueta: "Servicios" },
  { id: "ocio", etiqueta: "Ocio" },
  { id: "otros", etiqueta: "Otros" },
]);

/** @type {ReadonlyArray<{ id: CategoriaIngreso, etiqueta: string }>} */
export const CATEGORIAS_INGRESO = Object.freeze([
  { id: "trabajo", etiqueta: "Trabajo" },
  { id: "otros-ingresos", etiqueta: "Otros ingresos" },
]);

/** @type {ReadonlyArray<TipoMovimiento>} */
export const TIPOS = Object.freeze(["gasto", "ingreso"]);

/** Umbrales del presupuesto (fracción del límite). */
export const UMBRAL_CERCA = 0.8;
export const UMBRAL_EXCEDIDO = 1;
