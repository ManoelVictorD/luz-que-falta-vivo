# Modelo de ameaças de luz-que-falta-vivo

## Ativos
Código, dados versionados em `data/` e a confiança de quem usa a demonstração.

## Ameaças e controles
- Entrada hostil nos campos: núcleo valida, limita tamanho e nunca monta HTML com dado externo.
- Cópia indevida do repositório: canário A49 https://canarytokens.com/terms/stuff/y6uxephy4viekcushvo4vt5do/submit.aspx plantado aqui e no README, nunca acessado pela equipe.
- Segredo vazado: secret scanning, push protection e gitleaks no CI.
- Dependência comprometida: zero dependência de runtime, Actions fixadas por SHA, Dependabot semanal.
- Dado vencido apresentado como atual: frescor com validade e workflow que reprova ao vencer.
- Cybersecurity do produto: CSP restrita, sem coleta, sem conta, sem rede com dado do usuário.

## Fora do recorte
Bancada física, integração com sistema oficial e aconselhamento profissional ficam fora, declarados no README.

## Cobertura por catalogo A57 a A64

- A57 catalogo de ameacas: superficie e dashboard estatico de BI sem
  backend, login, pagamento ou coleta. Ameacas aplicaveis sao dado
  ilustrativo lido como oficial, filtro que cruza errado, numero
  vencido e copia indevida. Linhas de servidor, banco e sessao sao
  N/A por superficie inexistente.
- A58 ASVS: nivel 1 aplicavel a site estatico sem autenticacao nem
  dado sensivel em transito. Niveis 2 e 3 sao N/A sem conta nem API.
- A59 LLM, agente e MCP: N/A, sem modelo, agente ou ferramenta MCP no
  produto. A agregacao e deterministica e auditavel em src/core.js.
- A60 KEV e inventario: SBOM CycloneDX no CI, npm audit, Socket
  Firewall na instalacao e Dependabot npm e de Actions com cooldown
  de sete dias cobrem o inventario de dependencias de teste.
- A61 SLSA e proveniencia: sem binario publico; o site nasce do commit
  pelo workflow de Pages e o SBOM fica como artefato do CI.
- A62 nuvem, Kubernetes, IoT, mobile e desktop: N/A, so web estatica
  responsiva. Nenhum aplicativo nativo e distribuido.
- A63 humano: quem le o dashboard pode cobrar a distribuidora com
  rotulo de demonstracao como se fosse dado oficial. A tela rotula a
  serie como ilustrativa ancorada, a metodologia declara o recorte e
  o contato de seguranca fica em SECURITY.md e no security.txt.
- A64 deteccao e resposta exercitada: INCIDENT-RESPONSE.md, uptime
  horario com issue, canario A49 com trava e ZAP semanal contra o
  site publicado. Numero errado publicado e o cenario numero um.

## Matriz de testes A65

Camadas, evidencia e N/A por superficie estao em docs/MATRIZ-TESTES.md.
Resumo executavel: 23 testes com coverage de linhas 100, funcoes 100
e branches 89,66 no nucleo, mutacao dirigida 6 de 6, fuzz de 3000
entradas, axe sem violacao critical ou serious nos tres tamanhos e
regressao visual com baseline versionada. Hardware fisico, carga de
servidor proprio e conta de usuario sao N/A por superficie inexistente.
