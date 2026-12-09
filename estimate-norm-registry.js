(function(root){"use strict";
const records=[
  {
    "id": "access",
    "title": "ГОСТ Р 51241-2008",
    "group": "ГОСТ",
    "pattern": "скуд|контрол.*доступ|считывател|турникет|электрозам",
    "url": "https://protect.gost.ru/gost/details/b6aab7df-fac3-40d3-8c34-42e037e737c5",
    "scope": "Противокриминальная защита: классификация, общие требования и испытания СКУД. Не подтверждает пожарную безопасность или возможность эвакуации.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "video",
    "title": "ГОСТ Р 51558-2014",
    "group": "ГОСТ",
    "pattern": "видеонаблюд|видеокамер|камер.*охран|охран.*камер|монтаж камер",
    "url": "https://protect.gost.ru/gost/details/7aa15ac5-0bcc-49e3-b9c3-0a9f25447a8e",
    "scope": "Охранные телевизионные системы для противокриминальной защиты, вновь разрабатываемые и модернизируемые. Не универсальный стандарт промышленного видеонаблюдения.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "electric",
    "title": "СП 76.13330.2016",
    "group": "СП",
    "pattern": "силов.*кабел|электромонтаж|электропровод|заземлен|освещен|электрооборуд|электр.*налад",
    "url": "https://protect.gost.ru/sp/details/e7468d76-0b61-4d89-b386-c3b2682caee5",
    "scope": "Монтаж и наладка электротехнических устройств при новом строительстве, реконструкции и капитальном ремонте действующих предприятий в пределах области применения СП.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "earth",
    "title": "ГОСТ Р 50571.5.54-2024",
    "group": "ГОСТ",
    "pattern": "заземлен|защитн.*проводник|уравниван.*потенциал",
    "url": "https://protect.gost.ru/gost/details/45fc74f0-6fce-4163-8982-f2a89c8d1792",
    "scope": "Заземляющие устройства и защитные проводники низковольтных электроустановок; также заземление и выравнивание потенциалов ИКТ. Не устанавливает универсального сопротивления для любого объекта.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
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
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "bridge",
    "title": "СП 46.13330.2012",
    "group": "СП",
    "pattern": "мостов.*сооружен|строительств.*мост|ремонт.*мост|пролетн.*строен",
    "url": "https://protect.gost.ru/sp/details/9b61b384-f44e-497e-aa3e-1832c75ddbb2",
    "scope": "Сооружение, реконструкция и ремонт постоянных мостовых сооружений и труб в области применения СП. Не универсальный норматив монтажных работ на мосту.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "method",
    "title": "421/пр",
    "group": "Методика",
    "pattern": ".+",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_362957/",
    "scope": "Оглавление редакции 30.01.2026: методика сметной стоимости строительства и других перечисленных работ. Не коэффициент коммерческой цены.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "contents_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "winter",
    "title": "325/пр",
    "group": "Методика",
    "pattern": "зимн|мороз|зима|отрицательн.*температур",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_391837/6eaefe5dd2381c6144513da73cab01bb582005e5/",
    "scope": "Приказ 325/пр, редакция 30.03.2026 идентифицирована. Текст раздела II ограничен доступом; нормы и исключения не сверены.",
    "status": "restricted",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "access_restricted",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "height",
    "title": "782н",
    "group": "Охрана труда",
    "pattern": "высот|мачт|канатн|над водой",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_371453/57cf502ba1b1b7847e4b21a6014b65c4576cd503/",
    "scope": "Правила охраны труда при работе на высоте, раздел I, пп. 1–4; оценка рисков работодателем зависит от условий объекта. Не основание универсального ценового коэффициента.",
    "status": "section",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "section_read",
      "fullText": false,
      "clause": "Раздел I, пп. 1–4",
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "electricsafety",
    "title": "903н",
    "group": "Охрана труда",
    "pattern": "электроустанов|электромонтаж|заземлен|силов.*кабел",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_372952/",
    "scope": "Оглавление редакции 29.04.2025: требования к персоналу, организация работ, допуск и технические меры. Полный текст не сверен.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "contents_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "accessguide",
    "title": "Р 064-2024",
    "group": "Рекомендации",
    "pattern": "скуд|контрол.*доступ|считывател|турникет|электрозам",
    "url": "https://rags.ru/documents/prod/metodicheskie-rekomendacii/1/r.html",
    "scope": "Методические рекомендации по СКУД, оглавление вторичной копии (РАГС); первичная редакция и пункты не сверены.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "secondary_copy_contents_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "evac",
    "title": "СП 1.13130.2020",
    "group": "СП",
    "pattern": "скуд|электрозам|турникет|эвакуац|соуэ",
    "url": "https://protect.gost.ru/sp/details/9fdcb635-708c-4c67-81a7-83e6baad9ab3",
    "scope": "Эвакуационные пути и выходы при проектировании и изменении назначения, реконструкции, капремонте и техническом перевооружении; имеются исключения по типу и высоте здания, подвальным этажам.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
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
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "firepower",
    "title": "СП 6.13130.2025",
    "group": "СП",
    "pattern": "пожарн.*сигнализац|соуэ|электропитан.*пожар",
    "url": "https://protect.gost.ru/sp/details/40528e45-0061-4e4f-816d-8789a254389f",
    "scope": "Требования к пожарной безопасности низковольтных электроустановок и электроснабжению СПЗ. Ввод по карточке 29.06.2026 и приказу МЧС №1263. Карточка в полученной копии всё ещё имеет статус «Принят». Поправка от 05.06.2026 к п. 6.4 существенно меняет условие применения; обнаружена дополнительная поправка, текст которой не удалось открыть. Консолидированный текст не проверен.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "edition_and_amendment_chain_incomplete",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09",
      "references": [
        {
          "url": "https://www.consultant.ru/document/cons_doc_LAW_524326/2ff7a8c72de3994f30496a0ccbb1ddafdaddf518/",
          "evidence": "Текст приказа, пп. 1–3"
        },
        {
          "url": "https://www.consultant.ru/document/cons_doc_LAW_539113/",
          "evidence": "Поправка от 05.06.2026, п. 6.4"
        },
        {
          "url": "https://www.consultant.ru/document/cons_doc_LAW_550958/",
          "evidence": "Поисковый результат, страница недоступна; содержание не подтверждено"
        }
      ]
    }
  },
  {
    "id": "cablefire",
    "title": "ГОСТ 31565-2012",
    "group": "ГОСТ",
    "pattern": "кабел|проводк",
    "url": "https://protect.gost.ru/gost/details/1ec12685-51c3-482f-aa46-84d87e03a378",
    "scope": "Кабельная продукция с требованиями пожарной безопасности для зданий и сооружений; классификация и области применения. Не подтверждает пригодность конкретного кабеля.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "pue",
    "title": "ПУЭ",
    "group": "Правила",
    "pattern": "электромонтаж|электропитан|электропровод|заземлен|освещен|силов.*кабел",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_98464/",
    "scope": "Справочный указатель отдельных глав 6-го и 7-го изданий; действительность и применимость каждой главы проверяются отдельно. Не универсальный обязательный документ.",
    "status": "contents",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "secondary_reference_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "gesnm8",
    "title": "ГЭСНм 81-03-08-2022",
    "group": "ГЭСНм",
    "pattern": "электромонтаж|силов.*кабел|электропровод|заземлен|освещен|электрооборуд",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html",
    "scope": "Сборник 8. Электротехнические установки. Заглавие сверено по вторичному указателю редакции 17.02.2026. Конкретная норма и её актуальность не установлены.",
    "status": "index",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "secondary_index_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "gesnm10",
    "title": "ГЭСНм 81-03-10-2022",
    "group": "ГЭСНм",
    "pattern": "видеонаблюд|видеокамер|монтаж камер|скуд|считывател|турникет|связь|сигнализац|оповещен|соуэ|скс",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html",
    "scope": "Сборник 10. Оборудование связи. Заглавие сверено по вторичному указателю редакции 17.02.2026. Конкретная норма и её актуальность не установлены.",
    "status": "index",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "secondary_index_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "gesnm11",
    "title": "ГЭСНм 81-03-11-2022",
    "group": "ГЭСНм",
    "pattern": "кип|датчик|асу тп|автоматизац",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html",
    "scope": "Сборник 11. Приборы, средства автоматизации и вычислительной техники. Заглавие сверено по вторичному указателю редакции 17.02.2026. Конкретная норма и её актуальность не установлены.",
    "status": "index",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "secondary_index_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "gesnp2",
    "title": "ГЭСНп 81-05-02-2022",
    "group": "ГЭСНп",
    "pattern": "пусконалад.*автоматизац|пусконалад.*асу|пнр.*асу",
    "url": null,
    "scope": "Автоматизированные системы управления. Только соответствующие операции ПНР.",
    "status": "candidate",
    "reviewed": null,
    "attestation": {
      "status": "BLOCKED",
      "identity": "no_direct_source_established",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false
    }
  },
  {
    "id": "gesnp1",
    "title": "ГЭСНп 81-05-01-2022",
    "group": "ГЭСНп",
    "pattern": "пусконалад.*электр|пнр.*электр",
    "url": null,
    "scope": "Электротехнические устройства; кандидат для пусконаладки.",
    "status": "candidate",
    "reviewed": null,
    "attestation": {
      "status": "BLOCKED",
      "identity": "source_access_failed",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false
    }
  },
  {
    "id": "gesn30",
    "title": "ГЭСН 81-02-30-2022",
    "group": "ГЭСН",
    "pattern": "строительств.*мост|ремонт.*мост|пролетн.*строен",
    "url": null,
    "scope": "Кандидат: мосты и трубы. В открытом указателе точное совпадение не подтверждено; ссылка на конкретный сборник не установлена.",
    "status": "candidate",
    "reviewed": null,
    "attestation": {
      "status": "BLOCKED",
      "identity": "index_match_not_established",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "gesn9",
    "title": "ГЭСН 81-02-09-2022",
    "group": "ГЭСН",
    "pattern": "металлоконструкц|монтаж.*стальн.*конструкц",
    "url": "https://meganorm.ru/mega_doc/norm_update_01052026/sbornik/sbornik_0.html",
    "scope": "Сборник 9. Строительные металлические конструкции. Заглавие сверено по вторичному указателю редакции 17.02.2026. Не подтверждает безопасность конструкции.",
    "status": "index",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "secondary_index_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "gesn1",
    "title": "ГЭСН 81-02-01-2022",
    "group": "ГЭСН",
    "pattern": "землян|транше|котлован|разработк.*грунт",
    "url": null,
    "scope": "Земляные работы.",
    "status": "candidate",
    "reviewed": null,
    "attestation": {
      "status": "BLOCKED",
      "identity": "source_access_failed",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false
    }
  },
  {
    "id": "gesn6",
    "title": "ГЭСН 81-02-06-2022",
    "group": "ГЭСН",
    "pattern": "бетонирован|монолит|заливк.*бетон",
    "url": null,
    "scope": "Бетонные и железобетонные монолитные конструкции.",
    "status": "candidate",
    "reviewed": null,
    "attestation": {
      "status": "BLOCKED",
      "identity": "no_direct_source_established",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false
    }
  },
  {
    "id": "gesn15",
    "title": "ГЭСН 81-02-15-2022",
    "group": "ГЭСН",
    "pattern": "штукатур|маляр|отделочн|облицов",
    "url": null,
    "scope": "Отделочные работы.",
    "status": "candidate",
    "reviewed": null,
    "attestation": {
      "status": "BLOCKED",
      "identity": "no_direct_source_established",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false
    }
  },
  {
    "id": "overhead",
    "title": "812/пр",
    "group": "Методика",
    "pattern": "накладн.*расход",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_380545/",
    "scope": "Заглавие подтверждено; поисковая выдача показывает редакцию 06.04.2026, открытая страница — 26.07.2022 и ограничение доступа. Актуальный текст не установлен.",
    "status": "restricted",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "revision_conflict_access_restricted",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "profit",
    "title": "774/пр",
    "group": "Методика",
    "pattern": "сметн.*прибыл",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_376851/",
    "scope": "Заглавие подтверждено; поисковая выдача показывает редакцию 06.04.2026, открытая страница — 22.04.2022 и ограничение доступа. Актуальный текст не установлен.",
    "status": "restricted",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "revision_conflict_access_restricted",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "telecom",
    "title": "СП 134.13330.2022",
    "group": "СП",
    "pattern": "скс|структурированн.*кабел|систем.*электросвяз|телекоммуникац",
    "url": "https://protect.gost.ru/sp/details/b8acbe38-84cc-4813-8b47-5807ef276d6c",
    "scope": "Проектирование систем электросвязи инженерно-технического обеспечения новых, реконструируемых и капитально ремонтируемых зданий и сооружений РФ.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "fire-install",
    "title": "ГОСТ Р 59638-2021",
    "group": "ГОСТ",
    "pattern": "пожарн.*сигнализац|(^|\\s)спс(\\s|$)",
    "url": "https://protect.gost.ru/gost/details/afb408c1-5af0-4e49-91c1-356ee2c4d610",
    "scope": "Проектирование, монтаж, обслуживание, ремонт и испытания пожарной сигнализации. Изменение №1.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "voice-install",
    "title": "ГОСТ Р 59639-2021",
    "group": "ГОСТ",
    "pattern": "соуэ|оповещен.*пожар|речев.*оповещ",
    "url": "https://protect.gost.ru/gost/details/25e6e9dc-31c2-4660-8db7-45f530b36be0",
    "scope": "Проектирование, монтаж, эксплуатация, обслуживание, ремонт и методы испытаний СОУЭ объектов защиты РФ.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "extinguish-install",
    "title": "ГОСТ Р 59636-2021",
    "group": "ГОСТ",
    "pattern": "пожаротуш|аупт|спринклер|дренчер",
    "url": "https://protect.gost.ru/gost/details/8b969bb8-fec5-4d77-947f-7427d59cf179",
    "scope": "Проектирование, монтаж новых и капитально ремонтируемых, реконструируемых или технически перевооружённых АУПТ; обслуживание и ремонт эксплуатируемых установок.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "electric-test",
    "title": "ГОСТ Р 50571.16-2019",
    "group": "ГОСТ",
    "pattern": "электроизмерен|испытан.*электр|сопротивлен.*изоляц|заземлен|электромонтаж",
    "url": "https://protect.gost.ru/gost/details/92a6e7ce-18d4-4a2c-9e69-fdf1a34dc98e",
    "scope": "Приёмо-сдаточные (п. 6.4) и периодические (п. 6.5) испытания низковольтной электроустановки и оформление отчёта. Испытания и критерии по полному тексту не аттестованы.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "design-docs",
    "title": "ГОСТ Р 21.101-2026",
    "group": "ГОСТ",
    "pattern": "проектн.*документац|рабоч.*документац|проектирован.*строительств|рабоч.*чертеж",
    "url": "https://protect.gost.ru/gost/details/17bc12e8-6579-4145-b141-56855e772e7f",
    "scope": "Основные требования к проектной и рабочей документации; редакция 2026 введена 01.04.2026. Содержание и поправки требуют проверки.",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "pipe-mount",
    "title": "ГЭСНм 81-03-12-2022",
    "group": "ГЭСНм",
    "pattern": "технологическ.*трубопровод|монтаж.*технологическ.*труб",
    "url": null,
    "scope": "Кандидат: технологические трубопроводы. Полный текст источника недоступен; шифр операции не подтверждён.",
    "status": "candidate",
    "reviewed": null,
    "attestation": {
      "status": "BLOCKED",
      "identity": "no_direct_source_established",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false
    }
  },
  {
    "id": "as-tz",
    "title": "ГОСТ 34.602-2020",
    "url": "https://protect.gost.ru/gost/details/5876f733-ee91-431a-8cb6-9e02ea2436ac",
    "scope": "Состав, содержание и оформление ТЗ на создание, развитие и модернизацию автоматизированных систем. Не подтверждает функциональную безопасность АСУ ТП.",
    "group": "ГОСТ",
    "pattern": "асу тп|автоматизированн.*систем|автоматизац.*управлен|систем.*автоматизац",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "as-test",
    "title": "ГОСТ Р 59792-2021",
    "url": "https://protect.gost.ru/gost/details/60279c95-21dc-430c-bf2c-f626c588576e",
    "scope": "Виды испытаний автоматизированных систем и общие требования к ним. Не подтверждает функциональную безопасность конкретной системы.",
    "group": "ГОСТ",
    "pattern": "асу тп|автоматизированн.*систем|автоматизац.*управлен|систем.*автоматизац",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "as-stages",
    "title": "ГОСТ Р 59793-2021",
    "url": "https://protect.gost.ru/gost/details/2899faee-25e2-4cd1-9f30-e7e01a4b9b8d",
    "scope": "Стадии и этапы создания автоматизированных систем; содержание работ по этапам в приложении А. Не доказывает безопасность или соответствие проекта.",
    "group": "ГОСТ",
    "pattern": "асу тп|автоматизированн.*систем|автоматизац.*управлен|систем.*автоматизац",
    "status": "card",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "card_and_scope_read",
      "fullText": false,
      "clause": null,
      "independentReview": false,
      "projectApplicability": false,
      "scopeReadDate": "2026-12-09"
    }
  },
  {
    "id": "law-building",
    "title": "384-ФЗ, статья 15",
    "group": "Технический регламент",
    "pattern": "строител|монтаж|проект|реконструкц|капитальн.*ремонт|мост|конструкц|инженерн",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_95720/4a26a6f92ff426799b232f66c99512b5d9ce6573/",
    "scope": "Обоснование решений по безопасности в проектной документации. Применимость к объекту и конкретным решениям устанавливает ответственное лицо.",
    "status": "section",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "article_read",
      "fullText": false,
      "clause": "ст. 15, ч. 5–7",
      "independentReview": false,
      "projectApplicability": false
    }
  },
  {
    "id": "law-fire",
    "title": "123-ФЗ, статья 6",
    "group": "Технический регламент",
    "pattern": "пожар|соуэ|скуд|эвакуац|турникет|электрозам|огнезащит|аупт",
    "url": "https://www.consultant.ru/document/cons_doc_LAW_78699/f27fa3d38eeacc9ea8a5670722496031c7c0c297/",
    "scope": "Условия соответствия объекта требованиям пожарной безопасности; подбор ссылок не является подтверждением соответствия.",
    "status": "section",
    "reviewed": "2026-12-09",
    "attestation": {
      "status": "BLOCKED",
      "identity": "article_read",
      "fullText": false,
      "clause": "ст. 6, ч. 1, 7",
      "independentReview": false,
      "projectApplicability": false
    }
  }
];
const conditions={winter:"зима",height:"высотные работы",bridge:"мостовые работы",restricted:"стесненность",night:"ночные работы",other:""};
function match(row){const name=String(row.name||"").trim();if(!name)return [];const text=[name,row.reason||"",...(row.conditions||[]).map(a=>(conditions[a.type]||"")+" "+(a.reason||""))].join(" ").toLowerCase().replace(/ё/g,"е");return records.filter(d=>new RegExp(d.pattern,"i").test(text));}
// No public client-side action can certify a norm or the safety of a project.
const releaseStatus="BLOCKED";
const attestationLabel="Не аттестовано: только библиографический кандидат, не техническое требование";
const api={records,match,releaseStatus,attestationLabel};if(typeof module!=="undefined")module.exports=api;else root.estimateNorms=api;
})(typeof globalThis!=="undefined"?globalThis:this);
