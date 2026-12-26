const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const inventory=JSON.parse(execFileSync(process.execPath,['tests/external-links.cjs','--inventory'],{encoding:'utf8',maxBuffer:8*1024*1024}));
const urls=new Map(inventory.map(row=>[row.url,row.sources]));
const districts=vm.runInNewContext(fs.readFileSync('map-data.js','utf8')+';federalDistricts',{}, {timeout:3000});
const schools=districts.flatMap(d=>[...(d.universities||[]),...(d.colleges||[])]);
assert.equal(schools.length,80);
function check(value,source,found){
 if(typeof value==='string'&&/^https?:\/\//.test(value)){
  assert.ok(urls.get(value)?.includes(source),source+' URL omitted from audit: '+value);found.add(value);
 }else if(Array.isArray(value))value.forEach(x=>check(x,source,found));
 else if(value&&typeof value==='object')Object.values(value).forEach(x=>check(x,source,found));
}
const education=new Set();
schools.forEach(s=>check(s,'map-data.js',education));
const norms=new Set();
const normApi=require('../estimate-norm-registry.js');
const registry=normApi.records;
assert.ok(registry.length>=38,'normative registry unexpectedly shortened');
registry.forEach(r=>{check(r,'estimate-norm-registry.js',norms);check(normApi.fsnbEvidence(r),'estimate-norm-registry.js',norms);});
assert.ok(norms.size>=74,'normative sources unexpectedly shortened');
const atlas=new Set(), calc={window:{}};
vm.runInNewContext(fs.readFileSync('calculator-atlas-data.js','utf8'),calc,{timeout:3000});
assert.ok(calc.window.calculatorAtlasGroups.length>=34,'calculator groups unexpectedly shortened');
calc.window.calculatorAtlasGroups.forEach(r=>check(r,'calculator-atlas-data.js',atlas));
assert.ok(atlas.size>0,'calculator source inventory is empty');
const registryFile='knowledge/source-registry.json';
const evidenceRegistry=JSON.parse(fs.readFileSync(registryFile,'utf8'));
const usedIds=new Set(evidenceRegistry.recordEvidence.map(row=>row.sourceId));
const evidence=new Set();
for(const entry of evidenceRegistry.sources)if(usedIds.has(entry.sourceId))check(entry.url,registryFile,evidence);
assert.ok(evidence.size>100,'referenced evidence source URLs omitted');
const accessFile='source-access.js';
const accessPayload=fs.readFileSync(accessFile,'utf8').match(/const rows = (\[[\s\S]*?\n\]);\s*const labels = /);
assert.ok(accessPayload,'public access status payload is missing');
const access=JSON.parse(accessPayload[1]);
assert.equal(access.length,44);
assert.equal(new Set(access.map(x=>x[3]||x[8])).size,44);
const alternatives=access.filter(x=>x[6]);
assert.equal(alternatives.length,14);
const auditLinks=new Set();
assert.deepEqual(access.filter(x=>x[8]).map(x=>x[0]),[58,62,63]);
for(const row of access){
 assert.ok(['pending','limited','alternate','archive','expired'].includes(row[4]));
 if(row[8]){
  assert.equal(row[3],null,'retired source must not be a live link');
  assert.ok(!urls.has(row[8]),'retired source accidentally exposed as an active URL');
  assert.match(row[5],/HTTP 404/);
 }else check(row[3],accessFile,auditLinks);
 if(row[6]){assert.ok(row[7],'an alternate must state its scope');check(row[6],accessFile,auditLinks);}
}
assert.ok(!access.some(x=>x[3]?.includes('/press/9990/')),'the replaced dictionary source is no longer unresolved');
assert.ok(urls.get('https://epp.genproc.gov.ru/ru/proc_92/activity/protecting_children/news/e4916970/')?.includes('dictionary-data.js'));

console.log('PASS: '+education.size+' unique education URLs across 80 schools, '+norms.size+' normative URLs across '+registry.length+' records, and '+atlas.size+' calculator-atlas URLs. No HTTP requests made.');
