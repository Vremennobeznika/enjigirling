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
 for(const item of ["ООО Исполнитель","Монтаж СКУД — 10 точек","Прокладка кабеля — 120 м","Пусконаладка"])expect(roundtrip).toContain(item);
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

test("integrated estimate takes works and exports the the gross amount into PDF, DOCX and XLSX",async({page},info)=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("/document-builder.html");
 await page.getByLabel("Вид работ или перечень работ").fill("Монтаж СКУД — 10 шт.\nПрокладка кабеля — 120 м");
 await page.getByLabel("Реквизиты и условия").fill("Заказчик: ООО Тест\nИсполнитель: ООО Монтаж\nНДС: включён в стоимость\nСрок: 5 дней\nОплата: после согласования\nДата: 01.01.2020");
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
 expect(extracted).toContain("включён в стоимость");
 expect(extracted).not.toContain("ПРОЕКТ");
 const pdf=page.waitForEvent("download");
 await page.getByRole("button",{name:"Скачать Коммерческое предложение.pdf",exact:true}).click();
 const pdfBytes=await fs.readFile(await (await pdf).path());
 expect(pdfBytes.subarray(0,5).toString()).toBe("%PDF-");
 if(process.env.PTO_PDF_CHECK&&info.project.name.startsWith("chromium"))await fs.writeFile(process.env.PTO_PDF_CHECK,pdfBytes);
 const xlsx=page.waitForEvent("download");await page.getByRole("button",{name:"Скачать Смета.xlsx",exact:true}).click();
 const xlsxBytes=await fs.readFile(await (await xlsx).path(),"utf8");expect(xlsxBytes).toContain("<v>3400</v>");
 await page.getByLabel("Исходная расценка",{exact:true}).fill("21");
 await expect(page.locator("#results")).toBeHidden();
 expect(errors).toEqual([]);
});

