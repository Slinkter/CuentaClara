// @ts-check
// Pantalla para registrar, editar y eliminar un movimiento (HU-02).
import { DESCRIPCION_MAX, DIAS_MAX_ATRAS, puedeModificarMovimiento, validarMovimiento } from "../logica/movimientos.js";
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO } from "../modelos/tipos.js";
import { leerRutaRegistrar, rutas } from "../rutas.js";
import { hoyIso, mesDe } from "../utils/fecha.js";
import { esc } from "../utils/html.js";
import { leerMonto } from "../utils/moneda.js";
import { apiDelNavegador } from "./api-navegador.js";

/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */
/** @typedef {Pick<ReturnType<typeof apiDelNavegador>, "obtenerMovimiento" | "crearMovimiento" | "actualizarMovimiento" | "eliminarMovimiento">} ApiRegistrar */

/** En orden visual: el foco va al primero con error. */
const CAMPOS = ["monto", "categoria", "fecha", "descripcion"];
const SOLO_MES_EN_CURSO = "Solo se pueden editar o eliminar movimientos del mes en curso.";

/**
 * @param {Object} [opciones]
 * @param {HTMLElement} [opciones.raiz] El <main> con el formulario.
 * @param {string} [opciones.hoy] YYYY-MM-DD fija (pruebas). Sin ella se lee el día actual en cada uso.
 * @param {ApiRegistrar} [opciones.api]
 */
