// @ts-check
// Mapeadores DTO <-> Modelo con validación. Tabla de traducción: docs/api/mapeo-v1.md.
import { esFechaIso } from "../utils/fecha.js";

/** @typedef {import("./dto.js").MovimientoDTO} MovimientoDTO */
/** @typedef {import("./dto.js").CrearMovimientoDTO} CrearMovimientoDTO */
/** @typedef {import("./dto.js").PresupuestoDTO} PresupuestoDTO */
/** @typedef {import("./dto.js").GuardarPresupuestosDTO} GuardarPresupuestosDTO */
/** @typedef {import("./dto.js").ErrorDTO} ErrorDTO */
/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */
/** @typedef {import("../modelos/tipos.js").Presupuesto} Presupuesto */
/** @typedef {import("../modelos/tipos.js").ErrorApi} ErrorApi */

const CATEGORIAS_GASTO_DTO = ["COMIDA", "TRANSPORTE", "VIVIENDA", "SERVICIOS", "OCIO", "OTROS"];
const CATEGORIAS_INGRESO_DTO = ["TRABAJO", "OTROS_INGRESOS"];
const MONTO_MAX_CENTIMOS = 1_000_000;

/** Se lanza cuando un dato no cumple docs/api/contrato-v1.md. */
export class ErrorDeContrato extends Error {
  /**
   * @param {string} campo Nombre del campo del DTO (snake_case).
   * @param {string} mensaje
   */
  constructor(campo, mensaje) {
    super(`${campo}: ${mensaje}`);
    this.name = "ErrorDeContrato";
    this.campo = campo;
  }
}

/**
 * @param {any} dto
 * @param {string} campo
 * @returns {any}
 */
function requerido(dto, campo) {
  if (dto === null || typeof dto !== "object" || dto[campo] === undefined || dto[campo] === null) {
    throw new ErrorDeContrato(campo, "campo requerido");
  }
  return dto[campo];
}

/**
 * @param {any} dto
 * @param {string} campo
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function entero(dto, campo, min, max) {
  const v = requerido(dto, campo);
  if (!Number.isInteger(v) || v < min || v > max) {
    throw new ErrorDeContrato(campo, `debe ser un entero entre ${min} y ${max}`);
  }
  return v;
}

/**
 * @param {any} dto
 * @param {string} campo
 * @returns {string}
 */
function fechaIso(dto, campo) {
  const v = requerido(dto, campo);
  if (!esFechaIso(v)) throw new ErrorDeContrato(campo, "debe ser una fecha YYYY-MM-DD válida");
  return v;
}

/**
 * @param {any} dto
 * @param {string} campo
 * @returns {string}
 */
function texto(dto, campo) {
  const v = requerido(dto, campo);
  if (typeof v !== "string" || v.trim() === "") throw new ErrorDeContrato(campo, "debe ser un texto no vacío");
  return v;
}

/**
 * @param {any} dto
 * @param {string} campo
 * @param {string[]} validos
 * @returns {string}
 */
function enumeracion(dto, campo, validos) {
  const v = requerido(dto, campo);
  if (!validos.includes(v)) throw new ErrorDeContrato(campo, `valor desconocido: ${String(v)}`);
  return v;
}

/** @param {string} dto @returns {string} "OTROS_INGRESOS" -> "otros-ingresos" */
const aModeloEnum = (dto) => dto.toLowerCase().replace(/_/g, "-");
/** @param {string} modelo @returns {string} "otros-ingresos" -> "OTROS_INGRESOS" */
const aDtoEnum = (modelo) => modelo.toUpperCase().replace(/-/g, "_");

/**
 * @param {MovimientoDTO} dto
 * @returns {Movimiento}
 * @throws {ErrorDeContrato}
 */
export function aMovimiento(dto) {
  const id = texto(dto, "id");
  const tipo = enumeracion(dto, "tipo", ["GASTO", "INGRESO"]);
  const categoria = enumeracion(dto, "categoria", [...CATEGORIAS_GASTO_DTO, ...CATEGORIAS_INGRESO_DTO]);
  const esGasto = tipo === "GASTO";
  if (esGasto !== CATEGORIAS_GASTO_DTO.includes(categoria)) {
    throw new ErrorDeContrato("categoria", `no corresponde al tipo ${tipo}`);
  }
  return /** @type {Movimiento} */ ({
    id,
    tipo: aModeloEnum(tipo),
    categoria: aModeloEnum(categoria),
    monto: entero(dto, "monto_centimos", 1, MONTO_MAX_CENTIMOS) / 100,
    fecha: fechaIso(dto, "fecha"),
    descripcion: texto(dto, "descripcion"),
    creadoEn: fechaIso(dto, "creado_en"),
  });
}

