# Matriz de testes do dashboard de falta de luz

Matriz de camadas A65 deste repositorio, com evidencia executavel por
camada e N/A somente por superficie inexistente. Numero medido na
correcao de 31/12/2026 sobre a arvore desta passada.

| Camada | Como e exercitada | Evidencia e numero |
|---|---|---|
| Unidade do nucleo | tests/core.test.mjs sobre src/core.js | 11 testes do nucleo dentro dos 23 da suite |
| Antecipatoria | metamorfico, combinatorio pairwise de 15 combinacoes, golden do Norte, proveniencia da fonte, fuso e diferencial CSV contra nucleo | tests/antecipatorios.test.mjs, 7 testes |
| Estados de interface | carregando com aria-busy, vazio com limpar filtros, erro com role alert e tentar de novo | tests/estados.test.mjs e scripts/qa-visual.mjs |
| Coverage com threshold | Node com cobertura experimental e piso de linhas 95, funcoes 95 e branches 85 | medido linhas 100, funcoes 100, branches 89,66 em src/core.js |
| Mutacao | 6 mutantes de limiar e regra em copia temporaria, break 80 | 6 de 6 mortos, score 100, scripts/mutation-check.mjs |
| Fuzz e propriedades | 3000 entradas hostis deterministiscas no nucleo | npm run fuzz verde |
| Contrato de dados | forma, volume de 465 linhas, dominio de regiao e distribuidora, faixa e ancora de Natal | scripts/contrato-dados.mjs, Natal em 325000 unidades |
| Frescor | validade da fonte com gate que reprova ao vencer | npm run check:frescor, valido ate 2027-01-30 |
| Lint, tipo e design | lint proprio, tsc checkJs sobre src e design-lint de tokens | npm run lint, npm run typecheck e npm run design-lint verdes |
| Acessibilidade | axe-core real no Chromium, reprovando critical e serious | 0 violacoes em desktop 1440, tablet 768 e mobile 390 |
| Regressao visual | screenshot comparado a baseline versionada em tests/visual, teto de diff de 5 por cento | diff 0,000 por cento nos tres tamanhos na rodada local |
| Console zero | escuta de console, pageerror e requestfailed durante filtro real | 0 mensagens em scripts/qa-visual.mjs |
| Performance | orcamento de bytes gzip do pacote publicado | 7120 de 120000 bytes em npm run perf-budget |
| Links da vitrine | interno, ancora, imagem e externo, com fixture quebrada no auto-teste | scripts/check-links.mjs, auto-teste reprova 3 defeitos da fixture |
| Seguranca no CI | CodeQL, gitleaks, TruffleHog, npm audit, Socket, SBOM CycloneDX, Scorecard, dependency review e ZAP semanal | workflows em .github/workflows |
| Carga de servidor | N/A, sem servidor proprio: site estatico no GitHub Pages | superficie inexistente |
| Hardware e HIL | N/A, sem aparelho fisico neste produto de dados | superficie inexistente |
| Conta e sessao | N/A, sem login, sem coleta e sem dado pessoal | superficie inexistente |

Meta de coverage registrada: manter linhas e funcoes em 95 ou acima e
branches em 85 ou acima, subindo o piso quando a medicao sustentar.
Baseline visual so muda com screenshot olhado e registrado, nunca
automatico no CI.
