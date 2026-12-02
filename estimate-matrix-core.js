(function(root){
"use strict";
function number(v){if(String(v).trim()==="")return NaN;return Number(v);}
function evidence(e){return !!(e&&["commercial","calculation"].includes(e.kind)&&typeof e.reference==="string"&&e.reference.trim()&&typeof e.detail==="string"&&e.detail.trim()&&typeof e.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&e.checked===true&&e.excluded===true);}
function calculate(q,base,quotes,k,reason,proof){
 const host=url=>{try{const u=new URL(url);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.hostname.replace(/^www\./,""):"";}catch{return "";}};
 const valid=quotes.filter(x=>Number.isFinite(number(x.price))&&number(x.price)>0&&host(x.url)&&x.detail.trim()&&x.date&&x.confirmed);
 const unique=[...new Map(valid.map(x=>[host(x.url),number(x.price)])).values()].sort((a,b)=>a-b);
 const n=unique.length, median=n?(unique[(n-1)>>1]+unique[n>>1])/2:null;
 const ok=Number.isFinite(q)&&q>=0&&Number.isFinite(base)&&base>=0&&Number.isFinite(k)&&k>0;
 const round=x=>Math.round(x*100)/100;
 const rate=ok&&median!==null&&(k===1||(reason.trim()&&evidence(proof)))?round(median*k):null;
 return {n,min:n?unique[0]:null,max:n?unique[n-1]:null,median,rate,baseTotal:ok?round(q*base):null,total:rate===null?null:round(q*rate),delta:rate!==null&&base>0?round((rate/base-1)*100):null,status:!ok?"Ошибка ввода":rate===null?"Нет обоснования":n<3?"Малая выборка":(base===0||Math.abs(rate/base-1)>.5)?"Проверить отклонение":"Расчёт по выборке"};
}
calculate.evidence=evidence;
if(typeof module!=="undefined")module.exports=calculate;else root.estimateCalculate=calculate;
})(typeof globalThis!=="undefined"?globalThis:this);