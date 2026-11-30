// @ts-check
// <cc-barra-presupuesto>: avance de una categoría. Contrato: docs/componentes-negocio.md.
// Sin Shadow DOM, sin CSS propio, sin importar API ni store.
import { porcentajeTruncado } from "../logica/presupuesto.js";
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
  #editable = false;
  #editando = false;
  #guardando = false;

  /** @returns {ResumenPresupuesto | null} */
  get resumen() {
    return this.#resumen;
  }

  set resumen(valor) {
    this.#resumen = valor;
    this.#dibujar();
  }

  get editable() {
    return this.#editable;
  }

  set editable(valor) {
    if (valor === this.#editable) return;
    this.#editable = valor;
    this.#dibujar();
  }

  get editando() {
    return this.#editando;
  }

  set editando(valor) {
    if (valor === this.#editando) return;
    this.#editando = valor;
    this.#guardando = false;
    this.#dibujar();
  }

  get guardando() {
    return this.#guardando;
  }

  /** No redibuja: conserva lo escrito. */
  set guardando(valor) {
    this.#guardando = valor;
    const enviar = this.querySelector("button[type='submit']");
    if (!enviar) return;
    for (const boton of this.querySelectorAll("button")) boton.disabled = valor;
    /** @type {HTMLInputElement} */ (this.querySelector("input")).readOnly = valor;
    if (valor) enviar.setAttribute("aria-busy", "true");
    else enviar.removeAttribute("aria-busy");
    enviar.textContent = valor ? "Guardando…" : "Guardar";
  }

  /**
   * Error del campo. No redibuja. Con "" lo quita.
   * @param {string} mensaje
   */
  mostrarError(mensaje) {
    const campo = this.querySelector("input");
    const caja = this.querySelector(".field__error");
    if (!campo || !caja) return;
    if (mensaje) campo.setAttribute("aria-invalid", "true");
    else campo.removeAttribute("aria-invalid");
    caja.textContent = mensaje ? `✖ ${mensaje}` : "";
  }

  /**
   * Error devuelto por la API, como alerta dentro de la tarjeta. No redibuja. Con "" lo quita.
   * @param {string} mensaje
   */
  mostrarErrorGuardado(mensaje) {
    const caja = this.querySelector("[data-error-guardado]");
    if (!caja) return;
    caja.innerHTML = mensaje ? `<p class="alert alert--error" role="alert">✖ ${esc(mensaje)}</p>` : "";
  }

  connectedCallback() {
    this.addEventListener("click", this.#alHacerClic);
    this.addEventListener("submit", this.#alEnviar);
    this.#dibujar();
  }

  disconnectedCallback() {
    this.removeEventListener("click", this.#alHacerClic);
    this.removeEventListener("submit", this.#alEnviar);
  }

  /** @param {Event} e */
  #alHacerClic = (e) => {
    const accion = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest("button[data-accion]"))
      ?.dataset.accion;
    if (!accion || !this.#resumen) return;
    emitir(this, `cc-${accion}`, { categoria: this.#resumen.categoria });
  };

  /** @param {Event} e */
  #alEnviar = (e) => {
    e.preventDefault();
    const campo = this.querySelector("input");
    if (!campo || !this.#resumen) return;
    emitir(this, "cc-guardar-limite", { categoria: this.#resumen.categoria, texto: campo.value });
  };

  /** @param {ResumenPresupuesto} r */
  #formulario(r) {
    const id = `limite-${esc(r.categoria)}`;
    // Un redibujo con la edición abierta no borra lo escrito.
    const escrito = this.querySelector("input")?.value ?? (r.definido ? String(r.limite) : "");
    return `<form class="stack stack--s" novalidate>
      <div class="field">
        <label class="field__label" for="${id}">Límite de ${esc(r.etiqueta)} en soles (S/)</label>
        <input class="field__control" id="${id}" type="text" inputmode="decimal" autocomplete="off"
          aria-describedby="${id}-error" value="${esc(escrito)}">
        <p class="field__error" id="${id}-error" aria-live="polite"></p>
      </div>
      <div class="cluster">
        <button class="btn btn--primary" type="submit">Guardar</button>
        <button class="btn btn--secondary" type="button" data-accion="cancelar-limite">Cancelar</button>
      </div>
      <div data-error-guardado></div>
    </form>`;
  }

  #dibujar() {
    const r = this.#resumen;
    if (!r) {
      this.innerHTML = "";
      return;
    }
    const v = POR_ESTADO[r.estado] ?? POR_ESTADO.normal;
    const porcentaje = porcentajeTruncado(r.gastado, r.limite);
    const valor = Math.min(100, porcentaje);
    const excedido = r.estado === "excedido";
    const textoAviso = r.avisoTexto || v.texto;
    let montos = `<p>Sin límite definido</p><p>Gastado: ${formatearSoles(r.gastado)}</p>`;
    if (r.limite > 0) {
      montos = `<p>${formatearSoles(r.gastado)} de ${formatearSoles(r.limite)}</p>`;
      // Si está excedido, el monto va en el aviso "Te pasaste por S/ X".
      if (!excedido) {
        const restante = (Math.round(r.limite * 100) - Math.round(r.gastado * 100)) / 100;
        montos += `<p>Quedan ${formatearSoles(restante)}</p>`;
      }
    }
    let accion = "";
    if (this.#editable) {
      accion = this.#editando
        ? this.#formulario(r)
        : `<button class="btn btn--ghost" type="button" data-accion="editar-limite" aria-label="Editar límite de ${esc(r.etiqueta)}">Editar límite</button>`;
    }

    this.innerHTML = `<article class="card card--${v.clase} stack stack--s">
      <div class="cluster cluster--entre">
        <h3>${esc(r.etiqueta)}</h3>
        <span>${porcentaje} %</span>
      </div>
      <div class="progress progress--${v.clase}" role="progressbar"
        aria-label="${esc(r.etiqueta)}: ${porcentaje} % del límite"
        aria-valuenow="${valor}" aria-valuemin="0" aria-valuemax="100"${excedido ? ` aria-valuetext="${porcentaje} % del límite, excedido"` : ""}
        style="--valor: ${valor}%"><span class="progress__fill"></span></div>
      ${montos}
      <span class="badge badge--${v.clase}">${v.icono} ${esc(textoAviso)}</span>
      ${accion}
    </article>`;
    if (this.#guardando) this.guardando = true;
  }
}
