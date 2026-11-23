// @ts-check
// DTO de la API v1, fieles a docs/api/contrato-v1.md. Solo tipos: no hay código en este archivo.

/** @typedef {"GASTO" | "INGRESO"} TipoDto */
/** @typedef {"COMIDA" | "TRANSPORTE" | "VIVIENDA" | "SERVICIOS" | "OCIO" | "OTROS"} CategoriaGastoDto */
/** @typedef {"TRABAJO" | "OTROS_INGRESOS"} CategoriaIngresoDto */
/** @typedef {CategoriaGastoDto | CategoriaIngresoDto} CategoriaDto */

/**
 * @typedef {Object} MovimientoDTO
 * @property {string} id Formato `mov_0001`.
 * @property {TipoDto} tipo
 * @property {CategoriaDto} categoria
 * @property {number} monto_centimos Entero, 1 a 1000000.
 * @property {string} fecha YYYY-MM-DD.
 * @property {string} descripcion Máximo 60 caracteres.
 * @property {string} creado_en YYYY-MM-DD.
 */

/** @typedef {Omit<MovimientoDTO, "id" | "creado_en">} CrearMovimientoDTO */
/** @typedef {CrearMovimientoDTO} ActualizarMovimientoDTO */

/**
 * @typedef {Object} PresupuestoDTO
 * @property {CategoriaGastoDto} categoria
 * @property {number} limite_centimos Entero, 0 a 1000000.
 */

/**
 * @typedef {Object} GuardarPresupuestosDTO
 * @property {PresupuestoDTO[]} presupuestos
 */

/**
 * @typedef {Object} ErrorDTO
 * @property {{ codigo: string, mensaje: string, detalles?: { campo: string, mensaje: string }[] }} error
 */

/**
 * @typedef {Object} MovimientosRespuestaDTO
 * @property {string} mes YYYY-MM.
 * @property {MovimientoDTO[]} movimientos
 */

/**
 * @typedef {Object} PresupuestosRespuestaDTO
 * @property {string} mes YYYY-MM.
 * @property {PresupuestoDTO[]} presupuestos
 */

export {};
