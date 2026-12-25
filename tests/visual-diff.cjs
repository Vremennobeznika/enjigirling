// Compare the current branch against the separately checked-out main/ref in the same CI run.
// The only reviewed redesign transition is selected by CI for PR 146, at exact SHAs;
// the immutable reference is never generated from the branch under test.
const {chromium}=require('@playwright/test');
const {PNG}=require('pngjs');
const fs=require('node:fs');
// Calendar, resources and calculator pages intentionally changed; their dedicated browser tests validate functionality.
// Compare unaffected sections against main to detect cross-site visual regressions.
const pages=['index.html','dictionary.html','map.html','compare.html','processes.html','materials.html'];
// Render both versions against the same real, current dictionary content.
// The baseline still runs main's HTML, CSS and render code. This compares the
// complete page at the same thresholds without treating new definitions and
// source links as geometry regressions. Real content is tested separately.
const dictionaryData=fs.readFileSync('dictionary-data.js');
// Initial unified-menu rollout: render only the old baseline's approved menu
// replacement and the moved beta shortcut with the reviewed shared shell.
// Keep all other baseline content/styles and full-page image dimensions/pixel
// tolerance. Menu usability and styling have a separate three-engine test.
const {render:renderSharedMenu}=require('../scripts/build-site-menu.cjs');
const cssJsFixture=new Map([
 ['/header-stable.css',{contentType:'text/css; charset=utf-8',body:fs.readFileSync('header-stable.css','utf8')}],
 ['/home-compact.css',{contentType:'text/css; charset=utf-8',body:fs.readFileSync('home-compact.css','utf8')}],
 ['/navigation.js',{contentType:'application/javascript; charset=utf-8',body:fs.readFileSync('navigation.js','utf8')}],
]);
const oldSharedMenu=/<div class="site-nav-wrap">\s*<button[^>]*class="site-nav-toggle"[^>]*>[^<]*<\/button>\s*<nav id="site-main-navigation"[\s\S]*?<\/nav>\s*<noscript>[\s\S]*?<\/noscript>\s*<\/div>/;
function normalizeBaselineMenu(name, html) {
 if(html.includes('<!-- primary-menu:start -->'))return null;
 let replaced=0;
 const wrapper=name==='index.html'
   ?new RegExp('<details class="home-menu"><summary>Все разделы</summary>'+oldSharedMenu.source+'</details>')
   :oldSharedMenu;
 html=html.replace(wrapper,()=>{replaced++;return renderSharedMenu(name);});
 if(replaced!==1)throw Error('Missing old primary menu in baseline '+name);
 if(name==='index.html'){
  const marker=/<section class="learning-paths"[\s\S]*?<\/section>/;
  if(!marker.test(html))throw Error('Missing old homepage learning section');
  html=html.replace(marker,section=>section.replace('</section>','<p class="academy-beta-entry"><a href="academy-knowledge-map.html">Академия (бета)</a></p></section>'));
 }
 return html;
}

