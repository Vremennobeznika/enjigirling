const {test,expect}=require('@playwright/test');
test('home page loads atlas catalogs only after global search',async({page})=>{
  const catalogs=['materials-data.js','processes-data.js','dictionary-data.js'];
  const requests=[];
  page.on('request',request=>requests.push(new URL(request.url()).pathname.split('/').pop()));
  await page.goto('/index.html');
  await expect(page.locator('#professionCount')).not.toBeEmpty();
  expect(catalogs.filter(x=>requests.includes(x))).toEqual([]);
  const input=page.locator('#globalSearch');
  await input.fill('сталь');
  await expect(page.locator('#globalSearchResults a[href^="materials.html"]')).not.toHaveCount(0);
  for(const file of catalogs)expect(requests.filter(x=>x===file),file+' loads once').toHaveLength(1);
  await input.fill('сварка');
  await expect(page.locator('#globalSearchResults a')).not.toHaveCount(0);
  await input.fill('xyzzq-nothing-here');
  await expect(page.locator('#globalSearchStatus')).toContainText('Ничего не найдено');
});
test('global search retries a failed dataset request',async({page})=>{
  let failOnce=true;
  await page.route('**/materials-data.js',async route=>{
    if(failOnce){failOnce=false;await route.abort();return;}
    await route.continue();
  });
  await page.goto('/index.html');
  await page.locator('#globalSearch').fill('сталь');
  await expect(page.locator('#globalSearchStatus')).toContainText('Не удалось загрузить');
  await page.locator('#globalSearch').fill('стали');
  await expect(page.locator('#globalSearchResults a[href^="materials.html"]')).not.toHaveCount(0);
});

test('returning from a search result restores its query and results',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.goto('/index.html');
  await page.evaluate(()=>history.replaceState({otherFeature:true},''));
  const input=page.locator('#globalSearch');
  const result=page.locator('#globalSearchResults a[href="materials.html#09g2s"]');
  await input.fill('09Г2С');
  await result.click();
  await expect(page).toHaveURL(/materials\.html#09g2s$/);
  await page.goBack({waitUntil:'commit'});
  await expect(input).toHaveValue("09Г2С");
  await expect(result).toBeVisible();
  expect(await page.evaluate(()=>history.state?.otherFeature)).toBe(true);
  // Use native reload: Playwright's Firefox reload can replace a history entry.
  async function reloadCurrentEntry(){
    await page.evaluate(()=>{
      window.__enjiTestDocument=true;
      setTimeout(()=>location.reload(),0);
    });
    await expect.poll(async()=>{
      try{return await page.evaluate(()=>window.__enjiTestDocument===undefined);}
      catch(error){
        if(!/context was destroyed/i.test(String(error)))throw error;
        return false;
      }
    }).toBe(true);
  }
  await reloadCurrentEntry();
  await expect(input).toHaveValue('09Г2С');
  await expect(result).toBeVisible();
  await input.press('Escape');
  await reloadCurrentEntry();
  await expect(input).toHaveValue('');
  await expect(result).toBeHidden();
  await page.goto('/index.html');
  await expect(input).toHaveValue('');
});

test('Back dismisses a profession opened from global search; Forward reopens it',async({page})=>{
  await page.goto('/index.html');
  const input=page.locator('#globalSearch');
  const query='Проектировщик АСУ ТП';
  const link=page.locator('#globalSearchResults a[href="index.html#profession=asu-tp-designer"]');
  const modal=page.locator('#modalOverlay');
  await input.fill(query);
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#profession=asu-tp-designer$/);
  await expect(modal).toHaveAttribute('aria-hidden','false');
  await expect(page.locator('#modalTitle')).toHaveText(query);
  await page.goBack({waitUntil:'commit'});
  await expect(page).toHaveURL(/\/index\.html$/);
  await expect(modal).toHaveAttribute('aria-hidden','true');
  await expect(input).toHaveValue(query);
  await expect(link).toBeVisible();
  await expect(input).toBeEnabled();
  await page.goForward({waitUntil:'commit'});
  await expect(modal).toHaveAttribute('aria-hidden','false');
  await expect(page.locator('#modalTitle')).toHaveText(query);
});

for(const [query,target] of [['Дуговая сварка','processes.html#'],['Допуск','dictionary.html?q=']]){
  test('Back restores '+target+' search results',async({page})=>{
    await page.goto('/index.html');
    const input=page.locator('#globalSearch');
    const results=page.locator('#globalSearchResults');
    await input.fill(query);
    const link=results.locator('a[href^="'+target+'"]').filter({has:page.locator('strong',{hasText:new RegExp('^'+query+'$','i')})}).first();
    const href=await link.getAttribute('href');
    await link.click();
    expect(page.url()).toContain('/'+href);
    await page.goBack({waitUntil:'commit'});
    await expect(input).toHaveValue(query);
    await expect(link).toBeVisible();
    await input.fill('qa-empty-result-198971');
    await expect(page.locator('#globalSearchStatus')).toContainText('Ничего не найдено');
    await expect(results.locator('a')).toHaveCount(0);
  });
}
