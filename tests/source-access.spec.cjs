const {test,expect}=require('@playwright/test');

test('source access: exact badges, preserved links, repeatable rendering', async ({page})=>{
  const scoping='https://goldbook.iupac.org/terms/view/C00876';
  await page.goto('/resources.html');
  await page.locator('#resourceSearch').fill('Известия вузов');
  const journal=page.locator('a[href="https://izvuzmash.bmstu.ru/"]').first();
  await expect(journal).toBeVisible();
  await expect(journal).toHaveAttribute('data-source-access','pending');
  await expect(journal).toHaveAttribute('href','https://izvuzmash.bmstu.ru/');
  await expect(journal.locator('[data-source-access-badge]')).toHaveCount(1);
  await page.locator('#resourceSearch').fill('SOLIDWORKS');
  const solid=page.locator('a[href="https://www.solidworks.com/support/training"]').first();
  await expect(solid).toBeVisible();
  await expect(solid.locator('[data-source-access-badge]')).toHaveCount(0);
  await page.evaluate(href=>{
    const a=document.createElement('a');
    a.id='source-access-test';
    a.textContent='Тест ссылки';
    a.href=href;
    document.querySelector('main').append(a);
  },scoping);
  const el=page.locator('#source-access-test');
  await expect(el.locator('[data-source-access-badge]')).toHaveText(' · доступ не подтверждён');
  await expect(el).toHaveAccessibleName('Тест ссылки');
  await expect(el).toHaveAccessibleDescription(/доступ не подтверждён/);
  await expect(el).toHaveAttribute('href',scoping);
  await el.evaluate(a=>{a.href='https://example.test/unreviewed';});
  await expect(el.locator('[data-source-access-badge]')).toHaveCount(0);
  await expect(el).not.toHaveAttribute('aria-describedby');
  await expect(el).toHaveAttribute('href','https://example.test/unreviewed');
});

test('source directory: 44 unique originals and labeled extra evidence',async ({page})=>{
  await page.setViewportSize({width:320,height:740});
  await page.goto('/source-access.html');
  const rows=page.locator('[data-source-access-directory] tr');
  await expect(rows).toHaveCount(44);
  await expect(page.locator('[data-source-access-directory] tr td a')).toHaveCount(55);
  await expect(page.locator('#source-156')).toContainText('Подтверждена только часть');
  await expect(page.locator('#source-156').getByRole('link',{name:'Читаемая копия приказа № 727/пр в правовой базе'})).toHaveAttribute('href','https://base.garant.ru/415281759/');
  await expect(page.locator('#source-63')).toContainText('Архив');
  for(const [id,original] of [[58,'137874704'],[62,'137958986'],[63,'138601476']]){
    const row=page.locator('#source-'+id);
    await expect(row.locator('.retired-source')).toContainText('https://nesiditsa.ru/vacancy/'+original);
    await expect(row.locator('a[href*="nesiditsa.ru"]')).toHaveCount(0);
  }
  await expect(page.locator('#source-58 a')).toHaveCount(0);
  await expect(page.locator('#source-62 a')).toHaveAttribute('href','https://finder.work/vacancies/36831348');
  await expect(page.locator('#source-63 a')).toHaveAttribute('href','https://dreamjob.ru/employers/338170/vakansii/138601476');
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(322);
  await page.goto('/dictionary.html?q='+encodeURIComponent('Техникум'));
  const verified=page.locator('a[href="https://epp.genproc.gov.ru/ru/proc_92/activity/protecting_children/news/e4916970/"]').first();
  await expect(verified).toBeAttached();
  await expect(verified.locator('[data-source-access-badge]')).toHaveCount(0);
});
