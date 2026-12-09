(function(root){
"use strict";

// Decimal inputs remain decimal through quantity, median and coefficient arithmetic.
// Monetary boundaries round half up once; after that, sums only use integer kopecks.
const powers=[1n], maxCents=99999999999999n;
function pow(n){while(powers.length<=n)powers.push(powers[powers.length-1]*10n);return powers[n];}
function decimal(value){
 const m=/^\+?(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:e([+-]?\d+))?$/i.exec(String(value).trim());
 if(!m)return null;
 const frac=m[2]??m[3]??"";
 const exponent=Number(m[4]??0), digits=((m[1]??"0")+frac).replace(/^0+(?=\d)/,"");
 if(digits.length>30||!Number.isInteger(exponent)||Math.abs(exponent)>24||frac.length>24)return null;
 const s=frac.length-exponent, n=BigInt(digits);
 return s<0?{n:n*pow(-s),s:0}:{n,s};
}
function add(a,b){const s=Math.max(a.s,b.s);return {n:a.n*pow(s-a.s)+b.n*pow(s-b.s),s};}
function multiply(a,b){return {n:a.n*b.n,s:a.s+b.s};}
function center(a,b){const v=add(a,b);return {n:v.n*5n,s:v.s+1};}
function asNumber(d){return Number(d.n.toString()+"e-"+d.s);}
function roundedCents(d){const factor=pow(d.s), scaled=d.n*100n;return (scaled*2n+factor)/(2n*factor);}
function inRange(c){return c>=0n&&c<=maxCents;}
function rub(c){return inRange(c)?Number(c)/100:null;}
function quantity(value){
 const list=Array.isArray(value)?value:[value];
 if(!list.length)return null;
 let sum={n:0n,s:0};
 for(const item of list){const d=decimal(item);if(!d)return null;sum=add(sum,d);}
 return sum;
}
function line(values,rate){const q=quantity(values), r=decimal(rate);return q&&r?{quantity:asNumber(q),total:rub(roundedCents(multiply(q,r)))}:null;}
function sumCents(values){let c=0n;for(const value of values){const d=decimal(value);if(!d)return null;c+=roundedCents(d);}return inRange(c)?c:null;}
function totals(values,extra){
 const subtotal=sumCents(values),percent=decimal(extra);
 if(subtotal===null||!percent||asNumber(percent)>1000)return null;
 const charge=roundedCents({n:subtotal*percent.n,s:percent.s+4});
 const total=rub(subtotal+charge);
 return total===null?null:{subtotal:rub(subtotal),charge:rub(charge),total};
}
function validDate(v){if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v&&v<=new Date().toISOString().slice(0,10);}
function evidence(e){return !!(e&&["commercial","calculation"].includes(e.kind)&&typeof e.reference==="string"&&e.reference.trim()&&typeof e.detail==="string"&&e.detail.trim()&&validDate(e.date)&&e.checked===true&&e.excluded===true);}
const conditionTypes=["winter","height","bridge","restricted","night","other"];
function adjustments(items){
 if(!Array.isArray(items)||items.length>conditionTypes.length)return null;
 let sum={n:0n,s:0};const seen=new Set(),refs=new Set();
 for(const a of items){
  if(!a||!conditionTypes.includes(a.type)||seen.has(a.type))return null;
  seen.add(a.type);
  const p=decimal(a.percent);
  if(!p||asNumber(p)>1000)return null;
  if(p.n===0n)continue;
  if(typeof a.reason!=="string"||!a.reason.trim()||!evidence(a.proof))return null;
  const key=(a.proof.reference.trim()+" "+a.proof.detail.trim()).toLowerCase().replace(/\s+/g," ");
  if(refs.has(key))return null;refs.add(key);
  sum=add(sum,p);
 }
 return {n:sum.n+100n*pow(sum.s),s:sum.s+2};
}
function calculate(q,base,quotes,k,reason,proof,conditions){
 const host=url=>{try{const u=new URL(url);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.hostname.replace(/^www\./,""):"";}catch{return "";}};
 const bySource=new Map();
 for(const x of quotes){
  const price=decimal(x.price), site=host(x.url);
  if(price?.n>0n&&site&&x.detail.trim()&&validDate(x.date)&&x.confirmed===true&&!["calculated","estimate","from","unknown"].includes(x.priceType))bySource.set(site,price);
 }
 const unique=[...bySource.values()].sort((a,b)=>{const s=Math.max(a.s,b.s), x=a.n*pow(s-a.s),y=b.n*pow(s-b.s);return x<y?-1:x>y?1:0;});
 const n=unique.length, middle=n?center(unique[(n-1)>>1],unique[n>>1]):null;
 const legacy=decimal(k), hasConditions=Array.isArray(conditions)&&conditions.length>0, separate=hasConditions?adjustments(conditions):null;
 const coefficient=hasConditions?(legacy&&legacy.n===pow(legacy.s)?separate:null):legacy, qty=quantity(q), basePrice=decimal(base);
 const ok=!!(qty&&basePrice&&coefficient?.n>0n);
 const baseTotal=ok?rub(roundedCents(multiply(qty,basePrice))):null;
 const rate=ok&&middle&&(hasConditions||coefficient.n===pow(coefficient.s)||(reason.trim()&&evidence(proof)))?rub(roundedCents(multiply(middle,coefficient))):null;
 const total=rate===null?null:line(q,rate)?.total??null;
 const baseValue=basePrice?asNumber(basePrice):NaN;
 const delta=rate!==null&&baseValue>0?Math.round((rate/baseValue-1)*10000)/100:null;
 return {coefficient:coefficient?asNumber(coefficient):null,n,min:n?asNumber(unique[0]):null,max:n?asNumber(unique[n-1]):null,median:middle?asNumber(middle):null,rate,baseTotal,total,delta,status:!ok||baseTotal===null||rate!==null&&total===null?"Ошибка ввода":rate===null?"Нет обоснования":n<3?"Малая выборка":(baseValue===0||Math.abs(rate/baseValue-1)>.5)?"Проверить отклонение":"Расчёт по выборке"};
}
function calculateRow(r,project){
 if(project?.pricingMode!=="entered")return calculate(r.qty,r.base,r.quotes,r.k,r.reason,r.proof,r.conditions);
 const price=decimal(r.base),qty=quantity(r.qty);
 const manual=price&&rub(roundedCents(price)),baseTotal=manual!==null&&price&&qty?line(r.qty,manual)?.total??null:null;
 const clean=Number(r.k??1)===1&&!(r.conditions||[]).length&&Number(project.extra??0)===0;
 const allowed=clean&&typeof project.enteredBasis==="string"&&project.enteredBasis.trim().length>0;
 const rate=allowed&&baseTotal!==null?manual:null;
 return {coefficient:1,n:0,min:null,max:null,median:null,rate,total:rate===null?null:baseTotal,baseTotal,delta:null,
  status:!clean?"Уберите надбавки для введённой цены":baseTotal===null?"Введите объём и цену":!allowed?"Укажите источник цены":"По введённой цене"};
}
calculate.row=calculateRow;
calculate.evidence=evidence;
calculate.conditionTypes=conditionTypes.slice();
calculate.line=line;
calculate.totals=totals;
if(typeof module!=="undefined")module.exports=calculate;else root.estimateCalculate=calculate;
})(typeof globalThis!=="undefined"?globalThis:this);
