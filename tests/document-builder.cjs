const assert=require("node:assert/strict");const api=require("../document-builder-core.js");const calc=require("../estimate-matrix-core.js");
assert.deepEqual(api.selected("договор на монтаж, акт, КП"),["contract","act","offer"]);
assert.deepEqual(api.selected("неизвестный документ"),[]);
const parsed=api.mergeSources("КП на монтаж",[{name:"text",text:"Заказчик:\nООО Тест\nИНН 0000000000\nСтоимость: 1000 руб.\nНДС: не указан\nСрок: 5 дней\nОплата: по согласованию\nДата: 01.01.2020"},{name:"card.txt",text:"ООО Другой\nИНН 1111111111"}]);
assert.equal(parsed.data.customer,"ООО Тест\nИНН 0000000000");assert.equal(parsed.data.subject,"монтаж");assert.deepEqual(parsed.unassigned.map(x=>x.text),["ООО Другой\nИНН 1111111111"]);assert.ok(api.missing(["offer"],parsed.data).includes("executor"));
assert.throws(()=>api.docx("offer",parsed.data));
parsed.data.executor="ООО А & Б <тест>";const bytes=api.docx("offer",parsed.data);const str=Buffer.from(bytes).toString("utf8");assert.equal(Buffer.from(bytes).readUInt32LE(0),0x04034b50);assert.ok(str.includes("word/document.xml"));assert.ok(str.includes("ООО А &amp; Б &lt;тест&gt;"));assert.ok(!str.includes("undefined"));
const pack=api.zip({"КП.docx":bytes,"Письмо.docx":bytes});assert.equal(Buffer.from(pack).readUInt32LE(0),0x04034b50);
const conflict=api.mergeSources("КП",[{name:"a",text:"Заказчик: А"},{name:"b",text:"Заказчик: Б"}]);assert.ok(conflict.conflicts.includes("customer"));assert.ok(api.missing(["offer"],conflict.data,conflict.conflicts).includes("customer"));
const project={objects:["Объект"],rows:[{name:"Монтаж",unit:"шт.",qty:[2],base:100,k:1,reason:"",quotes:[0,1,2].map(i=>({price:100,url:"https://site"+i+".example",detail:"Synthetic",date:"2020-01-01",confirmed:true}))}],extra:0};
assert.equal(api.fromEstimate(project,calc).total,200);assert.throws(()=>api.fromEstimate({...project,rows:[{...project.rows[0],quotes:[]}]},calc));console.log("PASS document-builder: selection, conflict handling, source attribution, ZIP and DOCX escaping, estimate transfer");

assert.deepEqual(api.selected("", "Монтаж СКУД"),["offer"]);
assert.deepEqual(api.selected("договор, акт","Монтаж СКУД"),["contract","act"]);
assert.deepEqual(api.selected("неизвестный документ","Монтаж СКУД"),[]);
assert.deepEqual(api.workLines("Монтаж СКУД — 10 точек\r\n\nПрокладка кабеля — 120 м"),["Монтаж СКУД — 10 точек","Прокладка кабеля — 120 м"]);
const scope=api.applyWorks({subject:"Монтаж СКУД"},"монтаж СКУД\nПрокладка кабеля — 120 м\nПусконаладка");
assert.equal(scope.subject,"Монтаж СКУД\nПрокладка кабеля — 120 м\nПусконаладка");
const multi=api.docx("offer",{...parsed.data,subject:scope.subject});
assert.ok(Buffer.from(multi).toString("utf8").includes("Прокладка кабеля — 120 м"));
assert.ok(Buffer.from(multi).toString("utf8").includes("Пусконаладка"));
console.log("PASS work-only request and multiline scope transfer");

assert.deepEqual(api.selected("КП, наряд-допуск, ППР и техкарта"),["offer","permit","ppr","techCard"]);
assert.deepEqual(api.selected("проект производства работ и технологическую карту"),["ppr","techCard"]);
for(const request of ["КП и инструкции по охране труда","разрешение на начало работ"])
 assert.throws(()=>api.checkTask(request),/не утверждает разрешения/);
assert.doesNotThrow(()=>api.checkTask("договор и ТЗ"));
assert.equal(api.amountCents("1 234,50 ₽"),123450n);
assert.equal(api.amountCents("1234.5 руб."),123450n);
assert.equal(api.amountCents("0,01 RUB"),1n);
for(const value of ["пять", "1000 + НДС","1 23", "1.000,00","1000,001","1e3","1000–2000",""])
 assert.equal(api.amountCents(value),null);
