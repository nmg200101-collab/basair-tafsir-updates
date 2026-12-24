const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.js');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto'),{pathToFileURL}=require('node:url');
const fixture=process.env.FIXTURE_ROOT||'/workspace/scratch/86497fd55a7f',web=process.env.V716_WEB||__dirname+'/base/assets/www';
const local=n=>fs.existsSync(path.join(__dirname,n))?path.join(__dirname,n):path.resolve(__dirname,'../../modules/tilawa/p424',n);
const media=(r,f)=>{const b=fs.readFileSync(f),h={'access-control-allow-origin':'*','content-type':'audio/mpeg','accept-ranges':'bytes'},rng=r.request().headers().range?.match(/^bytes=(\d+)-(\d*)$/);if(!rng)return r.fulfill({body:b,headers:{...h,'content-length':String(b.length)}});const st=+rng[1],end=Math.min(b.length-1,rng[2]?+rng[2]:b.length-1);if(st>end)return r.fulfill({status:416,headers:{...h,'content-range':'bytes */'+b.length}});return r.fulfill({status:206,body:b.subarray(st,end+1),headers:{...h,'content-length':String(end-st+1),'content-range':'bytes '+st+'-'+end+'/'+b.length}})};
(async()=>{
const b=await chromium.launch({executablePath:fixture+'/p356/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files']});
try{
 const c=await b.newContext({viewport:{width:369,height:730},deviceScaleFactor:2.625,isMobile:true,hasTouch:true});
 await c.route('https://**/*',async r=>{
  const u=r.request().url(),n=u.match(/\/hafs-wasat\/(\d+)\.jpg$/)?.[1];
  if(n)for(const s of ['/p356/','/p369/pages/']){const f=fixture+s+n+'.jpg';if(fs.existsSync(f))return r.fulfill({path:f,headers:{'access-control-allow-origin':'*'}})}
  const m=u.match(/\/(Page\d{3}|\d{6})\.mp3$/)?.[1];
  if(m){const f=[fixture+'/p357/'+(u.includes('/Alafasy_64kbps/')?'Alafasy_64kbps/':u.includes('/Alafasy_128kbps/')?'Alafasy_128kbps/':'')+m+'.mp3',fixture+'/p376/media/'+m+'.mp3',fixture+'/p362-follow/media/'+m+'.mp3'].find(x=>fs.existsSync(x));if(f)return media(r,f)}
  return r.abort()
 });
 const p=await c.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));const cd=await c.newCDPSession(p);
 const tap=sel=>p.locator(sel).filter({visible:true}).first().tap({timeout:12000});
 const touch=(type,points)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((q,i)=>({x:q[0],y:q[1],id:i+1,radiusX:3,radiusY:3,force:.7}))});
 const pinch=async(x,y,start,end,onMove)=>{await touch('touchStart',[[x-start,y],[x+start,y]]);for(let i=1;i<=8;i++){let d=start+(end-start)*i/8;await touch('touchMove',[[x-d,y],[x+d,y]]);await p.waitForTimeout(18)}if(onMove)await onMove();await touch('touchEnd',[]);};
 const drag=async(x,y,dx,dy)=>{await touch('touchStart',[[x,y]]);for(let i=1;i<=9;i++){await touch('touchMove',[[x+dx*i/9,y+dy*i/9]]);await p.waitForTimeout(16)}await touch('touchEnd',[])};
 await p.goto(pathToFileURL(web+'/index.html').href,{waitUntil:'commit'});
 await p.waitForFunction(()=>window.BasairUniversalOTA&&window.__BASAIR_FACTORY_START__);await p.evaluate(()=>window.__BASAIR_FACTORY_START__);
 await p.waitForFunction(()=>BasairUniversalOTA.status().some(x=>x.message.includes('تم اعتماد التحديث الشامل بنجاح')),null,{timeout:35000});
 assert.equal(await p.evaluate(()=>BasairUniversalOTA.baseVersion),717);
 assert.equal(await p.evaluate(async()=>(await BasairUniversalOTA.info()).sequence),284);
 if(!process.env.BASELINE){
  const data=['p412-landscape-spread.js','p414-landscape-fold.js','p415-landscape-follow.js','p189-size-shortcut-native-tools.js'].map(f=>{const bytes=fs.readFileSync(local(f));return {path:'modules/tilawa/p423/'+f,b:bytes.toString('base64'),sha:crypto.createHash('sha256').update(bytes).digest('hex')}});if(process.env.P424_FONT){const bytes=fs.readFileSync(fixture+'/p424-fonts/p423-page-layout.js');data.push({path:'modules/tilawa/p423/p423-page-layout.js',b:bytes.toString('base64'),sha:crypto.createHash('sha256').update(bytes).digest('hex')})}
  await p.evaluate(async data=>{const db=await new Promise((res,rej)=>{let q=indexedDB.open('basair:p121:universal:db',1);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
   await new Promise((res,rej)=>{let t=db.transaction('meta','readwrite'),o=t.objectStore('meta'),q=o.get('state');q.onsuccess=()=>{let s=q.result;if(s.highestSequence!==283)throw Error('not V716 factory 283');let mod=s.active.tilawa;for(const x of data){const v=Uint8Array.from(atob(x.b),c=>c.charCodeAt(0));mod.files[x.path]=v.buffer;const a=mod.assets.find(a=>a.path===x.path);if(!a)throw Error('missing '+x.path);a.sha256=x.sha;a.size=v.length;}o.put(s,'state')};t.oncomplete=res;t.onerror=()=>rej(t.error)});db.close()},data);
  await p.reload({waitUntil:'commit'})
 }
 await p.waitForFunction(()=>window.__BASAIR_P412_SPREAD__&&window.__BASAIR_P414_CURL__&&window.__BASAIR_P189_NATIVE_TOOLS__,null,{timeout:30000});
 await p.evaluate(async()=>{for(let n of [1,2,3,4,5,6])try{await basairPack.downloadPage(n)}catch{};__BASAIR_TILAWA_STEP132__.enter();openPage(3)});
 await p.waitForFunction(()=>document.querySelector('#pageReading img[data-mushaf-page="3"]')?.naturalWidth>0,null,{timeout:20000});
 const digital=process.env.EDITION==='digital';
 if(digital){await p.evaluate(()=>__BASAIR_RC20__.open());await tap('#p423DisplayFonts');await tap('#v181FontPrimary [data-v181font="digital"]');await p.evaluate(()=>__BASAIR_RC20__.close());await p.waitForFunction(()=>document.body.classList.contains('stableDigital'))}
 const landscapeState=()=>p.evaluate(()=>({st:__BASAIR_P412_SPREAD__.status(),curl:__BASAIR_P414_CURL__.status(),page:+document.getElementById('readerPageInput').value,viewport:visualViewport.scale}));
 const portraitState=()=>p.evaluate(()=>{let r=document.getElementById('mushafReader'),v=document.getElementById('printEditionViewport'),h=document.getElementById('b274LargeTextHost'),fixed=document.body.classList.contains('p424FixedSheet'),sc=fixed?document.querySelector('#pageReading .mushafWrap'):document.body.classList.contains('stableDigital')&&h&&h.scrollHeight>h.clientHeight?h:v?.getAttribute('data-b313-active')==='1'?v:r;return {st:__BASAIR_P189_NATIVE_TOOLS__.status(),page:+document.getElementById('readerPageInput').value,scale:__BASAIR_B330_ZOOM__.scale(),scroll:[sc.scrollLeft,sc.scrollTop],range:[sc.scrollWidth-sc.clientWidth,sc.scrollHeight-sc.clientHeight],viewport:visualViewport.scale,digital:document.body.classList.contains('stableDigital'),reader:fixed?'#pageReading .mushafWrap':'#'+sc.id,fixed}});
 const landscape=async()=>{
  await p.evaluate(()=>__BASAIR_RC20__.open());await p.evaluate(()=>document.getElementById('p412LandscapeToggle').click());await p.setViewportSize({width:+(process.env.WIDTH||698),height:+(process.env.HEIGHT||348)});
  await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().visible&&__BASAIR_P412_SPREAD__.status().fit?.ok,null,{timeout:30000});const arrows=await p.evaluate(()=>{const p=document.getElementById('p412Prev'),n=document.getElementById('p412Next'),l=document.querySelector('.p412-live');return {prev:[p.parentElement.tagName,p.getBoundingClientRect().x,p.querySelector('path').getAttribute('d')],next:[n.parentElement.tagName,n.getBoundingClientRect().x,n.querySelector('path').getAttribute('d')],counter:[l.textContent,getComputedStyle(l).whiteSpace,l.clientWidth,l.scrollWidth]}});
  assert.equal(arrows.prev[0],'HEADER');assert.equal(arrows.next[0],'FOOTER');assert.ok(arrows.prev[1]>arrows.next[1]);assert.match(arrows.prev[2],/L21 10/);assert.match(arrows.next[2],/L3 10/);assert.equal(arrows.counter[1],'nowrap');assert.ok(arrows.counter[3]<=arrows.counter[2]+1);console.log('PHYSICAL RTL NAV PASS',JSON.stringify(arrows));
  if(digital&&process.env.P424_FONT){const ratio=()=>p.evaluate(()=>[...document.querySelectorAll('.p412-spread>.p412-leaf')].map(n=>({p:+n.dataset.page,ratio:n.clientWidth/n.clientHeight,expected:__BASAIR_P423_PAGE_LAYOUT__.pageRatio(+n.dataset.page)})));let q=await ratio();assert.ok(q.every(x=>Math.abs(x.ratio-x.expected)<.006),JSON.stringify(q));console.log('P424 NORMAL DIGITAL RATIO PASS',JSON.stringify(q));await tap('#p412Prev');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===1&&!__BASAIR_P412_SPREAD__.status().pending);q=await ratio();assert.ok(q.every(x=>Math.abs(x.ratio-x.expected)<.006),JSON.stringify(q));console.log('P424 OPENING DIGITAL RATIO PASS',JSON.stringify(q));await tap('#p412Next');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===3&&!__BASAIR_P412_SPREAD__.status().pending);}

  const box=await p.locator('.p412-spread').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
  let pair=(await landscapeState()).st.shown;
  await pinch(x,y,55,103,async()=>{const s=await landscapeState();assert.ok(s.st.pinching);assert.equal(s.st.shown,pair);assert.equal(s.curl.active,false);assert.ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.p412-spread>.p412-leaf')).transform!=='none'));console.log('LIVE TWO-CONTACT SCALE PREVIEW PASS')});
  await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().zoom>1.65&&!__BASAIR_P412_SPREAD__.status().pinching&&__BASAIR_P412_SPREAD__.status().fit?.ok,null,{timeout:30000});let z=await landscapeState();assert.equal(z.st.shown,pair);assert.equal(z.page,3);assert.equal(z.viewport,1);assert.ok(z.st.anchor);
  assert.ok(Math.abs(z.st.anchor.error[0])<5&&Math.abs(z.st.anchor.error[1])<5,JSON.stringify(z.st.anchor));console.log('ANCHOR PINCH PASS',JSON.stringify(z.st.anchor),z.st.zoom);
  const before=z.st.pan;await drag(x,y,-50,-55);z=await landscapeState();assert.equal(z.st.shown,pair);assert.equal(z.curl.active,false);assert.ok(Math.abs(z.st.pan[0]-before[0])>5&&Math.abs(z.st.pan[1]-before[1])>5,JSON.stringify({before,after:z.st.pan}));console.log('FREE XY PAN PASS',JSON.stringify({before,after:z.st.pan}));
  await drag(x,y,180,100);z=await landscapeState();assert.equal(z.st.shown,pair);assert.ok(z.st.pan[0]<=1&&z.st.pan[1]>=0);console.log('PAN BOUNDS NO TELEPORT PASS',z.st.pan);
  await tap('#p412Next');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5&&!__BASAIR_P412_SPREAD__.status().pending,null,{timeout:20000});assert.ok((await landscapeState()).st.zoom>1.65);
  await tap('#p412Prev');await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===3&&!__BASAIR_P412_SPREAD__.status().pending);console.log('ZOOMED EXPLICIT EDGE NAV PASS');
  await pinch(x,y,104,45);await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().zoom===1&&__BASAIR_P412_SPREAD__.status().fit?.ok);z=await landscapeState();assert.equal(z.st.shown,3);assert.deepEqual(z.st.pan,[0,0]);console.log('PINCH RESET FIT PASS');
  // Fit-mode actual right-directed swipe turns the left leaf and reveals next pair.
  await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().warm.some(t=>t.key.startsWith('5|')&&t.ready));
  const l=await p.locator('.p412-spread>.p412-leaf[data-side="left"]').boundingBox(),lx=l.x+l.width*.3,ly=l.y+l.height*.55,dist=l.width*.52;
  await touch('touchStart',[[lx,ly]]);for(let i=1;i<=7;i++){await touch('touchMove',[[lx+dist*i/7,ly]]);await p.waitForTimeout(25)}
  const fold=await landscapeState();assert.ok(fold.curl.active&&fold.curl.realReveal&&fold.curl.realReverse,JSON.stringify(fold.curl));await touch('touchEnd',[]);
  await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().shown===5&&!__BASAIR_P412_SPREAD__.status().pending,null,{timeout:15000});console.log('REAL FIT CURL PASS',JSON.stringify(fold.curl));
  if(process.env.FOLLOW){
   await tap('#p415FollowOpen');await p.locator('#sequenceSpeedV10').selectOption('0.25');await tap('#sequenceSilentV10,#sequenceSilentV178');
   await p.waitForFunction(()=>__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.page===5&&__BASAIR_P412_SPREAD__.status().visible,null,{timeout:20000});const initial=await p.evaluate(()=>({p:__BASAIR_B345_SEQUENCE__.state.progress,g:__BASAIR_B345_SEQUENCE__.state.generation}));
   await pinch(x,y,55,103);await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().zoom>1.65);const after=await p.evaluate(()=>({p:__BASAIR_B345_SEQUENCE__.state.progress,g:__BASAIR_B345_SEQUENCE__.state.generation,page:__BASAIR_B345_SEQUENCE__.state.page,r:__BASAIR_B345_SEQUENCE__.state.running}));
   assert.ok(after.r&&after.page===5&&after.g===initial.g&&after.p>=initial.p);const label=await p.evaluate(()=>{const n=document.querySelector('.p412-live');return [n.textContent,n.clientWidth,n.scrollWidth,n.getAttribute('aria-label')]});assert.ok(label[2]<=label[1]+1);console.log('SILENT CONTINUITY + ONE-LINE COUNTER PASS',JSON.stringify({initial,after,label}));
   await tap('#p415FollowStop');await p.waitForFunction(()=>!__BASAIR_P415_LANDSCAPE_FOLLOW__.session());
  }
  if(process.env.AUDIO){
   if((await landscapeState()).st.zoom>1){await pinch(x,y,105,45);await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().zoom===1)}
   await tap('#p415FollowOpen');await p.locator('#sequenceSpeedV10').selectOption('0.25');await p.locator('#sequenceReciterV17').selectOption('maher');await p.locator('#p371AudioTimingMode').selectOption('target');await tap('#sequenceAudioV10');
   await p.waitForFunction(()=>{const a=document.getElementById('tilawaAudio');return a.currentTime>1&&!a.paused&&__BASAIR_P415_LANDSCAPE_FOLLOW__.session()?.page===5&&__BASAIR_P412_SPREAD__.status().visible},null,{timeout:30000});
   const audioState=()=>p.evaluate(()=>{const a=document.getElementById('tilawaAudio'),s=__BASAIR_B345_SEQUENCE__.state;return {page:s.page,g:s.generation,time:a.currentTime,rate:a.playbackRate,paused:a.paused,r:s.running,ink:__BASAIR_P415_LANDSCAPE_FOLLOW__.status()}});let q=await audioState();
   await pinch(x,y,55,103);await p.waitForFunction(()=>__BASAIR_P412_SPREAD__.status().zoom>1.65&&__BASAIR_P412_SPREAD__.status().fit?.ok);let after=await audioState();assert.ok(after.r&&!after.paused&&after.page===q.page&&after.g===q.g&&after.time>=q.time&&Math.abs(after.rate-q.rate)<.06);console.log('AUDIO OWNER PINCH CONTINUITY PASS',JSON.stringify({q,after}));
   await tap('#p415FollowStop');await p.waitForFunction(()=>!__BASAIR_P415_LANDSCAPE_FOLLOW__.session()&&document.getElementById('tilawaAudio').paused);
  }
  await p.screenshot({path:__dirname+'/p424-landscape-'+(digital?'digital':'original')+'.png'});
  await tap('#p412Close');await p.setViewportSize({width:369,height:730});await p.waitForFunction(()=>!__BASAIR_P412_SPREAD__.status().enabled);
 };
 const portrait=async()=>{
  await p.evaluate(()=>openPage(3));await p.waitForFunction(()=>+document.getElementById('readerPageInput').value===3);
  const content=digital?'#stableDigitalHost':'#mushafPage';await p.waitForFunction(sel=>{let r=document.querySelector(sel)?.getBoundingClientRect();return r?.width>100&&r.height>150},content);
  const r=await p.locator(content).boundingBox(),x=r.x+r.width*.5,y=Math.min(570,r.y+r.height*.45);
  console.log('PORTRAIT ENTRY',JSON.stringify(await p.evaluate(({x,y})=>{const target=t=>{const n=document.elementFromPoint(t,y);return n&&{tag:n.tagName,id:n.id,classes:n.className,ancestor:n.closest('#pageReading,#mushafPage,#b345NormalStack,#b274LargeTextHost')?.id,blocked:n.closest('button,input,select,textarea,[role="button"],#mushafDock,#ayahSideRail,.sheet')?.outerHTML.slice(0,180)}};return {body:document.body.className,active:document.getElementById('mushafReader').className,orientation:matchMedia('(orientation: landscape)').matches,modal:['navSheet','quranSearchSheet','sequenceSheetV10','ayahSideRail','textSelectSheet','markSheet','sheet','tafsirSheet','fontSheet'].filter(id=>document.getElementById(id)?.classList.contains('open')),status:__BASAIR_P189_NATIVE_TOOLS__.status(),targets:[target(x-45),target(x+45)]}}, {x,y})));
  await p.evaluate(()=>{window.__portraitEvents=[];for(const type of ['touchstart','touchmove','touchend','touchcancel'])window.addEventListener(type,e=>{if(window.__portraitEvents.length<15)window.__portraitEvents.push([type,e.touches.length,e.target?.tagName,e.target?.id,Array.from(e.touches).map(t=>[t.target?.tagName,t.target?.id,t.target?.className]),__BASAIR_P189_NATIVE_TOOLS__.status().portraitPinch])},{capture:true,passive:true})});

  await pinch(x,y,45,89,async()=>{const z=await portraitState();if(!z.st.portraitPinch)console.log('PORTRAIT TOUCH DIAG',JSON.stringify(z),JSON.stringify(await p.evaluate(()=>window.__portraitEvents)));assert.ok(z.st.portraitPinch);assert.equal(z.page,3);assert.equal(z.viewport,1);console.log('PORTRAIT TWO CONTACT PREVIEW PASS')});
  if(digital)await p.waitForFunction(()=>__BASAIR_P189_NATIVE_TOOLS__.status().fixedSheet&&__BASAIR_P189_NATIVE_TOOLS__.status().portraitScale>=175&&__BASAIR_P189_NATIVE_TOOLS__.status().portraitAnchor,null,{timeout:25000});
  else await p.waitForFunction(()=>__BASAIR_B330_ZOOM__.scale()>=175&&__BASAIR_P189_NATIVE_TOOLS__.status().portraitAnchor,null,{timeout:25000});
  let z=await portraitState();assert.equal(z.page,3);assert.equal(z.viewport,1);assert.ok(z.range[0]>20&&z.range[1]>20,JSON.stringify(z));const anchor=z.st.portraitAnchor;for(let i=0;i<2;i++){if(anchor.clamped?.[i]){assert.ok(Math.abs(anchor.error[i]-(anchor.desiredScroll[i]-anchor.scroll[i]))<2,JSON.stringify(anchor));assert.ok(anchor.scroll[i]<=1||Math.abs(anchor.scroll[i]-anchor.range[i])<2,JSON.stringify(anchor))}else assert.ok(Math.abs(anchor.error[i])<4,JSON.stringify(anchor))};console.log('PORTRAIT ANCHORED PINCH PASS',JSON.stringify(z));
  if(digital){assert.equal(z.scale,100);const geometry=await p.evaluate(()=>{const h=document.getElementById('stableDigitalHost'),pg=document.getElementById('mushafPage');return {rows:h.querySelectorAll('.exactLine').length,words:h.querySelectorAll('.quranWord').length,fit:h.dataset.p423Layout,ratio:pg.offsetWidth/pg.offsetHeight,scaled:pg.getBoundingClientRect().width/pg.offsetWidth,base:[pg.offsetWidth,pg.offsetHeight],box:[pg.getBoundingClientRect().x,pg.getBoundingClientRect().y,pg.getBoundingClientRect().width,pg.getBoundingClientRect().height],scale:getComputedStyle(pg).transform,large:document.body.classList.contains('b274LargeMushaf')}});assert.equal(geometry.rows,15);assert.ok(geometry.words>100&&geometry.fit==='pass'&&!geometry.large&&geometry.scale!=='none'&&Math.abs(geometry.scaled-z.st.portraitScale/100)<.02);console.log('PORTRAIT FIXED EXACT SHEET PASS',JSON.stringify(geometry))}
  const sc=await p.locator(z.reader).boundingBox(),cx=sc.x+sc.width/2,cy=sc.y+sc.height/2,before=z.scroll;
  // Native scrolling can axis-lock a diagonal touch; verify both real axes.
  await drag(cx,cy,-70,0);await p.waitForTimeout(230);let horizontal=await portraitState();assert.equal(horizontal.page,3);assert.ok(Math.abs(horizontal.scroll[0]-before[0])>5,JSON.stringify({before,after:horizontal.scroll}));
  await drag(cx,cy,0,-70);await p.waitForTimeout(230);z=await portraitState();assert.equal(z.page,3);assert.ok(Math.abs(z.scroll[1]-horizontal.scroll[1])>5,JSON.stringify({before:horizontal.scroll,after:z.scroll}));console.log('PORTRAIT FREE XY PAN PASS',JSON.stringify({before,horizontal:horizontal.scroll,after:z.scroll,range:z.range}));
  if(digital){const bounds=await p.evaluate(()=>{const sc=document.querySelector('#pageReading .mushafWrap'),pg=document.getElementById('mushafPage'),r=()=>pg.getBoundingClientRect(),view=sc.getBoundingClientRect(),sx=sc.scrollLeft,sy=sc.scrollTop;sc.scrollLeft=0;sc.scrollTop=0;const first=r();sc.scrollLeft=sc.scrollWidth-sc.clientWidth;sc.scrollTop=sc.scrollHeight-sc.clientHeight;const last=r();sc.scrollLeft=sx;sc.scrollTop=sy;return {left:first.left-view.left,top:first.top-view.top,right:last.right-view.right,bottom:last.bottom-view.bottom};});console.log('FIXED SHEET FULL EDGE BOUNDS',JSON.stringify(bounds));assert.ok(Object.values(bounds).every(x=>Math.abs(x)<3),JSON.stringify(bounds));}
  await p.screenshot({path:__dirname+'/p424-portrait-'+(digital?'digital':'original')+'.png'});
  await pinch(cx,cy,103,45);await p.waitForFunction(()=>__BASAIR_B330_ZOOM__.scale()===100&&!__BASAIR_P189_NATIVE_TOOLS__.status().fixedSheet&&__BASAIR_P189_NATIVE_TOOLS__.status().portraitCommits>=2,null,{timeout:25000});z=await portraitState();assert.equal(z.page,3);assert.equal(z.viewport,1);console.log('PORTRAIT PINCH RESET PASS',JSON.stringify(z.st));
 };
 if(process.env.MODE!=='portrait')await landscape();
 if(process.env.MODE!=='landscape')await portrait();
 console.log('PASS P424 '+(digital?'digital':'original')+' '+(process.env.MODE||'both'));
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
