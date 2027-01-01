# Auditoria especializada do dashboard Luz que falta vivo

Vereditos AUD-01 a AUD-09 da correcao de 31/12/2026, sobre a arvore
desta passada. Cada linha traz evidencia da propria disciplina, com
numero medido, arquivo e comando rodado. Auditor que reprova corrige
na mesma passada: foi assim que o overflow de tablet e mobile e a
media query com acento sairam do produto antes deste veredito.

| Auditor | Veredito | Evidencia |
|---|---|---|
| AUD-01 design e personalidade | PASSA | Identidade propria de painel noturno de apagao em docs/DESIGN.md, tokens navy proprio, ambar de alerta e ciano de serie em src/styles.css, 6 tokens conferidos pelo design-lint, sem paleta da consultoria e sem molde generico de cartoes iguais: filtros, abas de visao, KPIs, ranking clicavel e tabela exportavel nascem da dor de cruzar distribuidora e regiao |
| AUD-02 layout visual | PASSA | Screenshot desktop 1440x900, tablet 768x1024 e mobile 390x844 olhados um a um em tests/visual, rubrica de overflow, sobreposicao e corte: a primeira rodada reprovou overflow de 250px no tablet e 622px no mobile pelo canvas de 960px, corrigido com canvas responsivo e re-screenshot com diff 0,000 por cento contra a baseline |
| AUD-03 UX e navegacao | PASSA | Percurso exercitado no navegador: abrir, trocar filtro de regiao para Sul e voltar, KPIs e graficos cruzam juntos, abas de visao geral, serie, ranking, territorio e tabela, drill-down por clique no ranking, estados carregando com aria-busy, vazio com limpar filtros e erro com tentar de novo, foco visivel e botoes de 48px |
| AUD-04 acessibilidade e performance | PASSA | Axe-core real com 0 violacoes critical ou serious nos 3 viewports, contraste dos tokens conferido, cores forcadas com CanvasText, Highlight e ButtonText em src/styles.css, performance gzip de 7120 de 120000 bytes no perf-budget |
| AUD-05 front-end e codigo | PASSA | Console zero com escuta de console, pageerror e requestfailed em scripts/qa-visual.mjs, texto sempre por textContent sem HTML montado com dado externo, typecheck tsc checkJs verde, lint verde, dashboard.js abaixo de 800 linhas e dados extremos no fuzz de 3000 entradas |
| AUD-06 back-end, dados e seguranca | PASSA | Sem servidor, a superficie e dado versionado: contrato de dados executavel sobre 465 linhas com dominio e ancora de Natal em 325000 unidades, frescor com validade ate 2027-01-30, CSP restrita via meta, CodeQL javascript-typescript, gitleaks, TruffleHog verificado, npm audit, Socket e SBOM no CI, canario A49 plantado e conferido sem acesso |
| AUD-07 full-stack e contratos | N/A | Superficie inexistente: sem integracao cliente-servidor, sem API e sem banco. O contrato interno entre nucleo, dataset e tela e provado pelo teste diferencial e pelo contrato de dados |
| AUD-08 arsenal aplicado | PASSA | Cadeia referencia, decisao e evidencia em docs/ARSENAL-APLICADO.md: d3 para gramatica de visualizacao em canvas proprio, c3 para grafico legivel com contexto e react-simple-maps para territorio como leitura proporcional com drill-down, cada referencia com onde foi aplicada em src/dashboard.js |
| AUD-09 cetico independente | PASSA | Refutacao tentada sobre a arvore: media query com acento que nao aplicava, overflow de canvas em tablet e mobile, decimal com ponto na variacao, estado vazio sem acao e erro sem recuperacao foram achados, corrigidos e re-verificados com screenshot, suite de 23 testes, coverage 100 em linhas e mutacao 6 de 6; nenhuma supressao de scanner foi usada para fechar veredito |
