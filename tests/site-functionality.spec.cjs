const {test,expect}=require('@playwright/test');
const base='http://127.0.0.1:8765/';

for(let start=0; start<54; start+=9){
const end=Math.min(start+9,54);
test(`profession cards ${start+1}–${end} open with provenance and close with Escape`, async ({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(base+'index.html');
  const cards=page.locator('#professionsGrid .eng-card');
  await expect(cards).toHaveCount(54);
  await expect(page.locator('#professionCount')).toHaveText('54 из 54');
  for(let i=start;i<end;i++){
    await cards.nth(i).click();
    await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','false');
    await expect(page.locator('#modalTitle')).not.toBeEmpty();
    await expect(page.locator('#modalContent')).toContainText('Статус нормативной проверки');
    await expect(page.locator('#modalContent details.profession-extra')).toHaveCount(2);
    await expect(page.locator('#modalContent')).not.toContainText('Пример рабочего дня');
    await page.keyboard.press('Escape');
    await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','true');
  }
  expect(errors).toEqual([]);
});
}

test('profession search, sort and category filters really change results',async({page})=>{
  await page.goto(base+'index.html');
  await page.locator('#professionSearch').fill('___no_such_profession___');
  await expect(page.locator('#professionsGrid .eng-card')).toHaveCount(0);
  await expect(page.locator('#professionCount')).toHaveText('0 из 54');
  await page.locator('#professionSearch').fill('');
  await page.locator('#professionSort').selectOption('az');
  await expect(page.locator('#professionsGrid .eng-card')).toHaveCount(54);
  await page.locator('#categories .eng-filter-btn').nth(1).click();
  const filtered=await page.locator('#professionsGrid .eng-card').count();
  expect(filtered).toBeGreaterThan(0);
  expect(filtered).toBeLessThan(54);
  await page.locator('#categories .eng-filter-btn').first().click();
  await expect(page.locator('#professionsGrid .eng-card')).toHaveCount(54);
});


test('profession search and sorting preserve the correct titles',async({page})=>{
 await page.goto('/index.html');
 const search=page.locator('#professionSearch');
 await search.fill('ЭНЕРГЕТ');
 await expect(page.locator('#professionsGrid .eng-title').filter({hasText:'Инженер-энергетик'})).toHaveCount(1);
 expect(await page.locator('#professionsGrid .eng-card').count()).toBeGreaterThan(0);
 await search.fill('   ');
 await expect(page.locator('#professionsGrid .eng-card')).toHaveCount(54);
 await page.locator('#professionSort').selectOption('az');
 const titles=await page.locator('#professionsGrid .eng-title').allTextContents();
 expect(titles).toEqual([...titles].sort((a,b)=>a.localeCompare(b,'ru')));
 await page.locator('#categories .eng-filter-btn').filter({hasText:'АСУ ТП'}).click();
 await expect(page.locator('#asuSubcategories')).toBeVisible();
 await page.locator('#asuSubcategories .eng-filter-btn').filter({hasText:'Программист АСУ ТП'}).click();
 await expect(page.locator('#professionsGrid .eng-card')).toHaveCount(1);
});

test('comparison adds and removes professions and shows cautious salary data',async({page})=>{
  await page.goto(base+'compare.html');
  await page.locator('#professionPicker').selectOption('civil-engineer');
  await page.locator('#addProfession').click();
  await page.locator('#professionPicker').selectOption('road-engineer');
  await page.locator('#addProfession').click();
  await expect(page.locator('.comparison-table thead th')).toHaveCount(3);
  await expect(page.locator('#comparisonResult')).toContainText('Числовые данные не подтверждены');
  await page.locator('#selectedProfessions button').first().click();
  await expect(page.locator('#comparisonResult')).toContainText('Добавьте минимум две профессии');
});

test('catalog filters can show empty results and recover',async({page})=>{
  for(const {path,input,grid} of [
    {path:'resources.html',input:'#resourceSearch',grid:'#resourcesGrid .resource-card'},
    {path:'dictionary.html',input:'#searchInput',grid:'#dictionaryGrid .eng-card'},
    {path:'materials.html',input:'#materialSearch',grid:'#materialGrid .atlas-card'},
    {path:'processes.html',input:'#processSearch',grid:'#processGrid .atlas-card'}
  ]){
    await page.goto(base+path);
    expect(await page.locator(grid).count(),path+' default content').toBeGreaterThan(0);
    await page.locator(input).fill('___no_match_98765___');
    await expect(page.locator(grid)).toHaveCount(0);
    await page.locator('.filter-reset').click();
    expect(await page.locator(grid).count(),path+' reset').toBeGreaterThan(0);
  }
});

test('forums show five thematic groups without hidden entries',async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'resources.html');
  await page.locator('#resourcesFilter .resource-chip').filter({hasText:'Форумы'}).click();
  const sections=page.locator('#resourcesGrid .resource-topic');
  const headings=['АСУ ТП','ЧПУ и металлообработка','САПР и конструирование','Электроника и микроконтроллеры','ИТ и технологии','Общая инженерия'];
  const counts=[17,5,9,9,2,3];
  await expect(sections).toHaveCount(6);
  expect(await sections.locator('.resource-topic-header h3').allTextContents()).toEqual(headings);
  for(let i=0;i<counts.length;i++)await expect(sections.nth(i).locator('.resource-card')).toHaveCount(counts[i]);
  await expect(page.locator('#resourcesGrid .resource-card')).toHaveCount(45);
  await expect(page.locator('#resourceShowMore')).toBeHidden();
  await page.locator('#resourceSort').selectOption('za');
  const names=await sections.first().locator('.eng-title').allTextContents();
  const compare=new Intl.Collator('ru-RU',{numeric:true,sensitivity:'base'});
  expect(names).toEqual([...names].sort((a,b)=>-compare.compare(a,b)));
  await page.locator('#resourceSearch').fill('Inductive');
  await expect(page.locator('#resourcesGrid .resource-card')).toHaveCount(1);
  await page.locator('#resourceSearch').fill('');
  await expect(page.locator('#resourcesGrid .resource-card')).toHaveCount(45);
  expect(errors).toEqual([]);
});

