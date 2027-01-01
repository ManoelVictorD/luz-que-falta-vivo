# Especialistas por disciplina: Luz que falta vivo

Vereditos ESP-01 a ESP-21 da correcao de 31/12/2026. Cada linha traz
PASSA ou N/A na propria linha, com referencia, decisao e evidencia
especificas deste dashboard de falta de luz. Departamento sem
superficie e N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referencia, decisao e evidencia |
|---|---|---|---|
| ESP-01 | Produto e requisitos | PASSA | Dor de dezembro de 2026 com media acima de 242 mil unidades por dia e alta de 153 por cento, registrada em data/fonte.json com recorte e validade, dashboard cruzando ocorrencia, espera e calor |
| ESP-02 | Arquitetura de software | PASSA | Nucleo puro e testavel em src/core.js, tela em src/dashboard.js so coletando filtro e mostrando, dados versionados em data, zero dependencia de runtime |
| ESP-03 | UX, UI e design system | PASSA | Tokens proprios em src/styles.css, 5 visoes com narrativa, filtros cruzados, drill-down no ranking, tabela ordenavel e exportavel, estados carregando, vazio e erro |
| ESP-04 | Front-end | PASSA | Typecheck tsc checkJs, console zero no gate visual, texto por textContent, coverage do nucleo em linhas 100 e funcoes 100 |
| ESP-05 | Back-end e API | N/A | Sem servidor, API ou banco: superficie inexistente, validacao local no nucleo e contrato de dados executavel |
| ESP-06 | Dados e BI | PASSA | Dashboard completo com KPIs e variacao, serie temporal, ranking, distribuicao, territorio, tabela exportavel, metodologia, frescor e contrato de 465 linhas |
| ESP-07 | Mobile | PASSA | Responsivo conferido em mobile 390, tablet 768 e desktop 1440 com screenshot olhado, overflow zero depois da correcao do canvas e botoes de 48px |
| ESP-08 | Desktop | N/A | Sem aplicativo desktop empacotado: superficie inexistente |
| ESP-09 | IoT e embarcado | N/A | Sem firmware nem hardware neste produto de dados: superficie inexistente |
| ESP-10 | Cloud, DevOps e SRE | PASSA | GitHub Pages com deploy por workflow, uptime horario com issue, ZAP semanal, runbook de operacao em docs/RUNBOOK.md, custo zero |
| ESP-11 | Seguranca ofensiva | PASSA | Fuzz de 3000 entradas hostis, filtro com valor inexistente cai no estado vazio sem inventar numero, CSP restrita e nenhum HTML montado com dado externo |
| ESP-12 | Seguranca defensiva e AppSec | PASSA | CodeQL, gitleaks, TruffleHog, npm audit, Socket Firewall, SBOM CycloneDX, Actions fixadas por SHA com actions.lock verificado, canario A49 com trava |
| ESP-13 | Privacidade, LGPD e governanca de IA Aplicada | PASSA | Zero coleta, sem conta, sem dado pessoal, serie ilustrativa rotulada com fonte e recorte, nada sai do navegador |
| ESP-14 | QA e testes em todas as camadas | PASSA | Matriz A65 em docs/MATRIZ-TESTES.md com 23 testes, coverage com threshold, mutacao 6 de 6, axe, regressao visual, links e contrato de dados |
| ESP-15 | Performance | PASSA | Orcamento gzip medido de 7120 de 120000 bytes, canvas proprio sem biblioteca de grafico pesada, gate visual nos 3 tamanhos |
| ESP-16 | Acessibilidade | PASSA | Axe 0 critical ou serious nos 3 viewports, foco visivel, rotulos nos filtros, cores forcadas com cores de sistema, movimento reduzido respeitado |
| ESP-17 | Codigo limpo e higiene | PASSA | Lint, typecheck e design-lint reprovando no CI, arquivos de UI abaixo de 800 linhas, cache e artefato fora do versionamento pelo .gitignore |
| ESP-18 | Documentacao e DX | PASSA | README com dor, fonte e como rodar, metodologia, design, matriz de testes, runbook, auditoria especializada e arsenal aplicado |
| ESP-19 | Release e supply chain | PASSA | Lockfile npm com integrity, SBOM CycloneDX como artefato, Dependabot npm e Actions com cooldown de 7 dias, pre-commit com gitleaks |
| ESP-20 | Observabilidade e incidente | PASSA | Uptime horario, security.txt publicado, plano em INCIDENT-RESPONSE.md, runbook com diagnostico por sintoma e rollback por reversao de commit |
| ESP-21 | Dados, ML e IA Aplicada | N/A | Sem modelo de ML ou IA propria: agregacao deterministica auditavel sobre serie ilustrativa ancorada, superficie de modelo inexistente |

Canario A49 plantado em README.md e THREAT-MODEL.md, conferido por
leitura de arquivo e pela trava de CI, URL nunca acessada.