assert.throws(()=>api.checkAmount(["offer"],{amount:"1 000,01 ₽"},{total:1000}),/отличается/);
assert.throws(()=>api.checkAmount(["invoice"],{amount:"из сметы"},{total:1000}),/одной суммой/);
assert.doesNotThrow(()=>api.checkAmount(["offer"],{amount:"1 000,00 руб."},{total:1000}));
const rows=[{name:"Монтаж СКУД",unit:"шт.",qty:[6,4]},{name:"Прокладка кабеля",unit:"м",qty:["0.1","0.2"]}];
assert.deepEqual(api.scopeGaps("монтаж скуд — 10 шт\nПрокладка кабеля — 0,3 м",rows),[]);
assert.match(api.scopeGaps("Прокладка кабеля — 0,3 км",rows)[0].reason,/единица/);
assert.match(api.scopeGaps("Монтаж СКУД — 11 шт.",rows)[0].reason,/объём/);
assert.match(api.scopeGaps("Монтаж СКУД",[...rows,rows[0]])[0].reason,/несколько/);
assert.deepEqual(api.scopeGaps("Монтаж СКУД\nНаладка",rows).map(g=>g.line),["Наладка"]);
const safety={site:"Учебный объект",conditions:"Учебные ограничения",risks:"potential",reference:"Учебная запись № 1"};
for(const id of ["contract","act","spec","permit","ppr","techCard"]){
 assert.equal(api.safetyGaps([id],{}).length,4);
 assert.equal(api.safetyGaps([id],{...safety,risks:""}).length,1);
 assert.deepEqual(api.safetyGaps([id],safety),[]);
}
assert.deepEqual(api.safetyGaps(["offer"],{}),[]);
assert.equal(api.paragraphs("offer",parsed.data)[0].text,"Коммерческое предложение");
console.log("PASS document-builder safety: draft versus issued, exact money, scope reconciliation and draft boundary");
const meteo={mode:"unaffected",basis:"Учебная закрытая площадка"};
const spec={customer:"Учебный",executor:"Учебный",subject:"Учебная операция",requirements:"На проверку",period:"Не согласовано",date:"01.01.2020",acceptance:"После проверки"};
assert.throws(()=>api.docx("spec",spec),/Не заполнены исходные/);
assert.match(Buffer.from(api.docx("spec",spec,{safety,weather:meteo})).toString("utf8"),/Учебная запись № 1/);
assert.throws(()=>api.docx("offer",{...parsed.data,amount:"примерно 1000"}),/одной суммой/);

for(const id of api.technicalIds){
 const type=api.types.find(t=>t[0]===id);
 const data={...Object.fromEntries(type[3].map(key=>[key,"Учебные данные: "+key])),date:"01.01.2020"};
 assert.throws(()=>api.docx(id,data),/Не заполнены исходные/);
 const exported=Buffer.from(api.docx(id,data,{safety,weather:meteo})).toString("utf8");
 assert.ok(!exported.includes("НЕ ДЛЯ ПРОИЗВОДСТВА РАБОТ"));
 for(const key of type[3])assert.ok(exported.includes(data[key]),id+":"+key);
}
assert.equal(api.transferName("Наряд утверждён.pdf"),"Наряд утверждён.pdf");
for(const name of ["../file.pdf", "folder\\file.pdf", "con.pdf", "file.exe", ".folder.pdf"])assert.throws(()=>api.transferName(name));
assert.doesNotThrow(()=>api.verifyTransfer("test.pdf",Buffer.from("%PDF-1.7")));
assert.throws(()=>api.verifyTransfer("test.pdf",Buffer.from("fake")));
const savedCard=api.objectCard({works:"Учебная операция",workRisks:"potential",source:"Исполнитель: Учебный"}, {cardMeasures:"Учебная запись",notAllowed:"ignored"});
const reopened=api.readCard(JSON.stringify(savedCard));
assert.equal(reopened.input.workRisks,"potential");
assert.equal(reopened.review.cardMeasures,"Учебная запись");
assert.equal(reopened.review.notAllowed,undefined);
assert.throws(()=>api.readCard('{"kind":"enjigirling-pto-object","version":2}'));
assert.throws(()=>api.objectCard({workRisks:"approved"},{}));
assert.throws(()=>api.objectCard({workSite:"x".repeat(501)},{}));
const imported=api.mergeSources("",[{name:"new.txt",text:"Исполнитель: Новый"}]);
api.mergeCardReview(imported,{executor:"Сохранённый"});
assert.deepEqual(imported.conflicts,["executor"]);
assert.equal(imported.unassigned[0].conflictKey,"executor");
assert.deepEqual(api.suggestions("дог").map(([id])=>id),["contract"]);
assert.deepEqual(api.suggestions("тех").map(([id])=>id),["spec","techCard"]);
assert.deepEqual(api.suggestions("сче").map(([id])=>id),["invoice"]);
assert.equal(api.suggestions("").length,api.types.length);
assert.deepEqual(api.quickRequest("кп Монтаж"),{id:"offer",work:"Монтаж"});
assert.deepEqual(api.quickRequest("нар высота"),{id:"permit",work:"высота"});
assert.equal(api.quickRequest("КП и акт"),null);
assert.equal(api.quickRequest("КП: разрешение на начало работ"),null);