test("request for automatic authorization is blocked, not partially fulfilled",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("КП и разрешение на начало работ");
 await page.locator("#works").fill("Учебная операция");
 await page.locator("#prepare").click();
 await expect(page.locator("#prepareStatus")).toContainText("не утверждает разрешения");
 await expect(page.locator("#review")).toBeHidden();
 await expect(page.locator("#downloadAll")).toBeHidden();
});
test("operational context is required for a spec and its files are clean",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("ТЗ");
 await page.locator("#works").fill("Учебная операция");
 await page.locator("#source").fill("Заказчик: Учебный заказчик\nИсполнитель: Учебный исполнитель\nТехнические требования: Согласовать с ответственным\nСрок: По согласованию\nДата: 01.01.2020\nКритерии приёмки: После проверки");
 await page.locator("#prepare").click();await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("предварительный статус опасностей");
 await expect(page.locator("#results")).toBeHidden();
 await page.locator("#workSite").fill("Учебный объект, зона А");
 await page.locator("#workConditions").fill("Условия для теста, не инструкция");
 await page.locator("#workRisks").selectOption("potential");
 await page.locator("#riskReference").fill("Тестовая запись № 1");
 await page.locator("#generate").click();
 await expect(page.locator("#results")).toBeVisible();
 for(const [name,notice] of [
  ["Скачать Техническое задание.docx","Учебный объект"],
  ["Скачать комплект ZIP","Учебный объект"]
 ]){
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name,exact:true}).click();
  const saved=await download;
  const content=await fs.readFile(await saved.path(),"utf8");expect(content).toContain(notice);expect(content).not.toContain("НЕ ДЛЯ ПРОИЗВОДСТВА РАБОТ");
 }
 const oldButton=await page.getByRole("button",{name:"Скачать Техническое задание.docx",exact:true}).elementHandle();
 await page.locator("#riskReference").fill("");
 await expect(page.locator("#results")).toBeHidden();
 let staleDownloads=0;page.on("download",()=>staleDownloads++);
 await oldButton.evaluate(btn=>btn.click());
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("реквизиты записи");
 expect(staleDownloads).toBe(0);
});
test("estimate packet blocks an unpriced work and malformed or conflicting sums",async({page})=>{
 await page.goto("/document-builder.html");
 const pricing={objects:["Учебный объект"],rows:[{name:"Учебная операция",unit:"шт.",qty:[2],base:100,k:1,reason:"",quotes:[0,1,2].map(i=>({price:100,url:"https://site"+i+".example",detail:"Тест",date:"2020-01-01",confirmed:true}))}],extra:0};
 await page.locator("#files").setInputFiles({name:"estimate.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(pricing))});
 await page.locator("#works").fill("Учебная операция — 2 шт.\nПропущенная операция");
 const source="Заказчик: Учебный заказчик\nИсполнитель: Учебный исполнитель\nНДС: без НДС\nСрок: 5 дней\nОплата: по согласованию\nДата: 01.01.2020";
 await page.locator("#source").fill(source+"\nСтоимость: неясно");
 await page.locator("#prepare").click();
 await expect(page.locator("#prepareStatus")).toContainText("Пропущенная операция (нет строки в смете)");
 await expect(page.locator("#review")).toBeHidden();
 await page.locator("#works").fill("Учебная операция — 2 шт.");
 await page.locator("#prepare").click();await expect(page.locator("#review")).toBeVisible();
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("одной суммой");
 await page.locator("#found>summary").click();
 await page.locator("#doc-amount").fill("200,01 ₽");
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("отличается от итога сметы");
 await page.locator("#doc-amount").fill("200,00 ₽");
 await page.locator("#generate").click();
 await expect(page.locator("#results")).toBeVisible();
});

test("permit, work plan and process card require technical inputs and produce clean DOCX for review",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("Наряд-допуск, ППР, техкарта");
 await page.locator("#works").fill("Учебная операция");
 await page.locator("#source").fill("Исполнитель: Учебная организация\nДата: 01.01.2020\nНомер: 1");
 await page.locator("#prepare").click();
 await expect(page.locator("#chosen")).toContainText("Наряд-допуск");
 await expect(page.locator("#chosen")).toContainText("Проект производства работ");
 await expect(page.locator("#chosen")).toContainText("Технологическая карта");
 await page.locator("#generate").click();await expect(page.locator("#results")).toBeHidden();
 for(const input of await page.locator("#fields textarea").all())await input.fill("Учебное значение "+await input.getAttribute("id"));
 await page.locator("#generate").click();await expect(page.locator("#reviewStatus")).toContainText("объект или зону");
 await page.locator("#workSite").fill("Учебная зона");
 await page.locator("#workConditions").fill("Учебные ограничения");
 await page.locator("#workRisks").selectOption("potential");
 await page.locator("#riskReference").fill("Учебная запись");
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("Погодные условия");
 await expect(page.locator("#results")).toBeHidden();
 await page.locator("#weatherMode").selectOption("unaffected");
 await page.locator("#weatherBasis").fill("Учебное помещение с контролируемой средой");
 await page.locator("#generate").click();
 for(const [name,field] of [["Наряд-допуск","doc-permitMeasures"],["Проект производства работ","doc-pprMeasures"],["Технологическая карта","doc-cardMeasures"]]){
  const d=page.waitForEvent("download");
  await page.getByRole("button",{name:"Скачать "+name+" — на согласование.docx",exact:true}).click();
  const raw=await fs.readFile(await (await d).path(),"utf8");
  expect(raw).toContain(field);expect(raw).toContain("Учебная зона");expect(raw).not.toContain("ПРОЕКТ — НЕ ДЛЯ");
 }
});
test("approved-file packet preserves input bytes and resets confirmation on replacement",async({page})=>{
 await page.goto("/document-builder.html");
 const raw=Buffer.from("%PDF-1.7\nSynthetic signed file bytes\n%%EOF");
 await page.locator("#issuedFiles").setInputFiles({name:"Наряд.pdf",mimeType:"application/pdf",buffer:raw});
 await expect(page.locator("#issuedDownload")).toBeDisabled();
 await page.locator("#issuedPanel").evaluate(el=>el.open=true);
 await page.locator("#issuedConfirm").check();
 const d=page.waitForEvent("download");await page.locator("#issuedDownload").click();
 const zip=await fs.readFile(await (await d).path());
 expect(zip.readUInt32LE(0)).toBe(0x04034b50);
 const offset=30+zip.readUInt16LE(26)+zip.readUInt16LE(28);
 expect(zip.subarray(offset,offset+zip.readUInt32LE(18))).toEqual(raw);
 await page.locator("#issuedFiles").setInputFiles({name:"Техкарта.pdf",mimeType:"application/pdf",buffer:Buffer.from("bad")});
 await expect(page.locator("#issuedConfirm")).not.toBeChecked();
 await page.locator("#issuedConfirm").check();await page.locator("#issuedDownload").click();
 await expect(page.locator("#issuedStatus")).toContainText("Файл не похож на PDF");
});
test("source links distinguish vetted references from missing coverage",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#works").fill("Электросварка\nНесопоставимая операция");
 await page.locator("summary").getByText("ГОСТ, СП и правила по списку работ").click();
 await page.locator("#screenNorms").click();
 const results=page.locator("#builderNorms");
 await expect(results.getByRole("link",{name:"Исходный приказ Минтруда",exact:true})).toHaveAttribute("href","https://mintrud.gov.ru/docs/mintrud/orders/1817");
 await expect(results.getByRole("link",{name:/884н/})).toHaveAttribute("href",/cons_doc_LAW_373153/);
 await expect(page.locator("#builderNorms")).toContainText("пробел реестра, а не отсутствие требований");
});

