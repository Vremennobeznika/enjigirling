const {test,expect}=require('@playwright/test');
const {groups}=require('../scripts/build-site-menu.cjs');
const names=groups.map(([name])=>name);
const routes=groups.flatMap(([,links])=>links.map(([href])=>href));
const samples=['/index.html','/iishnitsa.html','/document-builder.html','/lineage2.html','/articles/utopia-math-analysis.html'];
for(const width of [320,390,1366])for(const theme of ['dark','light']){
 test('one public menu: '+width+'px '+theme,async({page})=>{
  test.setTimeout(50000);
  await page.setViewportSize({width,height:820});
  await page.route(url=>!['127.0.0.1','localhost'].includes(url.hostname),route=>route.abort());
  await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
  for(const sample of samples){
   const response=await page.goto(sample);
   expect(response?.ok(),sample).toBe(true);
   const shell=page.locator('.unified-menu');
   const summary=shell.locator(':scope > summary');
   const nav=shell.locator('nav');
   await expect(shell).toHaveCount(1);
   await expect(summary).toHaveAccessibleName('Все разделы');
   await expect(nav).toBeHidden();
   await summary.focus();
   await page.keyboard.press('Enter');
   await expect(nav).toBeVisible();
   expect(await nav.getByRole('group').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('aria-label')))).toEqual(names);
   const anchors=nav.getByRole('link');
   expect(await anchors.evaluateAll(nodes=>nodes.map(el=>new URL(el.href).pathname.split('/').pop()))).toEqual(routes);
   const active=routes.includes(sample.slice(1))?[sample.slice(1)]:[];
   expect(await nav.locator('a[aria-current="page"]').evaluateAll(nodes=>nodes.map(el=>new URL(el.href).pathname.split('/').pop()))).toEqual(active);
   expect(await anchors.evaluateAll(nodes=>nodes.filter(el=>el.offsetHeight<44||el.scrollWidth>el.clientWidth+1).map(el=>[el.textContent,el.offsetHeight,el.scrollWidth,el.clientWidth])),sample).toEqual([]);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
   const color=await anchors.first().evaluate(el=>{
    const f=s=>s.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>(v/=255)<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const css=getComputedStyle(el), x=f(css.color), y=f(css.backgroundColor);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
   });
   expect(color,sample).toBeGreaterThanOrEqual(4.5);
   await page.keyboard.press('Tab');
   await expect(anchors.first()).toBeFocused();
   await page.keyboard.press('Escape');
   await expect(nav).toBeHidden();
   await expect(summary).toBeFocused();
  }
 });
}
test('from homepage to ИИШНИЦА and documents without JavaScript at a Pages subpath',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:820}});
 const page=await context.newPage();
 try{
  await page.route('**/enjigirling/**',async route=>{
   const url=new URL(route.request().url());url.pathname=url.pathname.replace(/^\/enjigirling\//,'/');
   const response=await route.fetch({url:url.href});await route.fulfill({response});
  });
  await page.goto('http://127.0.0.1:8765/enjigirling/');
  for(const [name,href] of [['ИИШНИЦА','iishnitsa.html'],['Документы','document-builder.html'],['Профессии','index.html']]){
   const shell=page.locator('.unified-menu');
   await expect(shell.locator('nav')).toBeHidden();
   await shell.locator('summary').click();
   await shell.getByRole('link',{name,exact:true}).click();
   await page.waitForLoadState('load');
   expect(new URL(page.url()).pathname).toBe('/enjigirling/'+href);
  }
 }finally{
  // Wait for still-running route.fetch calls before closing their context.
  await page.unrouteAll({behavior:'wait'});
  await context.close();
 }
});
