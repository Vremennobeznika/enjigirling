const {test,expect}=require('@playwright/test');
for(const [width,theme] of [[320,'light'],[390,'dark'],[861,'light'],[1440,'dark']]){
 test(`Read compact records and navigate at ${width}px / ${theme}`,async({page})=>{
  await page.setViewportSize({width,height:820});
  await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
  await page.route(url=>!['127.0.0.1','localhost'].includes(url.hostname),r=>r.abort());
  const fetched=[];page.on('request',r=>fetched.push(r.url()));
  await page.goto('/processes.html#welding');
  const record=page.locator('#welding'), expanded=record.locator('.atlas-card-detail');
  await expect(record.getByRole('heading',{name:'Дуговая сварка'})).toBeVisible();
  expect(await record.evaluate(n=>n.getBoundingClientRect().height)).toBeLessThan(800);
  await expect(expanded).not.toHaveAttribute('open','');
  await expanded.locator(':scope > summary').focus();
  await page.keyboard.press('Enter');
  await expect(record.getByRole('heading',{name:'Контроль и ограничения'})).toBeVisible();
  await record.locator('.process-references>summary').click();
  await expect(record.locator('.process-references a').first()).toBeVisible();
  await expect(record.locator('a[href="materials.html#09g2s"]')).toBeVisible();
  await record.locator('a[href="materials.html#09g2s"]').click();
  await expect(page).toHaveURL(/materials\.html#09g2s$/);
  await expect(page.locator('[id="09g2s"] .atlas-card-detail > summary')).toBeVisible();
  const note=page.locator('[id="09g2s"] .atlas-card-detail');
  await note.locator(':scope > summary').click();
  await expect(note.getByRole('heading',{name:'Что уточнять перед применением'})).toBeVisible();
  expect(fetched.filter(x=>x.includes('navigation-index.json'))).toHaveLength(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
 });
}

test('ИИШНИЦА: генерация и скачивание с узкого экрана',async({page})=>{
 await page.setViewportSize({width:320,height:820});
 await page.route(url=>!['127.0.0.1','localhost'].includes(url.hostname),r=>r.abort());
 await page.goto('/iishnitsa.html');
 const prompt=page.locator('#promptBuilder');
 const input=prompt.locator('[name=task]');
 await input.fill('Проверить длинное название');
 const submit=prompt.getByRole('button',{name:'Сформировать промпт'});
 const reset=prompt.getByRole('button',{name:'Очистить поля'});
 for(const button of [submit,reset]){
  const b=await button.boundingBox();
  expect(b.height).toBeGreaterThanOrEqual(44);
  expect(b.x+b.width).toBeLessThanOrEqual(320);
 }
 await submit.click();
 await expect(page.locator('#promptResult')).toHaveValue(/Проверить длинное название/);
 const [md]=await Promise.all([page.waitForEvent('download'),page.locator('#promptDownload').click()]);
 expect(md.suggestedFilename()).toMatch(/\.md$/);
 const qa=page.locator('#qaBuilder');
 await qa.locator('#qaTask').fill('Проверка макета');
 await qa.getByRole('button',{name:'Сформировать матрицу'}).click();
 expect(await page.locator('#qaRows tr').count()).toBeGreaterThan(0);
 const [csv]=await Promise.all([page.waitForEvent('download'),page.locator('#qaCsv').click()]);
 expect(csv.suggestedFilename()).toMatch(/\.csv$/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