test('salary reference works without legacy salary objects or invented regional values',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'map.html');
  await expect(page.locator('#salaryProfession option')).toHaveCount(54);
  await expect(page.locator('#salaryRegion')).toHaveCount(0);
  await page.locator('#salaryProfession').selectOption('civil-engineer');
  await expect(page.locator('#salaryResultValue')).toContainText('₽');
  await expect(page.locator('#salaryResultHint')).toContainText('Источник:');
  await page.locator('#salaryProfession').selectOption('road-engineer');
  await expect(page.locator('#salaryResultValue')).toHaveText('Нет подтверждённых данных');
  expect(errors).toEqual([]);
});

test('engineering unit converter validates and computes actual values',async({page})=>{
  await page.goto(base+'calculator.html');
  await page.locator('#calcUnits > summary').click();
  await page.locator('#convInput').fill('1000');
  await page.locator('#convFrom').selectOption('mm');
  await page.locator('#convTo').selectOption('m');
  await expect(page.locator('#convResultValue')).toHaveText('1');
  await page.locator('#convCategory').selectOption('temperature');
  await page.locator('#convFrom').selectOption('c');
  await page.locator('#convTo').selectOption('k');
  await page.locator('#convInput').fill('0');
  await expect(page.locator('#convResultValue')).toHaveText('273,15');
  await page.locator('#convInput').fill('-274');
  await expect(page.locator('#convResultHint')).toContainText('абсолютного нуля');
});

test('holiday calendar search can be reset',async({page})=>{
  await page.goto(base+'calendar.html');
  expect(await page.locator('#calendarGrid article').count()).toBeGreaterThan(0);
  await page.locator('#searchInput').fill('___no_event___');
  await expect(page.locator('#calendarEmpty')).toBeVisible();
  await page.locator('#resetFilters').click();
  await expect(page.locator('#calendarEmpty')).toBeHidden();
});


test('modal isolates the background and traps keyboard focus',async({page})=>{
 await page.goto(base+'index.html');
 const trigger=page.locator('#professionsGrid .eng-card').first();
 await trigger.focus();
 await page.keyboard.press('Enter');
 await expect(page.locator('main')).toHaveAttribute('inert','');
 await expect(page.locator('footer')).toHaveAttribute('inert','');
 await expect(page.locator('#modalClose')).toBeFocused();
 await page.keyboard.press('Shift+Tab');
 const last=page.locator('#modalOverlay a[href], #modalOverlay button:not([disabled])').last();
 await expect(last).toBeFocused();
 await page.keyboard.press('Tab');
 await expect(page.locator('#modalClose')).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(page.locator('main')).not.toHaveAttribute('inert','');
 await expect(page.locator('footer')).not.toHaveAttribute('inert','');
 await expect(trigger).toBeFocused();
});