export function montarRegistrar({
  raiz = /** @type {HTMLElement} */ (document.querySelector("main")),
  hoy,
  api = apiDelNavegador(() => hoy ?? hoyIso()),
} = {}) {
  // Una pestaña puede quedar abierta varios días: "hoy" no se guarda.
  const hoyActual = () => hoy ?? hoyIso();
  const uno = (/** @type {string} */ selector) => /** @type {HTMLElement} */ (raiz.querySelector(selector));
  const zona = (/** @type {string} */ nombre) => uno(`[data-zona="${nombre}"]`);

  const titulo = uno("h1");
  const form = /** @type {HTMLFormElement} */ (uno("form"));
  const campos = /** @type {HTMLFieldSetElement} */ (zona("campos"));
  const monto = /** @type {HTMLInputElement} */ (uno("#monto"));
  const categoria = /** @type {HTMLSelectElement} */ (uno("#categoria"));
  const fecha = /** @type {HTMLInputElement} */ (uno("#fecha"));
  const descripcion = /** @type {HTMLTextAreaElement} */ (uno("#descripcion"));
  const botonEliminar = /** @type {HTMLButtonElement} */ (uno("[data-accion='eliminar']"));
  const botonGuardar = /** @type {HTMLButtonElement} */ (document.querySelector(`button[form="${form.id}"]`));
  const barra = /** @type {HTMLElement} */ (botonGuardar.parentElement);
  const zonaBloqueo = zona("bloqueo");
  const zonaCarga = zona("carga");
  const zonaConfirmacion = zona("confirmacion");
  const zonaError = zona("error-envio");
  const zonaExito = zona("exito");

  /** Movimiento en edición; null al crear. @type {Movimiento | null} */
  let actual = null;
  let editando = false;
  let ocupado = false;
  /** Último día aplicado al formulario. */
  let dia = hoyActual();
  /** true cuando la fecha ya no es la de por defecto: la eligió el usuario. */
  let fechaTocada = false;
  /** Cada cambio de ruta sube el turno: las respuestas de una ruta anterior se descartan. */
  let turno = 0;

  const tipo = () => /** @type {HTMLInputElement} */ (form.querySelector("input[name='tipo']:checked")).value;
  const primerCampo = () => /** @type {HTMLElement} */ (form.querySelector("input[name='tipo']:checked"));

  // [HU02-2] Solo las categorías del tipo elegido.
  function pintarCategorias() {
    const lista = tipo() === "ingreso" ? CATEGORIAS_INGRESO : CATEGORIAS_GASTO;
    const anterior = categoria.value;
    categoria.innerHTML = lista.map((c) => `<option value="${c.id}">${esc(c.etiqueta)}</option>`).join("");
    if (lista.some((c) => c.id === anterior)) categoria.value = anterior;
  }

  // [HU02-5] Contador en vivo; el exceso se dice en texto.
  function pintarContador() {
    const n = descripcion.value.length;
    const exceso = n > DESCRIPCION_MAX ? " · Te pasaste del límite" : "";
    uno("#descripcion-cuenta").textContent = `${n}/${DESCRIPCION_MAX}${exceso}`;
  }

  const leerEntrada = () => ({
    tipo: /** @type {Movimiento["tipo"]} */ (tipo()),
    categoria: /** @type {Movimiento["categoria"]} */ (categoria.value),
    monto: leerMonto(monto.value), // [HU02-3]
    fecha: fecha.value,
    descripcion: descripcion.value,
  });

  /**
   * [HU02-8] Error junto al campo. No toca lo escrito.
   * @param {string} campo
   * @param {string} [mensaje] Vacío para limpiar.
   */
  function marcarError(campo, mensaje = "") {
    const control = uno(`#${campo}`);
    if (mensaje) control.setAttribute("aria-invalid", "true");
    else control.removeAttribute("aria-invalid");
    uno(`#${campo}-error`).textContent = mensaje && `✖ ${mensaje}`;
  }

  /** @param {boolean} valor Bloquea el envío doble y la otra acción. */
  function marcarOcupado(valor) {
    ocupado = valor;
    botonGuardar.disabled = valor;
    botonEliminar.disabled = valor;
  }

  function cerrarConfirmacion() {
    zonaConfirmacion.innerHTML = "";
  }

  /**
   * [HU02-6] Deshabilita guardar y eliminar y explica por qué.
   * @param {string} mensaje
   * @param {boolean} [conReintento]
   */
  function bloquear(mensaje, conReintento = false) {
    cerrarConfirmacion();
    zonaError.innerHTML = "";
    campos.disabled = true;
    botonGuardar.disabled = true;
    botonEliminar.disabled = true;
    const accion = conReintento
      ? `<button class="btn btn--secondary" type="button" data-accion="reintentar">Reintentar</button>`
      : `<button class="btn btn--secondary" type="button" data-accion="nuevo">Registrar otro</button>`;
    zonaBloqueo.innerHTML = `<div class="stack stack--s">
      <p class="alert alert--error" role="alert">✖ ${esc(mensaje)}</p>
      <div class="cluster"><a class="btn btn--secondary" href="movimientos.html">Ver movimientos</a>${accion}</div>
    </div>`;
  }

  /**
   * Bloqueo mientras el usuario usa el formulario: el control enfocado queda deshabilitado o desaparece.
   * @param {string} mensaje
   */
  function bloquearConFoco(mensaje) {
    bloquear(mensaje);
    /** @type {HTMLElement} */ (zonaBloqueo.querySelector("a")).focus();
  }

  /** @param {boolean} activa */
  function pintarCarga(activa) {
    form.setAttribute("aria-busy", String(activa));
    zonaCarga.textContent = activa ? "Cargando movimiento…" : "";
    zona("esqueleto").hidden = !activa;
  }

  /** [HU02-4] Rango del selector nativo: de hoy a 60 días atrás. */
  function fijarRangoFecha() {
    dia = hoyActual();
    fecha.max = dia;
    fecha.min = new Date(Date.parse(dia) - DIAS_MAX_ATRAS * 86_400_000).toISOString().slice(0, 10);
  }

  /** Al volver en otro día: nuevo rango, nueva fecha por defecto y regla del mes. No pisa lo que el usuario escribió. */
  function refrescarDia() {
    if (hoyActual() === dia) return;
    fijarRangoFecha();
    if (!editando && !fechaTocada) fecha.value = dia;
    if (actual && !puedeModificarMovimiento(actual, dia)) {
      actual = null;
      bloquearConFoco(SOLO_MES_EN_CURSO);
    }
  }

  /** Deja el formulario como recién abierto en modo crear. */
  function limpiar() {
    actual = null;
    form.reset();
    marcarOcupado(false);
    campos.disabled = false;
    botonGuardar.removeAttribute("aria-busy");
    botonGuardar.textContent = "Guardar movimiento";
    for (const campo of CAMPOS) marcarError(campo);
    cerrarConfirmacion();
    zonaBloqueo.innerHTML = "";
    zonaError.innerHTML = "";
    zonaExito.textContent = "";
    zona("despues").hidden = true;
    zona("eliminar").hidden = true;
    form.hidden = false;
    barra.hidden = false;
    pintarCarga(false);
    pintarCategorias();
    // [HU02-1] Fecha de hoy por defecto.
    fijarRangoFecha();
    fecha.value = dia;
    fechaTocada = false;
    pintarContador();
  }

  /** @param {Movimiento} m */
  function precargar(m) {
    /** @type {HTMLInputElement} */ (form.querySelector(`input[name='tipo'][value='${m.tipo}']`)).checked = true;
    pintarCategorias();
    categoria.value = m.categoria;
    monto.value = m.monto.toFixed(2);
    fecha.value = m.fecha;
    descripcion.value = m.descripcion;
    pintarContador();
  }

  /** @param {string} id */
  async function cargar(id) {
    const miTurno = turno;
    zonaBloqueo.innerHTML = "";
    campos.disabled = true;
    botonGuardar.disabled = true;
    pintarCarga(true);
    try {
      const m = await api.obtenerMovimiento(id);
      if (miTurno !== turno) return;
      pintarCarga(false);
      precargar(m);
      zona("eliminar").hidden = false;
      if (!puedeModificarMovimiento(m, hoyActual())) {
        bloquear(SOLO_MES_EN_CURSO);
        return;
      }
      actual = m;
      campos.disabled = false;
      marcarOcupado(false);
      primerCampo().focus();
    } catch (e) {
      if (miTurno !== turno) return;
      pintarCarga(false);
      if (/** @type {any} */ (e)?.codigo === "NO_ENCONTRADO") bloquear(`El movimiento no existe. ${SOLO_MES_EN_CURSO}`);
      else bloquear("No pudimos cargar el movimiento. Inténtalo otra vez.", true);
    }
  }

  // [HU02-1] La ruta decide el modo.
  function aplicarRuta() {
    turno += 1;
    const ruta = leerRutaRegistrar(location.hash);
    if (!ruta.valida) history.replaceState(null, "", location.pathname + location.search);
    editando = ruta.modo === "editar";
    limpiar();
    titulo.textContent = editando ? "Editar movimiento" : "Registrar movimiento";
    document.title = `${titulo.textContent} · CuentaClara`;
    if (editando) cargar(/** @type {string} */ (ruta.id));
  }

  /** [HU02-8] @param {string} mensaje @param {string} mes YYYY-MM. */
  function mostrarExito(mensaje, mes) {
    cerrarConfirmacion();
    zonaError.innerHTML = "";
    form.hidden = true;
    barra.hidden = true;
    zonaExito.textContent = `✓ ${mensaje}`;
    /** @type {HTMLAnchorElement} */ (zona("ver-movimientos")).href = rutas.movimientos(mes);
    zona("despues").hidden = false;
    zonaExito.focus();
  }

  /**
   * Un 404 o 409 bloquea; otro fallo deja los datos para reintentar.
   * @param {unknown} e
   * @param {string} intro
   * @returns {boolean} true si se puede reintentar.
   */
  function mostrarFallo(e, intro) {
    const { codigo, message } = /** @type {{ codigo?: string, message?: string }} */ (e);
    if (codigo === "NO_ENCONTRADO" || codigo === "FUERA_DE_MES_ACTUAL") {
      bloquearConFoco(`${intro} ${message}`);
      return false;
    }
    zonaError.innerHTML = `<p class="alert alert--error" role="alert">✖ ${esc(intro)} ${esc(message)}</p>`;
    return true;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (ocupado || botonGuardar.disabled || zonaConfirmacion.firstChild) return;
    zonaError.innerHTML = "";

    // [HU02-3] [HU02-4] [HU02-5] [HU02-6] Las mismas reglas al crear y al editar.
    const entrada = leerEntrada();
    const { ok, errores } = validarMovimiento(entrada, hoyActual());
    for (const campo of CAMPOS) marcarError(campo, errores.find((x) => x.campo === campo)?.mensaje);
    if (!ok) {
      uno("[aria-invalid='true']").focus();
      return;
    }

    const miTurno = turno;
    marcarOcupado(true);
    botonGuardar.setAttribute("aria-busy", "true");
    botonGuardar.textContent = "Guardando…";
    try {
      if (actual) await api.actualizarMovimiento(actual.id, entrada);
      else await api.crearMovimiento(entrada);
      if (miTurno !== turno) return;
      mostrarExito("Movimiento guardado.", mesDe(entrada.fecha));
    } catch (error) {
      if (miTurno !== turno) return;
      marcarOcupado(false);
      if (mostrarFallo(error, "No se pudo guardar.")) {
        zonaError.insertAdjacentHTML(
          "beforeend",
          `<button class="btn btn--secondary" type="button" data-accion="reintentar-envio">Reintentar</button>`,
        );
        /** @type {HTMLElement} */ (zonaError.querySelector("button")).focus();
      }
    } finally {
      if (miTurno === turno) {
        botonGuardar.removeAttribute("aria-busy");
        botonGuardar.textContent = "Guardar movimiento";
      }
    }
  });

  // [HU02-7] Confirmación dentro de la página.
  function pedirConfirmacion() {
    zonaError.innerHTML = "";
    botonGuardar.disabled = true;
    zonaConfirmacion.innerHTML = `<div class="alert stack stack--s" role="group" aria-labelledby="confirmar-titulo">
      <p id="confirmar-titulo"><strong>¿Eliminar este movimiento?</strong></p>
      <div class="cluster">
        <button class="btn btn--danger" type="button" data-accion="confirmar">Sí, eliminar</button>
        <button class="btn btn--secondary" type="button" data-accion="cancelar">Cancelar</button>
      </div>
    </div>`;
    /** @type {HTMLElement} */ (zonaConfirmacion.querySelector("[data-accion='cancelar']")).focus();
  }

  function cancelarEliminacion() {
    if (ocupado || !zonaConfirmacion.firstChild) return;
    cerrarConfirmacion();
    botonGuardar.disabled = false;
    botonEliminar.focus();
  }

  /** @param {HTMLButtonElement} boton */
  async function eliminar(boton) {
    if (ocupado || !actual) return;
    const { id, fecha: fechaGuardada } = actual;
    const miTurno = turno;
    const botones = zonaConfirmacion.querySelectorAll("button");
    marcarOcupado(true);
    for (const b of botones) b.disabled = true;
    boton.setAttribute("aria-busy", "true");
    boton.textContent = "Eliminando…";
    try {
      await api.eliminarMovimiento(id);
      if (miTurno !== turno) return;
      mostrarExito("Movimiento eliminado.", mesDe(fechaGuardada));
    } catch (e) {
      if (miTurno !== turno) return;
      marcarOcupado(false);
      cerrarConfirmacion();
      if (mostrarFallo(e, "No se pudo eliminar.")) botonEliminar.focus();
    }
  }

  raiz.addEventListener("click", (e) => {
    const boton = /** @type {HTMLButtonElement | null} */ (/** @type {Element} */ (e.target).closest("button[data-accion]"));
    const accion = boton?.dataset.accion;
    if (!boton || !accion) return;
    if (accion === "eliminar") pedirConfirmacion();
    if (accion === "cancelar") cancelarEliminacion();
    if (accion === "confirmar") eliminar(boton);
    if (accion === "reintentar-envio") form.requestSubmit(botonGuardar);
    if (accion === "reintentar") {
      raiz.focus();
      aplicarRuta();
    }
    if (accion === "nuevo") {
      // pushState no dispara hashchange y conserva ?fallo=.
      history.pushState(null, "", location.pathname + location.search);
      aplicarRuta();
      primerCampo().focus();
    }
  });

  form.addEventListener("change", (e) => {
    if (/** @type {HTMLInputElement} */ (e.target).name === "tipo") pintarCategorias();
  });

  form.addEventListener("input", (e) => {
    const { id } = /** @type {HTMLElement} */ (e.target);
    if (id === "descripcion") pintarContador();
    if (id === "fecha") fechaTocada = true;
    // Un campo ya marcado se revalida mientras se corrige.
    if (CAMPOS.includes(id) && uno(`#${id}`).hasAttribute("aria-invalid")) {
      marcarError(id, validarMovimiento(leerEntrada(), hoyActual()).errores.find((x) => x.campo === id)?.mensaje);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cancelarEliminacion();
  });

  // [HU02-9] "Saltar al contenido" no debe pisar la ruta guardada en el hash.
  document.querySelector(".skip-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    raiz.focus();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && !form.hidden) refrescarDia();
  });

  window.addEventListener("hashchange", aplicarRuta);
  aplicarRuta();
}
