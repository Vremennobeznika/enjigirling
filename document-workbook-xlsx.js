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
 const bare=src.slice(1).replace(/"(?:[^"]|"")*"|'(?:[^']|'')+'!/gu,"");
 const local=bare.includes(";")||/[А-ЯЁ]+\s*\(/iu.test(bare)||!/[\p{L}_]+\s*\(/u.test(bare);
 const token=local
  ? /^\s*(?:(\d+(?:[.,]\d+)?|[.,]\d+)|("(?:[^"]|"")*")|('(?:[^']|'')+'!)|([\p{L}_$][\p{L}\p{N}_.$]*!?|\$[A-Z]{1,3}\$?[1-9]\d*)|(<=|>=|<>|[=<>+*/^();:%-]))/iu
  : /^\s*(?:(\d+(?:\.\d+)?|\.\d+)|("(?:[^"]|"")*")|('(?:[^']|'')+'!)|([\p{L}_$][\p{L}\p{N}_.$]*!?|\$[A-Z]{1,3}\$?[1-9]\d*)|(<=|>=|<>|[=<>+*/^(),:%-]))/iu;
 let tail=src.slice(1),ts=[];
 while(tail.length){
  const m=tail.match(token);
  if(!m){if(!tail.trim())break;throw Error("В русских формулах разделяйте аргументы точкой с запятой (;).");}
  ts.push(m[1]!==undefined?m[1].replace(",","."):m.slice(2).find(x=>x!==undefined));tail=tail.slice(m[0].length);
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
  else if(v?.startsWith('"'))add();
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
     if(v.percentNumber===value&&v.format==="percent"&&/^-?\d(?:\.\d+)?e-\d{1,2}$/.test(value))n=value;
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
const reopenLimit=24*1024*1024;
const invalidBook=()=>Error("Не удалось открыть книгу. Нужен .xlsx, скачанный из редактора и не пересохранённый в другой программе.");
function entries(bytes){
 const files=new Map(),d=new DataView(bytes),u16=n=>d.getUint16(n,true),u32=n=>d.getUint32(n,true);
 const decoder=new TextDecoder("utf-8",{fatal:true}),end=d.byteLength-22;
 if(end<0||d.byteLength>reopenLimit||u32(end)!==0x06054b50||u32(end+4)!==0||u16(end+20)!==0)throw invalidBook();
 const count=u16(end+10),start=u32(end+16);
 if(count<6||count>5+max.sheets||u16(end+8)!==count||start+u32(end+12)!==end)throw invalidBook();
 let central=start,local=0;
 for(let i=0;i<count;i++){
  if(central+46>end||local+30>start||u32(central)!==0x02014b50||u32(local)!==0x04034b50)throw invalidBook();
  const len=u16(central+28),size=u32(central+20),data=local+30+len;
  if(u32(central+42)!==local||u16(central+8)!==0x800||u16(local+6)!==0x800||u16(central+10)||u16(local+8)
     ||u32(central+16)!==u32(local+14)||u32(central+24)!==size||u32(local+18)!==size||u32(local+22)!==size
     ||u16(central+30)||u16(central+32)||u16(local+28)||u16(local+26)!==len
     ||central+46+len>end||data+size>start)throw invalidBook();
  const name=decoder.decode(new Uint8Array(bytes,local+30,len));
  if(name!==decoder.decode(new Uint8Array(bytes,central+46,len))||files.has(name))throw invalidBook();
  if(!/^(?:\[Content_Types\]\.xml|_rels\/\.rels|xl\/(?:workbook\.xml|styles\.xml|_rels\/workbook\.xml\.rels|worksheets\/sheet(?:[1-9]|1[0-2])\.xml))$/.test(name))throw invalidBook();
  files.set(name,decoder.decode(new Uint8Array(bytes,data,size)));
  local=data+size;central+=46+len;
 }
 if(local!==start||central!==end)throw invalidBook();
 return files;
}
function reopen(bytes){
 try{
  const files=entries(bytes);
  const parse=(name,rootName)=>{
   const raw=files.get(name);
   if(!raw||/<!(?:DOCTYPE|ENTITY)/i.test(raw))throw invalidBook();
   const doc=new DOMParser().parseFromString(raw,"application/xml"),element=doc.documentElement;
   if(element.localName!==rootName||element.namespaceURI!==ns)throw invalidBook();
   return element;
  };
  const decoded=text=>text.replace(/_x005F_x([\da-f]{4})_/gi,(_,code)=>"_x"+code+"_");
  const first=(n,k)=>Array.from(n.children).find(e=>e.localName===k);
  const coord=(value)=>{
   const m=/^([A-Z]{1,2})([1-9]\d{0,3})$/.exec(value);
   if(!m)throw invalidBook();
   return [+m[2]-1,[...m[1]].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1];
  };
  const book=parse("xl/workbook.xml","workbook"),list=Array.from(first(book,"sheets").children);
  const names=list.map(n=>decoded(n.getAttribute("name")));
  if(!names.length||names.length>max.sheets||files.size!==5+names.length)throw invalidBook();
  const sheets=names.map((name,i)=>{
   const xml=parse("xl/worksheets/sheet"+(i+1)+".xml","worksheet");
   const dim=first(xml,"dimension").getAttribute("ref");
   if(!dim.startsWith("A1:"))throw invalidBook();
   const [r,c]=coord(dim.slice(3)),s=makeSheet(name,r+1,c+1);
   if(s.rows>max.rows||s.cols>max.cols)throw invalidBook();
   const view=first(first(xml,"sheetViews"),"sheetView");
   s.freeze=!!first(view,"pane");s.grid=view.getAttribute("showGridLines")==="1";
   const merges=first(xml,"mergeCells");
   if(merges)for(const m of merges.children){
    const [a,b]=m.getAttribute("ref").split(":");s.merges.push([...coord(a),...coord(b)]);
   }
   for(const row of first(xml,"sheetData").children)for(const cell of row.children){
    const [y,x]=coord(cell.getAttribute("r")),k=y+":"+x,styleId=Number(cell.getAttribute("s"));
    if(y>=s.rows||x>=s.cols||s.cells[k]||!Number.isInteger(styleId)||styleId<0||styleId>=formats.length*8)throw invalidBook();
    const format=formats[styleId>>3],v={...emptyCell(),format,bold:!!(styleId&1),shade:!!(styleId&2),center:!!(styleId&4)};
    const f=first(cell,"f"),n=first(cell,"v"),st=first(cell,"is");
    if(f)v.value="="+decoded(f.textContent);
    else if(st){v.value=decoded(first(st,"t").textContent);v.literal=true;
     if(format!=="text"&&(basic.number(v.value)!==null||format==="date"||format==="percent"&&v.value.endsWith("%"))) {
      // The writer uses a leading apostrophe for an explicitly textual number/date.
      v.value="'"+v.value;v.literal=false;
     }
    }else if(n){
     v.value=n.textContent;
     if(format==="percent"&&/^-?\d(?:\.\d+)?e-\d{1,2}$/.test(v.value))v.percentNumber=v.value;
     if(format==="date"){
      const serial=Number(v.value);if(!Number.isInteger(serial)||serial<1||serial===60)throw invalidBook();
      v.value=new Date(Date.UTC(1899,11,31)+(serial-(serial>=61?1:0))*86400000).toISOString().slice(0,10);
     }
    }
    s.cells[k]=v;
   }
   return s;
  });
  // Reject unsupported formatting or content instead of silently dropping it.
  const norm=s=>s.replace(/\r\n?/g,"\n");
  const check=entries(build(sheets).buffer);
  for(const [name,xml] of check)if(!files.has(name)||norm(files.get(name))!==norm(xml))throw invalidBook();
  return sheets;
 }catch{throw invalidBook();}
}
const api={address,max,emptyCell,makeSheet,formula,dateSerial,build,reopen,reopenLimit,formats};
if(node)module.exports=api;else root.documentWorkbook=api;
})(typeof globalThis!=="undefined"?globalThis:this);
