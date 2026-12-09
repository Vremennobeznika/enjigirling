const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
const routes=[...fs.readdirSync(path.join(__dirname,'..')).filter(p=>p.endsWith('.html')).sort(),'articles/utopia-math-analysis.html'];
for(const route of routes)test('support footer '+route,async({page})=>{
 await page.setViewportSize({width:320,height:820});
 await page.goto('/'+route,{waitUntil:'domcontentloaded'});
 for(const [label,url] of [['Tribute','https://web.tribute.tg/d/Mue'],['CloudTips','https://pay.cloudtips.ru/p/72472d16']]){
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
