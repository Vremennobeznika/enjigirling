const {test,expect}=require("@playwright/test");
for(const width of [320,390,1366])test("consistent Documents typography, contained workbook and both themes at "+width+"px",async({page})=>{
 await page.route(url=>url.hostname!=="127.0.0.1",r=>r.abort());
 await page.setViewportSize({width,height:820});
 await page.goto("/document-builder.html");
 await page.locator("#task").fill("экс");await page.locator("#task").press("Enter");
 await page.locator("#bookFormat > summary").click();
 for(let i=0;i<2;i++){
  const result=await page.evaluate(()=>{
   const root=document.querySelector("#documentBuilder"),g=document.querySelector("#bookGrid"),pane=document.querySelector("#tableEditor"),ref=getComputedStyle(root).fontFamily;
   const selectors=["h1","#task","#bookMode","#bookAddRows","#bookGrid th","#bookGrid input","#bookName","#bookNumber","#bookRange","#bookFormat > summary","#tableName","#tableTextOnly","#files","#source"];
   const fonts=selectors.map(s=>[s,getComputedStyle(document.querySelector(s)).fontFamily]).filter(([,f])=>f!==ref);
   return {fonts,width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,grid:g.getBoundingClientRect().width,pane:pane.getBoundingClientRect().width,cell:g.querySelector("td").getBoundingClientRect().width,editor:g.querySelector("td input").getBoundingClientRect().width};
  });
  expect(result.fonts).toEqual([]);
  expect(result.scroll).toBeLessThanOrEqual(result.width+2);
  expect(result.grid).toBeLessThan(result.pane);
  expect(result.cell-result.editor).toBeLessThanOrEqual(2);
  if(width<600)expect(result.cell).toBeLessThanOrEqual(90);
  const title=page.locator("#bookMode"),button=page.locator("#bookAddRows");
  const current=await title.evaluate(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).color]);
  await button.hover();
  await expect.poll(()=>button.evaluate(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).color])).toEqual(current);
  await page.locator("#theme").click();
 }
 const pending=page.waitForEvent("download");await page.locator("#bookDownload").click();
 expect((await pending).suggestedFilename()).toBe("Книга.xlsx");
});
