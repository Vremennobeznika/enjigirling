"use strict";
const $=id=>document.getElementById(id);
let state={objects:["Объект 1"],rows:[{name:"",unit:"",qty:[""],base:"",k:1,reason:"",quotes:[]}],extra:0,extraReason:""};
const el=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e;};
function field(value,change,type="text",label="Значение"){const e=el("input");e.type=type;e.value=value;e.setAttribute("aria-label",label);if(type==="number"){e.min="0";e.step="any";}e.addEventListener("input",()=>{change(e.value);recalc();});return e;}
function proofFields(parent,proof){
 const box=el("div");box.className="quote";
 const l=el("label","Вид основания");const sel=el("select");sel.setAttribute("aria-label","Вид основания");
 for(const [v,t] of [["","Выберите"],["commercial","Коммерческий прайс / КП"],["calculation","Калькуляция затрат"]]){const opt=el("option",t);opt.value=v;sel.append(opt);}
 sel.value=proof.kind||"";sel.onchange=()=>{proof.kind=sel.value;recalc();};l.append(sel);box.append(l);
 for(const [key,label,type] of [["reference","Ссылка или реквизиты документа","text"],["detail","Пункт, значение, база начисления и применимость","text"],["date","Дата проверки основания","date"]]){const labelEl=el("label",label);labelEl.append(field(proof[key]||"",v=>proof[key]=v,type,label));box.append(labelEl);}
 for(const [key,label] of [["checked","Значение и применимость сверены с документом"],["excluded","Затраты не включены в базовую цену и другие надбавки"]]){const l=el("label",label+" ");const c=el("input");c.type="checkbox";c.checked=proof[key]===true;c.onchange=()=>{proof[key]=c.checked;recalc();};l.append(c);box.append(l);}
 parent.append(box);
}
const normRules=[["кабел|электромонтаж|электропровод|заземлен|освещен|электрооборуд|электр.*налад","СП 76.13330.2016","https://protect.gost.ru/sp/details/e7468d76-0b61-4d89-b386-c3b2682caee5","Монтаж электротехнических устройств"],["видеонаблюд|видеокамер|камер.*охран|охран.*камер|камер.*наруж","ГОСТ Р 51558-2014","https://protect.gost.ru/gost/details/7aa15ac5-0bcc-49e3-b9c3-0a9f25447a8e","Охранные телевизионные системы"],["скуд|контрол.*доступ|считывател|турникет","ГОСТ Р 51241-2008","https://protect.gost.ru/gost/details/b6aab7df-fac3-40d3-8c34-42e037e737c5","Контроль и управление доступом"],["пожарн.*сигнализац|спс","СП 484.1311500.2020","https://protect.gost.ru/sp/details/e891a0d8-5003-42a3-8b86-682f26c69f6d","Проектирование пожарной сигнализации и автоматики"],["мост|путепровод|виадук","СП 46.13330.2012","https://protect.gost.ru/sp/details/9b61b384-f44e-497e-aa3e-1832c75ddbb2","Сооружение, реконструкция и ремонт мостов"],["зимн|мороз|отрицательн.*температур|обогрев","Приказ Минстроя 325/пр","https://sudact.ru/law/prikaz-minstroia-rossii-ot-25052021-n-325pr/metodika-opredeleniia-dopolnitelnykh-zatrat-pri/ii/","Методика зимних затрат; не готовый коммерческий коэффициент"]];
normRules.push(
 ["кабел|электромонтаж|электропровод|заземлен|освещен|электрооборуд","ГЭСНм 81-03-08-2022","https://base.garant.ru/403413947/","Сборник 8. Электротехнические установки. Кандидат по виду работ; текст и редакция не сверены полностью."],
 ["видеонаблюд|камер|скуд|считывател|связь|сигнализац|оповещен","ГЭСНм 81-03-10-2022","https://base.garant.ru/403413943/","Сборник 10. Оборудование связи. Проверить состав конкретной нормы; не готовая расценка."],
 ["пусконалад|пнр|асу тп|автоматизац","ГЭСНп 81-05-02-2022","https://meganorm.ru/mega_doc/norm/gesnp_gosudarstvennye-elementnye-smetnye-normy/0/gesnp_81-05-02-2022_smetnye_normy_na_puskonaladochnye_raboty.html","Сборник 2. Автоматизированные системы управления. Только соответствующие операции ПНР; редакцию сверить."],
 ["мост|путепровод|виадук","ГЭСН 81-02-30-2022","https://base.garant.ru/403439541/","Сборник 30. Мосты и трубы. Не переносить на монтаж оборудования без проверки состава работ."],
 ["стеснен|высот|мост|ночн","421/пр — приложение 10","https://www.consultant.ru/document/cons_doc_LAW_362957/","Условия производства работ: проверять применимость к конкретным элементам сметной нормы."],
 ["зимн|мороз|зима|отрицательн.*температур","325/пр — раздел II","https://sudact.ru/law/prikaz-minstroia-rossii-ot-25052021-n-325pr/metodika-opredeleniia-dopolnitelnykh-zatrat-pri/ii/","Пункты 18–26: вид объекта, температурная зона, состав затрат. Не универсальный коэффициент к коммерческому прайсу."]
);
normRules.push(
 ["скуд|контрол.*доступ|считывател|турникет|электрозамок","Р 064-2024","https://base.garant.ru/410429221/","Рекомендации Росгвардии: выбор и проектирование СКУД, включая отдельные компоненты. Не обязательная универсальная норма."],
 ["высот|мост|путепровод|виадук|мачт|канатн|над водой","782н — охрана труда на высоте","https://www.consultant.ru/document/cons_doc_LAW_371453/","Разделы III–IV, VI–XIII; для работ над водой — XXIII. Меры безопасности учитываются по фактической технологии."],
 ["электромонтаж|электроустанов|заземлен|электропитан|силов.*кабел|электрооборуд","903н — эксплуатация электроустановок","https://www.consultant.ru/document/cons_doc_LAW_372952/","Разделы II, IX–XVI: допуск, подготовка рабочего места, организационные и технические меры. При работах в электроустановках."]
);
function matchingNorms(r){const name=(r.name+" "+r.reason+" "+(r.conditions||[]).map(a=>conditionLabels[a.type]+" "+a.reason).join(" ")).toLowerCase().replace(/ё/g,"е");return normRules.filter(([pattern])=>new RegExp(pattern,"i").test(name));}
function normLinks(r,box){
 box.replaceChildren();
 const matches=matchingNorms(r);
 box.append(el("p",matches.length?"Документы по выбранной работе":"Нет совпадения по названию работы."));
 const list=el("div");list.className="norm-document-list";box.append(list);
 function card(title,url,description,status){
  const item=el("article");item.className="norm-document";
  const heading=el("h3");const link=el("a",title);link.href=url;link.target="_blank";link.rel="noopener noreferrer";heading.append(link);item.append(heading,el("p",description),el("small",status));list.append(item);
 }
 for(const [,title,url,description] of matches){
  if(title==="ГОСТ Р 51241-2008")card(title,url,"СКУД: классификация, технические требования и испытания. Не устанавливает стоимость монтажа.","Карточка Росстандарта открыта 09.12.2026; применимость проверяется по оборудованию.");
  else if(title==="ГЭСНм 81-03-10-2022")card(title,url,"Сборник 10 — оборудование связи. Конкретный шифр зависит от монтируемого устройства и операции.","Сборник идентифицирован; конкретная норма не подтверждена.");
  else card(title,url,description,["Р 064-2024","782н — охрана труда на высоте","903н — эксплуатация электроустановок","СП 76.13330.2016","ГОСТ Р 51558-2014"].includes(title)?"Источник открыт; применимость зависит от объекта и операции.":"Справочный кандидат; применимость не подтверждена.");
 }
 card("421/пр — методика сметной стоимости","https://www.consultant.ru/document/cons_doc_LAW_362957/","Правила формирования сметной стоимости; не источник готового коммерческого коэффициента.","Редакция от 30.01.2026; оглавление проверено 09.12.2026.");
}
function disclosure(title){const d=el("details");d.append(el("summary",title));return d;}
function button(txt,fn){const b=el("button",txt);b.type="button";b.onclick=fn;return b;}
function cell(tr,child,tag="td"){const c=el(tag);c.append(child);tr.append(c);return c;}
function textCell(tr,txt){return cell(tr,el("span",txt));}
const conditionLabels={winter:"Зима",height:"Высота",bridge:"Мостовые работы",restricted:"Стеснённость",night:"Ночные работы",other:"Прочие условия"};
let selected=0;
function labeled(parent,label,input){const l=el("label",label);l.append(input);parent.append(l);}
function renderEditor(r,i){
 const panel=$("positionEditor");panel.replaceChildren();
 const heading=el("h2","Позиция "+(i+1));heading.id="positionTitle";panel.append(heading);
 const fields=el("div");fields.className="position-fields";panel.append(fields);
 labeled(fields,"Наименование работы",field(r.name,v=>{r.name=v;$("name"+i).textContent=v||"Новая работа";},"text","Наименование работы"));
 labeled(fields,"Единица измерения",field(r.unit,v=>{r.unit=v;$("unit"+i).textContent=v||"—";},"text","Единица измерения"));
 labeled(fields,"Исходная расценка, ₽",field(r.base,v=>{r.base=v;$("base"+i).textContent=v||"—";},"number","Исходная расценка"));
 state.objects.forEach((name,j)=>labeled(fields,"Объём · "+name,field(r.qty[j],v=>{r.qty[j]=v;$("qty"+i+"_"+j).textContent=v||"—";},"number","Объём "+name)));
 const sourceBox=disclosure("Рыночные предложения ("+r.quotes.length+")");sourceBox.className="editor-section";panel.append(sourceBox);
 r.quotes.forEach((q,j)=>{const d=el("div");d.className="quote";for(const [key,label,type] of [["price","Цена","number"],["url","URL","url"],["detail","Позиция прайса, регион, состав","text"],["date","Дата проверки","date"]]){const l=el("label",label);l.append(field(q[key],v=>q[key]=v,type,label));d.append(l);}const l=el("label","Цена проверена: точная, не «от», за сопоставимую работу ");const ck=el("input");ck.type="checkbox";ck.checked=q.confirmed&&!["calculated","estimate","from","unknown"].includes(q.priceType);ck.onchange=()=>{q.confirmed=ck.checked;if(ck.checked&&["calculated","estimate","from","unknown"].includes(q.priceType))delete q.priceType;recalc();};l.append(ck);d.append(l,button("Удалить источник",()=>{r.quotes.splice(j,1);render();}));sourceBox.append(d);});sourceBox.append(button("+ Прайс",()=>{r.quotes.push({price:"",url:"",detail:"",date:"",confirmed:false});render();}));
 const conditions=disclosure("Условия монтажа");conditions.className="editor-section";conditions.open=true;panel.append(conditions);
 conditions.append(el("p","Каждая поправка начисляется на одну и ту же рыночную расценку. Введите только дополнительные, не включённые в цену затраты."));
 r.conditions=r.conditions||[];
 if(Number(r.k)!==1||r.reason||r.proof?.reference){
 const legacy=disclosure("Коэффициент из прежнего проекта");conditions.append(legacy);
 labeled(legacy,"Коэффициент",field(r.k,v=>r.k=v,"number","Прежний коэффициент"));labeled(legacy,"Основание",field(r.reason,v=>r.reason=v));proofFields(legacy,r.proof||(r.proof={}));
 legacy.append(button("Сбросить прежний коэффициент",()=>{if(confirm("Сбросить прежний коэффициент и его основание?")){r.k=1;r.reason="";r.proof={};render();}}));
 }
 const grid=el("div");grid.className="condition-grid";conditions.append(grid);
 for(const a of r.conditions){
 const box=el("section");box.className="condition-item";grid.append(box);
 box.append(el("h3",conditionLabels[a.type]));
 labeled(box,"Надбавка, %",field(a.percent,v=>a.percent=v,"number",conditionLabels[a.type]+" — надбавка"));
 labeled(box,"Что увеличивает стоимость",field(a.reason,v=>a.reason=v,"text",conditionLabels[a.type]+" — основание"));
 const proof=disclosure("Подтверждение");box.append(proof);proofFields(proof,a.proof||(a.proof={}));
 box.append(button("Убрать",()=>{if(confirm("Убрать поправку?")){r.conditions=r.conditions.filter(x=>x!==a);render();}}));
 }
 const choices=el("div");choices.className="condition-choices";conditions.append(choices);
 for(const [type,label] of Object.entries(conditionLabels))if(!r.conditions.some(a=>a.type===type))choices.append(button("+ "+label,()=>{r.conditions.push({type,percent:"",reason:"",proof:{}});render();}));
 const norms=disclosure("ГОСТ / СП / методики");norms.className="editor-section";norms.open=true;panel.append(norms);
 const normBox=el("div");normBox.className="norm-links";normBox.id="norms"+i;norms.append(normBox);
}
function render(){
 selected=Math.max(0,Math.min(selected,state.rows.length-1));
 const t=el("table"),head=el("tr");
 cell(head,el("span","Работа / ед."),"th");
 state.objects.forEach((name,i)=>{const c=cell(head,field(name,v=>state.objects[i]=v,"text","Название объекта"),"th");c.append(button("×",()=>{if(state.objects.length===1||!confirm("Удалить объект и его объёмы?"))return;state.objects.splice(i,1);state.rows.forEach(r=>r.qty.splice(i,1));render();}));});
 ["Исходная, ₽","Рыночная, ₽","Коэфф.","Расчётная, ₽","Сумма, ₽","QA",""].forEach(x=>cell(head,el("span",x),"th"));
 const thead=el("thead");thead.append(head);t.append(thead);const body=el("tbody");
 state.rows.forEach((r,i)=>{
 const tr=el("tr");if(i===selected)tr.className="selected-position";
 const c=cell(tr,el("div"));const name=el("strong",r.name||"Новая работа");name.id="name"+i;const unit=el("small",r.unit||"—");unit.id="unit"+i;c.append(name,unit);
 r.qty.forEach((q,j)=>{const v=el("span",String(q||"—"));v.id="qty"+i+"_"+j;cell(tr,v);});
 const base=el("span",String(r.base||"—"));base.id="base"+i;cell(tr,base);
 for(const key of ["stats","factor","rate","sum","qa"]){const out=el("span");out.id=key+i;cell(tr,out);}
 const actions=cell(tr,button("Открыть",()=>{selected=i;render();$("positionEditor").scrollIntoView({block:"start"});}));
 actions.append(button("Копия",()=>{state.rows.splice(i+1,0,JSON.parse(JSON.stringify(r)));selected=i+1;render();}),button("Удалить",()=>{if(confirm("Удалить позицию?")){state.rows.splice(i,1);render();}}));
 body.append(tr);
 });t.append(body);$("matrix").replaceChildren(t);
 if(state.rows.length)renderEditor(state.rows[selected],selected);else $("positionEditor").replaceChildren(el("p","Добавьте работу, чтобы начать расчёт."));
 $("extra").value=state.extra;$("extraReason").value=state.extraReason;$("extraEvidence").replaceChildren();proofFields($("extraEvidence"),state.extraProof||(state.extraProof={}));recalc();
}
const fmt=x=>x===null?"—":x.toLocaleString("ru-RU",{maximumFractionDigits:2});
function num(x){return String(x).trim()===""?NaN:Number(x);}
function rowCalc(r){return estimateCalculate(r.qty,r.base,r.quotes,r.k,r.reason,r.proof,r.conditions);}
function recalc(){const bases=[],amounts=[];let missing=0,bad=0;state.rows.forEach((r,i)=>{
const z=rowCalc(r);const normBox=$("norms"+i);const signature=JSON.stringify(matchingNorms(r));if(normBox&&normBox.dataset.signature!==signature){normLinks(r,normBox);normBox.dataset.signature=signature;} $("stats"+i).textContent=fmt(z.median)+" · источников: "+z.n; $("stats"+i).title="Мин / макс: "+[z.min,z.max].map(fmt).join(" / ");
$("factor"+i).textContent=fmt(z.coefficient);$("rate"+i).textContent=fmt(z.rate);$("qa"+i).closest("td").dataset.status=z.status;$("sum"+i).textContent=fmt(z.total);$("qa"+i).textContent=z.status+(z.delta===null?"":"; "+fmt(z.delta)+"%");
if(z.baseTotal===null)bad++;else bases.push(z.baseTotal);if(z.total===null)missing++;else amounts.push(z.total);
});const p=num(state.extra),valid=Number.isFinite(p)&&p>=0&&p<=1000&&(p===0||(state.extraReason.trim()&&estimateCalculate.evidence(state.extraProof)));
const base=estimateCalculate.totals(bases,0),works=estimateCalculate.totals(amounts,0),total=valid?estimateCalculate.totals(amounts,state.extra):null;
$("summary").textContent="Исходная сумма: "+fmt(bases.length?base?.subtotal??null:null)+" ₽"+(bad?" (неполная)":"")+"\nОбоснованная расчётная часть: "+fmt(amounts.length?works?.subtotal??null:null)+" ₽\nБез расчёта: "+missing+" из "+state.rows.length+"\nИтого с надбавкой: "+(!missing&&!bad&&total&&base&&state.rows.length?fmt(total.total)+" ₽":"не рассчитано")+"\n"+(!valid?"Укажите допустимую надбавку и основание.":(!total||!base?"Сумма превышает допустимый диапазон.":""));
}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=el("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("addObject").onclick=()=>{state.objects.push("Объект "+(state.objects.length+1));state.rows.forEach(r=>r.qty.push(""));render();};
$("addWork").onclick=()=>{state.rows.push({name:"",unit:"",qty:state.objects.map(()=>""),base:"",k:1,reason:"",quotes:[],conditions:[]});selected=state.rows.length-1;render();};
$("extra").oninput=e=>{state.extra=e.target.value;recalc();};$("extraReason").oninput=e=>{state.extraReason=e.target.value;recalc();};
$("save").onclick=()=>download("estimate.json",JSON.stringify(state,null,2),"application/json");
function csvCell(v){let s=String(v??"");if(typeof v==="string"&&/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
$("csv").onclick=()=>{const lines=[["Работа","Ед.",...state.objects,"Исходная цена","Количество источников","Мин","Медиана","Макс","Коэффициент","Основание","Новая цена","Исходная сумма","Новая сумма","Отклонение %","QA","Источники"],...state.rows.map(r=>{const z=rowCalc(r);return [r.name,r.unit,...r.qty.map(num),num(r.base),z.n,z.min,z.median,z.max,z.coefficient,r.reason,z.rate,z.baseTotal,z.total,z.delta,z.status,JSON.stringify({quotes:r.quotes,adjustment:r.proof,conditions:r.conditions||[],referenceNorms:matchingNorms(r).map(([,title,url,description])=>({title,url,description}))})];})];lines.push(["Надбавка",state.extra,state.extraReason,JSON.stringify(state.extraProof)],[$("summary").textContent]);download("estimate.csv","\uFEFF"+lines.map(l=>l.map(csvCell).join(";")).join("\r\n"),"text/csv;charset=utf-8");};
$("load").onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>2000000)throw Error();const v=JSON.parse(await f.text());const scalar=x=>typeof x==="string"||typeof x==="number";if(!Array.isArray(v.objects)||!v.objects.length||v.objects.length>50||!v.objects.every(x=>typeof x==="string")||!Array.isArray(v.rows)||v.rows.length>500||!scalar(v.extra)||typeof v.extraReason!=="string"||!v.rows.every(r=>typeof r.name==="string"&&typeof r.unit==="string"&&Array.isArray(r.qty)&&r.qty.length===v.objects.length&&r.qty.every(scalar)&&scalar(r.base)&&scalar(r.k)&&typeof r.reason==="string"&&Array.isArray(r.quotes)&&r.quotes.length<=100&&r.quotes.every(q=>scalar(q.price)&&["url","detail","date"].every(k=>typeof q[k]==="string")&&typeof q.confirmed==="boolean")))throw Error();const cleanProof=p=>p&&typeof p==="object"?{kind:typeof p.kind==="string"?p.kind:"",reference:typeof p.reference==="string"?p.reference:"",detail:typeof p.detail==="string"?p.detail:"",date:typeof p.date==="string"?p.date:"",checked:p.checked===true,excluded:p.excluded===true}:{};v.extraProof=cleanProof(v.extraProof);v.rows.forEach(r=>{r.proof=cleanProof(r.proof);if(r.conditions!==undefined){if(!Array.isArray(r.conditions)||r.conditions.length>6||!r.conditions.every(a=>a&&Object.hasOwn(conditionLabels,a.type)&&scalar(a.percent)&&typeof a.reason==="string")||new Set(r.conditions.map(a=>a.type)).size!==r.conditions.length)throw Error();r.conditions=r.conditions.map(a=>({type:a.type,percent:a.percent,reason:a.reason,proof:cleanProof(a.proof)}));}r.quotes.forEach(q=>{if(!["commercial","catalog","calculated","estimate","from","unknown"].includes(q.priceType))q.priceType="";});});state=v;selected=0;render();}catch{alert("Некорректный формат или размер проекта.");}e.target.value="";};
$("print").onclick=()=>window.print();let light=false;try{light=localStorage.getItem("theme")==="light";}catch{}function theme(){$("theme").textContent=light?"☀":"☾";$("theme").setAttribute("aria-pressed",String(light));document.documentElement.classList.toggle("estimate-light",light);document.documentElement.classList.toggle("estimate-dark",!light);document.documentElement.classList.toggle("theme-light",light);document.documentElement.classList.toggle("theme-dark",!light);}$("theme").onclick=()=>{light=!light;theme();try{localStorage.setItem("theme",light?"light":"dark");}catch{}};theme();render();
$("customerXlsx").onclick=()=>{try{const p=num(state.extra);if(!state.rows.length||!Number.isFinite(p)||p<0||p>1000||(p!==0&&(!state.extraReason.trim()||!estimateCalculate.evidence(state.extraProof))))throw Error("Проверьте надбавку и её основание.");if(state.objects.some(n=>!n.trim()))throw Error("Заполните названия объектов.");const rows=state.rows.map((r,i)=>{const z=rowCalc(r);if(z.rate===null||!Number.isFinite(z.rate)||!Number.isFinite(z.total))throw Error("Не рассчитана позиция "+(i+1)+": "+r.name);return {name:r.name,unit:r.unit,qty:r.qty.slice(),rate:z.rate};});const warnings=state.rows.filter(r=>rowCalc(r).status!=="Расчёт по выборке").length;if(warnings&&!confirm("Позиций с предупреждениями QA: "+warnings+". Подтверждаете расчётные цены для заказчика?"))return;download("Смета_для_заказчика.xlsx",buildCustomerEstimate(state.objects,rows,state.extra),"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");}catch(e){alert(e.message);}};