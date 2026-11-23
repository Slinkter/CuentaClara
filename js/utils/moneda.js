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
