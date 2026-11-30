// @ts-check
// Pantalla de movimientos del mes (HU-01). Flujo: ruta -> acciones -> store -> pintar -> eventos.
import "../componentes/index.js";
import { cargarSemilla, crearApi } from "../api/cuentaclara-api.js";
import { cargarMes, eliminarMovimiento, estadoInicialMovimientos } from "../estado/movimientos.js";
import { crearStore } from "../estado/store.js";
import { calcularTotales, filtrarMovimientos, puedeModificarMovimiento } from "../logica/movimientos.js";
import { CATEGORIAS_GASTO, CATEGORIAS_INGRESO } from "../modelos/tipos.js";
import { desplazarMes, leerRutaMovimientos, rutas } from "../rutas.js";
import { etiquetaMes, hoyIso, mesDe } from "../utils/fecha.js";
import { esc } from "../utils/html.js";
import { formatearSoles } from "../utils/moneda.js";

/** @typedef {import("../rutas.js").FiltroCategoria} FiltroCategoria */
/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */
/** @typedef {{ listarMovimientos(mes: string): Promise<Movimiento[]>, eliminarMovimiento(id: string): Promise<void> }} ApiMovimientos */

const FILTROS = /** @type {{ id: FiltroCategoria, etiqueta: string }[]} */ ([
  { id: "todas", etiqueta: "Todas" },
  ...CATEGORIAS_GASTO,
  ...CATEGORIAS_INGRESO,
]);

/**
 * [HU01-7] API simulada para el navegador. Se crea en la primera llamada: si la semilla falla,
 * el error llega a la pantalla y "Reintentar" vuelve a intentarlo.
 * @param {string} hoy YYYY-MM-DD.
 * @returns {ApiMovimientos}
 */
function apiDelNavegador(hoy) {
  /** @type {Promise<ReturnType<typeof crearApi>> | null} */
  let promesa = null;
  const obtener = () =>
    (promesa ??= cargarSemilla()
      .then((semillas) => {
        // [HU01-6] ?fallo=movimientos fuerza el estado de error.
        const fallo = new URLSearchParams(location.search).get("fallo");
        const fallar = fallo === "movimientos" ? fallo : undefined;
        return crearApi({ ...semillas, fallar, hoy: () => hoy, retardoMs: 300 });
      })
      .catch((e) => {
        promesa = null;
        throw e;
      }));
  return {
    listarMovimientos: async (mes) => (await obtener()).listarMovimientos(mes),
    eliminarMovimiento: async (id) => (await obtener()).eliminarMovimiento(id),
  };
}

/**
 * @param {Object} [opciones]
 * @param {HTMLElement} [opciones.raiz] El <main> con las zonas data-zona.
 * @param {string} [opciones.hoy] YYYY-MM-DD.
 * @param {ApiMovimientos} [opciones.api]
 */
