#!/usr/bin/env node
// Audit external URLs without changing or deleting editorial resources.
// Network errors and anti-bot responses are reported as unverified, not broken.
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {semanticResponseIssue}=require('./external-link-response.cjs');
const sources=['resources-data.js','data.js','map-data.js','salary-sources.js','materials-data.js','processes-data.js','career-standards-data.js','calendar-data.js','dictionary-data.js','coding-data.js','calculator-atlas-data.js','estimate-norm-registry.js'];
const links=new Map();
function add(url,source){
 if(typeof url!=='string'||!/^https?:\/\//i.test(url))return;
 if(!links.has(url))links.set(url,new Set());
 links.get(url).add(source);
}
for(const file of sources){
 if(!fs.existsSync(file))continue;
 const code=fs.readFileSync(file,'utf8');
 const sandbox={window:{}};
 try{
   vm.runInNewContext(code+(file==='dictionary-data.js'?'\nwindow.dictionary=dictionary;':''),sandbox,{timeout:3000});
   const walk=(v,depth=0)=>{
     if(depth>12||v==null)return;
     if(typeof v==='string'){add(v,file);return;}
     if(Array.isArray(v)){for(const x of v)walk(x,depth+1);return;}
     if(typeof v==='object')for(const x of Object.values(v))walk(x,depth+1);
   };
   walk(sandbox.window);
   if(file==='estimate-norm-registry.js'){
     if(!Array.isArray(sandbox.estimateNorms?.records))throw Error('Document Builder normative inventory not loaded');
     walk(sandbox.estimateNorms.records);
     for(const record of sandbox.estimateNorms.records)walk(sandbox.estimateNorms.fsnbEvidence(record));
   }
   if(file==='resources-data.js')walk(vm.runInNewContext(code+'\nresources',{}, {timeout:3000}));
   if(file==='coding-data.js')walk(vm.runInNewContext(code+'\ncodingResources',{}, {timeout:3000}));
   if(file==='map-data.js')walk(vm.runInNewContext(code+'\nfederalDistricts',{}, {timeout:3000}));
 }catch(e){console.error('Cannot parse '+file+': '+e.message);process.exitCode=1;}
}
// Material and process cards can expose evidence links stored only in this JSON registry.
const registryFile='knowledge/source-registry.json';
const registry=JSON.parse(fs.readFileSync(registryFile,'utf8'));
const referenced=new Set(registry.recordEvidence.map(row=>row.sourceId));
for(const source of registry.sources)if(referenced.has(source.sourceId))add(source.url,registryFile);
// The public access-status directory renders its links from a declarative array.
const accessFile='source-access.js';
const accessText=fs.readFileSync(accessFile,'utf8');
const accessPayload=accessText.match(/const rows = (\[[\s\S]*?\n\]);\s*const labels = /);
if(!accessPayload)throw Error('Missing external-source access inventory');
for(const row of JSON.parse(accessPayload[1])){
 add(row[3],accessFile);
 if(row[6])add(row[6],accessFile);
}
// Professional-standard documents live in the UI script; collect literal URLs without executing DOM code.
const normativeScript=fs.readFileSync('script.js','utf8');
for(const match of normativeScript.matchAll(/\burl:\s*["'](https?:\/\/[^"']+)["']/g))add(match[1],'script.js');
// Include nested standalone tools and personal web apps in the link inventory.
function htmlPages(dir='.'){
 const result=[];
 for(const item of fs.readdirSync(dir,{withFileTypes:true})){
  const target=path.join(dir,item.name);
  if(item.isDirectory()){
   if(!['.git','node_modules','_site','audit','test-results','playwright-report'].includes(item.name))
    result.push(...htmlPages(target));
  }else if(item.isFile()&&item.name.endsWith('.html'))result.push(target);
 }
 return result;
}
for(const file of htmlPages()){
 const html=fs.readFileSync(file,'utf8');
 // Audit navigable external links and images; preconnect hosts are not pages.
 for(const tag of html.matchAll(/<(?:a|img)\b[^>]*>/gi)){
  for(const m of tag[0].matchAll(/\b(?:href|src)\s*=\s*["'](https?:[^"']+)["']/gi)){
   add(m[1].replace(/&amp;/g,'&'),file);
  }
 }
}
// One independently opened publisher page returned HTTP 200 to a browser crawl on
// 2026-10-21 but HTTP 404 to the GitHub runner. Treat CI-only responses as
// unverified rather than claiming the site is definitively broken.
const manualBrowserChecked=new Set(['https://www.trv-science.ru/home-2/','https://www.engineercalculators.com/']);
const results=[];
const retryReport=process.argv.find(arg=>arg.startsWith('--retry-unverified='))?.split('=').slice(1).join('=');
const urls=retryReport?[...new Set(JSON.parse(fs.readFileSync(retryReport,'utf8')).results.filter(row=>row.result==='unverified').map(row=>row.url))]:[...links.keys()];
let cursor=0;
async function check(url){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),12000);
 try{
   const response=await fetch(url,{method:'GET',redirect:'follow',signal:controller.signal,headers:{'User-Agent':'ENJIGIRLING-link-audit/1.0'}});
   const status=response.status;
   const successful=status>=200&&status<400;
   const issue=successful&&await semanticResponseIssue(response,url);
   if(response.body&&!response.body.locked)await response.body.cancel().catch(()=>{});
   if(issue){
     const reason={
       access_challenge:'Browser verification or access challenge, not the requested page',
       missing_page_title:'HTTP success but page title indicates not found; confirm manually',
       pdf_returned_html:'PDF address returned an HTML page; confirm the document manually'
     }[issue];
     return {url,status,result:'unverified',reason,sources:[...(links.get(url)||[])]};
   }
   const siteAccessRestricted=manualBrowserChecked.has(url)&&(status===404||status===410);
   return {url,status,result:siteAccessRestricted?'unverified':status>=200&&status<400?'ok':status===404||status===410?'broken':'unverified',reason:siteAccessRestricted?'HTTP 404 from CI client; publisher page opened independently (not validated by CI; see audit records)':'',sources:[...(links.get(url)||[])]};
 }catch(e){return {url,status:null,result:'unverified',reason:String(e.message||e).slice(0,140),sources:[...(links.get(url)||[])]};}
 finally{clearTimeout(timer);}
}
async function worker(){while(cursor<urls.length){const i=cursor++;results[i]=await check(urls[i]);}}
if(process.argv.includes('--inventory')){
 console.log(JSON.stringify([...links].map(([url,sources])=>({url,sources:[...sources]})),null,2));
}else (async()=>{
 await Promise.all(Array.from({length:5},worker));
 const summary={scope:retryReport?'previously_unverified':'full_inventory',retryReport:retryReport||null,checked:results.length,ok:results.filter(x=>x.result==='ok').length,broken:results.filter(x=>x.result==='broken').length,unverified:results.filter(x=>x.result==='unverified').length,generatedAt:new Date().toISOString()};
 fs.mkdirSync('audit',{recursive:true});
 fs.writeFileSync('audit/external-links.json',JSON.stringify({summary,results},null,2)+'\n');
 const report=['# External link audit','',...Object.entries(summary).map(([k,v])=>'- '+k+': '+v),'','## Broken (HTTP 404 / 410)','',...results.filter(x=>x.result==='broken').map(x=>'- '+x.status+' '+x.url+' ('+x.sources.join(', ')+')'),'','## Unverified (network errors, anti-bot or other HTTP status)','',...results.filter(x=>x.result==='unverified').map(x=>'- '+(x.status??'')+' '+x.url+(x.reason?' ('+x.reason+')':''))];
 fs.writeFileSync('audit/external-links.md',report.join('\n')+'\n');
 console.log(JSON.stringify(summary));
 for(const issue of results.filter(x=>x.result==='broken'))console.error('BROKEN LINK:',issue.status,issue.url,issue.sources.join(', '));
 if(summary.broken)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
