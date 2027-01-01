
import {DADOS, DIMENSOES, METRICAS, filtrar, agregar, fmt} from "./core.js";
const app=document.querySelector("#app");
const estado={aba:"geral",filtros:{},ordenar:null,detalhe:null};
for(const d of DIMENSOES) estado.filtros[d.id]="todas";
function el(tag,texto,classe){ const e=document.createElement(tag); if(texto!==undefined) e.textContent=texto; if(classe) e.className=classe; return e; }
function linhas(){ return filtrar(DADOS,estado.filtros); }
function kpis(rows){ const metade=Math.floor(rows.length/2); const atual=rows.slice(metade), anterior=rows.slice(0,metade||1);
 return METRICAS.map(m=>{ const a=agregar(atual,m), b=agregar(anterior,m); const varr=b?((a-b)/Math.abs(b)*100):0;
  return {rótulo:m.rótulo,valor:fmt(a,m),variação:(varr>=0?"+":"")+varr.toFixed(1)+"% vs primeira metade do recorte",contexto:m.contexto}; }); }
function graficoCanvas(rows,tipo,metrica){ const c=document.createElement("canvas"); c.width=960; c.height=340; c.setAttribute("role","img");
 c.setAttribute("aria-label","Gráfico "+tipo+" de "+metrica.rótulo+" com "+rows.length+" pontos"); const x=c.getContext("2d");
 const cs=getComputedStyle(document.body); x.fillStyle=cs.getPropertyValue("--surface"); x.fillRect(0,0,960,340);
 const vals=rows.map(r=>Number(r[metrica.id])||0); const max=Math.max(...vals,1), min=Math.min(...vals,0);
 x.strokeStyle=cs.getPropertyValue("--accent"); x.fillStyle=cs.getPropertyValue("--accent2"); x.lineWidth=3;
 if(tipo==="linha"){ x.beginPath(); vals.forEach((v,i)=>{ const px=40+i*(880/Math.max(1,vals.length-1)); const py=300-((v-min)/(max-min||1))*260; i?x.lineTo(px,py):x.moveTo(px,py); }); x.stroke(); }
 else if(tipo==="dispersão"){ const xs=rows.map(r=>Number(r.temperatura)||0); const xmax=Math.max(...xs,1);
  rows.forEach(r=>{ const px=40+(Number(r.temperatura)||0)/xmax*880; const py=300-((Number(r[metrica.id])-min)/(max-min||1))*260; x.beginPath(); x.arc(px,py,5,0,7); x.fill(); }); }
 else { const bw=880/Math.max(1,vals.length); vals.forEach((v,i)=>{ const h=((v-min)/(max-min||1))*260; x.fillRect(40+i*bw+2,300-h,Math.max(3,bw-4),h); }); }
 x.fillStyle=cs.getPropertyValue("--ink"); x.font="16px sans-serif"; x.fillText(metrica.rótulo+" - max "+fmt(max,metrica),40,28);
 return c; }
function ranking(rows,dim,metrica){ const grupos={}; for(const r of rows){ grupos[r[dim.id]]=(grupos[r[dim.id]]||0)+Number(r[metrica.id]||0); }
 const ordenado=Object.entries(grupos).sort((a,b)=>b[1]-a[1]); const max=Math.max(...ordenado.map(x=>x[1]),1);
 const div=el("div"); div.append(el("h3","Ranking por "+dim.rótulo+" (clique para detalhar)"));
 for(const [nome,v] of ordenado){ const b=el("button",nome+": "+fmt(v,metrica),"sec"); b.style.width=Math.max(22,v/max*100)+"%"; b.style.textAlign="left";
  b.addEventListener("click",()=>{ estado.filtros[dim.id]=nome; estado.detalhe=nome; render(); }); div.append(b,document.createElement("br")); }
 return div; }
function tabela(rows){ const div=el("div"); div.append(el("h3","Tabela detalhada ("+rows.length+" linhas, clique no cabeçalho para ordenar)"));
 const btn=el("button","Exportar CSV filtrado","sec"); btn.addEventListener("click",()=>{ const cols=Object.keys(rows[0]||{});
  const csv=[cols.join(";"),...rows.map(r=>cols.map(c=>String(r[c]).replace(/;/g,",")).join(";"))].join("\n");
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download="dados-filtrados.csv"; a.click(); URL.revokeObjectURL(a.href); });
 div.append(btn);
 const tab=document.createElement("table"); const cols=Object.keys(rows[0]||{});
 const tr=document.createElement("tr"); for(const c of cols){ const th=el("th",c); th.tabIndex=0; th.addEventListener("click",()=>{ estado.ordenar=c; render(); }); tr.append(th); } tab.append(tr);
 let ordenadas=[...rows]; if(estado.ordenar) ordenadas.sort((a,b)=>String(a[estado.ordenar]).localeCompare(String(b[estado.ordenar]),"pt-BR",{numeric:true}));
 for(const r of ordenadas.slice(0,80)){ const linha=document.createElement("tr"); for(const c of cols) linha.append(el("td",String(r[c]))); tab.append(linha); }
 div.append(tab); if(rows.length>80) div.append(el("p","Mostrando 80 de "+rows.length+" linhas. Exporte o CSV para o recorte inteiro."));
 return div; }
