// @ts-check
import test from "node:test";
import assert from "node:assert/strict";

import { esc, emitir } from "../js/utils/html.js";

test("esc: el payload de XSS queda como texto plano", () => {
  const sucio = "<img src=x onerror=alert(1)>";
  const limpio = esc(sucio);
  assert.equal(limpio, "&lt;img src=x onerror=alert(1)&gt;");
  assert.equal(limpio.includes("<"), false);
});

test("esc: escapa & comillas dobles y simples (seguro en atributos)", () => {
  assert.equal(esc(`Tom & "Jerry" 'x'`), "Tom &amp; &quot;Jerry&quot; &#39;x&#39;");
  assert.equal(esc(`" onmouseover="alert(1)`).includes('"'), false);
});

test("esc: null, undefined y números", () => {
  assert.equal(esc(null), "");
  assert.equal(esc(undefined), "");
  assert.equal(esc(0), "0");
  assert.equal(esc(18.5), "18.5");
});

test("esc: el texto normal con acentos queda igual", () => {
  assert.equal(esc("a < b"), "a &lt; b");
  assert.equal(esc("Menú ejecutivo Miraflores"), "Menú ejecutivo Miraflores");
});

test("emitir: el evento sube por el árbol y lleva el detail", () => {
  const raiz = new EventTarget();
  /** @type {any} */
  let recibido = null;
  raiz.addEventListener("cc-editar", (e) => {
    recibido = e;
  });
  const devuelto = emitir(raiz, "cc-editar", { id: "mov_0009" });
  assert.equal(devuelto, true);
  assert.deepEqual(recibido.detail, { id: "mov_0009" });
  assert.equal(recibido.bubbles, true);
});
