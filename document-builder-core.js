(function(root){
"use strict";
const enc=new TextEncoder(),dec=new TextDecoder();
const MAX=8*1024*1024;
const types=[
 ["contract","Договор",/(?:договор|контракт)/i,["customer","executor","subject","amount","tax","payment","period","number","date","terms","acceptance","liability","termination"]],
 ["act","Акт выполненных работ",/(?:^|[\s,;])акт(?:а|ы|ов)?(?=[\s,;.]|$)/i,["customer","executor","subject","amount","tax","contractRef","date","number","completed","acceptance","customerSigner","executorSigner","measurement"]],
 ["offer","Коммерческое предложение",/(?:коммерческ\w*\s+предложен|коммерческое предложение|(?:^|[\s,;])кп(?=[\s,;.]|$))/i,["customer","executor","subject","amount","tax","period","payment","date"]],
 ["invoice","Счёт на оплату",/(?:сч[её]т\s+на\s+оплат|(?:^|[\s,;])сч[её]т(?=[\s,;.]|$))/i,["customer","executor","subject","amount","tax","number","date","paymentDetails"]],
 ["letter","Письмо",/(?:письмо|запрос|уведомление)/i,["customer","executor","subject","body","date"]],
 ["spec","Техническое задание",/(?:техническое задание|(?:^|[\s,;])тз(?=[\s,;.]|$))/i,["customer","executor","subject","requirements","period","date","acceptance"]]
];
const labels={customer:"Заказчик / получатель — реквизиты",executor:"Исполнитель / отправитель — реквизиты",subject:"Предмет / наименование работ",amount:"Стоимость",tax:"НДС / налоговый статус цены",payment:"Условия оплаты",period:"Срок выполнения",number:"Номер документа",date:"Дата документа",contractRef:"Номер и дата договора",completed:"Фактически выполненные работы",paymentDetails:"Банковские реквизиты для оплаты",body:"Текст письма",requirements:"Технические требования",terms:"Дополнительные условия (или «не согласованы»)",acceptance:"Порядок / результат приёмки",liability:"Условия ответственности",termination:"Условия прекращения договора",customerSigner:"Должность и ФИО подписанта заказчика",executorSigner:"Должность и ФИО подписанта исполнителя",measurement:"Объём и единицы измерения (фактические)"};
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
 termination:/^(?:прекращение договора|расторжение|условия прекращения договора)\s*[:=]\s*/i,
 customerSigner:/^(?:подписант заказчика|должность и фио подписанта заказчика)\s*[:=]\s*/i,
 executorSigner:/^(?:подписант исполнителя|должность и фио подписанта исполнителя)\s*[:=]\s*/i,
 measurement:/^(?:фактический объем|фактический объём|объём и единицы измерения|объем и единицы измерения)\s*[:=]\s*/i
};
// Document-specific identifiers and factual acceptance must not silently inherit
// a proposed contract's number, date, scope or acceptance result.
const specificKeys=new Set(["number","date","acceptance"]);
const docNames={contract:"договора",act:"акта",offer:"КП",invoice:"счёта",letter:"письма",spec:"ТЗ"};
const docKeys={number:"Номер",date:"Дата",acceptance:"Приёмка",amount:"Стоимость"};
const namedDocPatterns={contract:"договора",act:"акта",offer:"кп|коммерческого предложения",invoice:"сч[её]та",letter:"письма",spec:"тз|технического задания"};
const namedKeyPatterns={number:"номер|№",date:"дата",acceptance:"при[её]мка|порядок при[её]мки|результат при[её]мки|критерии при[её]мки",amount:"стоимость|сумма"};
for(const [id,, ,keys] of types){
 for(const key of keys.filter(k=>specificKeys.has(k)||k==="amount"&&id==="act")){
  const name=id+"_"+key;labels[name]=docKeys[key]+" "+docNames[id];
  aliases[name]=new RegExp("^(?:"+namedKeyPatterns[key]+")\\s+(?:"+namedDocPatterns[id]+")\\s*[:=]\\s*","i");
 }
}
function fieldKey(ids,id,key){return ids.length>1&&(specificKeys.has(key)||id==="act"&&key==="amount")?id+"_"+key:key;}
function fieldsFor(ids){return [...new Set(types.filter(t=>ids.includes(t[0])).flatMap(t=>t[3].map(key=>fieldKey(ids,t[0],key))))];}
function documentData(ids,id,data){
 const result={...data};const type=types.find(t=>t[0]===id);if(!type)throw Error("Неизвестный тип документа");
 for(const key of type[3])result[key]=data[fieldKey(ids,id,key)]??"";
 // A number is optional for some templates; never copy another document's number.
 if(ids.length>1&&!type[3].includes("number"))result.number="";
 return result;
}
function validatePackage(ids,data,estimate){
 const absent=fieldsFor(ids).filter(k=>!String(data[k]??"").trim());
 if(absent.length)return ["Заполните: "+absent.map(k=>labels[k]).join(", ")];
 const errors=[];for(const id of ids){const d=documentData(ids,id,data);for(const issue of validate([id],d,estimate))errors.push(types.find(t=>t[0]===id)[1]+": "+issue);}
 return errors;
}
function publicExportPolicy(ids){
 if(!Array.isArray(ids)||!ids.length||ids.some(id=>!types.some(t=>t[0]===id)))return {allowed:false,reason:"Неизвестный тип документа."};
 if(ids.some(id=>id==="act"||id==="spec"))return {allowed:false,reason:"Выгрузка акта и технического задания временно заблокирована: необходима независимая техническая проверка. Доступен только неутверждённый предпросмотр."};
 return {allowed:true,reason:"Только проект для согласования; не допуск к работам и не подтверждение безопасности."};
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
   if(["customer","executor","paymentDetails","body","requirements","completed","terms","acceptance","liability","termination","subject"].includes(key)||key.endsWith("_acceptance")){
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
function money(value){
 const normalized=String(value??"").trim().replace(/[\u00A0\u202F]/g," ");
 const m=normalized.match(/^(\d{1,3}(?: \d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(?:руб(?:\.|лей)?|₽|RUB)?$/i);
 if(!m||m[1].replace(/ /g,"").length>12)return null;
 const n=BigInt(m[1].replace(/ /g,""))*100n+BigInt((m[2]||"").padEnd(2,"0"));
 return n>99999999999999n?null:n;
}
function validDocumentDate(v){
 const text=String(v??"").trim();
 const m=text.match(/^(\d{2})\.(\d{2})\.(\d{4})$/), iso=m?m[3]+"-"+m[2]+"-"+m[1]:text;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return false;
 const d=new Date(iso+"T00:00:00Z");
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===iso;
}
function validate(ids,data,estimate){
 const absent=missing(ids,data);
 if(absent.length)return ["Заполните: "+absent.map(k=>labels[k]).join(", ")];
 const errors=[],needsAmount=types.some(t=>ids.includes(t[0])&&t[3].includes("amount"));
 if(needsAmount){
  const n=money(data.amount);
  if(n===null||n<=0n)errors.push("Укажите положительную итоговую стоимость в рублях числом, не диапазоном и не ценой «от».");
  else if(estimate&&n!==money(String(estimate.total)))errors.push("Стоимость отличается от итога сметы.");
 }
 if(!validDocumentDate(data.date))errors.push("Введите существующую дату в формате ДД.ММ.ГГГГ или ГГГГ-ММ-ДД.");
 else if(ids.includes("act")){const d=String(data.date).trim(),m=d.match(/^(\d{2})\.(\d{2})\.(\d{4})$/),iso=m?m[3]+"-"+m[2]+"-"+m[1]:d;if(iso>new Date().toISOString().slice(0,10))errors.push("Дата акта фактически выполненных работ не может быть будущей.");}
 if(ids.some(id=>["act","contract","invoice"].includes(id))){
  const t=String(data.tax||"").trim();if(!t||/не указан|неизвест|уточн/i.test(t))errors.push("Уточните налоговый статус цены перед оформлением договора, акта или счёта.");
 }
 return errors;
}
function missing(ids,data,conflicts=[]){return fieldsFor(ids).filter(k=>!String(data[k]??"").trim()||conflicts.includes(k));}
const xml=s=>String(s??"").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
function crc(a){let c=-1;for(const b of a){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^-1)>>>0;}
function zip(files){const parts=[],central=[];let offset=0,size=0;function header(n){const a=new Uint8Array(n);return [a,new DataView(a.buffer)];}
 for(const [name,value] of Object.entries(files)){const n=enc.encode(name),data=typeof value==="string"?enc.encode(value):value,c=crc(data);let [h,v]=header(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,c,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);parts.push(h,n,data);let [d,w]=header(46);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint32(16,c,true);w.setUint32(20,data.length,true);w.setUint32(24,data.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);central.push(d,n);offset+=h.length+n.length+data.length;size+=d.length+n.length;}
 let [e,v]=header(22);v.setUint32(0,0x06054b50,true);v.setUint16(8,Object.keys(files).length,true);v.setUint16(10,Object.keys(files).length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);const out=new Uint8Array(offset+size+22);let p=0;for(const a of [...parts,...central,e]){out.set(a,p);p+=a.length;}return out;
}
function paragraphs(id,d){const t=types.find(x=>x[0]===id);if(!t)throw Error("Неизвестный тип документа");
 const issues=validate([id],d);if(issues.length)throw Error(issues.join(" "));
 const p=[{text:"ПРОЕКТ — НЕ УТВЕРЖДЕНО",bold:true},{text:t[1]+(d.number?" № "+d.number:""),heading:true},{text:"Дата: "+d.date},{text:"Не является проектной или рабочей документацией, инструкцией по выполнению работ, разрешением на эксплуатацию либо подтверждением безопасности. Технические решения и применимость нормативов требуют проверки ответственным специалистом.",bold:true}];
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
  section("Фактически выполненные работы",d.completed);section("Фактические объёмы и единицы измерения",d.measurement);
  section("Стоимость",d.amount+"\n"+d.tax);
  section("Сведения о приёмке со слов составителя (не подтверждены)",d.acceptance);
 }else if(id==="offer"){
  section("Получатель",d.customer);section("Предложение",d.subject);
  section("Стоимость",d.amount+"\n"+d.tax);section("Условия и срок",d.payment+"\n"+d.period);section("Исполнитель",d.executor);
 }else if(id==="invoice"){
  section("Плательщик",d.customer);section("Получатель",d.executor);
  section("Наименование",d.subject);section("К оплате",d.amount+"\n"+d.tax);section("Реквизиты для оплаты",d.paymentDetails);
 }else if(id==="letter"){
  section("Получатель",d.customer);section("Отправитель",d.executor);section("Тема",d.subject);section("Текст",d.body);
 }else if(id==="spec"){
  section("Заказчик",d.customer);section("Исполнитель",d.executor);section("Цель и предмет",d.subject);section("Предложенные требования (не аттестованы)",d.requirements);section("Срок",d.period);section("Критерии приёмки",d.acceptance);
 }
 if(["contract","act","spec"].includes(id))p.push({text:"Заказчик: "+(d.customerSigner||"")+" _____________________"},{text:"Исполнитель: "+(d.executorSigner||"")+" _____________________"});else p.push({text:"Подпись: _____________________"});
 return p;
}
function docx(id,data){
 const pre='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns="http://schemas.openxmlformats.org/wordprocessingml/2006/main",rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships",pkg="http://schemas.openxmlformats.org/package/2006/relationships";
 const entries=paragraphs(id,data);
 const ps=entries.map((p,i)=>{
  const signature=/^(?:Заказчик|Исполнитель|Подпись): .*___/.test(p.text);
  const props='<w:pPr>'+(p.heading||p.bold||i===entries.length-2?'<w:keepNext/>':'')+'<w:spacing w:after="100" w:line="276" w:lineRule="auto"/>'+(p.heading?'<w:jc w:val="center"/>':signature||p.bold?'<w:jc w:val="left"/>':'<w:ind w:firstLine="709"/><w:jc w:val="both"/>')+'</w:pPr>';
  return '<w:p>'+props+'<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>'+(p.heading||p.bold?'<w:b/>':'')+'<w:sz w:val="'+(p.heading?28:24)+'"/></w:rPr><w:t xml:space="preserve">'+xml(p.text)+'</w:t></w:r></w:p>';
 }).join("");
 const header=pre+'<w:hdr xmlns:w="'+ns+'"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:fldSimple w:instr=" PAGE "><w:r><w:rPr><w:sz w:val="24"/></w:rPr><w:t>2</w:t></w:r></w:fldSimple></w:p></w:hdr>';
 return zip({"[Content_Types].xml":pre+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>',"_rels/.rels":pre+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="word/document.xml"/></Relationships>',"word/_rels/document.xml.rels":pre+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/header" Target="header1.xml"/></Relationships>',"word/header1.xml":header,"word/document.xml":pre+'<w:document xmlns:w="'+ns+'" xmlns:r="'+rel+'"><w:body>'+ps+'<w:sectPr><w:headerReference w:type="default" r:id="rId1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1417" w:header="567" w:footer="567" w:gutter="0"/><w:titlePg/></w:sectPr></w:body></w:document>'});
}
function fromEstimate(project,calc){if(!project||!Array.isArray(project.objects)||!project.objects.length||!Array.isArray(project.rows)||!project.rows.length||project.rows.length>500||project.objects.length>50)throw Error("Некорректный проект сметы");
 if(project.objects.some(x=>typeof x!=="string"||!x.trim()))throw Error("Заполните объекты сметы");
 const scalar=x=>typeof x==="string"||typeof x==="number"&&Number.isFinite(x);
 const rows=project.rows.map(r=>{
  if(!r||typeof r.name!=="string"||!r.name.trim()||typeof r.unit!=="string"||!r.unit.trim()||!Array.isArray(r.qty)||r.qty.length!==project.objects.length||!r.qty.every(scalar)||!scalar(r.base)||!scalar(r.k)||typeof r.reason!=="string"||!Array.isArray(r.quotes)||r.quotes.length>100||!r.quotes.every(q=>q&&scalar(q.price)&&["url","detail","date"].every(k=>typeof q[k]==="string")&&typeof q.confirmed==="boolean"))throw Error("Неполная или повреждённая позиция сметы");
  if(r.conditions!==undefined&&(!Array.isArray(r.conditions)||r.conditions.length>6||!r.conditions.every(a=>a&&calc.conditionTypes.includes(a.type)&&scalar(a.percent)&&typeof a.reason==="string")||new Set(r.conditions.map(a=>a.type)).size!==r.conditions.length))throw Error("Некорректные условия сметы: "+r.name);
  const z=calc(r.qty,r.base,r.quotes,r.k,r.reason,r.proof,r.conditions);
  if(z.rate===null||z.total===null||!Number.isFinite(z.rate)||!Number.isFinite(z.total))throw Error("Смета не рассчитана: "+r.name);
  return {name:r.name,unit:r.unit,qty:r.qty.slice(),rate:z.rate,total:z.total,qa:z.status,sourceCount:z.n,priceBasis:"Расчёт по сопоставимым предложениям; не подтверждённое КП",sources:r.quotes.map(q=>({price:q.price,url:q.url,detail:q.detail,date:q.date,userConfirmed:q.confirmed,type:({commercial:"Коммерческая (по классификации пользователя)",catalog:"Каталожная",calculated:"Расчётная",estimate:"Ориентировочная",from:"Рекламная «от»",unknown:"Неизвестная"})[q.priceType]||"Тип не установлен"})),adjustments:r.conditions||[]};
 });
 const extra=project.extra??0;if(!scalar(extra))throw Error("Некорректная надбавка");if(Number(extra)!==0&&(!String(project.extraReason||"").trim()||!calc.evidence(project.extraProof)))throw Error("Надбавка сметы не подтверждена");
 const total=calc.totals(rows.map(r=>r.total),extra);if(!total)throw Error("Некорректный итог сметы");
 return {objects:project.objects.slice(),rows,extra,total:total.total};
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
const api={types,labels,selected,workLines,applyWorks,parse,mergeSources,missing,money,validDocumentDate,validate,fieldsFor,documentData,validatePackage,publicExportPolicy,paragraphs,docx,zip,fromEstimate,extractDocx,MAX};
if(typeof module!=="undefined")module.exports=api;else root.documentBuilder=api;
})(typeof globalThis!=="undefined"?globalThis:this);