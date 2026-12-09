const {test,expect}=require("@playwright/test");
const fs=require("node:fs/promises");
test("work-only request, uploaded requisites and multiple works export",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("/document-builder.html");
 await page.getByLabel("Вид работ или перечень работ").fill("Монтаж СКУД — 10 точек\nПрокладка кабеля — 120 м\nПусконаладка");
 await page.getByLabel("Реквизиты и условия").fill("Заказчик: ООО Тест\nСтоимость: 1000 руб.\nНДС: без НДС\nСрок: 5 дней\nОплата: после согласования\nДата: 01.01.2020");
 await page.locator("#files").setInputFiles({name:"card.txt",mimeType:"text/plain",buffer:Buffer.from("ООО Исполнитель\nИНН 0000000000")});
 await page.locator("#prepare").click();
 await expect(page.locator("#review")).toBeVisible();
 await expect(page.locator("#chosen")).toContainText("Коммерческое предложение");
 await expect(page.locator("#fields textarea")).toHaveCount(1);
 await page.getByRole("button",{name:"Это исполнитель",exact:true}).click();
 await expect(page.locator("#doc-executor")).toHaveValue("ООО Исполнитель\nИНН 0000000000");
 await page.locator("#generate").click();
 await expect(page.locator("#results")).toBeVisible();
 const doc=page.waitForEvent("download");await page.getByRole("button",{name:"Скачать Коммерческое предложение.docx",exact:true}).click();
 const file=await doc;const bytes=await fs.readFile(await file.path());expect(bytes.readUInt32LE(0)).toBe(0x04034b50);
 const roundtrip=await page.evaluate(async list=>window.documentBuilder.extractDocx(new Uint8Array(list)),Array.from(bytes));
 for(const item of ["ПРОЕКТ — НЕ УТВЕРЖДЕНО","Не является проектной или рабочей документацией","ООО Исполнитель","Монтаж СКУД — 10 точек","Прокладка кабеля — 120 м","Пусконаладка"])expect(roundtrip).toContain(item);
 const pack=page.waitForEvent("download");await page.locator("#downloadAll").click();expect((await pack).suggestedFilename()).toMatch(/\.zip$/);
 expect(errors).toEqual([]);
});
test("document builder blocks incomplete data and fits mobile",async({page})=>{
 await page.setViewportSize({width:320,height:720});
 await page.goto("/document-builder.html");
 await page.getByLabel("Какие документы подготовить?").fill("договор");
 await page.getByLabel("Вид работ или перечень работ").fill("Монтаж");
 await page.locator("#prepare").click();await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("Заполните:");await expect(page.locator("#results")).toBeHidden();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(322);
});

test("integrated estimate takes works and exports the same amount into DOCX and XLSX",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("/document-builder.html");
 await page.getByLabel("Вид работ или перечень работ").fill("Монтаж СКУД — 10 шт.\nПрокладка кабеля — 120 м");
 await page.getByLabel("Реквизиты и условия").fill("Заказчик: ООО Тест\nИсполнитель: ООО Монтаж\nНДС: без НДС\nСрок: 5 дней\nОплата: после согласования\nДата: 01.01.2020");
 await page.locator("#estimateSection > summary").click();
 await page.locator("#seedWorks").click();
 await expect(page.locator("#includeEstimate")).toBeChecked();
 await expect(page.locator("#matrix tbody tr")).toHaveCount(2);
 await expect(page.getByLabel("Наименование работы",{exact:true})).toHaveValue("Монтаж СКУД");
 await expect(page.getByLabel("Объём Объект 1",{exact:true})).toHaveValue("10");
 await page.locator("#seedWorks").click();
 await expect(page.locator("#matrix tbody tr")).toHaveCount(2);
 await page.locator("#prepare").click();
 await expect(page.locator("#prepareStatus")).toContainText("Смета не рассчитана");
 await expect(page.locator("#results")).toBeHidden();
 for(const [index,price] of [[0,100],[1,20]]){
   await page.locator("#matrix tbody tr").nth(index).getByRole("button",{name:"Открыть",exact:true}).click();
   await page.getByLabel("Исходная расценка",{exact:true}).fill(String(price));
   for(let j=0;j<3;j++){
     await page.getByRole("button",{name:"+ Прайс",exact:true}).click();
     const q=page.locator("#positionEditor .quote").nth(j);
     await q.getByLabel("Цена",{exact:true}).fill(String(price));
     await q.getByLabel("URL",{exact:true}).fill("https://supplier"+j+".example");
     await q.getByLabel("Позиция прайса, регион, состав",{exact:true}).fill("Synthetic");
     await q.getByLabel("Дата проверки",{exact:true}).fill("2020-01-01");
     await q.getByRole("checkbox").check();
   }
 }
 await page.locator("#prepare").click();
 await expect(page.locator("#estimateInfo")).toContainText(/3\s400/);
 await page.locator("#generate").click();
 await expect(page.locator("#results")).toBeVisible();
 const doc=page.waitForEvent("download");
 await page.getByRole("button",{name:"Скачать Коммерческое предложение.docx",exact:true}).click();
 const docBytes=await fs.readFile(await (await doc).path());
 const extracted=await page.evaluate(list=>window.documentBuilder.extractDocx(new Uint8Array(list)),Array.from(docBytes));
 expect(extracted).toMatch(/3\s400/);expect(extracted).toContain("Прокладка кабеля");
 const xlsx=page.waitForEvent("download");await page.getByRole("button",{name:"Скачать Смета.xlsx",exact:true}).click();
 const xlsxBytes=await fs.readFile(await (await xlsx).path(),"utf8");expect(xlsxBytes).toContain("<v>3400</v>");
 await page.getByLabel("Исходная расценка",{exact:true}).fill("21");
 await expect(page.locator("#results")).toBeHidden();
 expect(errors).toEqual([]);
});