export function montarMovimientos({
  raiz = /** @type {HTMLElement} */ (document.querySelector("main")),
  hoy = hoyIso(),
  api = apiDelNavegador(hoy),
} = {}) {
  const zona = (/** @type {string} */ nombre) =>
    /** @type {HTMLElement} */ (raiz.querySelector(`[data-zona="${nombre}"]`));
  const zonaMes = zona("mes");
  const zonaResumen = zona("resumen");
  const zonaFiltros = zona("filtros");
  const zonaAviso = zona("aviso");
  const zonaConteo = zona("conteo");
  const zonaLista = zona("lista");

  const store = crearStore(estadoInicialMovimientos);
  /** @type {FiltroCategoria} */
  let categoria = "todas";
  /** @type {{ caja: HTMLElement, origen: HTMLElement | null } | null} */
  let confirmacion = null;

  /** @param {string} mes @param {FiltroCategoria} filtro */
  const hashDe = (mes, filtro) => new URL(rutas.movimientos(mes, filtro), location.href).hash;

  // Los controles se crean una sola vez para no perder el foco al repintar.
  // [HU01-1] Selector de mes.
  zonaMes.innerHTML = `<a class="btn btn--secondary mes__anterior">Mes anterior</a>
    <span class="mes__actual"></span>
    <a class="btn btn--secondary mes__siguiente">Mes siguiente</a>`;
  const enlaceAnterior = /** @type {HTMLAnchorElement} */ (zonaMes.querySelector(".mes__anterior"));
  const enlaceSiguiente = /** @type {HTMLAnchorElement} */ (zonaMes.querySelector(".mes__siguiente"));
  const textoMes = /** @type {HTMLElement} */ (zonaMes.querySelector(".mes__actual"));

  // [HU01-3] Chips con aria-pressed; el estado activo también muestra ✓ (components.css).
  zonaFiltros.innerHTML = FILTROS.map(
    (f) => `<button class="chip" type="button" data-categoria="${f.id}" aria-pressed="false">${esc(f.etiqueta)}</button>`,
  ).join("");

  function pintarControles() {
    const { mes } = store.obtener();
    textoMes.textContent = etiquetaMes(mes);
    enlaceAnterior.href = hashDe(desplazarMes(mes, -1), categoria);
    enlaceSiguiente.href = hashDe(desplazarMes(mes, 1), categoria);
    for (const chip of zonaFiltros.querySelectorAll("button")) {
      chip.setAttribute("aria-pressed", String(chip.dataset.categoria === categoria));
    }
  }

  // [HU01-2] Totales del mes y subtotal del filtro, en soles.
  function pintarResumen() {
    const { estado, movimientos } = store.obtener();
    zonaResumen.hidden = estado === "cargando" || estado === "error";
    if (zonaResumen.hidden) return;
    const total = calcularTotales(movimientos);
    const filtrado = calcularTotales(filtrarMovimientos(movimientos, categoria));
    const etiqueta = FILTROS.find((f) => f.id === categoria)?.etiqueta ?? "";
    // Una categoría es de un solo tipo, así que gastos + ingresos es su subtotal.
    const subtotal =
      categoria === "todas"
        ? ""
        : `<p class="card">Subtotal ${esc(etiqueta)}: <strong>${formatearSoles(filtrado.gastos + filtrado.ingresos)}</strong></p>`;
    zonaResumen.innerHTML = `<div class="card split">
        <p>Gastos<br><span class="cifra">${formatearSoles(total.gastos)}</span></p>
        <p>Ingresos<br><span class="cifra">${formatearSoles(total.ingresos)}</span></p>
      </div>
      <p class="card cluster cluster--entre">Balance del mes <span class="cifra">${formatearSoles(total.balance)}</span></p>
      ${subtotal}`;
  }

  // [HU01-4] [HU01-6] Lista y estados.
  function pintarLista() {
    const { estado, mes, movimientos } = store.obtener();
    const visibles = filtrarMovimientos(movimientos, categoria);
    confirmacion = null;
    zonaLista.setAttribute("aria-busy", String(estado === "cargando"));
    // [HU01-6] El texto de carga va en la región role="status", fuera del contenedor aria-busy, para que se anuncie.
    zonaConteo.textContent =
      estado === "cargando"
        ? "Cargando movimientos…"
        : estado === "error"
          ? ""
          : `${visibles.length} ${visibles.length === 1 ? "movimiento" : "movimientos"} en ${etiquetaMes(mes)}`;

    if (estado === "cargando") {
      // [HU01-6] Cargando: skeleton oculto al lector de pantalla.
      zonaLista.innerHTML = `<div class="state" aria-hidden="true">
        <span class="skeleton"></span><span class="skeleton skeleton--corto"></span>
      </div>`;
    } else if (estado === "error") {
      // [HU01-6] Error con role="alert" y Reintentar.
      zonaLista.innerHTML = `<div class="state">
        <p class="alert alert--error" role="alert">✖ No pudimos cargar los movimientos. Inténtalo otra vez.</p>
        <button class="btn btn--secondary" type="button" data-accion="reintentar">Reintentar</button>
      </div>`;
    } else if (visibles.length === 0) {
      // [HU01-6] Vacío: si el mes tiene datos, el vacío es del filtro.
      zonaLista.innerHTML = movimientos.length
        ? `<div class="state">
            <p>No hay movimientos en esta categoría.</p>
            <button class="btn btn--secondary" type="button" data-accion="ver-todas">Ver todas las categorías</button>
          </div>`
        : `<div class="state">
            <p>No hay movimientos en este mes.</p>
            <a class="btn btn--secondary" href="${rutas.registrar()}">Registrar movimiento</a>
          </div>`;
    } else {
      const lista = document.createElement("ul");
      lista.className = "movimientos";
      lista.setAttribute("role", "list");
      for (const m of visibles) {
        const fila = /** @type {import("../componentes/cc-movimiento.js").CcMovimiento} */ (
          document.createElement("cc-movimiento")
        );
        fila.movimiento = m;
        fila.puedeModificar = puedeModificarMovimiento(m, hoy); // [HU01-5]
        const item = document.createElement("li");
        item.append(fila);
        lista.append(item);
      }
      zonaLista.replaceChildren(lista);
    }
  }

  function pintar() {
    pintarControles();
    pintarResumen();
    pintarLista();
  }

  // [HU01-3] La URL es la fuente del mes y la categoría.
  function aplicarRuta() {
    const ruta = leerRutaMovimientos(location.hash, mesDe(hoy));
    const canonico = hashDe(ruta.mes, ruta.categoria);
    // Un hash relativo conserva ?fallo= y no recarga la página.
    if (location.hash !== canonico) history.replaceState(null, "", canonico);
    categoria = ruta.categoria;
    zonaAviso.textContent = "";
    if (ruta.mes !== store.obtener().mes) cargarMes(store, api, ruta.mes);
    else pintar();
  }

  async function reintentar() {
    await cargarMes(store, api, store.obtener().mes);
    // El botón pulsado ya no existe: el foco va al nuevo Reintentar o al contenido.
    (zonaLista.querySelector("button[data-accion='reintentar']") ?? raiz).focus();
  }

  function cancelarEliminacion() {
    if (!confirmacion) return;
    const { caja, origen } = confirmacion;
    confirmacion = null;
    caja.remove();
    origen?.focus(); // [HU01-5] El foco vuelve al botón Eliminar.
  }

  /**
   * [HU01-5] Confirmación dentro de la página, debajo de la fila.
   * @param {HTMLElement} fila
   * @param {{ id: string, descripcion: string }} detalle
   */
  function pedirConfirmacion(fila, { id, descripcion }) {
    if (confirmacion?.caja.querySelector("button:disabled")) return; // hay una eliminación en curso
    confirmacion?.caja.remove();
    zonaAviso.textContent = "";
    const caja = document.createElement("div");
    caja.className = "alert stack stack--s";
    caja.setAttribute("role", "group");
    caja.setAttribute("aria-labelledby", "confirmar-titulo");
    caja.innerHTML = `<p id="confirmar-titulo"><strong>¿Eliminar este movimiento?</strong> ${esc(descripcion)}</p>
      <div class="cluster">
        <button class="btn btn--danger" type="button" data-accion="confirmar">Sí, eliminar</button>
        <button class="btn btn--secondary" type="button" data-accion="cancelar">Cancelar</button>
      </div>
      <p role="alert"></p>`;
    fila.after(caja);
    confirmacion = { caja, origen: fila.querySelector("button[data-accion='eliminar']") };

    const botones = caja.querySelectorAll("button");
    const [si, no] = botones;
    no.addEventListener("click", cancelarEliminacion);
    si.addEventListener("click", async () => {
      for (const b of botones) b.disabled = true;
      si.setAttribute("aria-busy", "true");
      si.textContent = "Eliminando…";
      const resultado = await eliminarMovimiento(store, api, id);
      if (resultado.ok) {
        zonaAviso.textContent = "✓ Movimiento eliminado.";
        zonaAviso.focus();
        return;
      }
      const mensaje = `✖ No se pudo eliminar. ${resultado.error.mensaje}`;
      if (!caja.isConnected) {
        zonaAviso.textContent = mensaje; // la lista se repintó mientras se esperaba
        return;
      }
      for (const b of botones) b.disabled = false;
      si.removeAttribute("aria-busy");
      si.textContent = "Sí, eliminar";
      /** @type {HTMLElement} */ (caja.querySelector("[role='alert']")).textContent = mensaje;
      no.focus();
    });
    no.focus();
  }

  zonaFiltros.addEventListener("click", (e) => {
    const chip = /** @type {Element} */ (e.target).closest("button");
    if (chip) location.hash = hashDe(store.obtener().mes, /** @type {FiltroCategoria} */ (chip.dataset.categoria));
  });

  zonaLista.addEventListener("click", (e) => {
    const accion = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest("[data-accion]"))?.dataset
      .accion;
    if (accion === "reintentar") reintentar();
    if (accion === "ver-todas") {
      location.hash = hashDe(store.obtener().mes, "todas");
      /** @type {HTMLElement | null} */ (zonaFiltros.querySelector("[data-categoria='todas']"))?.focus();
    }
  });

  // [HU01-5] Eventos de <cc-movimiento>.
  raiz.addEventListener("cc-editar", (e) => {
    location.assign(rutas.editar(/** @type {CustomEvent} */ (e).detail.id));
  });
  raiz.addEventListener("cc-solicitar-eliminar", (e) => {
    pedirConfirmacion(/** @type {HTMLElement} */ (e.target), /** @type {CustomEvent} */ (e).detail);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !confirmacion?.caja.querySelector("button:disabled")) cancelarEliminacion();
  });

  // [HU01-8] "Saltar al contenido" no debe pisar la ruta guardada en el hash.
  document.querySelector(".skip-link")?.addEventListener("click", (e) => {
    e.preventDefault();
    raiz.focus();
  });

  store.suscribir(pintar);
  window.addEventListener("hashchange", aplicarRuta);
  aplicarRuta();
}
