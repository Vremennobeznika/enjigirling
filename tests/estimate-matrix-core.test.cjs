const test=require("node:test");
const assert=require("node:assert/strict");
const calc=require("../estimate-matrix-core.js");
const quote=(price,host)=>({price,url:"https://"+host,detail:"Comparable work",date:"2026-12-02",confirmed:true});
const proof={kind:"commercial",reference:"Synthetic test CP",detail:"20% on comparable work, test only",date:"2026-12-02",checked:true,excluded:true};
test("median and quantity",()=>{const r=calc(5,700,[quote(900,"a.example"),quote(1000,"b.example"),quote(1200,"c.example")],1.2,"winter",proof);assert.equal(r.rate,1200);assert.equal(r.total,6000);assert.equal(r.baseTotal,3500);});
test("no unsupported price",()=>{assert.equal(calc(1,700,[],1,"").rate,null);assert.equal(calc(1,700,[quote(1000,"a.example")],4,"").rate,null);});
test("duplicate domain",()=>{assert.equal(calc(1,700,[quote(900,"a.example"),quote(1000,"a.example")],1,"").n,1);});
test("invalid inputs",()=>{assert.equal(calc(-1,700,[],1,"").status,"Ошибка ввода");assert.equal(calc(1,700,[quote(900,"[")],1,"").rate,null);});

test("unsupported and double-counted adjustments rejected",()=>{const q=[quote(1000,"a.example")];for(const p of [undefined,{}, {...proof,checked:false},{...proof,excluded:false},{...proof,kind:"normative"},{...proof,reference:""}])assert.equal(calc(1,700,q,1.2,"winter",p).rate,null);assert.equal(calc(1,700,q,1.2,"winter",proof).rate,1200);});

test("commercial amounts round half up in exact decimal arithmetic",()=>{
 for(const [qty,price,percent,subtotal,charge,total] of [
  [["2","3"],"1200","7",6000,420,6420],
  [["1"],"100.50","1",100.5,1.01,101.51],
  [["0.3"],"3.35","0",1.01,0,1.01],
  [["0.1","0.2"],"3.35","0",1.01,0,1.01],
  [["1"],"100.49","1",100.49,1,101.49],
  [["1"],"100.51","1",100.51,1.01,101.52],
 ]) {
  const line=calc.line(qty,price);
  assert.equal(line.total,subtotal);
  assert.deepEqual(calc.totals([line.total],percent),{subtotal,charge,total});
 }
});
test("median, rate, quantity and totals preserve exact decimal boundaries",()=>{
 const r=calc(["0.1","0.2"],"3.35",[quote("3.34","a.example"),quote("3.35","b.example")],"1","");
 assert.equal(r.median,3.345);assert.equal(r.rate,3.35);assert.equal(r.total,1.01);assert.equal(r.baseTotal,1.01);
 assert.deepEqual(calc.totals([1.01,1.01,100.49],"1"),{subtotal:102.51,charge:1.03,total:103.54});
 assert.equal(calc.line(["-1"],3),null);
 assert.equal(calc.totals([1000000000000],1),null);
 assert.equal(calc.totals([1],"Infinity"),null);
 assert.equal(calc.totals([1],"1000.0001"),null);
});
