// Contrato de dados executavel do dashboard (A132): a serie ilustrativa
// e a fonte declarada precisam manter forma, volume e dominio. Se a
// fonte mudar de forma, este gate falha alto em vez de o dashboard
// mostrar numero torto em silencio. Equivalente enxuto, sem dependencia,
// de uma expectativa de qualidade de dado (data contract) sobre os
// arquivos versionados em data/.
import {readFileSync} from "node:fs";

const erros = [];
const fonte = JSON.parse(readFileSync("data/fonte.json", "utf8"));
for (const campo of ["projeto", "tipo", "dor", "atualizado_em", "valido_ate", "recorte"]) {
  if (!fonte[campo]) erros.push(`data/fonte.json sem campo obrigatorio: ${campo}`);
}
if (fonte.projeto !== "luz-que-falta-vivo") erros.push("fonte.json projeto divergente");
for (const campo of ["atualizado_em", "valido_ate"]) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fonte[campo] || "")) erros.push(`${campo} fora do formato ISO`);
}
if (fonte.valido_ate <= fonte.atualizado_em) erros.push("validade nao posterior a atualizacao");

const linhas = readFileSync("data/dataset.csv", "utf8").trim().split("\n");
const cabecalho = "data;distribuidora;região;unidades_sem_luz;espera_horas;temperatura;ocorrências";
if (linhas[0] !== cabecalho) erros.push(`cabecalho do dataset mudou: ${linhas[0]}`);
const corpo = linhas.slice(1);
if (corpo.length !== 465) erros.push(`volume esperado 465 linhas (31 dias x 5 regioes x 3 distribuidoras), veio ${corpo.length}`);
const regioes = new Set(["Sudeste", "Nordeste", "Sul", "Centro-Oeste", "Norte"]);
const distribuidoras = new Set(["Distribuidora A", "Distribuidora B", "Distribuidora C"]);
let somaNatal = 0;
for (const [i, linha] of corpo.entries()) {
  const [data, dist, regiao, unidades, espera, temp, ocorr] = linha.split(";");
  if (!/^2026-12-(0[1-9]|[12]\d|3[01])$/.test(data)) erros.push(`linha ${i + 2}: data fora de dezembro de 2026: ${data}`);
  if (!distribuidoras.has(dist)) erros.push(`linha ${i + 2}: distribuidora fora do dominio: ${dist}`);
  if (!regioes.has(regiao)) erros.push(`linha ${i + 2}: regiao fora do dominio: ${regiao}`);
  const u = Number(unidades), e = Number(espera), t = Number(temp), o = Number(ocorr);
  if (!(u > 0 && u < 200000)) erros.push(`linha ${i + 2}: unidades_sem_luz fora da faixa: ${unidades}`);
  if (!(e >= 3 && e <= 12)) erros.push(`linha ${i + 2}: espera_horas fora da faixa: ${espera}`);
  if (!(t >= 20 && t <= 42)) erros.push(`linha ${i + 2}: temperatura fora da faixa: ${temp}`);
  if (!(o >= 1 && Number.isInteger(o))) erros.push(`linha ${i + 2}: ocorrencias invalida: ${ocorr}`);
  if (data === "2026-12-25") somaNatal += u;
  if (erros.length > 20) break;
}
if (!(somaNatal > 320000)) erros.push(`ancora publicada quebrada: noite de Natal soma ${somaNatal}, esperado acima de 320 mil`);

if (erros.length) {
  console.error("contrato de dados REPROVADO:");
  for (const e of erros) console.error("- " + e);
  process.exit(1);
}
console.log(`contrato de dados OK: fonte valida ate ${fonte.valido_ate}, dataset com ${corpo.length} linhas no dominio, ancora de Natal em ${somaNatal} unidades.`);
