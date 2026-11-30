// @ts-check
// Formato de soles es-PE: "S/ 1 200.00" (espacio de miles, punto decimal).

/**
 * @param {number} monto Soles.
 * @returns {string}
 */
export function formatearSoles(monto) {
  const [entero, decimales] = Math.abs(monto).toFixed(2).split(".");
  const miles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${monto < 0 ? "-" : ""}S/ ${miles}.${decimales}`;
}

/**
 * Texto de un campo de monto a número. El rango lo valida validarMovimiento.
 * Los decimales se cuentan en el texto: Number("10.000") es 10 y escondería un "diez mil" mal escrito.
 * @param {string} texto Ej. "10 000.50".
 * @returns {number} NaN si no es un decimal con punto y hasta 2 decimales.
 */
export function leerMonto(texto) {
  const limpio = texto.replace(/\s/g, "");
  return /^-?(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(limpio) ? Number(limpio) : NaN;
}
