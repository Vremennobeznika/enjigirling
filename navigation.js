/* Accessible compact navigation on narrow screens; preserves all nine links. */
(function(){
  'use strict';
  function init(){
    const nav=document.querySelector('nav.eng-tabs');
    if(!nav || nav.dataset.enhanced==='true') return;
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
 const groups=[
 ['Карьера','index.html',[['index.html','Профессии'],['compare.html','Сравнение'],['map.html','Обучение']]],
 ['Академия','academy-knowledge-map.html',[['academy-knowledge-map.html','Карта знаний'],['academy.html','Каталог задач'],['engineering-lessons.html','Вводный практикум'],['academy-preview.html','Об академии']]],
 ['Технологии','processes.html',[['processes.html','Процессы'],['materials.html','Материалы']]],
 ['Инструменты','calculator.html',[['calculator.html','Калькуляторы'],['calculator-atlas.html','Атлас расчётов'],['measurement-lab.html','Измерительная лаборатория']]],
 ['База знаний','dictionary.html',[['dictionary.html','Словарь']]],
 ['Лаборатории','robotics.html',[['robotics.html','Робототехника'],['coding.html','Кодинг'],['ai.html','Для ИИ'],['ai-training.html','Обучение ИИ'],['iishnitsa.html','ИИШНИЦА']]],
 ['Сообщество','calendar.html',[['calendar.html','Календарь'],['lineage2.html','Lineage II'],['resources.html','Ресурсы']]]
 ];
 const pages=new Map(groups.flatMap(g=>g[2]));
 // Secondary memberships are editorial, not inferred similarity.
 const memberships=[["engineering-lessons.html","Инструменты"],["measurement-lab.html","Академия"],["dictionary.html","Академия"],["calculator.html","Технологии"],["materials.html","База знаний"],["processes.html","База знаний"],["robotics.html","Технологии"],["map.html","Академия"]];
 for(const [url,name] of memberships){const target=groups.find(g=>g[0]===name);if(target&&pages.has(url)&&!target[2].some(p=>p[0]===url))target[2].push([url,pages.get(url)]);}
 const groupIds=['career','academy','technology','tools','knowledge','labs','community'];
 const primary=new Map();for(const [url] of pages){const secondary=new Set(memberships.filter(m=>m[0]===url).map(m=>m[1]));primary.set(url,groups.find(g=>g[2].some(p=>p[0]===url)&&!secondary.has(g[0])));}
 const related=(page)=>groups.filter(g=>g[2].some(p=>p[0]===page));
 const contextUrl=(url,g)=>url+'?navctx='+encodeURIComponent(groupIds[groups.indexOf(g)]);
 const current=()=>location.pathname.split('/').pop()||'index.html';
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
 function menu(label,items,cls=''){const d=document.createElement('details');d.className=cls;const s=document.createElement('summary');s.textContent=label;const box=document.createElement('div');box.className='crumb-menu';for(const [href,name] of items){const a=link(href,name);if(href.split('?')[0]===page)a.setAttribute('aria-current','page');box.append(a)}d.append(s,box);crumbs.append(d);d.addEventListener('toggle',()=>{if(d.open)crumbs.querySelectorAll('details').forEach(other=>{if(other!==d)other.open=false})});d.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!d.open)d.open=true});d.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!d.contains(document.activeElement))d.open=false});return d}
 menu('ENJIGIRLING',groups.map(g=>[contextUrl(g[1],g),g[0]]));sep();menu(group[0],group[2].map(([url,name])=>[contextUrl(url,group),name]));sep();const label=document.createElement('span');label.className='crumb-current';label.setAttribute('aria-current','page');label.textContent=pages.get(page);crumbs.append(label);
 if(contexts.length>1)menu('Другие контексты',contexts.map(g=>[contextUrl(page,g)+location.hash,g[0]]));
 const neighbors=new Map();for(const g of contexts)for(const [url,name] of g[2])if(url!==page&&!neighbors.has(url))neighbors.set(url,[contextUrl(url,g),name+' · '+g[0]]);
 if(neighbors.size){
 const map=menu('Карта связей',[...neighbors.values()]);
 const panel=map.querySelector('.crumb-menu');
 panel.style.width='min(32rem,80vw)';
 const toolbar=document.createElement('div');const switcher=document.createElement('button');switcher.type='button';switcher.textContent='Сетка / список';switcher.setAttribute('aria-pressed','false');toolbar.append(switcher);panel.prepend(toolbar);
 switcher.addEventListener('click',()=>{const grid=panel.classList.toggle('context-grid');switcher.setAttribute('aria-pressed',String(grid));});
 }

 let history=[];try{const raw=JSON.parse(sessionStorage.getItem('enjigirling:nav-history:v1')||'[]');history=Array.isArray(raw)?raw.filter(x=>typeof x==='string'&&pages.has(x)).slice(-12):[];if(history.at(-1)!==page)history.push(page);history=history.slice(-12);sessionStorage.setItem('enjigirling:nav-history:v1',JSON.stringify(history))}catch{}
 if(history.length>1)menu('История',history.slice(0,-1).reverse().map(p=>[p,pages.get(p)]),'crumb-history');
 document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))nav.querySelectorAll('details').forEach(d=>d.open=false)});nav.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=crumbs.querySelector('details[open]')||nav.querySelector('details[open]');if(d){d.open=false;d.querySelector('summary').focus()}}});
 const main=document.querySelector('main');
 const inlineMenu=main?.querySelector(':scope > .site-nav-wrap');
 const compact=window.matchMedia('(max-width: 860px)');
 const place=()=>{
   if(compact.matches){
     disclosure.append(crumbs);nav.append(disclosure);
     if(inlineMenu)inlineMenu.after(nav);
     else (main||document.body).prepend(nav);
   }else{
     disclosure.open=false;nav.append(crumbs);disclosure.remove();
     (main||document.body).prepend(nav);
   }
 };
 place();
 if(compact.addEventListener)compact.addEventListener('change',place);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
