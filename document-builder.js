(function(){
"use strict";
const api=window.documentBuilder,$=id=>document.getElementById(id);
const e=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
let ids=[],data={},estimate=null,estimateText="",downloads={},generation=0,prepared=-1,fileEpoch=0,cardReview=null,cardSource=null;
function invalidateFiles(){fileEpoch++;if($("generate").disabled)$("reviewStatus").textContent="Данные изменились. Сформируйте файлы заново.";$("results").hidden=true;downloads={};$("downloads").replaceChildren();$("preview").replaceChildren();}
function reset(){generation++;prepared=-1;$("review").hidden=true;invalidateFiles();}
function safety(){return {site:$("workSite").value,conditions:$("workConditions").value,risks:$("workRisks").value,reference:$("riskReference").value};}
const weatherApi=window.documentBuilderWeather, weatherField={
 mode:"weatherMode",basis:"weatherBasis",kind:"weatherKind",source:"weatherSource",start:"weatherStart",end:"weatherEnd",offset:"weatherOffset",checked:"weatherChecked",gust:"weatherGust",maxGust:"weatherMaxGust",gustBoundary:"weatherGustBoundary",temp:"weatherTemp",minTemp:"weatherMinTemp",tempBoundary:"weatherTempBoundary",visibility:"weatherVisibility",minVisibility:"weatherMinVisibility",visibilityBoundary:"weatherVisibilityBoundary",phenomena:"weatherPhenomena",events:"weatherEvents"
};
function weatherInput(){return Object.fromEntries(Object.entries(weatherField).map(([k,id])=>[k,$(id).value]));}
function refreshWeather(){
 $("weatherInputs").hidden=$("weatherMode").value!=="dependent";
 $("weatherStatus").replaceChildren();
}
for(const id of Object.values(weatherField))$(id).addEventListener("input",()=>{refreshWeather();invalidateFiles();});
refreshWeather();
$("weatherCheck").addEventListener("click",()=>{
 syncSiteContext();
 const result=weatherApi.review(weatherInput()),box=$("weatherStatus");
 box.replaceChildren(e("p",({
  exceeded:"За пределами введённых порогов. Требуется сверка с ответственным.",
  incomplete:"Не подтверждено: "+result.problems.join("; ")+".",
  unaffected:"Отмечено как неприменимое по введённому основанию.",
  recorded:"Данные записаны. Сравнение по введённым порогам не даёт разрешения на начало работ."
 })[result.state]));
 if($("weatherMode").value==="dependent"&&$("weatherPhenomena").value==="present")
  box.append(e("p","Есть или ожидаются погодные явления. Числовое сравнение их не оценивает: сверьте отдельные меры и основания."));
 if(result.rows.length){
  const list=e("ul");for(const row of result.rows)list.append(e("li",row.name+": "+row.status));box.append(list);
 }
});

const picked=new Set(),task=$("task");let allChoices=false;
const excelQuery=q=>/^(?:excel|xlsx|экс(?:ель)?|таблиц[а-яё]*(?: excel)?)$/iu.test(q.trim());
function openTable(){
 $("tableEditor").open=true;task.value="";reset();renderChoices();
 ($("quickTable").hidden?$("bookGrid").querySelector("input"):$("tableSource"))?.focus();
}
$("allDocTypes").addEventListener("click",()=>{allChoices=!allChoices;renderChoices();});
function searchMatches(){
 const request=api.quickRequest(task.value);return request?api.types.filter(([id])=>id===request.id):api.suggestions(task.value);
}
function renderChoices(){
 const matches=searchMatches(),box=$("docTypeChoices"),toggle=$("allDocTypes");box.replaceChildren();
 if(excelQuery(task.value)){
  const button=e("button","Таблица Excel (.xlsx)");button.type="button";button.addEventListener("click",openTable);box.append(button);
  toggle.hidden=true;$("docChoiceStatus").textContent="Enter — открыть таблицу Excel";return;
 }
 const choices=task.value.trim()||allChoices?matches:matches.filter(([id])=>["offer","contract","invoice","spec"].includes(id)||picked.has(id));
 toggle.hidden=!!task.value.trim();toggle.setAttribute("aria-expanded",String(allChoices));toggle.textContent=allChoices?"Свернуть":"Все виды";
 for(const [id,title] of choices){
  const button=e("button",title);button.type="button";button.dataset.docKind=id;button.setAttribute("aria-pressed",String(picked.has(id)));
  button.addEventListener("click",()=>{
   const request=api.quickRequest(task.value);
   const active=request||!picked.has(id);if(active)picked.add(id);else picked.delete(id);
   task.value="";reset();clearNorms();renderChoices();
   if(request){
    if(!$("works").value.trim()){$("works").value=request.work;$("works").dispatchEvent(new Event("input",{bubbles:true}));}
    else if($("works").value.trim()!==request.work)$("prepareStatus").textContent="Перечень работ уже заполнен, оставлен без изменений.";
    $("works").focus();
   }else box.querySelector('[data-doc-kind="'+id+'"]')?.focus();
  });box.append(button);
 }
 const names=api.types.filter(([id])=>picked.has(id)).map(([,name])=>name);
 $("docChoiceStatus").textContent=names.length?"Выбрано: "+names.join(", "):task.value.trim()&&matches.length===1?"Найдено: "+matches[0][1]+" · Enter для выбора":matches.length?"":"Совпадений нет. Попробуйте несколько букв названия.";
}
function chosenTypes(query,workText){
 const q=query.trim(),result=new Set(picked);
 if(q){
  const request=api.quickRequest(q),exact=request?[request.id]:api.selected(q,"");
  if(exact.length)exact.forEach(id=>result.add(id));
  else{
   const matches=searchMatches();
   if(matches.length!==1)throw Error(matches.length?"Уточните запрос: выберите документ из списка.":"Такого документа не найдено. Попробуйте часть названия.");
   result.add(matches[0][0]);
  }
 }
 return result.size?api.types.filter(([id])=>result.has(id)).map(([id])=>id):api.selected("",workText);
}
task.addEventListener("input",renderChoices);renderChoices();
task.addEventListener("keydown",ev=>{
 if(ev.key!=="Enter"||ev.isComposing)return;
 ev.preventDefault();if(excelQuery(task.value)){openTable();return;}const hits=searchMatches();
 if(task.value.trim()&&hits.length===1)$("docTypeChoices").querySelector("button")?.click();
});
const siteFields=["workConditions","workRisks","riskReference"];
const siteKey=()=> $("workSite").value.normalize("NFC").trim().replace(/\s+/gu," ");
let reviewedSite=siteKey();
function syncSiteContext(){
 const next=siteKey();
 if(next===reviewedSite)return;
 const previous=reviewedSite;
 reviewedSite=next;
 invalidateFiles();
 if(!previous)return;
 const scoped=[...siteFields,...Object.values(weatherField)];
 if(!scoped.some(id=>$(id).value))return;
 for(const id of scoped)$(id).value="";
 refreshWeather();
 $("siteContextStatus").textContent="Объект изменён. Условия, оценка рисков и погода для прежнего объекта сброшены. Заполните их для нового объекта.";
}
// Reset while the field is being edited: a reset on blur can move the next click target.
$("workSite").addEventListener("input",()=>{invalidateFiles();syncSiteContext();});
for(const id of siteFields)$(id).addEventListener("input",invalidateFiles);
$("works").addEventListener("input",()=>{if(cardReview)delete cardReview.subject;reset();});$("source").addEventListener("input",()=>{cardReview=null;cardSource=null;reset();});$("task").addEventListener("input",reset);$("files").addEventListener("change",reset);
$("includeEstimate").addEventListener("change",reset);
document.addEventListener("estimate:changed",()=>{if($("includeEstimate").checked)reset();});
function openEstimateAnchor(){
 if(location.hash!=="#estimateSection")return;
 const section=$("estimateSection");section.open=true;
 requestAnimationFrame(()=>section.scrollIntoView({block:"start"}));
}
window.addEventListener("hashchange",openEstimateAnchor);
openEstimateAnchor();
function seedEstimate(){
 const works=$("works"),status=$("matrixStatus"),editor=window.estimateEditor;
 $("prepareStatus").textContent="";
 try{
  const fallback=api.quickRequest(task.value)?.work||"";
  const lines=api.workLines(works.value.trim()?works.value:fallback);
  if(!lines.length){
   const message="Сначала впишите виды работ. Например: «Монтаж СКУД — 3 шт.»";
   status.textContent=message;$("prepareStatus").textContent=message;works.focus();
   return false;
  }
  const added=editor.seed(lines);
  if(!works.value.trim()&&fallback)works.value=fallback;
  $("includeEstimate").checked=true;reset();
  status.textContent=added?"Добавлено работ: "+added+". Уточните объёмы и цены.":"Эти работы уже в смете. Введённые данные сохранены.";
  return true;
 }catch(err){
  status.textContent=err.message;
  return false;
 }
}
$("quickEstimate").addEventListener("click",()=>{
 $("estimateSection").open=true;
 if(seedEstimate())$("pricingMode").focus();
});
$("seedWorks").addEventListener("click",seedEstimate);
function download(name,bytes){const blob=new Blob([bytes],{type:name.endsWith(".zip")?"application/zip":name.endsWith(".pdf")?"application/pdf":name.endsWith(".json")?"application/json":name.endsWith(".txt")?"text/plain;charset=utf-8":name.endsWith(".xlsx")?"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}),url=URL.createObjectURL(blob),a=e("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function editor(parent,key,value,required){
 const box=e("div"),label=e("label",api.labels[key]),input=e("textarea");input.id="doc-"+key;label.htmlFor=input.id;input.rows=["customer","executor","body","requirements","completed","subject","paymentDetails"].includes(key)?3:2;
 input.value=value||"";input.maxLength=20000;input.required=required;input.addEventListener("input",()=>{invalidateFiles();data[key]=input.value;});box.append(label,input);parent.append(box);
}
async function prepare(){
 syncSiteContext();
 reset();const token=generation;$("fileStatus").textContent="";$("prepareStatus").textContent="";$("reviewStatus").textContent="";$("prepare").disabled=true;
 try{
  api.checkTask($("task").value);
  const request=api.quickRequest(task.value);
  if(request&& !$("works").value.trim())$("works").value=request.work;
  const workText=$("works").value;
  ids=chosenTypes(task.value,workText);
  if(!ids.length)throw Error("Введите работы или документ: договор, КП, ТЗ, наряд-допуск, ППР, техкарта, акт, счёт или письмо.");
  const loaded=cardReview&&Object.keys(cardReview).length>0&&cardSource===$("source").value;
  const sources=loaded?[]:[{name:"Введённый текст",text:$("source").value}];estimate=null;estimateText="";
  if($("includeEstimate").checked)estimate=api.fromEstimate(window.estimateEditor.snapshot(),window.estimateCalculate);const files=[...$("files").files];
  if(files.length>10||files.reduce((s,f)=>s+f.size,0)>24*1024*1024)throw Error("Не более 10 файлов и 24 МБ суммарно.");
  for(const f of files){if(f.size>api.MAX)throw Error("Файл превышает 8 МБ: "+f.name);
   const ext=f.name.split(".").pop().toLowerCase();
   if(ext==="docx")sources.push({name:f.name,text:await api.extractDocx(await f.arrayBuffer())});
   else if(ext==="txt"||ext==="csv")sources.push({name:f.name,text:await f.text()});
   else if(ext==="json"){
    let j;try{j=JSON.parse(await f.text());}catch{throw Error("Некорректный JSON: "+f.name);}
    if(j&&Array.isArray(j.rows)&&Array.isArray(j.objects)){if(estimate)throw Error("Выберите один источник сметы: встроенная матрица или файл.");estimate=api.fromEstimate(j,window.estimateCalculate);}
    else if(j&&typeof j==="object"&&!Array.isArray(j)){sources.push({name:f.name,text:Object.entries(j).filter(([,v])=>typeof v==="string"||typeof v==="number").map(([k,v])=>k+": "+v).join("\n")});}
    else throw Error("Неподдерживаемый JSON: "+f.name);
   }else throw Error("Неподдерживаемый формат: "+f.name);
   if(sources.reduce((sum,src)=>sum+src.text.length,0)>200000)throw Error("Суммарный текст превышает 200 000 символов.");
  }
  if(token!==generation)return;
  const parsed=api.mergeSources(loaded||request?"":$("task").value,sources);
  if(loaded)api.mergeCardReview(parsed,cardReview);
  if(savedParties&&$("reuseParties").checked){
   for(const role of Object.keys(savedParties))
    if(!parsed.data[role]&&!parsed.conflicts.includes(role)&&!parsed.unassigned.length)parsed.data[role]=savedParties[role];
  }
  data=estimate?parsed.data:api.applyWorks(parsed.data,workText);
  if(estimate){
   const gaps=api.scopeGaps(workText,estimate.rows);
   if(gaps.length){
    const detail=gaps.slice(0,8).map(x=>x.line+" ("+x.reason+")").join("; ");
    throw Error("Перечень работ не согласован со сметой: "+detail+(gaps.length>8?"; ещё "+(gaps.length-8):"")+". Сверьте строки или отключите смету для отдельного проекта.");
   }
   estimateText=estimate.rows.map(r=>r.name+" — "+r.qty.map((q,i)=>estimate.objects[i]+": "+q+" "+r.unit).join("; ")+"; "+r.rate.toLocaleString("ru-RU")+" руб./"+r.unit+"; "+r.total.toLocaleString("ru-RU")+" руб.").join("\n");
   if(!data.subject)data.subject="Работы по приложенной смете";
   $("estimateInfo").textContent="Из сметы (основной перечень работ) перенесены "+estimate.rows.length+" позиций; итог "+estimate.total.toLocaleString("ru-RU")+" руб. Укажите или проверьте сумму с учётом НДС.";
   if(!data.amount)data.amount=estimate.total.toLocaleString("ru-RU",{maximumFractionDigits:2})+" руб.";
  }else $("estimateInfo").textContent="";
  const needed=[...new Set(api.types.filter(t=>ids.includes(t[0])).flatMap(t=>t[3]))],missing=api.missing(ids,data,parsed.conflicts);
  $("chosen").textContent="Комплект: "+api.types.filter(t=>ids.includes(t[0])).map(t=>t[1]).join(", ");
  $("fields").replaceChildren();$("knownFields").replaceChildren();$("found").hidden=true;
  for(const k of needed){const req=missing.includes(k);editor(req?$("fields"):$("knownFields"),k,data[k],req);if(!req)$("found").hidden=false;}
  if(parsed.conflicts.length){$("reviewStatus").textContent="Противоречивые сведения: "+parsed.conflicts.map(k=>api.labels[k]).join(", ")+". Уточните их перед формированием.";for(const k of parsed.conflicts){data[k]="";const inp=$("doc-"+k);if(inp)inp.value="";}}
  $("unassigned").hidden=!parsed.unassigned.length;$("unassignedText").replaceChildren();
  for(const fragment of parsed.unassigned){
   const section=e("section");section.append(e("strong",fragment.name),e("pre",fragment.text));
   for(const role of fragment.conflictKey?[]:["customer","executor"]){const btn=e("button",role==="customer"?"Это заказчик":"Это исполнитель");btn.type="button";btn.addEventListener("click",()=>{const input=$("doc-"+role);if(!input)return;if(input.value.trim()&&!confirm("Заменить текущие реквизиты?"))return;input.value=fragment.text;data[role]=fragment.text;invalidateFiles();section.remove();$("unassigned").hidden=!$("unassignedText").children.length;});section.append(btn);}
   $("unassignedText").append(section);
  }
  $("technicalReviewHint").hidden=!ids.some(id=>api.technicalIds.includes(id));
  $("partyStatus").textContent="";
  $("rememberParties").hidden=!needed.some(k=>k==="customer"||k==="executor");
  prepared=token;$("review").hidden=false;
  $("fileStatus").textContent=files.length?"Обработано файлов: "+files.length+".":"";
  $("review").scrollIntoView({block:"start",behavior:"auto"});
 }catch(err){if(token===generation)$("prepareStatus").textContent=err.message;}finally{$("prepare").disabled=false;}
}
$("prepare").addEventListener("click",()=>excelQuery(task.value)?openTable():prepare());
const tableApi=window.documentTableXlsx;
let tableTimer;
function showTable(){
 const preview=$("tablePreview"),status=$("tableStatus"),button=$("tableDownload"),raw=$("tableSource").value;
 preview.replaceChildren();preview.hidden=true;button.disabled=true;status.textContent="";
 if(!raw.trim())return null;
 try{
  const rows=tableApi.parse(raw),name=tableApi.sheetName($("tableName").value);
  const table=e("table"),head=e("thead"),tr=e("tr"),body=e("tbody");
  for(const name of rows[0]){const th=e("th",name);th.scope="col";tr.append(th);}
  head.append(tr);
  for(const row of rows.slice(1,31)){const tr=e("tr");for(const value of row)tr.append(e("td",value));body.append(tr);}
  table.append(head,body);preview.append(table);preview.hidden=false;button.disabled=false;
  status.textContent="Строки: "+(rows.length-1)+" · Столбцы: "+rows[0].length+"."+(rows.length>31?" Показаны первые 30 строк.":"");
  return {rows,name,textOnly:$("tableTextOnly").checked};
 }catch(err){status.textContent=err.message;return null;}
}
for(const id of ["tableSource","tableName"])$(id).addEventListener("input",()=>{
 clearTimeout(tableTimer);$("tablePreview").hidden=true;$("tableDownload").disabled=true;
 tableTimer=setTimeout(showTable,180);
});
$("tableDownload").addEventListener("click",()=>{
 const sheet=showTable();if(!sheet)return;
 try{download(sheet.name.replace(/[<>|"\x00-\x1f]/g,"-")+".xlsx",tableApi.build(sheet));}
 catch(err){$("tableStatus").textContent=err.message;}
});
let savedParties=null;
$("rememberParties").addEventListener("click",()=>{
 const roles=Object.fromEntries(["customer","executor"].filter(k=>$("doc-"+k)&&/\p{L}/u.test(data[k]||"")).map(k=>[k,data[k].trim()]));
 if(!Object.keys(roles).length){$("partyStatus").textContent="Сначала заполните реквизиты.";return;}
 savedParties=roles;$("savedParties").hidden=false;$("reuseParties").checked=true;
 $("partyStatus").textContent="Реквизиты запомнены до закрытия страницы.";
});
$("forgetParties").addEventListener("click",()=>{
 savedParties=null;$("reuseParties").checked=false;$("savedParties").hidden=true;$("partyStatus").textContent="";reset();
});
$("reuseParties").addEventListener("change",reset);
$("generate").addEventListener("click",async()=>{
 syncSiteContext();
 $("reviewStatus").textContent="";invalidateFiles();
 const token=fileEpoch;
 try{
  if(prepared!==generation||$("review").hidden||!ids.length)throw Error("Сначала проверьте актуальные исходные данные.");
  const missing=api.missing(ids,data);if(missing.length){$("reviewStatus").textContent="Заполните: "+missing.map(k=>api.labels[k]).join(", ");$("doc-"+missing[0])?.focus();return;}
  const checks=safety(),gaps=api.safetyGaps(ids,checks);
  if(gaps.length){$("workContext").open=true;["workSite","workConditions","workRisks","riskReference"].find(id=>{if($(id).value.trim())return false;$(id).focus();return true;});throw Error("Заполните для этого документа: "+gaps.join(", ")+". Это не допуск к работам.");}
  api.checkAmount(ids,data,estimate);
  const meteo=weatherInput();
  try{weatherApi.requireRecord(ids,meteo);}
  catch(err){$("weatherPanel").open=true;$("weatherMode").focus();throw err;}
  const context={safety:checks,weather:meteo,workText:$("works").value,estimate,estimateText};
  const files={},docs=[],pdfErrors=[],out=$("downloads"),preview=$("preview");
  $("generate").disabled=true;$("reviewStatus").textContent="Готовлю PDF и DOCX…";
  for(const id of ids){
   const type=api.types.find(t=>t[0]===id),name=type[1]+(api.technicalIds.includes(id)?" — на согласование":""),paragraphs=api.paragraphs(id,data,context);
   docs.push({title:type[1],paragraphs});
   files[name+".docx"]=api.docx(id,data,context);
   try{files[name+".pdf"]=await window.documentBuilderPDF.pdf(paragraphs);}
   catch(err){pdfErrors.push(type[1]+": "+err.message);}
   if(token!==fileEpoch)return;
  }
  if(estimate)files["Смета.xlsx"]=window.buildCustomerEstimate(estimate.objects,estimate.rows,estimate.extra);
  for(const {title,paragraphs} of docs){
   const section=e("section");section.append(e("h3",title));
   for(const p of paragraphs){
    if(!p.table){section.append(e(p.heading?"h4":"p",p.text));continue;}
    const table=e("table"),head=e("thead"),body=e("tbody"),row=e("tr");
    for(const col of p.header){const th=e("th",col);th.scope="col";row.append(th);}
    head.append(row);
    for(const cells of p.rows){const tr=e("tr");for(const cell of cells)tr.append(e("td",cell));body.append(tr);}
    table.append(head,body);const wrapper=e("div");wrapper.className="estimate-scroll";wrapper.append(table);section.append(wrapper);
   }
   preview.append(section);
  }
  downloads=files;
  const ordered=Object.entries(downloads).sort(([a],[b])=>Number(b.endsWith(".pdf"))-Number(a.endsWith(".pdf")));
  for(const [name,bytes] of ordered){const btn=e("button","Скачать "+name);btn.type="button";btn.addEventListener("click",()=>{if(!$("results").hidden&&downloads[name]===bytes)download(name,bytes);});out.append(btn);}
  $("reviewStatus").textContent=pdfErrors.length?"Не удалось собрать часть PDF. DOCX доступен. "+pdfErrors.join(" "):"";$("results").hidden=false;$("results").scrollIntoView({block:"start",behavior:"auto"});
 }catch(err){if(token===fileEpoch){invalidateFiles();$("reviewStatus").textContent=err.message;}}
 finally{$("generate").disabled=false;}
});
$("downloadAll").addEventListener("click",()=>{if(!$("results").hidden&&Object.keys(downloads).length)download("Документы для согласования.zip",api.zip(downloads));});
const cardStatus=$("cardStatus");
$("saveCard").addEventListener("click",()=>{
 syncSiteContext();
 cardStatus.textContent="";
 try{
  const input=Object.fromEntries(Object.keys(api.cardLimits).map(id=>[id,$(id).value]));
  if(picked.size){const titles=api.types.filter(([id])=>picked.has(id)).map(([,title])=>title);input.task=[...titles,input.task].filter(Boolean).join(", ");}
  const review={...(prepared===generation&&!$("review").hidden?data:cardReview||{})};
  if(estimate&&prepared===generation){delete review.amount;delete review.subject;}
  const card=api.objectCard(input,review),bytes=new TextEncoder().encode(JSON.stringify(card,null,2));
  if(bytes.length>api.cardSize)throw Error("Карточка превышает 2 МБ. Уменьшите объём текста.");
  download("Карточка объекта.json",bytes);
  cardStatus.textContent="Карточка сохранена без файлов и сметы.";
 }catch(err){cardStatus.textContent=err.message;}
});
$("loadCard").addEventListener("change",async()=>{
 const picker=$("loadCard"),file=picker.files[0];if(!file)return;
 const snapshot=()=>JSON.stringify(Object.keys(api.cardLimits).map(id=>$(id).value));
 const token=generation,before=snapshot();cardStatus.textContent="";
 try{
  if(file.size>api.cardSize)throw Error("Карточка превышает 2 МБ.");
  const card=api.readCard(await file.text());
  if(token!==generation||picker.files[0]!==file||before!==snapshot())return;
  const hasInput=Object.keys(api.cardLimits).some(id=>$(id).value.trim())||$("files").files.length||issued.files.length||window.estimateEditor.hasData();
  if(hasInput&&!confirm("Открытие карточки заменит текущие поля и очистит прикреплённые файлы и смету. Открыть?"))return;
  for(const [id,value] of Object.entries(card.input))$(id).value=value;
  for(const id of Object.values(weatherField))if(!Object.hasOwn(card.input,id))$(id).value="";
  reviewedSite=siteKey();$("siteContextStatus").textContent="";
  refreshWeather();
  savedParties=null;$("reuseParties").checked=false;$("savedParties").hidden=true;$("partyStatus").textContent="";
  picked.clear();renderChoices();
  cardReview=card.review;cardSource=card.input.source;
  $("files").value="";$("includeEstimate").checked=false;window.estimateEditor.clear();
  issued.value="";issuedConfirm.checked=false;issueVersion++;issuedStatus.textContent="";refreshIssue();
  $("fileStatus").textContent="";$("prepareStatus").textContent="";clearNorms();reset();
  cardStatus.textContent="Карточка открыта. Для новой редакции уточните данные и при необходимости заново приложите файлы и смету.";
 }catch(err){if(token===generation)cardStatus.textContent=err.message;}
 finally{if(picker.files[0]===file)picker.value="";}
});
const issued=$("issuedFiles"),issuedConfirm=$("issuedConfirm"),issuedButton=$("issuedDownload"),issuedStatus=$("issuedStatus");
let issueVersion=0,issuing=false;
function refreshIssue(){issuedButton.disabled=issuing||!issuedConfirm.checked||!issued.files.length;}
issued.addEventListener("change",()=>{issueVersion++;issuedConfirm.checked=false;issuedStatus.textContent="";refreshIssue();});
issuedConfirm.addEventListener("change",()=>{issueVersion++;refreshIssue();});
issuedButton.addEventListener("click",async()=>{
 if(!issuedConfirm.checked||issuing)return;
 const token=issueVersion;issuing=true;refreshIssue();issuedStatus.textContent="";
 try{
  const files=[...issued.files];
  if(!files.length||files.length>20||files.reduce((n,f)=>n+f.size,0)>40*1024*1024)throw Error("Не более 20 файлов и 40 МБ суммарно.");
  const output=Object.create(null),names=new Set();
  for(const f of files){
   const name=api.transferName(f.name),key=name.normalize("NFC").toLowerCase();
   if(names.has(key))throw Error("Одинаковые имена файлов: "+name);
   names.add(key);if(!f.size)throw Error("Пустой файл: "+name);
   output[name]=new Uint8Array(await f.arrayBuffer());
   api.verifyTransfer(name,output[name]);
  }
  if(token!==issueVersion||!issuedConfirm.checked)return;
  download("Комплект для передачи.zip",api.zip(output));
  issuedStatus.textContent="Файлы упакованы без изменений: "+files.length+".";
 }catch(err){if(token===issueVersion)issuedStatus.textContent=err.message;}finally{issuing=false;refreshIssue();}
});
function clearNorms(){$("builderNorms").replaceChildren();}
$("works").addEventListener("input",clearNorms);
$("normWorkDate").addEventListener("input",clearNorms);
task.addEventListener("input",clearNorms);
$("screenNorms").addEventListener("click",()=>{
 clearNorms();const box=$("builderNorms"),lines=api.workLines($("works").value);
 try{
  if(chosenTypes(task.value,$("works").value).includes("ppr")&&window.estimateNorms.records.some(d=>d.id==="organization")){
   const ppr=window.estimateNorms.records.find(d=>d.id==="organization");
   const tip=e("p","Для ППР отдельно сверьте состав по ");
   const a=e("a",ppr.title);a.href=ppr.url;a.target="_blank";a.rel="noopener noreferrer";
   tip.append(a," (пп. 6.14, 6.16). Это подсказка к форме, не подтверждение применимости.");box.append(tip);
  }
 }catch{/* неоднозначный запрос не мешает подбору по работам */}
 if(!lines.length){box.append(e("p","Сначала укажите список работ."));return;}
 if(lines.length>100){box.append(e("p","Проверяйте не более 100 строк за один просмотр."));return;}
 const matches=lines.map(name=>({name,sources:window.estimateNorms.match({name})}));
 const fsnb=matches.flatMap(({sources})=>sources).map(item=>window.estimateNorms.fsnbEvidence?.(item)).find(Boolean);
 if(fsnb){
  const hint=e("p","ФСНБ-2022: дополнение № 20 действует с 25.11.2026. Сборники ниже — справочные ссылки. Редакцию и шифр для даты работ сверяйте в реестре. ");
  for(const [label,url] of [["Приказ № 727/пр",fsnb.orderUrl],["Федеральный реестр сметных нормативов",fsnb.registryUrl],["Дата вступления в силу",fsnb.explanationUrl]]){
   const link=e("a",label);link.href=url;link.target="_blank";link.rel="noopener noreferrer";hint.append(link," ");
  }
  box.append(hint);
 }
 for(const {name,sources} of matches){
  const block=e("section");block.append(e("h3",name));
  if(!sources.length)block.append(e("p","Совпадений нет. Это пробел реестра, а не отсутствие требований."));
  if(sources.length)block.append(e("p","Подбор по названию. Применимость к объекту не подтверждена."));
  const list=e("ul");
  for(const item of sources){
   const line=e("li");const title=item.url?e("a",item.group+" · "+item.title):e("strong",item.group+" · "+item.title);
   if(item.url){title.href=item.url;title.target="_blank";title.rel="noopener noreferrer";}
   line.append(title,e("span"," — "+window.estimateNorms.statusLabel(item.status)+". "+item.scope));
   if(item.edition)line.append(e("p",window.estimateNorms.editionLabel(item)));
   line.append(e("p",window.estimateNorms.editionDateStatus(item,$("normWorkDate").value)));
   for(const [label,url] of [["Редакция приказа",item.edition?.revisionUrl],["Изменения № 287н",item.edition?.amendmentUrl],["Исходный приказ Минтруда",item.official]]){
    if(!url)continue;
    const link=e("a",label);link.href=url;link.target="_blank";link.rel="noopener noreferrer";line.append(e("span"," · "),link);
   }
 const catalog=window.estimateNorms.catalogEvidence(item);
 if(catalog){
  line.append(e("small",catalog.note));
  const evidence=e("details");evidence.append(e("summary","Изменения и источники Росстандарта"));
  if(!catalog.changes.length)evidence.append(e("p","В проверенной карточке изменений и поправок не показано."));
  for(const entry of catalog.changes){
   const a=e("a",entry.label);a.href=entry.url;a.target="_blank";a.rel="noopener noreferrer";
   const row=e("p");row.append(a);evidence.append(row);
  }
  if(catalog.conflict){
   line.append(e("p",catalog.conflict));
   const a=e("a","Сверить приказ об утверждении");a.href=catalog.crossCheckUrl;a.target="_blank";a.rel="noopener noreferrer";evidence.append(a);
  }
  line.append(evidence);
 }
   list.append(line);
  }
  if(sources.length)block.append(list);
  box.append(block);
 }
});
let light=false;try{light=localStorage.getItem("theme")==="light";}catch{}
function theme(){document.documentElement.classList.toggle("estimate-light",light);document.documentElement.classList.toggle("estimate-dark",!light);document.documentElement.classList.toggle("theme-light",light);document.documentElement.classList.toggle("theme-dark",!light);$("theme").textContent=light?"☾":"☼";$("theme").setAttribute("aria-label",light?"Включить тёмную тему":"Включить светлую тему");$("theme").setAttribute("aria-pressed",String(!light));}
$("theme").addEventListener("click",()=>{light=!light;theme();try{localStorage.setItem("theme",light?"light":"dark");}catch{}});theme();
})();