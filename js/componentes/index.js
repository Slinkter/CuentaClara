// @ts-check
// Registra los componentes de negocio. Importar este archivo es suficiente.
import { CcBarraPresupuesto } from "./cc-barra-presupuesto.js";
import { CcMovimiento } from "./cc-movimiento.js";

if (!customElements.get("cc-movimiento")) customElements.define("cc-movimiento", CcMovimiento);
if (!customElements.get("cc-barra-presupuesto")) customElements.define("cc-barra-presupuesto", CcBarraPresupuesto);

export { CcBarraPresupuesto, CcMovimiento };
