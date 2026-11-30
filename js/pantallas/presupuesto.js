// @ts-check
// Pantalla de presupuesto por categoría (HU-03). Flujo: ruta -> acciones -> store -> pintar -> eventos.
import "../componentes/index.js";
import { cargarPresupuesto, estadoInicialPresupuesto, guardarPresupuestos } from "../estado/presupuesto.js";
import { crearStore } from "../estado/store.js";
import { validarLimite } from "../logica/presupuesto.js";
import { desplazarMes, leerRutaPresupuesto, rutas } from "../rutas.js";
import { etiquetaMes, hoyIso, mesDe } from "../utils/fecha.js";
import { apiDelNavegador } from "./api-navegador.js";

/** @typedef {import("../estado/presupuesto.js").ApiPresupuesto} ApiPresupuesto */
/** @typedef {import("../modelos/tipos.js").CategoriaGasto} CategoriaGasto */
/** @typedef {import("../componentes/cc-barra-presupuesto.js").CcBarraPresupuesto} Barra */

/**
 * @param {Object} [opciones]
 * @param {HTMLElement} [opciones.raiz] El <main> con las zonas data-zona.
 * @param {string} [opciones.hoy] YYYY-MM-DD fija (pruebas). Sin ella se lee el día actual en cada uso.
 * @param {ApiPresupuesto} [opciones.api]
 */
