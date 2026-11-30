// @ts-check
// API simulada de CuentaClara (contrato: docs/api/contrato-v1.md). Única puerta a localStorage de toda la app.
// Guarda DTO en el almacén bajo claves cuentaclara.v1.* y devuelve Modelos.
import {
  aCrearMovimientoDto,
  aGuardarPresupuestosDto,
  aMovimiento,
  aMovimientos,
  aPresupuestos,
} from "../contratos/mapeadores.js";
import { MONTO_MAX, puedeModificarMovimiento, validarMovimiento } from "../logica/movimientos.js";
import { CATEGORIAS_GASTO } from "../modelos/tipos.js";
import { esMesIso, hoyIso, mesDe } from "../utils/fecha.js";

/** @typedef {import("../modelos/tipos.js").Movimiento} Movimiento */
/** @typedef {import("../modelos/tipos.js").Presupuesto} Presupuesto */
/** @typedef {import("../contratos/dto.js").MovimientoDTO} MovimientoDTO */
/** @typedef {import("../contratos/dto.js").PresupuestoDTO} PresupuestoDTO */
/** @typedef {{ getItem(clave: string): string | null, setItem(clave: string, valor: string): void }} Almacen */
/** @typedef {Pick<Movimiento, "tipo" | "categoria" | "monto" | "fecha" | "descripcion">} EntradaMovimiento */

export const CLAVE_MOVIMIENTOS = "cuentaclara.v1.movimientos";
export const CLAVE_PRESUPUESTOS = "cuentaclara.v1.presupuestos";
/** Mayor número de id usado: borrar un movimiento no libera su id. */
export const CLAVE_ULTIMO_ID = "cuentaclara.v1.ultimo_id";

/** Error con la forma del contrato: codigo, mensaje y detalles por campo (snake_case). */
export class ErrorDeApi extends Error {
  /**
   * @param {string} codigo VALIDACION | NO_ENCONTRADO | FUERA_DE_MES_ACTUAL | ERROR_INTERNO
   * @param {string} mensaje
   * @param {number} status HTTP simulado.
   * @param {{ campo: string, mensaje: string }[]} [detalles]
   */
  constructor(codigo, mensaje, status, detalles = []) {
    super(mensaje);
    this.name = "ErrorDeApi";
    this.codigo = codigo;
    this.status = status;
    this.detalles = detalles;
  }
}

/** Nombres del Modelo que cambian en el DTO. */
const CAMPO_DTO = { monto: "monto_centimos", limite: "limite_centimos" };

/** @param {string} campo */
const aCampoDto = (campo) => /** @type {Record<string, string>} */ (CAMPO_DTO)[campo] ?? campo;

/**
 * @param {{ campo: string, mensaje: string }[]} errores Campos del Modelo.
 * @returns {ErrorDeApi}
 */
function errorValidacion(errores) {
  const detalles = errores.map((e) => ({ campo: aCampoDto(e.campo), mensaje: e.mensaje }));
  return new ErrorDeApi("VALIDACION", "Revisa los campos marcados.", 422, detalles);
}

/**
 * Lee las semillas de datos/ (solo navegador). En pruebas se inyectan directamente.
 * @returns {Promise<{ semillaMovimientos: MovimientoDTO[], semillaPresupuestos: Record<string, PresupuestoDTO[]> }>}
 */
export async function cargarSemilla() {
  const leer = async (/** @type {string} */ nombre) => {
    const r = await fetch(new URL(`../../datos/${nombre}.json`, import.meta.url));
    if (!r.ok) throw new ErrorDeApi("ERROR_INTERNO", `No se pudo leer datos/${nombre}.json`, 500);
    return r.json();
  };
  const [semillaMovimientos, semillaPresupuestos] = await Promise.all([leer("movimientos"), leer("presupuestos")]);
  return { semillaMovimientos, semillaPresupuestos };
}

