const {test,expect}=require('@playwright/test');

for(const width of [320,390,1280]){
  test('linked practical engineering examples at '+width+'px',async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
    await page.goto('/materials.html');
    await page.getByRole('link',{name:/Разобрать на примерах/}).click();
    await expect(page).toHaveURL(/engineering-lessons\.html#material-cases$/);
    const section=page.locator('#material-cases');
    await expect(section.getByRole('heading')).toHaveText('Три коротких разбора из цеха');
    for(const id of ['case-09g2s','case-heat','case-tolerance']){
      const box=section.locator('#'+id);
      await box.locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(box).toHaveAttribute('open','');
      await expect(box.getByText('Разбор.',{exact:true})).toBeVisible();
    }
    const steel=section.locator('#case-09g2s');
    await expect(steel.getByRole('link',{name:/Росстандарт/})).toHaveAttribute('href','https://protect.gost.ru/gost/details/285c2ff3-99d2-4255-9ea6-6c9fb32c3c21');
    const tolerance=section.locator('#case-tolerance');
    // Compute using hundredths of a millimetre rather than binary fractions.
    const mm=n=>(n/100).toFixed(2).replace('.',',');
    await expect(tolerance).toContainText(mm(2500-15)+'–'+mm(2500+15));
    await expect(tolerance).toContainText(mm(2486-3)+'–'+mm(2486+3));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
    await steel.getByRole('link',{name:'Дуговая сварка',exact:true}).click();
    await expect(page).toHaveURL(/processes\.html#welding$/);
    await expect(page.getByRole('heading',{name:'Дуговая сварка',exact:true})).toBeVisible();
    await page.getByRole('link',{name:/Разобрать на примерах/}).click();
    await expect(section.getByRole('heading')).toBeVisible();
    await expect(page.locator('#progressBar')).toHaveAttribute('max','6');
  });
}
