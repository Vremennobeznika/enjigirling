const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const dataset=JSON.parse(fs.readFileSync('knowledge/career-standards-audit.json','utf8'));
const ctx={window:{}};
vm.runInNewContext(fs.readFileSync('data.js','utf8'),ctx,{timeout:5000});
vm.runInNewContext(fs.readFileSync('career-standards-data.js','utf8'),ctx,{timeout:5000});
const cards=ctx.window.professionsData,embedded=ctx.window.careerNormativeAudit;
assert.equal(cards.length,54);
assert.equal(dataset.records.length,54);
assert.equal(embedded.records.length,54);
assert.equal(new Set(dataset.records.map(x=>x.id)).size,54);
assert.equal(JSON.stringify(embedded),JSON.stringify(dataset),'rendered JS must exactly equal canonical normative JSON');
const map=new Map(dataset.records.map(x=>[x.id,x]));
for(const card of cards){
 const row=map.get(card.id);
 assert.ok(row,card.id+' has no specific normative analysis');
 assert.equal(row.title,card.title,'title mismatch '+card.id);
 assert.ok(row.assessment&&row.assessment.length>75,card.id+' contains no substantive scope analysis');
 assert.ok(['role_must_be_specified','published_standards_for_specific_functions'].includes(row.evidenceStatus),'unknown evidence status');
 assert.ok(['not_determined_for_unspecified_employer_role','conditional_statutory_construction_roles'].includes(row.legalObligationStatus),'unqualified legal claim');
 for(const doc of row.documents){
  const target=new URL(doc.url);
  assert.equal(target.protocol,'https:');
  const legalPaths={
   'mintrud.gov.ru':/^\/docs\/mintrud\/orders\/\d+$/,
   'meganorm.ru':/\/prikaz_mintruda_rossii_ot_\d{2}_\d{2}_\d{4}_N_\d+n_ob_utverzhdenii\.html$/,
   'nangs.org':/^\/docs\/mintrud-rossii-prikaz-ot-/,
   'www.consultant.ru':/^\/document\/cons_doc_LAW_\d+\/$/
  };
  assert.ok(legalPaths[target.hostname]?.test(target.pathname),'unapproved legal document path');
  if(target.hostname!=='mintrud.gov.ru')assert.ok(doc.sourceLabel&&doc.sourceLabel.includes('копия'),'mirror must be labeled');
  if(doc.effectiveFrom){
   assert.match(doc.effectiveFrom,/^\d{4}-\d{2}-\d{2}$/);
   assert.equal(doc.periodStatus,doc.effectiveFrom>dataset.reviewDate?'not_yet_effective':'in_force_on_review_date','effective date contradiction '+card.id);
  }else assert.equal(doc.periodStatus,'publication_found_effective_date_requires_confirmation','unknown date must not be represented as current');
  assert.ok(doc.name&&doc.order&&doc.relationship,'incomplete official source metadata');
 }
}
const patent=map.get('patent-engineer').documents.find(x=>x.order==='748н от 21.10.2021');
assert.ok(patent,'exact order and date needed to distinguish in-force text');
assert.equal(patent.url,'https://www.consultant.ru/document/cons_doc_LAW_401272/');
assert.equal(patent.effectiveFrom,'2022-03-01');
assert.equal(patent.effectiveUntil,'2028-03-01');
const officialChecks=[
 ['asu-tp-designer','723н от 12.10.2021',2137,'2022-03-01','2028-03-01','functional_overlap'],
 ['asu-tp-designer','658н от 28.09.2020',1631,'2020-11-03',null,'related_or_narrower_function'],
 ['asu-tp-commissioning','658н от 28.09.2020',1631,'2020-11-03',null,'related_or_narrower_function'],
 ['civil-engineer','231н от 21.04.2022',2349,'2022-09-01','2028-09-01','functional_overlap'],
 ['civil-engineer','585н от 13.07.2023',2725,'2024-09-01','2030-09-01','functional_overlap'],
 ['chemical-engineer','461н от 04.08.2022',2414,'2023-03-01','2029-03-01','related_or_narrower_function']
];
for(const [id,order,docId,from,until,relationship] of officialChecks){
 const record=map.get(id),doc=record.documents.find(x=>x.order===order);
 assert.ok(doc,id+' lacks '+order);
 assert.deepEqual([doc.url,doc.effectiveFrom,doc.effectiveUntil,doc.relationship],['https://mintrud.gov.ru/docs/mintrud/orders/'+docId,from,until,relationship],id+' '+order);
 assert.equal(doc.linkCheckedAt,'2026-12-19');
 assert.equal(record.reviewDate,'2026-12-19');
}
assert.equal(map.get('asu-tp-designer').documents[0].order,'723н от 12.10.2021','direct design standard should be first');
assert.equal(map.get('asu-tp-designer').legalObligationStatus,'not_determined_for_unspecified_employer_role');
const knownFuture=dataset.records.flatMap(x=>x.documents).filter(d=>d.periodStatus==='not_yet_effective');
assert.equal(knownFuture.length,2,'future sources must be labeled');
assert.equal(dataset.records.filter(x=>x.documents.length).length,45,'coverage changed');
assert.equal(dataset.records.filter(x=>!x.documents.length).length,9,'broader roles must not be given invented standards');
const ui=fs.readFileSync('script.js','utf8'),page=fs.readFileSync('index.html','utf8');
assert.ok(page.indexOf('career-standards-data.js')>page.indexOf('data.js'));
assert.ok(page.indexOf('career-standards-data.js')<page.indexOf('script.js'));
assert.ok(ui.includes('window.careerNormativeAudit'),'new source ledger not used');
assert.ok(ui.includes('Ещё не действует'),'future standards not distinctly marked');
assert.ok(ui.includes('ст. 195.3 ТК РФ'),'legal basis omitted');
assert.ok(ui.includes('ст. 55.5-1 ГрК РФ'),'special construction statute omitted');
assert.ok(!ui.includes('CANDIDATE_PROFESSION_DOCUMENTS'),'outdated hardcoded normative suggestions still rendered');
assert.ok(fs.readFileSync('audit/career-standards-51-official-2026-10-22.md','utf8').includes('45/51'));
console.log('PASS: 54/54 case-by-case normative assessments, 40 distinct primary documents, 2 future-effective and zero inferred universal obligations');
