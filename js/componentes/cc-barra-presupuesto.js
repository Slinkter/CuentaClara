// @ts-check
// <cc-barra-presupuesto>: avance de una categoría. Contrato: docs/componentes-negocio.md.
// Sin Shadow DOM, sin CSS propio, sin importar API ni store.
import { emitir, esc } from "../utils/html.js";
import { formatearSoles } from "../utils/moneda.js";

/** @typedef {import("../modelos/tipos.js").ResumenPresupuesto} ResumenPresupuesto */

/** Variante visual, ícono y texto del badge según el estado. El texto del aviso viene del resumen. */
const POR_ESTADO = {
  normal: { clase: "ok", icono: "✓", texto: "Normal" },
  cerca: { clase: "warn", icono: "⚠", texto: "Cerca del límite" },
  excedido: { clase: "over", icono: "✖", texto: "Te pasaste por S/ X" },
};

export class CcBarraPresupuesto extends HTMLElement {
  /** @type {ResumenPresupuesto | null} */
  #resumen = null;

  /** @returns {ResumenPresupuesto | null} */
  get resumen() {
    return this.#resumen;
  }

  set resumen(valor) {
    this.#resumen = valor;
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
    const boton = /** @type {Element} */ (e.target).closest("button[data-accion='editar-limite']");
    if (boton && this.#resumen) emitir(this, "cc-editar-limite", { categoria: this.#resumen.categoria });
  };

  #dibujar() {
    const r = this.#resumen;
    if (!r) {
      this.innerHTML = "";
      return;
    }
    const v = POR_ESTADO[r.estado] ?? POR_ESTADO.normal;
    const porcentaje = Math.round(r.porcentaje);
    const valor = Math.min(100, porcentaje);
    const excedido = r.estado === "excedido";
    const textoAviso = r.avisoTexto || v.texto;
    const montos = r.limite > 0 ? `${formatearSoles(r.gastado)} de ${formatearSoles(r.limite)}` : "Sin límite definido";

    this.innerHTML = `<article class="card card--${v.clase} stack stack--s">
      <div class="cluster cluster--entre">
        <h3>${esc(r.etiqueta)}</h3>
        <span>${porcentaje} %</span>
      </div>
      <div class="progress progress--${v.clase}" role="progressbar"
        aria-label="${esc(r.etiqueta)}: ${porcentaje} % del límite"
        aria-valuenow="${valor}" aria-valuemin="0" aria-valuemax="100"${excedido ? ` aria-valuetext="${porcentaje} % del límite, excedido"` : ""}
        style="--valor: ${valor}%"><span class="progress__fill"></span></div>
      <p>${esc(montos)}</p>
      <span class="badge badge--${v.clase}">${v.icono} ${esc(textoAviso)}</span>
      <button class="btn btn--ghost" type="button" data-accion="editar-limite" aria-label="Editar límite de ${esc(r.etiqueta)}">Editar límite</button>
    </article>`;
  }
}
