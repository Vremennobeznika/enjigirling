(function(root){
"use strict";
const enc=new TextEncoder(),dec=new TextDecoder();
const weather=typeof module!=="undefined"?require("./document-builder-weather.js"):root.documentBuilderWeather;
const MAX=8*1024*1024;
const permitPattern=/наряд[а-яё]*[\s‑–—-]+допуск/iu;
const pprPattern=/проект[а-яё]*\s+производства\s+работ|(?:^|[^а-яё])ппр(?=$|[^а-яё])/iu;
const techCardPattern=/технологическ[а-яё]*\s+карт|техкарт/iu;
const technicalIds=["permit","ppr","techCard"];
const types=[
 ["contract","Договор",/(?:договор|контракт)/i,["customer","executor","subject","amount","tax","payment","period","number","date","terms","acceptance","liability","termination"]],
 ["act","Акт выполненных работ",/(?:^|[\s,;])акт(?:а|ы|ов)?(?=[\s,;.]|$)/i,["customer","executor","subject","amount","tax","contractRef","date","number","completed","acceptance"]],
 ["offer","Коммерческое предложение",/(?:коммерческ\w*\s+предложен|коммерческое предложение|(?:^|[\s,;])кп(?=[\s,;.]|$))/i,["customer","executor","subject","amount","tax","period","payment","date"]],
 ["invoice","Счёт на оплату",/(?:сч[её]т\s+на\s+оплат|(?:^|[\s,;])сч[её]т(?=[\s,;.]|$))/i,["customer","executor","subject","amount","tax","number","date","paymentDetails"]],
 ["letter","Письмо",/(?:письмо|запрос|уведомление)/i,["customer","executor","subject","body","date"]],
 ["spec","Техническое задание",/(?:техническое задание|(?:^|[\s,;])тз(?=[\s,;.]|$))/i,["customer","executor","subject","requirements","period","date","acceptance"]],
 ["permit","Наряд-допуск",permitPattern,["executor","subject","number","date","permitBasis","permitPeriod","permitPeople","permitMeasures","permitConfirmations","permitEmergency","permitClose"]],
 ["ppr","Проект производства работ",pprPattern,["executor","subject","number","date","pprBasis","pprSchedule","pprOperations","pprResources","pprMeasures","pprEmergency","pprAcceptance","pprAttachments"]],
 ["techCard","Технологическая карта",techCardPattern,["executor","subject","number","date","cardBasis","cardSteps","cardResources","cardMeasures","cardEmergency","cardControl","cardAttachments"]]
];
const labels={customer:"Заказчик / получатель — реквизиты",executor:"Исполнитель / отправитель — реквизиты",subject:"Предмет / наименование работ",amount:"Стоимость",tax:"НДС / налоговый статус цены",payment:"Условия оплаты",period:"Срок выполнения",number:"Номер документа",date:"Дата документа",contractRef:"Номер и дата договора",completed:"Фактически выполненные работы",paymentDetails:"Банковские реквизиты для оплаты",body:"Текст письма",requirements:"Технические требования",terms:"Дополнительные условия (или «не согласованы»)",acceptance:"Порядок / результат приёмки",liability:"Условия ответственности",termination:"Условия прекращения договора"};
const technicalLabels={
 permitBasis:"Наряд: основание и реквизиты применяемой формы",permitPeriod:"Наряд: дата и время начала и окончания",permitPeople:"Наряд: ответственные, допускающий, руководитель и состав бригады",permitMeasures:"Наряд: опасности, меры защиты и подготовка места",permitConfirmations:"Наряд: порядок проверки готовности, инструктажа и допуска",permitEmergency:"Наряд: связь и действия при аварии",permitClose:"Наряд: порядок сдачи места и закрытия",
 pprBasis:"ППР: исходные документы, чертежи и проверенные нормы",pprSchedule:"ППР: график работ, границы участка и совмещение работ",pprOperations:"ППР: операции и последовательность по утверждаемой технологии",pprResources:"ППР: персонал, машины, оснастка и материалы",pprMeasures:"ППР: риски и утверждаемые меры защиты",pprEmergency:"ППР: аварийный порядок и связь",pprAcceptance:"ППР: контроль качества, контрольные точки и приёмка",pprAttachments:"ППР: перечень приложений, схем и документов",
 cardBasis:"Техкарта: операция, исходные требования и проверенные нормы",cardSteps:"Техкарта: переходы, параметры и ограничения по исходной технологии",cardResources:"Техкарта: исполнители, оборудование, оснастка и материалы",cardMeasures:"Техкарта: опасности и меры защиты",cardEmergency:"Техкарта: условия остановки и аварийные действия",cardControl:"Техкарта: контрольные точки и критерии приёмки",cardAttachments:"Техкарта: схемы, приложения и записи контроля"
};
Object.assign(labels,technicalLabels);
const aliases={
 customer:/^(?:заказчик|покупатель|получатель|клиент)(?:\s+\/\s+получатель)?\s*[:=]\s*/i,
 executor:/^(?:исполнитель|подрядчик|поставщик|продавец|отправитель)\s*[:=]\s*/i,
 subject:/^(?:предмет|работы|услуги|наименование работ)\s*[:=]\s*/i,
 amount:/^(?:стоимость(?:\s+и\s+ндс)?|сумма|цена|итого)\s*[:=]\s*/i,
 tax:/^(?:ндс|налоговый статус цены)\s*[:=]\s*/i,
 payment:/^(?:условия оплаты|оплата)\s*[:=]\s*/i,
 period:/^(?:срок(?:и)?(?: выполнения)?)\s*[:=]\s*/i,
 number:/^(?:номер документа|номер|№)\s*[:=]\s*/i,
 date:/^(?:дата документа|дата)\s*[:=]\s*/i,
 contractRef:/^(?:договор(?:\s+основание)?|номер и дата договора)\s*[:=]\s*/i,
 completed:/^(?:фактически выполненные работы|выполнено)\s*[:=]\s*/i,
 paymentDetails:/^(?:банковские реквизиты для оплаты|реквизиты для оплаты)\s*[:=]\s*/i,
 body:/^(?:текст письма|текст)\s*[:=]\s*/i,
 requirements:/^(?:технические требования|требования)\s*[:=]\s*/i,
 terms:/^(?:дополнительные условия)\s*[:=]\s*/i,
 acceptance:/^(?:приёмка|приемка|порядок приёмки|порядок приемки|результат приёмки|результат приемки|критерии приёмки)\s*[:=]\s*/i,
 liability:/^(?:ответственность|условия ответственности)\s*[:=]\s*/i,
 termination:/^(?:прекращение договора|расторжение|условия прекращения договора)\s*[:=]\s*/i
};
const operationalRequest=/(разрешени[а-яё]*\s+на\s+(?:производство|начало|проведение)\s+работ|инструкци[а-яё]*\s+(?:по\s+охране\s+труда|по\s+безопасности))/iu;
const normalizeScope=s=>String(s??"").normalize("NFKC").trim().toLowerCase().replace(/ё/g,"е").replace(/\s+/gu," ");
function checkTask(task){
 if(operationalRequest.test(String(task??"")))throw Error("Конструктор не утверждает разрешения и не составляет инструкции по безопасности. Выберите наряд-допуск, ППР или технологическую карту для подготовки к согласованию.");
}
function amountCents(raw){
 const s=String(raw??"").trim().replace(/[\u00a0\u202f]/g," ").replace(/ *(?:₽|руб\.?|RUB)$/iu,"");
 const m=s.match(/^(\d{1,3}(?: \d{3})+|\d+)(?:[.,](\d{1,2}))?$/);
 if(!m||m[1].length>26)return null;
 return BigInt(m[1].replace(/ /g,""))*100n+BigInt((m[2]||"").padEnd(2,"0"));
}
function checkAmount(ids,data,estimate){
 if(!types.some(t=>ids.includes(t[0])&&t[3].includes("amount")))return;
 const cents=amountCents(data.amount);
 if(cents===null)throw Error("Укажите стоимость одной суммой в рублях, не более двух знаков после запятой.");
 if(estimate&&cents!==amountCents(estimate.total))throw Error("Стоимость отличается от итога сметы. Исправьте сумму или загрузите другой проект.");
}
function scaledQuantity(raw){
 const m=String(raw??"").trim().match(/^(\d{1,15})(?:[.,](\d{1,8}))?$/);
 return m?BigInt(m[1])*100000000n+BigInt((m[2]||"").padEnd(8,"0")):null;
}
function scopeGaps(workText,rows){
 const byName=new Map();
 for(const row of rows){const key=normalizeScope(row.name);const matches=byName.get(key)||[];matches.push(row);byName.set(key,matches);}
 return workLines(workText).flatMap(line=>{
  const parts=line.match(/^(.+?)\s+[—–-]\s+(\d+(?:[.,]\d+)?)\s+([^\d\s].*)$/);
  const hits=byName.get(normalizeScope(parts?parts[1]:line));
  if(!hits)return [{line,reason:"нет строки в смете"}];
  if(hits.length!==1)return [{line,reason:"несколько строк с одинаковым названием; уточните перечень"}];
  if(!parts)return [];
  const row=hits[0],qty=scaledQuantity(parts[2]),values=row.qty.map(scaledQuantity);
  if(normalizeScope(parts[3]).replace(/\.$/,"")!==normalizeScope(row.unit).replace(/\.$/,"")||qty===null||values.includes(null)||values.reduce((a,b)=>a+b,0n)!==qty)return [{line,reason:"объём или единица не совпадают со сметой"}];
  return [];
 });
}
function safetyGaps(ids,review){
 if(!ids.some(id=>["contract","act","spec",...technicalIds].includes(id)))return [];
 const gaps=[];
 if(!String(review?.site||"").trim())gaps.push("объект или зону работ");
 if(!String(review?.conditions||"").trim())gaps.push("условия и ограничения на объекте");
 if(!["potential","not-identified"].includes(review?.risks))gaps.push("предварительный статус опасностей");
 if(!String(review?.reference||"").trim())gaps.push("ссылку или реквизиты записи об оценке рисков");
 return gaps;
}
const shortcuts={contract:["контракт"],act:["акт работ"],offer:["кп","предложение"],invoice:["счет"],letter:["письмо","уведомление"],spec:["тз","техзадание"],permit:["наряд","допуск"],ppr:["ппр"],techCard:["техкарта","тех карта"]};
function suggestions(query){
 const q=normalizeScope(query);
 return q?types.filter(([id,title])=>[title,...shortcuts[id]].some(name=>normalizeScope(name).includes(q))):types;
}
const quickPrefixes={кп:"offer",дог:"contract",акт:"act",счет:"invoice",тз:"spec",нар:"permit",наряд:"permit",ппр:"ppr",техкарта:"techCard",письмо:"letter"};
function quickRequest(raw){
 const m=String(raw??"").trim().match(/^([а-яё]+)(?:\s*[:—–]\s*|\s+)(.+)$/iu);
 if(!m)return null;
 const id=Object.hasOwn(quickPrefixes,normalizeScope(m[1]))?quickPrefixes[normalizeScope(m[1])]:null;
 const work=m[2].trim();
 if(!id||!work||/^(?:и|или|для)(?:\s|$)/iu.test(work)||selected(work,"").length||operationalRequest.test(raw))return null;
 return {id,work};
}
function workLines(value){return String(value??"").replace(/\r\n?/g,"\n").split("\n").map(line=>line.trim()).filter(Boolean);}
function selected(task,works){const request=String(task??"").trim();return !request&&workLines(works).length?["offer"]:types.filter(t=>t[2].test(request)).map(t=>t[0]);}
function applyWorks(data,works){
 const lines=workLines(works);
 if(!lines.length)return data;
 const prior=String(data.subject??"").trim();
 const norm=v=>v.trim().toLowerCase().replace(/\s+/g," ").replace(/ё/g,"е");
 const seen=new Set(prior.split("\n").map(norm).filter(Boolean));
 const added=lines.filter(line=>{const key=norm(line);if(seen.has(key))return false;seen.add(key);return true;});
 data.subject=[prior,...added].filter(Boolean).join("\n");
 return data;
}
function parse(task,source){
 const data=Object.create(null), conflicts=[], unassigned=[];
 const append=(key,value)=>{if(!value.trim())return;if(data[key]&&data[key]!==value){conflicts.push(key);return;}data[key]=value;};
 const lines=String(source||"").replace(/\r\n?/g,"\n").split("\n").map(line=>line.replace(/^(заказчик|исполнитель|покупатель|поставщик|подрядчик|получатель|отправитель)\s*$/i,"$1:").replace(/^(заказчик|исполнитель|стоимость|ндс|дата|предмет|срок|оплата|номер);/i,"$1: "));
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim();if(!line)continue;
  const key=Object.keys(aliases).find(k=>aliases[k].test(line));
  if(key){let value=line.replace(aliases[key],"");
   if(["customer","executor","paymentDetails","body","requirements","completed","terms","acceptance","liability","termination","subject"].includes(key)){
    while(i+1<lines.length&&!Object.values(aliases).some(rx=>rx.test(lines[i+1].trim()))){const next=lines[++i].trim();if(next)value+=(value?"\n":"")+next;}
   }
   append(key,value.trim());continue;
  }
  unassigned.push(line);
 }
 if(!data.subject){const m=String(task).match(/(?:договор|контракт|кп|коммерческое предложение|сч[её]т|акт|тз|техническое задание)\s+(?:на|по|за)\s+([^,;\n]+)/i);if(m)data.subject=m[1].trim();}
 return {data,conflicts:[...new Set(conflicts)],unassigned};
}
function mergeSources(task,sources){
 const data=Object.create(null),conflicts=new Set(),unassigned=[];
 for(const src of sources){
  const parsed=parse("",src.text);
  for(const key of parsed.conflicts)conflicts.add(key);
  for(const [key,value] of Object.entries(parsed.data)){
   if(data[key]&&data[key]!==value){conflicts.add(key);unassigned.push({name:src.name+" — конфликт: "+labels[key],text:value});}
   else data[key]=value;
  }
  if(parsed.unassigned.length)unassigned.push({name:src.name,text:parsed.unassigned.join("\n")});
 }
 if(!data.subject){const fromTask=parse(task,"");if(fromTask.data.subject)data.subject=fromTask.data.subject;}
 return {data,conflicts:[...conflicts],unassigned};
}
function missing(ids,data,conflicts=[]){const needed=new Set(types.filter(t=>ids.includes(t[0])).flatMap(t=>t[3]));return [...needed].filter(k=>!String(data[k]||"").trim()||conflicts.includes(k));}
const xml=s=>String(s??"").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
function crc(a){let c=-1;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^-1)>>>0;}
function zip(files){const parts=[],central=[];let offset=0,size=0;function header(n){const a=new Uint8Array(n);return [a,new DataView(a.buffer)];}
 for(const [name,value] of Object.entries(files)){const n=enc.encode(name),data=typeof value==="string"?enc.encode(value):value,c=crc(data);let [h,v]=header(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,c,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);parts.push(h,n,data);let [d,w]=header(46);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint32(16,c,true);w.setUint32(20,data.length,true);w.setUint32(24,data.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);central.push(d,n);offset+=h.length+n.length+data.length;size+=d.length+n.length;}
 let [e,v]=header(22);v.setUint32(0,0x06054b50,true);v.setUint16(8,Object.keys(files).length,true);v.setUint16(10,Object.keys(files).length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);const out=new Uint8Array(offset+size+22);let p=0;for(const a of [...parts,...central,e]){out.set(a,p);p+=a.length;}return out;
}
function formatDate(raw){
 const s=String(raw??"").trim(),m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/)||s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
 const [year,month,day]=m?(m[1].length===4?[m[1],m[2],m[3]]:[m[3],m[2],m[1]]):[];
 const date=new Date(Date.UTC(+year,+month-1,+day));
 if(!m||+year<1900||date.getUTCFullYear()!==+year||date.getUTCMonth()!==+month-1||date.getUTCDate()!==+day)throw Error("Укажите настоящую дату документа в формате ДД.ММ.ГГГГ.");
 return day.padStart(2,"0")+"."+month.padStart(2,"0")+"."+year;
}
function validateDocument(data){
 const date=formatDate(data.date);
 for(const key of ["customer","executor"]){
  const value=String(data[key]??"").trim();
  if(value&&!/\p{L}/u.test(value))throw Error("Укажите название или имя: "+labels[key]+". Одних цифр недостаточно.");
 }
 for(const key of ["tax","period","payment"]){
  if(/^\s*\d+(?:[.,]\d+)?\s*$/u.test(String(data[key]??"")))throw Error("Уточните поле «"+labels[key]+"»: одних цифр недостаточно.");
 }
 return date;
}
function rubles(value){
 const cents=amountCents(value);
 return cents===null?String(value):new Intl.NumberFormat("ru-RU").format(cents/100n)+","+String(cents%100n).padStart(2,"0")+" ₽";
}
function paragraphs(id,d,context={}){const t=types.find(x=>x[0]===id);if(!t)throw Error("Неизвестный тип документа");
 const absent=missing([id],d);if(absent.length)throw Error("Заполните: "+absent.map(k=>labels[k]).join(", "));
 const gaps=safetyGaps([id],context.safety);
 if(gaps.length)throw Error("Не заполнены исходные данные для проекта: "+gaps.join(", ")+".");
 checkAmount([id],d,context.estimate);
 const weatherRecord=weather.requireRecord([id],context.weather);
 const p=[{text:t[1]+(d.number?" № "+d.number:""),heading:true},{text:"Дата: "+validateDocument(d)}];
 function section(name,value){p.push({text:name,bold:true});for(const line of String(value).split("\n"))p.push({text:line});}
 if(id==="contract"){
  section("1. Стороны", "Заказчик: "+d.customer+"\nИсполнитель: "+d.executor);
  section("2. Предмет",d.subject);
  section("3. Стоимость и порядок расчётов",d.amount+"\n"+d.tax+"\n"+d.payment);
  section("4. Срок выполнения",d.period);
  section("5. Согласованные дополнительные условия",d.terms);
  section("6. Приёмка",d.acceptance);section("7. Ответственность",d.liability);section("8. Прекращение договора",d.termination);
 }else if(id==="act"){
  section("Стороны", "Заказчик: "+d.customer+"\nИсполнитель: "+d.executor);
  section("Основание",d.contractRef);
  section("Предмет",d.subject);
  section("Фактически выполненные работы",d.completed);
  section("Стоимость",d.amount+"\n"+d.tax);
  section("Результат приёмки и замечания",d.acceptance);
 }else if(id==="offer"){
  p.push({table:true,header:["Кому","От кого"],rows:[[d.customer,d.executor]],widths:[.5,.5]});
  p.push({text:"Перечень работ",bold:true});
  if(context.estimate){
   if(d.subject!=="Работы по приложенной смете")p.push({text:d.subject});
   p.push({table:true,header:["№","Работа","Объём / ед.","Цена","Сумма"],widths:[.06,.42,.18,.16,.18],
    rows:context.estimate.rows.map((r,i)=>[String(i+1),r.name,r.qty.map((q,j)=>(r.qty.length>1?context.estimate.objects[j]+": ":"")+q+" "+r.unit).join("\n"),rubles(r.rate),rubles(r.total)])});
   if(Number(context.estimate.extra)>0)section("Дополнительная надбавка",context.estimate.extra+" %");
  }else{
   p.push({table:true,header:["№","Работа / услуга"],widths:[.08,.92],rows:workLines(d.subject).map((text,index)=>[String(index+1),text])});
  }
  section("Стоимость предложения",rubles(d.amount)+"\n"+(/НДС/i.test(d.tax)?d.tax:"НДС: "+d.tax));
  section("Условия", "Оплата: "+d.payment+"\nСрок выполнения: "+d.period);
 }else if(id==="invoice"){
  section("Плательщик",d.customer);section("Получатель",d.executor);
  section("Наименование",d.subject);section("К оплате",d.amount+"\n"+d.tax);section("Реквизиты для оплаты",d.paymentDetails);
 }else if(id==="letter"){
  section("Получатель",d.customer);section("Отправитель",d.executor);section("Тема",d.subject);section("Текст",d.body);
 }else if(id==="spec"){
  section("Заказчик",d.customer);section("Исполнитель",d.executor);section("Цель и предмет",d.subject);section("Требования",d.requirements);section("Срок",d.period);section("Критерии приёмки",d.acceptance);
 }else if(technicalIds.includes(id)){
  section("Организация",d.executor);section("Работы",d.subject);
  for(const key of t[3].filter(k=>Object.hasOwn(technicalLabels,k)))section(technicalLabels[key].replace(/^[^:]+: /,""),d[key]);
 }
 if(context.estimateText&&id!=="offer")section("Позиции и объёмы из подключённой сметы",context.estimateText);
 const review=context.safety||{};
 if(review.site||review.conditions||review.reference)section("Исходные условия",[
  review.site&&"Объект / зона: "+review.site,review.conditions&&"Условия: "+review.conditions,
  review.reference&&"Запись об оценке рисков: "+review.reference].filter(Boolean).join("\n"));
 if(id!=="offer"&&context.estimate&&workLines(context.workText).length)section("Заявленный перечень работ",workLines(context.workText).join("\n"));
 if(weatherRecord)section("Погодные условия",weather.describe(context.weather,weatherRecord));
 if(["contract","act","spec"].includes(id))p.push({text:"Заказчик: _____________________"},{text:"Исполнитель: _____________________"});else if(!technicalIds.includes(id))p.push({text:"Подпись: _____________________"});
 return p;
}
function docx(id,data,context){
 const pre='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
 function para(p,cell=false){
  const size=p.heading?34:p.bold?24:22;
  const before=cell?0:p.heading?0:p.bold?200:0,after=cell?0:p.heading?210:p.bold?55:85;
  const content=String(p.text??"").split("\n").map(line=>'<w:t xml:space="preserve">'+xml(line)+'</w:t>').join("<w:br/>");
  return '<w:p><w:pPr>'+(p.heading?'<w:jc w:val="center"/>':'')+((p.heading||p.bold)?'<w:keepNext/>':'')+'<w:spacing w:before="'+before+'" w:after="'+after+'" w:line="270" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'+(p.heading||p.bold?'<w:b/>':'')+'<w:sz w:val="'+size+'"/></w:rPr>'+content+'</w:r></w:p>';
 }
 function table(p){
  const widths=p.widths.map(f=>Math.round(f*9300));
  const borders=["top","left","bottom","right","insideH","insideV"].map(side=>'<w:'+side+' w:val="single" w:sz="4" w:color="B7BDC2"/>').join("");
  const row=(values,header)=>'<w:tr>'+(header?'<w:trPr><w:tblHeader/></w:trPr>':'')+values.map((text,i)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[i]+'" w:type="dxa"/>'+(header?'<w:shd w:val="clear" w:fill="EEF1F4"/>':'')+'</w:tcPr>'+para({text,bold:header},true)+'</w:tc>').join("")+'</w:tr>';
  return '<w:tbl><w:tblPr><w:tblW w:w="9300" w:type="dxa"/><w:tblBorders>'+borders+'</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="70" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+widths.map(v=>'<w:gridCol w:w="'+v+'"/>').join("")+'</w:tblGrid>'+row(p.header,true)+p.rows.map(r=>row(r,false)).join("")+'</w:tbl>';
 }
 const ps=paragraphs(id,data,context).map(p=>p.table?table(p):para(p)).join("");
 return zip({"[Content_Types].xml":pre+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',"_rels/.rels":pre+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',"word/document.xml":pre+'<w:document xmlns:w="'+ns+'"><w:body>'+ps+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1417"/></w:sectPr></w:body></w:document>'});
}
function fromEstimate(project,calc){if(!project||!Array.isArray(project.objects)||!project.objects.length||!Array.isArray(project.rows)||!project.rows.length||project.rows.length>500||project.objects.length>50)throw Error("Некорректный проект сметы");
 if(project.objects.some(x=>typeof x!=="string"||!x.trim()))throw Error("Заполните объекты сметы");
 const rows=project.rows.map(r=>{if(!r||typeof r.name!=="string"||!r.name.trim()||typeof r.unit!=="string"||!r.unit.trim()||!Array.isArray(r.qty)||r.qty.length!==project.objects.length||!Array.isArray(r.quotes)||r.quotes.length>100)throw Error("Неполная позиция сметы");const z=calc.row(r,project);if(z.rate===null||z.total===null||!Number.isFinite(z.rate)||!Number.isFinite(z.total))throw Error("Смета не рассчитана: "+r.name+" ("+z.status+").");return {name:r.name,unit:r.unit,qty:r.qty.slice(),rate:z.rate,total:z.total};});
 const extra=project.extra??0;if(Number(extra)!==0&&(!String(project.extraReason||"").trim()||!calc.evidence(project.extraProof)))throw Error("Надбавка сметы не подтверждена");
 const total=calc.totals(rows.map(r=>r.total),extra);if(!total)throw Error("Некорректный итог сметы");
 return {objects:project.objects.slice(),rows,extra,total:total.total,enteredBasis:project.pricingMode==="entered"?project.enteredBasis.trim():""};
}
async function extractDocx(bytes){const b=new Uint8Array(bytes),v=new DataView(b.buffer,b.byteOffset,b.byteLength);if(b.length<22||b.length>MAX)throw Error("Некорректный размер DOCX");
 let end=-1;for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===b.length){end=i;break;}
 if(end<0||v.getUint16(end+4,true)!==0||v.getUint16(end+6,true)!==0)throw Error("Некорректный DOCX");
 const n=v.getUint16(end+10,true);let off=v.getUint32(end+16,true);if(n>1000||off>end)throw Error("Некорректный архив");
 for(let i=0;i<n;i++){
  if(off+46>end||v.getUint32(off,true)!==0x02014b50)throw Error("Некорректный каталог DOCX");
  const flags=v.getUint16(off+8,true),method=v.getUint16(off+10,true),expected=v.getUint32(off+16,true),size=v.getUint32(off+20,true),raw=v.getUint32(off+24,true),nl=v.getUint16(off+28,true),xl=v.getUint16(off+30,true),cl=v.getUint16(off+32,true),pos=v.getUint32(off+42,true);
  if(off+46+nl+xl+cl>end)throw Error("Некорректный каталог DOCX");const name=dec.decode(b.slice(off+46,off+46+nl));off+=46+nl+xl+cl;
  if(name!=="word/document.xml")continue;
  if(flags&1||raw>MAX||size>MAX||pos+30>b.length||v.getUint32(pos,true)!==0x04034b50)throw Error("Неподдерживаемый DOCX");
  const start=pos+30+v.getUint16(pos+26,true)+v.getUint16(pos+28,true);if(start+size>b.length)throw Error("Некорректный DOCX");
  let out=b.slice(start,start+size);
  if(method===8){if(typeof DecompressionStream==="undefined")throw Error("Сохраните файл как TXT в этой версии браузера");const reader=new Blob([out]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();const chunks=[];let length=0;try{for(;;){const item=await reader.read();if(item.done)break;length+=item.value.length;if(length>MAX||length>raw)throw Error("Слишком большой DOCX");chunks.push(item.value);}}finally{await reader.cancel();}out=new Uint8Array(length);let p=0;for(const chunk of chunks){out.set(chunk,p);p+=chunk.length;}}else if(method!==0)throw Error("Неподдерживаемое сжатие DOCX");
  if(out.length!==raw||crc(out)!==expected)throw Error("Повреждённый DOCX");
  const text=dec.decode(out);if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error("Недопустимый XML");
  const doc=new DOMParser().parseFromString(text,"application/xml");if(doc.getElementsByTagName("parsererror").length)throw Error("Повреждённый XML");
  const ns="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  return Array.from(doc.getElementsByTagNameNS(ns,"p"),p=>Array.from(p.getElementsByTagNameNS(ns,"t"),t=>t.textContent).join("")).join("\n");
 }
 throw Error("Текст DOCX не найден");
}
const cardLimits={works:20000,task:500,source:200000,workSite:500,workConditions:4000,workRisks:16,riskReference:500,weatherMode:16,weatherBasis:500,weatherMaxGust:10,weatherMinTemp:10,weatherMinVisibility:10,weatherGustBoundary:9,weatherTempBoundary:9,weatherVisibilityBoundary:9};
const cardSize=2*1024*1024;
function objectCard(inputs,values){
 const input=Object.create(null),review=Object.create(null);
 for(const [key,limit] of Object.entries(cardLimits)){
  const value=inputs?.[key]??"";
  if(typeof value!=="string"||value.length>limit)throw Error("Некорректное поле карточки: "+key);
  input[key]=value;
 }
 if(!["","potential","not-identified"].includes(input.workRisks))throw Error("Неизвестный статус опасностей в карточке.");
 if(!["","dependent","unaffected"].includes(input.weatherMode))throw Error("Неизвестное состояние проверки погоды в карточке.");
 for(const key of ["weatherGustBoundary","weatherTempBoundary","weatherVisibilityBoundary"])if(!["","inclusive","strict"].includes(input[key]))throw Error("Неизвестный тип погодного порога в карточке.");
 for(const key of Object.keys(labels)){
  const value=values?.[key];
  if(value===undefined||value==="")continue;
  if(typeof value!=="string"||value.length>20000)throw Error("Некорректное поле документа: "+labels[key]);
  review[key]=value;
 }
 return {kind:"enjigirling-pto-object",version:1,input,review};
}
function readCard(json){
 if(typeof json!=="string"||enc.encode(json).length>cardSize)throw Error("Карточка должна быть JSON размером до 2 МБ.");
 let data;try{data=JSON.parse(json);}catch{throw Error("Не удалось прочитать JSON карточки.");}
 if(data?.kind!=="enjigirling-pto-object"||data.version!==1||!data.input||Array.isArray(data.input)||typeof data.input!=="object"||!data.review||Array.isArray(data.review)||typeof data.review!=="object")throw Error("Это не карточка объекта поддерживаемой версии.");
 return objectCard(data.input,data.review);
}
function mergeCardReview(parsed,review){
 for(const [key,value] of Object.entries(review||{})){
  if(!Object.hasOwn(labels,key)||!String(value??"").trim())continue;
  if(parsed.data[key]&&normalizeScope(parsed.data[key])!==normalizeScope(value)){
   if(!parsed.conflicts.includes(key))parsed.conflicts.push(key);
   parsed.unassigned.push({name:"Карточка объекта — "+labels[key],text:value,conflictKey:key});
  }else if(!parsed.conflicts.includes(key))parsed.data[key]=value;
 }
 return parsed;
}
function transferName(raw){
 const s=String(raw??"");
 if(s.length>180||/[\x00-\x1f\x7f\/\\:\u202a-\u202e\u2066-\u2069]/u.test(s)||/^[. ]|[. ]$/u.test(s)||!/(?:\.pdf|\.docx|\.xlsx|\.sig)$/iu.test(s)||/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/iu.test(s))throw Error("Недопустимое имя файла в комплекте: "+s);
 return s;
}
function verifyTransfer(name,bytes){
 const ext=name.split(".").pop().toLowerCase();
 if(!bytes.length)throw Error("Пустой файл: "+name);
 if(ext==="pdf"&&dec.decode(bytes.slice(0,5))!=="%PDF-")throw Error("Файл не похож на PDF: "+name);
 if(["docx","xlsx"].includes(ext)&&(bytes[0]!==80||bytes[1]!==75||bytes[2]!==3||bytes[3]!==4))throw Error("Файл не похож на офисный документ: "+name);
}
const api={quickRequest,validateDocument,formatDate,suggestions,cardLimits,cardSize,objectCard,readCard,mergeCardReview,transferName,verifyTransfer,technicalIds,checkTask,amountCents,checkAmount,scopeGaps,safetyGaps,types,labels,selected,workLines,applyWorks,parse,mergeSources,missing,paragraphs,docx,zip,fromEstimate,extractDocx,MAX};
if(typeof module!=="undefined")module.exports=api;else root.documentBuilder=api;
})(typeof globalThis!=="undefined"?globalThis:this);