test('processes link directly to a relevant profession without losing the catalog',async({page})=>{
 await page.goto(base+'processes.html');
 const links=page.locator('#processGrid a[href^="index.html#profession="]');
 expect(await links.count()).toBeGreaterThan(0);
 const card=page.locator('#processGrid .atlas-card').filter({has:page.locator('a[href^="index.html#profession="]')}).first();
 const details=card.locator('.atlas-card-detail');
 await expect(details).not.toHaveAttribute('open','');
 await details.locator(':scope > summary').click();
 await expect(links.first()).toBeVisible();
 await links.first().click();
 await expect(page).toHaveURL(/index.html#profession=/);
 await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','false');
 await expect(page.locator('#professionsGrid .eng-card')).toHaveCount(54);
 await page.keyboard.press('Escape');
 await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','true');
});


test('unified search links to professions, materials, processes and dictionary without removing sections',async({page})=>{
 await page.goto(base+'index.html');
 await expect(page.locator('nav.eng-tabs a')).toHaveCount(15);
 const input=page.locator('#globalSearch');
 for(const [query,target] of [['Сталь 20','materials.html#'],['Дуговая сварка','processes.html#'],['Инженер-механик','index.html#profession='],['квалификация','dictionary.html?q=']]){
  await input.fill(query);
  await expect(page.locator('#globalSearchResults a')).not.toHaveCount(0);
  expect((await page.locator('#globalSearchResults a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')))).some(h=>h.startsWith(target)),query+' links to '+target).toBeTruthy();
 }
 await input.fill('zzzzzxq987');
 await expect(page.locator('#globalSearchStatus')).toContainText('Ничего не найдено');
 await expect(page.locator('#professionsGrid .eng-card')).toHaveCount(54);
 await page.goto(base+'dictionary.html?q='+encodeURIComponent('квалификация'));
 await expect(page.locator('#searchInput')).toHaveValue('квалификация');
});


test('material cards connect to existing engineer profiles', async ({page})=>{
 await page.goto(base+'materials.html');
 await expect(page.locator('nav.eng-tabs a')).toHaveCount(15);
 await expect(page.locator('nav.eng-tabs a[href$="document-builder.html"]')).toHaveCount(1);
 const links=page.locator('#materialGrid a[href^="index.html#profession="]');
 expect(await links.count()).toBeGreaterThan(0);
 const card=page.locator('#materialGrid .atlas-card').filter({has:page.locator('a[href^="index.html#profession="]')}).first();
 const details=card.locator('.atlas-card-detail');
 await expect(details).not.toHaveAttribute('open','');
 await details.locator(':scope > summary').click();
 await expect(links.first()).toBeVisible();
 await links.first().click();
 await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','false');
 await expect(page.locator('#professionsGrid .eng-card')).toHaveCount(54);
});


test('closing a deep-linked profession clears stale URL fragment',async({page})=>{
  await page.goto(base+'index.html#profession=civil-engineer');
  await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','false');
  await page.keyboard.press('Escape');
  await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','true');
  await expect(page).toHaveURL(/index\.html$/);
});

test('catalog layout placeholders are removed after rendering',async({page})=>{
 for(const [path,grid,card] of [
  ['calendar.html','#calendarGrid','.holiday-card'],
  ['resources.html','#resourcesGrid','.resource-card'],
  ['dictionary.html','#dictionaryGrid','.eng-card']
 ]){
  await page.goto('/'+path);
  await expect(page.locator(grid)).toHaveAttribute('data-ready','true');
  const rendered=await page.locator(grid).locator(card).count();
  expect(rendered,path+' content never rendered').toBeGreaterThan(0);
 }
});


