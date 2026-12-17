'use strict';
const byId=id=>document.getElementById(id);
const {validate,csv,getStats,luma}=MeterCheck;
const original=byId('original'), preview=byId('preview'), base=document.createElement('canvas');
const ctx=base.getContext('2d',{willReadFrequently:true});
const rows=[];
let active=false,demoMode=false,drag=null,loadId=0;
const fields=['x','y','w','h'];
const get=(id,min,max)=>Math.round(Math.max(min,Math.min(max,Number(byId(id).value)||0)));
function setRect(a){fields.forEach((f,i)=>byId(f).value=a[i]);}
function draw(){
  if(!active)return;
  original.width=base.width;original.height=base.height;
  const orig=original.getContext('2d');orig.drawImage(base,0,0);
  const x=Math.min(base.width-1,Math.floor(get('x',0,99)*base.width/100));
  const y=Math.min(base.height-1,Math.floor(get('y',0,99)*base.height/100));
  const w=Math.min(base.width-x,Math.max(1,Math.round(get('w',1,100)*base.width/100)));
  const h=Math.min(base.height-y,Math.max(1,Math.round(get('h',1,100)*base.height/100)));
  orig.strokeStyle='#101010';orig.lineWidth=Math.max(2,base.width/210);orig.strokeRect(x,y,w,h);
  orig.strokeStyle='#a5ffb3';orig.lineWidth=Math.max(1,base.width/420);orig.strokeRect(x,y,w,h);
  const frame=ctx.getImageData(x,y,w,h), d=frame.data, stats=getStats(d), mode=byId('mode').value;
  if(mode!=='original')for(let i=0;i<d.length;i+=4){
    const [r,g,b]=[d[i],d[i+1],d[i+2]];const l=luma(r,g,b);
    if(mode==='mask'){
      if(r>=250&&g>=250&&b>=250){d[i]=255;d[i+1]=48;d[i+2]=92;}
      continue;
    }
    const p=mode==='r'?r:mode==='g'?g:mode==='b'?b:mode==='stretch'&&stats.max>stats.min?(l-stats.min)*255/(stats.max-stats.min):l;
    d[i]=d[i+1]=d[i+2]=p;
  }
  const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;tmp.getContext('2d').putImageData(frame,0,0);
  preview.width=Math.min(900,Math.max(w,Math.min(640,w*4)));
  preview.height=Math.min(900,Math.max(1,Math.round(preview.width*h/w)));
  if(preview.height===900)preview.width=Math.max(1,Math.round(900*w/h));
  preview.getContext('2d').imageSmoothingEnabled=false;
  preview.getContext('2d').drawImage(tmp,0,0,preview.width,preview.height);
  byId('pixel').textContent=w+' × '+h+' пкс · почти белых (R, G и B ≥ 250): '+(stats.pct>0&&stats.pct<.01?'<0,01':stats.pct.toLocaleString('ru-RU',{maximumFractionDigits:2}))+'%';
}
function newPhoto(name, isDemo){
  active=true;demoMode=isDemo;byId('digits').checked=false;byId('binding').checked=false;
  byId('fact').value='';byId('source').value='';byId('date').value='';byId('status').textContent='';
  byId('state').value='unreadable';
  byId('photoState').textContent=name;
  byId('mode').value='original';setRect(isDemo?[13,31,76,38]:[0,0,100,100]);draw();
}
byId('file').addEventListener('change',async e=>{
  const token=++loadId,file=e.target.files[0];if(!file)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>30*1024*1024){
    byId('photoState').textContent='Нужен JPEG, PNG или WebP до 30 МБ. Предыдущий кадр не изменён.';return;
  }
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;await img.decode();
    if(token!==loadId)return;
    const k=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight));
    base.width=Math.max(1,Math.round(img.naturalWidth*k));base.height=Math.max(1,Math.round(img.naturalHeight*k));
    ctx.fillStyle='#242424';ctx.fillRect(0,0,base.width,base.height);ctx.drawImage(img,0,0,base.width,base.height);
    newPhoto('Фото открыто локально.'+(k<1?' Для просмотра уменьшено до 2000 пикселей по длинной стороне. Для мелких цифр используйте локально обрезанный исходник.':''),false);
  }catch{if(token===loadId)byId('photoState').textContent='Фото не открылось. Предыдущий кадр не изменён.';}
  finally{URL.revokeObjectURL(url);}
});
function demo(type){
  loadId++;byId('file').value='';base.width=640;base.height=320;
  ctx.fillStyle='#2d3434';ctx.fillRect(0,0,640,320);
  ctx.fillStyle='#aabb93';ctx.fillRect(80,98,490,124);
  ctx.fillStyle='#273226';ctx.font='bold 83px monospace';ctx.fillText('768,42',132,189);
  ctx.fillStyle='#deded5';ctx.font='18px system-ui';ctx.fillText('УЧЕБНЫЙ ДИСПЛЕЙ · T1',80,259);
  if(type==='glare'){
    const g=ctx.createRadialGradient(330,151,1,330,151,112);
    g.addColorStop(0,'rgba(236,232,218,.77)');g.addColorStop(1,'rgba(236,232,218,0)');ctx.fillStyle=g;ctx.fillRect(216,98,226,124);
  }else if(type==='clip'){ctx.fillStyle='#fff';ctx.fillRect(228,98,56,124);}
  newPhoto('Учебный пример. Для учётных записей нужен собственный снимок.',true);
}
byId('demoClear').onclick=()=>demo('clear');byId('demoGlare').onclick=()=>demo('glare');byId('demoClip').onclick=()=>demo('clip');
[...fields,'mode'].forEach(id=>byId(id).addEventListener('change',draw));
function pos(e){
  const r=original.getBoundingClientRect();
  return [Math.max(0,Math.min(100,(e.clientX-r.left)*100/r.width)),Math.max(0,Math.min(100,(e.clientY-r.top)*100/r.height))];
}
original.addEventListener('pointerdown',e=>{if(active&&e.button===0&&e.pointerType!=='touch'){drag=pos(e);original.setPointerCapture(e.pointerId);}});
original.addEventListener('pointercancel',()=>{drag=null;});
original.addEventListener('pointerup',e=>{
  if(!drag)return;const [x,y]=pos(e),[a,b]=drag;drag=null;
  if(Math.abs(x-a)<1||Math.abs(y-b)<1)return;
  setRect([Math.min(x,a),Math.min(y,b),Math.abs(x-a),Math.abs(y-b)].map(Math.round));draw();
});
function render(){
  byId('rows').replaceChildren(...rows.map(r=>{
    const li=document.createElement('li');
    li.textContent=[r[0],r[2],r[5],r[6]?'факт '+r[6]:'',r[7]?'расчёт '+r[7]:''].filter(Boolean).join(' · ');
    return li;
  }));
  byId('export').disabled=byId('undo').disabled=!rows.length;
}
byId('check').addEventListener('submit',e=>{
  e.preventDefault();
  try{
    const data=Object.fromEntries(['objectCode','deviceCode','tariff','date','source','fact','estimate','basis','state'].map(id=>[id,byId(id).value.trim()]));
    data.binding=byId('binding').checked;data.digits=byId('digits').checked;
    rows.push(validate(data,active&&!demoMode));render();
    byId('status').textContent='Строка добавлена. Всего: '+rows.length+'.';
    byId('fact').value='';byId('estimate').value='';byId('basis').value='';
    byId('binding').checked=false;byId('digits').checked=false;byId('state').value='unreadable';
  }catch(err){byId('status').textContent=err.message;}
});
byId('undo').onclick=()=>{rows.pop();render();byId('status').textContent='Последняя строка убрана.';};
byId('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='meter-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};