test("site card restores reviewed fields on the next revision, not old attachments or estimate",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("Техкарта");
 await page.locator("#works").fill("Учебная операция — 2 шт.");
 await page.locator("#source").fill("Исполнитель: Учебная организация\nНомер: 1\nДата: 01.01.2020");
 await page.locator("#workContext").evaluate(el=>el.open=true);
 await page.locator("#workSite").fill("Учебный объект");
 await page.locator("#workConditions").fill("Ограничения учебного объекта");
 await page.locator("#workRisks").selectOption("potential");
 await page.locator("#riskReference").fill("Учебная запись № 1");
 await page.locator("#prepare").click();
 await page.locator("#doc-cardMeasures").fill("Сохранённая мера");
 await page.locator("#objectCard>summary").click();
 const saved=page.waitForEvent("download");await page.locator("#saveCard").click();
 const bytes=await fs.readFile(await (await saved).path());
 expect(JSON.parse(bytes.toString("utf8")).review.cardMeasures).toBe("Сохранённая мера");
 await page.locator("#workSite").fill("Другой объект");
 await page.locator("#estimateSection>summary").click();
 await page.locator("#seedWorks").click();
 await expect(page.locator("#includeEstimate")).toBeChecked();
 await page.locator("#issuedPanel").evaluate(el=>el.open=true);
 await page.locator("#issuedFiles").setInputFiles({name:"Старый.pdf",mimeType:"application/pdf",buffer:Buffer.from("%PDF-1.7 synthetic")});
 await page.locator("#issuedConfirm").check();
 page.once("dialog",d=>d.accept());
 await page.locator("#loadCard").setInputFiles({name:"Карточка объекта.json",mimeType:"application/json",buffer:bytes});
 await expect(page.locator("#cardStatus")).toContainText("Карточка открыта");
 await expect(page.locator("#workSite")).toHaveValue("Учебный объект");
 await expect(page.locator("#workRisks")).toHaveValue("potential");
 await expect(page.locator("#includeEstimate")).not.toBeChecked();
 await expect(page.locator("#issuedConfirm")).not.toBeChecked();
 await expect(page.locator("#issuedFiles")).toHaveValue("");
 await expect(page.locator("#matrix tbody tr").first()).not.toContainText("Учебная операция");
 await page.locator("#prepare").click();
 await expect(page.locator("#doc-cardMeasures")).toHaveValue("Сохранённая мера");
 await expect(page.locator("#doc-executor")).toHaveValue("Учебная организация");
});