test('six grouped navigation sections retain every destination on mobile',async({page})=>{
 await page.setViewportSize({width:375,height:812});
 await page.goto('/index.html');
 const toggle=page.locator('.home-menu summary');
 await toggle.click();
 const nav=page.locator('#site-main-navigation');
 await expect(nav.locator('.nav-cluster')).toHaveCount(6);
 await expect(nav.locator('a.eng-tab')).toHaveCount(15);
 for(const group of await nav.locator('.nav-cluster').all()){
  await expect(group).toBeVisible();
  expect(await group.locator('a.eng-tab').count()).toBeGreaterThan(0);
 }
});

test('profession details link back to catalogued processes and materials',async({page})=>{
 await page.goto('/index.html');
 expect(await page.locator('script[src="materials-data.js"],script[src="processes-data.js"]').count()).toBe(0);
 await page.goto('/index.html#profession=mechanical-engineer');
 await expect(page.locator('script[src="materials-data.js"],script[src="processes-data.js"]')).toHaveCount(0);
 await page.locator('#modalContent details.profession-extra').last().locator(':scope > summary').click();
 await expect(page.locator('#modalContent .technology-links a').first()).toBeVisible();
 const professionId=await page.evaluate(()=>window.engineeringProcesses[0].profession);
 await page.goto('/index.html#profession='+encodeURIComponent(professionId));
 await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','false');
 await page.locator('#modalContent details.profession-extra').last().locator(':scope > summary').click();
 const links=page.locator('#modalContent .technology-links a');
 await expect(links.first()).toBeVisible();
 expect(await links.count()).toBeGreaterThan(1);
 await expect(page.locator('#modalContent a[href^="processes.html#"]').first()).toBeVisible();
 await expect(page.locator('#modalContent a[href^="materials.html#"]').first()).toBeVisible();
});


test('technology search connects processes and materials without losing deep links',async({page})=>{
 await page.goto('/processes.html');
 const search=page.locator('#technologySearch');
 await search.fill('сталь');
 await expect(page.locator('#technologySearchResults a[href^="materials.html#"]').first()).toBeVisible();
 await expect(page.locator('#technologySearchStatus')).toContainText('Найдено:');
 await page.goto('/materials.html');
 await page.locator('#technologySearch').fill('литье');
 await expect(page.locator('#technologySearchResults a[href="processes.html#casting"]')).toBeVisible();
 await page.locator('#technologySearch').press('Escape');
 await expect(page.locator('#technologySearchResults')).toBeHidden();
});

test('five secondary pages pre-render topbar without moving theme control',async({page})=>{
 for(const file of ['calendar.html','resources.html','dictionary.html','map.html','calculator.html']){
  await page.goto('/'+file);
  const header=page.locator('.eng-calendar-root > .site-topbar');
  await expect(header).toHaveCount(1);
  const control=header.locator('.theme-toggle');
  await expect(control).toHaveCount(1);
  const wasDark=await page.locator('html').evaluate(el=>el.classList.contains('theme-dark'));
  await control.click();
  const nowDark=await page.locator('html').evaluate(el=>el.classList.contains('theme-dark'));
  expect(nowDark).not.toBe(wasDark);
 }
});

test('materials and processes catalogues signal readiness after rendering',async({page})=>{
 for(const [path,id] of [['materials.html','#materialGrid'],['processes.html','#processGrid']]){
  await page.goto('/'+path);
  await expect(page.locator(id)).toHaveAttribute('data-ready','true');
  await expect(page.locator(id+' .atlas-card').first()).toBeVisible();
 }
});


test('expanded process references work in reverse from materials without flooding the UI',async({page})=>{
 await page.goto('/materials.html');
 await expect(page.locator('#materialGrid[data-ready="true"]')).toBeVisible();
 const material=page.locator('[id="09g2s"]');
 const detail=material.locator('.atlas-card-detail');
 await detail.locator(':scope > summary').click();
 await expect(detail).toHaveAttribute('open','');
 await expect(material.locator('a[href="processes.html#manual-metal-arc"]')).toHaveCount(1);
 const more=material.locator('details.material-related-more');
 if(await more.count()&&await more.locator('a[href="processes.html#manual-metal-arc"]').count()){
  await more.locator(':scope > summary').click();
 }
 await expect(material.locator('a[href="processes.html#manual-metal-arc"]')).toBeVisible();
 await page.goto('/index.html#profession=mechanical-engineer');
 await expect(page.locator('#modalOverlay')).toHaveAttribute('aria-hidden','false');
 await page.locator('#modalContent details.profession-extra').last().locator(':scope > summary').click();
 await expect(page.locator('#modalContent a[href^="processes.html#"]').first()).toBeVisible();
 const moreProcesses=page.locator('#modalContent details.related-more');
 await expect(moreProcesses).toHaveCount(1);
 await moreProcesses.locator(':scope > summary').click();
 await expect(moreProcesses.locator('a[href^="processes.html#"]').first()).toBeVisible();
});

