// Injecao de falha de rede do verificador de links (A132): simula
// latencia, corte de conexao e timeout contra servidor local e prova
// que o comportamento e o declarado. Link lento que responde passa,
// corte e timeout viram aviso nomeado e nunca link morto inventado,
// 404 definitivo reprova como morto. Sem toxiproxy: o servidor local
// e o toxic, deterministico e gratuito.
import {createServer} from "node:http";
import {externoOk} from "./check-links.mjs";

const servidor = createServer((req, res) => {
  if (req.url === "/lento") {
    setTimeout(() => { res.writeHead(200).end("ok"); }, 250);
  } else if (req.url === "/timeout") {
    setTimeout(() => { res.writeHead(200).end("tarde"); }, 3000);
  } else if (req.url === "/corte") {
    req.socket.destroy();
  } else if (req.url === "/sumiu") {
    res.writeHead(404).end("nao existe");
  } else {
    res.writeHead(200).end("ok");
  }
});
await new Promise((ok) => servidor.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${servidor.address().port}`;
const falhas = [];
try {
  const lento = await externoOk(`${base}/lento`, 2000);
  if (!lento.ok) falhas.push(`latencia de 250ms deveria passar: ${JSON.stringify(lento)}`);
  const corte = await externoOk(`${base}/corte`, 1000);
  if (corte.ok || corte.morto) falhas.push(`corte deveria virar aviso, nao morto: ${JSON.stringify(corte)}`);
  const timeout = await externoOk(`${base}/timeout`, 300);
  if (timeout.ok || timeout.morto) falhas.push(`timeout deveria virar aviso, nao morto: ${JSON.stringify(timeout)}`);
  const sumiu = await externoOk(`${base}/sumiu`, 1000);
  if (sumiu.ok || !sumiu.morto) falhas.push(`404 definitivo deveria ser morto: ${JSON.stringify(sumiu)}`);
} finally {
  servidor.close();
}
if (falhas.length) {
  console.error("falha de rede REPROVADA: " + falhas.join(" | "));
  process.exit(1);
}
console.log("falha de rede OK: latencia passa, corte e timeout viram aviso, 404 definitivo reprova.");
