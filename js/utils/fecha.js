// @ts-check
// Utilidades puras de fecha (YYYY-MM-DD y YYYY-MM). No usan la zona horaria del equipo:
// todo se calcula con Date.UTC a partir de las partes de la cadena.

const RE_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;
const RE_MES = /^(\d{4})-(\d{2})$/;
const MS_POR_DIA = 86_400_000;
const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

/**
 * @param {string} fecha
 * @returns {boolean} true si es YYYY-MM-DD y existe en el calendario.
 */
export function esFechaIso(fecha) {
  const m = typeof fecha === "string" ? RE_FECHA.exec(fecha) : null;
  if (!m) return false;
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  return d.getUTCFullYear() === anio && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

/**
 * @param {string} mes
 * @returns {boolean} true si es YYYY-MM con mes de 01 a 12.
 */
export function esMesIso(mes) {
  const m = typeof mes === "string" ? RE_MES.exec(mes) : null;
  return m !== null && Number(m[2]) >= 1 && Number(m[2]) <= 12;
}

/**
 * @param {string} fecha YYYY-MM-DD válida.
 * @returns {string} YYYY-MM.
 */
export function mesDe(fecha) {
  return fecha.slice(0, 7);
}

/**
 * @param {string} fecha YYYY-MM-DD válida.
 * @returns {number} Milisegundos UTC a las 00:00.
 */
function aUtc(fecha) {
  const [a, m, d] = fecha.split("-").map(Number);
  return Date.UTC(a, m - 1, d);
}

/**
 * Días de `desde` a `hasta`. Positivo si `hasta` es posterior.
 * @param {string} desde YYYY-MM-DD.
 * @param {string} hasta YYYY-MM-DD.
 * @returns {number}
 */
export function diferenciaEnDias(desde, hasta) {
  return Math.round((aUtc(hasta) - aUtc(desde)) / MS_POR_DIA);
}

/**
 * Fecha de hoy en YYYY-MM-DD con la hora local del equipo.
 * @param {Date} [ahora]
 * @returns {string}
 */
export function hoyIso(ahora = new Date()) {
  const mm = String(ahora.getMonth() + 1).padStart(2, "0");
  const dd = String(ahora.getDate()).padStart(2, "0");
  return `${ahora.getFullYear()}-${mm}-${dd}`;
}

/**
 * @param {string} fecha YYYY-MM-DD.
 * @param {string} hoy YYYY-MM-DD.
 * @returns {boolean} true si `fecha` cae en el mismo mes que `hoy`.
 */
export function esMesEnCurso(fecha, hoy) {
  return mesDe(fecha) === mesDe(hoy);
}

/**
 * Formato legible es-PE: dd/mm/aaaa.
 * @param {string} fecha YYYY-MM-DD.
 * @returns {string}
 */
export function formatoLegible(fecha) {
  const [a, m, d] = fecha.split("-");
  return `${d}/${m}/${a}`;
}

/**
 * @param {string} mes YYYY-MM.
 * @returns {string} Ej. "Noviembre 2026".
 */
export function etiquetaMes(mes) {
  const [a, m] = mes.split("-");
  return `${MESES[Number(m) - 1]} ${a}`;
}
