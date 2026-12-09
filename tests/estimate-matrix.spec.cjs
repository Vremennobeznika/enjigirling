const {test,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
async function quotes(page,prices){
 for(let i=0;i<prices.length;i++){
  await page.getByRole('button',{name:'+ Прайс',exact:true}).click();
  const q=page.locator('#positionEditor .quote').nth(i);
  await q.getByLabel('Цена',{exact:true}).fill(String(prices[i]));
  await q.getByLabel('URL',{exact:true}).fill('https://supplier'+i+'.example');
  await q.getByLabel('Позиция прайса, регион, состав',{exact:true}).fill('Синтетический тест');
  await q.getByLabel('Дата проверки',{exact:true}).fill('2020-01-01');
  await q.getByRole('checkbox').check();
 }
}
async function condition(page,label,pct,detail){
 await page.getByRole('button',{name:'+ '+label,exact:true}).click();
 const scope=page.locator('.condition-item').filter({has:page.getByRole('heading',{name:label,exact:true})});
 await scope.getByLabel(label+' — надбавка',{exact:true}).fill(String(pct));
 await scope.getByLabel(label+' — основание',{exact:true}).fill('Тест '+label);
 await expect(page.locator('#rate0')).toHaveText('—');
 await scope.locator('summary').click();
 await scope.getByLabel('Вид основания',{exact:true}).selectOption('calculation');
 await scope.getByLabel('Ссылка или реквизиты документа',{exact:true}).fill('Синтетическое КП');
 await scope.getByLabel('Пункт, значение, база начисления и применимость',{exact:true}).fill(detail);
 await scope.getByLabel('Дата проверки основания',{exact:true}).fill('2020-01-01');
 await scope.getByLabel('Значение и применимость сверены с документом',{exact:true}).check();
 await scope.getByLabel('Затраты не включены в базовую цену и другие надбавки',{exact:true}).check();
}
test('estimate matrix computes independent adjustments and exports clean native XLSX',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/calculator.html');
 await page.getByRole('link',{name:/Сметная матрица/}).click();
 await expect(page.locator('#summary')).toContainText('не рассчитано');
 await expect(page.locator('#legacyExtra')).toBeHidden();
 await expect(page.getByLabel('Исходная расценка',{exact:true})).toHaveValue('');
 page.on('dialog',d=>d.accept());
 await page.locator('#customerXlsx').click();
 await page.locator('#addObject').click();
 await page.getByLabel('Наименование работы',{exact:true}).fill('Монтаж СКУД');
 await page.getByLabel('Единица измерения',{exact:true}).fill('шт.');
 await page.getByLabel('Исходная расценка',{exact:true}).fill('700');
 await page.getByLabel('Объём Объект 1',{exact:true}).fill('2');
 await page.getByLabel('Объём Объект 2',{exact:true}).fill('3');
 await expect(page.locator('#norms0')).toContainText('ГОСТ Р 51241-2008');
 await quotes(page,[900,1000,1200]);
 await condition(page,'Зима',20,'20% — синтетический тест зимы');
 await expect(page.locator('#rate0')).toHaveText(/1\s200/);
 await condition(page,'Высота',10,'10% — синтетический тест высоты');
 await expect(page.locator('#rate0')).toHaveText(/1\s300/);
 await expect(page.locator('#summary')).toContainText(/6\s500/);
 const download=page.waitForEvent('download');await page.locator('#customerXlsx').click();
 const file=await download;expect(file.suggestedFilename()).toMatch(/\.xlsx$/);
 const buf=await fs.readFile(await file.path());expect(buf.readUInt32LE(0)).toBe(0x04034b50);
 const data=buf.toString('utf8');
 expect(data).toContain('<f>SUM(D3:E3)</f><v>5</v>');
 expect(data).toContain('<f>ROUND(F3*G3,2)</f><v>6500</v>');
 expect(data).toContain('<f>SUM(H4:H5)</f><v>6500</v>');
 expect(data).not.toContain('supplier0');expect(data).not.toContain('Синтетическое КП');
 expect(errors).toEqual([]);
});
test('estimate matrix scroll stays inside mobile viewport',async({page})=>{
 await page.setViewportSize({width:320,height:720});await page.goto('/estimate-matrix.html');
 await expect(page.locator('#matrix table')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(322);
 await page.locator('#theme').click();await expect(page.locator('html')).toHaveClass(/estimate-light/);
});
test('half kopeck stays equal in browser and exported workbook with legacy import',async({page})=>{
 await page.goto('/estimate-matrix.html');page.on('dialog',d=>d.accept());
 const p={kind:'commercial',reference:'Синтетический документ',detail:'1% к работе',date:'2020-01-01',checked:true,excluded:true};
 const state={objects:['Объект 1','Объект 2'],rows:[{name:'Работа',unit:'шт.',qty:[1,0],base:100,k:1,reason:'',quotes:[0,1,2].map(i=>({price:100.50,url:'https://decimal'+i+'.example',detail:'Synthetic',date:'2020-01-01',confirmed:true}))}],extra:1,extraReason:'Тест',extraProof:p};
 await page.locator('#load').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(state))});
 await expect(page.locator('#legacyExtra')).toBeVisible();
 await expect(page.locator('#summary')).toContainText('101,51');
 const dl=page.waitForEvent('download');await page.locator('#customerXlsx').click();
 const data=await fs.readFile(await (await dl).path(),'utf8');
 expect(data).toContain('<f>ROUND(H4*1/100,2)</f><v>1.01</v>');
 expect(data).toContain('<f>SUM(H4:H5)</f><v>101.51</v>');
 expect(data).not.toContain('Синтетический документ');
});
