const {test,expect}=require('@playwright/test');
const pages=[
 ['index.html','профессии'],['calendar.html','Календарь'],['resources.html','Ресурсы'],
 ['dictionary.html','Словарь'],['map.html','Обучение'],['calculator.html','Калькуляторы'],
 ['compare.html','Сравнение'],['processes.html','Атлас'],['materials.html','материалов'],
 ['robotics.html','Робототехника'],['coding.html','Кодинг'],['ai.html','Для ИИ'],
 ['engineering-lessons.html','практикум'],['measurement-lab.html','Измерительные'],
 ['document-builder.html','Конструктор документов'],['estimate-reference.html','Методика расчёта'],
 ['academy.html','академия'],['academy-preview.html','академия'],
 ['iishnitsa.html','ИИШНИЦА'],['lineage2.html','Lineage II'],
 ['tochka-vitrina/','Точка отказа'],['tochka-vitrina/oferta/','оферта'],
 ['tochka-vitrina/demo/index.html','Пример отчёта']
];
for(const [route,title] of pages){
 test('public section fits phone and desktop: '+route,async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(url=>url.hostname!=='127.0.0.1',r=>r.abort());
  for(const width of [320,390,1366]){
   await page.setViewportSize({width,height:844});
   const response=await page.goto('/'+route);
   expect(response.status(),route).toBe(200);
   await expect(page).toHaveTitle(new RegExp(title,'iu'));
   const horizontal=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
   expect(horizontal,route+' at '+width+'px').toBeLessThanOrEqual(2);
  }
  expect(errors).toEqual([]);
 });
}
test('demo theme survives reload and evidence links point to the quoted message',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/tochka-vitrina/demo/index.html');
 const switcher=page.getByRole('button',{name:'Переключить тему'});
 await switcher.click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.reload();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.getByRole('link',{name:'К выводу и сообщениям',exact:true}).click();
 await expect(page).toHaveURL(/#conclusion$/);
 await page.locator('#evidence > summary').click();
 await expect(page.locator('#evidence')).toHaveAttribute('open','');
 await page.locator('#evidence').getByRole('link',{name:'04 · Просьба ответить',exact:true}).click();
 await expect(page).toHaveURL(/#m4$/);
 await expect(page.locator('#source :target')).toHaveAttribute('id','m4');
 await page.locator('#qa').getByRole('link',{name:'Реплика 1',exact:true}).first().click();
 await expect(page).toHaveURL(/#m1$/);
 await expect(page.locator('#m1 blockquote')).toContainText('чуть не набрал');
});

test('public engineering tools stay in their own categories on mobile and desktop',async({page})=>{
  const cards=page.locator('#resourcesGrid .resource-card');
  const grid=page.locator('#resourcesGrid');
  const search=page.locator('#resourceSearch');
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:800});
    await page.goto('/resources.html');
    for(const [category,name,href,disclaimer] of [
      ['САПР и конструирование','НейроИнженер','https://neuroengineer.tech/','Не является источником требований ЕСКД'],
      ['Инструменты и симуляторы','Palatine Spectra','https://spectra.palatine.ru/','не бесплатный симулятор и не методика приёмки']
    ]){
      await search.clear();
      await page.locator('#resourcesFilter button[title="'+category+'"]').click();
      await search.fill(name);
      await expect(cards).toHaveCount(1);
      await expect(cards.first()).toHaveAttribute('href',href);
      await expect(cards.first()).toContainText(disclaimer);
      await expect(grid).toHaveAttribute('data-ready','true');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
    }
  }
});