function render(){ const rows=linhas(); app.replaceChildren();
 const filtros=el("section",undefined,"card"); filtros.append(el("h2","Filtros e segmentações (cruzam todos os gráficos)"));
 for(const d of DIMENSOES){ const lab=el("label",d.rótulo); lab.htmlFor="f-"+d.id; const sel=document.createElement("select"); sel.id="f-"+d.id;
  const valores=["todas",...new Set(DADOS.map(r=>String(r[d.id])))]; for(const v of valores){ const o=el("option",v==="todas"?"Todas":v); o.value=v; sel.append(o); }
  sel.value=estado.filtros[d.id]; sel.addEventListener("change",()=>{ estado.filtros[d.id]=sel.value; render(); }); filtros.append(lab,sel); }
 const limpar=el("button","Limpar filtros","sec"); limpar.addEventListener("click",()=>{ for(const d of DIMENSOES) estado.filtros[d.id]="todas"; estado.detalhe=null; render(); }); filtros.append(limpar);
 app.append(filtros);
 const abas=el("nav",undefined,"card"); abas.setAttribute("aria-label","Visões do dashboard");
 for(const [id,rótulo] of [["geral","Visão geral"],["série","Série temporal"],["ranking","Ranking e distribuição"],["mapa","Território"],["tabela","Tabela e metodologia"]]){
  const b=el("button",rótulo,estado.aba===id?"":"sec"); b.setAttribute("aria-pressed",String(estado.aba===id));
  b.addEventListener("click",()=>{ estado.aba=id; render(); }); abas.append(b); }
 app.append(abas);
 if(!rows.length){ const vazio=el("section",undefined,"card"); vazio.setAttribute("role","status"); const voltar=el("button","Limpar filtros e ver tudo","sec"); voltar.addEventListener("click",()=>{ for(const d of DIMENSOES) estado.filtros[d.id]="todas"; estado.detalhe=null; render(); }); vazio.append(el("h2","Nenhum dado neste recorte"),el("p","Estado vazio: nenhum registro combina com os filtros escolhidos. Nenhum número foi inventado para preencher a tela."),voltar); app.append(vazio); return; }
 const seção=el("section",undefined,"card");
 if(estado.detalhe) seção.append(el("p","Detalhe aberto: "+estado.detalhe+" (drill-down aplicado aos filtros)"));
 if(estado.aba==="geral"){ seção.append(el("h2","Visão geral com narrativa"));
  const grade=el("div"); grade.style.display="grid"; grade.style.gridTemplateColumns="repeat(auto-fit,minmax(210px,1fr))"; grade.style.gap="1rem";
  for(const k of kpis(rows)){ const card=el("article",undefined,"card"); card.append(el("h3",k.rótulo),el("p",k.valor),el("p",k.variação),el("p",k.contexto)); grade.append(card); }
  seção.append(grade,el("p","Leitura: os indicadores comparam a segunda metade do recorte filtrado com a primeira. Troque um filtro e todos os numeros, gráficos e a tabela mudam juntos."));
  seção.append(graficoCanvas(rows,"linha",METRICAS[0])); }
 if(estado.aba==="série"){ seção.append(el("h2","Série temporal e comparativo")); seção.append(graficoCanvas(rows,"linha",METRICAS[0])); seção.append(graficoCanvas(rows,"barras",METRICAS[1]||METRICAS[0])); }
 if(estado.aba==="ranking"){ seção.append(el("h2","Ranking, distribuição e dispersão")); seção.append(ranking(rows,DIMENSOES[0],METRICAS[0]));
  seção.append(graficoCanvas(rows,"barras",METRICAS[0])); if(rows[0]&&"temperatura" in rows[0]) seção.append(graficoCanvas(rows,"dispersão",METRICAS[0])); }
 if(estado.aba==="mapa"){ seção.append(el("h2","Território")); seção.append(ranking(rows,DIMENSOES[DIMENSOES.length-1],METRICAS[0]));
  seção.append(el("p","Mapa em grade por território: cada barra e um território do recorte, largura proporcional ao total. Clique para abrir o detalhe daquele território.")); }
 if(estado.aba==="tabela"){ seção.append(tabela(rows));
  seção.append(el("h3","Qualidade, frescor e metodologia"),el("p","Fonte, recorte, validade e natureza dos dados em data/fonte.json. Série ilustrativa ancorada nos agregados publicados, rotulada como tal: serve para cruzar, filtrar e decidir o que pedir da fonte oficial, nunca como estatistica oficial nova. Frescor com gate que reprova ao vencer.")); }
 app.append(seção); }
app.setAttribute("aria-busy","true"); app.replaceChildren(el("p","Carregando dashboard de falta de luz..."));
function mostrarErro(){ app.setAttribute("aria-busy","false"); const caixa=el("section",undefined,"card"); caixa.setAttribute("role","alert"); const tentar=el("button","Tentar montar de novo","sec"); tentar.addEventListener("click",()=>{ try{ render(); }catch(e){ mostrarErro(); } }); caixa.append(el("h2","Erro ao montar o dashboard"),el("p","Algo falhou ao cruzar os filtros com a série. Nenhum dado foi alterado e nenhum número parcial foi mostrado como se fosse o total."),tentar); app.replaceChildren(caixa); }
window.addEventListener("error",()=>{ if(!app.querySelector("section")) mostrarErro(); });
requestAnimationFrame(()=>{ try{ render(); app.setAttribute("aria-busy","false"); }catch(e){ mostrarErro(); } });
