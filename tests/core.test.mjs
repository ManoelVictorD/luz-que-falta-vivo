import {test} from "node:test"; import assert from "node:assert/strict";

import {DADOS,filtrar,agregar,METRICAS,analisar,fmt} from "../src/core.js";
test("dataset completo de dezembro",()=>assert.equal(DADOS.length,31*5*3));
test("natal acima de 320 mil no total do dia",()=>{const t=DADOS.filter(r=>r.data==="2026-12-25").reduce((a,r)=>a+r.unidades_sem_luz,0); assert.ok(t>320000,t);});
test("média diaria na casa dos 242 mil",()=>{const t=DADOS.reduce((a,r)=>a+r.unidades_sem_luz,0)/31; assert.ok(t>220000&&t<280000,t);});
test("filtro cruza",()=>assert.ok(filtrar(DADOS,{região:"Sul"}).every(r=>r.região==="Sul")));
test("agregação soma e média",()=>{assert.ok(agregar(DADOS,METRICAS[0])>0); assert.ok(agregar(DADOS,METRICAS[1])>4&&agregar(DADOS,METRICAS[1])<10);});
test("analisar não quebra",()=>assert.ok(analisar({região:"Norte"}).título));

test("filtro todas nao restringe",()=>assert.equal(filtrar(DADOS,{distribuidora:"todas",região:"todas"}).length,DADOS.length));
test("espera media acima de sete marca atencao no recorte total",()=>assert.equal(analisar({}).nível,"atenção"));
test("formatacao de milhar em pt-BR",()=>assert.equal(fmt(242000,METRICAS[0]),"242.000"));
test("formatacao decimal com virgula",()=>assert.equal(fmt(7.25,METRICAS[1]),"7,3"));
test("recorte vazio agrega zero sem quebrar",()=>{assert.equal(agregar([],METRICAS[0]),0); assert.equal(filtrar(DADOS,{região:"Inexistente"}).length,0);});
