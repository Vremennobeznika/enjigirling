const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
const routes=fs.readdirSync(path.join(__dirname,'..')).filter(p=>p.endsWith('.html')).sort();
const openPanel=async element=>{
 const summary=element.locator('summary');
 await summary.click();
 await expect(element).toHaveAttribute('open','');
};
const mobilePath=async page=>{
 await page.setViewportSize({width:320,height:820});
};
test('all public root pages: contextual links resolve to existing routes in both themes',async({page})=>{
 test.setTimeout(140000);
 await mobilePath(page);
 for(const theme of ['dark','light']){
  await page.goto('/index.html',{waitUntil:'domcontentloaded'});
  await page.evaluate(t=>localStorage.setItem('theme',t),theme);
  for(const route of routes){
   const response=await page.goto('/'+route,{waitUntil:'domcontentloaded'});
   expect([200,304],route).toContain(response.status());
   if(route==='calculator-atlas.html')await expect(page).toHaveURL(/calculator\.html#calculatorCatalog$/);
   const nav=page.locator('#context-nav');
   await expect(nav,route).toHaveCount(1);
   const actual=new URL(page.url()).pathname.split('/').pop();
   const links=await nav.locator('a').evaluateAll(nodes=>nodes.map(x=>new URL(x.href).pathname.split('/').pop()));
   expect(links.length,actual).toBeGreaterThan(1);
   for(const dest of links)expect(routes,actual+' → '+dest).toContain(dest);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),actual).toBeLessThanOrEqual(1);
  }
 }
});
test('travels profession → process → material → process → control without heading reset',async({page})=>{
 await mobilePath(page);
 await page.goto('/index.html#profession=mechanical-engineer');
 const modal=page.locator('#modalContent');
 await expect(modal.locator('#modalTitle')).toContainText('Инженер-механик');
 await openPanel(modal.locator('.record-route'));
 await modal.locator('.record-route').getByRole('link',{name:'Дуговая сварка',exact:true}).click();
 await expect(page).toHaveURL(/processes\.html#welding$/);
 await expect(page.locator('#context-nav .crumb-compact > summary')).toContainText('Дуговая сварка');
 const weld=page.locator('#welding .record-route');
 await openPanel(weld);
 await weld.getByRole('link',{name:'09Г2С',exact:true}).click();
 await expect(page).toHaveURL(/materials\.html#09g2s$/);
 await expect(page.locator('#context-nav .crumb-compact > summary')).toContainText('09Г2С');
 const steel=page.locator('[id="09g2s"] .record-route');
 await openPanel(steel);
 await steel.getByRole('link',{name:'Дуговая сварка',exact:true}).click();
 await expect(page).toHaveURL(/processes\.html#welding$/);
 await openPanel(weld);
 await weld.getByRole('link',{name:'Неразрушающий контроль',exact:true}).click();
 await expect(page).toHaveURL(/dictionary\.html\?q=/);
 await expect(page.locator('#context-nav .crumb-compact > summary')).toContainText('Неразрушающий контроль');
 const term=page.locator('article[data-navigation-record="term:Неразрушающий контроль"] .record-route');
 await openPanel(term);
 await expect(term.getByRole('link',{name:'Дуговая сварка',exact:true})).toBeVisible();
 await page.locator('#searchInput').fill('');
 await expect(page.locator('#context-nav .crumb-compact > summary')).toHaveText('Путь: Словарь');
});
test('record links load only on demand; failed lookup keeps the page usable and can retry',async({page})=>{
 let calls=0;
 await page.route('**/knowledge/navigation-index.json',async route=>{
  calls++;
  if(calls===1)await route.abort();
  else await route.continue();
 });
 await page.goto('/processes.html#welding');
 const panel=page.locator('#welding .record-route');
 await expect(panel).toBeVisible();
 expect(calls).toBe(0);
 await openPanel(panel);
 await expect(panel.getByRole('link',{name:'Постоянная ссылка на карточку'})).toHaveAttribute('href','processes.html#welding');
 await panel.getByRole('button',{name:'Повторить'}).click();
 await expect(panel.getByRole('link',{name:'Неразрушающий контроль',exact:true})).toBeVisible();
 expect(calls).toBe(2);
});
test('unknown encoded anchor leaves the section-level path, not an external link',async({page})=>{
 await mobilePath(page);
 await page.goto('/processes.html#%E0%A4%A');
 const nav=page.locator('#context-nav .crumb-compact');
 await expect(nav.locator('summary').first()).toHaveText('Путь: Процессы');
 await nav.locator('summary').first().focus();
 await page.keyboard.press('Enter');
 await expect(nav).toHaveAttribute('open','');
 await page.keyboard.press('Escape');
 await expect(nav).not.toHaveAttribute('open','');
});

test('same deep links work under the GitHub Pages subdirectory',async({page})=>{
 await page.route('**/preview-site/**',async route=>{
  const u=new URL(route.request().url());
  u.pathname=u.pathname.replace(/^\/preview-site/,'');
  const response=await route.fetch({url:u.href});
  await route.fulfill({response});
 });
 await page.goto('/preview-site/processes.html#welding');
 const panel=page.locator('#welding .record-route');
 await openPanel(panel);
 await panel.getByRole('link',{name:'09Г2С',exact:true}).click();
 await expect(page).toHaveURL(/\/preview-site\/materials\.html#09g2s$/);
 await expect(page.locator('[id="09g2s"] .record-route')).toBeVisible();
 await page.waitForLoadState('load');
 await page.unrouteAll({behavior:'wait'});
});
