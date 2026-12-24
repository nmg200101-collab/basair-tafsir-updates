const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const root=process.env.ROOT||'/workspace/shared/p423-layout/web',fixture='/workspace/scratch/86497fd55a7f';
(async()=>{
const b=await chromium.launch({executablePath:fixture+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files']});
try{
const c=await b.newContext({viewport:{width:369,height:730},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
await c.route('https://**/*',async r=>{let u=r.request().url(),n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];if(n)for(let f of [fixture+'/p356/'+n+'.jpg',fixture+'/p369/pages/'+n+'.jpg'])if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}});return r.abort()});
const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));
await p.goto(pathToFileURL(root+'/index.html').href,{waitUntil:'commit'});
await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__,null,{timeout:30000});
await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
await p.waitForFunction(()=>BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:30000});
assert.equal(await p.evaluate(()=>BasairUniversalOTA.baseVersion),715);
await p.waitForFunction(()=>window.__BASAIR_P412_SPREAD__&&window.__BASAIR_P399_DIGITAL_INK__,null,{timeout:30000});
await p.addStyleTag({path:__dirname+'/p423-offline-naskh.css'});await p.addScriptTag({path:__dirname+'/p423-page-layout.js'});
await p.evaluate(async()=>{for(let n of [1,2,3,4,5,6])try{await basairPack.downloadPage(n)}catch{};__BASAIR_TILAWA_STEP132__.enter();openPage(5);});
await p.waitForFunction(()=>+document.getElementById('readerPageInput')?.value===5);
await p.evaluate(()=>__BASAIR_RC20__.open());
await p.locator('#v181FontPrimary [data-v181font="digital"]').click();
await p.evaluate(()=>__BASAIR_RC20__.close());
await p.waitForFunction(()=>document.body.classList.contains('stableDigital'));
await p.evaluate(()=>document.fonts.ready);
await p.waitForTimeout(1300);
const entry=await p.evaluate(()=>{const h=document.getElementById('stableDigitalHost');return {state:h?.getAttribute('data-b328-state'),fit:h?.getAttribute('data-p423-layout'),font:h?.getAttribute('data-b327-font-size'),proof:window.__BASAIR_P423_PAGE_LAYOUT__.proof(h),w:h.clientWidth,h:h.clientHeight,fontFamily:getComputedStyle(h.querySelector('.quranWord')).fontFamily}});
console.log('ENTRY',JSON.stringify(entry));await p.screenshot({path:__dirname+'/portrait-5.png'});
assert.equal(entry.fit,'pass');assert.ok(entry.proof.ok);
const pages=process.env.ALL==='1'?Array.from({length:604},(_,i)=>i+1):(process.env.PAGES||'1,2,3,5,9,10,83,84,187,293,387,479,600,604').split(',').map(Number);
const fonts=(process.env.FONTS||'uthmani,digital,amiri,traditional,ruqaa,hifz,kufi').split(',');
const results=[];
for(const font of fonts){
 await p.evaluate(k=>{stableSetFont(k,false)},font);await p.waitForTimeout(300);
 const o=await p.evaluate(async ({font,pages})=>{
 const api=window.__BASAIR_P423_PAGE_LAYOUT__,bridge=window.__BASAIR_B327_LAYOUT_BRIDGE__,profile=b327Profile(),res=[];
 // Dedicated measurement sheet with the production B327 renderer and active
 // font + frame. Do not mutate actual reader while stress-checking all maps.
 const src=document.querySelector('#stableDigitalHost');await document.fonts.ready;
 const getFam=()=>getComputedStyle(src.querySelector('.quranWord')||src).fontFamily;
 for(const kind of ['portrait','landscape']){
  const h=document.createElement('section');h.className='p423QAFixture';h.style.cssText='position:fixed;left:0;top:0;z-index:-1;visibility:hidden;display:grid;grid-template-columns:minmax(0,1fr);direction:rtl;';h.style.width=(kind==='portrait'?369:229)+'px';h.style.height=(kind==='portrait'?620:343)+'px';h.style.fontFamily=getFam();document.body.append(h);
  for(const n of pages){
    const map=bridge.cached(n)||await bridge.load(n);
    h.innerHTML=bridge.render(map,n);bridge.frame(h);
    const ok=api.fit(h,profile,{surface:kind}),q=api.proof(h),count=map.lines.reduce((a,r)=>a+(r.words?.length||0),0),actual=h.querySelectorAll('.b327Token').length;
    const e={font,kind,page:n,ok,reason:q.reason??null,row:q.row??null,fontPx:+h.getAttribute('data-b327-font-size'),target:+h.getAttribute('data-p423-font-target'),shrink:+h.getAttribute('data-p423-font-shrink'),count,actual,words:q.words,badges:q.badges,minFill:q.minFill};
    if(!ok||!q.ok||actual!==count||h.querySelectorAll('.b327Token .quranWord').length!==count)res.push({...e,bad:true});else res.push(e);
  }
  h.remove();
 }
 return res;
 },{font,pages});
 results.push(...o);console.log('FONT',font,'cases',o.length,'failures',o.filter(z=>z.bad).length,JSON.stringify(o.filter(z=>z.bad).slice(0,3)));
}
fs.writeFileSync(__dirname+'/qa-results-'+(process.env.TAG||'sample')+'.json',JSON.stringify(results,null,2));
const fail=results.filter(x=>x.bad);console.log('TOTAL',results.length,'fail',fail.length);assert.equal(fail.length,0);
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
