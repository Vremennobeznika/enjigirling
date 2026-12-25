const {test,expect}=require('@playwright/test');
const reading=['academy-preview.html','academy.html','academy-knowledge-map.html','engineering-lessons.html','estimate-reference.html','lineage2.html','articles/utopia-math-analysis.html'];
for(const width of [320,390,1366])for(const theme of ['dark','light']){
 test(`home compact ${width} ${theme}`,async({page},info)=>{
  await page.setViewportSize({width,height:768});
  await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
  await page.goto('/index.html');
  await expect(page.locator('html')).toHaveClass(new RegExp('theme-'+theme));
  await expect(page.locator('.home-utility').getByRole('link',{name:'Календарь праздников'})).toBeVisible();
  await expect(page.locator('#globalSearch')).toBeVisible();
  const docs=page.locator('.home-utility').getByRole('link',{name:'Конструктор документов',exact:true});
  await expect(docs).toBeVisible();
  await expect(docs).toBeInViewport();
  await expect(docs).toHaveAttribute('href','document-builder.html');
  await expect(docs).toHaveCSS('border-radius','5px');

  await expect(page.locator('#context-nav')).toBeHidden();
  const cards=page.locator('.learning-path-card');
  expect(await cards.locator('h3').allTextContents()).toEqual(['Учиться и выбирать профессию','Найти процесс или материал','Посчитать','ИИ']);
  expect(await cards.last().evaluate(x=>x.getBoundingClientRect().bottom)).toBeLessThan(768);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  const menu=page.locator('.home-menu');
  await expect(menu.locator('nav.eng-tabs')).toBeHidden();
  if(info.project.name==='chromium'&&theme==='dark'&&[390,1366].includes(width))await page.screenshot({path:`../home-compact-${width}.png`});
  await menu.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(menu.locator('a.eng-tab')).toHaveCount(15);
  await expect(menu.getByRole('link',{name:'Документы',exact:true})).toBeVisible();
  await expect(menu.locator('a.eng-tab').first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(menu.locator('nav.eng-tabs')).toBeHidden();
  await expect(page.locator('footer').getByRole('link',{name:'Поддержать (Tribute)'})).toHaveCount(0);
 });
}
for(const route of reading)test(`shared reading shell: ${route}`,async({page},info)=>{
 await page.setViewportSize({width:390,height:820});
 await page.addInitScript(()=>{if(!sessionStorage.getItem('theme-fixture')){localStorage.setItem('theme','dark');sessionStorage.setItem('theme-fixture','1');}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/'+route);
 const title=page.locator('main#main-content h1').first();
 await expect(title).toBeVisible();
 await expect(page.locator('html')).toHaveClass(/theme-dark/);
 const palette=()=>page.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor);
 expect(await palette()).toBe('rgb(16, 16, 16)');
 expect(await title.evaluate(e=>getComputedStyle(e).fontFamily)).toMatch(/^Arial/i);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
 await expect(page.locator('.site-topbar .theme-toggle')).toHaveCount(1);
 await page.locator('.site-topbar .theme-toggle').click();
 await expect(page.locator('html')).toHaveClass(/theme-light/);
 await expect.poll(palette).toBe('rgb(255, 255, 255)');
 await page.reload();
 await expect(page.locator('html')).toHaveClass(/theme-light/);
 await expect(page.locator('footer').getByRole('link',{name:'Поддержать (CloudTips)'})).toHaveCount(1);
 expect(errors).toEqual([]);
 if(info.project.name==='chromium'&&route==='estimate-reference.html')await page.screenshot({path:'../standalone-style-reference.png'});
});
test('existing Lineage help and estimate reference filters still work',async({page})=>{
 await page.goto('/lineage2.html');
 await page.locator('#q').fill('перегруз');
 await expect(page.getByText('Перегруз',{exact:true})).toBeVisible();
 await page.goto('/estimate-reference.html');
 await page.locator('#search').fill('кабель');
 await expect(page.getByRole('cell',{name:'Кабель',exact:true})).toBeVisible();
 await expect(page.getByRole('cell',{name:'Камеры наружные',exact:true})).toBeHidden();
});

for(const theme of ['dark','light'])test(`homepage opens the document builder directly in ${theme}`,async({page})=>{
 await page.setViewportSize({width:390,height:820});
 await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
 await page.route(u=>!['127.0.0.1','localhost'].includes(u.hostname),r=>r.abort());
 await page.goto('/index.html');
 const entry=page.getByRole('link',{name:'Конструктор документов',exact:true});
 await expect(entry).toBeVisible();
 await expect(page.locator('.home-menu')).not.toHaveAttribute('open');
 await entry.focus();await page.keyboard.press('Enter');
 await expect(page).toHaveURL(/document-builder\.html$/);
 await expect(page.locator('h1')).toContainText('Конструктор документов');
 await expect(page.locator('html')).toHaveClass(new RegExp('theme-'+theme));
});

for(const width of [320,390,1366])for(const theme of ['dark','light']){
 test(`shared heading rails and theme controls ${width} ${theme}`,async({page})=>{
  test.setTimeout(50000);
  await page.route(url=>!['127.0.0.1','localhost'].includes(url.hostname),r=>r.abort());
  await page.setViewportSize({width,height:820});
  await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
  const title=page.getByRole('heading',{level:1}),top=page.locator('.site-topbar');
  await page.goto('/resources.html');
  const baseline=await title.evaluate(el=>({font:getComputedStyle(el).fontFamily,size:getComputedStyle(el).fontSize}));
  for(const name of ['ai.html','iishnitsa.html','robotics.html','source-access.html','document-builder.html']){
   await page.goto('/'+name);
   await expect(title).toBeVisible();
   expect(await title.evaluate(el=>({font:getComputedStyle(el).fontFamily,size:getComputedStyle(el).fontSize})),name).toEqual(baseline);
   const coords=await Promise.all([title.boundingBox(),top.boundingBox()]);
   expect(Math.abs(coords[0].x-coords[1].x),name).toBeLessThanOrEqual(1);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth),name).toBeLessThanOrEqual(1);
   const toggle=top.locator('.theme-toggle');
   await expect(toggle).toHaveAccessibleName(theme==='dark'?'Включить светлую тему':'Включить тёмную тему');
   await expect(toggle).toHaveText(theme==='dark'?'☀':'☾');
  }
  await page.goto('/source-access.html');
  const skip=page.getByRole('link',{name:'Перейти к содержимому'});
  const pos=await skip.boundingBox();
  expect(pos.y+pos.height).toBeLessThan(0);
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  expect((await skip.boundingBox()).y).toBeGreaterThanOrEqual(0);
  if(width<600){
   const row=page.locator('.source-access-table tbody tr').first();
   await expect(row).toHaveCSS('border-radius','5px');
  }
  if(width>600){
   const link=page.getByRole('link',{name:'← К ресурсам',exact:true});
   const before=await link.boundingBox();
   await link.hover();
   await expect(link).toHaveCSS('background-color',theme==='dark'?'rgb(255, 255, 255)':'rgb(0, 0, 0)');
   expect(await link.boundingBox()).toEqual(before);
  }
 });
}