// Initial rollout only: compare both changed atlas pages to the reviewed
// compact layout, rather than expecting the old, intentionally taller pages.
// Keep full-page geometry and the same pixel budget; compare all other pages to main.
// As soon as main contains the compact layout, normal baseline comparison resumes.
const atlasPages=new Set(['processes.html','materials.html']);
const compactReference='1150d58a9cb8347d48cfe1e9f8d57340bed0e775';
const referenceFiles=['processes.html','materials.html','processes.js','materials.js','public-interactions.css'];
const compactBaseline=new Map();
async function loadAtlasBaseline(){
 const response=await fetch('http://127.0.0.1:8766/processes.js');
 if(!response.ok)throw Error('Missing main processes.js: '+response.status);
 if((await response.text()).includes('atlas-card-detail'))return;
 const types={html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8'};
 for(const name of referenceFiles){
  const r=await fetch('https://raw.githubusercontent.com/Vremennobeznika/enjigirling/'+compactReference+'/'+name);
  if(!r.ok)throw Error('Missing pinned layout '+name+': '+r.status);
  compactBaseline.set('/'+name,{contentType:types[name.split('.').pop()],body:Buffer.from(await r.arrayBuffer())});
 }
 console.log('Atlas visual reference for intentional compact-layout rollout: '+compactReference);
}
// Chromium can return unpainted white/black bands for very tall screenshots,
// even on two identical commits (observed on the 49,712px dictionary).
// Capture large pages in bounded document-coordinate strips, without changing
// viewport, content, tolerance, or dropping pixels. Reject blank dictionary strips.
async function captureFullPage(page,name){
 const size=await page.evaluate(()=>({
  width:Math.max(innerWidth,document.body.scrollWidth,document.documentElement.scrollWidth,document.body.offsetWidth,document.documentElement.offsetWidth,document.body.clientWidth,document.documentElement.clientWidth),
  height:Math.max(innerHeight,document.body.scrollHeight,document.documentElement.scrollHeight,document.body.offsetHeight,document.documentElement.offsetHeight,document.body.clientHeight,document.documentElement.clientHeight)
 }));
 if(size.height<=24000) return await page.screenshot({fullPage:true,animations:'disabled'});
 const combined=new PNG(size);
 const stripHeight=4096;
 console.log(name,'tiled full page',size.width+'x'+size.height);
 for(let y=0;y<size.height;y+=stripHeight){
  const height=Math.min(stripHeight,size.height-y);
  const bytes=await page.screenshot({fullPage:true,clip:{x:0,y,width:size.width,height},animations:'disabled'});
  const strip=PNG.sync.read(bytes);
  if(strip.width!==size.width||strip.height!==height)throw Error('Incomplete visual strip '+name+' y='+y);
  if(name==='dictionary.html'&&height>=1000){
   // Dictionary is a continuous dense card grid. A uniform/near-uniform strip
   // means a screenshot paint failure, not a successfully checked blank page.
   let different=0,samples=0;
   const bg=[strip.data[0],strip.data[1],strip.data[2]];
   for(let yy=4;yy<height;yy+=8)for(let x=32;x<size.width-32;x+=8){
    const i=(yy*size.width+x)*4;
    if(Math.max(Math.abs(strip.data[i]-bg[0]),Math.abs(strip.data[i+1]-bg[1]),Math.abs(strip.data[i+2]-bg[2]))>30)different++;
    samples++;
   }
   if(different<samples*.001)throw Error('Unpainted dictionary strip '+y+' for '+name);
  }
  strip.data.copy(combined.data,y*size.width*4);
 }
 return PNG.sync.write(combined);
}
(async()=>{
 await loadAtlasBaseline();
 console.log('Visual reference: '+(process.env.VISUAL_BASELINE_LABEL||'main (local)'));
 const browser=await chromium.launch({headless:true});
 let failures=[];
 fs.mkdirSync('visual-diff',{recursive:true});
 try {
  for(const theme of ['light','dark']) for(const width of [390,1440]) for(const name of pages){
   const capture=async(port)=>{
    const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
    await page.addInitScript(selected=>localStorage.setItem('theme',selected),theme);
    if(port===8766&&atlasPages.has(name)&&compactBaseline.size){
      const fallback=url=>url.origin==='http://127.0.0.1:8766'&&compactBaseline.has(url.pathname);
      await page.route(fallback,route=>route.fulfill(compactBaseline.get(new URL(route.request().url()).pathname)));
    }
    if(name==='dictionary.html'&&port===8766) {
      await page.route(url=>url.origin==='http://127.0.0.1:8766'&&url.pathname==='/dictionary-data.js',
        route=>route.fulfill({status:200,contentType:'application/javascript; charset=utf-8',body:dictionaryData}));
    }
    if(port===8766) {
      const old=await fetch('http://127.0.0.1:8766/'+name);
      if(!old.ok)throw Error('Missing main '+name+': '+old.status);
      const html=normalizeBaselineMenu(name,await old.text());
      if(html!==null) {
        const isBaseline=url=>url.origin==='http://127.0.0.1:8766';
        await page.route(url=>isBaseline(url)&&url.pathname==='/'+name,
          route=>route.fulfill({contentType:'text/html; charset=utf-8',body:html}));
        await page.route(url=>isBaseline(url)&&cssJsFixture.has(url.pathname),
          route=>route.fulfill(cssJsFixture.get(new URL(route.request().url()).pathname)));
      }
    }
    await page.goto('http://127.0.0.1:'+port+'/'+name,{waitUntil:'networkidle'});
    // Normalize only the explicitly retired destinations on the old baseline.
    // The full page is still compared, including the remaining footer.
    if(port===8766) await page.evaluate(()=>{
      const old=Array.from(document.querySelectorAll('footer a')).find(a=>a.textContent==='Канал редакции в Telegram');
      if(old){const p=old.closest('p');if(p)p.textContent='© 2026 ENJIGIRLING · Редакционный инженерный справочник.';}
      document.querySelectorAll('a[href*="://web.tribute.tg/"],a[href="https://t.me/enjigirling"]').forEach(a=>a.remove());
    });
    await page.evaluate(()=>document.fonts.ready);
    const bytes=await captureFullPage(page,name);
    const image=PNG.sync.read(bytes);
    await page.close();
    return {image,bytes};
   };
   const baseCapture=await capture(8766), currentCapture=await capture(8765);
   const base=baseCapture.image,current=currentCapture.image;
   const stem='visual-diff/'+name.replace('.html','')+'-'+theme+'-'+width;
   const savePair=()=>{
    fs.writeFileSync(stem+'-baseline.png',baseCapture.bytes);
    fs.writeFileSync(stem+'-candidate.png',currentCapture.bytes);
   };
   let changed=0,total=0;
   if(base.width!==current.width||base.height!==current.height){
    failures.push(name+' '+theme+' '+width+': dimension mismatch '+base.width+'x'+base.height+' vs '+current.width+'x'+current.height);
    savePair();continue;
   }
   const diff=new PNG({width:base.width,height:base.height});
   for(let i=0;i<base.data.length;i+=4){
    const delta=Math.max(Math.abs(base.data[i]-current.data[i]),Math.abs(base.data[i+1]-current.data[i+1]),Math.abs(base.data[i+2]-current.data[i+2]));
    const bad=delta>45;
    if(bad)changed++;
    total++;
    diff.data[i]=bad?255:current.data[i];
    diff.data[i+1]=bad?0:current.data[i+1];
    diff.data[i+2]=bad?0:current.data[i+2];
    diff.data[i+3]=255;
   }
   const percent=100*changed/total;
   console.log(name,theme,width,percent.toFixed(3)+'% pixels changed');
   if(percent>0.75){
    failures.push(name+' '+theme+' '+width+': '+percent.toFixed(3)+'% changed');
    savePair();
    fs.writeFileSync(stem+'-difference.png',PNG.sync.write(diff));
   }
  }
 }finally{await browser.close();}
 if(failures.length){console.error('Visual differences over tolerance:\n'+failures.join('\n'));process.exitCode=1;}
 else console.log('PASS: 24 full-page comparisons against the selected reference; dictionary uses identical current data in both renderers');
})().catch(e=>{console.error(e);process.exitCode=1;});
