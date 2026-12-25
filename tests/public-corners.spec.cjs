const {test,expect}=require('@playwright/test');
const fs=require('node:fs'),path=require('node:path');
const routes=[...fs.readdirSync(path.join(__dirname,'..')).filter(p=>p.endsWith('.html')).sort(),'articles/utopia-math-analysis.html'];
const selectors=[
 '.site-topbar .theme-toggle','.footer-btn','.learning-path-card','.learning-path-links a','.atlas-card','.eng-card',
 '.holiday-card','.prof-chip','.month-btn','.global-search','#globalSearch','.estimate-panel','.estimate-scroll',
 '.editor-section','.lesson','.public-reading .metric','.public-reading .action','.education-card','.education-kind',
 '.coding-topic','.measurement-spec','.instrument-card','.ai-hub-card','.robotics-panel','main select',
 'main textarea','main input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=hidden])'
];
const verify=async(page,selector)=>{
 const route=new URL(page.url()).pathname;
 const expected=/^\/(academy[^/]*|404|articles\/utopia-math-analysis)\.html$/.test(route)?'8px':'5px';
 const off=await page.locator(selector).evaluateAll((nodes,expected)=>nodes.filter(n=>n.getBoundingClientRect().width).map(n=>{
  const c=getComputedStyle(n);
  return [n.tagName,n.className,c.borderTopLeftRadius,c.borderTopRightRadius,c.borderBottomLeftRadius,c.borderBottomRightRadius];
 }).filter(n=>n.slice(2).some(r=>r!==expected)),expected);
 expect(off).toEqual([]);
};
for(const width of [390,1366])for(const theme of ['dark','light']){
 test(`one public corner radius at ${width}px / ${theme}`,async({page})=>{
  test.setTimeout(100_000);
  await page.setViewportSize({width,height:900});
  await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
  await page.route(u=>!['127.0.0.1','localhost'].includes(u.hostname),r=>r.abort());
  for(const name of routes){
   await test.step(name,async()=>{
    await page.goto('/'+name);
    if(name==='calculator-atlas.html')await expect(page).toHaveURL(/calculator\.html#calculatorCatalog$/);
    await expect(page.locator('.site-topbar .theme-toggle')).toBeVisible();
    await verify(page,selectors.join(','));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
   });
  }
  await page.goto('/index.html');
  await page.locator('.home-menu>summary').click();
  await verify(page,'.home-menu>summary,.site-nav-wrap a.eng-tab');
  await page.locator('.home-menu>summary').click();
  await page.locator('#professionsGrid .eng-card').first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await verify(page,'.modal,.modal button,.modal .info-item');
 });
}
