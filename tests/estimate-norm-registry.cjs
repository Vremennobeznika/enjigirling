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

for(const [name,yes,no] of [
 ["Монтаж пожарной сигнализации",["fire-install"],["voice-install","extinguish-install"]],
 ["Монтаж СОУЭ",["voice-install"],["fire-install"]],
 ["Монтаж АУПТ",["extinguish-install"],["fire-install"]],
 ["Испытания электроустановок",["electric-test"],["fire-install"]],
 ["Рабочая документация",["design-docs"],[]],
 ["Пусконаладка АСУ ТП",["as-tz","as-test","as-stages"],["fire-install"]],
 ["Монтаж технологического трубопровода",["pipe-mount"],["gesn30"]]
]){const result=ids({name});for(const id of yes)assert.ok(result.includes(id),name+": missing "+id);for(const id of no)assert.ok(!result.includes(id),name+": unexpected "+id);}
console.log("PASS seven additional scope cases");

assert.equal(registry.releaseStatus,"BLOCKED");for(const d of registry.records){assert.equal(d.attestation.status,"BLOCKED");assert.equal(d.attestation.fullText,false);assert.equal(d.attestation.independentReview,false);assert.equal(d.attestation.projectApplicability,false);assert.ok(d.attestation.identity);}
assert.ok(ids({name:"Монтаж СКУД"}).includes("law-fire"));assert.ok(ids({name:"Строительство здания"}).includes("law-building"));assert.equal(registry.records.find(d=>d.id==="gesn30").url,null);
console.log("PASS all records fail closed, technical regulation candidates and unsupported reference removed");
