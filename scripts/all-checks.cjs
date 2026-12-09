#!/usr/bin/env node
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const rootJs=fs.readdirSync(root).filter(name=>name.endsWith('.js')||name.endsWith('.cjs'));
const scripts=fs.readdirSync(path.join(root,'scripts')).filter(name=>name.endsWith('.js')||name.endsWith('.cjs')).map(name=>'scripts/'+name);
const tests=fs.readdirSync(path.join(root,'tests')).filter(name=>name.endsWith('.js')||name.endsWith('.cjs')).map(name=>'tests/'+name);
const files=[...new Set([...rootJs,...scripts,...tests,'playwright.config.cjs'])];
const steps=[
 ['SITE current technical claim inventory and all academy answers',()=>[['node',['tests/site-claim-inventory.cjs']],['node',['tests/academy-independent-answers.cjs']]]],
 ['TECHNICAL model safety inventory and export boundaries',()=>[['node',['tests/technical-attestation-gate.cjs']]]],
 ['DOCUMENT builder source attribution, DOCX and work list',()=>[['node',['tests/document-builder.cjs']],['python3',['tests/document-builder-ooxml.py']]]],
 ['ESTIMATE normative registry and commercial adjustment rules',()=>[['node',['tests/estimate-norm-registry.cjs']]]],
 ['ATLAS working tools, matrix and catalogue links',()=>[['node',['tests/atlas-tools.cjs']],['node',['tests/atlas-matrix.cjs']],['node',['tests/atlas-special-models.cjs']],['python3',['tests/atlas-independent-si.py']],['node',['tests/calculator-domain-reference.cjs']],['node',['tests/calculator-domain-boundaries.cjs']],['node',['scripts/build-atlas-matrix.cjs','--check']],['node',['scripts/build-calculator-review.cjs','--check']]]],
 ['MANUFACTURING batch cost and metal stock mass',()=>[['node',['tests/manufacturing-cost.cjs']],['node',['tests/mc-prices.cjs']]]],
 ['CALENDAR date and evidence matrix',()=>[['node',['tests/calendar-rules.cjs']]]],
 ['ROBOTICS independent interactive lab and formula limits',()=>[['node',['tests/robotics-lab.cjs']]]],
 ['NAV standalone labs, coding split, low-end source budgets',()=>[['node',['tests/navigation-promotion.cjs']]]],
 ['THEME prepaint bootstrap across 15 engineering pages',()=>[['node',['tests/theme-bootstrap.cjs']]]],
 ['PAGES all HTML and nested local resource references',()=>[['node',['tests/all-html-assets.cjs']]]],
 ['IISHNITSA public archive contents and privacy',()=>[['node',['tests/iishnitsa-public.cjs']]]],
 ['S00 JavaScript syntax across application and QA',()=>files.map(file=>['node',['--check',file]])],
 ['PERF start-up payload budgets and deferred home search',()=>[['node',['tests/performance-budget.cjs']]]],
 ['CAREER 51 occupation-specific government standard scopes',()=>[['node',['tests/normative-51.cjs']]]],
 ['CAREER sequential 51-card user-prompt audit',()=>[['node',['tests/career-51-review.cjs']]]],
 ['LEARNING education directory and section preservation',()=>[['node',['tests/learning-ux.cjs']]]],
 ['PERSONAL calendar, backups, multi-device conflict safety',()=>[['node',['tests/life-sync.cjs']]]],
 ['MEASUREMENT instruments assets',()=>[['node',['tests/measurement-lab.cjs']]]],
 ['RESOURCES catalog data and accessibility',()=>[['node',['tests/resources-catalog.cjs']]]],
 ['LINKS education source inventory completeness',()=>[['node',['tests/external-link-inventory.cjs']]]],
 ['RELEASE engineering sources, author and social preview',()=>[['node',['tests/release-editorial.cjs']],['python3',['tests/public-access.py']],['python3',['tests/library-reading.py']]]],
 ['S01-S10 S16 HTML, navigation and editorial data',()=>[['node',['tests/site-check.cjs']]]],
 ['FULL P01-P06 D01-D09 A01-A03 S03',()=>[['node',['tests/full-matrix.cjs']],['node',['tests/engineering-lab-unit.cjs']],['node',['tests/practical-calculator-unit.cjs']]]],
 ['SAFETY marine, industrial, electrical and numeric matrix',()=>[['node',['tests/engineering-safety-matrix.cjs']]]],
 ['S11-S12 JSON exports and graph',()=>[['node',['scripts/build-knowledge.cjs','--check']]]],
 ['READING HTML/EPUB source fidelity and offline structure',()=>[['python3',['tests/reading-formats.py']]]],
 ['PROCESS ATLAS 208 integrity and evidence scope',()=>[['node',['tests/process-atlas-data.cjs']]]],
 ['MATERIAL ATLAS sector coverage and source boundaries',()=>[['node',['tests/materials-atlas-data.cjs']]]],
 ['ATLAS each of 380 cards audit state',()=>[['node',['scripts/audit-atlas-cards.cjs','--check']]]],
 ['ATLAS executable-code budget and duplicate exporter guard',()=>[['node',['tests/atlas-code-size.cjs']]]],
 ['ATLAS joint processes/materials/AI exports and ZIP checks',()=>[['node',['tests/atlas-dual-ai.cjs']]]],
 ['S13 source and claim references',()=>[['node',['scripts/check-evidence.cjs']],['node',['tests/claim-review.cjs']]]],
 ['S15 deterministic quality metadata',()=>[['node',['scripts/build-quality.cjs','--check']]]],
 ['S14 evidence structural integrity and completeness report',()=>[['node',['scripts/audit-knowledge.cjs','--strict']]]]
];
let failures=0;
for(const [name,getCommands] of steps){
 console.log('\n=== '+name+' ===');
 let ok=true;
 for(const [command,args] of getCommands()){
  const r=spawnSync(command,args,{stdio:'inherit',cwd:root});
  if(r.error||r.status!==0){
   ok=false;
   console.error('FAIL: '+command+' '+args.join(' '));
  }
 }
 if(!ok)failures++;
 else console.log('PASS: '+name);
}
console.log('\nStatic QA: '+(steps.length-failures)+'/'+steps.length+' gates passed; '+files.length+' JavaScript files syntax-checked.');
if(failures)process.exitCode=1;
