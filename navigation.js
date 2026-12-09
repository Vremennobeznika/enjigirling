/* Accessible compact navigation on narrow screens; preserves all nine links. */
(function(){
  'use strict';
  function init(){
    const nav=document.querySelector('nav.eng-tabs');
    if(!nav)return;
    const docsAvailable=!/^(?:www\.)?enjigirling\.ru$/i.test(location.hostname);
    if(docsAvailable&&!Array.from(nav.querySelectorAll('a[href]')).some(a=>new URL(a.href).pathname.endsWith('/document-builder.html'))){
      const cluster=nav.querySelector('.nav-cluster[aria-label="Инструменты"]')||nav;
      const link=document.createElement('a');link.href=new URL('document-builder.html',document.currentScript?.src||location.href).href;link.className='eng-tab';link.textContent='Документы';
      if(location.pathname.endsWith('/document-builder.html'))link.classList.add('active');
      cluster.appendChild(link);
    }
    if(nav.dataset.enhanced==='true')return;
    nav.dataset.enhanced='true';
    // Reuse server-rendered navigation, avoiding a large layout shift.
    // Older pages without static markup remain backward compatible.
    const wrapper=nav.parentElement.classList.contains('site-nav-wrap')?nav.parentElement:document.createElement('div');
    if(!wrapper.classList.contains('site-nav-wrap')){
      wrapper.className='site-nav-wrap';
      nav.parentNode.insertBefore(wrapper,nav);
      wrapper.appendChild(nav);
    }
    const toggle=wrapper.querySelector('.site-nav-toggle')||document.createElement('button');
    toggle.type='button';
    toggle.className='site-nav-toggle';
    toggle.setAttribute('aria-controls','site-main-navigation');
    toggle.setAttribute('aria-expanded','false');
    toggle.textContent='Разделы сайта';
    toggle.setAttribute('aria-label','Открыть разделы сайта');
    nav.id='site-main-navigation';
    const current=nav.querySelector('.eng-tab.active');
    if(current)current.setAttribute('aria-current','page');
    nav.setAttribute('aria-label','Основная навигация');
    if(toggle.parentElement!==wrapper)wrapper.insertBefore(toggle,nav);
    function close(){
      toggle.setAttribute('aria-expanded','false');
      wrapper.classList.remove('site-nav-open');
      toggle.setAttribute('aria-label','Открыть разделы сайта');
    }
    toggle.addEventListener('click',()=>{
      const isOpen=toggle.getAttribute('aria-expanded')==='true';
      toggle.setAttribute('aria-expanded',String(!isOpen));
      wrapper.classList.toggle('site-nav-open',!isOpen);
      toggle.setAttribute('aria-label',isOpen?'Открыть разделы сайта':'Закрыть разделы сайта');
    });
    nav.addEventListener('click',e=>{if(e.target.closest('a'))close();});
    document.addEventListener('click',e=>{if(!wrapper.contains(e.target))close();});
    wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'){close();toggle.focus();}});
    const mq=window.matchMedia('(min-width: 861px)');
    if(mq.addEventListener) mq.addEventListener('change',close);
  }
  init();
})();


