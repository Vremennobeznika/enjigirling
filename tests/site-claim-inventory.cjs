// Inventory coverage and content invalidation, not subject certification.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const inv=JSON.parse(fs.readFileSync('audit/site-claim-inventory-2026-12-09.json','utf8'));
const gitHash=buf=>crypto.createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex');
const readPinned=(entry)=>{
 const b=fs.readFileSync(entry.path);
 assert.equal(gitHash(b),entry.sourceBlob,'Source changed since inventory: '+entry.path+'; re-review affected claims');
 return b.toString('utf8');
};
const ctx={window:{}};
for(const entry of inv.datasets){
 const src=readPinned(entry);
 const items=entry.global==='dictionary'?vm.runInNewContext(src+'\n;dictionary;',ctx):(()=>{vm.runInNewContext(src,ctx);return ctx.window[entry.global]})();
 const ids=items.map(x=>x[entry.key]);
 assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(Array.from(ids).sort(),entry.records.map(x=>x.id).sort());
 const json=JSON.parse(fs.readFileSync('knowledge/'+entry.kind+'.json','utf8'));
 assert.deepEqual(json.items.map(x=>x[entry.key]).sort(),Array.from(ids).sort());
 const records=new Map(items.map(x=>[x[entry.key],x]));
 for(const row of entry.records){
  assert.equal(row.technicalApproval,'BLOCKED');assert.equal(row.independentReview,null);
  for(const field of row.fields)assert.ok(Object.hasOwn(records.get(row.id),field),'Missing field '+row.id+'/'+field);
 }
}
for(const entry of inv.education){
 const html=readPinned(entry);
 const actual=[...html.matchAll(new RegExp('<form\\b[^>]*'+entry.attr+'="([^"]+)"[^>]*>','g'))].map(m=>m[1]);
 assert.deepEqual(actual.sort(),entry.forms.map(x=>x.id).sort());
 assert.equal(new Set(actual).size,actual.length);
}
assert.equal(inv.status,'BLOCKED');
const robot=require('../robotics.js');
for(const v of [null,undefined,true,false,' ','0x10',[],{}]){
 assert.equal(robot.torque(v,1),null);assert.equal(robot.idealHours(v,1),null);
}
assert.equal(robot.torque('120',.25),30);assert.equal(robot.idealHours(600,300),2);
assert.ok(fs.readFileSync('processes.js','utf8').includes('не технологическая карта, наряд-допуск'));
assert.ok(fs.readFileSync('materials.js','utf8').includes('Не использовать описание как паспорт материала'));
console.log('PASS site inventory: '+inv.datasets.reduce((s,x)=>s+x.records.length,0)+' reference records; '+inv.education.reduce((s,x)=>s+x.forms.length,0)+' exercises; robotics input boundaries. No technical certification.');
