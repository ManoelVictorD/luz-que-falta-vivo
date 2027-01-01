# Runbook do dashboard Luz que falta vivo

Este documento e o procedimento de operacao do painel que cruza falta
de luz, espera e calor por distribuidora e regiao. Ele existe para o
dia em que o numero publicado estiver errado, porque numero de BI
errado em publico e o incidente mais provavel deste produto.

## Subida e publicacao

A publicacao nasce do commit na main pelo workflow Deploy Pages, que
roda `npm run build` e envia a pasta dist com arquivos ocultos
incluidos, para o `.well-known/security.txt` chegar ao site. Antes de
subir qualquer mudanca de dado, rodar localmente `npm run test:coverage`,
`npm run contrato-dados` e `npm run check:frescor`. Se o contrato de
dados reprovar, nao publicar: a serie em `data/dataset.csv` saiu da
forma esperada de 465 linhas ou a ancora da noite de Natal quebrou.
Para conferir a subida como visitante, abrir a pagina publicada,
trocar o filtro de regiao para Sul e voltar para Todas, e confirmar
que os KPIs mudam juntos nos graficos e na tabela.

## Saude e sinais que importam

O workflow de uptime roda de hora em hora, confere titulo, CSP via
meta, script do dashboard e o security.txt publicado, e abre issue
quando algo cai. Os sinais de saude do conteudo sao tres: frescor da
fonte valido ate 2027-01-30 em `data/fonte.json`, contrato de dados
verde e suite com coverage acima do piso. O CI de cada push roda
testes, typecheck, lint, design-lint, contrato, links e o gate visual
com console silencioso, axe e regressao visual. Workflow agendado de
frescor reprova quando a validade vence, e a mutacao semanal reprova
se um limiar do nucleo deixar de ser protegido pela suite.

## Diagnostico de incidente

Sintoma um, numero estranho na tela: reproduzir o recorte pelos
filtros, conferir `src/core.js` contra `data/dataset.csv` com o teste
diferencial e olhar se a serie ilustrativa foi lida como oficial.
Sintoma dois, tela em branco ou erro ao montar: abrir o console do
navegador, procurar o estado de erro com botao de tentar de novo e
conferir se `src/dashboard.js` e `src/styles.css` foram publicados.
Sintoma tres, site fora do ar: olhar a issue do uptime, o workflow
Deploy Pages e o status do GitHub Pages antes de mexer em codigo.
Sintoma quatro, alerta de segredo ou dependencia: tratar como
incidente de seguranca, rotacionar o que vazou e atualizar a
dependencia na mesma passada, sem dispensar alerta sem correcao.
A triagem registra horario, recorte afetado, captura da tela e o
commit publicado, porque sem isso a causa raiz vira chute.

## Rollback

Rollback aqui e voltar o site para a versao anterior conhecida boa:
reverter o commit defeituoso na main com um commit novo de reversao,
deixar o Deploy Pages republicar e conferir a pagina como visitante
nos filtros de regiao e distribuidora. Nunca reescrever o historico
publico para esconder o erro. Se o defeito for dado vencido ou serie
torta, o rollback correto e tirar o numero do ar e publicar aviso de
correcao no README ate a fonte ser revisada, em vez de manter numero
velho com cara de atual. Depois do rollback, rodar `npm run qa-visual`
contra as baselines e confirmar diff dentro do teto.

## Escalacao e contatos

Responsavel unico e mantenedor: Manoel Victor Duarte, contato pelo
relato privado de vulnerabilidade do GitHub e pelo endereco publicado
no security.txt do site. Escalacao de seguranca nunca espera o ciclo
semanal: segredo vazado, copia indevida detectada pelo canario A49 ou
dependencia comprometida sobem na hora para o mantenedor. Escalacao
de conteudo, como fonte nova da Aneel ou correcao de agregado
publicado, entra como mudanca de dado com fonte, data e recorte novos
em `data/fonte.json`, nunca como ajuste silencioso de numero.
