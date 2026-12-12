(function(root){
"use strict";
const ids=new Set(["permit","ppr","techCard"]);
const metrics=[
 {value:"gust",limit:"maxGust",boundary:"gustBoundary",name:"Порывы ветра",unit:"м/с",min:0,max:150,upper:true},
 {value:"temp",limit:"minTemp",boundary:"tempBoundary",name:"Температура",unit:"°C",min:-100,max:100,upper:false},
 {value:"visibility",limit:"minVisibility",boundary:"visibilityBoundary",name:"Видимость",unit:"м",min:0,max:100000,upper:false}
];
const has=v=>typeof v==="string"&&v.trim().length>0;
const val=v=>has(v)?v.trim():"";
function number(v,min,max){
 if(!has(v)||!/^[-−]?\d+(?:[.,]\d{1,2})?$/u.test(v.trim()))return null;
 const n=Number(v.trim().replace("−","-").replace(",","."));
 return Number.isFinite(n)&&n>=min&&n<=max?n:null;
}
function offset(v){
 const m=String(v??"").trim().match(/^([+-])(\d{2}):(\d{2})$/);
 if(!m||Number(m[2])>14||Number(m[3])>59||(Number(m[2])===14&&Number(m[3])!==0))return null;
 return (m[1]==="-"?-1:1)*(Number(m[2])*60+Number(m[3]))*60000;
}
function local(v,offsetMs){
 if(offsetMs===null||typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/u.test(v))return null;
 const utc=Date.parse(v+"Z");
 if(!Number.isFinite(utc)||new Date(utc).toISOString().slice(0,16)!==v)return null;
 return utc-offsetMs;
}
const requires=selected=>selected.some(id=>ids.has(id));
function review(input={},now=Date.now()){
 if(!input||typeof input!=="object")input={};
 const problems=[], rows=[];
 if(input.mode==="unaffected"){
  if(!has(input.basis))problems.push("укажите, почему погода не влияет на эту операцию");
  return {state:problems.length?"incomplete":"unaffected",problems,rows};
 }
 if(input.mode!=="dependent")return {state:"incomplete",problems:["укажите, зависит ли работа от погодных условий"],rows};
 if(!["forecast","observed"].includes(input.kind))problems.push("выберите прогноз или фактический замер");
 if(!has(input.source))problems.push("укажите источник прогноза или замера");
 if(!has(input.basis))problems.push("укажите пункт технологической документации или основание порогов");
 if(!["present","not-observed"].includes(input.phenomena))problems.push("уточните наличие осадков, обледенения, грозы и предупреждений");
 if(!has(input.events))problems.push("запишите, что именно сверено по осадкам, обледенению, грозе и предупреждениям");
 const off=offset(input.offset),start=local(input.start,off),end=local(input.end,off),checked=local(input.checked,off);
 if(off===null)problems.push("укажите часовой пояс смещением UTC, например +03:00");
 if(start===null||end===null||start>=end)problems.push("укажите корректное окно работ от более раннего до более позднего времени");
 if(checked===null||checked>now||end!==null&&checked>end)problems.push("укажите фактическое время сверки, не позже окончания окна работ");
 if(input.kind==="forecast"&&end!==null&&end<=now)problems.push("окно прогноза уже прошло");
 if(input.kind==="forecast"&&checked!==null&&start!==null&&checked>start)
  problems.push("прогноз сверён после начала окна; задайте оставшийся период или используйте замер");
 let compared=0, failed=false;
 for(const m of metrics){
  const value=number(input[m.value],m.min,m.max),limit=number(input[m.limit],m.min,m.max);
  if(value===null)problems.push("проверьте значение «"+m.name+"», "+m.unit);
  if(has(input[m.limit])&&limit===null)problems.push("проверьте предел «"+m.name+"», "+m.unit);
  let status="предел не задан; нужна ручная сверка";
  if(value===null)status="данных нет или некорректны";
  else if(has(input[m.limit])&&limit===null)status="предел некорректен";
  if(value!==null&&limit!==null){
   compared++;
   const boundary=input[m.boundary];
   if(value===limit&&!["strict","inclusive"].includes(boundary)){
    status="ровно на пороге — проверьте формулировку документа";
    problems.push("для показателя «"+m.name+"» уточните, допустимо ли значение ровно на пороге");
   }else{
    const exceeds=(m.upper?value>limit:value<limit)||(value===limit&&boundary==="strict");
    status=exceeds?"вне введённого предела":"в пределах введённого порога";
    failed||=exceeds;
   }
  }
  rows.push({name:m.name,unit:m.unit,value,limit,status,boundary:input[m.boundary],upper:m.upper});
 }
 if(!compared)problems.push("задайте хотя бы один числовой предел из документа; остальные показатели останутся на ручной сверке");
 return {state:failed?"exceeded":problems.length?"incomplete":"recorded",problems,rows};
}
function requireRecord(selected,input){
 if(!requires(selected))return null;
 const result=review(input);
 if(result.state==="exceeded")throw Error("Погода вне введённых пределов. Уточните окно работ или условия с ответственным специалистом.");
 if(result.state==="incomplete")throw Error("Погодные условия: "+result.problems.join("; ")+".");
 return result;
}
function describe(input,result){
 if(result.state==="unaffected")return "Погодные условия не применяются по указанному основанию: "+val(input.basis);
 const format=n=>n===null?"—":String(n).replace(".",",");
 const time=t=>t.replace("T"," ");
 return [
  "Тип данных: "+(input.kind==="forecast"?"прогноз":"замер на месте"),
  "Период (UTC"+val(input.offset)+"): "+time(input.start)+" — "+time(input.end),
  "Источник: "+val(input.source)+"; сверка "+time(input.checked)+" (UTC"+val(input.offset)+")",
  "Основание порогов: "+val(input.basis),
  ...result.rows.map(r=>r.name+": "+format(r.value)+" "+r.unit+(r.limit===null?"":"; предел: "+(r.boundary==="strict"?(r.upper?"менее ":"более "):r.boundary==="inclusive"?(r.upper?"не более ":"не менее "):"")+format(r.limit)+" "+r.unit)),
  "Осадки, обледенение, гроза и местные особенности: "+val(input.events)
 ].join("\n");
}
const api={requires,review,requireRecord,describe};
if(typeof module!=="undefined")module.exports=api;else root.documentBuilderWeather=api;
})(typeof globalThis!=="undefined"?globalThis:this);
