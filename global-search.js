/* The home page stays lightweight until a visitor actually searches the entire atlas. */
(function(){
'use strict';
const input=document.getElementById('globalSearch');
const results=document.getElementById('globalSearchResults');
const status=document.getElementById('globalSearchStatus');
if(!input||!results||!status)return;

const normalize=s=>String(s||'').toLocaleLowerCase('ru-RU').replace(/ё/g,'е');
const types=['Профессия','Материал','Процесс','Термин'];
let items=null;
let pending=null;
let lastSearch=0;

function loadScript(src,ready){
  if(ready())return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=src;
    script.onload=()=>{
      if(ready())resolve();
      else {script.remove();reject(new Error('Данные не инициализированы: '+src));}
    };
    script.onerror=()=>{script.remove();reject(new Error('Не удалось загрузить '+src));};
    document.head.appendChild(script);
  });
}
function buildIndex(){
  return [
    ...(window.professionsData||[]).map(x=>({type:'Профессия',title:x.title,detail:x.shortDesc,url:'index.html#profession='+encodeURIComponent(x.id)})),
    ...(window.engineeringMaterials||[]).map(x=>({type:'Материал',title:x.name,detail:x.family+' '+x.detail,url:'materials.html#'+encodeURIComponent(x.id)})),
    ...(window.engineeringProcesses||[]).map(x=>({type:'Процесс',title:x.name,detail:x.description,url:'processes.html#'+encodeURIComponent(x.id)})),
    ...(typeof dictionary!=='undefined'?dictionary:[]).map(x=>({type:'Термин',title:x.term,detail:x.def,url:'dictionary.html?q='+encodeURIComponent(x.term)}))
  ].map(item=>({...item,normalizedTitle:normalize(item.title),searchText:normalize(item.title+' '+item.detail)}));
}
function ensureIndex(){
  if(items)return Promise.resolve(items);
  if(!pending){
    // Independent catalogs download in parallel but are indexed just once.
    pending=Promise.all([
      loadScript('materials-data.js',()=>Array.isArray(window.engineeringMaterials)),
      loadScript('processes-data.js',()=>Array.isArray(window.engineeringProcesses)),
      loadScript('dictionary-data.js',()=>typeof dictionary!=='undefined'&&Array.isArray(dictionary))
    ]).then(()=>{items=buildIndex();return items;}).catch(error=>{pending=null;throw error;});
  }
  return pending;
}
function render(q){
  const groups=new Map(types.map(type=>[type,[]]));
  let total=0;
  for(const item of items){
    if(!item.searchText.includes(q))continue;
    total++;
    const group=groups.get(item.type);
    if(group.length<5)group.push(item);
    else if(item.normalizedTitle.startsWith(q)&&!group.every(x=>x.normalizedTitle.startsWith(q))){
      group.splice(group.findIndex(x=>!x.normalizedTitle.startsWith(q)),1,item);
    }
  }
  const matches=types.flatMap(type=>groups.get(type).sort((a,b)=>Number(b.normalizedTitle.startsWith(q))-Number(a.normalizedTitle.startsWith(q))));
  status.textContent=total?'Найдено: '+total+'. Показано: '+matches.length+(total>matches.length?' (не более пяти на категорию)':''):'Ничего не найдено.';
  results.hidden=false;
  let previousType;
  for(const item of matches){
    if(previousType!==item.type){
      const heading=document.createElement('h3');
      heading.textContent=item.type+' · '+groups.get(item.type).length;
      results.append(heading);
      previousType=item.type;
    }
    const a=document.createElement('a');a.href=item.url;a.className='global-result';
    const kind=document.createElement('small');kind.textContent=item.type;
    const name=document.createElement('strong');name.textContent=item.title;
    const detail=document.createElement('span');detail.textContent=item.detail;
    a.append(kind,name,detail);results.append(a);
  }
}
async function search(){
  const searchId=++lastSearch;
  const q=normalize(input.value.trim());
  results.replaceChildren();
  if(q.length<2){status.textContent='Введите минимум 2 символа.';results.hidden=true;return;}
  if(!items){
    status.textContent='Загружаем справочники для поиска…';
    results.hidden=true;
    try{await ensureIndex();}
    catch(error){
      if(searchId===lastSearch)status.textContent='Не удалось загрузить справочники. Проверьте соединение и повторите поиск.';
      return;
    }
    if(searchId!==lastSearch)return;
  }
  render(q);
}
// Store the query on this history entry, not in the URL or across tabs.
const queryStateKey='enjigirlingGlobalSearch';
function savedQuery(){
  const state=history.state;
  return state&&typeof state[queryStateKey]==='string'?state[queryStateKey]:'';
}
function rememberQuery(value){
  if(savedQuery()===value)return;
  try{
    history.replaceState({...history.state,[queryStateKey]:value},'');
  }catch(error){/* Search still works if the browser blocks history writes. */}
}
results.addEventListener('click',e=>{
  if(e.target.closest('a.global-result')&&!e.defaultPrevented&&e.button===0&&
     !e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)rememberQuery(input.value);
});
function searchFromInput(){
  // An edited or cleared query must not resurrect the previous result list.
  if(savedQuery()!==input.value)rememberQuery('');
  search();
}
input.addEventListener('input',searchFromInput);
input.addEventListener('keydown',e=>{if(e.key==='Escape'){input.value='';searchFromInput();}});
const initialQuery=savedQuery();
if(initialQuery)input.value=initialQuery;
search();
window.addEventListener('pageshow',()=>{
  // The browser can restore form values after the script runs or after pageshow.
  // Wait one task, and do not replace a query the visitor has started editing.
  const searchId=lastSearch;
  setTimeout(()=>{
    const query=savedQuery();
    if(searchId===lastSearch&&query&&input.value!==query){input.value=query;search();}
  },0);
});
})();
