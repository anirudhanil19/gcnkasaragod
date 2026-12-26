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
  const revealTop=await t.evaluate(()=>{let y=0;for(let n=document.querySelector('.task-link');n;n=n.offsetParent)y+=n.offsetTop;return y;});
  const positions=[Math.max(0,revealTop-900+24),Math.max(0,revealTop-900+24)+110,Math.max(0,revealTop-900+24)+230,0];
  const opacities=[];
  for(const y of positions){await t.evaluate(y=>window.scrollTo(0,y),y);await new Promise(r=>setTimeout(r,100));opacities.push(await t.evaluate(()=>Number(getComputedStyle(document.querySelector('.task-link')).opacity)));}
  assert(opacities[1]>opacities[0]);assert.equal(opacities[2],1);assert(opacities[3]<opacities[2]);
  await t.evaluate(()=>document.querySelector('.task-link').focus({preventScroll:true}));
  assert.equal(await t.evaluate(()=>getComputedStyle(document.querySelector('.task-link')).opacity),'1');
  await t.evaluate(()=>document.activeElement.blur());
  console.log(width,'reveal/reverse/focus',opacities);
  const top=await read();assert.equal(top.scale,1);
  for(const y of [150,450]) {
   await t.evaluate(y=>window.scrollTo(0,y),y);await new Promise(r=>setTimeout(r,150));
   const s=await read();assert(s.scale<1);assert.equal(s.width,top.width);assert.equal(s.height,top.height);assert(!s.overflow);
   console.log(width,y,s.scale);
   if(y===150){const shot=await t.call('Page.captureScreenshot',{format:'jpeg',quality:85});await writeFile(`docs/previews/hero-scroll-${width}.jpg`,Buffer.from(shot.data,'base64'));}
  }
  await t.evaluate(()=>window.scrollTo(0,0));await new Promise(r=>setTimeout(r,150));assert.equal((await read()).scale,1);
  await t.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await t.evaluate(()=>window.scrollTo(0,300));await new Promise(r=>setTimeout(r,150));assert.equal((await read()).transform,'none');assert.equal((await read()).scale,1);assert(await t.evaluate(()=>[...document.querySelectorAll('[data-scroll-reveal]')].every(e=>getComputedStyle(e).opacity==='1')));
  await t.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await new Promise(r=>setTimeout(r,150));assert((await read()).scale<1);
  console.log(width,'reverse, stable layout, and live reduced-motion toggle passed');
  await t.call('Emulation.setScriptExecutionDisabled',{value:true});await t.call('Page.reload');await new Promise(r=>setTimeout(r,1200));
  assert(await t.evaluate(()=>[...document.querySelectorAll('.task-link,.notice-item,.footer-col')].every(e=>getComputedStyle(e).opacity==='1')));
  await t.call('Emulation.setScriptExecutionDisabled',{value:false});console.log(width,'no-JS content visible');await t.close();
 }
}finally{await b.close();server.close();}