test('dictionary: calibration distinguishes adjustment and links the exact VIM definition',async({page})=>{
  await page.goto(base+'dictionary.html?q='+encodeURIComponent('Калибровка'));
  const term=page.locator('article').filter({has:page.getByRole('heading',{name:'Калибровка',exact:true})});
  await expect(term).toHaveCount(1);
  await expect(term.locator('.eng-desc')).toContainText('Калибровка не означает настройку прибора.');
  await term.getByText('Источники',{exact:true}).click();
  await expect(term.getByRole('link',{name:/2\.39/})).toHaveAttribute('href','https://jcgm.bipm.org/vim/en/2.39.html');
});

test('dictionary: power line, overhead line and cable line link their own scope',async({page})=>{
 const checks=[
  ['ЛЭП','не обязательно воздушная','https://meganorm.ru/mega_doc/norm/gost_gosudarstvennyj-standart/0/gost_19431-2023_mezhgosudarstvennyy_standart_energetika_i.html'],
  ['ВЛ','открытом воздухе','https://base.garant.ru/3923916/655e76370c2d1c7b34cd7953b60761c0/'],
  ['КЛ','не означает, что линия обязательно подземная','https://base.garant.ru/3923095/9b4beb5583a0da68549c480ddd5b0837/']
 ];
 for(const [term,fragment,source] of checks){
  await page.goto(base+'dictionary.html?q='+encodeURIComponent(term));
  const card=page.locator('article').filter({has:page.getByRole('heading',{name:term,exact:true})});
  await expect(card).toHaveCount(1);
  await expect(card.locator('.eng-desc')).toContainText(fragment);
  await card.getByText('Источники',{exact:true}).click();
  await expect(card.locator('a[href="'+source+'"]')).toBeVisible();
 }
});

test('dictionary: a standard is not an automatically mandatory technical regulation',async({page})=>{
 const checks=[
  ['Стандарт','Обязательность конкретного документа устанавливают отдельно','https://www.consultant.ru/document/cons_doc_LAW_181810/0b41c80a4b380c5845a29b37afa6f49390738b18/'],
  ['Технический регламент','обязательными требованиями','https://www.consultant.ru/document/cons_doc_LAW_40241/4ceedc6beeab98acfcffe6b042e41a8319e1c922/'],
  ['Визуально-измерительный контроль','не подтверждает отсутствие скрытых дефектов','https://protect.gost.ru/gost/details/55afa067-6474-4e7a-b158-ddfcfb254be1']
 ];
 for(const [term,fragment,source] of checks){
  await page.goto(base+'dictionary.html?q='+encodeURIComponent(term));
  const card=page.locator('article').filter({has:page.getByRole('heading',{name:term,exact:true})});
  await expect(card).toHaveCount(1);
  await expect(card.locator('.eng-desc')).toContainText(fragment);
  await card.getByText('Источники',{exact:true}).click();
  await expect(card.locator('a[href="'+source+'"]')).toBeVisible();
 }
});

test('dictionary: VAT and discharge limits are distinct meanings of НДС',async({page})=>{
 await page.goto(base+'dictionary.html?q='+encodeURIComponent('НДС'));
 const card=page.locator('article').filter({has:page.getByRole('heading',{name:'НДС',exact:true})});
 await expect(card).toHaveCount(1);
 await expect(card.locator('.eng-desc')).toContainText('налог на добавленную стоимость');
 await expect(card.locator('.eng-desc')).toContainText('нормативы допустимых сбросов');
 await card.getByText('Источники',{exact:true}).click();
 await expect(card.locator('a[href*="cons_doc_LAW_28165"]')).toBeVisible();
 await expect(card.locator('a[href*="cons_doc_LAW_34823"]')).toBeVisible();
});

