// @ts-check
// Reglas del presupuesto: funciones puras.
import { CATEGORIAS_GASTO } from "../modelos/tipos.js";
import { formatearSoles, leerMonto } from "../utils/moneda.js";
import { MONTO_MAX } from "./movimientos.js";

/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */
/** @typedef {import("../modelos/tipos.js").Presupuesto} Presupuesto */
/** @typedef {import("../modelos/tipos.js").ResumenPresupuesto} ResumenPresupuesto */

/**
 * Normal por debajo del 80 %; "Cerca del límite" del 80 % al 100 % inclusive;
 * "Te pasaste por S/ X" solo al pasar el 100 %. Límite 0 = sin límite: porcentaje 0 y normal.
 * Se compara en céntimos enteros para que 80 % y 100 % exactos no fallen por coma flotante.
 * @param {number} gastado Soles.
 * @param {number} limite Soles.
 * @returns {{ porcentaje: number, estado: "normal" | "cerca" | "excedido", avisoTexto: string }}
 */
export function calcularEstadoPresupuesto(gastado, limite) {
  const g = Math.round(gastado * 100);
  const l = Math.round(limite * 100);
  if (l <= 0) return { porcentaje: 0, estado: "normal", avisoTexto: "" };

  const porcentaje = (g * 100) / l; // multiplicar antes de dividir evita ruido como 79.60000000000001
  if (g > l) {
    return { porcentaje, estado: "excedido", avisoTexto: `Te pasaste por ${formatearSoles((g - l) / 100)}` };
  }
  if (g * 5 >= l * 4) return { porcentaje, estado: "cerca", avisoTexto: "Cerca del límite" };
  return { porcentaje, estado: "normal", avisoTexto: "" };
}

/**
 * Porcentaje para mostrar: truncado a 1 decimal. No decide el estado (eso es calcularEstadoPresupuesto).
 * Parte de céntimos enteros para que la coma flotante no baje un decimal.
 * @param {number} gastado Soles.
 * @param {number} limite Soles. 0 = sin límite.
 * @returns {number}
 */
export function porcentajeTruncado(gastado, limite) {
  const l = Math.round(limite * 100);
  return l <= 0 ? 0 : Math.floor((Math.round(gastado * 100) * 1000) / l) / 10;
}

/**
 * Valida lo escrito en el campo de límite: de 0 a MONTO_MAX, punto decimal y máximo 2 decimales.
 * @param {string} texto
 * @returns {{ ok: true, limite: number } | { ok: false, mensaje: string }}
 */
export function validarLimite(texto) {
  const limite = leerMonto(texto);
  if (texto.trim() === "") return { ok: false, mensaje: "Escribe un límite. Usa 0 para quitarlo." };
  if (Number.isNaN(limite)) return { ok: false, mensaje: "Escribe un número con punto decimal y máximo 2 decimales." };
  if (limite < 0 || limite > MONTO_MAX) return { ok: false, mensaje: "El límite debe estar entre S/ 0 y S/ 10 000." };
  return { ok: true, limite };
}

/**
 * Un resumen por cada categoría de gasto, en orden fijo. Ignora los ingresos.
 * @param {Pick<Movimiento, "tipo" | "categoria" | "monto">[]} movimientos Ya filtrados al mes.
 * @param {Presupuesto[]} presupuestos Límites del mismo mes.
 * @returns {ResumenPresupuesto[]}
 */
export function resumenPresupuestosDelMes(movimientos, presupuestos) {
  return CATEGORIAS_GASTO.map(({ id, etiqueta }) => {
    const centimos = movimientos
      .filter((m) => m.tipo === "gasto" && m.categoria === id)
      .reduce((suma, m) => suma + Math.round(m.monto * 100), 0);
    const gastado = centimos / 100;
    const registro = presupuestos.find((p) => p.categoria === id);
    const limite = registro?.limite ?? 0;
    return { categoria: id, etiqueta, limite, gastado, definido: !!registro, ...calcularEstadoPresupuesto(gastado, limite) };
  });
}