test("short query, optional uploads and a real Cyrillic PDF generated on the site",async({page},info)=>{
 await page.route(url=>!["127.0.0.1","localhost"].includes(url.hostname),r=>r.abort());
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("тех");
 await expect(page.locator("#docTypeChoices button")).toHaveCount(2);
 await expect(page.locator("#docTypeChoices")).toContainText("Технологическая карта");
 await page.locator("#task").fill("сч");
 await expect(page.locator("#docTypeChoices button")).toHaveCount(1);
 await page.keyboard.press("Enter");
 await expect(page.locator("#docChoiceStatus")).toContainText("Счёт на оплату");
 await page.locator("#works").fill("Проверка кириллицы и длинного перечня\n"+Array.from({length:60},(_,i)=>"Операция "+(i+1)+" — учебная проверка").join("\n"));
 await page.locator("#source").fill("Заказчик: Учебная организация\nИсполнитель: Учебный исполнитель\nДата: 01.01.2020\nНомер: 27\nСтоимость: 1234,56 ₽\nНДС: без НДС\nРеквизиты для оплаты: Синтетические данные для проверки");
 await expect(page.locator("#files")).toHaveValue("");
 await page.locator("#prepare").click();
 await page.locator("#generate").click();
 const pdf=page.getByRole("button",{name:"Скачать Счёт на оплату.pdf",exact:true});
 await expect(pdf).toBeVisible({timeout:15000});
 const pending=page.waitForEvent("download");await pdf.click();const saved=await pending;
 expect(saved.suggestedFilename()).toBe("Счёт на оплату.pdf");
 const bytes=await fs.readFile(await saved.path());
 expect(bytes.subarray(0,5).toString()).toBe("%PDF-");
 const pages=await page.evaluate(async list=>(await window.PDFLib.PDFDocument.load(new Uint8Array(list))).getPageCount(),Array.from(bytes));
 expect(pages).toBeGreaterThan(1);
 if(process.env.PTO_PDF_CHECK&&info.project.name==="chromium")await fs.writeFile(process.env.PTO_PDF_CHECK,bytes);
});

test("weather compares exact entered limits; a breach blocks technical files",async({page})=>{
 await page.setViewportSize({width:320,height:820});
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("техкарта");
 await page.locator("#works").fill("Учебная операция");
 await page.locator("#source").fill("Исполнитель: Учебная организация\nДата: 01.01.2020\nНомер: 1");
 await page.locator("#prepare").click();
 for(const input of await page.locator("#fields textarea").all())await input.fill("Учебное значение "+await input.getAttribute("id"));
 await page.locator("#workContext").evaluate(el=>el.open=true);
 await page.locator("#workSite").fill("Учебный объект");
 await page.locator("#workConditions").fill("Учебные ограничения");
 await page.locator("#workRisks").selectOption("potential");
 await page.locator("#riskReference").fill("Учебная запись № 1");
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("зависит ли работа");
 await page.locator("#weatherMode").selectOption("dependent");
 await page.locator("#weatherKind").selectOption("observed");
 await page.locator("#weatherPhenomena").selectOption("not-observed");
 for(const [id,value] of Object.entries({weatherBasis:"Учебные ограничения, раздел 1",weatherSource:"Учебный замер",weatherStart:"2020-01-01T10:00",weatherEnd:"2020-01-01T17:00",weatherOffset:"+03:00",weatherChecked:"2020-01-01T09:00",weatherGust:"9,26",weatherMaxGust:"9,25",weatherTemp:"-5",weatherMinTemp:"-10",weatherVisibility:"1000",weatherEvents:"Сверены по учебному источнику"}))await page.locator("#"+id).fill(value);
 await page.locator("#weatherCheck").click();await expect(page.locator("#weatherStatus")).toContainText("вне введённого предела");
 await page.locator("#generate").click();await expect(page.locator("#reviewStatus")).toContainText("вне введённых пределов");
 await expect(page.locator("#results")).toBeHidden();
 await page.locator("#weatherGust").fill("9,25");
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("допустимо ли значение ровно на пороге");
 await expect(page.locator("#results")).toBeHidden();
 await page.locator("#weatherGustBoundary").selectOption("strict");
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("вне введённых пределов");
 await expect(page.locator("#results")).toBeHidden();
 await page.locator("#weatherGustBoundary").selectOption("inclusive");
 await page.locator("#weatherCheck").click();await expect(page.locator("#weatherStatus")).toContainText("нужна ручная сверка");
 await page.locator("#generate").click();await expect(page.locator("#results")).toBeVisible();
 await expect(page.locator("#preview")).toContainText("Учебный замер");
 await expect(page.locator("#preview")).toContainText("не более 9,25 м/с");
 await expect(page.locator("#preview")).not.toContainText("предел: не задан");
 await page.locator("#weatherSource").fill("");
 await expect(page.locator("#results")).toBeHidden();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(322);
});

