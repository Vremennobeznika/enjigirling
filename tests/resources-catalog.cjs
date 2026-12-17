const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
const src=fs.readFileSync('resources-data.js','utf8');
const ctx={};vm.runInNewContext(src+';globalThis.__items=resources;',ctx,{timeout:5000});
const items=JSON.parse(JSON.stringify(ctx.__items));
const types=new Map();const ids=new Set();const urls=new Set();
for(const item of items){
 assert.ok(item.id&&item.name&&item.desc&&item.type&&item.link,'incomplete resource entry');
 assert.ok(!ids.has(item.id),'duplicate resource id: '+item.id);ids.add(item.id);
 assert.ok(/^https?:\/\//.test(item.link),'invalid resource URL: '+item.link);
 const url=new URL(item.link);
 assert.ok(url.hostname.includes('.'),'URL missing valid host: '+item.link);
 assert.ok(!urls.has(url.href),'duplicate resource link: '+url.href);urls.add(url.href);
 types.set(item.type,(types.get(item.type)||0)+1);
}
assert.ok(items.length>=148,'resource catalog unexpectedly small');
assert.ok(types.get('Чаты в Telegram')>=12,'Telegram chat category unexpectedly shrank');
assert.equal(types.get('Дружественные каналы'),10,'curated friendly channels must remain unchanged');
assert.ok(types.get('Онлайн-измерения')>=12,'measurement resources unexpectedly shrank');
for(const cat of ['Журналы','Форумы','САПР и конструирование','Научные базы и справочники','Стандарты и метрология','Обучение и курсы'])assert.ok(types.get(cat)>=3,'missing category: '+cat);
for(const id of ['platform-cyberleninka','platform-elibrary'])assert.equal(items.find(x=>x.id===id).type,'Научные базы и справочники',id+' wrong group');
assert.ok(types.get('Журналы')>=48,'journals catalog too sparse');
const asuIds=['forum-inductive-automation','forum-proasutp','forum-asu-tp-community','forum-cyberforum','forum-delta-electronics'];
const relatedAsuForumIds=['forum-metrologu','forum-electronix','forum-robotics-se','forum-opennet'];
assert.equal(types.has('АСУ ТП'),false,'ASU TP must be a subsection within Forums, not a category');
for(const id of [...asuIds,...relatedAsuForumIds]){
 const item=items.find(item=>item.id===id);
 assert.ok(item&&item.type==='Форумы'&&item.topic==='АСУ ТП','forum not in ASU TP subsection: '+id);
}
assert.equal(items.filter(x=>x.type==='Форумы'&&x.topic==='АСУ ТП').length,17,'unexpected ASU TP subsection count');
const forumTopics={'АСУ ТП':17,'ЧПУ и металлообработка':5,'САПР и конструирование':9,'Электроника и микроконтроллеры':9,'ИТ и технологии':3,'Общая инженерия':3};
const forumItems=items.filter(x=>x.type==='Форумы');
assert.equal(forumItems.length,46,'unexpected forum catalog size');
const openCvForum=forumItems.find(x=>x.id==='forum-opencv');
assert.ok(openCvForum&&openCvForum.topic==='ИТ и технологии','OpenCV Forum is missing from IT and technology forums');
assert.equal(openCvForum.link,'https://forum.opencv.org/','OpenCV Forum must link to the forum homepage');
const newIds=['forum-owen','forum-plctalk','forum-mrplc','forum-control-com','forum-codesys','forum-rockwell','forum-plcforums','forum-krug2000','forum-cccp3d','forum-onshape','forum-freecad-official','forum-cxem','forum-promelec','forum-rlocman','forum-eham','forum-tehnari-electronics','forum-chipmaker','forum-lightburn','forum-meztool','forum-alfa-industry','forum-metalorezzka','forum-abok'];
for(const id of newIds)assert.ok(forumItems.some(x=>x.id===id),'missing researched forum: '+id);
const archived=JSON.parse(fs.readFileSync('audit/additional-resource-link-review-2026-10-27.json','utf8')).archived;
assert.equal(archived.length,7);
for(const entry of archived){assert.ok(entry.record.id&&entry.record.link&&entry.reason);assert.ok(!items.some(x=>x.id===entry.record.id),'unavailable record is still recommended');}
assert.ok(!items.some(x=>x.id==='tg-solidsovet'));
assert.match(items.find(x=>x.id==='tg-cadmeetup').desc,/Инженерное сообщество/);
assert.equal(items.find(x=>x.id==='forum-asu-tp-community').link,'https://asu-tp.su/forum/','ASU community should link to its forum');
assert.equal(items.find(x=>x.id==='forum-inductive-automation').link,'https://forum.inductiveautomation.com/','inactive automation forum replacement failed');
assert.equal(items.find(x=>x.id==='dev-grabcad').link,'https://grabcad.com/library','CAD resource should open model library, not marketing home');
// Code-hosting platforms moved to dedicated coding page; verified below.

for(const [topic,expected] of Object.entries(forumTopics))
 assert.equal(forumItems.filter(x=>x.topic===topic).length,expected,'wrong forum grouping: '+topic);
assert.ok(forumItems.every(x=>Object.hasOwn(forumTopics,x.topic)),'unclassified forum or unknown subsection');
assert.equal(types.has('Платформы для разработок'),false,'code and CAD still merged');
assert.equal(types.has('Разработка ПО'),false,'platforms leaked into engineering resources');
for(const id of ['dev-grabcad','dev-onshape','dev-freecad','cad-kompas','cad-nanocad','cad-tflex'])assert.equal(items.find(x=>x.id===id).type,'САПР и конструирование',id+' wrong category');
assert.ok(items.filter(x=>x.type==='Журналы' && x.topic).length>=48,'journal topics incomplete');
const html=fs.readFileSync('resources.html','utf8'),js=fs.readFileSync('resources.js','utf8');
for(const id of ['resourceSearch','resourceSort','resourceGridView','resourceListView','resourcesGrid','resourcesFilter','resourcesStatus','resourceReset','resourceShowMore'])assert.ok(html.includes('id="'+id+'"'),id+' UI missing');
assert.ok(js.includes('new Intl.Collator'),'alphabetical sorting missing');
assert.ok(html.includes('class="resource-secondary-controls"'),'toolbar left-alignment missing');
assert.ok(js.includes('resource-topic-header'),'journal topical grouping missing');
assert.ok(js.includes("type === 'Журналы' || type === 'Форумы'")&&js.includes("type === 'Форумы' ? forumTopics"),'forum subsection headings missing');
assert.ok(js.includes("forumTopics.indexOf(a.topic)-forumTopics.indexOf(b.topic)"),'forum category order missing');
assert.ok(js.includes("activeType === 'Форумы' ? 64"),'forum filter must show all forums without pagination');
const declared=js.match(/const forumTopics = \[([^\]]+)\]/);
assert.ok(declared,'forum headings configuration missing');
const forumOrder=[...declared[1].matchAll(/'([^']+)'/g)].map(x=>x[1]);
assert.deepEqual(forumOrder,['ЧПУ и металлообработка','САПР и конструирование','Электроника и микроконтроллеры','ИТ и технологии','Общая инженерия'],'forum order after ASU TP is incorrect');
assert.ok(js.includes('nextRendered')&&js.includes('more.addEventListener'),'progressive rendering missing');
assert.ok(js.includes('searchTimer = setTimeout'),'search debounce missing');
assert.ok(!/fonts\\.(?:googleapis|gstatic)\\.com/.test(html),'resource page must not require remote fonts');
assert.ok(Buffer.byteLength(js)<=11264,'resource controller exceeds lightweight 9 KB budget');
assert.ok(Buffer.byteLength(src)<=98304,'resource dataset exceeds lightweight 80 KiB budget');
assert.ok(!/<script[^>]*src=["']https?:/i.test(html),'external scripts are forbidden for resource directory');
assert.ok(html.indexOf('src="resources-data.js"')<html.indexOf('src="resources.js"'),'dataset must load before controller');
const code=fs.readFileSync('coding-data.js','utf8');
const codingContext={};vm.runInNewContext(code+';globalThis.__library=codingResources;',codingContext,{timeout:5000});
const aiLibrary=JSON.parse(JSON.stringify(codingContext.__library));
const platformContext={};vm.runInNewContext(code+';globalThis.__platforms=codingPlatforms;',platformContext,{timeout:5000});
const platforms=JSON.parse(JSON.stringify(platformContext.__platforms));
assert.equal(platforms.length,15,'15 code-hosting platforms required');
assert.ok(platforms.find(x=>x.id==='dev-hub-mos').desc.includes('размещения кода'),'Mos.Hub description lost');
for(const id of ['dev-github','dev-gitlab','dev-gitverse','dev-gitflic'])assert.equal(platforms.find(x=>x.id===id).type,'Разработка ПО',id+' wrong category');
assert.ok(platforms.every(x=>!items.some(y=>y.id===x.id)),'cross-catalog duplicate platform');
assert.equal(aiLibrary.length,25,'25 source documents required');
assert.equal(new Set(aiLibrary.map(x=>x.topic)).size,8,'8 topical groups needed');
assert.ok(aiLibrary.every(x=>/^(RU|EN|RU\/EN)$/.test(x.tags)),'language tags missing');
assert.ok(!items.some(x=>x.type==='Библиотека программирования для ИИ'),'coding library must not be mixed into community resources');
const codingHtml=fs.readFileSync('coding.html','utf8');
for(const file of ['ai-llm-guide.pdf','ai-qa-engineering.pdf','ai-library-documents.zip'])assert.ok(codingHtml.includes('href="downloads/'+file+'"'),'Missing PDF link '+file);
assert.ok(codingHtml.includes('src="coding-data.js"')&&codingHtml.includes('src="coding.js"'),'independent coding library broken');
assert.ok(!html.includes('id="ai-library"')&&!html.includes('ai-llm-guide.pdf'),'community resources must not duplicate coding files');
const hub=fs.readFileSync('ai.html','utf8');
assert.ok(hub.includes('knowledge/sections/all.md'),'complete AI export absent');
for(const filename of ['knowledge/sections/ai-code-library.md','knowledge/ai-code-library-links.txt'])assert.ok(fs.existsSync(filename),'AI library export missing: '+filename);
// Regression: compare the canonical source with the regenerated public AI export.
// A deleted resource must never survive only in a stale 182-record export.
const publishedResources=JSON.parse(fs.readFileSync('knowledge/sections/resources.json','utf8'));
const canonicalIds=items.map(item=>item.id);
const exportedIds=publishedResources.records.map(item=>item.id);
assert.equal(new Set(canonicalIds).size,canonicalIds.length,'duplicate canonical resource IDs');
assert.equal(new Set(exportedIds).size,exportedIds.length,'duplicate exported resource IDs');
assert.equal(publishedResources.recordsCount,canonicalIds.length,'AI export resource count is stale');
assert.deepEqual([...exportedIds].sort(),[...canonicalIds].sort(),'AI export missing or retaining deleted resource IDs');
const resourceMarkdown=fs.readFileSync('knowledge/sections/resources.md','utf8');
assert.ok(resourceMarkdown.includes('Полные записи справочника ('+canonicalIds.length+' записей/групп)'),'Markdown count is stale');
assert.ok(!canonicalIds.includes('fr-popyachsa'),'previously intentionally removed Popyachechnaya resource was reintroduced');
console.log('PASS: '+items.length+' engineering resources; 25 standalone coding sources; no duplicate directory entries');
