'use strict';
const $=id=>document.getElementById(id);
let ui='ru',busy=false,summary=null;
const copy={
 ru:{theme:'Тема',subtitle:'Архив обрабатывается в этой вкладке и не отправляется на сайт.',file:'Выберите архив Telegram Desktop',fileHint:'Один .tar.gz или .tgz, до 20 МиБ. Архив распаковывать не нужно. До 20 000 сообщений.',analyze:'Разобрать',clear:'Очистить',result:'Отчёт',lang:'Язык отчёта',hint:'Здесь короткий просмотр. Полная выдача в HTML и JSON. Для PDF откройте скачанный HTML и выберите «Печать → Сохранить как PDF».',idle:'Выберите архив.',noToken:'Не удалось запустить анализатор. Обновите страницу или попробуйте другой браузер.',loading:'Загружаем анализатор…',working:'Читаю архив и строю отчёт…',done:'Готово.',cleared:'Отчёт удалён из приложения.',error:'Не получилось. ',wrong:'Нужен один архив .tar.gz или .tgz размером до 20 МиБ.',source:'Сверить реплики',sourceLabel:'Введите номера из отчёта через запятую',showSource:'Показать выбранные реплики',hideSource:'Скрыть текст',count:(m,f)=>'Сообщений: '+m+'. Найдено наблюдений: '+f+'.'},
 en:{theme:'Theme',subtitle:'Your archive is analyzed in this tab and is not uploaded.',file:'Choose a Telegram Desktop archive',fileHint:'One .tar.gz or .tgz, up to 20 MiB. No need to unpack it. Up to 20,000 messages.',analyze:'Analyze',clear:'Clear',result:'Report',lang:'Report language',hint:'This is a short preview. Download HTML or JSON for the complete report. For a PDF, open the downloaded HTML and choose Print → Save as PDF.',idle:'Choose an archive.',noToken:'Could not start the analyzer. Reload or try another browser.',loading:'Loading the analyzer…',working:'Reading the archive and building the report…',done:'Ready.',cleared:'The report was cleared.',error:'Could not finish. ',wrong:'Choose one .tar.gz or .tgz archive up to 20 MiB.',source:'Check source messages',sourceLabel:'Enter report numbers separated by commas',showSource:'Show selected messages',hideSource:'Hide text',count:(m,f)=>'Messages: '+m+'. Findings: '+f+'.'}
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
 const w=worker=new Worker('./worker.js');const bootTimeout=setTimeout(()=>{if(worker===w)resetWorker();},45000);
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
 $('preview').removeAttribute('srcdoc');
 summary=null;$('result').hidden=true;$('ids').value='';$('source-text').replaceChildren();$('sources').open=false;
}
async function show(){
 $('preview').srcdoc=await call('report',{lang:$('lang').value,format:'preview'});
 $('result').hidden=false;renderLabels();
}
$('upload').addEventListener('submit',async e=>{
 e.preventDefault();if(busy)return;
 const f=$('file').files[0];
 if(!f||!/\.tar\.gz$|\.tgz$/i.test(f.name)||f.size<1||f.size>20*1024**2){status(copy[ui].wrong);return;}
 if(summary)resetWorker();discard();setBusy(true);status(copy[ui].working);
 try{
  const bytes=await f.arrayBuffer();
  summary=JSON.parse(await call('analyze',{bytes},[bytes]));await show();status(copy[ui].done);
 }catch{resetWorker();status(ui==='ru'?'Не удалось разобрать архив Telegram HTML. Проверьте формат и лимиты.':'Could not read the Telegram HTML archive. Check the format and limits.');}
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
