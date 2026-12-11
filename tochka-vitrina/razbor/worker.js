'use strict';
importScripts('./runtime/pyodide.js');
let api;
const boot=(async()=>{
 const root=new URL('./runtime/',self.location.href).href;
 const p=await loadPyodide({indexURL:root,packageBaseUrl:root,stdout:()=>{},stderr:()=>{}});
 const r=await fetch('./core.zip',{credentials:'omit'});
 if(!r.ok)throw Error('core');
 p.unpackArchive(await r.arrayBuffer(),'zip',{extractDir:'/analysis'});
 p.runPython("import sys\nsys.path.insert(0,'/analysis')\nimport browser_core");
 api={
  p,
  analyze:p.runPython('browser_core.analyze_bytes'),
  report:p.runPython('browser_core.read_report'),
  evidence:p.runPython('browser_core.read_evidence')
 };
 // Initialization is the only stage that can fetch resources. Do not retain
 // networking functions in the application closure or accept cross-context calls.
 for(const k of ['fetch','XMLHttpRequest','WebSocket','WebTransport','EventSource','importScripts']){
  Object.defineProperty(self,k,{value:undefined,writable:false,configurable:false});
 }
 return api;
})();
boot.then(()=>postMessage({ready:true}),()=>postMessage({ready:false}));
self.onmessage=async({data:m})=>{
 if(!['analyze','report','evidence'].includes(m?.kind))return;
 try{
  const a=await boot;
  let value;
  if(m.kind==='analyze'){
   if(!(m.bytes instanceof ArrayBuffer)||m.bytes.byteLength===0||m.bytes.byteLength>20*1024**2)throw Error();
   a.p.FS.writeFile('/input.tar.gz',new Uint8Array(m.bytes));
   new Uint8Array(m.bytes).fill(0);
   try{value=a.p.runPython("from pathlib import Path\nbrowser_core.analyze_bytes(Path('/input.tar.gz').read_bytes())");}
   finally{a.p.FS.unlink('/input.tar.gz');}
  }else if(m.kind==='report'){
   value=a.report(m.lang,m.format);
  }else{
   value=a.evidence(m.ids);
  }
  postMessage({id:m.id,value});
 }catch{postMessage({id:m.id,error:true});}
};
