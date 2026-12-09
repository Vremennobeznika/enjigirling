const {test,expect}=require('@playwright/test');
for(const width of [320,390,1280])for(const theme of ['dark','light']){
 test(`home ${width} ${theme} keeps the original design and holiday calendar`,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
  await page.goto('/index.html');
  await expect(page.locator('html')).toHaveClass(new RegExp('theme-'+theme));
  await expect(page.locator('.page-header h1')).toHaveText('Инженерия: профессии, материалы и технологии.');
  const calendar=page.locator('.home-utility').getByRole('link',{name:'Календарь праздников',exact:true});
  await expect(calendar).toBeVisible();
  expect((await calendar.boundingBox()).y).toBeLessThan(700);
  expect(await page.locator('.learning-path-card h3').allTextContents()).toEqual(['Учиться и выбирать профессию','Найти процесс или материал','Посчитать','ИИ']);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  if(width===390&&theme==='dark'&&test.info().project.name==='chromium')await page.screenshot({path:'../home-original-calendar.png'});
  await calendar.click();
  await expect(page).toHaveURL(/calendar\.html$/);
 });
}
