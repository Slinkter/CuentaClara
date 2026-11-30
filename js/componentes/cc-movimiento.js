// @ts-check
// <cc-movimiento>: fila de un movimiento. Contrato: docs/componentes-negocio.md.
// Sin Shadow DOM, sin CSS propio, sin importar API ni store.
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO } from "../modelos/tipos.js";
import { formatoLegible } from "../utils/fecha.js";
import { emitir, esc } from "../utils/html.js";
import { formatearSoles } from "../utils/moneda.js";

/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */

export class CcMovimiento extends HTMLElement {
  /** @type {Movimiento | null} */
  #movimiento = null;
  #puedeModificar = false;
  #urlEditar = "";

  /** @returns {Movimiento | null} */
  get movimiento() {
    return this.#movimiento;
  }

  set movimiento(valor) {
    this.#movimiento = valor;
    this.#dibujar();
  }

  /** @returns {boolean} */
  get puedeModificar() {
    return this.#puedeModificar;
  }

  set puedeModificar(valor) {
    this.#puedeModificar = Boolean(valor);
    this.#dibujar();
  }

  /** @returns {string} */
  get urlEditar() {
    return this.#urlEditar;
  }

  set urlEditar(valor) {
    this.#urlEditar = valor;
    this.#dibujar();
  }

  connectedCallback() {
    this.addEventListener("click", this.#alHacerClic);
    this.#dibujar();
  }

  disconnectedCallback() {
    this.removeEventListener("click", this.#alHacerClic);
  }

  /** @param {Event} e */
  #alHacerClic = (e) => {
    const boton = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest("button[data-accion]"));
    const m = this.#movimiento;
    if (!boton || !m || !this.#puedeModificar) return;
    if (boton.dataset.accion === "eliminar") emitir(this, "cc-solicitar-eliminar", { id: m.id, descripcion: m.descripcion });
  };

  #dibujar() {
    const m = this.#movimiento;
    if (!m) {
      this.innerHTML = "";
      return;
    }
    const esGasto = m.tipo === "gasto";
    const categoria = [...CATEGORIAS_GASTO, ...CATEGORIAS_INGRESO].find((c) => c.id === m.categoria);
    const monto = `${esGasto ? "-" : "+"}${formatearSoles(m.monto)}`;
    const acciones = this.#puedeModificar
      ? `<div class="list-row__acciones cluster">
          <a class="btn btn--secondary" href="${esc(this.#urlEditar)}" aria-label="Editar ${esc(m.descripcion)}">Editar</a>
          <button class="btn btn--danger" type="button" data-accion="eliminar" aria-label="Eliminar ${esc(m.descripcion)}">Eliminar</button>
        </div>`
      : `<p class="list-row__acciones texto-secundario">Solo lectura (mes anterior)</p>`;

    this.innerHTML = `<div class="list-row">
      <div class="list-row__principal">
        <p class="list-row__titulo">${esc(m.descripcion)}</p>
        <p class="texto-secundario">${esc(categoria?.etiqueta ?? m.categoria)} · ${esc(formatoLegible(m.fecha))}</p>
      </div>
      <div class="list-row__lado">
        <span class="badge">${esGasto ? "Gasto" : "Ingreso"}</span>
        <p class="list-row__monto">${esc(monto)}</p>
      </div>
      ${acciones}
    </div>`;
  }
}
