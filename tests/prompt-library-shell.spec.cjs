const {test,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
for(const width of [320,390,768,860,861,1440])for(const theme of ['dark','light']){
 test('Prompt library shared shell preserves all 26 cards at '+width+'px / '+theme,async({page})=>{
  await page.setViewportSize({width,height:860});
  await page.addInitScript(t=>{if(!localStorage.getItem('theme'))localStorage.setItem('theme',t)},theme);
  await page.route(url=>!['127.0.0.1','localhost'].includes(url.hostname),r=>r.abort());
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/iishnitsa.html');
  await page.locator('a[href="prompts.html"]').first().click();
  await expect(page).toHaveURL(/prompts\.html$/);
  await expect(page.locator('html')).toHaveClass(new RegExp('theme-'+theme));
  await expect(page.locator('.site-topbar .theme-toggle')).toBeVisible();
  await expect(page.locator('#context-nav')).toHaveCount(1);
  await expect(page.getByRole('link',{name:'Поддержать (CloudTips)',exact:true})).toHaveCount(1);
  await expect(page.locator('.prompt-card')).toHaveCount(26);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  const card=page.locator('#start');await card.locator('summary').click();
  const original=await card.locator('pre').textContent();
  const download=page.waitForEvent('download');await card.getByRole('button',{name:'Скачать TXT'}).click();
  const file=await download;expect(file.suggestedFilename()).toBe('start.txt');
  expect(await fs.readFile(await file.path(),'utf8')).toBe(original+'\n');
  expect(errors).toEqual([]);
  const toggle=page.locator('.site-topbar .theme-toggle');
  await toggle.click();
  const other=theme==='light'?'dark':'light';
  await expect(page.locator('html')).toHaveClass(new RegExp('theme-'+other));
  await page.reload();await expect(page.locator('html')).toHaveClass(new RegExp('theme-'+other));
 });
}