/**
 * @param {MovimientoDTO[]} dtos
 * @returns {Movimiento[]}
 */
export function aMovimientos(dtos) {
  if (!Array.isArray(dtos)) throw new ErrorDeContrato("movimientos", "debe ser una lista");
  return dtos.map(aMovimiento);
}

/**
 * Entrada de formulario o modelo (sin id ni creadoEn) -> cuerpo de POST/PUT.
 * No valida reglas de negocio (60 días, 60 caracteres): las aplica la API.
 * @param {Pick<Movimiento, "tipo" | "categoria" | "monto" | "fecha" | "descripcion">} entrada
 * @returns {CrearMovimientoDTO}
 * @throws {ErrorDeContrato}
 */
export function aCrearMovimientoDto(entrada) {
  const tipo = aDtoEnum(String(entrada?.tipo));
  const categoria = aDtoEnum(String(entrada?.categoria));
  if (!["GASTO", "INGRESO"].includes(tipo)) throw new ErrorDeContrato("tipo", `valor desconocido: ${entrada?.tipo}`);
  if (![...CATEGORIAS_GASTO_DTO, ...CATEGORIAS_INGRESO_DTO].includes(categoria)) {
    throw new ErrorDeContrato("categoria", `valor desconocido: ${entrada?.categoria}`);
  }
  if (typeof entrada.monto !== "number" || !Number.isFinite(entrada.monto)) {
    throw new ErrorDeContrato("monto_centimos", "el monto debe ser un número");
  }
  return /** @type {CrearMovimientoDTO} */ ({
    tipo,
    categoria,
    monto_centimos: Math.round(entrada.monto * 100),
    fecha: entrada.fecha,
    descripcion: entrada.descripcion,
  });
}

/**
 * @param {PresupuestoDTO} dto
 * @returns {Presupuesto}
 * @throws {ErrorDeContrato}
 */
export function aPresupuesto(dto) {
  return /** @type {Presupuesto} */ ({
    categoria: aModeloEnum(enumeracion(dto, "categoria", CATEGORIAS_GASTO_DTO)),
    limite: entero(dto, "limite_centimos", 0, MONTO_MAX_CENTIMOS) / 100,
  });
}

/**
 * @param {PresupuestoDTO[]} dtos
 * @returns {Presupuesto[]}
 */
export function aPresupuestos(dtos) {
  if (!Array.isArray(dtos)) throw new ErrorDeContrato("presupuestos", "debe ser una lista");
  return dtos.map(aPresupuesto);
}

/**
 * @param {Presupuesto[]} presupuestos
 * @returns {GuardarPresupuestosDTO}
 * @throws {ErrorDeContrato}
 */
export function aGuardarPresupuestosDto(presupuestos) {
  if (!Array.isArray(presupuestos)) throw new ErrorDeContrato("presupuestos", "debe ser una lista");
  return {
    presupuestos: presupuestos.map((p) => {
      const categoria = aDtoEnum(String(p?.categoria));
      if (!CATEGORIAS_GASTO_DTO.includes(categoria)) {
        throw new ErrorDeContrato("categoria", `valor desconocido: ${p?.categoria}`);
      }
      if (typeof p.limite !== "number" || !Number.isFinite(p.limite)) {
        throw new ErrorDeContrato("limite_centimos", "el límite debe ser un número");
      }
      return /** @type {PresupuestoDTO} */ ({ categoria, limite_centimos: Math.round(p.limite * 100) });
    }),
  };
}

/**
 * @param {ErrorDTO} dto
 * @returns {ErrorApi}
 * @throws {ErrorDeContrato}
 */
export function aErrorApi(dto) {
  const e = requerido(dto, "error");
  const detalles = Array.isArray(e.detalles) ? e.detalles : [];
  return {
    codigo: texto(e, "codigo"),
    mensaje: texto(e, "mensaje"),
    detalles: detalles.map((/** @type {any} */ d) => ({ campo: texto(d, "campo"), mensaje: texto(d, "mensaje") })),
  };
}
