"use strict";
const $=id=>document.getElementById(id);
const embeddedEstimate=!!document.querySelector("[data-embedded-estimate]");
const emptyEstimate=()=>({objects:["Объект 1"],rows:[{name:"",unit:"",qty:[""],base:"",k:1,reason:"",quotes:[]}],extra:0,extraReason:""});
let state=emptyEstimate();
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
function matchingNorms(r){return estimateNorms.match(r);}
function normLinks(r,box){
 box.replaceChildren();const matches=matchingNorms(r);
 box.append(el("p",matches.length?"Источники для проверки: "+matches.length+". Применимость не подтверждена.":String(r.name||"").trim()?"Совпадений нет. Это пробел реестра, а не отсутствие требований.":"Введите наименование работы для подбора документов."));
 const list=el("div");list.className="norm-document-list";box.append(list);
 for(const d of matches){
 const item=el("article");item.className="norm-document";const h=el("h3");
 if(d.url){const a=el("a",d.title);a.href=d.url;a.target="_blank";a.rel="noopener noreferrer";h.append(a);}else h.textContent=d.title;
 item.append(h,el("p",d.scope),el("small",estimateNorms.statusLabel(d.status)));
 if(d.edition)item.append(el("p",estimateNorms.editionLabel(d)));
 const refs=el("p");
 for(const [label,url] of [["Редакция приказа",d.edition?.revisionUrl],["Изменения № 287н",d.edition?.amendmentUrl],["Исходный приказ Минтруда",d.official]]){
  if(!url)continue;
  const a=el("a",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";
  if(refs.childNodes.length)refs.append(" · ");refs.append(a);
 }
 if(refs.childNodes.length)item.append(refs);
 const catalog=estimateNorms.catalogEvidence(d);
 if(catalog){
  item.append(el("small",catalog.note));
  const evidence=el("details");evidence.append(el("summary","Изменения и источники Росстандарта"));
  if(!catalog.changes.length)evidence.append(el("p","В проверенной карточке изменений и поправок не показано."));
  for(const entry of catalog.changes){
   const a=el("a",entry.label);a.href=entry.url;a.target="_blank";a.rel="noopener noreferrer";
   const row=el("p");row.append(a);evidence.append(row);
  }
  if(catalog.conflict){
   item.append(el("p",catalog.conflict));
   const a=el("a","Сверить приказ об утверждении");a.href=catalog.crossCheckUrl;a.target="_blank";a.rel="noopener noreferrer";evidence.append(a);
  }
  item.append(evidence);
 }
 list.append(item);
 }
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
 const sourceBox=disclosure("Рыночные предложения ("+r.quotes.length+")");sourceBox.className="editor-section";sourceBox.open=true;sourceBox.hidden=state.pricingMode==="entered";panel.append(sourceBox);
 r.quotes.forEach((q,j)=>{const d=el("div");d.className="quote";for(const [key,label,type] of [["price","Цена","number"],["url","URL","url"],["detail","Позиция прайса, регион, состав","text"],["date","Дата проверки","date"]]){const l=el("label",label);l.append(field(q[key],v=>q[key]=v,type,label));d.append(l);}const l=el("label","Цена проверена: точная, не «от», за сопоставимую работу ");const ck=el("input");ck.type="checkbox";ck.checked=q.confirmed&&!["calculated","estimate","from","unknown"].includes(q.priceType);ck.onchange=()=>{q.confirmed=ck.checked;if(ck.checked&&["calculated","estimate","from","unknown"].includes(q.priceType))delete q.priceType;recalc();};l.append(ck);d.append(l,button("Удалить источник",()=>{r.quotes.splice(j,1);render();}));sourceBox.append(d);});sourceBox.append(button("+ Прайс",()=>{r.quotes.push({price:"",url:"",detail:"",date:"",confirmed:false});render();}));
 const conditions=disclosure("Условия монтажа");conditions.className="editor-section";conditions.open=true;conditions.hidden=state.pricingMode==="entered";panel.append(conditions);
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
 ["Исходная, ₽","Рыночная, ₽","Коэфф.","Расчётная, ₽","Сумма, ₽","Проверка",""].forEach(x=>cell(head,el("span",x),"th"));
 const thead=el("thead");thead.append(head);t.append(thead);const body=el("tbody");
 state.rows.forEach((r,i)=>{
 const tr=el("tr");if(i===selected)tr.className="selected-position";
 const c=cell(tr,el("div"));const name=el("strong",r.name||"Новая работа");name.id="name"+i;const unit=el("small",r.unit||"—");unit.id="unit"+i;c.append(name,unit);
 r.qty.forEach((q,j)=>{const v=el("span",String(q===""?"—":q));v.id="qty"+i+"_"+j;cell(tr,v);});
 const base=el("span",String(r.base===""?"—":r.base));base.id="base"+i;cell(tr,base);
 for(const key of ["stats","factor","rate","sum","qa"]){const out=el("span");out.id=key+i;cell(tr,out);}
 const actions=cell(tr,button("Открыть",()=>{selected=i;render();$("positionEditor").scrollIntoView({block:"start"});}));
 actions.append(button("Копия",()=>{state.rows.splice(i+1,0,JSON.parse(JSON.stringify(r)));selected=i+1;render();}),button("Удалить",()=>{if(confirm("Удалить позицию?")){state.rows.splice(i,1);render();}}));
 body.append(tr);
 });t.append(body);$("matrix").replaceChildren(t);
 if(state.rows.length)renderEditor(state.rows[selected],selected);else $("positionEditor").replaceChildren(el("p","Добавьте работу, чтобы начать расчёт."));
 if($("pricingMode")){$("pricingMode").value=state.pricingMode||"market";$("enteredBasis").value=state.enteredBasis||"";$("enteredBasisBox").hidden=state.pricingMode!=="entered";}
 if($("legacyExtra"))$("legacyExtra").hidden=Number(state.extra)===0&&!state.extraReason;$("extra").value=state.extra;$("extraReason").value=state.extraReason;$("extraEvidence").replaceChildren();proofFields($("extraEvidence"),state.extraProof||(state.extraProof={}));recalc();
}
const fmt=x=>x===null?"—":x.toLocaleString("ru-RU",{maximumFractionDigits:2});
function num(x){return String(x).trim()===""?NaN:Number(x);}
function rowCalc(r){return estimateCalculate.row(r,state);}
function recalc(){const bases=[],amounts=[];let missing=0,bad=0,unnamed=0;state.rows.forEach((r,i)=>{
const incomplete=!r.name.trim()||!r.unit.trim();if(incomplete)unnamed++;
const z=rowCalc(r);const normBox=$("norms"+i);const signature=JSON.stringify(matchingNorms(r));if(normBox&&normBox.dataset.signature!==signature){normLinks(r,normBox);normBox.dataset.signature=signature;} $("stats"+i).textContent=fmt(z.median)+" · источников: "+z.n; $("stats"+i).title="Мин / макс: "+[z.min,z.max].map(fmt).join(" / ");
$("factor"+i).textContent=fmt(z.coefficient);$("rate"+i).textContent=fmt(z.rate);$("qa"+i).closest("td").dataset.status=incomplete?"Ошибка ввода":z.status;$("sum"+i).textContent=fmt(z.total);$("qa"+i).textContent=incomplete?"Укажите название работы и единицу":z.status+(z.delta===null?"":"; "+fmt(z.delta)+"%");
if(z.baseTotal===null)bad++;else bases.push(z.baseTotal);if(z.total===null)missing++;else amounts.push(z.total);
});const p=num(state.extra),valid=Number.isFinite(p)&&p>=0&&p<=1000&&(p===0||(state.extraReason.trim()&&estimateCalculate.evidence(state.extraProof)));
const base=estimateCalculate.totals(bases,0),works=estimateCalculate.totals(amounts,0),total=valid?estimateCalculate.totals(amounts,state.extra):null;
const money=value=>value===null?"—":fmt(value)+" ₽";
const finalReady=!missing&&!bad&&!unnamed&&total&&base&&state.rows.length&&state.objects.every(name=>name.trim());
const notes=[];
if(unnamed)notes.push("Без названия или единицы: "+unnamed);
if(state.objects.some(name=>!name.trim()))notes.push("Укажите название каждого объекта.");
if(!valid)notes.push("Укажите допустимую надбавку и основание.");
else if(!total||!base)notes.push("Сумма превышает допустимый диапазон.");
$("summary").textContent=[
 "Исходная сумма: "+money(bases.length?base?.subtotal??null:null)+(bad&&bases.length?" (неполная)":""),
 "Сумма рассчитанных позиций: "+money(amounts.length?works?.subtotal??null:null),
 "Без расчёта: "+missing+" из "+state.rows.length,
 (Number(state.extra)?"Итого с надбавкой: ":"Итого: ")+(finalReady?money(total.total):"не рассчитано"),
 ...notes
].join("\n");
if(embeddedEstimate)document.dispatchEvent(new Event("estimate:changed"));
}
if($("pricingMode")){
 $("pricingMode").addEventListener("change",e=>{state.pricingMode=e.target.value;render();});
 $("enteredBasis").addEventListener("input",e=>{state.enteredBasis=e.target.value;recalc();});
}
if(embeddedEstimate){
 window.estimateEditor={
 snapshot:()=>JSON.parse(JSON.stringify(state)),
 hasData:()=>state.objects.length!==1||state.objects[0]!=="Объект 1"||state.rows.length!==1||state.rows.some(r=>r.name||r.unit||r.base!==""||r.qty.some(q=>q!=="")||r.quotes.length||r.conditions?.length)||Number(state.extra)!==0||!!state.extraReason,
 clear(){
  state=emptyEstimate();selected=0;$("load").value="";$("extra").value="0";$("extraReason").value="";render();
 },
 seed(lines){
  if(!Array.isArray(lines)||lines.length>500)throw Error("Не более 500 работ");
  const normalize=x=>String(x).trim().toLowerCase().replace(/\s+/g," ").replace(/ё/g,"е");
  const fresh=[], matched=new Set();
  // Match only rows present before this transfer, once per source line.
  const sourceKey=r=>typeof r.sourceLine==="string"&&r.sourceLine?normalize(r.sourceLine):"";
  const legacyMatch=(r,name,qty,unit)=>{
   if(normalize(r.name)!==normalize(name))return false;
   if(qty===null)return true;
   return state.objects.length===1&&String(r.qty[0]).replace(",",".")===qty&&normalize(r.unit)===normalize(unit);
  };
  for(const item of lines){
   const text=String(item).trim();if(!text)continue;
   const parts=text.match(/^(.+?)\s+[—–-]\s+(\d+(?:[.,]\d+)?)\s+([^\d\s].*)$/);
   const name=parts?parts[1].trim():text, key=normalize(text);
   const quantity=parts?parts[2].replace(",","."):null, unit=parts?parts[3].trim():"";
   let prior=state.rows.find(r=>!matched.has(r)&&sourceKey(r)===key);
   if(!prior)prior=state.rows.find(r=>!matched.has(r)&&!sourceKey(r)&&legacyMatch(r,name,quantity,unit));
   if(prior){matched.add(prior);continue;}
   const qty=state.objects.map(()=> "");
   if(parts&&state.objects.length===1)qty[0]=quantity;
   fresh.push({name,unit,qty,base:"",k:1,reason:"",quotes:[],conditions:[],sourceLine:text});
  }
  const blank=state.rows.length===1&&!state.rows[0].name&&!state.rows[0].unit&&String(state.rows[0].base)===""&&state.rows[0].qty.every(q=>String(q)==="")&&!state.rows[0].quotes.length&&!(state.rows[0].conditions||[]).length;
  if(state.rows.length+fresh.length-(blank?1:0)>500)throw Error("Не более 500 позиций сметы");
  if(fresh.length){if(blank)state.rows=[];state.rows.push(...fresh);selected=state.rows.length-fresh.length;render();}
  return fresh.length;
 }
 };
}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=el("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$("addObject").onclick=()=>{state.objects.push("Объект "+(state.objects.length+1));state.rows.forEach(r=>r.qty.push(""));render();};
$("addWork").onclick=()=>{state.rows.push({name:"",unit:"",qty:state.objects.map(()=>""),base:"",k:1,reason:"",quotes:[],conditions:[]});selected=state.rows.length-1;render();};
$("extra").oninput=e=>{state.extra=e.target.value;recalc();};$("extraReason").oninput=e=>{state.extraReason=e.target.value;recalc();};
$("save").onclick=()=>download("estimate.json",JSON.stringify(state,null,2),"application/json");
function csvCell(v){let s=String(v??"");if(typeof v==="string"&&/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
$("csv").onclick=()=>{const lines=[["Работа","Ед.",...state.objects,"Исходная цена","Количество источников","Мин","Медиана","Макс","Коэффициент","Основание","Новая цена","Исходная сумма","Новая сумма","Отклонение %","QA","Источники"],...state.rows.map(r=>{const z=rowCalc(r);return [r.name,r.unit,...r.qty.map(x=>Number.isFinite(num(x))?num(x):null),Number.isFinite(num(r.base))?num(r.base):null,z.n,z.min,z.median,z.max,z.coefficient,r.reason,z.rate,z.baseTotal,z.total,z.delta,z.status,JSON.stringify({enteredBasis:state.pricingMode==="entered"?state.enteredBasis:undefined,quotes:r.quotes,adjustment:r.proof,conditions:r.conditions||[],referenceNorms:matchingNorms(r).map(({title,url,scope,status,reviewed})=>({title,url,scope,status,reviewed}))})];})];lines.push(["Надбавка",state.extra,state.extraReason,JSON.stringify(state.extraProof)],[$("summary").textContent]);download("estimate.csv","\uFEFF"+lines.map(l=>l.map(csvCell).join(";")).join("\r\n"),"text/csv;charset=utf-8");};
$("load").onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>2000000)throw Error();const v=JSON.parse(await f.text());const scalar=x=>typeof x==="string"||typeof x==="number";if(!Array.isArray(v.objects)||!v.objects.length||v.objects.length>50||!v.objects.every(x=>typeof x==="string")||!Array.isArray(v.rows)||v.rows.length>500||!scalar(v.extra)||typeof v.extraReason!=="string"||!v.rows.every(r=>typeof r.name==="string"&&typeof r.unit==="string"&&Array.isArray(r.qty)&&r.qty.length===v.objects.length&&r.qty.every(scalar)&&scalar(r.base)&&scalar(r.k)&&typeof r.reason==="string"&&Array.isArray(r.quotes)&&r.quotes.length<=100&&r.quotes.every(q=>scalar(q.price)&&["url","detail","date"].every(k=>typeof q[k]==="string")&&typeof q.confirmed==="boolean")))throw Error();const cleanProof=p=>p&&typeof p==="object"?{kind:typeof p.kind==="string"?p.kind:"",reference:typeof p.reference==="string"?p.reference:"",detail:typeof p.detail==="string"?p.detail:"",date:typeof p.date==="string"?p.date:"",checked:p.checked===true,excluded:p.excluded===true}:{};v.extraProof=cleanProof(v.extraProof);v.rows.forEach(r=>{r.proof=cleanProof(r.proof);if(r.conditions!==undefined){if(!Array.isArray(r.conditions)||r.conditions.length>6||!r.conditions.every(a=>a&&Object.hasOwn(conditionLabels,a.type)&&scalar(a.percent)&&typeof a.reason==="string")||new Set(r.conditions.map(a=>a.type)).size!==r.conditions.length)throw Error();r.conditions=r.conditions.map(a=>({type:a.type,percent:a.percent,reason:a.reason,proof:cleanProof(a.proof)}));}r.quotes.forEach(q=>{if(!["commercial","catalog","calculated","estimate","from","unknown"].includes(q.priceType))q.priceType="";});});v.pricingMode=v.pricingMode==="entered"?"entered":"market";if(typeof v.enteredBasis!=="string"||v.enteredBasis.length>500)v.enteredBasis="";state=v;selected=0;render();}catch{alert("Некорректный формат или размер проекта.");}e.target.value="";};
if($("print"))$("print").onclick=()=>{
 if(!embeddedEstimate){window.print();return;}
 document.body.classList.add("print-estimate-only");window.print();
};
window.addEventListener("afterprint",()=>document.body.classList.remove("print-estimate-only"));let light=false;try{light=localStorage.getItem("theme")==="light";}catch{}function theme(){$("theme").textContent=light?"☀":"☾";$("theme").setAttribute("aria-pressed",String(light));document.documentElement.classList.toggle("estimate-light",light);document.documentElement.classList.toggle("estimate-dark",!light);document.documentElement.classList.toggle("theme-light",light);document.documentElement.classList.toggle("theme-dark",!light);}if(!embeddedEstimate){$("theme").onclick=()=>{light=!light;theme();try{localStorage.setItem("theme",light?"light":"dark");}catch{}};theme();}render();
$("customerXlsx").onclick=()=>{try{const p=num(state.extra);if(!state.rows.length||!Number.isFinite(p)||p<0||p>1000||(p!==0&&(!state.extraReason.trim()||!estimateCalculate.evidence(state.extraProof))))throw Error("Проверьте надбавку и её основание.");if(state.objects.some(n=>!n.trim()))throw Error("Заполните названия объектов.");const rows=state.rows.map((r,i)=>{const z=rowCalc(r);if(z.rate===null||!Number.isFinite(z.rate)||!Number.isFinite(z.total))throw Error("Не рассчитана позиция "+(i+1)+": "+r.name);return {name:r.name,unit:r.unit,qty:r.qty.slice(),rate:z.rate};});const warnings=state.rows.filter(r=>!["Расчёт по выборке","По введённой цене"].includes(rowCalc(r).status)).length;if(warnings&&!confirm("Позиций с предупреждениями QA: "+warnings+". Подтверждаете расчётные цены для заказчика?"))return;download("Смета_для_заказчика.xlsx",buildCustomerEstimate(state.objects,rows,state.extra),"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");}catch(e){alert(e.message);}};