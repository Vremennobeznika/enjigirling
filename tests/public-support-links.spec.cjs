const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
const routes=[...fs.readdirSync(path.join(__dirname,'..')).filter(p=>p.endsWith('.html')).sort(),'articles/utopia-math-analysis.html'];
for(const route of routes)test('support footer '+route,async({page})=>{
 await page.setViewportSize({width:320,height:820});
 await page.goto('/'+route,{waitUntil:'domcontentloaded'});
 await expect(page.locator('a[href*="tribute.tg"],a[href="https://t.me/enjigirling"],a[href="https://t.me/enjigirling/"]')).toHaveCount(0);
 for(const [label,url] of [['CloudTips','https://pay.cloudtips.ru/p/72472d16']]){
  const button=page.getByRole('link',{name:'Поддержать ('+label+')',exact:true});
  await expect(button).toHaveCount(1);
  await expect(button).toBeVisible();
  await expect(button).toHaveAttribute('href',url);
  await expect(button).toHaveAttribute('rel','noopener noreferrer');
  const box=await button.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(-1);
  expect(box.x+box.width).toBeLessThanOrEqual(321);
 }
});

test('homepage omits the former editorial footer links and channel metadata',async({page})=>{
 await page.goto('/index.html');
 const footer=page.locator('footer');
 for(const name of ['Канал редакции в Telegram','Исходный код и история изменений','Предпубликационный аудит источников'])await expect(footer.getByRole('link',{name,exact:true})).toHaveCount(0);
 const meta=await page.locator('script[type="application/ld+json"]').allTextContents();
 expect(meta.join('')).not.toContain('https://t.me/enjigirling');
});
