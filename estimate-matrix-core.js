(function(root){
"use strict";
function number(v){if(String(v).trim()==="")return NaN;return Number(v);}
function calculate(q,base,quotes,k,reason){
 const valid=quotes.filter(x=>Number.isFinite(number(x.price))&&number(x.price)>0&&/^https?:\/\/[^\s]+$/i.test(x.url)&&x.detail.trim()&&x.date&&x.confirmed);
 const unique=[...new Map(valid.map(x=>[new URL(x.url).hostname.replace(/^www\./,""),number(x.price)])).values()].sort((a,b)=>a-b);
 const n=unique.length, median=n?(unique[(n-1)>>1]+unique[n>>1])/2:null;
 const ok=Number.isFinite(q)&&q>=0&&Number.isFinite(base)&&base>=0&&Number.isFinite(k)&&k>0;
 const round=x=>Math.round(x*100)/100;
 const rate=ok&&median!==null&&(k===1||reason.trim())?round(median*k):null;
 return {n,min:n?unique[0]:null,max:n?unique[n-1]:null,median,rate,baseTotal:ok?round(q*base):null,total:rate===null?null:round(q*rate),delta:rate!==null&&base>0?round((rate/base-1)*100):null,status:!ok?"Ошибка ввода":rate===null?"Нет обоснования":n<3?"Малая выборка":Math.abs(rate/base-1)>.5?"Проверить отклонение":"Расчёт по выборке"};
}
if(typeof module!=="undefined")module.exports=calculate;else root.estimateCalculate=calculate;
})(typeof globalThis!=="undefined"?globalThis:this);