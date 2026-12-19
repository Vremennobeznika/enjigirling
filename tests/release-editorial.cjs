const fs=require('node:fs');
const assert=require('node:assert/strict');
const base='https://vremennobeznika.github.io/enjigirling/';
const pages=['index','calendar','resources','dictionary','map','calculator','compare','processes','materials'];
const preview='social-preview.webp';
assert.ok(fs.existsSync(preview)&&fs.statSync(preview).size>=10000,'public social preview image is missing or empty');
function attr(html,name,kind='property'){
 const pattern=new RegExp('<meta\\s+'+kind+'="'+name+'"\\s+content="([^"]+)"','i');
 const match=html.match(pattern);
 assert.ok(match,'missing '+kind+'='+name);
 assert.equal([...html.matchAll(new RegExp('<meta\\s+'+kind+'="'+name+'"','gi'))].length,1,'duplicate '+name);
 return match[1];
}
for(const page of pages){
 const html=fs.readFileSync(page+'.html','utf8');
 const charset=html.match(/<meta\s+charset=["'][^"']+["']\s*\/?>/i);
 assert.ok(charset&&Buffer.byteLength(html.slice(0,charset.index))<=512,page+': charset must precede long social metadata');
 const title=html.match(/<title>([^<]+)<\/title>/i)?.[1];
 const canonical=html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
 assert.ok(title&&canonical,page+': missing title or canonical URL');
 assert.ok(attr(html,'og:title').replace(/&amp;/g,'&')===title,page+': social title differs');
 assert.equal(attr(html,'og:url'),canonical,page+': social canonical differs');
 assert.equal(attr(html,'og:locale'),'ru_RU');
 assert.equal(attr(html,'og:image'),base+preview);
 assert.equal(attr(html,'twitter:image','name'),base+preview);
 assert.equal(attr(html,'twitter:card','name'),'summary_large_image');
 assert.match(attr(html,'og:description'),/инженер|Инженер|калькулятор|Калькулятор|сообщест|материал|технолог|професс|справочник|информац|образован|календар|журнал/i,page+': empty/generic social description');
 assert.equal(attr(html,'author','name'),'Редакция ENJIGIRLING');
 assert.ok(!/name="robots"\s+content="noindex"/i.test(html),page+': accidentally blocked indexing');
}
const sitemap=fs.readFileSync('sitemap.xml','utf8');
for(const [page,kind] of [['document-builder.html',/документ/i],['estimate-reference.html',/расчёт/i]]){
 const head=fs.readFileSync(page,'utf8').split('</head>',1)[0];
 assert.match(attr(head,'description','name'),kind,page+': description must describe the page');
 const canonicals=[...head.matchAll(/<link rel="canonical" href="([^"]+)"/ig)].map(m=>m[1]);
 assert.deepEqual(canonicals,[base+page],page+': expected a single self-canonical URL');
 assert.doesNotMatch(head,/<meta name="robots"[^>]*noindex/i,page+': public page must not be excluded');
 assert.ok(sitemap.includes('<loc>'+base+page+'</loc>'),page+': sitemap missing canonical URL');
}
const legacy=fs.readFileSync('estimate-matrix.html','utf8');
assert.match(legacy,/<meta name="robots" content="noindex,follow">/);
assert.match(legacy,/url=document-builder\.html#estimateSection/);
assert.ok(!sitemap.includes('<loc>'+base+'estimate-matrix.html</loc>'),'old bookmark must not be indexed as a second tool');
const home=fs.readFileSync('index.html','utf8');
assert.match(home,/>210 процессов<\/a>/,'homepage process count outdated');
assert.match(home,/>172 материала<\/a>/,'homepage material count outdated');
assert.doesNotMatch(home,/>12 процессов<\/a>|>12 групп материалов<\/a>/,'legacy catalog statistics');
const retired=/https?:\/\/(?:(?:web\.)?tribute\.tg|t\.me\/(?:s\/)?enjigirling(?=[^a-z\d_]|$))/i;
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{
 if(e.name.startsWith('.')||['node_modules','vendor','tests','audit','runtime','visual-diff','test-results','playwright-report'].includes(e.name))return [];
 const p=dir+'/'+e.name;
 return e.isDirectory()?walk(p):e.name.endsWith('.html')?[p]:[];
});
for(const p of [...walk('.'),'site-shell.js'])assert.doesNotMatch(fs.readFileSync(p,'utf8'),retired,'retired destination in '+p);
for(const label of ['Канал редакции в Telegram','Исходный код и история изменений','Предпубликационный аудит источников'])
 assert.ok(!home.includes(label),'retired editorial link: '+label);
assert.match(home,/cons_doc_LAW_34683\/e76d6076/,'precise labor code article link missing');
const calc=fs.readFileSync('calculator.html','utf8');
for(const url of ['www.modbus.org/introduction-to-modbus','docs.nvidia.com/cuda/cuda-math-api/','www.ni.com/docs/en-US/bundle/flexlogger/page/scaling-electrical-values.html','www.iso.org/standard/54497.html','web.mit.edu/2.810/'])
 assert.ok(calc.includes(url),'missing source adjacent to calculator '+url);
assert.ok(fs.existsSync('audit/release-engineering-and-links-2026-10-25.md'),'release evidence matrix missing');
console.log('PASS release editorial: 9 social/author heads, screenshot, current counts, calculator sources and audit');
