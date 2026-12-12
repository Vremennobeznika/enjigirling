const assert=require("node:assert/strict");const registry=require("../estimate-norm-registry.js");const calc=require("../estimate-matrix-core.js");
const ids=r=>registry.match(r).map(x=>x.id);
assert.equal(new Set(registry.records.map(d=>d.id)).size,registry.records.length);
for(const d of registry.records){assert.ok(d.title&&d.scope&&d.group);assert.doesNotThrow(()=>new RegExp(d.pattern));if(d.status==="candidate"){assert.equal(d.reviewed,null);assert.equal(d.url,null);}else{assert.ok(d.reviewed);assert.equal(new URL(d.url).protocol,"https:");}}
const cases=[["Монтаж СКУД",["access","gesnm10","evac"],["bridge","fire"]],["Монтаж видеокамер",["video","gesnm10"],["access","gesn30"]],["Заземление",["earth","electric","pue","gesnm8"],["video"]],["Пусконаладка АСУ ТП",["gesnp2","gesnm11"],["gesnp1"]],["СОУЭ",["voice","firepower","gesnm10"],["fire"]],["Ремонт моста",["bridge","gesn30"],["gesnm8"]],["Разработка траншеи",["gesn1"],["gesnm8"]],["Монтаж металлоконструкций",["gesn9"],["gesn30"]],["Бетонирование",["gesn6"],["gesn15"]]];
for(const [name,yes,no] of cases){const result=ids({name});for(const id of yes)assert.ok(result.includes(id),name+": missing "+id);for(const id of no)assert.ok(!result.includes(id),name+": unexpected "+id);}
assert.deepEqual(ids({name:""}),[]);
const winter=ids({name:"Монтаж видеокамер",conditions:[{type:"winter"},{type:"height"},{type:"bridge"}]});assert.ok(winter.includes("winter")&&winter.includes("height")&&!winter.includes("gesn30"));
const quotes=[900,1000,1200].map((price,i)=>({price,url:"https://supplier"+i+".example",detail:"Synthetic test",date:"2020-01-01",confirmed:true}));
const proof={kind:"calculation",reference:"Synthetic",detail:"Distinct cost",date:"2020-01-01",checked:true,excluded:true};
const condition={type:"winter",percent:20,reason:"Synthetic",proof};
assert.equal(calc([5],700,quotes,1,"",{},[condition]).rate,1200);
assert.equal(calc([5],700,quotes,1,"",{},[condition,{...condition,type:"height",percent:10,proof:{...proof,detail:"Different cost"}}]).total,6500);
assert.equal(calc([5],700,quotes,1,"",{},[condition,{...condition,type:"height"}]).rate,null);
assert.equal(calc([5],700,quotes,1,"",{},[{...condition,proof:{}}]).rate,null);
console.log("PASS: "+registry.records.length+" records, "+cases.length+" matching cases and condition regression");
assert.deepEqual(ids({name:"Несопоставимая операция"}),[]);
assert.ok(ids({name:"Электросварка"}).includes("welding"));
assert.ok(ids({name:"Работы в замкнутом пространстве"}).includes("confined"));
assert.ok(!ids({name:"Монтаж СКУД",conditions:[{type:"restricted"}]}).includes("confined"));
assert.ok(ids({name:"Разгрузка груза"}).includes("loading"));
assert.ok(ids({name:"Ремонт проезжей части"}).includes("roads"));
assert.ok(!ids({name:"Монтаж камер на мосту",conditions:[{type:"bridge"}]}).includes("roads"));
for(const record of registry.records)assert.notEqual(registry.statusLabel(record.status),"Статус не определён");
const byId=id=>registry.records.find(d=>d.id===id);
const amended=["height","electricsafety","roads","construction","welding","confined","loading"];
for(const id of amended){
 const r=byId(id);
 assert.equal(r.edition.effectiveFrom,"2025-09-01");
 assert.equal(r.edition.expiresOn,id==="loading"?"2027-09-01":"2031-09-01");
 assert.notEqual(r.edition.revisionUrl,r.official);
 assert.equal(new URL(r.edition.revisionUrl).protocol,"https:");
 assert.equal(new URL(r.edition.amendmentUrl).protocol,"https:");
 assert.match(registry.editionLabel(r),/Сверьте на дату работ/);
}
assert.equal(byId("confined").official,"https://mintrud.gov.ru/docs/mintrud/orders/1810");
assert.match(byId("confined").edition.revisionUrl,/cons_doc_LAW_373156/);
assert.match(registry.editionLabel(byId("loading")),/01\.09\.2027/);
assert.equal(registry.editionLabel(byId("pue")),"");
assert.ok(ids({name:"Монтаж наружного освещения"}).includes("pue-outdoor-light"));
assert.ok(!ids({name:"Монтаж внутреннего освещения"}).includes("pue-outdoor-light"));
const dateStatus=(id,date)=>registry.editionDateStatus(byId(id),date);
assert.match(dateStatus("confined","2025-08-31"),/до вступления/);
assert.match(dateStatus("confined","2025-09-01"),/внутри срока/);
assert.match(dateStatus("confined","2031-09-01"),/на границе срока/);
assert.match(dateStatus("confined",""),/не указана/);
assert.match(dateStatus("pue","2026-03-01"),/нужна ручная сверка/);
assert.match(dateStatus("confined","2026-02-29"),/Некорректная дата/);
assert.ok(ids({name:"Монтаж контура заземления"}).includes("pue-earthing"));
assert.ok(!ids({name:"Монтаж наружного освещения"}).includes("pue-earthing"));
assert.equal(byId("pue-earthing").url,"https://library.nadzor-info.ru/doc/141324");
const official=registry.records.filter(d=>d.catalog);
assert.ok(official.length>=11);
for(const d of official){
 assert.equal(new URL(d.url).hostname,"protect.gost.ru");
 assert.match(d.catalog.effectiveFrom,/^\d{4}-\d{2}-\d{2}$/);
 for(const a of d.catalog.changes)assert.equal(new URL(a.url).hostname,"protect.gost.ru");
}
assert.match(dateStatus("voice","2026-05-31"),/раньше введения/);
assert.match(dateStatus("voice","2026-06-01"),/По карточке на дату работ/);
assert.match(dateStatus("access","2025-01-31"),/поправок — 0, более поздних — 1/);
assert.match(dateStatus("access","2025-02-01"),/поправок — 1\./);
assert.equal(byId("bridge").catalog.changes.length,5);
assert.ok(registry.catalogEvidence(byId("firepower")).conflict.includes("СП 6.13130.2021"));
assert.match(dateStatus("firepower","2026-06-28"),/раньше введения/);
assert.match(dateStatus("firepower","2026-06-29"),/поправок — 1, более поздних — 1/);
assert.equal(official.length,14);
assert.equal(official.flatMap(x=>x.catalog.changes).length,23);
assert.ok(ids({name:"Проектирование моста"}).includes("bridge-design"));
assert.ok(!ids({name:"Ремонт моста"}).includes("bridge-design"));
assert.ok(ids({name:"Организация строительства"}).includes("organization"));

