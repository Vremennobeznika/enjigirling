'use strict';
importScripts('./runtime/pyodide.js');
let api;
const boot=(async()=>{
 const root=new URL('./runtime/',self.location.href).href;
 const p=await loadPyodide({indexURL:root,packageBaseUrl:root,stdout:()=>{},stderr:()=>{}});
 const r=await fetch('./core-linked.zip',{credentials:'omit'});
 if(!r.ok)throw Error('core');
 p.unpackArchive(await r.arrayBuffer(),'zip',{extractDir:'/analysis'});
 p.runPython("import sys\nsys.path.insert(0,'/analysis')\nimport browser_core");
 api={
  p,
  analyze:p.runPython('browser_core.analyze_bytes'),
  report:p.runPython('browser_core.read_report'),
  evidence:p.runPython('browser_core.read_evidence'),
  quick:p.runPython('browser_core.quick_report'),
  native:p.runPython('browser_core.native_result')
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
 if(!['analyze','native','report','quick','evidence'].includes(m?.kind))return;
 try{
  const a=await boot;
  let value;
  if(m.kind==='analyze'){
   if(!(m.bytes instanceof ArrayBuffer)||m.bytes.byteLength===0||m.bytes.byteLength>20*1024**2)throw Error();
   a.p.FS.writeFile('/input.tar.gz',new Uint8Array(m.bytes));
   new Uint8Array(m.bytes).fill(0);
   try{value=a.p.runPython("from pathlib import Path\nbrowser_core.analyze_bytes(Path('/input.tar.gz').read_bytes())");}
   finally{a.p.FS.unlink('/input.tar.gz');}
  }else if(m.kind==='native'){
   if(!Array.isArray(m.files)||m.files.length<1||m.files.length>64||m.files.some(x=>typeof x.name!=='string'||!(x.bytes instanceof ArrayBuffer)||x.bytes.byteLength<1||x.bytes.byteLength>4*1024**2)||m.files.reduce((n,x)=>n+x.bytes.byteLength,0)>20*1024**2)throw Error();
   let written=0;
   try{
    for(const f of m.files){
     a.p.FS.writeFile('/input-'+written++,new Uint8Array(f.bytes));new Uint8Array(f.bytes).fill(0);
    }
    value=a.native(JSON.stringify(m.files.map(f=>f.name)));
   }finally{for(let i=0;i<written;i++)try{a.p.FS.unlink('/input-'+i);}catch{}}
  }else if(m.kind==='quick'){
   value=a.quick(m.lang);
  }else if(m.kind==='report'){
   value=a.report(m.lang,m.format);
  }else{
   value=a.evidence(m.ids);
  }
  postMessage({id:m.id,value});
 }catch{postMessage({id:m.id,error:true});}
};