test('dictionary: foundation, pipeline fittings and simulation convergence keep their own scopes',async({page})=>{
 const checks=[
  ['Фундамент','грунтовое основание не одно и то же','https://www.concrete.org/portals/0/files/pdf/ACI_Concrete_Terminology.pdf#page=32'],
  ['Фланец','разъёмное','https://protect.gost.ru/gost/details/66ebf93e-1d81-4202-b092-e10a05ad5c1d'],
  ['Сходимость расчёта','ни одна не доказывает правильность физической модели','https://www.grc.nasa.gov/www/wind/valid/tutorial/verassess.html']
 ];
 for(const [term,fragment,source] of checks){
  await page.goto(base+'dictionary.html?q='+encodeURIComponent(term));
  const card=page.locator('article').filter({has:page.getByRole('heading',{name:term,exact:true})});
  await expect(card).toHaveCount(1);
  await expect(card.locator('.eng-desc')).toContainText(fragment);
  await card.getByText('Источники',{exact:true}).click();
  await expect(card.locator('a[href="'+source+'"]')).toBeVisible();
 }
});

test('dictionary: НД is not a blanket obligation and СЦР is not a maintenance category',async({page})=>{
 const checks=[
  ['НД','не делает каждый документ автоматически обязательным','https://www.consultant.ru/document/cons_doc_LAW_181810/0b41c80a4b380c5845a29b37afa6f49390738b18/'],
  ['СЦР','Это не обозначение среднего и текущего ремонта','https://protect.gost.ru/gost/details/43a4878f-5dd9-459a-8d4a-0be9353c9d4c']
 ];
 for(const [term,fragment,source] of checks){
  await page.goto(base+'dictionary.html?q='+encodeURIComponent(term));
  const card=page.locator('article').filter({has:page.getByRole('heading',{name:term,exact:true})});
  await expect(card).toHaveCount(1);
  await expect(card.locator('.eng-desc')).toContainText(fragment);
  await card.getByText('Источники',{exact:true}).click();
  await expect(card.locator('a[href="'+source+'"]')).toBeVisible();
 }
});

test('dictionary coverage: all public terms have references in the generated collection and evidence registry',async()=>{
 const dictionary=require('../knowledge/dictionary.json');
 const registry=require('../knowledge/source-registry.json');
 const byId=new Map(registry.sources.map(source=>[source.sourceId,source]));
 const lookup=new Map();
 for(const claim of registry.recordEvidence.filter(item=>item.recordType==='dictionary')){
  const entry=lookup.get(claim.recordId)||new Set();
  entry.add(byId.get(claim.sourceId)?.url);
  lookup.set(claim.recordId,entry);
 }
 expect(dictionary.items.length).toBeGreaterThanOrEqual(562);
 const missing=dictionary.items.filter(item=>!item.sources?.length||!item.sources.some(source=>lookup.get(item.term)?.has(source.url)));
 expect(missing.map(item=>item.term)).toEqual([]);
});

test('dictionary coverage: work examples and current versus future rules are separate',async({page})=>{
 const checks=[
  ['Масштаб','1 октября 2027 года','https://protect.gost.ru/gost/details/c8a1ab70-2670-4e27-b74e-59b7c3f7e060'],
  ['УГС','перенесено на 1 сентября 2027 года','https://fgosvo.ru/news/view/9139'],
  ['Реле','не для всех видов реле','https://webstore.iec.ch/en/publication/59762'],
  ['Предприятие','а не само юридическое лицо','https://rospatent.gov.ru/ru/documents/1-civil-code-of-the-russian-federation-part-one/download#page=154'],
  ['Катализатор','может участвовать в промежуточных стадиях','https://goldbook.iupac.org/terms/view/C00876'],
  ['Грузоподъёмность','не заменяет паспортную характеристику','https://protect.gost.ru/gost/details/88543cd2-2a8f-476d-98e8-ce9acbb53988']
 ];
 for(const [term,fragment,source] of checks){
  await page.goto(base+'dictionary.html?q='+encodeURIComponent(term));
  const card=page.locator('article').filter({has:page.getByRole('heading',{name:term,exact:true})});
  await expect(card).toHaveCount(1);
  await expect(card.locator('.eng-desc')).toContainText(fragment);
  await card.getByText('Источники',{exact:true}).click();
  await expect(card.locator('a[href="'+source+'"]')).toBeVisible();
  if(term==='Масштаб') await expect(card.locator('a[href*="gost-2-302-68.pdf"]')).toBeVisible();
 }
});
