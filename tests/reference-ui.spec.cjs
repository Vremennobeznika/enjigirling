const {test, expect} = require('@playwright/test');

test('reference toolbar, counts, filters and keyboard history', async ({page}) => {
  await page.setViewportSize({width:1348,height:900});
  await page.goto('/');
  const rows = await page.locator('.home-utility>a,.home-menu>summary')
    .evaluateAll(items => items.map(el => Math.round(el.getBoundingClientRect().top)));
  expect(rows).toHaveLength(3);
  expect(new Set(rows).size).toBe(1);
  const datasets = require('../knowledge/quality.json').byDataset;
  await expect(page.locator('#catalogStats a')).toHaveText([
    datasets.professions.records+' профессии', datasets.processes.records+' процессов',
    datasets.materials.records+' материала'
  ]);
  const filters = page.locator('#categories button');
  await expect(filters).toHaveCount(19);
  for (let i=1;i<19;i++) {
    await filters.nth(i).click();
    await expect(page.locator('.eng-card')).toHaveCount(Number(await filters.nth(i).getAttribute('data-total')));
  }
  await page.locator('#clearCatalog').click();
  await expect(page.locator('.eng-card')).toHaveCount(datasets.professions.records);
  const card = page.locator('.eng-card').first();
  await card.press('Enter');
  await expect(page.locator('#modalClose')).toBeFocused();
  await page.goBack();
  await expect(card).toBeFocused();
  await page.goForward();
  await expect(page.locator('#modalClose')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(card).toBeFocused();
});

test('prompt actions work with collapsed texts and search', async ({page}) => {
  await page.goto('/prompts.html');
  const search = page.locator('.prompt-library input[type=search]');
  await search.fill('Быстрый старт');
  await expect(page.locator('#start pre')).toBeHidden();
  await expect(page.locator('#start .prompt-download')).toBeVisible();
  await expect(page.locator('#start .prompt-copy')).toBeVisible();
  await search.fill('absent-unique-query-0001');
  await expect(page.locator('.prompt-card:visible')).toHaveCount(0);
  await search.fill('');
  await expect(page.locator('.prompt-card:visible')).toHaveCount(26);
});

test('public directories keep menu destinations, contacts and keyboard access',async({page})=>{
  test.setTimeout(90000);
  const fs = require('node:fs');
  const pages = fs.readdirSync('.').filter(file=>file.endsWith('.html') &&
    fs.readFileSync(file,'utf8').includes('href="reference-shared.css"'));
  expect(pages).toHaveLength(22); // Exactly one retired reading page was removed.
  await page.route('https://**/*',route=>route.abort());
  await page.setViewportSize({width:320,height:800});
  for(const name of pages){
    await page.goto('/'+name);
    const footer = page.locator('footer .reference-directory');
    await footer.locator('summary').press('Enter');
    const hrefs = links=>links.evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
    await expect(footer.locator('details a').first()).toBeVisible();
    expect(await hrefs(footer.locator('details a')),name).toEqual(await hrefs(page.locator('#site-main-navigation a')));
    await expect(footer.locator('a[href="knowledge-manifest.json"]')).toContainText(require('../knowledge-manifest.json').version);
    await expect(footer.locator('a[href="source-access.html"]')).toBeVisible();
    await expect(page.locator('footer a[href^="mailto:"],footer a[href="https://t.me/evosif"]').first()).toBeVisible();
    await expect(footer.locator('summary')).toHaveCSS('border-radius','5px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name).toBe(true);
  }
});

test('safety summaries remain visible before opening explanations, even offline without JS',async({browser,baseURL})=>{
  const page=await browser.newPage({javaScriptEnabled:false,baseURL});
  try{
    await page.route('https://**/*',r=>r.abort());
    for(const [file,notice,details] of [
      ['index','.standards-note h2','.standards-note details'],
      ['processes','#processGrid + .data-quality-note','.field-guide details'],
      ['materials','#materialGrid + .data-quality-note','.field-guide details']
    ]){
      await page.goto('/'+file+'.html');
      await expect(page.locator(notice)).toBeVisible();
      await page.locator(details+' summary').press('Enter');
      await expect(page.locator(details+' a').first()).toBeVisible();
    }
  } finally {await page.close();}
});

test('each atlas calculator exposes labeled inputs, result and formula at phone width',async({page})=>{
  test.setTimeout(120000);
  const {definitions}=require('../atlas-tools.js');
  await page.setViewportSize({width:320,height:850});
  await page.goto('/calculator.html#labAtlasTools');
  await page.waitForFunction(n=>document.querySelector('#atlasToolSelect')?.length===n,definitions.length);
  const failures=await page.evaluate(models=>{
    const select=document.querySelector('#atlasToolSelect');
    const result=document.querySelector('#atlasToolResult');
    const fields=document.querySelector('#atlasToolFields');
    const failures=[];
    for(const [id,count,formula] of models){
      select.value=id;
      select.dispatchEvent(new Event('change',{bubbles:true}));
      const controls=[...fields.querySelectorAll('input,select,textarea')];
      if(controls.length!==count||controls.some(c=>!c.labels?.[0]?.textContent.trim()))
        failures.push([id,'labels']);
      if(result.dataset.valid!=='true'||!result.textContent.trim()||
         document.querySelector('#atlasToolFormula').textContent!==formula)
        failures.push([id,'output']);
      if(document.documentElement.scrollWidth>innerWidth+1)failures.push([id,'overflow']);
    }
    return failures;
  },definitions.map(d=>[d.id,d.fields.length,d.formula]));
  expect(failures).toEqual([]);
});

test('monochrome UI surfaces and accents in both themes', async ({page}) => {
  for (const mode of ['dark','light']) {
    for (const path of ['index.html','calculator.html','document-builder.html','prompts.html']) {
      await page.goto('/'+path);
      await page.evaluate(value=>localStorage.setItem('theme',value),mode);
      await page.reload();
      const colors=await page.evaluate(() => {
        const body=getComputedStyle(document.body);
        const names=['--paper','--sheet','--print','--sub','--edge','--mark','--reference-accent'];
        return Object.fromEntries(names.map(name=>[name,body.getPropertyValue(name).trim()]));
      });
      for(const [name,value] of Object.entries(colors)){
        const rgb=value.match(/^#([a-f0-9]{2})([a-f0-9]{2})([a-f0-9]{2})$/i);
        expect(rgb,name+' on '+path).not.toBeNull();
        expect(rgb[1],name).toBe(rgb[2]);
        expect(rgb[2],name).toBe(rgb[3]);
      }
      await expect(page.locator('body')).toHaveCSS('background-color',mode==='dark'?'rgb(16, 16, 16)':'rgb(255, 255, 255)');
    }
  }
});
