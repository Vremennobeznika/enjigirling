const {test,expect}=require('@playwright/test');
const titles=['Учиться и выбирать профессию','Найти процесс или материал','Посчитать','ИИ'];
for(const width of [320,390,1280])for(const theme of ['dark','light']){
 test(`home ${width} ${theme}: search, four starts, and rest of navigation`,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
  await page.goto('/index.html');
  await expect(page.locator('html')).toHaveClass(new RegExp('theme-'+theme));
  await expect(page.locator('#globalSearch')).toBeVisible();
  expect(await page.locator('.learning-path-card h3').allTextContents()).toEqual(titles);
  expect(await page.locator('.learning-path-card').last().evaluate(x=>x.getBoundingClientRect().bottom)).toBeLessThan(800);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  const links=await page.locator('.learning-path-card a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
  expect(links).toEqual(['map.html','#profession-catalog','processes.html','materials.html','calculator.html','measurement-lab.html','ai.html','iishnitsa.html']);
  const menu=page.locator('.home-all-sections');
  await expect(menu.locator('nav')).toBeHidden();
  await menu.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(menu.locator('nav')).toBeVisible();
  await expect(menu.locator('nav a')).toHaveCount(15);
  await expect(menu.getByRole('link',{name:/Lineage II/})).toBeVisible();
  await menu.locator('summary').click();
  await expect(menu.locator('nav')).toBeHidden();
  await page.locator('#globalSearch').fill('сварка');
  await expect(page.locator('#globalSearchResults')).toBeVisible();
  if(width===390&&test.info().project.name==='chromium'){
    await page.reload();
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:`../home-front-${theme}.png`});
  }
 });
}
