/* Editorial status for checked external routes. Never rewrite a visitor's destination. */
(() => {
  'use strict';
  const here = new URL(document.currentScript.src);
  const rows = [
  [
    7,
    "Ресурсы",
    "Журнал МГТУ «Известия вузов. Машиностроение»",
    "https://izvuzmash.bmstu.ru/",
    "pending",
    "В индексе издателя найдены архив и отдельные выпуски. Сам сайт журнала не подтвердился прямым запросом; общий сайт МГТУ не равнозначен архиву."
  ],
  [
    9,
    "Ресурсы",
    "Форум ОВЕН",
    "https://owen.ru/forum/index.php",
    "limited",
    "Ранее полное содержание форума прочитано независимым просмотром. На этом повторе прямой запрос не прошёл."
  ],
  [
    10,
    "Ресурсы",
    "Форум PLCtalk",
    "https://www.plctalk.net/forums/",
    "pending",
    "Исходный адрес найден в поиске: Forum list | PLCtalk - Interactive Q & A. Прямое открытие не подтверждено."
  ],
  [
    12,
    "Ресурсы",
    "Форум CCCP3D",
    "https://cccp3d.ru/",
    "pending",
    "Исходный адрес найден в поиске: cccp3d.ru | Категории и разделы. Прямое открытие не подтверждено."
  ],
  [
    14,
    "Ресурсы",
    "Форум Промэлектроника",
    "https://forum.promelec.ru/",
    "pending",
    "Исходный адрес найден в поиске: Форум Промэлектроника - Главная страница. Прямое открытие не подтверждено."
  ],
  [
    18,
    "Ресурсы",
    "Журнал Nature Communications Engineering",
    "https://www.nature.com/commseng/",
    "pending",
    "Исходный адрес найден в поиске: Communications Engineering. Прямое открытие не подтверждено."
  ],
  [
    24,
    "Обучение",
    "МАИ, официальный сайт",
    "https://mai.ru/",
    "pending",
    "Исходный адрес найден в поиске: МАИ: Московский авиационный институт (национальный исследовательский университет), официальный сайт. Прямое открытие не подтверждено."
  ],
  [
    25,
    "Обучение",
    "МАИ, каталог программ",
    "https://priem.mai.ru/base/programs/index.php/",
    "limited",
    "Каноническая страница списка программ МАИ найдена в индексе, но прямо из среды не открылась."
  ],
  [
    26,
    "Обучение",
    "РТУ МИРЭА, официальный сайт",
    "https://www.mirea.ru/",
    "alternate",
    "Карточка МИРЭА в официальном мониторинге. Сайт вуза защищён от автоматических запросов.",
    "https://monitoring.miccedu.ru/iam/2025/_vpo/inst.php?id=134",
    "Карточка МИРЭА в мониторинге Минобрнауки"
  ],
  [
    29,
    "Обучение",
    "РГУ Губкина, бакалавриат 21.03.01",
    "https://gubkin.ru/faculty/oil_and_gas_development/informatsiya-dlya-studentov_novaya/bachelor.php",
    "alternate",
    "Проверен официальный портал приёмной кампании. Исходная страница конкретной программы не открылась, набор по ней не подтверждён.",
    "https://priem.gubkin.ru/",
    "Официальный портал приёма, не страница программы"
  ],
  [
    30,
    "Обучение",
    "Колледж им. Н. Н. Годовикова",
    "https://pkgodovikov.mskobr.ru/",
    "alternate",
    "Колледж найден в московском проекте предпрофессиональных классов. Исходный домен колледжа не открылся.",
    "https://shkolamoskva.ru/predprof/gbpou-pk-im-n-n-godovikova/",
    "Карточка колледжа в проекте «Школа.Москва»"
  ],
  [
    31,
    "Обучение",
    "Воронежский политехнический техникум",
    "https://vpt.obrvrn.ru/",
    "alternate",
    "В карточке есть отдельный источник о техникуме; исходный сайт не открылся. Сведения о новом наборе после реорганизации не подтверждены.",
    "https://profcopp.ru/WhereToGoStudy/GetInfo?spo=7e50cbcc-47b3-48e1-b427-2e89c0eb62d9",
    "Справочная карточка техникума; новый набор не подтверждён"
  ],
  [
    32,
    "Обучение",
    "КубГТУ, официальный сайт",
    "https://kubstu.ru/",
    "alternate",
    "Исходный адрес найден в поиске: Кубанский государственный технологический университет. Прямое открытие не подтверждено.",
    "https://monitoring.miccedu.ru/iam/2025/_vpo/inst.php?id=108",
    "Карточка КубГТУ в мониторинге Минобрнауки"
  ],
  [
    33,
    "Обучение",
    "КубГТУ, карточка программы № 9387",
    "https://www.mo_odle.kubstu.ru/sveden/education/9387",
    "pending",
    "Исходный адрес найден в поиске: Образование – Сведения об образовательной организации – КубГТУ. Прямое открытие не подтверждено."
  ],
  [
    34,
    "Обучение",
    "ЮРГПУ (НПИ), официальный сайт",
    "https://www.npi-tu.ru/",
    "pending",
    "Исходный адрес найден в поиске: ЮРГПУ (НПИ). Прямое открытие не подтверждено."
  ],
  [
    35,
    "Обучение",
    "ЮРГПУ (НПИ), раздел образования",
    "https://npi-tu.ru/sveden/education/eduaccred",
    "pending",
    "Исходный адрес найден в поиске. Прямое открытие не подтверждено."
  ],
  [
    36,
    "Обучение",
    "СевГУ, официальный сайт",
    "https://www.sevsu.ru/",
    "alternate",
    "Карточка СевГУ в официальном мониторинге. Главная страница вуза не открылась.",
    "https://monitoring.miccedu.ru/iam/2025/_vpo/inst.php?id=113437",
    "Карточка СевГУ в мониторинге Минобрнауки"
  ],
  [
    39,
    "Обучение",
    "Дагестанский ГТУ, официальный сайт",
    "https://dstu.ru/",
    "pending",
    "Исходный адрес найден в поиске: Дагестанский Государственный Технический Университет. Прямое открытие не подтверждено."
  ],
  [
    40,
    "Обучение",
    "Дагестанский ГТУ, профиль 13.03.02",
    "https://dstu.ru/sveden/education/eduaccred",
    "limited",
    "Точный профиль 13.03.02 найден у самого университета. Ни прямой вход в реестр программ, ни новый год набора не подтверждены."
  ],
  [
    42,
    "Обучение",
    "Чувашский госуниверситет, официальный сайт",
    "https://www.chuvsu.ru/",
    "pending",
    "Исходный адрес найден в поиске: Чувашский государственный университет им. И.Н. Ульянова. Прямое открытие не подтверждено."
  ],
  [
    43,
    "Обучение",
    "ЧувГУ, профиль 13.03.02",
    "https://www.chuvsu.ru/sveden/education/programs/inghenernoe-konstruirovanie-i-tehnologiya-sozdaniya-elektricheskih-apparatov-13.03.02.html",
    "limited",
    "Официальный документ подтверждает профиль 13.03.02. Прямой вход в карточку программы не подтверждён."
  ],
  [
    45,
    "Обучение",
    "ОмГТУ, официальный сайт",
    "https://omgtu.ru/",
    "pending",
    "Исходный адрес найден в поиске: Омский Государственный Технический Университет. Прямое открытие не подтверждено."
  ],
  [
    46,
    "Обучение",
    "СибГУТИ, официальный сайт",
    "https://sibsutis.ru/",
    "alternate",
    "СО РАН подтверждает адрес университета. Сам сайт университета не открылся.",
    "https://www.sbras.ru/ru/organization/49870",
    "Карточка СибГУТИ в справочнике СО РАН"
  ],
  [
    50,
    "Обучение",
    "Кемеровский горнотехнический техникум, организация",
    "https://kemgtt.kemobl.ru/",
    "alternate",
    "В карточке есть региональный справочник; исходный сайт техникума не открылся.",
    "https://krirpo.ru/servisy/spravochnik-poo-s-interaktivnoj-kartoj/",
    "Региональный справочник организаций СПО"
  ],
  [
    51,
    "Обучение",
    "Кемеровский горнотехнический техникум, приём 21.02.17",
    "https://kemgtt.kemobl.ru/abiturientu/",
    "limited",
    "Региональная карточка техникума открывается; код 21.02.17 и учебный год на ней не подтверждаются.",
    "https://proforientir42.ru/dt_education/kemerovskij-gornotehnicheskij-tehnikum/",
    "Карточка техникума, не план приёма"
  ],
  [
    53,
    "Обучение",
    "СВФУ, официальный сайт",
    "https://www.s-vfu.ru/",
    "alternate",
    "Карточка СВФУ в официальном мониторинге. Главный сайт университета не открылся.",
    "https://monitoring.miccedu.ru/iam/2025/_vpo/inst.php?id=1527",
    "Карточка СВФУ в мониторинге Минобрнауки"
  ],
  [
    56,
    "Вакансии и зарплаты",
    "Архивное объявление Атомфлота № 131507995",
    "https://nesiditsa.ru/vacancy/131507995",
    "pending",
    "Та же вакансия найдена по ID. Прямой вход вернул 403; текущая ставка и состояние объявления не подтверждены."
  ],
  [
    58,
    "Вакансии и зарплаты",
    "Архивное объявление «Арсенала» № 137874704",
    null,
    "expired",
    "26.12.2026: исходный адрес вернул HTTP 404. Точная читаемая копия не найдена; сумма не подтверждена.",
    null,
    null,
    "https://nesiditsa.ru/vacancy/137874704"
  ],
  [
    62,
    "Вакансии и зарплаты",
    "Архивное объявление НПО ЛИТ № 137958986",
    null,
    "archive",
    "26.12.2026: исходный адрес вернул HTTP 404. Читаемая копия Finder совпадает по работодателю, должности, дате публикации и сумме; вакансия в архиве с 31.10.2026. Не текущая зарплата по профессии.",
    "https://finder.work/vacancies/36831348",
    "Архивная копия Finder от 30.09.2026",
    "https://nesiditsa.ru/vacancy/137958986"
  ],
  [
    63,
    "Вакансии и зарплаты",
    "Архивное объявление НПЦАП № 138601476",
    null,
    "archive",
    "26.12.2026: исходный адрес вернул HTTP 404. Читаемая копия с тем же ID и работодателем помечена «Вакансия в архиве»; название должности смежное, а не идентичное карточке материаловеда.",
    "https://dreamjob.ru/employers/338170/vakansii/138601476",
    "Копия архивного объявления № 138601476",
    "https://nesiditsa.ru/vacancy/138601476"
  ],
  [
    85,
    "Материалы",
    "Nordson, автоматизация нанесения защитного покрытия",
    "https://www.nordson.com/en/about-us/nordson-blog/electronics-solutions-blogs/conformal-coating-automation-the-final-step-to-coating-success",
    "pending",
    "Исходный адрес найден в поиске: Conformal Coating Automation: The Final Step to Coating Success. Прямое открытие не подтверждено."
  ],
  [
    109,
    "Календарь",
    "День работников пищевой промышленности",
    "https://54.rosstat.gov.ru/storage/mediabank/Fb09p3G2/p54_PRESS268_2020.pdf#page=1",
    "limited",
    "Третье воскресенье октября независимо подтверждает публикация Костромастата; прямой доступ к исходному PDF не подтверждён."
  ],
  [
    123,
    "Словарь",
    "IUPAC: catalyst, C00876",
    "https://goldbook.iupac.org/terms/view/C00876",
    "pending",
    "Термин найден в указателе IUPAC. Ни страница термина, ни документированный JSON-адрес не открылись при проверке."
  ],
  [
    124,
    "Словарь",
    "IUPAC: product, P04861",
    "https://goldbook.iupac.org/terms/view/P04861",
    "pending",
    "Термин найден в указателе IUPAC. Ни страница термина, ни документированный JSON-адрес не открылись при проверке."
  ],
  [
    126,
    "Словарь",
    "IUPAC: extraction, E02302",
    "https://goldbook.iupac.org/terms/view/E02302",
    "pending",
    "Термин найден в указателе IUPAC. Ни страница термина, ни документированный JSON-адрес не открылись при проверке."
  ],
  [
    128,
    "Словарь",
    "ГК РФ, часть первая, статья 132",
    "https://rospatent.gov.ru/ru/documents/1-civil-code-of-the-russian-federation-part-one/download#page=154",
    "alternate",
    "Статья 132 подтверждалась отдельно; исходный PDF Роспатента сейчас не открылся.",
    "https://www.consultant.ru/document/cons_doc_LAW_5142/7b14f3572ac092fdf0b4b29126a3b93bf96e05b7/",
    "Читаемый текст статьи 132 в правовой базе"
  ],
  [
    130,
    "Словарь",
    "IUPAC: polymer composite, PT07242",
    "https://goldbook.iupac.org/terms/view/PT07242/plain",
    "pending",
    "Термин найден в указателе IUPAC. Ни страница термина, ни документированный JSON-адрес не открылись при проверке."
  ],
  [
    131,
    "Словарь",
    "IUPAC: polymer, P04735",
    "https://goldbook.iupac.org/terms/view/P04735",
    "pending",
    "Термин найден в указателе IUPAC. Ни страница термина, ни документированный JSON-адрес не открылись при проверке."
  ],
  [
    132,
    "Словарь",
    "IUPAC: plastic, 13915",
    "https://goldbook.iupac.org/terms/view/13915/plain",
    "pending",
    "Термин найден в указателе IUPAC. Ни страница термина, ни документированный JSON-адрес не открылись при проверке."
  ],
  [
    141,
    "Словарь",
    "ABPMP, профессия BPM",
    "https://www.abpmp.org/general/custom.asp?page=BPM_Profession",
    "pending",
    "Исходный адрес найден в поиске: The BPM Profession - ABPMP International. Прямое открытие не подтверждено."
  ],
  [
    156,
    "Конструктор · нормы",
    "Минстрой, приказ № 727/пр от 10.11.2026",
    "https://www.minstroyrf.gov.ru/docs/490990/",
    "limited",
    "Копия точного приказа открылась; официальный адрес с www и без и ФГИС ЦС снова не открылись. Главгосэкспертиза отдельно подтверждает 20-е изменение.",
    "https://base.garant.ru/415281759/",
    "Читаемая копия приказа № 727/пр в правовой базе"
  ],
  [
    160,
    "Библиография",
    "Статья «Elements for a Theory of Utopia Production»",
    "https://doi.org/10.5325/utopianstudies.30.3.0422",
    "limited",
    "Университетский репозиторий подтверждает публикацию. Исходный DOI привёл к проверке посетителя."
  ],
  [
    161,
    "Библиография",
    "Drass и Kiser, International Studies Quarterly",
    "https://academic.oup.com/isq/article-abstract/32/4/421/1805484",
    "limited",
    "У издателя и в академическом каталоге совпали авторы, том 32(4), страницы 421–438 и DOI 10.2307/2600591. Прямой вход в аннотацию не подтвердился."
  ],
  [
    162,
    "Библиография",
    "Библиография утопической литературы, UMSL",
    "https://profiles.umsl.edu/en/publications/utopian-literature-in-english-an-annotated-bibliography-from-1516/",
    "limited",
    "Официальный проект Penn State и карточка UMSL в индексе подтверждают автора и название библиографии. Главный адрес не открылся; страница об авторе не заменяет саму базу."
  ]
];
  const labels = {
    pending: 'Доступ не подтверждён',
    limited: 'Подтверждена только часть',
    alternate: 'Есть другой источник',
    archive: 'Архив',
    expired: 'Исходный адрес недоступен'
  };
  const labelsOnLink = {
    pending: 'доступ не подтверждён',
    limited: 'проверено частично',
    alternate: 'есть другой источник',
    archive: 'архив',
    expired: 'исходный адрес недоступен'
  };
  const index = new Map(rows.filter(row => row[3]).map(row => [new URL(row[3]).href, row]));
  const create = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const external = (path, label) => {
    const link = create('a', label);
    link.href = path;
    link.rel = 'noopener noreferrer';
    link.target = '_blank';
    return link;
  };
  let nextBadge = 0;
  function descriptionIds(anchor) {
    return (anchor.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
  }
  function decorate(anchor) {
    if (anchor.classList.contains('source-access-directory')) return;
    if (anchor.dataset.sourceAccess && anchor.dataset.sourceAccessHref === anchor.href) return;
    const mark = anchor.querySelector(':scope > [data-source-access-badge="true"]');
    if (mark) {
      const remaining = descriptionIds(anchor).filter(id => id !== mark.id);
      if (remaining.length) anchor.setAttribute('aria-describedby', remaining.join(' '));
      else anchor.removeAttribute('aria-describedby');
      mark.remove();
    }
    delete anchor.dataset.sourceAccess;
    delete anchor.dataset.sourceAccessHref;
    const row = index.get(anchor.href);
    if (!row) return;
    const kind = row[4];
    anchor.dataset.sourceAccess = kind;
    anchor.dataset.sourceAccessHref = anchor.href;
    if (kind === 'archive' && /архив/i.test(anchor.textContent)) return;
    if (!anchor.textContent.trim()) return;
    const badge = create('small', ' · ' + labelsOnLink[kind]);
    badge.dataset.sourceAccessBadge = 'true';
    badge.title = row[5];
    // Present the status as a description without changing the source link's name.
    badge.setAttribute('aria-hidden', 'true');
    do { badge.id = 'external-access-description-' + (++nextBadge); }
    while (document.getElementById(badge.id));
    anchor.append(badge);
    anchor.setAttribute('aria-describedby', [...descriptionIds(anchor), badge.id].join(' '));
  }
  function collect(root) {
    if (root instanceof HTMLAnchorElement && root.hasAttribute('href')) decorate(root);
    for (const anchor of root.querySelectorAll('a[href]')) decorate(anchor);
  }
  function directory(body) {
    const frag = document.createDocumentFragment();
    for (const [id, group, title, source, kind, note, alternative, alternateLabel, retiredSource] of rows) {
      const row = create('tr');
      row.id = 'source-' + id;
      row.dataset.kind = kind;
      const titleCell = create('th');
      titleCell.scope = 'row';
      titleCell.append(create('strong', title), create('small', group));
      const status = create('td');
      status.append(create('strong', labels[kind]), create('p', note));
      const links = create('td');
      if (source) links.append(external(source, 'Исходный адрес'));
      if (retiredSource) links.append(create('p', 'Недоступный исходный адрес (сохранён для истории): ' + retiredSource, 'retired-source'));
      if (alternative) {
        const second = create('p');
        second.append(external(alternative, alternateLabel));
        links.append(second);
      }
      row.append(titleCell, status, links);
      frag.append(row);
    }
    body.replaceChildren(frag);
    document.querySelector('[data-source-access-count]').textContent = String(rows.length);
  }
  const output = document.querySelector('[data-source-access-directory]');
  if (output) { directory(output); return; }
  const content = document.querySelector('main') || document.body;
  if (!content) return;
  collect(content);
  const observer = new MutationObserver(records => {
    for (const change of records) {
      if (change.type === 'attributes') {
        if (change.target instanceof HTMLAnchorElement) decorate(change.target);
        continue;
      }
      for (const node of change.addedNodes) if (node instanceof Element) collect(node);
    }
  });
  observer.observe(content, {subtree: true, childList: true, attributes: true, attributeFilter:['href']});
  const footer = location.pathname === new URL('resources.html', here).pathname ? document.querySelector('footer') : null;
  if (footer) {
    const link = create('a', 'Статус внешних источников', 'source-access-directory');
    link.href = new URL('source-access.html', here).href;
    const line = create('p');
    line.append(link);
    footer.append(line);
  }
})();