test("commercial offer rejects screenshot placeholders and exports a structured priced table",async({page},info)=>{
 await page.route(url=>!["127.0.0.1","localhost"].includes(url.hostname),r=>r.abort());
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("кп");
 await expect(page.locator("#docChoiceStatus")).toContainText("Коммерческое предложение");
 await page.locator("#works").fill("Монтаж — 3 шт.");
 const rest="\nНДС: без НДС\nСрок: 5 дней\nОплата: после согласования";
 await page.locator("#source").fill("Заказчик: 123\nИсполнитель: 132\nДата: 123\nСтоимость: 1234 руб."+rest);
 await page.locator("#prepare").click();await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("настоящую дату");
 await expect(page.locator("#results")).toBeHidden();
 await page.locator("#source").fill("Заказчик: ООО Учебный заказчик\nИсполнитель: ООО Учебный исполнитель\nДата: 01.01.2020"+rest);
 await page.locator("#quickEstimate").click();
 await expect(page.locator("#estimateSection")).toHaveAttribute("open","");
 await page.locator("#pricingMode").selectOption("entered");
 await page.locator("#enteredBasis").fill("Учебный прайс");
 await page.getByLabel("Исходная расценка",{exact:true}).fill("123.45");
 await expect(page.locator("#summary")).toContainText("370,35");
 await page.locator("#prepare").click();await page.locator("#generate").click();
 await expect(page.locator("#preview table")).toHaveCount(2);
 for(const ext of ["docx","pdf"]){
  const button=page.getByRole("button",{name:"Скачать Коммерческое предложение."+ext,exact:true});
  await expect(button).toBeVisible({timeout:15000});
  const pending=page.waitForEvent("download");await button.click();const saved=await pending;
  const bytes=await fs.readFile(await saved.path());
  if(ext==="docx"){
   expect(bytes.toString("utf8")).toContain("<w:tbl>");
   expect(bytes.toString("utf8")).toContain("370,35");
   expect(bytes.toString("utf8")).not.toMatch(/Дата: 123|Учебный прайс|НЕ ДЛЯ ПРОИЗВОДСТВА РАБОТ|w:comment/);
  }else expect(bytes.subarray(0,5).toString()).toBe("%PDF-");
  if(process.env.PTO_OFFER_CHECK&&info.project.name==="chromium")await fs.writeFile(process.env.PTO_OFFER_CHECK+"."+ext,bytes);
 }
});

test("norms distinguish original order, amended text and applicability",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/document-builder.html");
 const works=page.getByLabel("Вид работ или перечень работ");
 await works.fill("Работы в замкнутом пространстве\nРазгрузка груза\nМонтаж наружного освещения");
 await page.locator("summary").filter({hasText:"ГОСТ, СП и правила по списку работ"}).click();
 await page.getByLabel("Дата работ (для сверки редакции, необязательно)").fill("2027-09-01");
 await page.locator("#screenNorms").click();
 const list=page.locator("#builderNorms");
 const confined=list.locator("section").filter({has:page.getByRole("heading",{name:"Работы в замкнутом пространстве",exact:true})});
 await expect(confined).toContainText("Применимость к объекту не подтверждена");
 await expect(confined).toContainText("01.09.2031");
 await expect(confined.getByRole("link",{name:"Редакция приказа",exact:true})).toHaveAttribute("href",/cons_doc_LAW_373156/);
 await expect(confined.getByRole("link",{name:"Исходный приказ Минтруда",exact:true})).toHaveAttribute("href",/orders\/1810$/);
 await expect(confined.getByRole("link",{name:"Изменения № 287н",exact:true})).toHaveAttribute("href",/cons_doc_LAW_506657/);
 await expect(list).toContainText("01.09.2027");
 await expect(confined).toContainText("Дата внутри срока по найденной редакции");
 await expect(list).toContainText("Дата работ на границе срока или позже");
 await expect(list.getByRole("link",{name:/ПУЭ, глава 6\.3/})).toHaveCount(1);
 await works.fill("Несопоставимая операция");
 await expect(list.locator("li")).toHaveCount(0);
 await page.locator("#screenNorms").click();
 await expect(list).toContainText("Совпадений нет. Это пробел реестра, а не отсутствие требований.");
});

