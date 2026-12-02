/* P226 actual Android WebView QA. Run only after exact V695 + pinned assets
 * are installed in a disposable QA package. No production enablement. */
(async function(w,d){
 'use strict';
 const checks=[],E=id=>d.getElementById(id),root=()=>E('p226Reader'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const log=s=>console.log('P226_FULL '+s);
 const until=async(fn,ms=12000)=>{const end=Date.now()+ms;while(Date.now()<end){if(fn())return true;await sleep(100)}return false};
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const bounded=(p,ms=15000)=>{let timer;return Promise.race([Promise.resolve(p),new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('deadline')),ms))]).finally(()=>clearTimeout(timer))};
 const get=label=>Array.from(root().querySelectorAll('select')).find(n=>n.getAttribute('aria-label')===label);
 function change(label,value){const n=get(label);assert(n,'missing setting '+label);const panel=n.closest('.p226-settings');if(panel?.hidden)click('الأدوات');assert(!panel||!panel.hidden,'settings inaccessible');n.value=String(value);assert(n.value===String(value),'unsupported value '+value);n.dispatchEvent(new Event('change',{bubbles:true}));if(panel)click('إغلاق الأدوات')}
 function click(label){const b=Array.from(root().querySelectorAll('button')).find(n=>n.textContent===label);assert(b&&!b.disabled,'unavailable button '+label);b.click()}
 function card(){return root()?.querySelector('.p226-card')}
 function view(){return root()?.querySelector('.p226-viewport')}
 function visible(n){if(!n)return false;const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(n).display!=='none'}
 async function capture(name){
  assert(/^[a-z0-9-]{1,40}$/.test(name),'invalid capture name');
  w.__P226_QA_CAPTURE_ACK__=null;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  log('CAPTURE '+name);
  assert(await until(()=>w.__P226_QA_CAPTURE_ACK__?.name===name,8000),'capture unavailable '+name);
  assert(w.__P226_QA_CAPTURE_ACK__.ok===true,'capture failed '+name);
 }
 let reader;
 async function test(name,fn){log('CASE_START '+name);try{await fn();checks.push({name,pass:true});log('PASS '+name)}catch(e){checks.push({name,pass:false,error:String(e)});log('FAIL '+name+' '+String(e))}finally{reader?.close();await sleep(200)}}
 async function open(page){assert(await bounded(reader.open(page),27000),'page '+page+' unavailable');assert(await until(()=>card()?.dataset.page===String(page)&&card()?.querySelector('.p226-raster')?.naturalWidth>0),'page image missing '+page);assert(visible(card()),'card not visible');}
 function geometry(){const r=card().getBoundingClientRect(),v=view().getBoundingClientRect(),im=card().querySelector('.p226-raster'),a=im.getBoundingClientRect(),n=card().querySelector('.p226-page-medallion');assert(view().clientHeight>=root().clientHeight*.75,'reading area below 75%');assert(Math.abs(r.width-view().clientWidth)<=1&&Math.abs(r.height-view().clientHeight)<=1,'100% edge-to-edge geometry');assert(a.left>=r.left-1&&a.right<=r.right+1&&a.top>=r.top-1&&a.bottom<=r.bottom+1,'raster outside card');assert(Math.abs(a.width/a.height-im.naturalWidth/im.naturalHeight)<.01,'raster distorted');assert(visible(n)&&n.getBoundingClientRect().top>=a.bottom-1,'page footer overlaps image');return {w:r.width,h:r.height,imageW:a.width,imageH:a.height,viewportW:v.width,viewportH:v.height}}
 async function seed(){
  const fixtures=w.__P226_QA_ORIGINAL_FIXTURES__;assert(Array.isArray(fixtures)&&[1,2,3,4,5,106,107,604].every(p=>fixtures.some(f=>f.page===p)),'missing exact image fixtures');
  const step=async(name,fn,ms=12000)=>{log('SEED_START '+name);try{const out=await bounded(Promise.resolve().then(fn),ms);log('SEED_PASS '+name);return out}catch(e){throw Error('seed '+name+': '+String(e))}};
  log('ORIGIN '+location.origin+' INDEXEDDB '+typeof indexedDB);
  // Share the native reader's existing database connection/promise; don't
  // compete with its startup IndexedDB open or close the application's DB.
  assert(typeof w.__P226_QA_OPEN_NATIVE_DB__==='function','native cache open port unavailable');
  assert(await until(()=>d.readyState==='complete',30000),'document startup incomplete');
  const db=await step('open-native-db',()=>w.__P226_QA_OPEN_NATIVE_DB__(),45000);
  assert(db?.name==='basair-mushaf-pack-v2-original'&&db.objectStoreNames.contains('pages'),'unexpected native database schema');
  {
   for(const f of fixtures){
    const raw=Uint8Array.from(atob(f.base64),c=>c.charCodeAt(0));assert(raw.length===f.size&&raw[0]===255&&raw[1]===216,'invalid fixture '+f.page);
    await step('write-'+f.page,()=>new Promise((resolve,reject)=>{
     const t=db.transaction('pages','readwrite');t.objectStore('pages').put(new Blob([raw],{type:'image/jpeg'}),f.page);t.oncomplete=resolve;t.onabort=t.onerror=()=>reject(t.error||Error('write aborted'))
    }));
    const saved=await step('read-'+f.page,()=>new Promise((resolve,reject)=>{const q=db.transaction('pages','readonly').objectStore('pages').get(f.page);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error||Error('read failed'))}));
    assert(saved?.size===f.size,'cache size mismatch '+f.page);
   }
  }
  for(const p of [1,4,604]){
   const uri=await step('native-resolve-'+p,()=>w.__BASAIR_PRINT_BRIDGE__.resolvePage(p));
   assert(typeof uri==='string'&&uri.startsWith('blob:'),'native resolver did not return cached page '+p);
   await step('image-decode-'+p,async()=>{const im=new Image();im.src=uri;await im.decode();assert(im.naturalWidth>0&&im.naturalHeight>0,'decode '+p)})
  }
 }

 try{
  log('SCRIPT_STARTED');assert(await until(()=>w.__BASAIR_PRINT_BRIDGE__?.resolvePage&&typeof w.openPage==='function'&&w.__BASAIR_P226_READER__,25000),'native ports unavailable');
  reader=w.__BASAIR_P226_READER__;assert(!root(),'optional edition must not auto-open');assert(await until(()=>E('p226Entry')&&w.__BASAIR_P226_OTA_ENTRY__?.status().installed),'OTA entry not mounted');
  log('NATIVE_PORTS_READY');await seed();log('CACHE_READY');w.openPage(4);assert(await until(()=>d.body.classList.contains('reader-active')),'reader not active');assert(reader.install(),'idempotent entry mount');assert(d.querySelectorAll('#p226Entry').length===1,'duplicate OTA entry');
  assert(reader.setOpeningTrial(true),'explicit artwork trial');
  await test('opening-page-pair',async()=>{for(const p of [1,2]){await open(p);change('حجم الصفحة',100);assert(await until(()=>card().querySelector('.p226-opening-overlay')),'verified opening overlay '+p);log('GEOMETRY '+p+' '+JSON.stringify(geometry()));await capture('opening-'+p)}});
  await test('ordinary-and-multiple-surah',async()=>{for(const p of [4,106,604]){await open(p);change('حجم الصفحة',100);assert(!card().querySelector('.p226-page-overlay')&&!card().querySelector('.p226-opening-overlay'),'ordinary/multi page must have no added internal artwork '+p);log('GEOMETRY '+p+' '+JSON.stringify(geometry()));await capture('page-'+p)}});
  await test('unreviewed-page-fallback',async()=>{await open(5);assert(!card().querySelector('.p226-page-overlay'),'unreviewed source must remain intact');change('حجم الصفحة',100);geometry()});
  await test('palette-and-zoom',async()=>{await open(4);for(const t of ['green','blue','brown']){click('لون الزخارف');change('لون زخارف المصحف',t);assert(root().dataset.theme===t,'palette not applied '+t);click('إغلاق');await capture('palette-'+t)}change('حجم الصفحة',200);assert(card().offsetWidth>=view().clientWidth*1.99,'200% width');change('حجم الصفحة',100);geometry()});
  await test('silent-vertical-and-pause',async()=>{await open(4);change('حجم الصفحة',100);assert(await until(()=>root().querySelectorAll('.p226-card').length===2),'next page not preloaded');click('متابعة صامتة');assert(await until(()=>view().scrollTop>3,8000),'silent scroll stationary');click('إيقاف مؤقت');const y=view().scrollTop;await sleep(700);assert(Math.abs(view().scrollTop-y)<=1,'pause still moves');click('استئناف');assert(await until(()=>view().scrollTop>y+2,8000),'resume stationary');click('إيقاف')});
  await test('real-audio-clock-and-pause',async()=>{await open(4);change('حجم الصفحة',100);change('القارئ','alafasy');change('نطاق التكرار','page');click('متابعة بالصوت');assert(await until(()=>reader.status().mode==='audio'&&view().scrollTop>3,35000),'real audio/scroll not established');click('إيقاف مؤقت للصوت');const y=view().scrollTop;await sleep(700);assert(Math.abs(view().scrollTop-y)<=1,'audio pause still scrolls');click('استئناف الصوت');assert(await until(()=>view().scrollTop>y+2,12000),'audio resume stationary');click('إيقاف')});
  await test('real-ayah-repeat',async()=>{
   await open(604);change('القارئ','alafasy');change('نطاق التكرار','ayah');change('السورة',112);change('الآية',1);change('عدد مرات التكرار',2);click('متابعة بالصوت');
   assert(await until(()=>reader.audioStatus()?.audio?.phase==='playing'&&reader.audioStatus()?.target?.s===112,35000),'actual ayah audio unavailable');
   assert(await until(()=>reader.audioStatus()?.audio?.round===2,35000),'second ayah repeat not reached');
   assert(await until(()=>!reader.audioStatus()?.active,35000),'ayah repeat did not terminate');assert(reader.status().page===604,'repeat changed page');
  });
  await test('manual-page-crossing',async()=>{
   await open(4);change('حجم الصفحة',100);assert(await until(()=>root().querySelectorAll('.p226-card').length===2),'next page missing');
   const next=root().querySelectorAll('.p226-card')[1],distance=next.offsetTop-card().offsetTop;
   view().dispatchEvent(new WheelEvent('wheel',{deltaY:distance,bubbles:true}));view().scrollTop=distance;
   assert(await until(()=>reader.status().page===5&&card()?.dataset.page==='5'),'manual page promotion failed');
   assert(card().querySelector('.p226-page-medallion')?.textContent==='٥','page number not updated');
  });
  await test('real-surah-repeat',async()=>{
   await open(604);change('القارئ','alafasy');change('نطاق التكرار','surah');change('السورة',112);change('عدد مرات التكرار',2);click('متابعة بالصوت');
   assert(await until(()=>reader.audioStatus()?.audio?.phase==='playing'&&reader.audioStatus()?.target?.s===112,30000),'surah playback unavailable');
   assert(await until(()=>reader.audioStatus()?.round===2,65000),'surah second round not reached');
   assert(await until(()=>!reader.audioStatus()?.active,65000),'surah repeat did not terminate');assert(reader.status().page===604,'surah repeat changed page');
  });
  await test('exit-protection',async()=>{await open(4);reader.uninstall();assert(!E('p226Entry')&&!root(),'cleanup failed');assert(d.body.classList.contains('reader-active'),'native reader not preserved')});
 }catch(e){checks.push({name:'preflight',pass:false,error:String(e)});log('FAIL preflight '+String(e))}
 finally{try{reader?.uninstall()}catch(_){}}
 log('RESULT '+JSON.stringify(checks));log(checks.length===10&&checks.every(c=>c.pass)?'ALL_PASS':'NOT_ALL_PASS')
})(window,document);
