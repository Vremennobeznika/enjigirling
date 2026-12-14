/* Generate the same primary navigation as plain HTML for every public reference page. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const groups = [
 ['Карьера', [['index.html','Профессии'],['compare.html','Сравнение'],['map.html','Обучение']]],
 ['Технологии', [['processes.html','Процессы'],['materials.html','Материалы']]],
 ['Инструменты', [['calculator.html','Калькуляторы инженера'],['document-builder.html','Документы']]],
 ['База знаний', [['dictionary.html','Словарь инженера']]],
 ['Сообщество', [['calendar.html','Календарь праздников'],['lineage2.html','Lineage II — игровая помощь'],['resources.html','Ресурсы сообщества','18+']]],
 ['Лаборатории', [['robotics.html','Робототехника'],['coding.html','Кодинг'],['ai.html','Для ИИ'],['iishnitsa.html','ИИШНИЦА']]],
];
const pages = [
 'index.html','compare.html','map.html','processes.html','materials.html','calculator.html',
 'document-builder.html','dictionary.html','calendar.html','lineage2.html','resources.html',
 'robotics.html','coding.html','ai.html','iishnitsa.html','ai-training.html','calculator-atlas.html',
 'measurement-lab.html','source-access.html','estimate-reference.html','academy.html',
 'academy-knowledge-map.html','academy-preview.html','engineering-lessons.html',
 'articles/utopia-math-analysis.html',
];
const region = /<!-- primary-menu:start -->[\s\S]*?<!-- primary-menu:end -->/g;
const sectionParents = {'measurement-lab.html':'map.html','calculator-atlas.html':'calculator.html'};
function render(page) {
 const base = '../'.repeat(page.split('/').length - 1);
 const selected = sectionParents[page] || page;
 const rows = groups.map(([name, links]) => [
   '<div class="nav-cluster" role="group" aria-label="'+name+'">',
   '<span class="nav-cluster-title" aria-hidden="true">'+name+'</span>',
   ...links.map(([href,label,badge]) => '<a href="'+base+href+'" class="eng-tab'+(selected===href?' active" aria-current="'+(page===href?'page':'location')+'"':'"')+'>'+label+(badge?'<span class="age-badge">'+badge+'</span>':'')+'</a>'),
   '</div>',
 ].join('\n'));
 return '<!-- primary-menu:start -->\n<details class="site-nav-wrap unified-menu'+(page==='index.html'?' home-menu':'')+'"><summary>Все разделы</summary>\n<nav id="site-main-navigation" class="eng-tabs" aria-label="Основная навигация">\n'+rows.join('\n')+'\n</nav></details>\n<!-- primary-menu:end -->';
}
if(require.main===module){
 let errors=0;
 for(const page of pages){
   const file=path.join(root,page);
   const html=fs.readFileSync(file,'utf8');
   if([...html.matchAll(region)].length!==1){console.error(page+': expected exactly one primary menu');errors++;continue;}
   const next=html.replace(region,render(page));
   if(next===html)continue;
   if(process.argv.includes('--check')){console.error(page+': run node scripts/build-site-menu.cjs');errors++;}else fs.writeFileSync(file,next);
 }
 if(errors)process.exitCode=1;else console.log(pages.length+' pages use the same primary menu.');
}
module.exports={groups,pages,render};
