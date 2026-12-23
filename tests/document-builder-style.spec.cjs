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

for (const width of [320, 390, 1280]) {
  for (const theme of ["dark", "light"]) {
    test("document start panel: "+width+"px / "+theme, async ({page}) => {
      await page.route(url => url.hostname !== "127.0.0.1", route => route.abort());
      await page.addInitScript(theme => localStorage.setItem("theme", theme), theme);
      await page.setViewportSize({width, height: 900});
      await page.goto("/document-builder.html");
      await expect(page.locator("html")).toHaveClass(new RegExp("theme-"+theme));
      await expect(page.locator("#task")).toBeVisible();
      const bounds = await page.evaluate(() => {
        const panel = document.querySelector(".builder-input").getBoundingClientRect();
        const get = id => {
          const el = document.getElementById(id);
          const rect = el.getBoundingClientRect();
          return {left: rect.left, right: rect.right, width: rect.width, height: rect.height,
            background: getComputedStyle(el).backgroundColor};
        };
        return {
          contained: ["task","works","source","allDocTypes","prepare","quickEstimate"].every(id => {
            const b=get(id); return b.left >= panel.left && b.right <= panel.right;
          }),
          viewport:document.documentElement.clientWidth, page:document.documentElement.scrollWidth,
          prepare:get("prepare"), estimate:get("quickEstimate")
        };
      });
      expect(bounds.contained).toBe(true);
      expect(bounds.page).toBeLessThanOrEqual(bounds.viewport);
      expect(bounds.prepare.height).toBeGreaterThanOrEqual(44);
      expect(bounds.estimate.height).toBeGreaterThanOrEqual(44);
      expect(bounds.prepare.background).not.toBe(bounds.estimate.background);
      if (width <= 600) expect(bounds.prepare.width).toBe(bounds.estimate.width);
      await page.locator("#task").focus();
      await page.keyboard.press("Tab");
      await expect(page.locator("#documentBuilder :focus-visible")).toHaveCount(1);
      const all = page.locator("#allDocTypes");
      await all.click();
      await expect(all).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator("#docTypeChoices button").first()).toBeVisible();
      await page.locator("#task").fill("кп монтаж");
      await page.locator("#task").press("Enter");
      await expect(page.locator("#docTypeChoices [aria-pressed=true]")).toContainText("Коммерческое предложение");
      await page.locator("#prepare").click();
      await expect(page.locator("#review")).toBeVisible();
    });
  }
}
