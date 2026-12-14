const {defineConfig,devices}=require('@playwright/test');
const base=require('./playwright.config.cjs');
const compatibilitySpecs=/(?:cross-browser-site|unified-menu|site-navigation|public-style-polish|site-functionality|global-search-lazy|source-access|home-server|theme-bootstrap|calendar|accessibility|practical-calculator|measurement-lab|estimate-matrix|document-builder(?:-style)?|document-table-xlsx|document-workbook-(?:editor|reopen))\.spec\.cjs$/;
module.exports=defineConfig({
 ...base,
 testMatch:compatibilitySpecs,
 projects:[
  {name:'compat-chromium',use:{...devices['Desktop Chrome']}},
  {name:'compat-firefox',use:{...devices['Desktop Firefox']}},
  {name:'compat-webkit',use:{...devices['Desktop Safari']}}
 ],
 workers:2,
 retries:0,
});
