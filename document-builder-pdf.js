(function(root){
"use strict";
const base=new URL("vendor/pto-pdf/",document.currentScript.src);
function script(path){
 return new Promise((resolve,reject)=>{
  const el=document.createElement("script");el.src=new URL(path,base).href;
  el.onload=resolve;el.onerror=()=>{el.remove();reject(Error("Не загрузились средства создания PDF. Повторите попытку."));};
  document.head.append(el);
 });
}
let ready;
function resources(){
 if(!ready)ready=Promise.all([
  root.PDFLib?Promise.resolve():script("pdf-lib-1.17.1.min.js"),
  root.fontkit?Promise.resolve():script("fontkit-1.1.1.min.js"),
  fetch(new URL("DejaVuSans-pto.ttf",base)).then(r=>{if(!r.ok)throw Error("Не загрузился шрифт PDF.");return r.arrayBuffer();})
 ]).then(items=>items[2]).catch(err=>{ready=null;throw err;});
 return ready;
}
function wrap(text,font,size,width){
 const lines=[];let line="";
 for(const token of text.split(/(?<=\s)|(?=\s)/u)){
  if(font.widthOfTextAtSize(line+token,size)<=width){line+=token;continue;}
  if(line.trim())lines.push(line.trimEnd());
  line="";
  if(font.widthOfTextAtSize(token,size)<=width){line=token.trimStart();continue;}
  for(const char of token){
   if(line&&font.widthOfTextAtSize(line+char,size)>width){lines.push(line);line="";}
   line+=char;
  }
 }
 if(line.trim()||!lines.length)lines.push(line.trimEnd());
 return lines;
}
async function pdf(paragraphs){
 const fontBytes=await resources(),{PDFDocument,PageSizes,rgb}=root.PDFLib;
 const doc=await PDFDocument.create();doc.registerFontkit(root.fontkit);
 const font=await doc.embedFont(fontBytes,{subset:false});
 const chars=new Set(font.getCharacterSet()),[width,height]=PageSizes.A4;
 const left=48,top=52,bottom=52,max=width-left*2;
 let page,y;
 const add=()=>{if(doc.getPageCount()>=150)throw Error("PDF превышает 150 страниц. Разделите документ на части.");page=doc.addPage(PageSizes.A4);y=height-top;};
 add();
 const clean=value=>{
  const text=String(value??"").replace(/\r/g,"").replace(/\t/g,"    ").replace(/[\u00a0\u202f]/g," ");
  for(const c of text)if(c!=="\n"&&!chars.has(c.codePointAt(0)))throw Error("Шрифт PDF не содержит символ «"+c+"». Исправьте текст или скачайте DOCX.");
  return text;
 };
 function table(block){
  const widths=block.widths.map(f=>f*max),pad=6,step=14,size=10;
  const linesFor=row=>row.map((v,i)=>clean(v).split("\n").flatMap(t=>wrap(t,font,size,widths[i]-pad*2)));
  const header=linesFor(block.header),headerHeight=Math.max(...header.map(v=>v.length))*step+pad*2;
  const paint=(lines,h,shaded)=>{
   let x=left;
   for(let i=0;i<lines.length;i++){
    page.drawRectangle({x,y:y-h,width:widths[i],height:h,borderWidth:.55,borderColor:rgb(.68,.72,.75),...(shaded?{color:rgb(.93,.945,.955)}:{})});
    for(const [j,l] of lines[i].entries())if(l)page.drawText(l,{x:x+pad,y:y-pad-size-j*step,size,font});
    x+=widths[i];
   }
   y-=h;
  };
  if(y-headerHeight-step-2*pad<bottom)add();
  paint(header,headerHeight,true);
  for(const row of block.rows){
   const lines=linesFor(row),lineCount=Math.max(...lines.map(v=>v.length));
   for(let offset=0;offset<lineCount;){
    let available=Math.floor((y-bottom-2*pad)/step);
    if(available<1||(offset===0&&lineCount>available&&lineCount<=Math.floor((height-top-bottom-headerHeight-2*pad)/step))){
     add();paint(header,headerHeight,true);available=Math.floor((y-bottom-2*pad)/step);
    }
    const count=Math.min(available,lineCount-offset);
    paint(lines.map(v=>v.slice(offset,offset+count)),count*step+pad*2,false);
    offset+=count;
   }
  }
  y-=18;
 }
 for(const paragraph of paragraphs){
  if(paragraph.table){table(paragraph);continue;}
  const text=clean(paragraph.text);
  const size=paragraph.heading?17:paragraph.bold?12.5:11,leading=paragraph.heading?24:paragraph.bold?18:16;
  const lines=text.split("\n").flatMap(t=>wrap(t,font,size,max));
  if((paragraph.heading||paragraph.bold)&&y-lines.length*leading-16<bottom)add();
  for(const line of lines){
   if(y<bottom)add();
   if(line)page.drawText(line,{x:paragraph.heading?Math.max(left,(width-font.widthOfTextAtSize(line,size))/2):left,y,size,font,color:rgb(0,0,0)});
   y-=leading;
  }
  if(paragraph.heading||paragraph.bold)y-=4;
 }
 if(doc.getPageCount()>1)for(const [i,p] of doc.getPages().entries())p.drawText(String(i+1),{x:width/2-3,y:28,size:9,font});
 return doc.save();
}
root.documentBuilderPDF={pdf};
})(window);
