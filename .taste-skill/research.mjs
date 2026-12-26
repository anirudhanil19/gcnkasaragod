import {startChrome,openTab} from 'file:///C:/Users/User/.codex/plugins/cache/taste-skill/taste-skill/2.6.0/skills/taste-skill/scripts/lib/browser.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
await mkdir('.taste-skill/references',{recursive:true});
const b=startChrome(); await b.ready;
try {await Promise.allSettled([['risd','https://www.risd.edu/'],['pratt','https://www.pratt.edu/'],['tcu','https://www.tcu.edu/']].map(async([name,url])=>{
 const t=await openTab(b);await t.call('Page.enable');await t.call('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await t.call('Page.navigate',{url});await new Promise(r=>setTimeout(r,4500));
 for(const [suffix,width,y] of [['desktop',1440,0],['below',1440,850],['mobile',390,0]]) {
 await t.call('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});await t.evaluate(y=>window.scrollTo(0,y),y);await new Promise(r=>setTimeout(r,600));
 const shot=await t.call('Page.captureScreenshot',{format:'jpeg',quality:65});await writeFile(`.taste-skill/references/${name}-${suffix}.jpg`,Buffer.from(shot.data,'base64'));
 }console.log(name,'captured');await t.close();
}));}finally{await b.close();}
