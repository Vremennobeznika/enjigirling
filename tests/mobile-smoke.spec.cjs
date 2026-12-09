const {test,expect}=require('@playwright/test');
const pages=['index.html','calendar.html','resources.html','dictionary.html','map.html','calculator.html','compare.html','processes.html','materials.html'];
for(const width of [320,375,768]){
for(const path of pages){
  test('responsive navigation and no horizontal overflow at '+width+'px: '+path,async({page})=>{
    await page.setViewportSize({width,height:812});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('/'+path);
    await expect(page.locator('nav.eng-tabs a')).toHaveCount(path==='index.html'?16:14);
    if(path==='index.html'){
      const menu=page.locator('.home-menu');
      await menu.locator('summary').click();
      await expect(menu.locator('nav')).toBeVisible();
      await menu.locator('summary').click();
      await expect(menu.locator('nav')).toBeHidden();
    }else{
      const nav=page.locator('.site-nav-toggle');
      await expect(nav).toBeVisible();
      await nav.click();
      await expect(nav).toHaveAttribute('aria-expanded','true');
      await page.keyboard.press('Escape');
      await expect(nav).toHaveAttribute('aria-expanded','false');
    }
    const overflow=await page.evaluate(()=>({
      viewport:document.documentElement.clientWidth,
      page:document.documentElement.scrollWidth,
      body:document.body.scrollWidth
    }));
    expect(overflow.page,path+': page overflows '+JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.viewport+2);
    expect(overflow.body,path+': body overflows '+JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.viewport+2);
    expect(errors).toEqual([]);
  });
}
}

for(const path of pages){
 test('no-JavaScript navigation remains accessible on 320px: '+path,async({browser})=>{
  const context=await browser.newContext({viewport:{width:320,height:812},javaScriptEnabled:false});
  const page=await context.newPage();
  try{
   await page.goto('/'+path);
   await expect(page.locator('.site-nav-wrap > nav.eng-tabs a')).toHaveCount(path==='index.html'?15:14);
   await expect(page.locator('nav.eng-tabs a[href$="document-builder.html"]')).toHaveCount(1);
   if(path==='index.html')await page.locator('.home-menu summary').click();
   await expect(page.locator('.site-nav-wrap > nav.eng-tabs a').first()).toBeVisible();
   await expect(page.locator('.site-nav-toggle')).toBeHidden();
  }finally{await context.close();}
 });
}

for(const width of [320,390]){
 test('slow navigation keeps heading and primary menu stable at '+width+'px',async({page})=>{
  await page.setViewportSize({width,height:812});
  await page.route(url=>!['127.0.0.1','localhost'].includes(url.hostname),route=>route.abort());
  let resume;
  const gate=new Promise(done=>{resume=done;});
  await page.route(/\/navigation\.js(?:\?|$)/,async route=>{
    await gate;
    await route.continue();
  });
  const menu=page.locator('#site-main-navigation');
  const heading=page.locator('h1');
  const topbar=page.locator('.site-topbar');
  let topbarY,headingY;
  try{
    await page.goto('/compare.html',{waitUntil:'commit'});
    await expect(heading).toBeVisible();
    await expect(menu).toBeHidden();
    topbarY=(await topbar.boundingBox()).y;
    headingY=(await heading.boundingBox()).y;
  }finally{resume();}
  const toggle=page.locator('.site-nav-toggle');
  await expect(menu).toHaveAttribute('data-enhanced','true');
  await expect(page.locator('#context-nav')).toBeVisible();
  expect((await topbar.boundingBox()).y).toBe(topbarY);
  expect((await heading.boundingBox()).y).toBe(headingY);
  const crumbs=page.locator('#context-nav .crumb-compact');
  const crumbToggle=crumbs.locator(':scope > summary');
  await crumbToggle.focus();
  await page.keyboard.press('Enter');
  await expect(crumbs).toHaveAttribute('open','');
  await expect(crumbs.getByText('Карта связей',{exact:true})).toBeVisible();
  expect((await heading.boundingBox()).y).toBe(headingY);
  await page.keyboard.press('Escape');
  await expect(crumbs).not.toHaveAttribute('open','');
  await expect(crumbToggle).toBeFocused();
  await expect(menu).toBeHidden();
  await toggle.click();
  await expect(menu).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
 });
}

test('static menu links recover if loading navigation.js fails',async({page})=>{
  await page.setViewportSize({width:320,height:812});
  await page.route(/\/navigation\.js(?:\?|$)/,route=>route.abort());
  await page.goto('/index.html');
  await page.locator('.home-menu summary').click();
  await expect(page.locator('#site-main-navigation a[href="calculator.html"]')).toBeVisible({timeout:5000});
});

test('route without contextual navigation does not retain reserved space',async({page})=>{
  await page.setViewportSize({width:320,height:812});
  await page.route('**/unclassified.html',async route=>{
    const response=await route.fetch({url:new URL('/compare.html',route.request().url()).href});
    await route.fulfill({response});
  });
  await page.goto('/unclassified.html');
  await expect(page.locator('#site-main-navigation')).toHaveAttribute('data-enhanced','true');
  await expect(page.locator('html')).toHaveAttribute('data-context-nav-missing','');
  await expect(page.locator('#context-nav')).toHaveCount(0);
  expect(await page.locator('.site-nav-wrap').evaluate(e=>e.getBoundingClientRect().height)).toBe(60);
});
