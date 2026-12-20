const {test, expect} = require('@playwright/test');
const path = '/tochka-vitrina/demo/';

for (const width of [320, 390, 1280]) {
  for (const theme of ['dark','light']) {
    test('demo conclusion → evidence → original / '+width+' / '+theme, async ({page}) => {
      const errors = [], external = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.route(url => url.hostname !== '127.0.0.1', route => {
        external.push(route.request().url()); return route.abort();
      });
      await page.addInitScript(t => localStorage.setItem('tochkaDemoTheme',t), theme);
      await page.setViewportSize({width,height:900});
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
      await expect(page.getByText('Демо · вымышленная переписка')).toBeVisible();
      await page.getByRole('link',{name:'К выводу и сообщениям'}).click();
      await expect(page).toHaveURL(/#conclusion$/);
      await expect(page.locator('#conclusion')).toContainText('Не установлено');
      const toggle=page.locator('#evidence > summary');
      await toggle.focus();
      await toggle.press('Enter');
      await expect(page.locator('#evidence')).toHaveAttribute('open','');
      await expect(page.locator('#evidence .quote-preview')).toHaveCount(3);
      for (let n=3;n<=5;n++) {
        const q=await page.locator('#m'+n+' blockquote').textContent();
        await expect(page.locator('#evidence .quote-preview').nth(n-3)).toHaveText(q);
        await expect(page.locator('#evidence .quote-preview').nth(n-3)).toBeVisible();
      }
      await page.getByRole('link',{name:'04 · Просьба ответить',exact:true}).click();
      await expect(page).toHaveURL(/#m4$/);
      await expect(page.locator('#source :target')).toHaveCount(1);
      await page.locator('svg a[href="#m7"]').click();
      await expect(page).toHaveURL(/#m7$/);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      expect(await page.locator('#conclusion').evaluate(el=>el.getBoundingClientRect().width)).toBeLessThan(width);
      expect(errors).toEqual([]);
      expect(external).toEqual([]);
    });
  }
}
test('demo still links to original evidence without JavaScript', async ({browser, baseURL}) => {
  const page=await browser.newPage({baseURL,javaScriptEnabled:false,viewport:{width:320,height:780}});
  try{
    await page.goto(path);
    await page.locator('#evidence > summary').click();
    await page.getByRole('link',{name:'03 · Ответ необязателен'}).click();
    await expect(page).toHaveURL(/#m3$/);
    await expect(page.locator('#source :target')).toContainText('Можешь не отвечать');
  }finally{await page.close();}
});