const weather=require("../document-builder-weather.js");
const wx={mode:"dependent",basis:"Учебные пределы",kind:"forecast",source:"Учебный прогноз",start:"2026-12-10T10:00",end:"2026-12-10T17:00",offset:"+03:00",checked:"2026-12-09T15:00",gust:"9,25",maxGust:"9.25",temp:"−5",minTemp:"-10",visibility:"1000",minVisibility:"",phenomena:"not-observed",events:"Сверены по источнику; учебный пример"};
const now=Date.parse("2026-12-09T13:00:00Z");
assert.equal(weather.review(wx,now).state,"incomplete");
assert.equal(weather.review({...wx,gustBoundary:"strict"},now).state,"exceeded");
const allowed=weather.review({...wx,gustBoundary:"inclusive"},now);
assert.equal(allowed.state,"recorded");
assert.match(weather.describe({...wx,gustBoundary:"inclusive"},allowed),/не более 9,25 м\/с/);
for(const [limit,field,boundary,value] of [
 ["maxGust","gust","gustBoundary","9,25"],
 ["minTemp","temp","tempBoundary","−5"],
 ["minVisibility","visibility","visibilityBoundary","1000"]
]){
 const input={...wx,gust:"9", [limit]:value,[field]:value};
 assert.equal(weather.review(input,now).state,"incomplete");
 assert.equal(weather.review({...input,[boundary]:"strict"},now).state,"exceeded");
 assert.equal(weather.review({...input,[boundary]:"inclusive"},now).state,"recorded");
}
wx.gustBoundary="inclusive";
assert.match(weather.review(wx,now).rows[2].status,/ручная/);
assert.equal(weather.review({...wx,gust:"9,26"},now).state,"exceeded");
assert.equal(weather.review({...wx,minTemp:"-4"},now).state,"exceeded");
assert.equal(weather.review({...wx,visibility:"0",minVisibility:"1"},now).state,"exceeded");
for(const changes of [{gust:""},{temp:"NaN"},{source:""},{basis:""},{offset:"+15:00"},{offset:"+14:05"},{end:"2026-02-31T12:00"},{checked:"2026-12-10T19:00"},{phenomena:""},{mode:""},{maxGust:"",minTemp:""}])
 assert.equal(weather.review({...wx,...changes},now).state,"incomplete");
assert.equal(weather.review(wx,Date.parse("2026-12-11T00:00:00Z")).state,"incomplete");
assert.equal(weather.requireRecord(["offer"],{}),null);
assert.throws(()=>weather.requireRecord(["permit"],{}),/Погодные условия/);
assert.doesNotThrow(()=>api.docx("spec",spec,{safety,weather:{}}));

assert.equal(api.formatDate("2024-02-29"),"29.02.2024");
for(const date of ["123","2025-02-29","31.04.2026","01/02/2026"])assert.throws(()=>api.formatDate(date),/дату документа/);
assert.throws(()=>api.validateDocument({customer:"123",date:"01.01.2020"}),/Одних цифр/);
const offer=api.paragraphs("offer",parsed.data);
assert.ok(offer.some(p=>p.table&&p.header.join("/")=="Кому/От кого"));
assert.ok(offer.some(p=>p.table&&p.header[1]=="Работа / услуга"));
assert.match(Buffer.from(api.docx("offer",parsed.data)).toString("utf8"),/<w:tbl>/);
const entered={...project,pricingMode:"entered",enteredBasis:"Учебный договор № 1",rows:[{...project.rows[0],base:"123.45",qty:[3],quotes:[]}]};
assert.equal(api.fromEstimate(entered,calc).total,370.35);
assert.throws(()=>api.fromEstimate({...entered,enteredBasis:""},calc),/источник цены/);
assert.throws(()=>api.fromEstimate({...entered,extra:1},calc),/надбавки/);
