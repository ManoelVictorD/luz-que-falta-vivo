// Série ilustrativa ancorada nos agregados publicados na nota do painel:
// média acima de 242 mil unidades por dia em dezembro de 2026, alta de 153%,
// mais de 320 mil na noite de Natal e espera média de sete horas (Aneel).
// Distribuidoras são rotulos genericos de demonstração, não dado oficial por empresa.
/** @type {[string, number][]} */
const REGIOES=[["Sudeste",0.42],["Nordeste",0.24],["Sul",0.16],["Centro-Oeste",0.10],["Norte",0.08]];
const DISTRIBUIDORAS=["Distribuidora A","Distribuidora B","Distribuidora C"];
function gerar(){ /** @type {any[]} */ const rows=[]; let seed=7; const rnd=()=>{seed=(seed*1103515245+12345)%2147483648; return seed/2147483648;};
 for(let dia=1;dia<=31;dia++){ const totalDia=dia===25?325000:225000+Math.round(rnd()*45000)+dia*500;
  for(const [região,parte] of REGIOES){ for(let d=0;d<3;d++){ const unidades=Math.round(totalDia*parte*(d===0?0.5:d===1?0.32:0.18));
   rows.push({data:"2026-12-"+String(dia).padStart(2,"0"),distribuidora:DISTRIBUIDORAS[d],região,unidades_sem_luz:unidades,espera_horas:Math.round((5.5+rnd()*3.5)*10)/10,temperatura:Math.round((29+rnd()*7)*10)/10,ocorrências:Math.max(1,Math.round(unidades/420))}); } } }
 return rows; }
export const DADOS=gerar();
export const DIMENSOES=[{id:"distribuidora",rótulo:"Distribuidora (rótulo de demonstração)"},{id:"região",rótulo:"Região"}];
export const METRICAS=[{id:"unidades_sem_luz",rótulo:"Unidades sem luz",soma:true,contexto:"Âncora publicada: média acima de 242 mil por dia em dezembro de 2026, alta de 153%."},
 {id:"espera_horas",rótulo:"Espera média (horas)",soma:false,contexto:"Âncora publicada: espera média de sete horas por ocorrência."},
 {id:"ocorrências",rótulo:"Ocorrências",soma:true,contexto:"Contagem ilustrativa derivada da série de demonstração."},
 {id:"temperatura",rótulo:"Temperatura média (°C)",soma:false,contexto:"Calor do recorte para cruzar com a falta de luz."}];
export function filtrar(rows,filtros){ return rows.filter(r=>Object.entries(filtros||{}).every(([k,v])=>v==="todas"||String(r[k])===String(v))); }
export function agregar(rows,m){ if(!rows.length) return 0; const soma=rows.reduce((a,r)=>a+(Number(r[m.id])||0),0); return m.soma?soma:soma/rows.length; }
export function fmt(v,m){ return m.soma?Math.round(v).toLocaleString("pt-BR"):v.toFixed(1).replace(".",","); }
export function analisar(v){ const rows=filtrar(DADOS,{distribuidora:v.distribuidora||"todas",região:v.região||"todas"});
 const total=agregar(rows,METRICAS[0]); const espera=agregar(rows,METRICAS[1]);
 return {título:"Recorte com "+rows.length+" linhas",nível:espera>=7?"atenção":"ok",resumo:"Unidades sem luz somadas no recorte ilustrativo: "+fmt(total,METRICAS[0])+". Espera média de "+fmt(espera,METRICAS[1])+" horas.",itens:[{rótulo:"Linhas",valor:String(rows.length)},{rótulo:"Unidades sem luz",valor:fmt(total,METRICAS[0])},{rótulo:"Espera média",valor:fmt(espera,METRICAS[1])+" h"}],ações:["Cruze distribuidora e região no dashboard.","Peça o dado oficial por distribuidora antes de cobrar em público."],série:rows.slice(0,12).map(r=>r.unidades_sem_luz),serieRotulo:"Unidades sem luz, primeiras linhas"}; }
export const CONFIG={campos:[]};
