(function(){
"use strict";
const api=window.documentWorkbook,basic=window.documentTableXlsx,$=id=>document.getElementById(id);
const e=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const sheets=[api.makeSheet("Лист 1")],pageSize=16;
let active=0,offset=0,styled={bold:false,shade:false,center:false},dirty=false;
const sheet=()=>sheets[active],key=(r,c)=>r+":"+c;
function status(text){$("bookStatus").textContent=text;}
function setMode(full){
 $("bookEditor").hidden=!full;$("quickTable").hidden=full;
 for(const [id,value] of [["bookMode",full],["quickTableMode",!full]])$(id).setAttribute("aria-pressed",value);
 if(full)$("bookGrid").querySelector("input")?.focus();else $("tableSource").focus();
}
$("bookMode").onclick=()=>setMode(true);$("quickTableMode").onclick=()=>setMode(false);
function tools(v={}){
 for(const [id,k] of [["bookBold","bold"],["bookShade","shade"],["bookCenter","center"]]){
  styled[k]=!!v[k];$(id).setAttribute("aria-pressed",styled[k]);
 }
 $("bookNumber").value=v.format||"general";
}
for(const [id,k] of [["bookBold","bold"],["bookShade","shade"],["bookCenter","center"]])$(id).onclick=()=>$(id).setAttribute("aria-pressed",styled[k]=!styled[k]);
function coordinate(s){
 const m=s.match(/^([A-Z]{1,2})([1-9]\d*)$/);
 if(!m)throw Error("Укажите диапазон как A1 или A1:C3.");
 return [+m[2]-1,[...m[1]].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1];
}
function range(){
 const pieces=$("bookRange").value.trim().toUpperCase().split(":");
 if(pieces.length>2||!pieces[0])throw Error("Укажите диапазон как A1 или A1:C3.");
 const a=coordinate(pieces[0]),b=coordinate(pieces[1]||pieces[0]);
 const box=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
 if(box[2]>=sheet().rows||box[3]>=sheet().cols)throw Error("Диапазон выходит за пределы листа.");
 return box;
}
const contains=(m,r,c)=>r>=m[0]&&c>=m[1]&&r<=m[2]&&c<=m[3];
const crosses=(a,b)=>a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3];
function edit(s,r,c,value,literal){
 if(value.length>32767)throw Error("Ячейка "+api.address(r,c)+" длиннее 32 767 символов.");
 const k=key(r,c),{percentNumber,...v}=s.cells[k]||api.emptyCell();
 return s.cells[k]={...v,value,literal};
}
function grid(){
 const s=sheet(),t=e("table"),h=e("thead"),head=e("tr"),body=e("tbody"),end=Math.min(s.rows,offset+pageSize);
 t.setAttribute("aria-label",s.name);t.style.setProperty("--book-columns",s.cols);head.append(e("th","№"));
 for(let c=0;c<s.cols;c++){const th=e("th",basic.column(c));th.scope="col";head.append(th);}
 h.append(head);
 for(let r=offset;r<end;r++){
  const row=e("tr"),n=e("th",String(r+1));n.scope="row";row.append(n);
  for(let c=0;c<s.cols;c++){
   const cell=e("td"),k=key(r,c),v=s.cells[k]||api.emptyCell(),merge=s.merges.find(m=>contains(m,r,c)),label=api.address(r,c),input=e("input");
   input.type="text";input.value=v.value;input.maxLength=32767;input.autocomplete="off";input.setAttribute("aria-label",label);input.dataset.cell=label;
   if(merge&&!(r===merge[0]&&c===merge[1])){input.disabled=true;input.placeholder="·";input.title="Объединено с "+api.address(merge[0],merge[1]);cell.classList.add("book-merged");}
   if(v.bold)input.classList.add("book-bold");if(v.shade)input.classList.add("book-shade");if(v.center)input.classList.add("book-center");
   input.addEventListener("focus",()=>{$("bookRange").value=label;tools(s.cells[k]);});
   input.addEventListener("input",()=>{edit(s,r,c,input.value,false);dirty=true;status("");});
   input.addEventListener("keydown",ev=>{
    if(ev.key!=="Enter"||ev.isComposing)return;ev.preventDefault();
    if(r+1<s.rows){if(r+1>=end){offset+=pageSize;grid();}$("bookGrid").querySelector('[data-cell="'+api.address(r+1,c)+'"]')?.focus();}
   });
   input.addEventListener("paste",ev=>{
    const text=ev.clipboardData?.getData("text/plain")??"";
    if(!/[\t\r\n]/.test(text)){
     if(text.startsWith("=")){ev.preventDefault();edit(s,r,c,text,true);input.value=text;dirty=true;}
     return;
    }
    ev.preventDefault();action(()=>insertBlock(s,r,c,text));
   });
   cell.append(input);row.append(cell);
  }
  body.append(row);
 }
 t.append(h,body);$("bookGrid").replaceChildren(t);
 $("bookWindow").textContent=(offset+1)+"–"+end+" из "+s.rows;
 $("bookBack").disabled=offset===0;$("bookNext").disabled=end>=s.rows;
}
function insertBlock(s,r,c,text){
 const values=basic.parse(text,{headers:false,clipboard:true});
 if(!values.length)throw Error("Вставьте данные из буфера.");
 const height=r+values.length,width=c+Math.max(...values.map(row=>row.length));
 if(height>api.max.rows||width>api.max.cols)throw Error("Вставка выходит за пределы листа.");
 if(s.merges.some(m=>crosses(m,[r,c,height-1,width-1])))throw Error("Сначала разъедините ячейки в области вставки.");
 s.rows=Math.max(s.rows,height);s.cols=Math.max(s.cols,width);
 values.forEach((xs,y)=>xs.forEach((x,j)=>edit(s,r+y,c+j,x,true)));
 dirty=true;grid();const label=api.address(r,c);
 $("bookGrid").querySelector('[data-cell="'+label+'"]')?.focus();status("Блок вставлен начиная с "+label+".");
}
$("bookPasteApply").onclick=()=>action(()=>{
 const [r,c]=range();
 insertBlock(sheet(),r,c,$("bookPasteText").value);
 $("bookPasteText").value="";$("bookPastePanel").open=false;
});
function render(){
 const s=sheet(),tabs=$("bookTabs");tabs.replaceChildren();
 sheets.forEach(({name},i)=>{const b=e("button",name);b.type="button";b.setAttribute("aria-pressed",i===active);b.onclick=()=>{active=i;offset=0;render();};tabs.append(b);});
 $("bookSheetName").value=s.name;$("bookRange").value="A1";tools(s.cells["0:0"]);
 $("bookFreeze").checked=s.freeze;$("bookGridLines").checked=s.grid;
 $("bookRemove").disabled=sheets.length===1;$("bookAddSheet").disabled=sheets.length>=api.max.sheets;
 grid();
}
function action(fn){try{status("");fn();}catch(err){status(err.message);}}
$("bookBack").onclick=()=>{offset=Math.max(0,offset-pageSize);grid();};
$("bookNext").onclick=()=>{offset+=pageSize;grid();};
$("bookAddRows").onclick=()=>action(()=>{
 const s=sheet();if(s.rows===api.max.rows)throw Error("На листе до "+api.max.rows+" строк.");
 const old=s.rows;s.rows=Math.min(api.max.rows,s.rows+5);offset=Math.floor(old/pageSize)*pageSize;dirty=true;grid();
});
$("bookAddCols").onclick=()=>action(()=>{
 const s=sheet();if(s.cols===api.max.cols)throw Error("На листе до "+api.max.cols+" столбцов.");
 s.cols++;dirty=true;grid();$("bookGrid").querySelector('[data-cell="'+api.address(offset,s.cols-1)+'"]')?.focus();
});
$("bookAddSheet").onclick=()=>{
 if(sheets.length>=api.max.sheets)return;
 let index=1;while(sheets.some(s=>s.name.toLowerCase()===("Лист "+index).toLowerCase()))index++;
 sheets.push(api.makeSheet("Лист "+index));active=sheets.length-1;offset=0;dirty=true;render();$("bookGrid").querySelector("input")?.focus();
};
const sheetRef=/"(?:[^"]|"")*"|'(?:[^']|'')+'!|[\p{L}_][\p{L}\p{N}_.]*!/gu;
function referenced(f,name,replace){
 return f.replace(sheetRef,reference=>{
  if(reference.startsWith('"'))return reference;
  const raw=reference.slice(0,-1),n=raw.startsWith("'")?raw.slice(1,-1).replace(/''/g,"'"):raw;
  return n.toLowerCase()===name.toLowerCase()?replace(reference):reference;
 });
}
function formulas(fn){
 for(const s of sheets)for(const v of Object.values(s.cells))if(v.value.startsWith("=")&&!v.literal&&v.format!=="text")fn(v);
}
$("bookRename").onclick=()=>action(()=>{
 const s=sheet(),newName=basic.sheetName($("bookSheetName").value);
 if(sheets.some(x=>x!==s&&x.name.toLowerCase()===newName.toLowerCase()))throw Error("Такой лист уже есть.");
 formulas(v=>{v.value=referenced(v.value,s.name,()=>"'"+newName.replace(/'/g,"''")+"'!");});
 s.name=newName;dirty=true;render();
});
$("bookRemove").onclick=()=>action(()=>{
 if(sheets.length===1)return;
 let used=false;formulas(v=>{referenced(v.value,sheet().name,x=>{used=true;return x;});});
 if(used)throw Error("На лист ссылаются формулы. Сначала измените ссылки.");
 const s=sheet();
 if(Object.values(s.cells).some(v=>v.value)&&!confirm("Удалить лист «"+s.name+"» и его данные?"))return;
 sheets.splice(active,1);active=Math.max(0,active-1);offset=0;dirty=true;render();
});
function onCells(box,fn){for(let r=box[0];r<=box[2];r++)for(let c=box[1];c<=box[3];c++)fn(r,c);}
$("bookApply").onclick=()=>action(()=>{
 const box=range(),s=sheet(),format=$("bookNumber").value;
 onCells(box,(r,c)=>{const k=key(r,c);s.cells[k]={...(s.cells[k]||api.emptyCell()),...styled,format};});
 dirty=true;grid();status("Формат применён.");
});
$("bookClear").onclick=()=>action(()=>{const box=range(),s=sheet();onCells(box,(r,c)=>{const v=s.cells[key(r,c)];if(v){v.value="";v.literal=false;delete v.percentNumber;}});dirty=true;grid();});
$("bookMerge").onclick=()=>action(()=>{
 const b=range(),s=sheet();if(b[0]===b[2]&&b[1]===b[3])throw Error("Укажите две или больше ячеек.");
 if(s.merges.length>=100||s.merges.some(m=>crosses(m,b)))throw Error("Диапазон пересекает объединение или достигнут предел.");
 onCells(b,(r,c)=>{if((r!==b[0]||c!==b[1])&&s.cells[key(r,c)]?.value)throw Error("Чтобы не потерять данные, сначала освободите все ячейки, кроме "+api.address(b[0],b[1])+".");});
 s.merges.push(b);dirty=true;grid();status("В Excel диапазон будет объединён.");
});
$("bookUnmerge").onclick=()=>action(()=>{const b=range(),s=sheet();s.merges=s.merges.filter(m=>!crosses(m,b));dirty=true;grid();});
$("bookFreeze").onchange=()=>{sheet().freeze=$("bookFreeze").checked;dirty=true;};
$("bookGridLines").onchange=()=>{sheet().grid=$("bookGridLines").checked;dirty=true;};
$("bookOpen").onclick=()=>$("bookFile").click();
$("bookFile").onchange=async()=>{
 const input=$("bookFile"),file=input.files[0];input.value="";
 if(!file)return;
 const button=$("bookOpen");button.disabled=true;
 try{
  if(file.size>api.reopenLimit)throw Error("Книга слишком большая для редактора.");
  const opened=api.reopen(await file.arrayBuffer());
  if(dirty&&!confirm("Заменить текущую книгу? Нескачанные изменения пропадут."))return;
  sheets.splice(0,sheets.length,...opened);active=0;offset=0;dirty=false;
  $("bookName").value=file.name.replace(/\.xlsx$/i,"").slice(0,100);
  render();$("bookGrid").querySelector("input")?.focus();status("Книга открыта. Листов: "+sheets.length+".");
 }catch(err){status(err.message);}
 finally{button.disabled=false;}
};
$("bookDownload").onclick=()=>action(()=>{
 const blob=new Blob([api.build(sheets)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),url=URL.createObjectURL(blob),a=e("a");
 a.href=url;a.download=($("bookName").value.trim().replace(/[<>:"/\\|?*\x00-\x1f]/g,"-").replace(/[. ]+$/g,"").replace(/\.xlsx$/i,"")||"Книга")+".xlsx";
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);dirty=false;status("Книга скачана.");
});
window.addEventListener("beforeunload",ev=>{if(dirty){ev.preventDefault();ev.returnValue="";}});
render();
})();
