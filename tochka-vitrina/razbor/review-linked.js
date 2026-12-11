'use strict';
const $=id=>document.getElementById(id);
let ui='ru',busy=false,summary=null;
const copy={
 ru:{theme:'Тема',subtitle:'Архив обрабатывается в этой вкладке и не отправляется на сайт.',file:'Выберите экспорт одного чата Telegram Desktop',fileHint:'Выберите все страницы messages.html, messages2.html и далее вместе. Можно выбрать и один .tar.gz/.tgz. До 20 МиБ и 20 000 сообщений.',analyze:'Разобрать',clear:'Очистить',result:'Отчёт',lang:'Язык отчёта',hint:'Здесь короткий просмотр. Полная выдача в HTML и JSON. Для PDF откройте скачанный HTML и выберите «Печать → Сохранить как PDF».',idle:'Выберите экспорт.',noToken:'Не удалось запустить анализатор. Обновите страницу или попробуйте другой браузер.',loading:'Загружаем анализатор…',working:'Читаю архив и строю отчёт…',done:'Готово.',cleared:'Отчёт удалён из приложения.',error:'Не получилось. ',wrong:'Нужны все HTML-страницы одного чата или один архив, всего до 20 МиБ.',source:'Сверить реплики',sourceLabel:'Введите номера из отчёта через запятую',showSource:'Показать выбранные реплики',hideSource:'Скрыть текст',count:(m,f)=>'Сообщений: '+m+'. Найдено наблюдений: '+f+'.'},
 en:{theme:'Theme',subtitle:'Your archive is analyzed in this tab and is not uploaded.',file:'Choose a single-chat Telegram Desktop export',fileHint:'Select all pages, starting with messages.html. A single .tar.gz/.tgz also works. Up to 20 MiB and 20,000 messages.',analyze:'Analyze',clear:'Clear',result:'Report',lang:'Report language',hint:'This is a short preview. Download HTML or JSON for the complete report. For a PDF, open the downloaded HTML and choose Print → Save as PDF.',idle:'Choose an export.',noToken:'Could not start the analyzer. Reload or try another browser.',loading:'Loading the analyzer…',working:'Reading the archive and building the report…',done:'Ready.',cleared:'The report was cleared.',error:'Could not finish. ',wrong:'Choose all HTML pages of one chat, or a single archive, up to 20 MiB.',source:'Check source messages',sourceLabel:'Enter report numbers separated by commas',showSource:'Show selected messages',hideSource:'Hide text',count:(m,f)=>'Messages: '+m+'. Findings: '+f+'.'}
};
function renderLabels(){
  const c=copy[ui];
  document.documentElement.lang=ui;
  $('ui-lang').textContent=ui==='ru'?'English':'Русский';
  $('ui-lang').setAttribute('aria-label',$('ui-lang').textContent);
  for(const [id,k] of Object.entries({theme:'theme',subtitle:'subtitle','label-file':'file','file-hint':'fileHint',analyze:'analyze',clear:'clear','result-heading':'result','lang-label':'lang','report-hint':'hint','source-title':'source','source-label':'sourceLabel','show-sources':'showSource','hide-sources':'hideSource'}))$(id).textContent=c[k];
  if(summary)$('counts').textContent=c.count(summary.messages,summary.findings);
}
let worker,ready,requests=new Map(),seq=0;
function resetWorker(){
 worker?.terminate();worker=null;ready=null;
 for(const p of requests.values())p.reject(Error('cancelled'));requests.clear();
}
function initialize(){
 if(worker)return ready;
 const w=worker=new Worker('./worker-linked.js');const bootTimeout=setTimeout(()=>{if(worker===w)resetWorker();},45000);
 ready=new Promise((resolve,reject)=>{
  const finish=(ok)=>{clearTimeout(bootTimeout);requests.delete(0);ok?resolve():reject(Error('runtime'));};
  requests.set(0,{reject:()=>finish(false)});
  w.onmessage=({data})=>{
   if(worker!==w)return;
   if('ready' in data){finish(data.ready);if(!data.ready)resetWorker();return;}
   const req=requests.get(data.id);if(!req)return;
   requests.delete(data.id);data.error?req.reject(Error('input')):req.resolve(data.value);
  };
  w.onerror=()=>{if(worker===w)resetWorker();};
 });
 return ready;
}
async function call(kind,values={},transfer=[]){
 await initialize();
 return new Promise((resolve,reject)=>{
  const id=++seq,timer=setTimeout(()=>{resetWorker();},90000);
  requests.set(id,{resolve:x=>{clearTimeout(timer);resolve(x);},reject:x=>{clearTimeout(timer);reject(x);}});
  worker.postMessage({id,kind,...values},transfer);
 });
}
function status(s){$('status').textContent=s;}
function setBusy(next){
 busy=next;
 for(const n of document.querySelectorAll('input,button:not(#theme):not(#ui-lang),select'))n.disabled=next;
}
function discard(){
 $('preview').removeAttribute('srcdoc');$('linked-evidence').replaceChildren();
 summary=null;$('result').hidden=true;$('ids').value='';$('source-text').replaceChildren();$('sources').open=false;
}
function evidenceGroup(label,rows,open=false){
 if(!rows.length)return;
 const lang=$('lang').value,ru=lang==='ru';
 const el=(tag,text='')=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const block=el('details');block.open=open;
 block.append(el('summary',label));const lines=el('ul');block.append(lines);
 for(const [text,nums] of rows){
  const item=el('li',text);lines.append(item);if(!nums.length)continue;
  const title=ru?'Показать реплики':'Show source messages';
  const btn=el('button',title);btn.type='button';btn.setAttribute('aria-expanded','false');
  const panel=el('div');panel.hidden=true;panel.setAttribute('aria-live','polite');item.append(el('br'),btn,panel);
  function close(){panel.replaceChildren();panel.hidden=true;btn.textContent=title;btn.setAttribute('aria-expanded','false');}
  block.addEventListener('toggle',()=>{if(!block.open)close();});
  btn.onclick=async()=>{
   if(!panel.hidden){close();return;}
   btn.disabled=true;
   try{
    const rows=JSON.parse(await call('evidence',{ids:nums.join(',')}));
    if(!panel.isConnected||!block.open)return;
    for(const row of rows)panel.append(el('pre','#'+row.id+' · '+row.source_id+'\n'+row.text));
    btn.textContent=ru?'Скрыть реплики':'Hide source messages';btn.setAttribute('aria-expanded','true');panel.hidden=false;
   }catch{if(panel.isConnected&&block.open){panel.textContent=ru?'Реплики недоступны.':'Source messages unavailable.';panel.hidden=false;}}
   finally{btn.disabled=false;}
  };
 }
 $('linked-evidence').append(block);
}
async function show(){
 const q=JSON.parse(await call('quick',{lang:$('lang').value}));const ru=$('lang').value==='ru';
 $('preview').srcdoc=q.html;$('linked-evidence').replaceChildren();
 evidenceGroup(ru?'Наблюдения и их основания':'Findings and evidence',q.findings,true);
 evidenceGroup(ru?'Связи между репликами (не причины)':'Message connections (not causes)',q.graph);
 for(const [title,rows] of q.matrices)evidenceGroup(title,rows);
 $('result').hidden=false;renderLabels();
}
$('upload').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;
 const files=[...$('file').files],archive=files.length===1&&/\.(?:tar\.gz|tgz)$/i.test(files[0].name);
 const html=files.length>0&&files.length<=64&&files.every(f=>/^messages(?:[2-9]|[1-9][0-9]{1,3})?\.html$/.test(f.name)&&f.size<=4*1024**2);
 if((!archive&&!html)||files.some(f=>f.size<1)||files.reduce((n,f)=>n+f.size,0)>20*1024**2){status(copy[ui].wrong);return;}
 if(summary)resetWorker();discard();setBusy(true);status(copy[ui].working);
 try{
  const packed=await Promise.all(files.map(async f=>({name:f.name,bytes:await f.arrayBuffer()})));
  const value=archive?await call('analyze',{bytes:packed[0].bytes},[packed[0].bytes]):await call('native',{files:packed},packed.map(x=>x.bytes));
  summary=JSON.parse(value);await show();status(copy[ui].done);
 }catch{resetWorker();discard();status(ui==='ru'?'Экспорт не разобран. Выберите все страницы одного чата, начиная с messages.html, и проверьте лимиты. Данные не отправлены.':'Could not read the export. Select every HTML page of one chat starting with messages.html, and check the limits. No data was uploaded.');}
 finally{$('file').value='';setBusy(false);}
});
$('hide-sources').onclick=()=>$('source-text').replaceChildren();
$('sources').addEventListener('toggle',()=>{if(!$('sources').open)$('source-text').replaceChildren();});
$('show-sources').onclick=async()=>{
 if(busy||!summary)return;
 $('source-text').replaceChildren();setBusy(true);
 try{
  const ids=$('ids').value.trim().split(/[,;\s]+/).join(',');
  if(!confirm(ui==='ru'?'Показать текст только выбранных сообщений?':'Show only the selected source messages?'))return;
  for(const entry of JSON.parse(await call('evidence',{ids}))){
   const pre=document.createElement('pre');
   pre.textContent='#'+entry.id+' · '+(ui==='ru'?'страница ':'page ')+entry.page+' · '+entry.source_id+'\n'+entry.text;
   $('source-text').append(pre);
  }
 }catch(e){$('source-text').textContent=copy[ui].error+e.message;}
 finally{setBusy(false);}
};
$('lang').onchange=async()=>{if(busy||!summary)return;setBusy(true);try{await show();status(copy[ui].done);}catch(e){status(copy[ui].error+e.message);}finally{setBusy(false);}};
$('clear').onclick=async()=>{if(busy)return;setBusy(true);try{resetWorker();discard();$('file').value='';status(copy[ui].cleared);}catch(e){status(copy[ui].error+e.message);}finally{setBusy(false);}};
for(const b of document.querySelectorAll('[data-export]'))b.onclick=async()=>{
 if(busy||!summary)return;
 setBusy(true);
 try{
  const format=b.dataset.export;
  const data=await call('report',{lang:$('lang').value,format});
  const url=URL.createObjectURL(new Blob([data],{type:format==='html'?'text/html;charset=utf-8':'application/json;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='tochka-'+$('lang').value+'.'+b.dataset.export;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
 }catch(e){status(copy[ui].error+e.message);}finally{setBusy(false);}
};
$('ui-lang').onclick=()=>{ui=ui==='ru'?'en':'ru';renderLabels();if(!summary&&!busy)status(copy[ui].idle);};
$('theme').onclick=()=>{const current=document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=current==='dark'?'light':'dark';};
renderLabels();setBusy(true);status(copy[ui].loading);initialize().then(()=>{setBusy(false);status(copy[ui].idle);document.body.dataset.ready='true';},()=>{status(copy[ui].noToken);});
window.addEventListener('pagehide',()=>{resetWorker();discard();$('file').value='';});
