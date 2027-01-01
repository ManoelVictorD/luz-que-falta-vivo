// Estados da interface do dashboard (A95): carregando, vazio e erro
// existem no codigo que vai ao ar, com proxima acao e recuperacao, e o
// estado vazio de dados nao inventa numero. O exercicio no navegador
// fica em scripts/qa-visual.mjs (screenshot desktop, tablet e mobile).
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {filtrar, DADOS, agregar, METRICAS} from "../src/core.js";

const dashboard = readFileSync(new URL("../src/dashboard.js", import.meta.url), "utf8");
const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");

test("carregando: loading anunciado com aria-busy antes da montagem", () => {
  assert.match(dashboard, /Carregando dashboard de falta de luz/);
  assert.match(dashboard, /aria-busy/);
  assert.match(index, /Carregando dashboard/);
});

test("vazio: empty state com proxima acao e sem numero inventado", () => {
  assert.match(dashboard, /Nenhum dado neste recorte/);
  assert.match(dashboard, /Limpar filtros e ver tudo/);
  const vazio = filtrar(DADOS, {região: "Regiao que nao existe"});
  assert.equal(vazio.length, 0);
  assert.equal(agregar(vazio, METRICAS[0]), 0);
});

test("erro: error state com role alert e botao de recuperacao", () => {
  assert.match(dashboard, /Erro ao montar o dashboard/);
  assert.match(dashboard, /role","alert"|role", "alert"/);
  assert.match(dashboard, /Tentar montar de novo/);
});

test("forced-colors: bloco de cores forcadas com cores de sistema", () => {
  assert.match(css, /@media \(forced-colors: active\)/);
  for (const cor of ["CanvasText", "Highlight", "ButtonText", "LinkText"]) assert.ok(css.includes(cor), cor);
});

test("responsivo sem media query quebrada", () => {
  assert.ok(!css.includes("@média"), "media query com acento nao aplica no navegador");
  assert.match(css, /@media \(max-width:640px\)/);
  assert.match(css, /prefers-reduced-motion/);
});
