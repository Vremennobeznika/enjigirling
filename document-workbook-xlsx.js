(function(root){
"use strict";
const node=typeof module!=="undefined",basic=node?require("./document-table-xlsx"):root.documentTableXlsx;
const zip=(node?require("./document-builder-core"):root.documentBuilder).zip;
const pre='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships",pkg="http://schemas.openxmlformats.org/package/2006/relationships";
const formats=["general","text","integer","decimal","percent","currency","date"],fmtId=[0,49,1,2,10,164,165];
const invalid=/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/u;
const max={rows:1000,cols:40,sheets:12,chars:250000};
const address=(r,c)=>basic.column(c)+(r+1);
const functionNames={SUM:[1,64],AVERAGE:[1,64],MIN:[1,64],MAX:[1,64],COUNT:[1,64],COUNTA:[1,64],ROUND:[2,2],IF:[3,3],ABS:[1,1],SQRT:[1,1],AND:[1,64],OR:[1,64],NOT:[1,1]};
const aliases={"СУММ":"SUM","СРЗНАЧ":"AVERAGE","МИН":"MIN","МАКС":"MAX","СЧЁТ":"COUNT","СЧЕТ":"COUNT","СЧЁТЗ":"COUNTA","СЧЕТЗ":"COUNTA","ОКРУГЛ":"ROUND","ЕСЛИ":"IF","КОРЕНЬ":"SQRT","И":"AND","ИЛИ":"OR","НЕ":"NOT"};
function formula(src,names){
 if(src.length>725)throw Error("Формула слишком длинная.");
 let tail=src.slice(1),ts=[];
 while(tail.length){
  const m=tail.match(/^\s*(?:(\d+(?:\.\d+)?|\.\d+)|('(?:[^']|'')+'!)|([\p{L}_$][\p{L}\p{N}_.$]*!?|\$[A-Z]{1,3}\$?[1-9]\d*)|(<=|>=|<>|[=<>+*/^(),;:%-]))/iu);
  if(!m){if(!tail.trim())break;throw Error("Недопустимый символ в формуле.");}
  ts.push(m.slice(1).find(x=>x!==undefined));tail=tail.slice(m[0].length);
  if(ts.length>140)throw Error("Формула слишком длинная.");
 }
 const out=[];let i=0;
 function add(){return out.push(ts[i++]);}
 function isRef(v){
  const m=(v||"").match(/^\$?([A-Z]{1,2})\$?([1-9]\d*)$/i);
  if(!m)return false;
  const col=[...m[1].toUpperCase()].reduce((v,c)=>v*26+c.charCodeAt(0)-64,0);
  return col<=max.cols&&+m[2]<=max.rows;
 }
 function ref(){
  if(ts[i]?.endsWith("!")){
   const raw=ts[i++].slice(0,-1),n=raw.startsWith("'")?raw.slice(1,-1).replace(/''/g,"'"):raw;
   const hit=names.find(s=>s.toLowerCase()===n.toLowerCase());
   if(!hit)throw Error("Лист «"+n+"» не найден.");
   out.push("'"+hit.replace(/'/g,"''")+"'!");
  }
  if(!isRef(ts[i]))throw Error("Ожидается номер ячейки, например A1.");
  out.push(ts[i++].toUpperCase());
 }
 function primary(){
  const v=ts[i],label=v?.toUpperCase(),fname=Object.hasOwn(aliases,label)?aliases[label]:label;
  if(v==="("){add();expr();if(ts[i]!==")")throw Error("Не хватает закрывающей скобки.");add();}
  else if(Object.hasOwn(functionNames,fname)&&ts[i+1]==="("){
   out.push(fname);i++;add();expr();let n=1;
   while([",",";"].includes(ts[i])){out.push(",");i++;expr();n++;}
   if(ts[i]!==")")throw Error("Не хватает закрывающей скобки или разделителя.");
   const [min,max]=functionNames[fname];if(n<min||n>max)throw Error("Проверьте число аргументов функции "+fname+".");
   add();
  }else if(v?.endsWith("!")||isRef(v)){ref();if(ts[i]===":"){add();ref();}}
  else if(/^(?:\d+(?:\.\d+)?|\.\d+|TRUE|FALSE)$/i.test(v||""))out.push(ts[i++].toUpperCase());
  else throw Error("Поддерживаются ссылки на ячейки, арифметика, СУММ, ЕСЛИ, ОКРУГЛ и другие функции из подсказки.");
  if(ts[i]==="%")add();
 }
 function unary(){if(ts[i]==="+"||ts[i]==="-"){add();unary();}else primary();}
 function expr(){unary();while(["+","-","*","/","^","=","<>","<",">","<=",">="].includes(ts[i])){add();unary();}}
 expr();
 if(i!==ts.length)throw Error("Лишний символ или пропущен знак операции.");
 return out.join("");
}
const emptyCell=()=>({value:"",format:"general",bold:false,shade:false,center:false,literal:false});
function makeSheet(name,rows=8,cols=6){return {name,rows,cols,cells:{},merges:[],freeze:false,grid:true};}
const style=(s={})=>Math.max(0,formats.indexOf(s.format))*8+(s.bold?1:0)+(s.shade?2:0)+(s.center?4:0);
function bounds(s){
 if(!Array.isArray(s.merges)||s.merges.length>100)throw Error("На листе до 100 объединённых диапазонов.");
 for(const m of s.merges)
  if(m.length!==4||!m.every(Number.isInteger)||m[0]<0||m[1]<0||m[0]>m[2]||m[1]>m[3]||m[2]>=s.rows||m[3]>=s.cols||(m[0]===m[2]&&m[1]===m[3]))throw Error("Некорректный диапазон объединения.");
}
function dateSerial(value){
 const iso=value.match(/^(\d{4})-(\d{2})-(\d{2})$/),ru=value.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
 const parts=iso?iso.slice(1):ru?[ru[3],ru[2],ru[1]]:null;
 if(!parts)return null;
 const [y,m,d]=parts.map(Number),ms=Date.UTC(y,m-1,d),dt=new Date(ms);
 if(y<1900||dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)return null;
 return String((ms-Date.UTC(1899,11,31))/86400000+(ms>=Date.UTC(1900,2,1)?1:0));
}
function build(sheets){
 if(!sheets.length||sheets.length>max.sheets)throw Error("В книге от 1 до "+max.sheets+" листов.");
 const names=sheets.map(s=>basic.sheetName(s.name));
 if(new Set(names.map(s=>s.toLowerCase())).size!==names.length)throw Error("Имена листов должны различаться.");
 let chars=0;
 const worksheets=sheets.map((s,si)=>{
  if(!Number.isInteger(s.rows)||!Number.isInteger(s.cols)||s.rows<1||s.cols<1||s.rows>max.rows||s.cols>max.cols)throw Error("Слишком большой лист: "+names[si]+".");
  bounds(s);const last=address(s.rows-1,s.cols-1),lines=[];
  for(let r=0;r<s.rows;r++){
   const cells=[];
   for(let c=0;c<s.cols;c++){
    const v=s.cells[r+":"+c];if(!v)continue;
    const a=address(r,c),raw=String(v.value??""),st=style(v);
    if(raw.length>32767||invalid.test(raw))throw Error(names[si]+"!"+a+": недопустимое или слишком длинное значение.");
    chars+=raw.length;if(chars>max.chars)throw Error("Книга превышает "+max.chars+" символов.");
    if(!raw){if(st)cells.push('<c r="'+a+'" s="'+st+'"/>');continue;}
    const tag='<c r="'+a+'" s="'+st+'"';
    if(raw.startsWith("=")&&!v.literal&&v.format!=="text"){
     let f;try{f=formula(raw,names);}catch(err){throw Error(names[si]+"!"+a+": "+err.message);}
     cells.push(tag+'><f>'+basic.xtext(f)+'</f></c>');
    }else{
     const quoted=raw.startsWith("'")&&!v.literal;
     let value=raw;
     if(quoted)value=raw.slice(1);
     let n=quoted||v.format==="text"?null:basic.number(value);
     if(!quoted&&v.format==="date"){n=dateSerial(value);if(n===null)throw Error(names[si]+"!"+a+": укажите существующую дату в формате ДД.ММ.ГГГГ.");}
     if(!quoted&&v.format==="percent"&&value.endsWith("%")){
      const percent=basic.number(value.slice(0,-1));if(percent!==null)n=String(Number(percent)/100);
     }
     cells.push(n===null?tag+' t="inlineStr"><is><t xml:space="preserve">'+basic.xtext(value)+'</t></is></c>':tag+'><v>'+n+'</v></c>');
    }
   }
   if(cells.length)lines.push('<row r="'+(r+1)+'">'+cells.join("")+'</row>');
  }
  const merge=s.merges.length?'<mergeCells count="'+s.merges.length+'">'+s.merges.map(m=>'<mergeCell ref="'+address(m[0],m[1])+':'+address(m[2],m[3])+'"/>').join("")+'</mergeCells>':"";
  return pre+'<worksheet xmlns="'+ns+'"><dimension ref="A1:'+last+'"/><sheetViews><sheetView workbookViewId="0" showGridLines="'+(s.grid?'1':'0')+'">'+(s.freeze?'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/>':'')+'</sheetView></sheetViews><sheetData>'+lines.join("")+'</sheetData>'+merge+'</worksheet>';
 });
 const content='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const files={
  "[Content_Types].xml":pre+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+content+'sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="'+content+'styles+xml"/>'+names.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="'+content+'worksheet+xml"/>').join("")+'</Types>',
  "_rels/.rels":pre+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  "xl/workbook.xml":pre+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><bookViews><workbookView/></bookViews><sheets>'+names.map((n,i)=>'<sheet name="'+basic.xtext(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join("")+'</sheets><calcPr calcMode="auto" fullCalcOnLoad="1"/></workbook>',
  "xl/_rels/workbook.xml.rels":pre+'<Relationships xmlns="'+pkg+'">'+names.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join("")+'<Relationship Id="rId'+(names.length+1)+'" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>'
 };
 const xfs=fmtId.flatMap(fmt=>Array.from({length:8},(_,i)=>'<xf numFmtId="'+fmt+'" fontId="'+(i&1)+'" fillId="'+(i&2)+'" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyAlignment="1"><alignment wrapText="1" vertical="top"'+(i&4?' horizontal="center"':'')+'/></xf>'));
 files["xl/styles.xml"]=pre+'<styleSheet xmlns="'+ns+'"><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.00 &quot;₽&quot;"/><numFmt numFmtId="165" formatCode="dd.mm.yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDE5EE"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="'+xfs.length+'">'+xfs.join("")+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
 worksheets.forEach((v,i)=>{files["xl/worksheets/sheet"+(i+1)+".xml"]=v;});
 return zip(files);
}
const api={address,max,emptyCell,makeSheet,formula,dateSerial,build,formats};
if(node)module.exports=api;else root.documentWorkbook=api;
})(typeof globalThis!=="undefined"?globalThis:this);
