const fs = require("fs");

const modo = process.argv[2];
const input = JSON.parse(fs.readFileSync(0, "utf8") || "{}");
const REGLA = "Commit: [ADD] nuevo archivo · [UPDATE] corrección pequeña · [DELETE] archivo eliminado · [MODIFY] cambio de ruta o >=90% del contenido. Formato: [TIPO] - descripción";

if (modo === "prompt") {
  if (/commit/i.test(input.prompt || "")) {
    console.log(REGLA); // stdout se añade como contexto a Claude
  }
  process.exit(0);
}

if (modo === "validar") {
  const cmd = (input.tool_input && input.tool_input.command) || "";
  if (!/git\s+commit/.test(cmd)) process.exit(0);
  const m = cmd.match(/-m\s+["']([^"']+)["']/);
  if (m && !/^\[(ADD|UPDATE|DELETE|MODIFY)\] - .+/.test(m[1])) {
    console.error(`Mensaje de commit inválido: "${m[1]}"\n${REGLA}`);
    process.exit(2); // exit 2 bloquea el comando y devuelve el error a Claude
  }
  process.exit(0);
}
