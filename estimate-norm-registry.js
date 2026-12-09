(function(root){"use strict";
const records=[
  {
    "id": "access",
    "title": "ГОСТ Р 51241-2008",
    "group": "ГОСТ",
    "pattern": "скуд|контрол.*доступ|считывател|турникет|электрозам",
    "url": "https://protect.gost.ru/gost/details/b6aab7df-fac3-40d3-8c34-42e037e737c5",
    "scope": "Классификация, требования к устройствам СКУД и испытания; изменение № 1.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "video",
    "title": "ГОСТ Р 51558-2014",
    "group": "ГОСТ",
    "pattern": "видеонаблюд|видеокамер|камер.*охран|охран.*камер|монтаж камер",
    "url": "https://protect.gost.ru/gost/details/7aa15ac5-0bcc-49e3-b9c3-0a9f25447a8e",
    "scope": "Охранные телевизионные системы; изменение № 1.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "electric",
    "title": "СП 76.13330.2016",
    "group": "СП",
    "pattern": "силов.*кабел|электромонтаж|электропровод|заземлен|освещен|электрооборуд|электр.*налад",
    "url": "https://protect.gost.ru/sp/details/e7468d76-0b61-4d89-b386-c3b2682caee5",
    "scope": "Монтаж и наладка электротехнических устройств в пределах области применения.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "earth",
    "title": "ГОСТ Р 50571.5.54-2024",
    "group": "ГОСТ",
    "pattern": "заземлен|защитн.*проводник|уравниван.*потенциал",
    "url": "https://protect.gost.ru/gost/details/45fc74f0-6fce-4163-8982-f2a89c8d1792",
    "scope": "Низковольтные электроустановки: заземление и защитные проводники.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "fire",
    "title": "СП 484.1311500.2020",
    "group": "СП",
    "pattern": "пожарн.*сигнализац|(^|\\s)спс(\\s|$)",
    "url": "https://protect.gost.ru/sp/details/e891a0d8-5003-42a3-8b86-682f26c69f6d",
    "scope": "Проектирование пожарной сигнализации и автоматики; изменение № 1.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "bridge",
    "title": "СП 46.13330.2012",
    "group": "СП",
    "pattern": "мостов.*сооружен|строительств.*мост|ремонт.*мост|пролетн.*строен",
    "url": "https://protect.gost.ru/sp/details/9b61b384-f44e-497e-aa3e-1832c75ddbb2",
    "scope": "Производство и приемка работ по сооружению и ремонту постоянных мостов и труб; не общий норматив монтажа на мосту.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "method",
    "title": "421/пр",
    "group": "Методика",
    "pattern": ".+",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_362957/",
    "scope": "Методика сметной стоимости; редакция, указанная в открытом оглавлении: 30.01.2026. Коммерческие коэффициенты отдельно.",
    "status": "contents",
    "reviewed": "2026-12-09"
  },
  {
    "id": "winter",
    "title": "325/пр",
    "group": "Методика",
    "pattern": "зимн|мороз|зима|отрицательн.*температур",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_391837/6eaefe5dd2381c6144513da73cab01bb582005e5/",
    "scope": "Раздел II, редакция 30.03.2026. Страница идентифицирована, полный текст ограничен расписанием доступа; коэффициент не извлечен.",
    "status": "restricted",
    "reviewed": "2026-12-09"
  },
  {
    "id": "height",
    "title": "782н",
    "group": "Охрана труда",
    "pattern": "высот|мачт|канатн|над водой",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_371453/57cf502ba1b1b7847e4b21a6014b65c4576cd503/",
    "scope": "Раздел I, п. 3: классификация по риску падения; п. 7: наряд-допуск для работ с высоким риском и отдельных условий. Не коэффициент цены.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "electricsafety",
    "title": "903н",
    "group": "Охрана труда",
    "pattern": "электроустанов|электромонтаж|заземлен|силов.*кабел",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_372952/",
    "scope": "Разделы II, IX–XVI, XXXVII, XLVII: допуск, подготовка места, кабельные линии и работы в действующих электроустановках; оглавление редакции 29.04.2025.",
    "status": "contents",
    "reviewed": "2026-12-09"
  },
  {
    "id": "accessguide",
    "title": "Р 064-2024",
    "group": "Рекомендации",
    "pattern": "скуд|контрол.*доступ|считывател|турникет|электрозам",
    "url": "https://rags.ru/documents/prod/metodicheskie-rekomendacii/1/r.html",
    "scope": "Рекомендации Росгвардии: разделы 2, 3, 5, 6, 7 — устройства, требования, проектирование, размещение и ввод СКУД в эксплуатацию. Оглавление сверено по копии.",
    "status": "contents",
    "reviewed": "2026-12-09"
  },
  {
    "id": "evac",
    "title": "СП 1.13130.2020",
    "group": "СП",
    "pattern": "скуд|электрозам|турникет|эвакуац|соуэ",
    "url": "https://protect.gost.ru/sp/details/9fdcb635-708c-4c67-81a7-83e6baad9ab3",
    "scope": "Требования к эвакуационным путям и выходам, в том числе при размещении устройств контроля доступа на этих путях. Изменения № 1–3.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "voice",
    "title": "СП 3.13130.2026",
    "group": "СП",
    "pattern": "соуэ|оповещен.*пожар|речев.*оповещ",
    "url": "https://protect.gost.ru/sp/details/adbbe747-e283-43c0-bb61-0efd01572113",
    "scope": "Системы оповещения и управления эвакуацией при пожаре; требования при проектировании.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "firepower",
    "title": "СП 6.13130.2025",
    "group": "СП",
    "pattern": "пожарн.*сигнализац|соуэ|электропитан.*пожар",
    "url": "https://protect.gost.ru/sp/details/40528e45-0061-4e4f-816d-8789a254389f",
    "scope": "Пожарная безопасность низковольтных электроустановок, питание, кабели и связь противопожарных систем; дата введения в карточке 29.06.2026.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "cablefire",
    "title": "ГОСТ 31565-2012",
    "group": "ГОСТ",
    "pattern": "кабел|проводк",
    "url": "https://protect.gost.ru/gost/details/1ec12685-51c3-482f-aa46-84d87e03a378",
    "scope": "Пожарная безопасность кабельной продукции; поправка ИУС 12-2025.",
    "status": "card",
    "reviewed": "2026-12-09"
  },
  {
    "id": "pue",
    "title": "ПУЭ",
    "group": "Правила",
    "pattern": "электромонтаж|электропитан|электропровод|заземлен|освещен|силов.*кабел",
    "url": null,
    "scope": "Правила устройства электроустановок; применимость конкретной главы определяется проектом.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "gesnm8",
    "title": "ГЭСНм 81-03-08-2022",
    "group": "ГЭСНм",
    "pattern": "электромонтаж|силов.*кабел|электропровод|заземлен|освещен|электрооборуд",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html",
    "scope": "Электротехнические установки. Конкретный шифр зависит от операции. Обозначение сверено по указателю сборников с редакциями от 17.02.2026; точную норму и последующие изменения не проверяли.",
    "status": "index",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesnm10",
    "title": "ГЭСНм 81-03-10-2022",
    "group": "ГЭСНм",
    "pattern": "видеонаблюд|видеокамер|монтаж камер|скуд|считывател|турникет|связь|сигнализац|оповещен|соуэ|скс",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html",
    "scope": "Оборудование связи. Состав и единицу нормы сверять по ФСНБ. Обозначение сверено по указателю сборников с редакциями от 17.02.2026; точную норму и последующие изменения не проверяли.",
    "status": "index",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesnm11",
    "title": "ГЭСНм 81-03-11-2022",
    "group": "ГЭСНм",
    "pattern": "кип|датчик|асу тп|автоматизац",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html",
    "scope": "Приборы, средства автоматизации и вычислительной техники; кандидат для монтажа. Обозначение сверено по указателю сборников с редакциями от 17.02.2026; точную норму и последующие изменения не проверяли.",
    "status": "index",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesnp2",
    "title": "ГЭСНп 81-05-02-2022",
    "group": "ГЭСНп",
    "pattern": "пусконалад.*автоматизац|пусконалад.*асу|пнр.*асу",
    "url": null,
    "scope": "Автоматизированные системы управления. Только соответствующие операции ПНР.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "gesnp1",
    "title": "ГЭСНп 81-05-01-2022",
    "group": "ГЭСНп",
    "pattern": "пусконалад.*электр|пнр.*электр",
    "url": null,
    "scope": "Электротехнические устройства; кандидат для пусконаладки.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "gesn30",
    "title": "ГЭСН 81-02-30-2022",
    "group": "ГЭСН",
    "pattern": "строительств.*мост|ремонт.*мост|пролетн.*строен",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html",
    "scope": "Мосты и трубы. Не переносить на монтаж оборудования без сверки состава. Обозначение сверено по указателю сборников с редакциями от 17.02.2026; точную норму и последующие изменения не проверяли.",
    "status": "index",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesn9",
    "title": "ГЭСН 81-02-09-2022",
    "group": "ГЭСН",
    "pattern": "металлоконструкц|монтаж.*стальн.*конструкц",
    "url": null,
    "scope": "Строительные металлические конструкции.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "gesn1",
    "title": "ГЭСН 81-02-01-2022",
    "group": "ГЭСН",
    "pattern": "землян|транше|котлован|разработк.*грунт",
    "url": null,
    "scope": "Земляные работы.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "gesn6",
    "title": "ГЭСН 81-02-06-2022",
    "group": "ГЭСН",
    "pattern": "бетонирован|монолит|заливк.*бетон",
    "url": null,
    "scope": "Бетонные и железобетонные монолитные конструкции.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "gesn15",
    "title": "ГЭСН 81-02-15-2022",
    "group": "ГЭСН",
    "pattern": "штукатур|маляр|отделочн|облицов",
    "url": null,
    "scope": "Отделочные работы.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "overhead",
    "title": "812/пр",
    "group": "Методика",
    "pattern": "накладн.*расход",
    "url": null,
    "scope": "Нормативы накладных расходов; отдельная база расчета.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "profit",
    "title": "774/пр",
    "group": "Методика",
    "pattern": "сметн.*прибыл",
    "url": null,
    "scope": "Нормативы сметной прибыли; отдельная база расчета.",
    "status": "candidate",
    "reviewed": null
  },
  {
    "id": "telecom",
    "title": "СП 134.13330.2022",
    "group": "СП",
    "pattern": "скс|структурированн.*кабел|систем.*электросвяз|телекоммуникац",
    "url": "https://protect.gost.ru/sp/details/b8acbe38-84cc-4813-8b47-5807ef276d6c",
    "scope": "Проектирование систем электросвязи зданий и сооружений; изменение № 1.",
    "status": "card",
    "reviewed": "2026-12-09"
  }
];
const conditions={winter:"зима",height:"высотные работы",bridge:"мостовые работы",restricted:"стесненность",night:"ночные работы",other:""};
function match(row){const name=String(row.name||"").trim();if(!name)return [];const text=[name,row.reason||"",...(row.conditions||[]).map(a=>(conditions[a.type]||"")+" "+(a.reason||""))].join(" ").toLowerCase().replace(/ё/g,"е");return records.filter(d=>new RegExp(d.pattern,"i").test(text));}
const api={records,match};if(typeof module!=="undefined")module.exports=api;else root.estimateNorms=api;
})(typeof globalThis!=="undefined"?globalThis:this);