test("money/date and damaged files are blocked; output works with network disabled",async({page,context})=>{
 const requests=[];await page.route(url=>url.hostname!=="127.0.0.1",route=>{requests.push(route.request().url());return route.abort();});
 await page.goto("/document-builder.html");
 await page.getByLabel("Вид работ или перечень работ").fill("Монтаж пожарной сигнализации");
 await page.getByLabel("Реквизиты и условия").fill("Заказчик: ООО Тест\nИсполнитель: ООО Монтаж\nСтоимость: от 1000 руб.\nНДС: без НДС\nСрок: 5 дней\nОплата: после согласования\nДата: 31.02.2020");
 await page.locator("#files").setInputFiles({name:"broken.docx",mimeType:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",buffer:Buffer.from("not a zip")});
 await page.locator("#prepare").click();await expect(page.locator("#prepareStatus")).toContainText("DOCX");
 await page.locator("#files").setInputFiles([]);
 await page.locator("#prepare").click();
 await expect(page.locator("#docNormsList")).toContainText("ГОСТ Р 59638-2021");
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("стоимость");await expect(page.locator("#results")).toBeHidden();
 await page.locator("#found > summary").click();
 await page.locator("#doc-amount").fill("1000 руб.");
 await page.locator("#doc-date").fill("29.02.2025");
 await page.locator("#generate").click();await expect(page.locator("#reviewStatus")).toContainText("существующую дату");
 await page.locator("#doc-date").fill("29.02.2024");
 await context.setOffline(true);
 await page.locator("#generate").click();await expect(page.locator("#results")).toBeVisible();
 const doc=page.waitForEvent("download");await page.getByRole("button",{name:"Скачать Коммерческое предложение.docx",exact:true}).click();
 expect((await doc).suggestedFilename()).toMatch(/\.docx$/);
 await context.setOffline(false);
});
test("multi-document package uses distinct numbers, dates and factual acceptance",async({page})=>{
 await page.goto("/document-builder.html");
 await page.getByLabel("Вид работ или перечень работ").fill("Монтаж СКУД");
 await page.getByLabel("Какие документы подготовить?").fill("договор, акт");
 await page.getByLabel("Реквизиты и условия").fill("Заказчик: ООО Тест\nИсполнитель: ООО Монтаж\nСтоимость: 1000 руб.\nНДС: без НДС\nСрок: 5 дней\nОплата: по договору\nНомер договора: Д-1\nДата договора: 01.01.2020\nПриёмка договора: в течение 3 дней\nДополнительные условия: нет\nОтветственность: по согласованным условиям\nРасторжение: по соглашению сторон\nНомер акта: А-2\nДата акта: 06.01.2020\nСтоимость акта: 1000 руб.\nПриёмка акта: без замечаний\nДоговор: Д-1 от 01.01.2020\nВыполнено: монтаж\nФактический объём: 1 шт.\nПодписант заказчика: Директор А. А. Тестов\nПодписант исполнителя: Директор Б. Б. Тестов");
 await page.locator("#prepare").click();await expect(page.locator("#fields textarea")).toHaveCount(0);
 await page.locator("#generate").click();await expect(page.locator("#results")).toBeHidden();
 await expect(page.locator("#reviewStatus")).toContainText("выгрузка".replace("в","В"));
 const actPreview=page.locator("#draftPreview section").filter({has:page.getByRole("heading",{name:"Акт выполненных работ № А-2",exact:true})});
 await expect(actPreview).toContainText("06.01.2020");await expect(actPreview).toContainText("без замечаний");await expect(actPreview).not.toContainText("в течение 3 дней");await expect(actPreview).toContainText("ПРОЕКТ — НЕ УТВЕРЖДЕНО");
 await expect(page.locator("#downloads button")).toHaveCount(0);
});