for(const id of ["gesnm8","gesnm10","gesnp2","gesn1"]){
 const evidence=registry.fsnbEvidence(byId(id));
 assert.equal(evidence.number,"727/пр");
 assert.equal(evidence.effectiveFrom,"2026-11-25");
 assert.match(dateStatus(id,"2026-11-24"),/действовавшую на дату работ/);
 assert.match(dateStatus(id,"2026-11-25"),/727\/пр и последующих изменений/);
 assert.match(dateStatus(id,""),/не указана/);
}
assert.equal(registry.fsnbEvidence(byId("earth")),null);
assert.equal(registry.fsnbEvidence(byId("method")),null);

for(const name of ["Ремонт кабельной линии","Прокладка КЛ-10 кВ","Линия из контрольных кабелей"]){
 assert.ok(ids({name}).includes("pue-cable-lines"),name);
}
for(const name of ["Монтаж видеокамер","Прокладка интернет-кабеля","Внутренняя электропроводка"]){
 assert.ok(!ids({name}).includes("pue-cable-lines"),name);
}
assert.match(byId("pue-cable-lines").scope,/П\. 2\.3\.1/);

assert.ok(ids({name:"Проверка рабочей документации"}).includes("spds-docs"));
assert.ok(!ids({name:"Монтаж видеокамер"}).includes("spds-docs"));
assert.ok(!ids({name:"Проект договора"}).includes("spds-docs"));
assert.match(dateStatus("spds-docs","2026-03-31"),/раньше введения/);
assert.match(dateStatus("spds-docs","2026-04-01"),/поправок — 0, более поздних — 1/);
assert.match(dateStatus("spds-docs","2026-08-27"),/поправок — 1/);
