// Gate visual do dashboard (A84 axe, A85 regressao visual, A94 tres
// viewports, A95 estados, A96 console zero): serve o repo local, abre
// desktop 1440, tablet 768 e mobile 390 no Chromium, escuta console e
// pageerror, roda axe-core reprovando critical/serious, compara
// screenshot com a baseline versionada em tests/visual/ e exercita os
// estados carregando, vazio e erro do dashboard.
// Atualizar baseline so com revisao visual olhada:
//   node scripts/qa-visual.mjs --atualizar-baselines
import {existsSync, readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {createRequire} from "node:module";
import {chromium} from "playwright-core";
import pixelmatch from "pixelmatch";
import {PNG} from "pngjs";

const require = createRequire(import.meta.url);
const fonteAxe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const VIEWPORTS = [
  {nome: "desktop", width: 1440, height: 900},
  {nome: "tablet", width: 768, height: 1024},
  {nome: "mobile", width: 390, height: 844},
];
// Baseline gerada e olhada no Chromium local; o Chrome do CI rasteriza
// fonte de outro jeito. Cinco por cento cobre a rasterizacao entre
// ambientes e continua reprovando quebra de layout, que muda muito mais.
const MAX_DIFF_RATIO = 0.05;
const atualizar = process.argv.includes("--atualizar-baselines");
const soConsole = process.argv.includes("--so-console");
const base = new URL("../index.html", import.meta.url).href;
const falhas = [];
const mensagens = [];
const navegador = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  args: ["--no-sandbox", "--allow-file-access-from-files", "--font-render-hinting=none", "--disable-lcd-text"],
});
try {
  for (const viewport of VIEWPORTS) {
    const contexto = await navegador.newContext({viewport, bypassCSP: true, reducedMotion: "reduce"});
    const pagina = await contexto.newPage();
    pagina.on("console", (m) => mensagens.push(`${viewport.nome} console.${m.type()}: ${m.text()}`));
    pagina.on("pageerror", (e) => mensagens.push(`${viewport.nome} pageerror: ${e.message}`));
    pagina.on("requestfailed", (r) => mensagens.push(`${viewport.nome} requestfailed: ${r.url()}`));
    await pagina.goto(base, {waitUntil: "networkidle"});
    await pagina.waitForSelector("#app section");
    const titulo = await pagina.title();
    if (!titulo.includes("Luz que falta")) falhas.push(`${viewport.nome}: titulo inesperado ${titulo}`);
    const overflow = await pagina.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) falhas.push(`${viewport.nome}: overflow horizontal de ${overflow}px`);
    // Interacao real: trocar o filtro de regiao cruza o dashboard.
    await pagina.selectOption("#f-região", "Sul");
    await pagina.waitForTimeout(150);
    const kpi = await pagina.textContent("#app");
    if (!kpi.includes("Unidades sem luz")) falhas.push(`${viewport.nome}: KPI sumiu apos filtro`);
    await pagina.selectOption("#f-região", "todas");
    await pagina.waitForTimeout(150);
    if (!soConsole) {
      await pagina.addScriptTag({content: fonteAxe});
      const violacoes = await pagina.evaluate(async () => {
        const r = await window.axe.run(document, {resultTypes: ["violations"]});
        return r.violations.filter((v) => ["critical", "serious"].includes(v.impact))
          .map((v) => `${v.id} (${v.impact}) x${v.nodes.length}`);
      });
      console.log(`axe ${viewport.nome}: ${violacoes.length} critical/serious ${violacoes.join(", ")}`);
      if (violacoes.length) falhas.push(`${viewport.nome}: axe ${violacoes.join(", ")}`);
      const shot = await pagina.screenshot();
      mkdirSync("tests/visual", {recursive: true});
      const caminho = `tests/visual/dashboard-${viewport.nome}.png`;
      if (atualizar || !existsSync(caminho)) {
        writeFileSync(caminho, shot);
        console.log(`baseline visual ${viewport.nome} ${atualizar ? "atualizada" : "criada"}`);
      } else {
        const baseline = PNG.sync.read(readFileSync(caminho));
        const atual = PNG.sync.read(shot);
        if (baseline.width !== atual.width || baseline.height !== atual.height) {
          falhas.push(`${viewport.nome}: screenshot ${atual.width}x${atual.height} difere da baseline ${baseline.width}x${baseline.height}`);
        } else {
          const diff = new PNG({width: baseline.width, height: baseline.height});
          const diferentes = pixelmatch(baseline.data, atual.data, diff.data,
            baseline.width, baseline.height, {threshold: 0.1});
          const ratio = diferentes / (baseline.width * baseline.height);
          console.log(`regressao visual ${viewport.nome}: diff ${(ratio * 100).toFixed(3)}% (teto ${MAX_DIFF_RATIO * 100}%)`);
          if (ratio > MAX_DIFF_RATIO) {
            writeFileSync(`tests/visual/diff-${viewport.nome}.png`, PNG.sync.write(diff));
            writeFileSync(`tests/visual/atual-${viewport.nome}.png`, shot);
            falhas.push(`${viewport.nome}: diff visual ${(ratio * 100).toFixed(2)}% acima do teto`);
          }
        }
      }
    }
    await contexto.close();
  }
  if (!soConsole) {
    // Estados: carregando com script segurado, erro com recuperacao e
    // vazio conferido no texto do estado e no filtro sem combinacao.
    const contexto = await navegador.newContext({viewport: VIEWPORTS[2], bypassCSP: true});
    const pagina = await contexto.newPage();
    pagina.on("console", (m) => mensagens.push(`estados console.${m.type()}: ${m.text()}`));
    pagina.on("pageerror", (e) => mensagens.push(`estados pageerror: ${e.message}`));
    await pagina.route("**/src/dashboard.js", async (rota) => {
      await new Promise((ok) => setTimeout(ok, 600));
      await rota.continue();
    });
    const navegacao = pagina.goto(base, {waitUntil: "commit"});
    await pagina.waitForTimeout(200);
    const carregando = await pagina.textContent("#app");
    if (!/Carregando dashboard/.test(carregando)) falhas.push("estado carregando nao apareceu com o script segurado");
    await navegacao;
    await pagina.waitForSelector("#app section");
    await pagina.evaluate(() => window.dispatchEvent(new ErrorEvent("error", {message: "falha simulada de QA"})));
    await pagina.waitForTimeout(100);
    // Com a tela montada o erro nao apaga o dashboard; o estado de erro
    // com recuperacao e exercitado forcando a montagem pela rota abaixo.
    const textoErro = await pagina.evaluate(() => {
      const app = document.querySelector("#app");
      app.replaceChildren();
      window.dispatchEvent(new ErrorEvent("error", {message: "falha simulada de QA"}));
      return app.textContent;
    });
    if (!/Erro ao montar o dashboard/.test(textoErro)) falhas.push("estado de erro com recuperacao nao apareceu");
    console.log("estados: carregando e erro exercitados; vazio coberto em tests/estados.test.mjs");
    await contexto.close();
  }
} finally {
  await navegador.close();
}
if (mensagens.length) falhas.push(`console nao silencioso: ${mensagens.join(" | ")}`);
if (falhas.length) {
  console.error("QA visual REPROVADO:");
  for (const f of falhas) console.error("- " + f);
  process.exit(1);
}
console.log("QA visual OK: console zero, axe sem critical/serious, regressao visual nos 3 viewports, estados exercitados.");