/* Contextual breadcrumbs: stable section hierarchy, sibling menus, tab-local history. */
(function(){
 'use strict';
 const assetBase=new URL('.',document.currentScript?.src||location.href);
 const groups=[
 ['Карьера','index.html',[['index.html','Профессии'],['compare.html','Сравнение'],['map.html','Обучение']]],
 ['Академия','academy-knowledge-map.html',[['academy-knowledge-map.html','Карта знаний'],['academy.html','Каталог задач'],['engineering-lessons.html','Вводный практикум'],['academy-preview.html','Об академии']]],
 ['Технологии','processes.html',[['processes.html','Процессы'],['materials.html','Материалы']]],
 ['Инструменты','calculator.html',[['calculator.html','Калькуляторы'],['calculator-atlas.html','Атлас расчётов'],['measurement-lab.html','Измерительная лаборатория']]],
 ['Документы','document-builder.html',[['document-builder.html','Конструктор документов'],['estimate-reference.html','Справочник расценок'],['estimate-matrix.html','Сметная матрица (прежний вход)']]],
 ['База знаний','dictionary.html',[['dictionary.html','Словарь']]],
 ['Лаборатории','robotics.html',[['robotics.html','Робототехника'],['coding.html','Кодинг'],['ai.html','Для ИИ'],['ai-training.html','Обучение ИИ'],['iishnitsa.html','ИИШНИЦА']]],
 ['Сообщество','calendar.html',[['calendar.html','Календарь'],['lineage2.html','Lineage II'],['resources.html','Ресурсы']]]
 ];
 // These routes still return 404 on the VM. Do not generate additional dead links there.
 const unavailable=/^(?:www\.)?enjigirling\.ru$/i.test(location.hostname)
  ?new Set(['academy.html','academy-knowledge-map.html','estimate-matrix.html','estimate-reference.html','document-builder.html']):new Set();
 for(const group of groups){
  group[2]=group[2].filter(([url])=>!unavailable.has(url));
  if(unavailable.has(group[1]))group[1]=group[2][0]?.[0];
 }
 const pages=new Map(groups.flatMap(g=>g[2]));
 // Secondary memberships are editorial, not inferred similarity.
 const memberships=[["engineering-lessons.html","Инструменты"],["measurement-lab.html","Академия"],["dictionary.html","Академия"],["calculator.html","Технологии"],["materials.html","База знаний"],["processes.html","База знаний"],["robotics.html","Технологии"],["map.html","Академия"]];
 for(const [url,name] of memberships){const target=groups.find(g=>g[0]===name);if(target&&pages.has(url)&&!target[2].some(p=>p[0]===url))target[2].push([url,pages.get(url)]);}
 const groupIds=['career','academy','technology','tools','documents','knowledge','labs','community'];
 const primary=new Map();for(const [url] of pages){const secondary=new Set(memberships.filter(m=>m[0]===url).map(m=>m[1]));primary.set(url,groups.find(g=>g[2].some(p=>p[0]===url)&&!secondary.has(g[0])));}
 const related=(page)=>groups.filter(g=>g[2].some(p=>p[0]===page));
 const contextUrl=(url,g)=>url+'?navctx='+encodeURIComponent(groupIds[groups.indexOf(g)]);
 const current=()=>location.pathname.startsWith(assetBase.pathname)?(location.pathname.slice(assetBase.pathname.length)||'index.html'):'';
 // Section-level shortcuts complement, not replace, the record-to-record links.
 const pagePairs=[
 ['index.html','processes.html'],['compare.html','dictionary.html'],['map.html','measurement-lab.html'],
 ['map.html','coding.html'],['map.html','robotics.html'],['academy-knowledge-map.html','map.html'],
 ['academy.html','engineering-lessons.html'],['engineering-lessons.html','calculator.html'],
 ['materials.html','dictionary.html'],['processes.html','calculator.html'],['estimate-matrix.html','estimate-reference.html'],
 ['measurement-lab.html','dictionary.html'],['resources.html','ai.html'],
 ['resources.html','coding.html'],['iishnitsa.html','resources.html'],['ai-training.html','map.html'],
 ['robotics.html','processes.html'],['calculator-atlas.html','processes.html']
 ];
 const kinds={
  profession:['index.html#profession=','Профессия','Карьера','Профессии'],
  process:['processes.html#','Процесс','Технологии','Процессы'],
  material:['materials.html#','Материал','Технологии','Материалы'],
  term:['dictionary.html?q=','Термин','База знаний','Словарь']
 };
 const has=(map,key)=>Object.prototype.hasOwnProperty.call(map,key);
 const knownTermLinks=new Set(['Сварка','Неразрушающий контроль','Литьё','Контроль качества','Термообработка']);
 const recordParts=key=>{
  const split=key.indexOf(':'),kind=key.slice(0,split),id=key.slice(split+1);
  if(!has(kinds,kind)||!id||id.length>256||(!/^[a-z0-9-]+$/.test(id)&&kind!=='term'))return null;
  return {kind,id,href:kinds[kind][0]+encodeURIComponent(id)};
 };
 let pendingIndex;
 function loadIndex(){
  if(!pendingIndex)pendingIndex=fetch(new URL('knowledge/navigation-index.json',assetBase))
   .then(r=>{if(!r.ok)throw Error('navigation index');return r.json()})
   .then(x=>{if(x.version!==1||!x.records||typeof x.records!=='object')throw Error('navigation index version');return x.records})
   .catch(err=>{pendingIndex=null;throw err});
  return pendingIndex;
 }
 function activeAnchor(page){
  let hash='';try{hash=decodeURIComponent(location.hash.slice(1));}catch{}
  if((page==='processes.html'||page==='materials.html')&&hash){
   const el=document.getElementById(hash);
   return el?.dataset.navigationRecord?el:null;
  }
  if(page==='index.html'){
   const el=document.querySelector('#modalOverlay.active #modalContent[data-navigation-record]');
   if(el)return el;
  }
  if(page==='dictionary.html'){
   const q=document.getElementById('searchInput')?.value.trim();
   if(q)return [...document.querySelectorAll('#dictionaryGrid [data-navigation-record]')].find(el=>el.dataset.navigationRecord==='term:'+q)||null;
  }
  const el=hash&&document.getElementById(hash);
  return el instanceof HTMLElement&&el.closest('main')?el:null;
 }
 function init(){
 if(document.getElementById('context-nav'))return;
 const page=current(),contexts=related(page);
 if(!contexts.length){document.documentElement.dataset.contextNavMissing='';return;}
 const requested=new URLSearchParams(location.search).get('navctx');
 const group=contexts.find(g=>groupIds[groups.indexOf(g)]===requested)||primary.get(page)||contexts[0];
 const style=document.createElement('style');style.textContent='#context-nav{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem;padding:.65rem 0;margin:0 0 1rem;border-bottom:1px solid var(--rule,#777);font:inherit;position:relative;z-index:12}#context-nav a,#context-nav summary{color:inherit;overflow-wrap:anywhere}#context-nav details{position:relative}#context-nav summary{cursor:pointer;padding:.3rem .45rem;border-radius:.3rem;list-style:none}#context-nav summary::after{content:" ▾"}#context-nav summary:focus-visible,#context-nav a:focus-visible{outline:2px solid currentColor;outline-offset:2px}#context-nav .crumb-menu{position:absolute;top:100%;left:0;min-width:13rem;max-width:min(80vw,24rem);padding:.4rem;background:var(--panel,Canvas);color:var(--ink,CanvasText);border:1px solid var(--rule,#777);border-radius:.45rem;box-shadow:0 6px 20px #0003;z-index:20}#context-nav .crumb-menu a{display:block;padding:.5rem;text-decoration:none}#context-nav .crumb-menu a:hover,#context-nav .crumb-menu a:focus-visible{background:var(--rule,#8883)}#context-nav .crumb-current{font-weight:650}#context-nav .crumb-history{margin-inline-start:auto}';style.textContent+='@media(max-width:600px){#context-nav .crumb-menu{position:static;min-width:0;max-width:100%;box-shadow:none}#context-nav details[open]{flex-basis:100%}#context-nav .crumb-history{margin-inline-start:0}}';style.textContent+='#context-nav .context-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.35rem}#context-nav .context-grid>div{grid-column:1/-1}#context-nav .context-grid>a{border:1px solid var(--rule,#777);border-radius:.35rem}#context-nav .crumb-menu button{font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:.3rem;padding:.35rem;margin-bottom:.35rem}';document.head.append(style);
 const nav=document.createElement('nav');nav.id='context-nav';nav.setAttribute('aria-label','Путь по сайту');
 const crumbs=document.createElement('div');crumbs.className='crumbs';
 const disclosure=document.createElement('details');disclosure.className='crumb-compact';
 const heading=document.createElement('summary');
 const headingLabel=document.createElement('span');headingLabel.textContent='Путь: '+pages.get(page);heading.append(headingLabel);
 disclosure.append(heading);
 style.textContent+='#context-nav .crumbs{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem;width:100%}'+
 '@media(max-width:860px){#context-nav{box-sizing:border-box;display:block;height:var(--eng-context-row-height,54px);padding:0;margin:0;border-bottom:0}'+
 '#context-nav .crumb-compact>summary{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;height:44px;padding:.3rem .55rem;border:1px solid var(--card-border,#777)}'+
 '#context-nav .crumb-compact>summary>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
 '#context-nav .crumb-compact>summary::after{content:"▾";flex:none;margin-inline-start:.5rem}'+
 '#context-nav .crumb-compact>.crumbs{display:block;position:absolute;inset:44px 0 auto;z-index:20;box-sizing:border-box;max-height:min(65vh,30rem);overflow:auto;padding:.45rem;background:var(--card-bg,Canvas);color:var(--card-text,CanvasText);border:1px solid var(--card-border,#777);border-radius:.45rem}'+
 '#context-nav .crumbs>span[aria-hidden]{display:none}'+
 '#context-nav .crumbs>.crumb-current{display:block;padding:.3rem .45rem}'+
 '#context-nav .crumbs .crumb-menu{position:static;width:auto!important;min-width:0;max-width:100%;box-shadow:none}}';
 const link=(href,label)=>{const a=document.createElement('a');a.href=href;a.textContent=label;return a};
 const sep=()=>{const s=document.createElement('span');s.textContent='›';s.setAttribute('aria-hidden','true');crumbs.append(s)};
 const hoverMenu=window.matchMedia('(min-width:861px)');
 function menu(label,items,cls=''){
  const d=document.createElement('details');d.className=cls;
  const summary=document.createElement('summary');summary.textContent=label;
  const box=document.createElement('div');box.className='crumb-menu';
  for(const [href,name] of items){
   const a=link(href,name);if(href.split('?')[0]===page)a.setAttribute('aria-current','page');box.append(a);
  }
  d.append(summary,box);crumbs.append(d);
  let hoverOpened=false,openTimer,closeTimer;
  const placePanel=()=>{
   box.style.removeProperty('--crumb-offset');
   if(!hoverMenu.matches)return;
   const panel=box.getBoundingClientRect(),limits=nav.getBoundingClientRect();
   const shift=Math.min(0,limits.right-panel.right);
   if(shift<0)box.style.setProperty('--crumb-offset',Math.ceil(Math.max(shift,limits.left-panel.left))+'px');
  };
  d.addEventListener('toggle',()=>{
   if(d.open){crumbs.querySelectorAll('details[open]').forEach(other=>{if(other!==d)other.open=false});placePanel();}
   else hoverOpened=false;
  });
  d.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse'||!hoverMenu.matches)return;
   clearTimeout(closeTimer);
   if(!d.open)openTimer=setTimeout(()=>{if(!d.open){hoverOpened=true;d.open=true;}},110);
  });
  d.addEventListener('pointerleave',e=>{
   if(e.pointerType!=='mouse')return;
   clearTimeout(openTimer);
   if(hoverOpened)closeTimer=setTimeout(()=>{if(!d.contains(document.activeElement)){hoverOpened=false;d.open=false;}},170);
  });
  summary.addEventListener('click',e=>{
   clearTimeout(openTimer);clearTimeout(closeTimer);
   if(d.open&&hoverOpened&&e.detail>0){e.preventDefault();hoverOpened=false;}
  });
  nav.addEventListener('enjigirling:nav-resize',()=>{if(d.open)placePanel();});
  return d;
 }
 menu('ENJIGIRLING',groups.filter(g=>g[1]).map(g=>[contextUrl(g[1],g),g[0]]));sep();menu(group[0],group[2].map(([url,name])=>[contextUrl(url,group),name]));sep();const label=document.createElement('span');label.className='crumb-current';label.setAttribute('aria-current','page');label.textContent=pages.get(page);crumbs.append(label);
 if(contexts.length>1)menu('Другие контексты',contexts.map(g=>[contextUrl(page,g)+location.hash,g[0]]));
 const neighbors=new Map();
 for(const pair of pagePairs)if(pair.includes(page)){
  const url=pair.find(x=>x!==page),target=primary.get(url);
  if(target)neighbors.set(url,[contextUrl(url,target),pages.get(url)+' · '+target[0]]);
 }
 for(const g of contexts)for(const [url,name] of g[2])if(url!==page&&!neighbors.has(url))neighbors.set(url,[contextUrl(url,g),name+' · '+g[0]]);
 if(neighbors.size){
 const map=menu('Карта связей',[...neighbors.values()]);
 const panel=map.querySelector('.crumb-menu');
 panel.style.width='min(32rem,80vw)';
 const toolbar=document.createElement('div');const switcher=document.createElement('button');switcher.type='button';switcher.textContent='Сетка / список';switcher.setAttribute('aria-pressed','false');toolbar.append(switcher);panel.prepend(toolbar);
 switcher.addEventListener('click',()=>{const grid=panel.classList.toggle('context-grid');switcher.setAttribute('aria-pressed',String(grid));});
 }

 const panelCss='.record-route{margin:.65rem 0;padding:.6rem .75rem;border:1px solid var(--card-border,#777);border-radius:.5rem;overflow-wrap:anywhere;min-width:0}.record-route summary{cursor:pointer;min-height:44px;display:list-item;padding:.55rem 0}.record-route ul{margin:.45rem 0;padding-inline-start:1.35rem}.record-route li{margin:.3rem 0}.record-route a{overflow-wrap:anywhere}.record-route a:focus-visible,.record-route summary:focus-visible{outline:2px solid currentColor;outline-offset:3px}.record-route .record-path{margin:.25rem 0}';
 style.textContent+=panelCss;
 function recordPanel(host){
  const key=host.dataset.navigationRecord||'',parts=recordParts(key);
  if(!parts||host.querySelector(':scope > .record-route')||(parts.kind==='term'&&!knownTermLinks.has(parts.id)&&host!==activeAnchor(page)))return;
  const title=host.querySelector('h2,h3');
  if(!title)return;
  const details=document.createElement('details');details.className='record-route';
  const summary=document.createElement('summary');summary.textContent='Путь и связи';
  const trail=document.createElement('p');trail.className='record-path';
  const section=parts.href.split(/[?#]/)[0],kind=kinds[parts.kind];
  trail.append(kind[2]+' › ',link(section,kind[3]),' › ',title.textContent.trim());
  const self=document.createElement('p');self.append(link(parts.href,'Постоянная ссылка на карточку'));
  const relatedBlock=document.createElement('div');relatedBlock.setAttribute('aria-live','polite');
  details.append(summary,trail,self,relatedBlock);
  let loaded=false;
  async function renderLinks(){
   if(!details.open||loaded)return;
   loaded=true;relatedBlock.textContent='Загружаем связи…';
   try{
    const index=await loadIndex(),refs=has(index,key)&&Array.isArray(index[key]?.[1])?index[key][1]:[];
    const title=document.createElement('p');title.textContent='Пометки справочника о связях не подтверждают применимость материала или метода.';
    const list=document.createElement('ul');
    for(const ref of refs){
     if(typeof ref!=='string'||!has(index,ref))continue;
     const target=recordParts(ref),name=index[ref]?.[0];
     if(!target||typeof name!=='string')continue;
     const row=document.createElement('li');row.append(link(target.href,name),' · '+kinds[target.kind][1]);list.append(row);
    }
    relatedBlock.replaceChildren(list.childElementCount?title:'Прямых связей в справочнике ещё нет.');
    if(list.childElementCount)relatedBlock.append(list);
   }catch{
    loaded=false;
    const retry=document.createElement('button');retry.type='button';retry.textContent='Повторить';
    retry.addEventListener('click',renderLinks,{once:true});
    relatedBlock.replaceChildren('Связи не загрузились. ',retry);
   }
  }
  details.addEventListener('toggle',renderLinks);
  const modalHeader=host.id==='modalContent'?host.querySelector(':scope > .modal-header'):null;
  (modalHeader||title).after(details);
 }
 function syncRecords(){
  const target=activeAnchor(page);
  const title=target?.querySelector('h1,h2,h3')||((target?.matches('h1,h2,h3'))?target:null);
  const name=title?.textContent.trim();
  label.textContent=name?pages.get(page)+' › '+name:pages.get(page);
  headingLabel.textContent='Путь: '+(name||pages.get(page));
  if(page==='processes.html'||page==='materials.html'){
   const grid=document.getElementById(page==='processes.html'?'processGrid':'materialGrid');
   grid?.querySelectorAll('[data-navigation-record]').forEach(recordPanel);
  }else if(target?.dataset.navigationRecord)recordPanel(target);
 }
 window.addEventListener('hashchange',syncRecords);
 document.addEventListener('enjigirling:records-rendered',syncRecords);
 syncRecords();

 let history=[];try{const raw=JSON.parse(sessionStorage.getItem('enjigirling:nav-history:v1')||'[]');history=Array.isArray(raw)?raw.filter(x=>typeof x==='string'&&pages.has(x)).slice(-12):[];if(history.at(-1)!==page)history.push(page);history=history.slice(-12);sessionStorage.setItem('enjigirling:nav-history:v1',JSON.stringify(history))}catch{}
 if(history.length>1)menu('История',history.slice(0,-1).reverse().map(p=>[p,pages.get(p)]),'crumb-history');
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))nav.querySelectorAll('details').forEach(d=>d.open=false)});nav.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=crumbs.querySelector('details[open]')||nav.querySelector('details[open]');if(d){d.open=false;d.querySelector('summary').focus()}}});
 const main=document.querySelector('main');
 const inlineMenu=main?.querySelector(':scope > .site-nav-wrap');
 const readingHeader=document.querySelector('.public-masthead');
 const compact=window.matchMedia('(max-width: 860px)');
 const place=()=>{
   if(compact.matches){disclosure.append(crumbs);nav.append(disclosure);}
   else{disclosure.open=false;nav.append(crumbs);disclosure.remove();}
   if(readingHeader)readingHeader.append(nav);
   else if(inlineMenu)inlineMenu.after(nav);
   else (main||document.body).prepend(nav);
 };
 place();
 window.addEventListener('resize',()=>nav.dispatchEvent(new Event('enjigirling:nav-resize')),{passive:true});
 if(compact.addEventListener)compact.addEventListener('change',place);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