test("official standards separate base dates from amendments and flag conflicting predecessor",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#works").fill("СОУЭ\nМонтаж СКУД");
 await page.locator("summary").getByText("ГОСТ, СП и правила по списку работ").click();
 await page.locator("#normWorkDate").fill("2026-05-31");
 await page.locator("#screenNorms").click();
 const list=page.locator("#builderNorms");
 await expect(list.getByText("Дата работ раньше введения этого документа.",{exact:false})).toHaveCount(2);
 await expect(list).toContainText("приказ № 1263 отдельно отменяет");
 await expect(list).toContainText("изменений и поправок — 1");
 await expect(list.locator('a[href*="e42fa0c7"]')).toHaveText("Изменение № 1 с 01.02.2025");
 await page.locator("#normWorkDate").fill("2026-07-01");
 await expect(list.locator("li")).toHaveCount(0);
 await page.locator("#screenNorms").click();
 await expect(list.getByText("Дата работ раньше введения этого документа.",{exact:false})).toHaveCount(0);
 await expect(list).toContainText("более поздних — 1");
});

test("selected PPR exposes its standard without classifying the operation",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("ппр");
 await page.locator("#task").press("Enter");
 await page.locator("#works").fill("Учебная операция");
 await page.locator("summary").getByText("ГОСТ, СП и правила по списку работ").click();
 await page.locator("#screenNorms").click();
 const list=page.locator("#builderNorms");
 await expect(list.getByRole("link",{name:"СП 48.13330.2019",exact:true})).toHaveCount(1);
 await expect(list).toContainText("это подсказка к форме, не подтверждение применимости",{ignoreCase:true});
 await expect(list).toContainText("пробел реестра");
});


test("one-line document request, optional files and reusable requisites without overwriting",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/document-builder.html");
 await expect(page.locator("#issuedConfirm")).toBeHidden();
 const query=page.locator("#task"),work=page.locator("#works"),source=page.locator("#source");
 await query.fill("кп Монтаж кабеля");
 await expect(page.locator("#docTypeChoices button")).toHaveCount(1);
 await query.press("Enter");
 await expect(work).toHaveValue("Монтаж кабеля");
 const first="Заказчик: ООО Учебный заказчик\nИсполнитель: ООО Учебный исполнитель\n";
 const rest="Стоимость: 123,45 руб.\nНДС: без НДС\nСрок: 5 дней\nОплата: после согласования\nДата: 09.12.2026";
 await source.fill(first+rest);
 await page.locator("#prepare").click();
 await page.locator("#rememberParties").click();
 await expect(page.locator("#partyStatus")).toContainText("до закрытия страницы");
 await page.locator("#generate").click();
 await expect(page.locator("#downloads button")).toHaveCount(2);
 await query.fill("кп Замена светильников");
 await query.press("Enter");
 await expect(work).toHaveValue("Монтаж кабеля");
 await work.fill("Замена светильников");
 await source.fill("Заказчик: ООО Новый заказчик\n"+rest);
 await page.locator("#prepare").click();
 await expect(page.locator("#doc-customer")).toHaveValue("ООО Новый заказчик");
 await expect(page.locator("#doc-executor")).toHaveValue("ООО Учебный исполнитель");
 await page.locator("#generate").click();
 await expect(page.locator("#results")).toBeVisible();
 await expect(page.locator("#preview")).toContainText("Замена светильников");
 await expect(page.locator("#preview")).not.toContainText("Монтаж кабеля");
 await page.locator("#forgetParties").click();
 await page.locator("#prepare").click();
 await expect(page.locator("#doc-executor")).toHaveValue("");
 await expect(page.locator("#results")).toBeHidden();
});


test('quick estimate uses inline requested work, does not duplicate or overwrite rows',async({page})=>{
 await page.route(url=>url.hostname!=="127.0.0.1",r=>r.abort());
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("кп монтаж СКУД");
 await page.locator("#quickEstimate").click();
 await expect(page.locator("#includeEstimate")).toBeChecked();
 await expect(page.getByLabel("Наименование работы",{exact:true})).toHaveValue("монтаж СКУД");
 await page.getByLabel("Исходная расценка",{exact:true}).fill("123.45");
 await page.locator("#quickEstimate").click();
 await expect(page.locator("#matrix tbody tr")).toHaveCount(1);
 await expect(page.getByLabel("Исходная расценка",{exact:true})).toHaveValue("123.45");
 await expect(page.locator("#matrixStatus")).toContainText("Введённые данные сохранены");
});

test('quick estimate with no work gives a useful message without including a blank estimate',async({page})=>{
 await page.route(url=>url.hostname!=="127.0.0.1",r=>r.abort());
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("кп");
 await page.locator("#quickEstimate").click();
 await expect(page.locator("#includeEstimate")).not.toBeChecked();
 await expect(page.locator("#works")).toBeFocused();
 await expect(page.locator("#prepareStatus")).toContainText("Сначала впишите виды работ");
});

