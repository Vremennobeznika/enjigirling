const {test,expect}=require('@playwright/test');
const origin='https://vremennobeznika.github.io/enjigirling/';
test('the 404 recovery works at phone width without nested relative URLs',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 await page.addInitScript(()=>localStorage.setItem('theme','light'));
 await page.goto('/404.html');
 await expect(page.getByRole('heading',{name:'Страница не найдена'})).toBeVisible();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex,follow');
 const nav=page.getByRole('navigation',{name:'Вернуться на сайт'});
 await expect(nav.getByRole('link',{name:'Главная и поиск'})).toHaveAttribute('href',origin+'index.html');
 await expect(nav.getByRole('link',{name:'Процессы'})).toHaveAttribute('href',origin+'processes.html');
 await expect(nav.getByRole('link',{name:'Документы и сметы'})).toHaveAttribute('href',origin+'document-builder.html');
 const toggle=page.getByRole('button',{name:'Включить тёмную тему'});
 await toggle.focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.keyboard.press('Tab');
 await expect(nav.getByRole('link',{name:'Главная и поиск'})).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
test('sitemap lists public document tools and does not index the estimate alias',async({request})=>{
 const response=await request.get('/sitemap.xml');
 expect(response.ok()).toBeTruthy();
 const xml=await response.text();
 for(const path of ['document-builder.html','estimate-reference.html','lineage2.html','ai-training.html'])
  expect(xml).toContain('<loc>'+origin+path+'</loc>');
 expect(xml).not.toContain('<loc>'+origin+'estimate-matrix.html</loc>');
});
