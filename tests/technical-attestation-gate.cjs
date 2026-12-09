// Inventory and safety release boundary, not technical certification.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const path=require('node:path'),root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const inventory=JSON.parse(read('audit/technical-model-inventory-2026-12-09.json'));
for(const [file,expected] of Object.entries(inventory.sourceBlobs)){
 const bytes=fs.readFileSync(path.join(root,file));
 const actual=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 assert.equal(actual,expected,'Changed implementation or UI: '+file+' requires renewed safety review');
}
const {definitions}=require('../atlas-tools.js');
const hash=d=>crypto.createHash('sha256').update(JSON.stringify({topic:d.topic,formula:d.formula,fields:d.fields,note:d.note})).digest('hex');
const atlas=new Map(inventory.atlas.map(x=>[x.id,x]));
assert.equal(atlas.size,inventory.atlas.length);
assert.equal(atlas.size,definitions.length);
for(const d of definitions){
 const e=atlas.get(d.id);assert.ok(e,'Missing model '+d.id);
 assert.equal(e.definitionHash,hash(d),'Changed definition: '+d.id+' requires fresh review');
 assert.ok(e.scopeNote&&['P0','P1'].includes(e.priority));
 assert.equal(e.technicalApproval,'BLOCKED');assert.equal(e.humanReview,null);
}
const scope={};vm.runInNewContext(read('engineering-lab-core.js'),scope);
const P=require('../calculator-practical-core.js');
const special=inventory.special.map(x=>x.engine+':'+x.id);
const expected=[...Object.keys(scope.EngineeringMath).filter(k=>typeof scope.EngineeringMath[k]==='function').map(k=>'engineering-lab-core.js:'+k),...Object.keys(P).filter(k=>typeof P[k]==='function').map(k=>'calculator-practical-core.js:'+k)];
assert.deepEqual(special.sort(),expected.sort(),'Missing or duplicate special model');
for(const row of inventory.special){assert.equal(row.technicalApproval,'BLOCKED');assert.equal(row.humanReview,null);assert.ok(row.limit);}
const registry=require('../estimate-norm-registry.js');
assert.equal(registry.releaseStatus,'BLOCKED');
for(const d of registry.records)assert.equal(d.attestation.status,'BLOCKED');
assert.equal(require('../document-builder-core.js').publicExportPolicy(['act']).allowed,false);
assert.equal(require('../document-builder-core.js').publicExportPolicy(['spec']).allowed,false);
assert.throws(()=>P.cableDrop('three',400,20,50,4,.0175,0),/реактивная/);
assert.throws(()=>P.cableDrop('single',230,20,50,4,.0175,0),/реактивная/);
assert.equal(P.cableDrop('single',230,0,50,4,.0175,0).dropV,0);
const html=read('calculator.html');
assert.ok(html.includes('id="atlasSafetyLimit"')&&html.includes('aria-describedby="atlasSafetyLimit"'));
assert.ok(read('calculator-practical.js').includes('Только активная составляющая (не полное падение напряжения)'));
assert.ok(read('engineering-lab-ui.js').includes('Учебная модель: TPC'));
console.log('PASS safety inventory: '+atlas.size+' atlas, '+special.length+' special exports, '+registry.records.length+' bibliography candidates; all BLOCKED for operational approval');