/**
 * @param {Object} [opciones]
 * @param {Almacen} [opciones.almacen] Por defecto localStorage.
 * @param {MovimientoDTO[]} [opciones.semillaMovimientos]
 * @param {Record<string, PresupuestoDTO[]>} [opciones.semillaPresupuestos]
 * @param {number} [opciones.retardoMs] Latencia simulada.
 * @param {() => string} [opciones.hoy] YYYY-MM-DD de hoy.
 * @param {"movimientos" | "presupuesto" | undefined} [opciones.fallar] Recurso que responde ERROR_INTERNO.
 */
export function crearApi({
  almacen = globalThis.localStorage,
  semillaMovimientos = [],
  semillaPresupuestos = {},
  retardoMs = 0,
  hoy = hoyIso,
  fallar,
} = {}) {
  /** @param {string} clave @param {unknown} semilla */
  function leer(clave, semilla) {
    const crudo = almacen.getItem(clave);
    if (crudo !== null) return JSON.parse(crudo);
    const inicial = structuredClone(semilla);
    almacen.setItem(clave, JSON.stringify(inicial));
    return inicial;
  }
  /** @returns {MovimientoDTO[]} */
  const leerMovimientos = () => leer(CLAVE_MOVIMIENTOS, semillaMovimientos);
  /** @returns {Record<string, PresupuestoDTO[]>} */
  const leerPresupuestos = () => leer(CLAVE_PRESUPUESTOS, semillaPresupuestos);
  const guardar = (/** @type {string} */ clave, /** @type {unknown} */ valor) => almacen.setItem(clave, JSON.stringify(valor));

  // Siembra ambas claves al crear la API para que el almacén quede completo desde el inicio.
  leerMovimientos();
  leerPresupuestos();

  /** @param {MovimientoDTO[]} lista @returns {number} */
  const ultimoId = (lista) =>
    Math.max(Number(almacen.getItem(CLAVE_ULTIMO_ID)) || 0, ...lista.map((m) => Number(m.id.replace("mov_", ""))));

  /** @param {"movimientos" | "presupuesto"} recurso */
  async function entrar(recurso) {
    if (retardoMs > 0) await new Promise((resolver) => setTimeout(resolver, retardoMs));
    if (fallar === recurso) throw new ErrorDeApi("ERROR_INTERNO", "Error simulado de la API.", 500);
  }

  /** @param {string} mes */
  function exigirMes(mes) {
    if (!esMesIso(mes)) throw errorValidacion([{ campo: "mes", mensaje: "Usa el formato AAAA-MM." }]);
  }

  /**
   * Orden del contrato: 404 -> 409. Devuelve la posición del movimiento.
   * @param {MovimientoDTO[]} lista
   * @param {string} id
   */
  function exigirModificable(lista, id) {
    const i = lista.findIndex((m) => m.id === id);
    if (i < 0) throw new ErrorDeApi("NO_ENCONTRADO", "El movimiento no existe.", 404);
    if (!puedeModificarMovimiento(lista[i], hoy())) {
      throw new ErrorDeApi("FUERA_DE_MES_ACTUAL", "Solo se pueden editar o eliminar movimientos del mes en curso.", 409);
    }
    return i;
  }

  /** @param {EntradaMovimiento} entrada */
  function exigirValido(entrada) {
    const { ok, errores } = validarMovimiento(entrada, hoy());
    if (!ok) throw errorValidacion(errores);
  }

  return {
    /** @param {string} mes YYYY-MM. @returns {Promise<Movimiento[]>} */
    async listarMovimientos(mes) {
      await entrar("movimientos");
      exigirMes(mes);
      const delMes = leerMovimientos()
        .filter((m) => mesDe(m.fecha) === mes)
        .sort((a, b) => b.fecha.localeCompare(a.fecha) || a.id.localeCompare(b.id));
      return aMovimientos(delMes);
    },

    /** Lee cualquier mes; la regla del mes en curso solo aplica al escribir. @param {string} id @returns {Promise<Movimiento>} */
    async obtenerMovimiento(id) {
      await entrar("movimientos");
      const dto = leerMovimientos().find((m) => m.id === id);
      if (!dto) throw new ErrorDeApi("NO_ENCONTRADO", "El movimiento no existe.", 404);
      return aMovimiento(dto);
    },

    /** @param {EntradaMovimiento} entrada @returns {Promise<Movimiento>} */
    async crearMovimiento(entrada) {
      await entrar("movimientos");
      exigirValido(entrada);
      const lista = leerMovimientos();
      const siguiente = ultimoId(lista) + 1;
      guardar(CLAVE_ULTIMO_ID, siguiente); // antes que la lista: si esta falla, solo queda un número sin usar
      const nuevo = { id: `mov_${String(siguiente).padStart(4, "0")}`, ...aCrearMovimientoDto(entrada), creado_en: hoy() };
      lista.push(/** @type {MovimientoDTO} */ (nuevo));
      guardar(CLAVE_MOVIMIENTOS, lista);
      return aMovimiento(/** @type {MovimientoDTO} */ (nuevo));
    },

    /** @param {string} id @param {EntradaMovimiento} entrada @returns {Promise<Movimiento>} */
    async actualizarMovimiento(id, entrada) {
      await entrar("movimientos");
      const lista = leerMovimientos();
      const i = exigirModificable(lista, id);
      exigirValido(entrada);
      lista[i] = /** @type {MovimientoDTO} */ ({ id, ...aCrearMovimientoDto(entrada), creado_en: lista[i].creado_en });
      guardar(CLAVE_MOVIMIENTOS, lista);
      return aMovimiento(lista[i]);
    },

    /** @param {string} id @returns {Promise<void>} */
    async eliminarMovimiento(id) {
      await entrar("movimientos");
      const lista = leerMovimientos();
      const i = exigirModificable(lista, id);
      guardar(CLAVE_ULTIMO_ID, ultimoId(lista)); // el id que se borra queda registrado como usado
      lista.splice(i, 1);
      guardar(CLAVE_MOVIMIENTOS, lista);
    },

    /** @param {string} mes YYYY-MM. @returns {Promise<Presupuesto[]>} */
    async listarPresupuestos(mes) {
      await entrar("presupuesto");
      exigirMes(mes);
      return aPresupuestos(leerPresupuestos()[mes] ?? []);
    },

    /**
     * Mezcla por categoría: las ausentes conservan su límite.
     * @param {string} mes YYYY-MM.
     * @param {Presupuesto[]} lista
     * @returns {Promise<Presupuesto[]>}
     */
    async guardarPresupuestos(mes, lista) {
      await entrar("presupuesto");
      exigirMes(mes);
      /** @type {{ campo: string, mensaje: string }[]} */
      const errores = [];
      for (const p of lista) {
        if (!CATEGORIAS_GASTO.some((c) => c.id === p.categoria)) {
          errores.push({ campo: "categoria", mensaje: "Categoría de gasto desconocida." });
        } else if (typeof p.limite !== "number" || !Number.isFinite(p.limite) || p.limite < 0 || p.limite > MONTO_MAX) {
          errores.push({ campo: "limite", mensaje: "El límite debe estar entre S/ 0 y S/ 10 000." });
        } else if (Math.abs(p.limite * 100 - Math.round(p.limite * 100)) > 1e-9) {
          errores.push({ campo: "limite", mensaje: "El límite admite como máximo 2 decimales." });
        }
      }
      if (errores.length) throw errorValidacion(errores);

      const todos = leerPresupuestos();
      const actuales = todos[mes] ?? [];
      for (const dto of aGuardarPresupuestosDto(lista).presupuestos) {
        const i = actuales.findIndex((a) => a.categoria === dto.categoria);
        if (i >= 0) actuales[i] = dto;
        else actuales.push(dto);
      }
      todos[mes] = actuales;
      guardar(CLAVE_PRESUPUESTOS, todos);
      return aPresupuestos(actuales);
    },
  };
}
