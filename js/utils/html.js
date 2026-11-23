// @ts-check
// Utilidades de HTML para los componentes. Sin dependencias del DOM salvo CustomEvent.

const ENTIDADES = /** @type {Record<string, string>} */ ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
});

/**
 * Escapa texto para insertarlo en HTML o en atributos entre comillas.
 * @param {unknown} valor
 * @returns {string}
 */
export function esc(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (c) => ENTIDADES[c]);
}

/**
 * Dispara un CustomEvent que sube por el DOM.
 * @param {EventTarget} el
 * @param {string} nombre Con prefijo cc-.
 * @param {unknown} [detail]
 * @returns {boolean}
 */
export function emitir(el, nombre, detail) {
  return el.dispatchEvent(new CustomEvent(nombre, { bubbles: true, detail }));
}
