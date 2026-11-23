// @ts-check
// Store inmutable mínimo: cada cambio crea un objeto nuevo y congelado.

/**
 * @template {Record<string, any>} T
 * @param {T} inicial
 */
export function crearStore(inicial) {
  /** @type {Readonly<T>} */
  let estado = Object.freeze({ ...inicial });
  /** @type {Set<(estado: Readonly<T>) => void>} */
  const oyentes = new Set();

  return {
    /** @returns {Readonly<T>} */
    obtener: () => estado,

    /** @param {Partial<T> | ((actual: Readonly<T>) => Partial<T>)} cambio */
    actualizar(cambio) {
      const parcial = typeof cambio === "function" ? cambio(estado) : cambio;
      estado = Object.freeze({ ...estado, ...parcial });
      for (const oyente of oyentes) oyente(estado);
    },

    /**
     * @param {(estado: Readonly<T>) => void} oyente
     * @returns {() => void} Cómo desuscribirse.
     */
    suscribir(oyente) {
      oyentes.add(oyente);
      return () => void oyentes.delete(oyente);
    },
  };
}
