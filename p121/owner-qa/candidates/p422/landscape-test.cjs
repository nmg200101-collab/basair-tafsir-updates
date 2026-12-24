const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),crypto=require('node:crypto');
const fixture='/workspace/scratch/86497fd55a7f',base='/workspace/shared/basair-v714-base',candidate=__dirname+'/candidate/p412-landscape-spread.js';
(async()=>{
 const b=await chromium.launch({executablePath:fixture+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files']});
 try{
 const width=+(process.env.WIDTH||698),height=+(process.env.HEIGHT||348);
 const c=await b.newContext({viewport:{width:369,height:730},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
 await c.route('https://**/*',async r=>{
  const u=r.request().url();if(u.endsWith('/UthmanicHafs1Ver18.woff2')&&fs.existsSync(__dirname+'/uthmani-source.woff2'))return r.fulfill({path:__dirname+'/uthmani-source.woff2',headers:{'access-control-allow-origin':'*','content-type':'font/woff2'}});
  const n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];
  if(n)for(const s of ['/p356/','/p369/pages/']){let f=fixture+s+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
  return r.abort()
 });
 const p=await c.newPage();p.on('pageerror',e=>console.log('pageerror',e.message));
 await p.goto(pathToFileURL(base+'/assets/www/index.html').href,{waitUntil:'commit'});
 await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__);await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
 await p.waitForFunction(()=>BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:30000});
 assert.equal(await p.evaluate(()=>BasairUniversalOTA.baseVersion),714);
 if(!process.env.BASELINE){
 const bytes=fs.readFileSync(candidate),data={path:'modules/tilawa/p420/p412-landscape-spread.js',b:bytes.toString('base64'),sha:crypto.createHash('sha256').update(bytes).digest('hex')};
 // QA-only replacement of one module in the isolated factory state after the
 // real V714 startup verifies the embedded content. No production update/signature.
 await p.evaluate(async x=>{const db=await new Promise((res,rej)=>{let q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
 await new Promise((res,rej)=>{let t=db.transaction('meta','readwrite'),o=t.objectStore('meta'),q=o.get('state');q.onsuccess=()=>{let s=q.result;if(s.highestSequence!==281)throw Error('not V714 P421');let mod=s.active.tilawa,v=Uint8Array.from(atob(x.b),c=>c.charCodeAt(0));mod.files[x.path]=v.buffer;const a=mod.assets.find(a=>a.path===x.path);a.sha256=x.sha;a.size=v.length;o.put(s,'state')};t.oncomplete=res;t.onerror=()=>rej(t.error)});db.close()},data);
 await p.reload({waitUntil:'commit'})
 }
 await p.waitForFunction(()=>window.__BASAIR_P412_SPREAD__&&window.__BASAIR_P414_CURL__&&window.__BASAIR_P228_NATIVE__,null,{timeout:30000});
 await p.evaluate(async()=>{for(let n of [1,2,3,4,5,6])try{await basairPack.downloadPage(n)}catch{};__BASAIR_TILAWA_STEP132__.enter();openPage(3)});
 const tap=async sel=>p.locator(sel).filter({visible:true}).first().tap({timeout:12000});
 await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page="3"]')?.naturalWidth>0);
 const ed=process.env.EDITION||'digital',font=process.env.FONT||'uthmani';
 if(ed==='digital'){await tap('#ayahSideHandle');await p.evaluate(()=>__BASAIR_RC20__.open());await tap('#v181FontPrimary [data-v181font="'+font+'"]');await p.evaluate(()=>__BASAIR_RC20__.close());await p.waitForFunction(()=>document.body.classList.contains('stableDigital'))}
 if(ed==='new'){await tap('#ayahSideHandle');await p.evaluate(()=>document.querySelector('#p228NativeEdition').click());await p.evaluate(()=>document.getElementById('ayahSideClose')?.click());await p.waitForFunction(()=>document.querySelector('#pageReading .p228V4NativeSurface')?.naturalWidth>0,null,{timeout:25000})}
 if(ed==='tajwid'){const input=p.locator('#p384OptionalPrint input[type=file]');await input.waitFor({state:'attached',timeout:10000});await input.setInputFiles(fixture+'/p384/Basair-Tajwid-604.basaircolor');await p.waitForFunction(()=>document.querySelector('#p384OptionalPrint p')?.textContent.includes('حُفظت الطبعة'),null,{timeout:120000});await tap('#ayahSideHandle');await tap('#v14PrintQuick button[data-v14-print="tajwid"]');await p.evaluate(()=>__BASAIR_RC20__.close());await p.waitForFunction(()=>localStorage.getItem('v129PrintMode')==='tajwid')}
 if(process.env.DARK)await p.evaluate(()=>{if(!document.body.classList.contains('dark'))document.getElementById('dockNight').click()});
 await tap('#ayahSideHandle');await p.waitForFunction(()=>!!document.getElementById('p412LandscapeToggle'));
 await p.evaluate(()=>document.getElementById('p412LandscapeToggle').click());await p.setViewportSize({width,height});await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible,null,{timeout:30000});
 if(!process.env.BASELINE)await p.evaluate(()=>{let o=document.getElementById('basairP412Spread');for(const [k,v] of [['top',3],['bottom',2],['left',8],['right',12]])o.style.setProperty('--p412-safe-'+k,v+'px');});
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 const state=async()=>p.evaluate(()=>{
 const o=document.getElementById('basairP412Spread'),b=o.querySelector('.p412-spread'),r=x=>{let v=x.getBoundingClientRect();return{x:v.x,y:v.y,w:v.width,h:v.height,right:v.right,bottom:v.bottom}};
 let bad=[],ranges=0;const leaves=[...b.querySelectorAll(':scope>.p412-leaf')].map(l=>{let im=l.querySelector('img'),sh=l.querySelector('.p412-digital');if(sh)for(const row of sh.querySelectorAll('.exactLine')){let rr=row.getBoundingClientRect();for(const n of row.querySelectorAll('.quranWord,.ayahMedallion')){const t=document.createRange();t.selectNodeContents(n);const q=t.getBoundingClientRect(),x=n.getBoundingClientRect();ranges++;if(q.left<rr.left+.8||q.right>rr.right-.8||q.top<rr.top-.6||q.bottom>rr.bottom+.6||x.left<rr.left+.8||x.right>rr.right-.8)bad.push([+l.dataset.page,n.textContent,rr.width,q.left-rr.left,q.right-rr.right,q.top-rr.top,q.bottom-rr.bottom])}}
 return {p:+l.dataset.page,...r(l),img:im&&[im.naturalWidth,im.naturalHeight],fit:sh?.dataset.p412Fit,font:sh?.style.getPropertyValue('--p412-font'),words:sh?.querySelectorAll('.quranWord').length,marks:sh&&[...sh.querySelectorAll('.ayahMedallion')].map(m=>({n:m.textContent,w:m.offsetWidth,h:m.offsetHeight,fg:getComputedStyle(m).color,bg:getComputedStyle(m).backgroundColor})),night:sh&&getComputedStyle(sh).backgroundColor,computedFont:sh&&getComputedStyle(sh.querySelector('.quranWord')).fontFamily};});
 return {st:__BASAIR_P412_SPREAD__.status(),box:r(b),right:r(o.querySelector('header')),left:r(o.querySelector('footer')),view:[innerWidth,innerHeight],leaves,bad:bad.slice(0,4),badCount:bad.length,ranges,selected:localStorage.getItem('stableFont'),print:localStorage.getItem('v129PrintMode'),mainPage:+document.getElementById('readerPageInput').value,dark:document.body.classList.contains('dark')};
 });
 const s=await state();console.log('INITIAL',JSON.stringify(s));await p.screenshot({path:__dirname+'/'+(process.env.BASELINE?'baseline':'candidate')+'-'+ed+'-'+font+(process.env.DARK?'-dark':'')+'-'+width+'.png'});
 assert.deepEqual(s.leaves.map(x=>x.p),[3,4]);assert.ok(s.leaves[0].x>s.leaves[1].x);
 assert.equal(s.st.edition,ed==='digital'?'digital:'+font:ed==='new'?'new-original:green':ed);
 if(!process.env.BASELINE){
 assert.ok(s.st.fit.ok,JSON.stringify(s.st.fit));assert.equal(s.badCount,0,JSON.stringify(s.bad));
 assert.ok(s.box.h>height-12,'not full height');assert.ok(s.right.x>=s.box.right-1&&s.left.right<=s.box.x+1,'side bars overlap');
 for(const l of s.leaves){assert.ok(Math.abs(l.h-s.box.h)<2||l.w*2>s.box.w-2);if(l.img)assert.ok(Math.abs(l.w/l.h-l.img[0]/l.img[1])<.005);else {assert.ok(l.words>0&&l.marks.length>0&&l.fit==='ok');assert.ok(l.w/s.box.h>.68,'digital page still narrow');for(const m of l.marks){assert.ok(/[0-9٠-٩۰-۹]/.test(m.n));assert.notEqual(m.fg,m.bg);assert.ok(m.w>3&&m.h>3)}}}
 if(ed==='digital'){const cd=await c.newCDPSession(p);await cd.send('DOM.enable');await cd.send('CSS.enable');const {root}=await cd.send('DOM.getDocument');const fonts=[];for(const sel of ['#stableDigitalHost .quranWord','#basairP412Spread .quranWord']){const {nodeId}=await cd.send('DOM.querySelector',{nodeId:root.nodeId,selector:sel});fonts.push((await cd.send('CSS.getPlatformFontsForNode',{nodeId})).fonts)}console.log('ACTUAL FONTS',JSON.stringify(fonts));await cd.detach()}
 await tap('#p412HideBars');await p.waitForTimeout(200);let im=await state();assert.ok(im.box.w>s.box.w&&im.badCount===0);await tap('#p412ShowBars');await p.waitForTimeout(200);
 if(process.env.RESIZE){await p.setViewportSize({width:width+110,height:height+45});await p.waitForTimeout(500);assert.ok((await state()).st.fit.ok&&(await state()).badCount===0);await p.setViewportSize({width,height});await p.waitForTimeout(500);assert.ok((await state()).st.fit.ok&&(await state()).badCount===0);console.log('RESIZE PASS')}

 if(ed!=='tajwid'){await tap('#p412Next');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5);await p.waitForTimeout(300);assert.ok((await state()).badCount===0);await tap('#p412Prev');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===3)}
 await tap('#p412PageTools');await p.waitForFunction(()=>document.getElementById('ayahSideRail').classList.contains('open'));assert.equal((await state()).st.visible,false);await p.evaluate(()=>__BASAIR_RC20__.close());await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible);
 if(process.env.FOLLOW){await p.evaluate(()=>openPage(4));await p.waitForFunction(()=>+document.getElementById('readerPageInput').value===4);await tap('#p415FollowOpen');await p.waitForFunction(()=>document.getElementById('sequenceSheetV10').classList.contains('open'));await p.locator('#sequenceSpeedV10').selectOption('6');await tap('#sequenceSilentV10,#sequenceSilentV178');await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.page===4,null,{timeout:20000});await p.waitForFunction(()=>__BASAIR_P414_CURL__.status().active,null,{timeout:30000});await p.evaluate(()=>document.getElementById('p415FollowPause').click());await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused);let held=await p.evaluate(()=>__BASAIR_P414_CURL__.status());await p.waitForTimeout(250);let held2=await p.evaluate(()=>__BASAIR_P414_CURL__.status());assert.ok(held2.active);assert.equal(held.progress,held2.progress);await p.evaluate(()=>document.getElementById('p415FollowPause').click());await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5&&__BASAIR_P414_CURL__.status().autoTurns>0,null,{timeout:20000});await p.evaluate(()=>document.getElementById('p415FollowStop').click());console.log('FOLLOW PAUSE/RESUME PASS',JSON.stringify(held2))}
 await tap('#p412Close');await p.waitForFunction(()=>!__BASAIR_P412_SPREAD__.status().enabled);const f=await state();assert.equal(f.mainPage,process.env.FOLLOW?5:3);assert.equal(f.selected,s.selected);assert.equal(f.print,s.print);
 }
 console.log('PASS',ed,font,width,height,process.env.DARK?'night':'day')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
