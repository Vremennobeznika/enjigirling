const {test,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
test('estimate matrix computes and exports clean native XLSX',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/calculator.html');
 await page.getByRole('link',{name:/Сметная матрица/}).click();
 await expect(page.locator('#summary')).toContainText('не рассчитано');
 page.on('dialog',d=>d.accept());
 await page.locator('#customerXlsx').click();
 for(let i=0;i<3;i++){
  await page.getByRole('button',{name:'+ Прайс',exact:true}).click();
  const q=page.locator('.quote').nth(i);
  await q.getByLabel('Цена',{exact:true}).fill(String([900,1000,1200][i]));
  await q.getByLabel('URL',{exact:true}).fill('https://supplier'+i+'.example');
  await q.getByLabel('Позиция прайса, регион, состав',{exact:true}).fill('Синтетический тест');
  await q.getByLabel('Дата проверки',{exact:true}).fill('2026-12-02');
  await q.getByRole('checkbox').check();
 }
 await page.getByLabel('Коэффициент',{exact:true}).fill('1.2');
 await expect(page.locator('#rate0')).toHaveText('—');
 await page.getByLabel('Основание коэффициента',{exact:true}).fill('Тест зимних условий');
 await expect(page.locator('#rate0')).toHaveText('—');
 async function proof(scope,detail){
  await scope.getByLabel('Вид основания',{exact:true}).selectOption('commercial');
  await scope.getByLabel('Ссылка или реквизиты документа',{exact:true}).fill('Синтетическое КП №1');
  await scope.getByLabel('Пункт, значение, база начисления и применимость',{exact:true}).fill(detail);
  await scope.getByLabel('Дата проверки основания',{exact:true}).fill('2026-12-02');
  await scope.getByLabel('Значение и применимость сверены с документом',{exact:true}).check();
  await scope.getByLabel('Затраты не включены в базовую цену и другие надбавки',{exact:true}).check();
 }
 await proof(page.locator('#matrix'),'20% к цене работ — синтетический тест');
 await expect(page.locator('#rate0')).toHaveText(/1\s200/);
 await page.locator('#extra').fill('7');
 await page.locator('#extraReason').fill('Тест');
 await expect(page.locator('#summary')).toContainText('не рассчитано');
 await proof(page.locator('#extraEvidence'),'7% к сумме работ — синтетический тест');
 await expect(page.locator('#summary')).toContainText(/6\s420/);
 const download=page.waitForEvent('download');
 await page.locator('#customerXlsx').click();
 const file=await download;
 expect(file.suggestedFilename()).toMatch(/\.xlsx$/);
 const buf=await fs.readFile(await file.path());
 expect(buf.readUInt32LE(0)).toBe(0x04034b50);
 const data=buf.toString('utf8');
 expect(data).toContain('<f>SUM(D3:E3)</f><v>5</v>');
 expect(data).toContain('<f>ROUND(F3*G3,2)</f><v>6000</v>');
 expect(data).toContain('<f>SUM(H4:H5)</f><v>6420</v>');
 expect(data).not.toContain('supplier0');
 expect(data).not.toContain('Тест зимних условий');
 expect(data).not.toContain('Синтетическое КП');
 expect(errors).toEqual([]);
});
test('estimate matrix scroll stays inside mobile viewport',async({page})=>{
 await page.setViewportSize({width:320,height:720});
 await page.goto('/estimate-matrix.html');
 await expect(page.locator('#matrix table')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(322);
 await page.locator('#theme').click();
 await expect(page.locator('html')).toHaveClass(/estimate-light/);
});