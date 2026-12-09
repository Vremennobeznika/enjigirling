(function(){
"use strict";
const api=window.documentBuilder,$=id=>document.getElementById(id);
const e=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
let ids=[],data={},estimate=null,downloads={},generation=0,matchedNorms=[],expectedScope="";
function reset(){$("draftPreview").replaceChildren();generation++;$("review").hidden=true;$("results").hidden=true;downloads={};$("downloads").replaceChildren();$("preview").replaceChildren();}
$("works").addEventListener("input",reset);$("source").addEventListener("input",reset);$("task").addEventListener("input",reset);$("files").addEventListener("change",reset);
$("includeEstimate").addEventListener("change",reset);
document.addEventListener("estimate:changed",()=>{if($("includeEstimate").checked)reset();});
$("seedWorks").addEventListener("click",()=>{try{const n=window.estimateEditor.seed(api.workLines($("works").value));$("includeEstimate").checked=true;reset();$("matrixStatus").textContent=n?"Добавлено работ: "+n+". Уточните объёмы и цены.":"Новых работ нет."; }catch(e){$("matrixStatus").textContent=e.message;}});
function download(name,bytes){const blob=new Blob([bytes],{type:name.endsWith(".json")?"application/json":name.endsWith(".zip")?"application/zip":name.endsWith(".xlsx")?"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"application/vnd.openxmlformats-officedocument.wordprocessingml.document"}),url=URL.createObjectURL(blob),a=e("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function editor(parent,key,value,required){
 const box=e("div"),label=e("label",api.labels[key]),input=e("textarea");input.id="doc-"+key;label.htmlFor=input.id;input.rows=["customer","executor","body","requirements","completed","subject","paymentDetails"].includes(key)?3:2;
 input.value=value||"";input.maxLength=20000;input.required=required;input.addEventListener("input",()=>{$("results").hidden=true;data[key]=input.value;});box.append(label,input);parent.append(box);
}
async function prepare(){
 reset();const token=generation;$("fileStatus").textContent="";$("prepareStatus").textContent="";$("reviewStatus").textContent="";$("prepare").disabled=true;
 try{
  const workText=$("works").value;
  ids=api.selected($("task").value,workText);
  if(!ids.length)throw Error("Введите вид работ или укажите документ: договор, акт, КП, счёт, письмо, ТЗ.");
  const sources=[{name:"Введённый текст",text:$("source").value}];estimate=null;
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
  const parsed=api.mergeSources($("task").value,sources);data=estimate?parsed.data:api.applyWorks(parsed.data,workText);expectedScope="";
  if(estimate){
   const work=estimate.rows.map(r=>r.name+" — "+r.qty.map((q,i)=>estimate.objects[i]+": "+q+" "+r.unit).join("; ")+"; "+r.rate.toLocaleString("ru-RU")+" руб./"+r.unit+"; "+r.total.toLocaleString("ru-RU")+" руб.").join("\n");
   expectedScope=work;data.subject=(data.subject?data.subject+"\n":"")+work;
   $("estimateInfo").textContent="Из сметы (основной перечень работ) перенесены "+estimate.rows.length+" позиций; итог "+estimate.total.toLocaleString("ru-RU")+" руб. Укажите или проверьте сумму с учётом НДС.";
   if(!data.amount&&!(ids.length===1&&ids[0]==="act"))data.amount=estimate.total.toLocaleString("ru-RU",{maximumFractionDigits:2})+" руб.";
  }else $("estimateInfo").textContent="";
  const needed=api.fieldsFor(ids);
  // Accept an explicitly named document field for a single-document request.
  if(ids.length===1){const id=ids[0];for(const k of needed){const named=id+"_"+k;if(data[named]&&!data[k])data[k]=data[named];else if(data[named]&&data[k]&&data[named]!==data[k])parsed.conflicts.push(k);}}
  const missing=api.missing(ids,data,parsed.conflicts);
  const scopes=estimate?estimate.rows.map(r=>({name:r.name})):api.workLines(data.subject).map(name=>({name}));
  const map=new Map();for(const scope of scopes)for(const d of window.estimateNorms.match(scope))map.set(d.id,d);
  matchedNorms=[...map.values()];
  $("docNormsList").replaceChildren();
  for(const d of matchedNorms){const li=e("li");if(d.url){const a=e("a",d.title);a.href=d.url;a.target="_blank";a.rel="noopener noreferrer";li.append(a);}else li.append(e("strong",d.title));li.append(e("p",d.scope+" "+window.estimateNorms.attestationLabel));$("docNormsList").append(li);}
  $("docNorms").hidden=!matchedNorms.length;
  const qa=$("estimateQA");qa.replaceChildren();
  if(estimate){const warnings=estimate.rows.filter(r=>r.qa!=="Расчёт по выборке");qa.append(e("p","Основание цены: расчёт по введённым сопоставимым предложениям; не подтверждённое КП поставщика."));for(const row of warnings)qa.append(e("p",row.name+" — "+row.qa+"; источников: "+row.sourceCount));$("qaConfirm").hidden=!warnings.length;$("qaConfirmed").checked=false;}
  else {$("qaConfirm").hidden=true;$("qaConfirmed").checked=false;}
  $("chosen").textContent="Комплект: "+api.types.filter(t=>ids.includes(t[0])).map(t=>t[1]).join(", ");
  $("fields").replaceChildren();$("knownFields").replaceChildren();$("found").hidden=true;
  for(const k of needed){const req=missing.includes(k);editor(req?$("fields"):$("knownFields"),k,data[k],req);if(!req)$("found").hidden=false;}
  if(parsed.conflicts.length){$("reviewStatus").textContent="Противоречивые сведения: "+parsed.conflicts.map(k=>api.labels[k]).join(", ")+". Уточните их перед формированием.";for(const k of parsed.conflicts){data[k]="";const inp=$("doc-"+k);if(inp)inp.value="";}}
  $("unassigned").hidden=!parsed.unassigned.length;$("unassignedText").replaceChildren();
  for(const fragment of parsed.unassigned){
   const section=e("section");section.append(e("strong",fragment.name),e("pre",fragment.text));
   for(const role of ["customer","executor"]){const btn=e("button",role==="customer"?"Это заказчик":"Это исполнитель");btn.type="button";btn.addEventListener("click",()=>{const input=$("doc-"+role);if(!input)return;if(input.value.trim()&&!confirm("Заменить текущие реквизиты?"))return;input.value=fragment.text;data[role]=fragment.text;$("results").hidden=true;section.remove();$("unassigned").hidden=!$("unassignedText").children.length;});section.append(btn);}
   $("unassignedText").append(section);
  }
  $("review").hidden=false;
  $("fileStatus").textContent=files.length?"Обработано файлов: "+files.length+".":"";
  $("review").scrollIntoView({block:"start",behavior:"smooth"});
 }catch(err){if(token===generation)$("prepareStatus").textContent=err.message;}finally{$("prepare").disabled=false;}
}
$("prepare").addEventListener("click",prepare);
$("generate").addEventListener("click",()=>{
 $("reviewStatus").textContent="";$("results").hidden=true;downloads={};
 try{
  const missing=api.missing(ids,data);if(missing.length){$("reviewStatus").textContent="Заполните: "+missing.map(k=>api.labels[k]).join(", ");$("doc-"+missing[0])?.focus();return;}
  if(estimate&&expectedScope&&!String(data.subject||"").includes(expectedScope))throw Error("Перечень и расценки из сметы изменены в тексте. Исправьте их в матрице и сформируйте документы заново.");
  const issues=api.validatePackage(ids,data,estimate);if(issues.length)throw Error(issues.join("\n"));
  if(estimate&&estimate.rows.some(r=>r.qa!=="Расчёт по выборке")&&!$("qaConfirmed").checked)throw Error("Подтвердите ознакомление с предупреждениями сметы.");
  const out=$("downloads"),preview=$("preview");out.replaceChildren();preview.replaceChildren();$("draftPreview").replaceChildren();
  const policy=api.publicExportPolicy(ids);
  if(!policy.allowed){
   for(const id of ids){const section=e("section");for(const p of api.paragraphs(id,api.documentData(ids,id,data)))section.append(e(p.heading?"h3":"p",p.text));$("draftPreview").append(section);}
   $("reviewStatus").textContent=policy.reason;return;
  }
  for(const id of ids){const type=api.types.find(t=>t[0]===id);const name=type[1]+".docx";const documentData=api.documentData(ids,id,data);downloads[name]=api.docx(id,documentData);
   const section=e("section");section.append(e("h3",type[1]));for(const p of api.paragraphs(id,documentData))section.append(e(p.heading?"h4":"p",p.text));preview.append(section);
  }
  if(estimate)downloads["Смета.xlsx"]=window.buildCustomerEstimate(estimate.objects,estimate.rows,estimate.extra);
  for(const [name,bytes] of Object.entries(downloads)){const btn=e("button","Скачать "+name);btn.type="button";btn.addEventListener("click",()=>download(name,bytes));out.append(btn);}
  $("results").hidden=false;$("results").scrollIntoView({block:"start",behavior:"smooth"});
 }catch(err){$("reviewStatus").textContent=err.message;}
});
$("downloadAll").addEventListener("click",()=>{if(!$("results").hidden&&api.publicExportPolicy(ids).allowed&&Object.keys(downloads).length)download("Комплект документов.zip",api.zip(downloads));});
$("downloadQA").addEventListener("click",()=>{if($("results").hidden)return;const audit={type:"internal-review",documents:ids,priceBasis:estimate?"Расчёт по введённым предложениям":"Введённая пользователем сумма, источник не проверен",estimate:estimate?{rows:estimate.rows,extra:estimate.extra,total:estimate.total}:null,norms:matchedNorms.map(({title,url,scope,status,reviewed,attestation})=>({title,url,scope,status,reviewed,attestation})),checks:{requiredFields:"filled",amount:"validated",technicalAttestation:"BLOCKED",normApplicability:"requires independent project-specific review",legalReview:"not performed",actualSignatures:"not verified"}};download("Проверка_документов.json",JSON.stringify(audit,null,2));});
let light=false;try{light=localStorage.getItem("theme")==="light";}catch{}
function theme(){document.documentElement.classList.toggle("estimate-light",light);document.documentElement.classList.toggle("estimate-dark",!light);document.documentElement.classList.toggle("theme-light",light);document.documentElement.classList.toggle("theme-dark",!light);$("theme").textContent=light?"☀":"☾";$("theme").setAttribute("aria-pressed",String(light));}
$("theme").addEventListener("click",()=>{light=!light;theme();try{localStorage.setItem("theme",light?"light":"dark");}catch{}});theme();
})();