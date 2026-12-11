const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
const blockThirdParty=async page=>page.route(url=>!['127.0.0.1','localhost'].includes(url.hostname),r=>r.abort());
const routes=[...fs.readdirSync(path.join(__dirname,'..')).filter(p=>p.endsWith('.html')).sort(),'articles/utopia-math-analysis.html'];
for(const width of [320,390,768,860,861,1440])for(const theme of ['dark','light']){
 test(`public layout at ${width}px / ${theme}`,async({page})=>{
  test.setTimeout(150_000);
  await page.setViewportSize({width,height:860});
  await page.addInitScript(value=>localStorage.setItem('theme',value),theme);
  // Editorial layout does not depend on third-party fonts or metrics.
  await blockThirdParty(page);
  const attempted=[];
  page.on('pageerror',e=>attempted.push(e.message));
  for(const name of routes){
   attempted.length=0;
   const response=await page.goto('/'+name,{waitUntil:'load'});
   const message=name+' / '+theme+' / '+width;
   expect.soft(response?.status(),message+' HTTP').toBe(200);
   if(name==='estimate-matrix.html'){
    await expect(page).toHaveURL(/document-builder\.html#estimateSection$/);
    await expect(page.locator('#estimateSection')).toHaveAttribute('open','');
   }
   expect.soft(await page.locator('h1:visible').count(),message+' visible heading').toBe(1);
   const layout=await page.evaluate(()=>{
    const header=document.querySelector('.site-topbar'),btn=header?.querySelector('.theme-toggle');
    const nav=document.querySelector('#context-nav'),brand=header?.querySelector('.site-brand');
    const rect=n=>n.getBoundingClientRect();const style=n=>getComputedStyle(n);
    const gridSelectors='.eng-grid,.atlas-grid,.calendar-grid,.learning-path-grid,.coding-file-grid,.ai-hub-grid';
    const grids=[...document.querySelectorAll(gridSelectors)].filter(g=>rect(g).width&&style(g).display==='grid');
    const offGrid=[];
    for(const g of grids){
     const rows=new Map();
     for(const child of [...g.children].filter(c=>rect(c).width&&rect(c).height)){
      const r=rect(child),key=Math.round(r.y);
      if(r.x<rect(g).x-1||r.right>rect(g).right+1)offGrid.push(['outside',g.className,child.className]);
      const row=rows.get(key)||[];
      row.push([r.width,r.height]);rows.set(key,row);
     }
     for(const [key,row] of rows){
      if(row.some(r=>Math.abs(r[0]-row[0][0])>1||Math.abs(r[1]-row[0][1])>1))offGrid.push(['uneven',g.className,key]);
     }
    }
    const hasContext=nav&&style(nav).display!=='none';
    return {extra:document.documentElement.scrollWidth-innerWidth,theme:document.documentElement.className,
     masthead:!!(btn&&brand&&rect(btn).width>=43&&rect(btn).height>=43&&rect(brand).right<=rect(btn).left),
     headerOrder:!hasContext||rect(header).bottom<=rect(nav).top+1,
     offGrid,scroll:style(document.documentElement).scrollBehavior};
   });
   expect.soft(layout.extra,message+' page width').toBeLessThanOrEqual(1);
   expect.soft(layout.theme,message+' theme persists across navigation').toContain('theme-'+theme);
   expect.soft(layout.masthead,message+' masthead and toggle fit').toBe(true);
   expect.soft(layout.headerOrder,message+' brand before breadcrumbs').toBe(true);
   expect.soft(layout.offGrid,message+' card alignment and sizing').toEqual([]);
   expect.soft(layout.scroll,message+' no smooth-scroll delay on transitions').toBe('auto');
   expect.soft(attempted,message+' JS errors').toEqual([]);
  }
 });
}
const expectInverse=async(element,theme)=>{
 const light=theme==='light';
 const bg=light?'rgb(0, 0, 0)':'rgb(255, 255, 255)',fg=light?'rgb(255, 255, 255)':'rgb(0, 0, 0)';
 await expect(element).toHaveCSS('background-color',bg);
 await expect(element).toHaveCSS('color',fg);
 return {bg,fg};
};
for(const theme of ['dark','light']){
 test(`original inversion and stationary tiles in ${theme}`,async({page})=>{
  await blockThirdParty(page);
  await page.setViewportSize({width:1440,height:950});
  await page.addInitScript(value=>localStorage.setItem('theme',value),theme);
  for(const [route,selector,child] of [
   ['index.html','.learning-path-card','h3'],
   ['index.html','#professionsGrid .eng-card','.eng-title'],
   ['processes.html','.atlas-card','h3'],
   ['materials.html','.atlas-card','h3'],
   ['resources.html','.resource-card','.eng-title'],
   ['dictionary.html','#dictionaryGrid .eng-card','h2'],
   ['calendar.html','.holiday-card','h2'],
   ['ai.html','.ai-hub-card','h2'],
  ]){
   await page.goto('/'+route,{waitUntil:'domcontentloaded'});
   const tile=page.locator(selector).first();await tile.scrollIntoViewIfNeeded();
   await tile.hover({position:{x:14,y:14}});
   const geometry=await tile.boundingBox();
   await page.mouse.move(0,0);
   expect(await tile.boundingBox()).toEqual(geometry);
   await tile.hover({position:{x:14,y:14}});
   const {fg}=await expectInverse(tile,theme);
   await expect(tile.locator(child).first()).toHaveCSS('color',fg);
   expect(await tile.boundingBox()).toEqual(geometry);
   await expect(tile).toHaveCSS('transform','none');
  }
  await page.goto('/index.html');
  await page.keyboard.press('Tab');
  const menu=page.locator('.home-menu>summary');await menu.focus();
  await expectInverse(menu,theme);
  await page.keyboard.press('Enter');
  const next=page.locator('#site-main-navigation a[href="calendar.html"]');
  await next.hover();await expectInverse(next,theme);await next.click();
  await expect(page).toHaveURL(/calendar\.html$/);
  await expect(page.locator('html')).toHaveClass(new RegExp('theme-'+theme));
  await page.goBack();
  await expect(page).toHaveURL(/index\.html$/);
  const shortcuts=page.locator('.home-utility');
  await expect(shortcuts.getByRole('link',{name:'Календарь праздников',exact:true})).toBeVisible();
  await expect(shortcuts.getByRole('link',{name:'Конструктор документов',exact:true})).toBeVisible();
 });
}
test('hover opens a breadcrumb; clicking it pins it; Escape returns focus',async({page})=>{
 await blockThirdParty(page);
 await page.setViewportSize({width:1024,height:850});
 await page.goto('/index.html');
 await page.goto('/materials.html');
 const crumb=page.locator('#context-nav .crumb-history');
 const summary=crumb.locator('summary');
 await summary.hover();await expect(crumb).toHaveAttribute('open','');
 const panel=crumb.locator('.crumb-menu'),bounds=await panel.boundingBox();
 expect(bounds.x).toBeGreaterThanOrEqual(0);
 expect(bounds.x+bounds.width).toBeLessThanOrEqual(1024);
 await summary.click();
 await page.locator('.site-topbar .site-brand').hover();
 await expect(crumb).toHaveAttribute('open','');
 await panel.getByRole('link',{name:'Профессии',exact:true}).focus();
 await page.keyboard.press('Escape');
 await expect(crumb).not.toHaveAttribute('open','');
 await expect(summary).toBeFocused();
});
test('touch tap opens the path, selects a section and leaves the theme intact',async({browser,baseURL})=>{
 const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:850},baseURL});
 const page=await context.newPage();
 await blockThirdParty(page);
 await page.addInitScript(()=>localStorage.setItem('theme','light'));
 await page.goto('/materials.html');
 const nav=page.locator('#context-nav');
 await nav.locator('.crumb-compact>summary').tap();
 await nav.locator('.crumbs>details>summary').nth(1).tap();
 const section=nav.locator('.crumbs details[open] .crumb-menu a').first();
 const target=await section.getAttribute('href');
 expect(target).toMatch(/\.html\?navctx=/);
 await section.tap();
 await expect(page).toHaveURL(new URL(target, new URL('/materials.html',baseURL)).href);
 await expect(page.locator('html')).toHaveClass(/theme-light/);
 await context.close();
});
