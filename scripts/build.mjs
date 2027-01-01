import {mkdirSync, cpSync, existsSync, readdirSync} from "node:fs";
mkdirSync("dist", {recursive: true});
for (const p of ["index.html", "manifest.webmanifest", "robots.txt", "sitemap.xml", "src", "data"]) {
  if (existsSync(p)) cpSync(p, "dist/" + p, {recursive: true});
}
// Conteudo de public/ vai para a raiz do site publicado, incluindo
// .well-known/security.txt (A50), nunca para dist/public/.
if (existsSync("public")) {
  for (const nome of readdirSync("public")) cpSync("public/" + nome, "dist/" + nome, {recursive: true});
}
if (!existsSync("dist/.well-known/security.txt")) {
  console.error("build reprovado: dist/.well-known/security.txt ausente");
  process.exit(1);
}
console.log("build OK em dist/ com .well-known/security.txt");
