// Verificación de entrega de CuentaClara. Uso: node scripts/verificar-cuentaclara.mjs
// Imprime PASS/FAIL por chequeo y sale con código 1 si alguno falla.
import fs from "node:fs";
import path from "node:path";

// La raíz es la carpeta padre de scripts/, sin depender del directorio actual.
const RAIZ = path.resolve(import.meta.dirname, "..");
const abs = (ruta) => path.join(RAIZ, ruta);
const existe = (ruta) => fs.existsSync(abs(ruta));
const leer = (ruta) => fs.readFileSync(abs(ruta), "utf8");

/** Archivos bajo `dir`, con rutas relativas y "/". */
const archivos = (dir) =>
  !existe(dir)
    ? []
    : fs.readdirSync(abs(dir), { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => path.relative(RAIZ, path.join(e.parentPath, e.name)).replaceAll("\\", "/"));

let fallos = 0;
/** @param {string} nombre @param {string[]} problemas Vacío = PASS. */
function chequear(nombre, problemas) {
  console.log(`${problemas.length ? "FAIL" : "PASS"}  ${nombre}`);
  for (const p of problemas) console.log(`        ${p}`);
  if (problemas.length) fallos++;
}
const faltan = (rutas) => rutas.filter((r) => !existe(r)).map((r) => `falta ${r}`);

// 1. Entregables
for (const ruta of [
  "CLAUDE.md", "README.md", "docs/ux.md", "docs/bitacora-hitl.md", "docs/prompts.md",
  "docs/design-system.md", "docs/api/contrato-v1.md",
]) chequear(`existe ${ruta}`, faltan([ruta]));

let problemasDatos;
try {
  const movimientos = JSON.parse(leer("datos/movimientos.json"));
  const meses = new Set(movimientos.map((m) => m.fecha.slice(0, 7)));
  problemasDatos = movimientos.length >= 20 && meses.size >= 2 ? [] : [`${movimientos.length} registros en ${meses.size} mes(es)`];
} catch (e) {
  problemasDatos = [e.message];
}
chequear("datos/movimientos.json: 20 registros o más en 2 meses o más", problemasDatos);

const wireframes = archivos("docs/wireframes");
const png = wireframes.filter((f) => f.endsWith(".png")).length;
chequear("docs/wireframes/: 3 .png y sus prompts", [
  ...(png === 3 ? [] : [`hay ${png} .png`]),
  ...faltan(["docs/wireframes/prompts-wireframes.md"]),
]);
chequear(
  "specs/hu-03/: spec, plan, tasks y decisiones",
  faltan(["spec", "plan", "tasks", "decisiones"].map((n) => `specs/hu-03/${n}.md`)),
);
for (const dir of [".claude/rules", ".claude/skills", ".claude/hooks"]) {
  chequear(`${dir}/ con archivos`, archivos(dir).length ? [] : ["no existe o está vacía"]);
}

// 2. Código
const js = archivos("js").filter((f) => f.endsWith(".js"));
const htmlRaiz = fs.readdirSync(RAIZ).filter((f) => f.endsWith(".html"));
const codigo = [...htmlRaiz, ...js, ...["styles", "tests", "scripts"].flatMap(archivos)]
  .filter((f) => /\.(css|html|js|mjs)$/.test(f));

/** "archivo:línea" de cada línea que cumple la expresión. */
function buscar(lista, re, preparar = (texto) => texto) {
  return lista.flatMap((f) =>
    preparar(leer(f)).split("\n").flatMap((linea, i) => (re.test(linea) ? [`${f}:${i + 1}: ${linea.trim()}`] : [])),
  );
}
// Quita comentarios sin mover los números de línea: mencionar localStorage no es usarlo.
const sinComentarios = (texto) =>
  texto.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, "")).replace(/(^|\s)\/\/.*$/gm, "$1");

chequear(
  "// @ts-check en la línea 1 de todo js/",
  js.length ? js.filter((f) => leer(f).split(/\r?\n/)[0] !== "// @ts-check") : ["no hay archivos en js/"],
);

// Misma expresión que .claude/hooks/guardian-tokens.mjs.
const HEX = /(^|[^\w&#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![\w-])/;
chequear("0 colores hex fuera de styles/tokens.css", buscar(codigo.filter((f) => f !== "styles/tokens.css"), HEX));

const app = [...htmlRaiz, ...js];
chequear(
  "0 usos de localStorage fuera de js/api/cuentaclara-api.js",
  buscar(app.filter((f) => f !== "js/api/cuentaclara-api.js"), /\blocalStorage\b/, sinComentarios),
);
chequear("0 window.confirm(, window.alert( u onclick=", buscar(app, /window\.(confirm|alert)\s*\(|\bonclick\s*=/i));

// 3. Piezas del proyecto: se busca el uso real, no una mención en un comentario.
const fuentes = js.map((f) => ({ f, texto: sinComentarios(leer(f)) }));
const usa = (re, excepto) => fuentes.some(({ f, texto }) => f !== excepto && re.test(texto));
for (const nombre of ["cc-movimiento", "cc-barra-presupuesto"]) {
  chequear(`<${nombre}> definido y usado`, [
    ...(usa(new RegExp(`customElements\\.define\\("${nombre}"`)) ? [] : ["sin customElements.define"]),
    ...(usa(new RegExp(`createElement\\("${nombre}"\\)`)) ? [] : ["ningún createElement lo usa"]),
  ]);
}
chequear("esc() usado para escapar HTML", usa(/\besc\(/, "js/utils/html.js") ? [] : ["nadie llama a esc("]);
chequear("js/rutas.js existe y lo importan las pantallas", [
  ...faltan(["js/rutas.js"]),
  ...["movimientos", "registrar", "presupuesto"]
    .map((n) => `js/pantallas/${n}.js`)
    .filter((f) => !existe(f) || !leer(f).includes('from "../rutas.js"'))
    .map((f) => `${f} no importa rutas.js`),
]);
chequear("las 3 pantallas", faltan(["movimientos.html", "registrar.html", "presupuesto.html"]));

console.log(fallos ? `\n${fallos} chequeo(s) con FAIL.` : "\nTodo PASS.");
process.exitCode = fallos ? 1 : 0;
