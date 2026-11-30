// @ts-check
// Reglas de negocio de movimientos: funciones puras. "hoy" siempre llega por parámetro (YYYY-MM-DD).
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO } from "../modelos/tipos.js";
import { diferenciaEnDias, esFechaIso, esMesEnCurso } from "../utils/fecha.js";

/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */

export const MONTO_MAX = 10_000;
export const DIAS_MAX_ATRAS = 60;
export const DESCRIPCION_MAX = 60;

/**
 * Valida una entrada de formulario (Modelo sin id ni creadoEn). Mismas reglas al crear y al editar.
 * @param {Pick<Movimiento, "tipo" | "categoria" | "monto" | "fecha" | "descripcion">} entrada
 * @param {string} hoy YYYY-MM-DD.
 * @returns {{ ok: boolean, errores: { campo: string, mensaje: string }[] }}
 */
export function validarMovimiento(entrada, hoy) {
  /** @type {{ campo: string, mensaje: string }[]} */
  const errores = [];
  const error = (/** @type {string} */ campo, /** @type {string} */ mensaje) => errores.push({ campo, mensaje });

  if (entrada.tipo !== "gasto" && entrada.tipo !== "ingreso") error("tipo", "Elige Gasto o Ingreso.");

  const validas = entrada.tipo === "ingreso" ? CATEGORIAS_INGRESO : CATEGORIAS_GASTO;
  if (!validas.some((c) => c.id === entrada.categoria)) error("categoria", "Elige una categoría válida para el tipo.");

  const { monto } = entrada;
  if (typeof monto !== "number" || !Number.isFinite(monto)) {
    error("monto", "Escribe el monto con punto decimal y máximo 2 decimales, sin separar miles con punto (ej. 1500.50).");
  } else if (monto <= 0 || monto > MONTO_MAX) {
    error("monto", "El monto debe ser mayor que S/ 0 y hasta S/ 10 000.");
  } else if (Math.abs(monto * 100 - Math.round(monto * 100)) > 1e-9) {
    error("monto", "El monto admite como máximo 2 decimales.");
  }

  if (!esFechaIso(entrada.fecha)) {
    error("fecha", "Escribe la fecha como AAAA-MM-DD.");
  } else {
    const atras = diferenciaEnDias(entrada.fecha, hoy);
    if (atras < 0) error("fecha", "La fecha no puede ser futura.");
    else if (atras > DIAS_MAX_ATRAS) error("fecha", "La fecha no puede ser anterior a los últimos 60 días.");
  }

  const descripcion = typeof entrada.descripcion === "string" ? entrada.descripcion : "";
  if (descripcion.trim() === "") error("descripcion", "Escribe una descripción.");
  else if (descripcion.length > DESCRIPCION_MAX) error("descripcion", "La descripción admite hasta 60 caracteres.");

  return { ok: errores.length === 0, errores };
}

/**
 * Solo se edita o elimina un movimiento del mes en curso.
 * @param {Pick<Movimiento, "fecha">} movimiento
 * @param {string} hoy YYYY-MM-DD.
 * @returns {boolean}
 */
export function puedeModificarMovimiento(movimiento, hoy) {
  return esMesEnCurso(movimiento.fecha, hoy);
}

/**
 * @template {Pick<Movimiento, "categoria">} T
 * @param {T[]} lista
 * @param {string} [categoria] "todas", vacío o ausente devuelve la lista completa.
 * @returns {T[]}
 */
export function filtrarMovimientos(lista, categoria) {
  if (!categoria || categoria === "todas") return lista;
  return lista.filter((m) => m.categoria === categoria);
}

/**
 * Suma en céntimos para evitar deriva de coma flotante.
 * @param {Pick<Movimiento, "tipo" | "monto">[]} lista
 * @returns {{ gastos: number, ingresos: number, balance: number, cantidad: number }}
 */
export function calcularTotales(lista) {
  let gastos = 0;
  let ingresos = 0;
  for (const m of lista) {
    const centimos = Math.round(m.monto * 100);
    if (m.tipo === "gasto") gastos += centimos;
    else ingresos += centimos;
  }
  return { gastos: gastos / 100, ingresos: ingresos / 100, balance: (ingresos - gastos) / 100, cantidad: lista.length };
}
