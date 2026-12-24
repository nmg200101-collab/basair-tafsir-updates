const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),crypto=require('node:crypto');
const fixture=process.env.FIXTURE_ROOT||'/workspace/scratch/86497fd55a7f',base=process.env.BASE_ROOT||'/workspace/shared/p423-base',shared=process.env.SHARED_LAYOUT_ROOT||'/workspace/shared/p423-layout';
const localModule=n=>fs.existsSync(path.join(__dirname,n))?path.join(__dirname,n):path.resolve(__dirname,'../../modules/tilawa/p423',n);
const candidate=process.env.CANDIDATE_SPREAD||localModule('p412-landscape-spread.js'),fold=process.env.CANDIDATE_FOLD||localModule('p414-landscape-fold.js');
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
 assert.equal(await p.evaluate(()=>BasairUniversalOTA.baseVersion),715);
 if(!process.env.BASELINE){
 const data=[['modules/tilawa/p422/p412-landscape-spread.js',candidate],['modules/tilawa/p420/p414-landscape-fold.js',fold]].map(([path,file])=>{const bytes=fs.readFileSync(file);return {path,b:bytes.toString('base64'),sha:crypto.createHash('sha256').update(bytes).digest('hex')}});
 // QA-only replacement in isolated browser after the exact signed V715
 // factory verification. This has no production update/signature.
 await p.evaluate(async data=>{const db=await new Promise((res,rej)=>{let q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
 await new Promise((res,rej)=>{let t=db.transaction('meta','readwrite'),o=t.objectStore('meta'),q=o.get('state');q.onsuccess=()=>{let s=q.result;if(s.highestSequence!==282)throw Error('not V715');let mod=s.active.tilawa;for(const x of data){const v=Uint8Array.from(atob(x.b),c=>c.charCodeAt(0));mod.files[x.path]=v.buffer;const a=mod.assets.find(a=>a.path===x.path);a.sha256=x.sha;a.size=v.length;}o.put(s,'state')};t.oncomplete=res;t.onerror=()=>rej(t.error)});db.close()},data);
 await p.reload({waitUntil:'commit'})
 }
 await p.waitForFunction(()=>window.__BASAIR_P412_SPREAD__&&window.__BASAIR_P414_CURL__&&window.__BASAIR_P228_NATIVE__,null,{timeout:30000});
 if(process.env.INTEGRATED){await p.addStyleTag({path:shared+'/p423-offline-naskh.css'});await p.addScriptTag({path:shared+'/p423-page-layout.js'});}
 await p.evaluate(async()=>{for(let n of [1,2,3,4,5,6])try{await basairPack.downloadPage(n)}catch{};__BASAIR_TILAWA_STEP132__.enter();openPage(3)});
 const tap=async sel=>p.locator(sel).filter({visible:true}).first().tap({timeout:12000});
 await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page="3"]')?.naturalWidth>0);
 const ed=process.env.EDITION||'digital',font=process.env.FONT||'uthmani';
 if(ed==='digital'){await tap('#ayahSideHandle');await p.evaluate(()=>__BASAIR_RC20__.open());await tap('#v181FontPrimary [data-v181font="'+font+'"]');await p.evaluate(()=>__BASAIR_RC20__.close());await p.waitForFunction(()=>document.body.classList.contains('stableDigital'))}
 if(ed==='new'){await tap('#ayahSideHandle');await p.evaluate(()=>document.querySelector('#p228NativeEdition').click());await p.evaluate(()=>document.getElementById('ayahSideClose')?.click());await p.waitForFunction(()=>document.querySelector('#pageReading .p228V4NativeSurface')?.naturalWidth>0,null,{timeout:25000})}
 if(ed==='tajwid'){const input=p.locator('#p384OptionalPrint input[type=file]');await input.waitFor({state:'attached',timeout:10000});await input.setInputFiles(fixture+'/p384/Basair-Tajwid-604.basaircolor');await p.waitForFunction(()=>document.querySelector('#p384OptionalPrint p')?.textContent.includes('حُفظت الطبعة'),null,{timeout:120000});await tap('#ayahSideHandle');await tap('#v14PrintQuick button[data-v14-print="tajwid"]');await p.evaluate(()=>__BASAIR_RC20__.close());await p.waitForFunction(()=>localStorage.getItem('v129PrintMode')==='tajwid')}
 if(process.env.DARK)await p.evaluate(()=>{if(!document.body.classList.contains('dark'))document.getElementById('dockNight').click()});
 if(process.env.RETRY){
   await p.evaluate(()=>{const old=window.__BASAIR_PRINT_BRIDGE__;let tries=0;window.__BASAIR_PRINT_BRIDGE__={...old,resolvePage:async page=>{if(+page===5&&++tries<=2){await new Promise(r=>setTimeout(r,5000));throw Error('P423 QA temporary local image failure')}return old.resolvePage(page)}};window.__P423RETRY=()=>tries});
 }
 await tap('#ayahSideHandle');await p.waitForFunction(()=>!!document.getElementById('p412LandscapeToggle'));
 await p.evaluate(()=>document.getElementById('p412LandscapeToggle').click());await p.setViewportSize({width,height});await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible,null,{timeout:30000});
 if(!process.env.BASELINE)await p.evaluate(()=>{let o=document.getElementById('basairP412Spread');for(const [k,v] of [['top',3],['bottom',2],['left',8],['right',12]])o.style.setProperty('--p412-safe-'+k,v+'px');});
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 const state=async()=>p.evaluate(()=>{
 const o=document.getElementById('basairP412Spread'),b=o.querySelector('.p412-spread'),r=x=>{let v=x.getBoundingClientRect();return{x:v.x,y:v.y,w:v.width,h:v.height,right:v.right,bottom:v.bottom}};
 let bad=[],ranges=0;const leaves=[...b.querySelectorAll(':scope>.p412-leaf')].map(l=>{let im=l.querySelector('img'),sh=l.querySelector('.p412-digital');if(sh)for(const row of sh.querySelectorAll('.exactLine')){let rr=row.getBoundingClientRect();for(const n of row.querySelectorAll('.quranWord,.ayahMedallion')){const t=document.createRange();t.selectNodeContents(n);const q=t.getBoundingClientRect(),x=n.getBoundingClientRect();ranges++;const m=window.__BASAIR_P423_PAGE_LAYOUT__?.proof ? .45 : .8,dy=window.__BASAIR_P423_PAGE_LAYOUT__?.proof ? .35 : .6;if(q.left<rr.left+m||q.right>rr.right-m||q.top<rr.top-dy||q.bottom>rr.bottom+dy||x.left<rr.left+m||x.right>rr.right-m)bad.push([+l.dataset.page,n.textContent,rr.width,q.left-rr.left,q.right-rr.right,q.top-rr.top,q.bottom-rr.bottom])}}
 return {p:+l.dataset.page,...r(l),img:im&&[im.naturalWidth,im.naturalHeight],fit:sh?.dataset.p412Fit,font:sh?.style.getPropertyValue('--p412-font'),words:sh?.querySelectorAll('.quranWord').length,marks:sh&&[...sh.querySelectorAll('.ayahMedallion')].map(m=>({n:m.textContent,w:m.offsetWidth,h:m.offsetHeight,fg:getComputedStyle(m).color,bg:getComputedStyle(m).backgroundColor})),night:sh&&getComputedStyle(sh).backgroundColor,computedFont:sh&&getComputedStyle(sh.querySelector('.quranWord')).fontFamily};});
 return {st:__BASAIR_P412_SPREAD__.status(),box:r(b),right:r(o.querySelector('header')),left:r(o.querySelector('footer')),view:[innerWidth,innerHeight],leaves,bad:bad.slice(0,4),badCount:bad.length,ranges,selected:localStorage.getItem('stableFont'),print:localStorage.getItem('v129PrintMode'),mainPage:+document.getElementById('readerPageInput').value,dark:document.body.classList.contains('dark')};
 });
 const s=await state();console.log('INITIAL',JSON.stringify(s));await p.screenshot({path:__dirname+'/'+(process.env.BASELINE?'baseline':'candidate')+'-'+ed+'-'+font+(process.env.DARK?'-dark':'')+'-'+width+'.png'});
 assert.deepEqual(s.leaves.map(x=>x.p),[3,4]);assert.ok(s.leaves[0].x>s.leaves[1].x);
 assert.equal(s.st.edition,ed==='digital'?'digital:'+font:ed==='new'?'new-original:green':ed);
 if(!process.env.BASELINE){
 assert.ok(s.st.fit.ok,JSON.stringify(s.st.fit));assert.equal(s.badCount,0,JSON.stringify(s.bad));
 assert.ok(s.box.h>height-12,'not full height');assert.ok(s.right.x>=s.box.right-1&&s.left.right<=s.box.x+1,'side bars overlap');
 for(const l of s.leaves){assert.ok(Math.abs(l.h-s.box.h)<2||l.w*2>s.box.w-2);if(l.img)assert.ok(Math.abs(l.w/l.h-l.img[0]/l.img[1])<.005);else {assert.ok(l.words>0&&l.marks.length>0&&l.fit==='ok');assert.ok(Math.abs(l.w/l.h-807/1205)<.006,'digital paper ratio');for(const m of l.marks){assert.ok(/[0-9٠-٩۰-۹]/.test(m.n));assert.notEqual(m.fg,m.bg);assert.ok(m.w>3&&m.h>3)}}}
 if(ed==='digital'&&process.env.INTEGRATED){
   const proof=()=>p.evaluate(()=>{const nodes=[...document.querySelectorAll('#basairP412Spread .p412-spread>.p412-leaf')];return nodes.map(n=>{const sh=n.querySelector('.p412-digital'),f=n.querySelector('figcaption'),h=n.querySelector('.p423-page-head'),rs=[...sh.querySelectorAll(':scope>.exactLine')],r=x=>x.getBoundingClientRect(),lowest=Math.max(...rs.map(x=>r(x).bottom)),highest=Math.min(...rs.map(x=>r(x).top));return {page:+n.dataset.page,fit:sh.getAttribute('data-p423-layout'),lines:rs.length,words:sh.getAttribute('data-p423-words'),badges:sh.getAttribute('data-p423-badges'),num:f.textContent,footerVisible:r(f).height>0&&getComputedStyle(f).clipPath==='none',footerSafe:r(f).top>=lowest-.5,headerSafe:!h||r(h).bottom<=highest+.5,header:h?.textContent||''}})});
   const initial=await proof();assert.ok(initial.every(x=>x.fit==='pass'&&x.footerVisible&&x.footerSafe&&x.headerSafe&&/[٠-٩]/.test(x.num)&&x.header==='سورة البقرة'));console.log('SHARED LAYOUT / PAGE LABELS PASS',JSON.stringify(initial));
   for(const page of [1,9,3]){
    await p.evaluate(page=>openPage(page),page);await p.waitForFunction(page=>__BASAIR_P412_SPREAD__.status().shown===page&&!__BASAIR_P412_SPREAD__.status().pending,page,{timeout:20000});
    const x=await proof();assert.deepEqual(x.map(z=>z.page),[page,page+1]);assert.ok(x.every(z=>z.fit==='pass'&&z.footerVisible&&z.footerSafe&&z.headerSafe),JSON.stringify(x));console.log('EXACT SHARED PAGE PAIR PASS',JSON.stringify(x));
    if(page!==3)await p.screenshot({path:__dirname+'/shared-digital-'+page+'.png'});
   }
 }
 if(ed==='digital'){const cd=await c.newCDPSession(p);await cd.send('DOM.enable');await cd.send('CSS.enable');const {root}=await cd.send('DOM.getDocument');const fonts=[];for(const sel of ['#stableDigitalHost .quranWord','#basairP412Spread .quranWord']){const {nodeId}=await cd.send('DOM.querySelector',{nodeId:root.nodeId,selector:sel});fonts.push((await cd.send('CSS.getPlatformFontsForNode',{nodeId})).fonts)}console.log('ACTUAL FONTS',JSON.stringify(fonts));await cd.detach()}
 await tap('#p412HideBars');await p.waitForTimeout(200);let im=await state();assert.ok(im.box.w>s.box.w&&im.badCount===0);await tap('#p412ShowBars');await p.waitForTimeout(200);
 if(process.env.RESIZE){await p.setViewportSize({width:width+110,height:height+45});await p.waitForTimeout(500);assert.ok((await state()).st.fit.ok&&(await state()).badCount===0);await p.setViewportSize({width,height});await p.waitForTimeout(500);assert.ok((await state()).st.fit.ok&&(await state()).badCount===0);console.log('RESIZE PASS')}

 assert.ok(await p.locator('#p423Size').isVisible());assert.ok(await p.locator('#p423SizeUp').isVisible());
 await tap('#p423SizeUp');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().fit.zoom===1.15);let z=await state();assert.ok(z.leaves[0].h>s.leaves[0].h*1.1);assert.ok(Math.abs(z.leaves[0].w/z.leaves[0].h-s.leaves[0].w/s.leaves[0].h)<.006);assert.equal(z.badCount,0);
 await tap('#p423SizeDown');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().fit.zoom===1);
 if(process.env.RETRY){
  await p.evaluate(()=>document.getElementById('p412Next').click());await p.waitForTimeout(100);
  const delayed=await state();assert.equal(delayed.st.shown,3);assert.deepEqual(delayed.leaves.map(x=>x.p),[3,4]);assert.ok(delayed.leaves.every(l=>l.img?.[0]>0));assert.equal(await p.evaluate(()=>__BASAIR_P414_CURL__.status().active),false);
  await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().retryAt>0,null,{timeout:18000});
  assert.equal((await state()).st.shown,3);
  await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5&&!__BASAIR_P412_SPREAD__.status().pending,null,{timeout:20000});
  assert.deepEqual((await state()).leaves.map(x=>x.p),[5,6]);console.log('RETRY PASS',await p.evaluate(()=>__P423RETRY()));
  await tap('#p412Prev');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===3);
 }
 if((ed!=='tajwid'||process.env.COLORED_NAV)&&!process.env.FOCUS_FOLLOW){
 await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().warm.length===2&&__BASAIR_P412_SPREAD__.status().warm.every(t=>t.ready),null,{timeout:20000});
 console.log('WARM',await p.evaluate(()=>__BASAIR_P412_SPREAD__.status().warm));
 // Buttons and rapid queue: go back to 1 and press forward twice.
 await tap('#p412Prev');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===1);
 await p.evaluate(()=>{document.getElementById('p412Next').click();document.getElementById('p412Next').click()});
 await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5&&!__BASAIR_P412_SPREAD__.status().pending,null,{timeout:20000});
 assert.deepEqual((await state()).leaves.map(x=>x.p),[5,6]);assert.equal((await state()).badCount,0);
 // Real pointer events from inside each leaf (not merely its edge).
 await p.evaluate(()=>{window.__P423TESTPTR=[];for(const n of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])document.addEventListener(n,e=>{if(e.target.closest?.('#basairP412Spread')){window.__P423TESTPTR.push([n,e.clientX,e.clientY,e.isPrimary,e.pointerId,e.button,e.target.tagName]);if(window.__P423TESTPTR.length>30)window.__P423TESTPTR.shift()}},true)});const swipe=async(dir)=>{const l=await p.locator('.p412-spread>.p412-leaf[data-side="'+(dir===1?'right':'left')+'"]').boundingBox();const x=l.x+l.width*.5,y=l.y+l.height*.5,dx=l.width*.43*dir;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:10});console.log('DURING SWIPE',dir,await p.evaluate(()=>({curl:__BASAIR_P414_CURL__.status(),spread:__BASAIR_P412_SPREAD__.status()})));await p.mouse.up();await p.waitForTimeout(500);console.log('AFTER SWIPE',dir,await p.evaluate(()=>({curl:__BASAIR_P414_CURL__.status(),spread:__BASAIR_P412_SPREAD__.status(),events:window.__P423TESTPTR})))};
 await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().warm.some(t=>t.key.startsWith('3|')&&t.ready));await swipe(-1);
 await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===3,null,{timeout:20000});
 await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().warm.some(t=>t.key.startsWith('5|')&&t.ready));await swipe(1);
 await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5,null,{timeout:20000});
 await tap('#p412Prev');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===3);
 console.log('BIDIRECTIONAL SWIPE AND RAPID QUEUE PASS');
 }
 await tap('#p412PageTools');await p.waitForFunction(()=>document.getElementById('ayahSideRail').classList.contains('open'));assert.equal((await state()).st.visible,false);await p.evaluate(()=>__BASAIR_RC20__.close());await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible);
 if(process.env.FOLLOW){await p.evaluate(()=>openPage(4));await p.waitForFunction(()=>+document.getElementById('readerPageInput').value===4);await tap('#p415FollowOpen');await p.waitForFunction(()=>document.getElementById('sequenceSheetV10').classList.contains('open'));await p.locator('#sequenceSpeedV10').selectOption('6');await tap('#sequenceSilentV10,#sequenceSilentV178');await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.page===4,null,{timeout:20000});
 await p.evaluate(()=>document.getElementById('p415FollowPause').click());await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused);
 await tap('#p423FollowOptions');await p.waitForFunction(()=>document.getElementById('sequenceSheetV10').classList.contains('open'));
 assert.ok(await p.evaluate(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused));
 await tap('#sequenceCloseV10');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible);await p.evaluate(()=>document.getElementById('p415FollowPause').click());
 console.log('FOLLOW SETTINGS WHILE PAUSED PASS');await p.waitForFunction(()=>__BASAIR_P414_CURL__.status().active,null,{timeout:30000});await p.evaluate(()=>document.getElementById('p415FollowPause').click());await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.paused);let held=await p.evaluate(()=>__BASAIR_P414_CURL__.status());await p.waitForTimeout(850);let held2=await p.evaluate(()=>__BASAIR_P414_CURL__.status());assert.ok(held2.active);assert.equal(held.progress,held2.progress);await p.evaluate(()=>document.getElementById('p415FollowPause').click());try{await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5&&__BASAIR_P414_CURL__.status().autoTurns>0,null,{timeout:12000})}catch(e){console.error('FOLLOW RESUME DIAG',await p.evaluate(()=>({spread:__BASAIR_P412_SPREAD__.status(),curl:__BASAIR_P414_CURL__.status(),follow:((q)=>q&&({page:q.page,paused:q.paused,mode:q.mode,key:q.key}))( __BASAIR_P415_LANDSCAPE_FOLLOW__.session() )})));throw e}await p.evaluate(()=>document.getElementById('p415FollowStop').click());console.log('FOLLOW PAUSE/RESUME PASS',JSON.stringify(held2))}
 await tap('#p412Close');await p.waitForFunction(()=>!__BASAIR_P412_SPREAD__.status().enabled);const f=await state();assert.equal(f.mainPage,process.env.FOLLOW?5:3);assert.equal(f.selected,s.selected);assert.equal(f.print,s.print);
 }
 console.log('PASS',ed,font,width,height,process.env.DARK?'night':'day')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
