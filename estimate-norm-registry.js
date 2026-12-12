(function(root){"use strict";
const fsnbUpdate=Object.freeze({
 number:"727/пр", issuedOn:"2026-11-10", effectiveFrom:"2026-11-25",
 orderUrl:"https://www.minstroyrf.gov.ru/docs/490990/",
 registryUrl:"https://fgiscs.minstroyrf.ru/frsn/fsnb",
 explanationUrl:"https://ivanovoexpert.ru/press-center/news/novosti-organizatsii/vstupila-v-deystvie-novaya-redaktsiya-fsnb-2022-2026/"
});
const fsnbGroups=new Set(["ГЭСН","ГЭСНм","ГЭСНп"]);
function fsnbEvidence(record){
 return fsnbGroups.has(record.group)?fsnbUpdate:null;
}
const records=[
  {
    "id": "access",
    "title": "ГОСТ Р 51241-2008",
    "group": "ГОСТ",
    "pattern": "скуд|контрол.*доступ|считывател|турникет|электрозам",
    "url": "https://protect.gost.ru/gost/details/b6aab7df-fac3-40d3-8c34-42e037e737c5",
    "scope": "Классификация, требования к устройствам СКУД и испытания; изменение № 1.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2009-09-01",
      "changes": [
        {
          "title": "Изменение № 1",
          "effectiveFrom": "2025-02-01",
          "url": "https://protect.gost.ru/gost/changesdetails/e42fa0c7-c478-46cc-92ab-9cb833b375ac"
        }
      ],
      "predecessor": "ГОСТ Р 51241-98"
    }
  },
  {
    "id": "video",
    "title": "ГОСТ Р 51558-2014",
    "group": "ГОСТ",
    "pattern": "видеонаблюд|видеокамер|камер.*охран|охран.*камер|монтаж камер",
    "url": "https://protect.gost.ru/gost/details/7aa15ac5-0bcc-49e3-b9c3-0a9f25447a8e",
    "scope": "Охранные телевизионные системы; изменение № 1.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2016-01-01",
      "changes": [
        {
          "title": "Изменение № 1",
          "effectiveFrom": "2019-10-31",
          "url": "https://protect.gost.ru/gost/changesdetails/f5e45c85-7f9c-4262-918a-3bc8beafa6ee"
        }
      ],
      "predecessor": "ГОСТ Р 51558-2008"
    }
  },
  {
    "id": "electric",
    "title": "СП 76.13330.2016",
    "group": "СП",
    "pattern": "силов.*кабел|электромонтаж|электропровод|заземлен|освещен|электрооборуд|электр.*налад",
    "url": "https://protect.gost.ru/sp/details/e7468d76-0b61-4d89-b386-c3b2682caee5",
    "scope": "Монтаж и наладка электротехнических устройств в пределах области применения.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2017-06-17",
      "changes": [],
      "predecessor": "СП 76.13330.2011"
    }
  },
  {
    "id": "earth",
    "title": "ГОСТ Р 50571.5.54-2024",
    "group": "ГОСТ",
    "pattern": "заземлен|защитн.*проводник|уравниван.*потенциал",
    "url": "https://protect.gost.ru/gost/details/45fc74f0-6fce-4163-8982-f2a89c8d1792",
    "scope": "Низковольтные электроустановки: заземление и защитные проводники.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2024-08-01",
      "changes": [],
      "predecessor": "ГОСТ Р 50571.5.54-2013"
    }
  },
  {
    "id": "fire",
    "title": "СП 484.1311500.2020",
    "group": "СП",
    "pattern": "пожарн.*сигнализац|(^|\\s)спс(\\s|$)",
    "url": "https://protect.gost.ru/sp/details/e891a0d8-5003-42a3-8b86-682f26c69f6d",
    "scope": "Проектирование пожарной сигнализации и автоматики; изменение № 1.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2021-03-01",
      "changes": [
        {
          "title": "Изменение № 1",
          "effectiveFrom": "2025-09-01",
          "url": "https://protect.gost.ru/sp/changesdetails/85ff7ee2-fa84-47bf-905d-b3bb517b65dd"
        }
      ]
    }
  },
  {
    "id": "bridge",
    "title": "СП 46.13330.2012",
    "group": "СП",
    "pattern": "мостов.*сооружен|строительств.*мост|ремонт.*мост|пролетн.*строен",
    "url": "https://protect.gost.ru/sp/details/9b61b384-f44e-497e-aa3e-1832c75ddbb2",
    "scope": "Производство и приемка работ по сооружению и ремонту постоянных мостов и труб; не общий норматив монтажа на мосту.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2013-01-01",
      "changes": [
        {
          "title": "Изменение № 1",
          "effectiveFrom": "2017-06-17",
          "url": "https://protect.gost.ru/sp/changesdetails/3708fccc-4cc8-436c-b0d7-6603d24c4254"
        },
        {
          "title": "Изменение № 3",
          "effectiveFrom": "2018-04-24",
          "url": "https://protect.gost.ru/sp/changesdetails/2d6ac45b-45c2-48e9-8054-9b90b55f58fe"
        },
        {
          "title": "Изменение № 4",
          "effectiveFrom": "2019-07-23",
          "url": "https://protect.gost.ru/sp/changesdetails/7705cfd4-acd4-4570-bc60-578f78eb5997"
        },
        {
          "title": "Изменение № 2",
          "effectiveFrom": "2021-09-03",
          "url": "https://protect.gost.ru/sp/changesdetails/00f97919-39dd-4c12-87f7-076deafab85b"
        },
        {
          "title": "Изменение № 5",
          "effectiveFrom": "2024-01-29",
          "url": "https://protect.gost.ru/sp/changesdetails/cdbd50f4-b6ad-4939-ba97-acf51125435b"
        }
      ],
      "predecessor": "СП 46.13330.2010"
    }
  },
  {
    "id": "method",
    "title": "421/пр",
    "group": "Методика",
    "pattern": "(?:^|\\s)(?:421/пр|нормативн.*смет|сметн.*стоимост)",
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
    "reviewed": "2026-12-09",
    "official": "https://mintrud.gov.ru/docs/mintrud/orders/1822",
    "edition": {
      "asOf": "2025-04-29",
      "effectiveFrom": "2025-09-01",
      "expiresOn": "2031-09-01",
      "revisionUrl": "https://www.consultant.ru/document/cons_doc_LAW_371453/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
      "amendmentUrl": "https://www.consultant.ru/document/cons_doc_LAW_506657/a9fbd78e950a4884584aa0831ea9a24ef15d02b7/"
    }
  },
  {
    "id": "electricsafety",
    "title": "903н",
    "group": "Охрана труда",
    "pattern": "электроустанов|электромонтаж|заземлен|силов.*кабел",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_372952/",
    "scope": "Разделы II, IX–XVI, XXXVII, XLVII: допуск, подготовка места, кабельные линии и работы в действующих электроустановках; оглавление редакции 29.04.2025.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "edition": {
      "asOf": "2025-04-29",
      "effectiveFrom": "2025-09-01",
      "expiresOn": "2031-09-01",
      "revisionUrl": "https://www.consultant.ru/document/cons_doc_LAW_372952/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
      "amendmentUrl": "https://www.consultant.ru/document/cons_doc_LAW_506657/a9fbd78e950a4884584aa0831ea9a24ef15d02b7/"
    }
  },
  {
    "id": "accessguide",
    "title": "Р 064-2024",
    "group": "Рекомендации",
    "pattern": "скуд|контрол.*доступ|считывател|турникет|электрозам",
    "url": "https://rosguard.gov.ru/uploads/2025/09/metodicheskie_rekomendacii_vybor_i_primenenie_tekhnicheskikh_sredstv_i_sistem_kontrolya_i_upravleniya_dostupom.pdf",
    "scope": "Официальный PDF рекомендаций Росгвардии по выбору и применению СКУД. Это рекомендации, не универсальная инструкция по допуску к работам.",
    "status": "file",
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
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2020-09-19",
      "changes": [
        {
          "title": "Изменение № 1",
          "effectiveFrom": "2024-01-01",
          "url": "https://protect.gost.ru/sp/changesdetails/4b61ecb6-45d2-4938-8de2-d5bb5712e61d"
        },
        {
          "title": "Изменение № 2",
          "effectiveFrom": "2024-11-01",
          "url": "https://protect.gost.ru/sp/changesdetails/ee7694ef-bc2a-4c21-8e1f-abf43e08187a"
        },
        {
          "title": "Изменение № 3",
          "effectiveFrom": "2025-07-03",
          "url": "https://protect.gost.ru/sp/changesdetails/de574ad5-67fc-4e31-a0a5-a793c94b1cc7"
        }
      ],
      "predecessor": "СП 1.13130.2009"
    }
  },
  {
    "id": "voice",
    "title": "СП 3.13130.2026",
    "group": "СП",
    "pattern": "соуэ|оповещен.*пожар|речев.*оповещ",
    "url": "https://protect.gost.ru/sp/details/adbbe747-e283-43c0-bb61-0efd01572113",
    "scope": "Системы оповещения и управления эвакуацией при пожаре; требования при проектировании.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2026-06-01",
      "changes": [],
      "predecessor": "СП 3.13130.2009"
    }
  },
  {
    "id": "firepower",
    "title": "СП 6.13130.2025",
    "group": "СП",
    "pattern": "пожарн.*сигнализац|соуэ|электропитан.*пожар",
    "url": "https://protect.gost.ru/sp/details/40528e45-0061-4e4f-816d-8789a254389f",
    "scope": "Пожарная безопасность низковольтных электроустановок, питание, кабели и связь противопожарных систем; дата введения в карточке 29.06.2026.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2026-06-29",
      "changes": [
        {
          "title": "Поправка",
          "effectiveFrom": "2026-06-25",
          "url": "https://protect.gost.ru/sp/changesdetails/a70a24ad-74e3-42d3-aa01-93bb942fad14"
        },
        {
          "title": "Поправка",
          "effectiveFrom": "2026-09-21",
          "url": "https://protect.gost.ru/sp/changesdetails/4b6ce615-da15-40de-9169-95d64738292c"
        }
      ],
      "conflict": "Поле замены в карточке указывает СП 6.13130.2013; приказ № 1263 отдельно отменяет приказ об СП 6.13130.2021. Для перехода сверяйте приказ и проект.",
      "crossCheckUrl": "https://www.consultant.ru/document/cons_doc_LAW_524326/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/"
    }
  },
  {
    "id": "cablefire",
    "title": "ГОСТ 31565-2012",
    "group": "ГОСТ",
    "pattern": "кабел|проводк",
    "url": "https://protect.gost.ru/gost/details/1ec12685-51c3-482f-aa46-84d87e03a378",
    "scope": "Пожарная безопасность кабельной продукции; поправка ИУС 12-2025.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2014-01-01",
      "changes": [
        {
          "title": "Поправка",
          "effectiveFrom": "2025-09-29",
          "url": "https://protect.gost.ru/gost/changesdetails/0a130ec7-3b97-4302-b082-6a16f1d2786e"
        }
      ]
    }
  },
  {
    "id": "spds-docs",
    "title": "ГОСТ Р 21.101-2026",
    "group": "ГОСТ",
    "pattern": "(?:проектн|рабоч)[а-я]*\\s+документац[а-я]*|(?:^|[^а-я])спдс(?=$|[^а-я])",
    "url": "https://protect.gost.ru/gost/details/17bc12e8-6579-4145-b141-56855e772e7f",
    "scope": "СПДС: оформление проектной и рабочей документации для строительства. Не является требованием к любому документу ПТО или самостоятельным допуском к работам. Сверьте тип комплекта и дату применения.",
    "status": "card",
    "reviewed": "2026-12-12",
    "catalog": {
      "checkedOn": "2026-12-12",
      "effectiveFrom": "2026-04-01",
      "changes": [
        {
          "title": "Поправка (ИУС 11-2026)",
          "effectiveFrom": "2026-08-27",
          "url": "https://protect.gost.ru/gost/changesdetails/c0ff9ff2-26b1-48d1-8b3b-0d2a0df11f23"
        }
      ],
      "predecessor": "ГОСТ Р 21.101-2020"
    }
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
    "id": "pue-earthing",
    "title": "ПУЭ, глава 1.7 (7-е издание)",
    "group": "Правила",
    "pattern": "заземлен|уравниван.*потенциал|занулен",
    "url": "https://library.nadzor-info.ru/doc/141324",
    "scope": "Заземление и защитные меры электробезопасности, глава по приказу Минэнерго № 204. Конкретный пункт и применимость к проекту не подтверждены.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "pue-outdoor-light",
    "title": "ПУЭ, глава 6.3",
    "group": "Правила",
    "pattern": "наружн.*освещен|уличн.*освещен",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_91546/e750004d9d94c0f54b2cd84c63d668240c92d45c/",
    "scope": "Наружное электрическое освещение. Открыта конкретная глава; пункт для операции и применимость к проекту не подтверждены.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "pue-cable-lines",
    "title": "ПУЭ, глава 2.3 (6-е издание)",
    "group": "Правила",
    "pattern": "кабельн[а-я]*\\s+лини[а-я]*|(?:^|[^а-я])кл[\\s-]*\\d+(?:[.,]\\d+)?\\s*кв(?=$|[^а-я])|лини[а-я]*\\s+(?:из\\s+)?контрольн[а-я]*\\s+кабел[а-я]*",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_91911/a8c30a4f6c54e68628a2228796641d8e18fe0ed3/",
    "scope": "П. 2.3.1: силовые кабельные линии до 220 кВ и линии из контрольных кабелей. Это справка об области главы, а не утверждение, что всякая разводка или кабель нуждается в применении этого пункта. Сверьте вид линии и требования проекта.",
    "status": "section",
    "reviewed": "2026-12-12"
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
    "url": "https://base.garant.ru/403413943/",
    "scope": "Оборудование связи. Ссылка ведёт на карточку сборника; редакцию и конкретную таблицу сверить в ФРСН.",
    "status": "contents",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesnm11",
    "title": "ГЭСНм 81-03-11-2022",
    "group": "ГЭСНм",
    "pattern": "кип|датчик|асу тп|автоматизац",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/gesnm_gosudarstvennye-elementnye-smetnye-normy/0/gesnm_81-03-11-2022_smetnye_normy_na_montazh_oborudovaniya.html",
    "scope": "Приборы, средства автоматизации и вычислительной техники; кандидат для монтажа. Обозначение сверено по указателю сборников с редакциями от 17.02.2026; точную норму и последующие изменения не проверяли. Открытая копия редакции 17.02.2026; актуальность и позицию сверить в ФРСН.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesnp2",
    "title": "ГЭСНп 81-05-02-2022",
    "group": "ГЭСНп",
    "pattern": "пусконалад.*автоматизац|пусконалад.*асу|пнр.*асу",
    "url": "https://meganorm.ru/mega_doc/norm/gesnp_gosudarstvennye-elementnye-smetnye-normy/0/gesnp_81-05-02-2022_smetnye_normy_na_puskonaladochnye_raboty.html",
    "scope": "Автоматизированные системы управления. Только соответствующие операции ПНР. Открытая копия редакции 18.05.2022. Перед расчётом сверить актуальную редакцию и позицию в ФРСН.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesnp1",
    "title": "ГЭСНп 81-05-01-2022",
    "group": "ГЭСНп",
    "pattern": "пусконалад.*электр|пнр.*электр",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/gesnp_gosudarstvennye-elementnye-smetnye-normy/0/gesnp_81-05-01-2022_smetnye_normy_na_puskonaladochnye_raboty.html",
    "scope": "Электротехнические устройства; кандидат для пусконаладки. Открытая копия редакции 17.02.2026; актуальность и позицию сверить в ФРСН.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesn30",
    "title": "ГЭСН 81-02-30-2022",
    "group": "ГЭСН",
    "pattern": "строительств.*мост|ремонт.*мост|пролетн.*строен",
    "url": "https://base.garant.ru/403439541/",
    "scope": "Мосты и трубы. Ссылка на карточку сборника, не на подтверждение применимости к монтажу на мосту.",
    "status": "contents",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesn9",
    "title": "ГЭСН 81-02-09-2022",
    "group": "ГЭСН",
    "pattern": "металлоконструкц|монтаж.*стальн.*конструкц",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/gesn_gosudarstvennye-elementnye-smetnye-normy/0/gesn_81-02-09-2022_smetnye_normy_na_stroitelnye_raboty.html",
    "scope": "Строительные металлические конструкции. Открытая копия редакции 17.02.2026. Перед расчётом сверить актуальную редакцию и позицию в ФРСН.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesn1",
    "title": "ГЭСН 81-02-01-2022",
    "group": "ГЭСН",
    "pattern": "землян|транше|котлован|разработк.*грунт",
    "url": "https://meganorm.ru/mega_doc/norm_update_01022026/gesn_gosudarstvennye-elementnye-smetnye-normy/0/gesn_81-02-01-2022_smetnye_normy_na_stroitelnye_raboty.html",
    "scope": "Земляные работы. Открытая копия редакции 12.11.2025. Перед расчётом сверить актуальную редакцию и позицию в ФРСН.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesn6",
    "title": "ГЭСН 81-02-06-2022",
    "group": "ГЭСН",
    "pattern": "бетонирован|монолит|заливк.*бетон",
    "url": "https://base.garant.ru/403439589/",
    "scope": "Бетонные и железобетонные монолитные конструкции. Карточка сборника; действующую редакцию и конкретную позицию сверить в ФРСН.",
    "status": "contents",
    "reviewed": "2026-12-09"
  },
  {
    "id": "gesn15",
    "title": "ГЭСН 81-02-15-2022",
    "group": "ГЭСН",
    "pattern": "штукатур|маляр|отделочн|облицов",
    "url": "https://base.garant.ru/403439571/",
    "scope": "Отделочные работы. Карточка сборника; действующую редакцию и конкретную позицию сверить в ФРСН.",
    "status": "contents",
    "reviewed": "2026-12-09"
  },
  {
    "id": "overhead",
    "title": "812/пр",
    "group": "Методика",
    "pattern": "накладн.*расход",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_380545/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
    "scope": "Методика накладных расходов, доступна публикация приказа. Не коммерческий коэффициент.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "profit",
    "title": "774/пр",
    "group": "Методика",
    "pattern": "сметн.*прибыл",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_376851/9ebae62f861acc87122da0ac83aaeb5873a0eea8/",
    "scope": "Раздел методики сметной прибыли. Не коммерческая надбавка.",
    "status": "section",
    "reviewed": "2026-12-09"
  },
  {
    "id": "telecom",
    "title": "СП 134.13330.2022",
    "group": "СП",
    "pattern": "скс|структурированн.*кабел|систем.*электросвяз|телекоммуникац",
    "url": "https://protect.gost.ru/sp/details/b8acbe38-84cc-4813-8b47-5807ef276d6c",
    "scope": "Проектирование систем электросвязи зданий и сооружений; изменение № 1.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2023-01-24",
      "changes": [
        {
          "title": "Изменение № 1",
          "effectiveFrom": "2025-01-28",
          "url": "https://protect.gost.ru/sp/changesdetails/245ecf12-00e6-4cf2-9846-449e91584985"
        }
      ],
      "predecessor": "СП 134.13330.2012"
    }
  },
  {
    "id": "roads",
    "title": "882н",
    "group": "Охрана труда",
    "pattern": "дорожн.*строител|ремонт.*(?:автодорог|проезж.*част)|работ.*проезж.*част",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_372201/",
    "scope": "Дорожные строительные и ремонтно-строительные работы. Нахождение на мосту само по себе не означает применимость.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "official": "https://mintrud.gov.ru/docs/mintrud/orders/1762",
    "edition": {
      "asOf": "2025-04-29",
      "effectiveFrom": "2025-09-01",
      "expiresOn": "2031-09-01",
      "revisionUrl": "https://www.consultant.ru/document/cons_doc_LAW_372201/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
      "amendmentUrl": "https://www.consultant.ru/document/cons_doc_LAW_506657/a9fbd78e950a4884584aa0831ea9a24ef15d02b7/"
    }
  },
  {
    "id": "construction",
    "title": "883н",
    "group": "Охрана труда",
    "pattern": "строител.*(?:здани|сооружен|мост)|реконструкц.*(?:здани|сооружен|мост)|капитал.*ремонт|разработк.*(?:транше|котлован)|бетонирован",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_372506/",
    "scope": "Строительство, реконструкция и ремонт. Уточните конкретный вид операции и действующую редакцию.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "official": "https://mintrud.gov.ru/docs/mintrud/orders/1761",
    "edition": {
      "asOf": "2025-04-29",
      "effectiveFrom": "2025-09-01",
      "expiresOn": "2031-09-01",
      "revisionUrl": "https://www.consultant.ru/document/cons_doc_LAW_372506/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
      "amendmentUrl": "https://www.consultant.ru/document/cons_doc_LAW_506657/a9fbd78e950a4884584aa0831ea9a24ef15d02b7/"
    }
  },
  {
    "id": "welding",
    "title": "884н",
    "group": "Охрана труда",
    "pattern": "электросвар|газосвар|дугов.*свар|сварк.*(?:металл|сталь)",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_373153/",
    "scope": "Электросварочные и газосварочные работы. Уточните технологию; не распространять автоматически на другие виды сварки.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "official": "https://mintrud.gov.ru/docs/mintrud/orders/1817",
    "edition": {
      "asOf": "2025-04-29",
      "effectiveFrom": "2025-09-01",
      "expiresOn": "2031-09-01",
      "revisionUrl": "https://www.consultant.ru/document/cons_doc_LAW_373153/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
      "amendmentUrl": "https://www.consultant.ru/document/cons_doc_LAW_506657/a9fbd78e950a4884584aa0831ea9a24ef15d02b7/"
    }
  },
  {
    "id": "confined",
    "title": "902н",
    "group": "Охрана труда",
    "pattern": "замкнут.*пространств|ограничен.*пространств|(?:^|[^а-я])озп(?=$|[^а-я])|внутри.*(?:резервуар|емкост|колодц)",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_373156/",
    "scope": "Работы в ограниченных и замкнутых пространствах. Стеснённость сама по себе не подтверждает классификацию пространства.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "official": "https://mintrud.gov.ru/docs/mintrud/orders/1810",
    "edition": {
      "asOf": "2025-04-29",
      "effectiveFrom": "2025-09-01",
      "expiresOn": "2031-09-01",
      "revisionUrl": "https://www.consultant.ru/document/cons_doc_LAW_373156/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
      "amendmentUrl": "https://www.consultant.ru/document/cons_doc_LAW_506657/a9fbd78e950a4884584aa0831ea9a24ef15d02b7/"
    }
  },
  {
    "id": "loading",
    "title": "753н",
    "group": "Охрана труда",
    "pattern": "погрузочно[ -]разгрузоч|погрузк.*груз|разгрузк.*груз|размещени.*груз",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_370924/",
    "scope": "Погрузочно-разгрузочные работы и размещение грузов. Не заменяет проверку требований к конкретному оборудованию.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "official": "https://mintrud.gov.ru/docs/mintrud/orders/1726",
    "edition": {
      "asOf": "2025-04-29",
      "effectiveFrom": "2025-09-01",
      "expiresOn": "2027-09-01",
      "revisionUrl": "https://www.consultant.ru/document/cons_doc_LAW_370924/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
      "amendmentUrl": "https://www.consultant.ru/document/cons_doc_LAW_506657/a9fbd78e950a4884584aa0831ea9a24ef15d02b7/"
    }
  },
  {
    "id": "organization",
    "title": "СП 48.13330.2019",
    "group": "СП",
    "pattern": "проект производства работ|(?:^|[^а-я])ппр(?=$|[^а-я])|организац.*строител|строительн.*контрол",
    "url": "https://protect.gost.ru/sp/details/278f4ffa-b29b-4733-b8ac-d9a5ff3775cc",
    "scope": "Организация строительства. Проверяйте состав организационно-технологической документации и требования к ППР отдельно от правил допуска к работам.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2020-06-25",
      "changes": [
        {
          "title": "Изменение № 1",
          "effectiveFrom": "2022-04-29",
          "url": "https://protect.gost.ru/sp/changesdetails/2614bae5-3efb-41c6-ac95-99879df67118"
        },
        {
          "title": "Изменение № 2",
          "effectiveFrom": "2025-05-22",
          "url": "https://protect.gost.ru/sp/changesdetails/a7603f31-681d-4100-9494-b6fce1fb661b"
        }
      ],
      "predecessor": "СП 48.13330.2011"
    }
  },
  {
    "id": "bridge-design",
    "title": "СП 35.13330.2011",
    "group": "СП",
    "pattern": "(?:проектирован|расчет).*(?:мост|водопропускн.*труб)",
    "url": "https://protect.gost.ru/sp/details/001d1dd0-4290-46e4-a9d8-51d82530e67b",
    "scope": "Проектирование постоянных мостовых сооружений и труб. Для производства и приёмки работ проверяется отдельно СП 46.13330.2012.",
    "status": "card",
    "reviewed": "2026-12-09",
    "catalog": {
      "checkedOn": "2026-12-09",
      "effectiveFrom": "2011-05-20",
      "changes": [
        {
          "title": "Изменение № 1",
          "effectiveFrom": "2017-06-04",
          "url": "https://protect.gost.ru/sp/changesdetails/dbb135a9-d826-42d0-af62-a5b0022435fb"
        },
        {
          "title": "Изменение № 2",
          "effectiveFrom": "2020-05-12",
          "url": "https://protect.gost.ru/sp/changesdetails/034d92ff-6a12-4e7f-9c7a-b8d411671696"
        },
        {
          "title": "Изменение № 3",
          "effectiveFrom": "2021-06-30",
          "url": "https://protect.gost.ru/sp/changesdetails/03070024-acac-4494-a17d-310ebd01ccb5"
        },
        {
          "title": "Изменение № 4",
          "effectiveFrom": "2024-07-01",
          "url": "https://protect.gost.ru/sp/changesdetails/6461dfb7-5044-4553-bc80-375aa8aac87e"
        },
        {
          "title": "Изменение № 5",
          "effectiveFrom": "2024-10-20",
          "url": "https://protect.gost.ru/sp/changesdetails/0c7613bc-2797-407f-b9ba-a6d3340f95c6"
        }
      ],
      "predecessor": "СП 35.13330.2010"
    }
  }
];
const conditions={winter:"зима",height:"высотные работы",bridge:"мостовые работы",restricted:"стесненность",night:"ночные работы",other:""};
function match(row){const name=String(row.name||"").trim();if(!name)return [];const text=[name,row.reason||"",...(row.conditions||[]).map(a=>(conditions[a.type]||"")+" "+(a.reason||""))].join(" ").toLowerCase().replace(/ё/g,"е");return records.filter(d=>new RegExp(d.pattern,"i").test(text));}
const statusLabel=status=>({publication:"Официальная публикация исходного приказа; сверить изменения",file:"Официальный PDF",card:"Карточка источника",contents:"Карточка или оглавление",section:"Открытый раздел или текст",restricted:"Текст доступен по расписанию",index:"Указатель, не прямая ссылка",candidate:"Прямая ссылка не подтверждена"})[status]||"Статус не определён";
const ruDate=iso=>iso.split("-").reverse().join(".");
function editionLabel(record){
 const edition=record.edition;
 if(!edition)return "";
 return "Ред. от "+ruDate(edition.asOf)+"; изменения с "+ruDate(edition.effectiveFrom)+". Срок в этой редакции: до "+ruDate(edition.expiresOn)+". Сверьте на дату работ.";
}
function editionDateStatus(record,date){
 if(!date)return "Дата работ не указана: редакция для неё не проверена.";
 const day=/^\d{4}-\d{2}-\d{2}$/.test(date)?new Date(date+"T00:00:00Z"):null;
 if(!day||!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==date)return "Некорректная дата работ.";
 const edition=record.edition,catalog=record.catalog;
 if(catalog){
  if(date<catalog.effectiveFrom)return "Дата работ раньше введения этого документа. Нужен предшествующий документ или переходное основание.";
  const included=catalog.changes.filter(x=>x.effectiveFrom<=date);
  const later=catalog.changes.length-included.length;
  return "По карточке на дату работ: изменений и поправок — "+included.length+(later?", более поздних — "+later:"")+". Сверьте полный текст, переходные условия и применимость.";
 }
 const fsnb=fsnbEvidence(record);
 if(fsnb){
  if(date<fsnb.effectiveFrom)return "Работы до 25.11.2026: откройте в ФРСН редакцию, действовавшую на дату работ.";
  return "Работы с 25.11.2026: сверьте конкретный шифр и редакцию в ФРСН с учётом приказа № 727/пр и последующих изменений. Открытая копия и дата не подтверждают применимость.";
 }
 if(!edition)return "Нет дат редакции в справочнике: нужна ручная сверка.";
 if(date<edition.effectiveFrom)return "Работы до вступления этой редакции в силу: нужна редакция на дату работ.";
 if(date>=edition.expiresOn)return "Дата работ на границе срока или позже: нужна повторная сверка.";
 return "Дата внутри срока по найденной редакции. Последующие изменения и применимость к объекту проверьте отдельно.";
}
function catalogEvidence(record){
 const c=record.catalog;if(!c)return null;
 return {
  note:"Карточка Росстандарта: действует (сверено "+ruDate(c.checkedOn)+"), введён "+ruDate(c.effectiveFrom)+". "+(c.predecessor?"Заменяемый документ по карточке: "+c.predecessor+". ":"")+"Полный текст и применимость проверяются отдельно.",
  conflict:c.conflict||"",crossCheckUrl:c.crossCheckUrl||null,
  changes:c.changes.map(x=>({...x,label:x.title+" с "+ruDate(x.effectiveFrom)}))
 };
}
const api={records,match,statusLabel,editionLabel,editionDateStatus,catalogEvidence,fsnbEvidence};if(typeof module!=="undefined")module.exports=api;else root.estimateNorms=api;
})(typeof globalThis!=="undefined"?globalThis:this);
