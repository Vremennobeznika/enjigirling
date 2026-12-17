'use strict';
const presets={"Программирование":[["Функциональность","Основные сценарии и граничные случаи","Запустить тесты на нормальных, ошибочных и граничных входах","Ожидаемые результаты совпадают с фактическими"],["Безопасность","Валидация и права доступа","Проверить недоверенные входы, секреты и разрешения","Нет подтверждённых критических нарушений; ограничения задокументированы"],["Регрессия","Существующие функции","Запустить существующий набор тестов","Нет новых необъяснённых падений"],["Развёртывание","Сборка и запуск","Выполнить чистую сборку и запуск по инструкции","Воспроизводимый запуск в целевой среде"]],"Исследование":[["Источники","Подтверждение утверждений","Открыть первоисточники, сверить контекст и даты","Каждое существенное утверждение имеет подтверждение или маркировку неопределённости"],["Методология","Выборка и ограничения","Проверить методы, смещения и альтернативные объяснения","Ограничения явно описаны"],["Расчёты","Числа и единицы","Независимо пересчитать существенные результаты","Расчёты воспроизводимы"],["Выводы","Соответствие доказательствам","Сопоставить выводы с данными","Нет необоснованной причинности или категоричности"]],"Производство":[["Технология","Соответствие техпроцессу","Сверить операции с утверждённой документацией","Соответствие установленным требованиям"],["Качество","Измерения и допуски","Проверить по утверждённой методике контроля","Результаты в установленных допусках"],["Безопасность","Опасности и защитные меры","Проверить применимые требования и документированную оценку рисков","Компетентный специалист подтвердил допустимость"],["Прослеживаемость","Партии и записи","Сверить идентификаторы, журналы и документы","Прослеживаемость подтверждена"]],"Организация":[["Объём","Полнота поручения","Сверить результат с исходным заданием","Все согласованные результаты представлены"],["Сроки","Даты и зависимости","Сверить календарь и подтверждения","Сроки и отклонения отражены"],["Документы","Реквизиты и версии","Проверить полноту и актуальность документов","Нет необъяснённых расхождений"],["Передача","Ответственные и следующие действия","Проверить наличие подтверждений и владельцев","Ответственность и остаточные задачи определены"]]};
function buildPrompt(v){
 const sections=[["Роль и область",v.domain],["Задача",v.task],["Исходные данные",v.context],["Требуемый результат",v.output],["Ограничения",v.constraints],["Критерии приёмки",v.criteria],["Доступные инструменты",v.tools]];
 return "# Рабочая инструкция для ИИ\n\n"+sections.map(([k,x],i)=>`## ${i+1}. ${k}\n${x.trim()||"Не указано. Не додумывай существенные условия; обозначь пробелы."}`).join("\n\n")+"\n\n## 8. Порядок работы\n- Проверь исходные данные и противоречия. Сформулируй проверяемый результат.\n- Выполни доступные действия, не подменяй исполнение планом.\n- Проверяй изменчивые и существенные факты по первоисточникам; отделяй факты от гипотез.\n- Не утверждай, что тест, поиск, публикация или внешнее действие выполнены, без доказательства.\n- Не раскрывай секреты и персональные данные. Не совершай необратимых действий без необходимых полномочий.\n- Если проверка невозможна, укажи причину, риск и остаточные действия.\n\n## 9. Отчёт\nРезультат; доказательства; матрица проверок; ограничения; решение о готовности. Непроверенное не считать пройденным.";
}
function buildRows(domain,custom){
 const base=presets[domain]||[];
 return [...base,...custom.split("\n").map(x=>x.trim()).filter(Boolean).map(x=>["Дополнительное требование",x,"Установить проверяемый метод и выполнить проверку","Согласованный критерий выполнен"])].map((x,i)=>({id:`QA-${String(i+1).padStart(2,"0")}`,area:x[0],item:x[1],method:x[2],criterion:x[3],priority:"Критический",status:"Не проверено",evidence:""}));
}
function asMarkdown(rows,task){
 const esc=x=>String(x).replace(/\\/g,"\\\\").replace(/\|/g,"\\|").replace(/\r?\n/g," ");
 return `# Матрица QA\n\nЗадача: ${task||"Не указана"}\n\n| ID | Область | Проверка | Метод | Критерий | Приоритет | Статус | Доказательство |\n|---|---|---|---|---|---|---|---|\n`+rows.map(r=>"| "+Object.values(r).map(esc).join(" | ")+" |").join("\n")+"\n\nРешение о готовности: "+decision(rows)+"\n";
}
function decision(rows){
 if(!rows.length)return "Не определено";
 if(rows.some(r=>r.status==="Не пройдено"||r.status==="Заблокировано"))return "NO-GO: есть непройденные или заблокированные проверки";
 if(rows.some(r=>r.status!=="Пройдено"||!["area","item","method","criterion","evidence"].every(k=>String(r[k]||"").trim())))return "Не подтверждено: не все проверки заполнены и пройдены с доказательствами";
 return "Все строки отмечены как пройденные с доказательствами; требуется ответственная приёмка.";
}
function csv(rows){const q=x=>'"'+String(x).replace(/^(?:\s*[=+\-@]|[\t\r\n])/,"'$&").replace(/"/g,'""')+'"';return "\ufeff"+["ID","Область","Проверка","Метод","Критерий","Приоритет","Статус","Доказательство"].map(q).join(";")+"\r\n"+rows.map(r=>Object.values(r).map(q).join(";")).join("\r\n");}
(function(){
 const $=id=>document.getElementById(id);
 function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function copy(value,status){try{await navigator.clipboard.writeText(value);status.textContent='Скопировано.';}catch(e){status.textContent='Не удалось скопировать автоматически. Выделите текст и скопируйте вручную.';}}
 const pf=$('promptBuilder'),out=$('promptResult'),ps=$('promptStatus');
 pf.addEventListener('submit',e=>{e.preventDefault();const v=Object.fromEntries(new FormData(pf));if(!v.task.trim()){ps.textContent='Введите содержательную задачу.';return;}out.value=buildPrompt(v);ps.textContent='Промпт сформирован. Его можно редактировать.';});
 pf.addEventListener('reset',()=>{out.value='';ps.textContent='';});
 $('promptCopy').addEventListener('click',()=>out.value?copy(out.value,ps):ps.textContent='Сначала сформируйте промпт.');
 $('promptDownload').addEventListener('click',()=>out.value?download('prompt.md',out.value,'text/markdown;charset=utf-8'):ps.textContent='Сначала сформируйте промпт.');
 let rows=[],task='';const body=$('qaRows'),status=$('qaStatus'),result=$('qaResult');
 function refresh(){result.value=asMarkdown(rows,task);status.textContent=decision(rows);}
 const qaFieldLabels={id:'ID',area:'Область',item:'Проверка',method:'Метод',criterion:'Критерий',priority:'Приоритет',status:'Статус',evidence:'Доказательство'};
 function render(){
  body.replaceChildren();
  for(const r of rows){
   const tr=document.createElement('tr');tr.setAttribute('role','row');
   for(const [k,label] of Object.entries(qaFieldLabels)){
    const td=document.createElement('td');td.setAttribute('role','cell');
    if(k==='id'){td.textContent=r[k];}
    else{
     const caption=document.createElement('span');caption.className='qa-mobile-label';caption.textContent=label;caption.setAttribute('aria-hidden','true');
     let el;
     if(k==='status'||k==='priority'){
      el=document.createElement('select');
      for(const v of (k==='status'?['Не проверено','Пройдено','Не пройдено','Заблокировано']:['Критический','Высокий','Средний','Низкий'])){
       const o=document.createElement('option');o.value=v;o.textContent=v;el.append(o);
      }
     }else{el=document.createElement('textarea');el.rows=3;}
     el.value=r[k];el.setAttribute('aria-label',r.id+' '+label);
     el.addEventListener('input',()=>{r[k]=el.value;refresh();});
     td.append(caption,el);
    }
    tr.append(td);
   }
   const td=document.createElement('td'),button=document.createElement('button');td.setAttribute('role','cell');
   button.type='button';button.textContent='Удалить';button.setAttribute('aria-label','Удалить '+r.id);
   button.addEventListener('click',()=>{rows=rows.filter(x=>x!==r);render();});
   td.append(button);tr.append(td);body.append(tr);
  }
  refresh();
 }
 $('qaTask').addEventListener('input',()=>{task=$('qaTask').value.trim();if(rows.length)refresh();});
 $('qaBuilder').addEventListener('submit',e=>{e.preventDefault();if(!$('qaTask').value.trim()){status.textContent='Введите содержательную задачу.';return;}if(rows.length&&!confirm('Заменить текущую матрицу? Несохранённые изменения будут потеряны.'))return;task=$('qaTask').value;rows=buildRows($('qaDomain').value,$('qaCustom').value);render();});
 $('qaAdd').addEventListener('click',()=>{task=$('qaTask').value.trim();if(!task){status.textContent='Введите задачу перед добавлением проверки.';return;}let n=1;while(rows.some(r=>r.id==='QA-'+String(n).padStart(2,'0')))n++;rows.push({id:'QA-'+String(n).padStart(2,'0'),area:'',item:'',method:'',criterion:'',priority:'Критический',status:'Не проверено',evidence:''});render();});
 $('qaCopy').addEventListener('click',()=>rows.length?copy(result.value,status):status.textContent='Сначала создайте матрицу.');
 $('qaMd').addEventListener('click',()=>rows.length?download('qa-matrix.md',result.value,'text/markdown;charset=utf-8'):status.textContent='Сначала создайте матрицу.');
 $('qaCsv').addEventListener('click',()=>rows.length?download('qa-matrix.csv',csv(rows),'text/csv;charset=utf-8'):status.textContent='Сначала создайте матрицу.');

 const examples={
  checklist:{domain:"Программирование",task:"Сделай учебный чек-лист на выставку.",context:"Три пункта: бейдж, блокнот, зарядка. Данные вымышленные.",output:"Рабочий список и короткий отчёт о проверке.",constraints:"Не отмечай проверку как пройденную, если страницу открыть не удалось.",criteria:"Отметка «Блокнот» остаётся после перезагрузки.",tools:"Браузер, если доступен.",method:"Отметить «Блокнот», перезагрузить страницу и сравнить состояние.",check:"Сохранение отметки после перезагрузки"},
  source:{domain:"Исследование",task:"Определи, во сколько откроется вымышленная мастерская.",context:"Учебные объявления: 12 мая — открытие в 10:00; 13 мая — исправление: вместо 10:00 открытие в 11:00.",output:"Время открытия и фраза из объявления, на которое ты опираешься.",constraints:"Пользуйся только приведёнными объявлениями. Не придумывай ссылки.",criteria:"Названо 11:00, указано исправление от 13 мая.",tools:"Два объявления в исходных данных.",method:"Сравнить время и дату в ответе с исправлением от 13 мая.",check:"Ответ опирается на исправленное объявление"},
  handoff:{domain:"Организация",task:"Передай следующему исполнителю учебный чек-лист.",context:"Список из трёх вещей уже готов. Сохранение отметок после обновления никто не проверял.",output:"Короткая записка: что готово, что не проверено и что делать дальше.",constraints:"Не передавай весь диалог. Не выдавай ещё не проведённую проверку за результат.",criteria:"Указано, что сохранение не проверено; следующий шаг — отметить пункт и обновить страницу.",tools:"Только эта вводная.",method:"Прочитать записку и сверить статус и следующий шаг с вводной.",check:"Передача задачи сохраняет статус непроверенного"}
 };
 const practiceStatus=$("practiceStatus");
 for(const button of document.querySelectorAll("[data-example][data-mode]")){
  button.hidden=false;
  button.addEventListener("click",()=>{
   const ex=examples[button.dataset.example];
   if(!ex || !practiceStatus)return;
   if(button.dataset.mode==="prompt"){
    const input=[...pf.querySelectorAll("textarea")];
    if(input.some(el=>el.value.trim())||out.value.trim()||pf.elements.namedItem("domain").selectedIndex!==0){
     practiceStatus.textContent="В конструкторе промптов уже есть твои данные. Ничего не заменила.";return;
    }
    for(const key of ["domain","task","context","output","constraints","criteria","tools"])pf.elements.namedItem(key).value=ex[key];
    ps.textContent="Учебный пример подставлен. Можно изменить поля перед формированием промпта.";
    practiceStatus.textContent="Запрос подставлен.";
    pf.elements.namedItem("task").focus();
   }else{
    if(rows.length||$("qaTask").value.trim()||$("qaCustom").value.trim()||$("qaDomain").selectedIndex!==0){
     practiceStatus.textContent="В конструкторе проверок уже есть твои данные. Ничего не заменила.";return;
    }
    $("qaDomain").value=ex.domain;
    $("qaTask").value=ex.task;
    task=ex.task;
    rows=[{id:"QA-01",area:ex.domain,item:ex.check,method:ex.method,criterion:ex.criteria,priority:"Высокий",status:"Не проверено",evidence:""}];
    render();
    practiceStatus.textContent="Одна учебная проверка подставлена.";
    $("qaTask").focus();
   }
  });
 }
})();
