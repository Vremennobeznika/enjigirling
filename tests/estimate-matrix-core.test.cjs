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
