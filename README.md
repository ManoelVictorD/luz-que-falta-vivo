# Luz que falta vivo

Dashboard completo de falta de luz: KPIs com variação, filtros cruzados, série temporal, ranking por distribuidora e região, território, tabela exportável e metodologia declarada.

![CI](https://github.com/ManoelVictorD/luz-que-falta-vivo/actions/workflows/ci.yml/badge.svg)

## Dor que resolve

Falta de luz média de dezembro de 2026 acima de 242 mil unidades por dia, alta de 153%, e ninguém cruza ocorrência, espera e calor por distribuidora e lugar (nota do painel, análise de mercado de 27/12/2026).

## Como usar

Abra a demonstração em https://manoelvictord.github.io/luz-que-falta-vivo/ ou rode localmente:

```bash
npm test
npm run build
```

Tipo do programa diário: BI & Dashboards. Tudo roda localmente, sem conta e sem enviar dado pessoal para servidor. Ferramenta educativa: não substitui orientação profissional da área.

## Fonte, recorte e frescor

Fatos, fonte e data em `data/fonte.json`, atualizado em 31/12/2026 e válido até 30/01/2027. O script `npm run check:frescor` reprova depois do vencimento. O que a fonte não pública aparece como não publicado ou null, nunca como zero inventado.

## Segurança

Veja `SECURITY.md` e `THREAT-MODEL.md`. Canário de detecção A49 plantado neste repositório: https://canarytokens.com/terms/stuff/y6uxephy4viekcushvo4vt5do/submit.aspx (não acesse; é tripwire de detecção de cópia indevida).

## Licença

MIT.