export function montarPresupuesto({
  raiz = /** @type {HTMLElement} */ (document.querySelector("main")),
  hoy,
  api = apiDelNavegador(() => hoy ?? hoyIso()),
} = {}) {
  // Una pestaña puede quedar abierta varios días: "hoy" no se guarda.
  const hoyActual = () => hoy ?? hoyIso();
  let diaPintado = hoyActual();
  const esEditable = (/** @type {string} */ mes) => mes === mesDe(hoyActual());

  const zona = (/** @type {string} */ nombre) =>
    /** @type {HTMLElement} */ (raiz.querySelector(`[data-zona="${nombre}"]`));
  const zonaMes = zona("mes");
  const zonaAviso = zona("aviso");
  const zonaCarga = zona("carga");
  const zonaSoloLectura = zona("solo-lectura");
  const zonaVacio = zona("vacio");
  const zonaLista = zona("lista");

  const store = crearStore(estadoInicialPresupuesto);
  /** Las 6 tarjetas se crean una vez y se conservan; solo cambia su resumen. @type {Map<string, Barra>} */
  const barras = new Map();

  /** Categoría de la única tarjeta abierta. @type {string | null} */
  let categoriaEnEdicion = null;
  /** Mes que se está guardando; null si no hay guardado en curso. @type {string | null} */
  let mesGuardando = null;
  let mesPintado = "";

  /** @param {string} mes */
  const hashDe = (mes) => new URL(rutas.presupuesto(mes), location.href).hash;

  // [HU03-1] Selector de mes. Los enlaces se crean una sola vez para no perder el foco.
  zonaMes.innerHTML = `<a class="btn btn--secondary mes__anterior">Mes anterior</a>
    <span class="mes__actual"></span>
    <a class="btn btn--secondary mes__siguiente">Mes siguiente</a>`;
  const enlaceAnterior = /** @type {HTMLAnchorElement} */ (zonaMes.querySelector(".mes__anterior"));
  const enlaceSiguiente = /** @type {HTMLAnchorElement} */ (zonaMes.querySelector(".mes__siguiente"));
  const textoMes = /** @type {HTMLElement} */ (zonaMes.querySelector(".mes__actual"));

  function cerrarEdicion() {
    const barra = categoriaEnEdicion ? barras.get(categoriaEnEdicion) : undefined;
    categoriaEnEdicion = null;
    if (barra) barra.editando = false;
  }

  function pintar() {
    const { estado, mes, resumenes } = store.obtener();
    // [HU03-4] La recarga posterior a un guardado no cambia las tarjetas por el skeleton: se perdería el foco.
    if (estado === "cargando" && mes === mesGuardando && mes === mesPintado) return;
    const editable = esEditable(mes);
    if (!editable || estado === "error") cerrarEdicion();
    mesPintado = estado === "cargando" ? "" : mes;
    diaPintado = hoyActual();

    textoMes.textContent = etiquetaMes(mes);
    enlaceAnterior.href = hashDe(desplazarMes(mes, -1));
    enlaceSiguiente.href = hashDe(desplazarMes(mes, 1));
    zonaSoloLectura.hidden = editable;
    zonaVacio.hidden = estado !== "vacio";
    // [HU03-5] Mensaje informativo del mes sin límites.
    zonaVacio.textContent = `Aún no hay límites en ${etiquetaMes(mes)}.${editable ? " Define el primero con «Editar límite»." : ""}`;
    zonaLista.setAttribute("aria-busy", String(estado === "cargando"));
    zonaCarga.textContent = estado === "cargando" ? "Cargando presupuesto…" : "";

    if (estado === "cargando") {
      zonaLista.innerHTML = `<div class="state" aria-hidden="true">
        <span class="skeleton"></span><span class="skeleton skeleton--corto"></span>
      </div>`;
    } else if (estado === "error") {
      zonaLista.innerHTML = `<div class="state">
        <p class="alert alert--error" role="alert">✖ No pudimos cargar el presupuesto. Inténtalo otra vez.</p>
        <button class="btn btn--secondary" type="button" data-accion="reintentar">Reintentar</button>
      </div>`;
    } else {
      // [HU03-2] [HU03-6] "lista" y "vacio": las 6 categorías en el orden que entrega la lógica.
      for (const resumen of resumenes) {
        let barra = barras.get(resumen.categoria);
        if (!barra) {
          barra = /** @type {Barra} */ (document.createElement("cc-barra-presupuesto"));
          barras.set(resumen.categoria, barra);
        }
        barra.editable = editable;
        barra.editando = resumen.categoria === categoriaEnEdicion;
        barra.resumen = resumen;
      }
      // Solo se insertan si no están: moverlas haría perder el foco.
      if (!zonaLista.querySelector("cc-barra-presupuesto")) zonaLista.replaceChildren(...barras.values());
    }
  }

  // [HU03-1] La URL es la fuente del mes.
  function aplicarRuta() {
    const { mes } = leerRutaPresupuesto(location.hash, mesDe(hoyActual()));
    const canonico = hashDe(mes);
    // Un hash relativo conserva ?fallo= y no recarga la página.
    if (location.hash !== canonico) history.replaceState(null, "", canonico);
    if (mes === store.obtener().mes) return pintar();
    zonaAviso.textContent = "";
    cerrarEdicion();
    cargarPresupuesto(store, api, mes);
  }

  async function reintentar() {
    await cargarPresupuesto(store, api, store.obtener().mes);
    if (store.obtener().estado !== "error") zonaAviso.textContent = "";
    // El botón pulsado ya no existe: el foco va al nuevo Reintentar o al contenido.
    (/** @type {HTMLElement | null} */ (zonaLista.querySelector("button[data-accion='reintentar']")) ?? raiz).focus();
  }

  const enfocar = (/** @type {Barra} */ barra, /** @type {string} */ selector) =>
    /** @type {HTMLElement | null} */ (barra.querySelector(selector))?.focus();

  /** [HU03-4] Abre la edición de una tarjeta y cierra la anterior. @param {string} categoria */
  function abrirEdicion(categoria) {
    const barra = barras.get(categoria);
    if (!barra || mesGuardando) return;
    // El día puede haber cambiado desde que se pintó.
    if (!esEditable(store.obtener().mes)) {
      pintar();
      zonaAviso.textContent = "El mes en curso cambió: este mes ahora es de solo lectura.";
      return;
    }
    zonaAviso.textContent = "";
    cerrarEdicion();
    categoriaEnEdicion = categoria;
    barra.editando = true;
    const campo = barra.querySelector("input");
    campo?.focus();
    // Seleccionado: lo que se escriba reemplaza el límite actual en vez de anteponerse.
    campo?.select();
  }

  function cancelarEdicion() {
    if (!categoriaEnEdicion || mesGuardando) return;
    const barra = /** @type {Barra} */ (barras.get(categoriaEnEdicion));
    cerrarEdicion();
    enfocar(barra, "[data-accion='editar-limite']");
  }

  /** [HU03-4] @param {CategoriaGasto} categoria @param {string} texto */
  async function guardar(categoria, texto) {
    const barra = barras.get(categoria);
    if (!barra || mesGuardando) return;
    barra.mostrarErrorGuardado("");
    const validacion = validarLimite(texto);
    if (!validacion.ok) {
      barra.mostrarError(validacion.mensaje);
      enfocar(barra, "input");
      return;
    }
    barra.mostrarError("");
    const { mes } = store.obtener();
    if (!esEditable(mes)) {
      pintar();
      zonaAviso.textContent = "El mes en curso cambió: este mes ahora es de solo lectura. No se guardó el límite.";
      raiz.focus();
      return;
    }
    const nombre = barra.resumen?.etiqueta ?? categoria;
    mesGuardando = mes;
    barra.guardando = true;
    const resultado = await guardarPresupuestos(store, api, mes, [{ categoria, limite: validacion.limite }]);
    mesGuardando = null;
    // Si Diego cambió de mes mientras se guardaba, la edición ya está cerrada y no se mueve el foco.
    const sigueAbierta = categoriaEnEdicion === categoria;

    if (!resultado.ok) {
      const mensaje = `No se pudo guardar el límite de ${nombre}. ${resultado.error.mensaje}`;
      if (!sigueAbierta) {
        zonaAviso.textContent = `✖ ${mensaje}`;
        return;
      }
      barra.guardando = false;
      barra.mostrarErrorGuardado(mensaje);
      enfocar(barra, "input");
      return;
    }

    const estado = store.obtener();
    const guardado = `✓ Límite de ${nombre} guardado.`;
    if (sigueAbierta) cerrarEdicion();
    if (estado.mes === mes && estado.estado === "error") {
      // pintar() ya cerró la edición y quitó las tarjetas: el foco va a "Reintentar".
      zonaAviso.textContent = `${guardado} No pudimos actualizar la pantalla.`;
      /** @type {HTMLElement | null} */ (zonaLista.querySelector("[data-accion='reintentar']"))?.focus();
      return;
    } else {
      // El aviso anuncia también el cruce de umbral ("Cerca del límite" o "Te pasaste por S/ X").
      const aviso = estado.mes === mes ? estado.resumenes.find((r) => r.categoria === categoria)?.avisoTexto : "";
      zonaAviso.textContent = aviso ? `${guardado} ${aviso}.` : guardado;
    }
    if (sigueAbierta) enfocar(barra, "[data-accion='editar-limite']");
  }

  // [HU03-4] Eventos de <cc-barra-presupuesto>.
  raiz.addEventListener("cc-editar-limite", (e) => abrirEdicion(/** @type {CustomEvent} */ (e).detail.categoria));
  raiz.addEventListener("cc-cancelar-limite", cancelarEdicion);
  raiz.addEventListener("cc-guardar-limite", (e) => {
    const { categoria, texto } = /** @type {CustomEvent} */ (e).detail;
    guardar(categoria, texto);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cancelarEdicion();
  });

  zonaLista.addEventListener("click", (e) => {
    if (/** @type {Element} */ (e.target).closest("[data-accion='reintentar']")) reintentar();
  });

  // "Saltar al contenido" no debe pisar la ruta guardada en el hash.
  document.querySelector(".skip-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    raiz.focus();
  });

  // [HU03-6] Al volver con Atrás desde la caché del navegador, los gastos pueden haber cambiado.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) cargarPresupuesto(store, api, store.obtener().mes);
  });

  // Al volver a la pestaña en otro día puede cambiar el mes en curso.
  document.addEventListener("visibilitychange", () => {
    // Con una edición válida abierta no se repinta: se perderían el foco y el error del campo.
    if (categoriaEnEdicion && esEditable(store.obtener().mes)) return;
    if (document.visibilityState === "visible" && hoyActual() !== diaPintado) pintar();
  });

  store.suscribir(pintar);
  window.addEventListener("hashchange", aplicarRuta);
  aplicarRuta();
}
