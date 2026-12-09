// Recompute the published exercises from their given quantities, not their data-answer attributes.
// Source conditions pinned by the separate site inventory gate.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const academy=fs.readFileSync('academy.html','utf8'), intro=fs.readFileSync('engineering-lessons.js','utf8');
const models={
 E01:[2.5*1000,4700/1000],E03:[120+330,1/(1/200+1/200)],
 E04:[Math.abs(50.2-50),Math.abs(99-100)/100*100],E05:[1.25*1000,750/1000],
 E06:[1000*.001,2000*500/1e6],E07:[1/.02,1/(4*5/1000)],
 E08:[(10+12+14)/3,Math.max(10,12,14)-Math.min(10,12,14)],E09:[20-.1,20+.2],E10:[24/120,24*.2],
 A01:[80-74,40-52],A02:[Number(Boolean(1&&0)),Number(Boolean(0||1))],
 A04:[(20-4)/16*100,(4-4)/16*100],A05:[1000/10,2000/20],
 A06:[Math.max(0,5-3),Math.max(0,2-4)],A07:[1,2],A08:[5-2,8-3],
 A09:[16-1,5*2],A10:[17/20*100,12-3],A11:[7+3,15-4],A12:[(12-4)/16*100,60-50],
 C01:[30*2,20*2],C02:[3+2,12-3],C04:[20.1-20,19.9-20],
 C05:[100-35,(80+.2)-(30-.1)],C06:[Math.abs(10.3-10),Math.abs(14.8-15)],
 C07:[(1+2+3+2)/4,(.5+1.5)/2],C08:[12-9,2/20*100],C09:[8*2,6/24*100],C10:[40+.3,40-.3],
 M01:[2.7*10,7.8*5],M02:[1000/100,2*1000/50],M03:[15+30+45,3*40],
 M04:[80-(-20),80-60],M05:[.4/2,.1*3],M06:[65/100*100,80-60],M07:[120/60,150/50],
 M08:[20*100,2000*5],M09:[190/200*100,(80-6)/80*100],M10:[8*15,3*40],
 Q01:[Number(11>=10&&11<=12),Number(12.1>=10&&12.1<=12)],Q02:[100-102,50-49.5],
 Q03:[Math.hypot(3,4),Math.hypot(6,8)],Q04:[7/100*100,5/250*100],Q05:[20-17,30-2],
 Q06:[20-6,5/50*100],Q07:[8-3,9/12*100],Q08:[20-12,(20-12)/20*100],
 Q09:[25/500*100,10/200*100],Q10:[6/120*100,120-6]
};
const expected=Object.fromEntries(Object.entries(models).flatMap(([id,values])=>values.map((v,i)=>[id+'-'+(i+1),v])));
const actual=Object.fromEntries([...academy.matchAll(/<form data-id="([^"]+)" data-answer="([^"]+)"/g)].map(m=>[m[1],Number(m[2])]));
const near=(a,b,id)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)),id+': '+a+' != '+b);
assert.deepEqual(Object.keys(actual).sort(),Object.keys(expected).sort());
for(const [id,value] of Object.entries(expected))near(actual[id],value,id);
const introExpected={ohm:8/400*1000,ohm2:30/1000*400,signal:(8-4)/16*200,signal2:4+16*(100-(-50))/(150-(-50)),tolerance:25+.15,tolerance2:25-.15-24.82};
const match=intro.match(/const expected=(\{[^}]+\});/);assert.ok(match);
const introActual=Object.fromEntries([...match[1].matchAll(/(\w+):([-.\d]+)/g)].map(m=>[m[1],Number(m[2])]));
assert.deepEqual(Object.keys(introActual).sort(),Object.keys(introExpected).sort());
for(const [id,value] of Object.entries(introExpected))near(introActual[id],value,id);
console.log('PASS 104 published exercise arithmetic and logic cases; NOT complete source or safety attestation.');
