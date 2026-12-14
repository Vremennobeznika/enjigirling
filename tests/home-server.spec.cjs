const {test, expect}=require('@playwright/test');
const links={ 'Файлы и копии':'#files','Локальный сайт':'#website','Медиатека':'#media','Автоматика':'#automation' };
test('Кодинг → Домашний сервер → маршрут по задаче',async({page})=>{
  await page.goto('/coding.html');
  await page.getByRole('link',{name:/Открыть раздел «Домашний сервер»/}).click();
  await expect(page.getByRole('heading',{name:'Домашний сервер',exact:true})).toBeVisible();
  for(const [name,hash] of Object.entries(links)){
    await page.locator('#tasks .server-card').filter({hasText:name}).click();
    await expect(page).toHaveURL(new RegExp(hash+'$'));
    await expect(page.locator(hash).getByRole('heading',{name,exact:true})).toBeInViewport();
  }
  await expect(page.getByRole('link',{name:'Совместимость и установка'})).toHaveAttribute('href','https://bistro.ar0.eu/docs/install/');
});
test('ширина 320, 390 и 1366; формула и тема',async({page})=>{
  await page.goto('/home-server.html');
  for(const width of [320,390,1366]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    expect(await page.getByRole('link',{name:'Выбрать задачу'}).evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  }
  await expect(page.getByRole('link',{name:'Выбрать задачу'})).toHaveCSS('color','rgb(23, 33, 10)');
  await page.getByLabel('Тариф, ₽/кВт·ч (необязательно)').fill('6');
  await page.getByRole('button',{name:'Посчитать за 30 дней'}).click();
  await expect(page.locator('#server-power-output')).toContainText('10,8 кВт·ч за 30 дней · 64,8 ₽');
  await page.getByLabel('Часов в сутки').fill('25');
  expect(await page.getByLabel('Часов в сутки').evaluate(el=>el.validity.rangeOverflow)).toBe(true);
  await page.getByRole('button',{name:'Включить светлую тему'}).click();
  await expect(page.locator('html')).toHaveClass(/theme-light/);
  await expect(page.getByRole('link',{name:'Выбрать задачу'})).toHaveCSS('color','rgb(255, 255, 255)');
});
test('без JavaScript видны содержание, ссылки, формула и навигация',async({browser})=>{
  const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:780}});
  try {
    const page=await ctx.newPage();
    await page.goto('http://127.0.0.1:8765/home-server.html');
    await page.getByText('Все разделы',{exact:true}).click();
    await expect(page.getByRole('navigation',{name:'Основная навигация'}).getByRole('link',{name:'Кодинг'})).toBeVisible();
    await page.getByRole('link',{name:'Сравнить системы'}).click();
    await expect(page).toHaveURL(/#platforms$/);
    await expect(page.getByText(/10,8 кВт·ч/)).toBeVisible();
    await expect(page.locator('#server-power-form')).toBeHidden();
  } finally { await ctx.close(); }
});
test('практические проверки доступны с телефона без JavaScript',async({browser})=>{
  const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:780}});
  try {
    const page=await ctx.newPage();
    await page.goto('http://127.0.0.1:8765/home-server.html');
    await page.getByRole('link',{name:'Проверки на практике'}).click();
    await expect(page).toHaveURL(/#field-guide$/);
    const guide=page.locator('#field-guide');
    await expect(guide.getByRole('heading',{name:'Сервер в деле'})).toBeInViewport();
    await expect(guide.locator('article')).toHaveCount(3);
    await expect(guide.locator('#backup-restore')).toContainText('не поверх оригинала');
    await expect(guide.locator('#remote-access')).toContainText('Выключите Wi‑Fi');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
    await page.setViewportSize({width:1366,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(1367);
    const tops=await guide.locator('article').evaluateAll(nodes=>nodes.map(el=>el.offsetTop));
    expect(new Set(tops).size).toBe(1);
  } finally { await ctx.close(); }
});