test('смета сохраняет одноимённые строки, объёмы и цены при повторном переносе',async({page})=>{
 await page.route(url=>url.hostname!=="127.0.0.1",r=>r.abort());
 await page.goto("/document-builder.html");
 await page.locator("#works").fill("Прокладка кабеля — 3 м\nПрокладка кабеля — 4,5 м\nПрокладка кабеля — 3 м");
 await page.locator("#quickEstimate").click();
 const rows=page.locator("#matrix tbody tr");
 await expect(rows).toHaveCount(3);
 await expect(page.locator("#qty0_0")).toHaveText("3");
 await expect(page.locator("#qty1_0")).toHaveText("4.5");
 await expect(page.locator("#qty2_0")).toHaveText("3");
 await page.locator("#pricingMode").selectOption("entered");
 await page.locator("#enteredBasis").fill("Прайс подрядчика");
 await page.getByLabel("Исходная расценка",{exact:true}).fill("10.50");
 await expect(page.locator("#sum0")).toHaveText("31,5");
 await page.locator("#quickEstimate").click();
 await expect(rows).toHaveCount(3);
 await expect(page.getByLabel("Исходная расценка",{exact:true})).toHaveValue("10.50");
 for(const i of [1,2]){
  await rows.nth(i).getByRole("button",{name:"Открыть",exact:true}).click();
  await page.getByLabel("Исходная расценка",{exact:true}).fill("10.50");
 }
 await expect(page.locator("#summary")).toContainText("Итого: 110,25 ₽");
 const saving=page.waitForEvent("download");
 await page.locator("#save").click();
 const saved=await fs.readFile(await (await saving).path());
 await page.reload();
 await page.locator("#load").setInputFiles({name:"estimate.json",mimeType:"application/json",buffer:saved});
 await expect(rows).toHaveCount(3);
 await page.locator("#works").fill("Прокладка кабеля — 3 м\nПрокладка кабеля — 4,5 м\nПрокладка кабеля — 3 м");
 await page.locator("#quickEstimate").click();
 await expect(rows).toHaveCount(3);
 await expect(page.locator("#summary")).toContainText("Итого: 110,25 ₽");
 const exporting=page.waitForEvent("download");
 await page.locator("#customerXlsx").click();
 expect(await fs.readFile(await (await exporting).path(),"utf8")).toContain("<v>110.25</v>");
});

test('смета без единицы измерения не показывает сумму как готовый итог',async({page})=>{
 await page.route(url=>url.hostname!=="127.0.0.1",r=>r.abort());
 await page.goto("/document-builder.html#estimateSection");
 await page.locator("#pricingMode").selectOption("entered");
 await page.locator("#enteredBasis").fill("Прайс подрядчика");
 await page.getByLabel("Наименование работы",{exact:true}).fill("Монтаж");
 await page.getByLabel("Объём Объект 1",{exact:true}).fill("2");
 await page.getByLabel("Исходная расценка",{exact:true}).fill("12.34");
 await expect(page.locator("#summary")).toContainText("Без названия или единицы: 1");
 await expect(page.locator("#summary")).toContainText("Итого: не рассчитано");
 await page.getByLabel("Единица измерения",{exact:true}).fill("шт.");
 await expect(page.locator("#summary")).toContainText("Итого: 24,68 ₽");
});

test("cost-estimate sources distinguish the November FSNB update from applicability",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#works").fill("Монтаж СКУД\nМонтаж наружного освещения");
 await page.locator("summary").getByText("ГОСТ, СП и правила по списку работ").click();
 const list=page.locator("#builderNorms");
 await page.locator("#normWorkDate").fill("2026-11-24");
 await page.locator("#screenNorms").click();
 await expect(list.getByRole("link",{name:"Приказ № 727/пр",exact:true})).toHaveCount(1);
 await expect(list.getByRole("link",{name:"Федеральный реестр сметных нормативов",exact:true})).toHaveAttribute("href","https://fgiscs.minstroyrf.ru/frsn/fsnb");
 await expect(list).toContainText("действовавшую на дату работ");
 await page.locator("#normWorkDate").fill("2026-11-25");
 await expect(list.getByRole("link",{name:"Приказ № 727/пр",exact:true})).toHaveCount(0);
 await page.locator("#screenNorms").click();
 await expect(list).toContainText("с учётом приказа № 727/пр и последующих изменений");
 await expect(list).toContainText("Применимость к объекту не подтверждена");
 await page.locator("#works").fill("Электросварка");
 await page.locator("#screenNorms").click();
 await expect(list.getByRole("link",{name:"Приказ № 727/пр",exact:true})).toHaveCount(0);
});

