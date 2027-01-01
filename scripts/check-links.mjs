// Integridade de links da vitrine do dashboard (A174): link interno,
// ancora e imagem que nao resolvem reprovam; URL externa com 404 ou 410
// definitivo apos novas tentativas reprova; fora do ar ou bloqueio de
// robo vira aviso nomeado, nunca mascara link interno morto.
// A URL do canario A49 nunca e acessada: e reconhecida e ignorada com
// registro, porque acessa-la dispararia o alerta plantado.
// Uso: node scripts/check-links.mjs [--offline] | --self-test
import {existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync} from "node:fs";
import {tmpdir} from "node:os";
import {dirname, join, resolve} from "node:path";

const IGNORAR = new Set([".git", "node_modules", "dist", "coverage", "reports"]);
function arquivos(raiz) {
  const saida = [];
  for (const nome of readdirSync(raiz)) {
    if (IGNORAR.has(nome)) continue;
    const p = join(raiz, nome);
    if (statSync(p).isDirectory()) saida.push(...arquivos(p));
    else if (/\.(md|html)$/i.test(nome)) saida.push(p);
  }
  return saida;
}
function extrair(texto) {
  const semCodigo = texto.replace(/```[\s\S]*?```/g, " ");
  const achados = [];
  for (const m of semCodigo.matchAll(/!?\[[^\]]*\]\(\s*(<[^>]+>|[^\s)]+)[^)]*\)/g)) achados.push(m[1].replace(/^<|>$/g, ""));
  for (const m of semCodigo.matchAll(/(?:href|src)\s*=\s*"([^"]+)"/gi)) achados.push(m[1]);
  for (const m of semCodigo.matchAll(/https?:\/\/[^\s)\]<>"'`]+/g)) achados.push(m[0].replace(/[.,;:]+$/, ""));
  return [...new Set(achados)];
}
function ancorasDe(caminho) {
  const texto = readFileSync(caminho, "utf8");
  const ids = new Set();
  for (const m of texto.matchAll(/^#{1,6}\s+(.+)$/gm)) {
    ids.add(m[1].trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\w\s-]/g, "").replace(/\s+/g, "-"));
  }
  for (const m of texto.matchAll(/(?:id|name)\s*=\s*"([^"]+)"/gi)) ids.add(m[1]);
  return ids;
}
export async function externoOk(url, timeoutMs = 10000) {
  let ultimo = "sem resposta";
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      const r = await fetch(url, {method: "HEAD", redirect: "follow",
        signal: AbortSignal.timeout(timeoutMs), headers: {"user-agent": "check-links luz-que-falta-vivo"}});
      if (r.status < 400) return {ok: true};
      ultimo = `HTTP ${r.status}`;
      if (r.status !== 404 && r.status !== 410) return {ok: false, aviso: ultimo};
    } catch (e) { ultimo = String(e.cause?.code || e.name); }
  }
  return {ok: false, morto: ultimo === "HTTP 404" || ultimo === "HTTP 410", aviso: ultimo};
}
export async function conferir(raiz, offline) {
  const erros = [], avisos = [];
  let internos = 0, externos = 0, canarios = 0;
  for (const arquivo of arquivos(raiz)) {
    for (const link of extrair(readFileSync(arquivo, "utf8"))) {
      if (/canarytokens\./i.test(link)) { canarios++; continue; }
      if (/^(mailto:|tel:|data:|javascript:)/i.test(link)) continue;
      if (/^https?:\/\//i.test(link)) {
        externos++;
        if (offline) continue;
        const r = await externoOk(link);
        if (!r.ok && r.morto) erros.push(`${arquivo}: link externo morto ${link} (${r.aviso})`);
        else if (!r.ok) avisos.push(`${arquivo}: externo nao confirmado ${link} (${r.aviso})`);
        continue;
      }
      const [caminhoBruto, ancora] = link.split("#");
      const alvo = caminhoBruto ? resolve(dirname(arquivo), decodeURIComponent(caminhoBruto)) : arquivo;
      internos++;
      if (!existsSync(alvo)) { erros.push(`${arquivo}: destino interno inexistente ${link}`); continue; }
      if (ancora && /\.(md|html)$/i.test(alvo) && !ancorasDe(alvo).has(decodeURIComponent(ancora))) {
        erros.push(`${arquivo}: ancora inexistente ${link}`);
      }
    }
  }
  return {erros, avisos, internos, externos, canarios};
}
const principal = import.meta.url === new URL(process.argv[1], "file://").href;
if (principal && process.argv.includes("--self-test")) {
  const tmp = mkdtempSync(join(tmpdir(), "check-links-luz-"));
  mkdirSync(join(tmp, "docs"));
  writeFileSync(join(tmp, "README.md"),
    "# Fixture\n[ok](docs/guia.md) [quebrado](docs/nao-existe.md) ![img](falta.png) [ancora](docs/guia.md#nao-tem)\n");
  writeFileSync(join(tmp, "docs/guia.md"), "# Guia\n## Secao real\n");
  const r = await conferir(tmp, true);
  if (r.erros.length !== 3) {
    console.error(`self-test REPROVADO: esperava 3 erros, veio ${r.erros.length}: ${r.erros.join(" | ")}`);
    process.exit(1);
  }
  console.log("self-test OK: detector reprova link interno, imagem e ancora quebrados da fixture.");
} else if (principal) {
  const r = await conferir(process.cwd(), process.argv.includes("--offline"));
  for (const a of r.avisos) console.log("aviso: " + a);
  if (r.erros.length) {
    console.error("links REPROVADOS:");
    for (const e of r.erros) console.error("- " + e);
    process.exit(1);
  }
  console.log(`links OK: ${r.internos} internos, ${r.externos} externos conferidos, ${r.canarios} canario reconhecido sem acesso.`);
}
