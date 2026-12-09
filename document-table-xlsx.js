(function(root){
"use strict";
const zip=(typeof module!=="undefined"?require("./document-builder-core.js"):root.documentBuilder).zip;
const pre='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const pkg="http://schemas.openxmlformats.org/package/2006/relationships";
const types="http://schemas.openxmlformats.org/package/2006/content-types";
const xml=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const xtext=s=>xml(String(s).replace(/_x[\da-f]{4}_/gi,m=>"_x005F_"+m.slice(1)));
const invalid=/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/u;
function parse(raw,{headers=true,clipboard=false}={}){
 const s=String(raw).replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n");
 if(s.length>250000)throw Error("Таблица больше 250 000 символов. Разделите её на части.");
 if(invalid.test(s))throw Error("Во вставленном тексте есть недопустимый управляющий символ.");
 // A tab outside quotes on the first row indicates a clipboard grid, not a semicolon in a value.
 let quoted=false,tab=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];if(c==='"'&&(quoted||i===0||"\t;".includes(s[i-1])))quoted=!quoted;
  else if(!quoted&&c==="\t")tab=true;
  else if(!quoted&&c==="\n")break;
 }
 const delimiter=tab||clipboard?"\t":";",rows=[];
 let row=[],value="",state="start";
 function nextCell(){
  if(value.length>32767)throw Error("Ячейка длиннее 32 767 символов.");
  row.push(value);if(row.length>40)throw Error("Больше 40 столбцов.");
  value="";state="start";
 }
 function nextRow(){
  nextCell();
  if(!headers||rows.length||row.some(c=>c.trim()))rows.push(row);
  if(rows.length>1001)throw Error("Больше 1 000 строк данных.");
  row=[];
 }
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(state==="quoted"){
   if(c==='"'){if(s[i+1]==='"'){value+='"';i++;}else state="closed";}
   else value+=c;
  }else if(c===delimiter)nextCell();
  else if(c==="\n")nextRow();
  else if(state==="closed")throw Error("После закрывающей кавычки нужен разделитель или новая строка.");
  else if(c==='"'&&state==="start")state="quoted";
  else{value+=c;state="plain";}
 }
 if(state==="quoted")throw Error("Проверьте кавычки: одна ячейка не закрыта.");
 if(row.length||value||state==="closed")nextRow();
 while(rows.length&&!rows.at(-1).some(c=>c.trim()))rows.pop();
 if(!headers)return rows;
 if(rows.length<2||!rows.slice(1).some(r=>r.some(c=>c.trim())))throw Error("Добавьте строку заголовков и хотя бы одну строку данных.");
 if(rows.length>1001)throw Error("Больше 1 000 строк данных.");
 const width=Math.max(...rows.map(r=>r.length));
 if(!rows[0].some(c=>c.trim())||rows[0].length!==width||rows[0].some(c=>!c.trim()))
  throw Error("У каждого столбца должен быть заголовок в первой строке.");
 return rows.map(r=>Array.from({length:width},(_,i)=>r[i]??""));
}
function column(i){let s="";for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;}
function number(v){
 // Preserve leading zeroes, explicit plus signs and strings beyond Excel's 15-digit budget.
 if(!/^-?(?:0|[1-9]\d*)(?:[.,]\d+)?$/.test(v)||v.replace(/[^\d]/g,"").length>15)return null;
 return v.replace(",",".");
}
function sheetName(raw){
 const s=String(raw??"").trim()||"Таблица";
 if(s.length>31||/[\\/?:*\[\]]|^'|'$|^history$/i.test(s)||invalid.test(s))throw Error("Имя листа: до 31 символа, без \\ / ? : * [ ] и без апострофа по краям.");
 return s;
}
function build({rows,name,textOnly=false}){
 const safeName=sheetName(name);
 const w=rows[0].length,last=column(w-1)+rows.length;
 const widths=rows[0].map((_,i)=>Math.min(46,Math.max(12,...rows.map(row=>Math.min(46,Math.max(...row[i].split("\n").slice(0,20).map(line=>Array.from(line.slice(0,80)).length))+3)))));
 const cells=rows.map((r,i)=>{
  const data=r.map((v,j)=>{
   const a=column(j)+(i+1),numeric=i&&!textOnly?number(v):null;
   if(v==="")return "";
   if(numeric!==null)return '<c r="'+a+'"><v>'+numeric+'</v></c>';
   return '<c r="'+a+'"'+(i?' s="2"':' s="1"')+' t="inlineStr"><is><t xml:space="preserve">'+xtext(v)+'</t></is></c>';
  }).join("");
  return '<row r="'+(i+1)+'">'+data+'</row>';
 }).join("");
 return zip({
  "[Content_Types].xml":pre+'<Types xmlns="'+types+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
  "_rels/.rels":pre+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  "xl/workbook.xml":pre+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><bookViews><workbookView/></bookViews><sheets><sheet name="'+xtext(safeName)+'" sheetId="1" r:id="rId1"/></sheets></workbook>',
  "xl/_rels/workbook.xml.rels":pre+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>',
  "xl/worksheets/sheet1.xml":pre+'<worksheet xmlns="'+ns+'"><dimension ref="A1:'+last+'"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><cols>'+widths.map((v,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+v+'" customWidth="1"/>').join("")+'</cols><sheetData>'+cells+'</sheetData><autoFilter ref="A1:'+last+'"/></worksheet>',
  "xl/styles.xml":pre+'<styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF242424"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
 });
}
const api={parse,number,sheetName,column,xtext,build};
if(typeof module!=="undefined")module.exports=api;else root.documentTableXlsx=api;
})(typeof globalThis!=="undefined"?globalThis:this);
