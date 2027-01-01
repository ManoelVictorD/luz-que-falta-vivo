// Mutacao dirigida do nucleo do dashboard (A83): cada mutante inverte
// um limiar ou uma regra de src/core.js numa copia temporaria e a suite
// precisa matar o mutante, ou seja, reprovar contra ele. O break abaixo
// e o piso de score: abaixo dele o gate reprova. Mutante sobrevivente
// vira teste novo na mesma passada, nunca excecao registrada.
import {cpSync, mkdtempSync, readFileSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";

const CONFIG = {break: 80};
const MUTANTES = [
  {nome: "limiar de atencao da espera 7 para 9", de: "espera>=7", para: "espera>=9"},
  {nome: "filtro todas quebrado", de: 'v==="todas"', para: 'v==="toda"'},
  {nome: "media vira soma", de: "return m.soma?soma:soma/rows.length", para: "return soma"},
  {nome: "soma vira media", de: "return m.soma?soma:soma/rows.length", para: "return soma/rows.length"},
  {nome: "natal sem pico", de: "dia===25?325000", para: "dia===25?225000"},
  {nome: "formatacao sem milhar", de: 'Math.round(v).toLocaleString("pt-BR")', para: "String(Math.round(v))"},
];
const original = readFileSync("src/core.js", "utf8");
let mortos = 0;
for (const mutante of MUTANTES) {
  if (!original.includes(mutante.de)) {
    console.error(`ponto de mutacao nao encontrado: ${mutante.nome}`);
    process.exit(1);
  }
  const tmp = mkdtempSync(join(tmpdir(), "mutacao-luz-"));
  cpSync("src", join(tmp, "src"), {recursive: true});
  cpSync("tests", join(tmp, "tests"), {recursive: true});
  cpSync("data", join(tmp, "data"), {recursive: true});
  cpSync("docs", join(tmp, "docs"), {recursive: true});
  for (const f of ["index.html", "README.md", "THREAT-MODEL.md", "package.json"]) cpSync(f, join(tmp, f));
  writeFileSync(join(tmp, "src/core.js"), original.replace(mutante.de, mutante.para));
  const r = spawnSync(process.execPath, ["--test", "tests/core.test.mjs", "tests/antecipatorios.test.mjs"],
    {cwd: tmp, encoding: "utf8", timeout: 120000});
  if (r.status === 0) console.log(`SOBREVIVEU: ${mutante.nome}`);
  else { mortos++; console.log(`morto: ${mutante.nome}`); }
}
const score = Math.round((mortos / MUTANTES.length) * 100);
console.log(`mutacao: ${mortos}/${MUTANTES.length} mutantes mortos, score ${score}, break ${CONFIG.break}`);
if (score < CONFIG.break) { console.error("score de mutacao abaixo do break"); process.exit(1); }
