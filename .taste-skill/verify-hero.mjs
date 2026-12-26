import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {startChrome,openTab} from 'file:///C:/Users/User/.codex/plugins/cache/taste-skill/taste-skill/2.6.0/skills/taste-skill/scripts/lib/browser.mjs';
const root=process.cwd(); let mode='fast';
const server=createServer(async(req,res)=>{
  let url=new URL(req.url,'http://localhost'); let file=path.join(root,decodeURIComponent(url.pathname));
  if(url.pathname.endsWith('/')) file=path.join(file,'index.html');
  if(/campus-hero/.test(file)) {
    if(mode==='failed'){res.writeHead(404);res.end();return;}
    if(mode==='slow') await new Promise(r=>setTimeout(r,900));
    if(mode==='settle') await new Promise(r=>setTimeout(r,150));
    if(mode==='fast') await new Promise(r=>setTimeout(r,70));
  }
  try {const buf=await readFile(file);res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf'})[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','max-age=3600');res.end(buf);}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`;
const b=startChrome(); const results=[];
try {
 await b.ready;
 for(const scenario of ['fast','settle','slow','cached','failed','reduced','mobile-slow','no-js']) {
  mode=['slow','mobile-slow'].includes(scenario)?'slow':scenario==='failed'?'failed':scenario==='settle'?'settle':'fast';
  const tab=await openTab(b);
  await tab.call('Network.enable');
  await tab.call('Network.setCacheDisabled',{cacheDisabled:scenario!=='cached'});
  await tab.call('Page.enable');
  await tab.call('Emulation.setDeviceMetricsOverride',{width:scenario==='mobile-slow'?390:1440,height:900,deviceScaleFactor:1,mobile:scenario==='mobile-slow'});
  if(scenario==='mobile-slow') {await tab.call('Emulation.setCPUThrottlingRate',{rate:4});await tab.call('Emulation.setTouchEmulationEnabled',{enabled:true});}
  await tab.call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:scenario==='reduced'?'reduce':'no-preference'}]});
  await tab.call('Page.addScriptToEvaluateOnNewDocument',{source:`window.heroStates=[];window.heroCLS=0;window.shiftSources=[];new MutationObserver(()=>{const f=document.querySelector('[data-hero-frame]');if(f?.dataset.state&&!heroStates.includes(f.dataset.state))heroStates.push(f.dataset.state)}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-state']});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput){window.heroCLS+=e.value;window.shiftSources.push(e.sources.map(s=>s.node?.className))}}).observe({type:'layout-shift',buffered:true});`});
  await tab.call('Emulation.setScriptExecutionDisabled',{value:scenario==='no-js'});
  await tab.call('Page.navigate',{url:base+'/'});
  await new Promise(r=>setTimeout(r,scenario==='mobile-slow'?3500:2800));
  const info=await tab.evaluate(()=>{
    const img=document.querySelector('.hero__img');const frame=document.querySelector('.hero__frame');
    return {states:window.heroStates||[],cls:window.heroCLS||0,shiftSources:window.shiftSources,overflow:document.documentElement.scrollWidth>innerWidth,image:img.complete&&img.naturalWidth>0,fallback:!document.querySelector('.hero__fallback').hidden,ratio:frame.clientWidth/frame.clientHeight,links:[...document.querySelectorAll('.hero__actions a')].map(a=>({href:a.getAttribute('href'),height:a.getBoundingClientRect().height})),activeAnimations:document.querySelector('.hero').getAnimations({subtree:true}).filter(a=>a.playState==='running').length,h1:document.querySelector('h1').innerText};
  });
  assert.equal(info.activeAnimations,0,scenario+' animation finishes');console.log(scenario,JSON.stringify(info));assert(!info.overflow,scenario+' overflow');assert(info.links.every(a=>a.height>=44));
  if(scenario==='failed')assert(info.fallback); else assert(info.image,scenario+' image');
  if(['slow','mobile-slow'].includes(scenario))assert.deepEqual(info.states,['handoff']);
  if(['reduced','no-js'].includes(scenario))assert.deepEqual(info.states,[]);
  if(['fast','settle','cached'].includes(scenario))assert.deepEqual(info.states,['ready']);
  if(scenario==='mobile-slow') {
    const point=await tab.evaluate(()=>{const r=document.querySelector('.hero__secondary').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
    await tab.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
    await tab.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await new Promise(r=>setTimeout(r,300));
    assert.equal(await tab.evaluate(()=>location.pathname),'/academics/bsc-nursing/');
  }
  if(scenario==='fast') {
    let focused=false;
    for(let i=0;i<18;i++){await tab.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await tab.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});focused=await tab.evaluate(()=>document.activeElement.matches('.hero__primary'));if(focused)break;}
    assert(focused,'keyboard primary');
    assert.equal(await tab.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle),'solid');
    await tab.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    await new Promise(r=>setTimeout(r,200));
    assert.equal(await tab.evaluate(()=>location.pathname),'/admissions/');
  }
  for(const link of info.links)assert.equal((await fetch(base+link.href)).status,200);
  results.push({scenario,...info});await tab.close();
 }
 await mkdir('docs/previews',{recursive:true});
 await writeFile('docs/previews/hero-checks.json',JSON.stringify(results,null,2));
 console.log(JSON.stringify(results,null,2));
} finally {await b.close();server.close();}

