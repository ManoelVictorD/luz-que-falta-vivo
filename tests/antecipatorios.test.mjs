// Testes antecipatorios do dashboard (A109): tecnicas que pegam a
// falha antes do visitante, nao so o caminho feliz de dezembro.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DADOS, filtrar, agregar, METRICAS, analisar} from "../src/core.js";

test("metamorfico: filtrar nunca aumenta a soma do total", () => {
  const total = agregar(DADOS, METRICAS[0]);
  for (const regiao of ["Sudeste", "Nordeste", "Sul", "Centro-Oeste", "Norte"]) {
    assert.ok(agregar(filtrar(DADOS, {região: regiao}), METRICAS[0]) < total, regiao);
  }
});

test("metamorfico: somar as regioes reconstroi o total", () => {
  const somaPartes = ["Sudeste", "Nordeste", "Sul", "Centro-Oeste", "Norte"]
    .reduce((a, r) => a + agregar(filtrar(DADOS, {região: r}), METRICAS[0]), 0);
  assert.equal(somaPartes, agregar(DADOS, METRICAS[0]));
});

test("combinatorial pairwise: 15 combinacoes distribuidora x regiao somam o total", () => {
  let combinacoes = 0, soma = 0;
  for (const d of ["Distribuidora A", "Distribuidora B", "Distribuidora C"]) {
    for (const r of ["Sudeste", "Nordeste", "Sul", "Centro-Oeste", "Norte"]) {
      const rows = filtrar(DADOS, {distribuidora: d, região: r});
      assert.equal(rows.length, 31, `${d} x ${r}`);
      combinacoes++;
      soma += agregar(rows, METRICAS[0]);
    }
  }
  assert.equal(combinacoes, 15);
  assert.equal(soma, agregar(DADOS, METRICAS[0]));
});

test("golden: recorte do Norte tem resumo estavel conhecido", () => {
  const r = analisar({região: "Norte"});
  assert.equal(r.título, "Recorte com 93 linhas");
  assert.match(r.resumo, /^Unidades sem luz somadas no recorte ilustrativo: [\d.]+/);
  assert.equal(r.itens[0].valor, "93");
});

test("proveniencia: fonte declarada com validade e recorte", () => {
  const fonte = JSON.parse(readFileSync(new URL("../data/fonte.json", import.meta.url), "utf8"));
  assert.equal(fonte.projeto, "luz-que-falta-vivo");
  assert.ok(fonte.valido_ate > fonte.atualizado_em);
  assert.match(fonte.recorte, /null|nao publicado/);
});

test("fuso e DST: datas da serie sao dias civis de dezembro sem deslocamento", () => {
  const datas = [...new Set(DADOS.map((r) => r.data))];
  assert.equal(datas.length, 31);
  assert.equal(datas[0], "2026-12-01");
  assert.equal(datas[30], "2026-12-31");
  for (const d of datas) assert.match(d, /^2026-12-\d{2}$/);
});

test("diferencial: dataset.csv e nucleo contam a mesma historia de Natal", () => {
  const csv = readFileSync(new URL("../data/dataset.csv", import.meta.url), "utf8").trim().split("\n").slice(1);
  assert.equal(csv.length, DADOS.length);
  const natalCsv = csv.filter((l) => l.startsWith("2026-12-25"))
    .reduce((a, l) => a + Number(l.split(";")[3]), 0);
  const natalCore = DADOS.filter((r) => r.data === "2026-12-25")
    .reduce((a, r) => a + r.unidades_sem_luz, 0);
  assert.ok(Math.abs(natalCsv - natalCore) < 100, `${natalCsv} vs ${natalCore}`);
});
