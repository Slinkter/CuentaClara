// Guardián de tokens de CuentaClara.
// Bloquea (exit 2) cualquier color hex en .css, .html o .js fuera de styles/tokens.css.
// Se ejecuta como PostToolUse tras Edit|Write. Lee el JSON del evento por stdin.
import fs from "node:fs";

const input = JSON.parse(fs.readFileSync(0, "utf8") || "{}");
const ruta = String((input.tool_input && input.tool_input.file_path) || "").replace(/\\/g, "/");

const aplica = /\.(css|html|js)$/.test(ruta) && !/styles\/tokens\.css$/.test(ruta);
if (!aplica || !fs.existsSync(ruta)) process.exit(0);

// #rgb, #rgba, #rrggbb, #rrggbbaa. No coincide con anclas como #/2026-11 ni #main.
const HEX = /(^|[^\w&#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})(?![\w-])/g;

const hallazgos = [];
fs.readFileSync(ruta, "utf8").split(/\r?\n/).forEach((linea, i) => {
  for (const m of linea.matchAll(HEX)) hallazgos.push(`${ruta}:${i + 1}: ${m[0].trim()}`);
});

if (hallazgos.length) {
  console.error(
    "Color hex fuera de styles/tokens.css (regla de CuentaClara: 0 hex fuera de tokens):\n" +
      hallazgos.join("\n") +
      "\nReemplaza por var(--token) definido en styles/tokens.css."
  );
  process.exit(2);
}
process.exit(0);
