import {startChrome,openTab} from 'file:///C:/Users/User/.codex/plugins/cache/taste-skill/taste-skill/2.6.0/skills/taste-skill/scripts/lib/browser.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import path from 'node:path';
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');const f=path.join(process.cwd(),u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname);res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.ttf':'font/ttf','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');res.end(await readFile(f));}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const b=startChrome(); await b.ready;
try {
 for(const width of [1440,390]) {
  const t=await openTab(b);await t.call('Page.enable');
  await t.call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
  await t.call('Page.navigate',{url:base+'/'});
  await new Promise(r=>setTimeout(r,2200));
  await t.evaluate(()=>document.documentElement.style.scrollBehavior='auto');
  const read=()=>t.evaluate(()=>{const f=document.querySelector('.hero__frame');return {scale:Number(f.style.getPropertyValue('--hero-scroll-scale')),width:f.offsetWidth,height:f.offsetHeight,transform:getComputedStyle(f).transform,overflow:document.documentElement.scrollWidth>innerWidth};});
  const top=await read();assert.equal(top.scale,1);
  for(const y of [150,450]) {
   await t.evaluate(y=>window.scrollTo(0,y),y);await new Promise(r=>setTimeout(r,150));
   const s=await read();assert(s.scale<1);assert.equal(s.width,top.width);assert.equal(s.height,top.height);assert(!s.overflow);
   console.log(width,y,s.scale);
   if(y===150){const shot=await t.call('Page.captureScreenshot',{format:'jpeg',quality:85});await writeFile(`docs/previews/hero-scroll-${width}.jpg`,Buffer.from(shot.data,'base64'));}
  }
  await t.evaluate(()=>window.scrollTo(0,0));await new Promise(r=>setTimeout(r,150));assert.equal((await read()).scale,1);
  await t.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await t.evaluate(()=>window.scrollTo(0,300));await new Promise(r=>setTimeout(r,150));assert.equal((await read()).transform,'none');assert.equal((await read()).scale,1);
  await t.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await new Promise(r=>setTimeout(r,150));assert((await read()).scale<1);
  console.log(width,'reverse, stable layout, and live reduced-motion toggle passed');await t.close();
 }
}finally{await b.close();server.close();}