test("SPDS lookup preserves edition and correction dates without auto-classification",async({page})=>{
 await page.goto("/document-builder.html");
 await page.locator("#works").fill("Проверка рабочей документации");
 await page.locator("summary").getByText("ГОСТ, СП и правила по списку работ").click();
 const list=page.locator("#builderNorms");
 await page.locator("#normWorkDate").fill("2026-03-31");
 await page.locator("#screenNorms").click();
 await expect(list.getByRole("link",{name:/ГОСТ Р 21\.101-2026/})).toHaveAttribute("href","https://protect.gost.ru/gost/details/17bc12e8-6579-4145-b141-56855e772e7f");
 await expect(list).toContainText("Дата работ раньше введения этого документа");
 await page.locator("#normWorkDate").fill("2026-04-01");
 await page.locator("#screenNorms").click();
 await expect(list).toContainText("изменений и поправок — 0, более поздних — 1");
 await page.locator("#normWorkDate").fill("2026-08-27");
 await page.locator("#screenNorms").click();
 await expect(list).toContainText("изменений и поправок — 1");
 await expect(list).toContainText("ГОСТ Р 21.101-2020");
 await page.locator("#works").fill("Монтаж видеокамер");
 await page.locator("#screenNorms").click();
 await expect(list.getByRole("link",{name:/ГОСТ Р 21\.101-2026/})).toHaveCount(0);
});

test("changing the object invalidates old site conditions and weather and leaves the first click usable",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("Техкарта");
 await page.locator("#works").fill("Учебная операция");
 await page.locator("#source").fill("Исполнитель: Учебная организация\nНомер: 1\nДата: 01.01.2020");
 await page.locator("#prepare").click();
 for(const input of await page.locator("#fields textarea").all())await input.fill("Учебное значение "+await input.getAttribute("id"));
 await page.locator("#workContext").evaluate(el=>el.open=true);
 await page.locator("#workSite").fill("Объект А");
 await page.locator("#workConditions").fill("Условия первого объекта");
 await page.locator("#workRisks").selectOption("potential");
 await page.locator("#riskReference").fill("Запись первого объекта");
 await page.locator("#weatherPanel").evaluate(el=>el.open=true);
 await page.locator("#weatherMode").selectOption("unaffected");
 await page.locator("#weatherBasis").fill("Обоснование для первого объекта");
 await page.locator("#generate").click();
 await expect(page.locator("#results")).toBeVisible();
 await page.locator("#workSite").fill("Объект Б");
 await expect(page.locator("#workSite")).toBeFocused();
 await expect(page.locator("#siteContextStatus")).toContainText("сброшены");
 await expect(page.locator("#weatherMode")).toHaveValue("");
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("условия и ограничения");
 await expect(page.locator("#results")).toBeHidden();
 await expect(page.locator("#workRisks")).toHaveValue("");
 await expect(page.locator("#riskReference")).toHaveValue("");
 await expect(page.locator("#weatherMode")).toHaveValue("");
 await expect(page.locator("#weatherBasis")).toHaveValue("");
 await expect(page.locator("#doc-executor")).toHaveValue("Учебная организация");
 await page.locator("#workConditions").fill("Условия второго объекта");
 await page.locator("#workRisks").selectOption("potential");
 await page.locator("#riskReference").fill("Запись второго объекта");
 await page.locator("#generate").click();
 await expect(page.locator("#reviewStatus")).toContainText("Погодные условия");
 await expect(page.locator("#results")).toBeHidden();
 await page.locator("#weatherMode").selectOption("unaffected");
 await page.locator("#weatherBasis").fill("Обоснование для второго объекта");
 await page.locator("#generate").click();
 await expect(page.locator("#results")).toBeVisible();
 await expect(page.locator("#preview")).toContainText("Объект Б");
 await expect(page.locator("#preview")).not.toContainText("первого объекта");
});
