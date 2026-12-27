/* P468 isolated prototype. No production registration or stored preferences. */
import {QvpEngine, CanvasRenderer} from '../vendor/package/web/index.mjs';
import {bridge,projectFollow} from '../canonical-bridge.mjs';
import {createPageSwap} from '../p470/page-swap.mjs';
import {createNavigationIntent} from '../p471/nav-intent.mjs';
import {lockPrintedPage,fitPrintedPage} from '../p472/fixed-page.mjs';
import {wordChoices,hitVerse,meaningNode,currentTafsirOwner,createSelectionEpoch} from '../p474/selection-bridge.mjs';
import {entryAnchor} from '../p475/default-policy.mjs';
import {createTafsirReturn} from '../p476/tafsir-return.mjs';
import {audioAnchor,createAudioIntent,startDecision} from '../p477/audio-anchor.mjs';
import {nativePageDuration,orderedWords,createSilentFollow} from './silent-follow.mjs';
const SAMPLE=Array.from({length:604},(_,i)=>i+1), d=document,w=window, ID='p468VectorPreview';
const key=(s,a,i)=>s+':'+a+':'+i, ay=x=>x.split(':').slice(0,2).join(':');
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const el=(tag,cls,text)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const get=()=>d.getElementById('mushafReader');
const active=()=>get()?.classList.contains('active');
const nativePage=()=>Number(d.getElementById('readerPageInput')?.value)||0;
const sameOrigin=path=>new URL('../'+path,import.meta.url);
const pageBytes=new Map(), perf={loads:0,hits:0,readyMs:[]};
let pins, ayahIndex, engine, scheme, initJob, panel, stage, label, meta, bColor, bFollow, origInert, origAria, current=0, colored=true, generation=0, ownedFollow=false, mirrorBusy=false, monitor=0, resize, leaves=[], highlightKey='', frame=0, lastError='';
async function local(path){
 const u=sameOrigin(path);if(u.origin!==location.origin)throw Error('nonlocal asset refused');
 const r=await fetch(u,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('missing local asset '+path);
 const b=await r.arrayBuffer();if(pins&&(!pins[path]||await hash(b)!==pins[path]))throw Error('asset hash mismatch '+path);
 return b;
}
async function startEngine(){
 if(initJob)return initJob;
 initJob=(async()=>{pins=JSON.parse(new TextDecoder().decode(await local('pins.json')));
  ayahIndex=JSON.parse(new TextDecoder().decode(await local('data/ayah-page-index.json')));
  engine=await QvpEngine.init(new Uint8Array(await local('vendor/package/web/qvp_ffi.wasm')));
  scheme=engine.loadTajweed(new Uint8Array(await local('data/dar-al-maarifa.qtd')));
  if(!scheme||scheme.header.riwayah!=='hafs-an-asim'||scheme.header.missing?.length)throw Error('unverified scheme');
 })().catch(e=>{initJob=null;throw e});return initJob;
}
function readPage(n){
 if(pageBytes.has(n)){const hit=pageBytes.get(n);pageBytes.delete(n);pageBytes.set(n,hit);perf.hits++;return hit}
 const prefix='data/'+String(n).padStart(3,'0');perf.loads++;
 const job=Promise.all(['.qvp','.qvl','.words.json','.canonical.json'].map(x=>local(prefix+x))).catch(e=>{if(pageBytes.get(n)===job)pageBytes.delete(n);throw e});
 pageBytes.set(n,job);while(pageBytes.size>3)pageBytes.delete(pageBytes.keys().next().value);return job;
}
function prewarm(n){const token=generation,run=()=>{if(!panel||token!==generation)return;for(const x of [n+1,n-1])if(SAMPLE.includes(x)&&!pageBytes.has(x))void readPage(x).catch(()=>{})};
 if(w.requestIdleCallback)w.requestIdleCallback(run,{timeout:1000});else w.setTimeout(run,150);
}
async function makeLeaf(n){
 const files=await readPage(n);
 const page=engine.loadPage(new Uint8Array(files[0]));if(!page||page.page!==n)throw Error('wrong page');
 try{
  if(!page.attachLetters(new Uint8Array(files[1])))throw Error('letter layer refused');
  page.attachWords(JSON.parse(new TextDecoder().decode(files[2])));
  const canonical=JSON.parse(new TextDecoder().decode(files[3])),map=bridge(page,canonical), wrap=el('article','p468Leaf p472Slot'),region=el('div','p472SheetRegion'),sheet=el('div','p472Sheet'),c=el('canvas');
  c.setAttribute('role','img');c.setAttribute('aria-label','صفحة '+n+'، رسم متجهي للمصحف برواية حفص');
  const sr=el('div','p468LeafNumber','الصفحة '+n);sheet.append(c);region.append(sheet);wrap.append(region,sr);
  const leaf={n,page,map,canonical:canonical.words,wrap,region,sheet,c,selectionHighlight:null,renderer:new CanvasRenderer(c),view:null,L:null,colorHandle:null,highlight:null,zoom:1,base:null,markProof:null,drag:null,pointers:new Map()};
  leaf.renderer.inkBudget=12<<20;bindGesture(leaf);return leaf;
 }catch(e){page.free();throw e}
}
const round=x=>Math.round(x*1000)/1000;
function releaseLeaf(l){if(l.released)return;l.released=true;clearTimeout(l.drag?.timer);l.drag=null;l.pointers.clear();l.wrap.remove();l.page.free();l.c.width=0;l.c.height=0;l.renderer.base.width=0;l.renderer.base.height=0;if(l.renderer.ornamentLayer){l.renderer.ornamentLayer.width=0;l.renderer.ornamentLayer.height=0}}
function geometry(l){
 const m=l.page.ayahMarks(), list=l.page.layoutDrawList(),set=new Set();
 for(let i=0;i<list.length;i+=2)set.add(list[i]);
 const markProof=m.every(x=>set.has(x.ornamentPath)&&set.has(x.numeralPath));
 if(!markProof)throw Error('missing actual ayah mark path');
 return {marks:m.length,marksPresent:markProof,words:l.page.nWords,lines:l.page.nLines,ayahs:l.map.canonAy.size,fit:[round(l.L.fitScale),round(l.L.fitX),round(l.L.fitY)],bounds:l.page.words.map(x=>{const b=l.page.wordBoundsView(x.index);return [round(b.x0),round(b.y0),round(b.x1),round(b.y1)]})};
}
function color(l,on){
 if(l.colorHandle!==null){l.page.removeStyle(l.colorHandle);l.colorHandle=null}
 if(on)l.colorHandle=l.page.styleTajweed(scheme);
}
function draw(l){
 if(!l.L||!l.wrap.isConnected)return;
 l.page.tick(performance.now());l.renderer.draw(l.page,l.view,l.dpr);
}
function layout(l){
 // The sheet is fitted within its slot as a whole, including original
 // margins and decoration. This is identical for pages 1/2 and 3–604.
 const r=l.region.getBoundingClientRect(),fit=fitPrintedPage(l.page,r.width,r.height,3);
 l.sheet.style.width=fit.width+'px';l.sheet.style.height=fit.height+'px';
 const b=l.c.getBoundingClientRect(),W=b.width,H=b.height;
 if(W<=0||H<=0)throw Error('sheet not measured');
 l.dpr=Math.min(w.devicePixelRatio||1,2);l.c.width=Math.max(1,Math.round(W*l.dpr));l.c.height=Math.max(1,Math.round(H*l.dpr));
 if(!l.L)l.L=lockPrintedPage(l.page);
 const v=fitPrintedPage(l.page,W,H);l.view={scale:v.scale,offsetX:v.offsetX,offsetY:v.offsetY};l.baseView={...l.view};l.zoom=1;
 color(l,colored);draw(l);
}
function markPixels(l){
 const ctx=l.c.getContext('2d'),dd=l.dpr,v=l.view, marks=l.page.ayahMarksView(),W=l.c.width,H=l.c.height;
 return marks.map(m=>{const cx=(m.cx*v.scale+v.offsetX)*dd,cy=(m.cy*v.scale+v.offsetY)*dd,r=Math.max(1,m.r*v.scale*dd);
  const x=Math.max(0,Math.floor(cx-r)),y=Math.max(0,Math.floor(cy-r)),x1=Math.min(W,Math.ceil(cx+r)),y1=Math.min(H,Math.ceil(cy+r));
  let ink=0;if(x1>x&&y1>y){const pix=ctx.getImageData(x,y,x1-x,y1-y).data;for(let j=0;j<pix.length;j+=4)if(pix[j+3]>20&&(pix[j]+pix[j+1]+pix[j+2])<675)ink++}
  return {ayah:m.surah+':'+m.ayah,visible:x1>x&&y1>y,ink}
 });
}
function verifyToggle(l){
 color(l,false);l.page.tick(performance.now());const restored=JSON.stringify(l.base.draw)===JSON.stringify(Array.from(l.page.layoutDrawList()))&&JSON.stringify(l.base.colors)===JSON.stringify(Array.from(l.page.colors()));
 color(l,colored);draw(l);return restored;
}
function frameView(l,scale,fx,fy,dx=0,dy=0){
 if(!l.L)return;
 const b=l.c.getBoundingClientRect(), v=engine.viewZoomAbout(l.view,fx,fy,scale);
 l.view=engine.viewClamp(engine.viewPan(v,dx,dy),l.L.contentW,l.L.contentH,b.width,b.height);draw(l);
}
function zoomBy(l,f,x,y){
 const next=Math.max(1,Math.min(3,l.zoom*f));if(next===1){l.view={...l.baseView};l.zoom=1;draw(l);return}frameView(l,next/l.zoom,x,y);l.zoom=next;
}
function point(l,e){const b=l.c.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
let contextPane=null,contextBody=null,contextTitle=null,choices=[],chosen=null,contextMode='meaning',overlayOrigin=null,overlayNext=null;
const contextEpoch=createSelectionEpoch();
function restoreMeaning(){const api=w.__BASAIR_WORD_MEANING_B227__,overlay=api?.overlay?.();if(overlay&&overlay.parentNode===contextBody){api.close();if(overlayOrigin?.isConnected){if(overlayNext?.parentNode===overlayOrigin)overlayOrigin.insertBefore(overlay,overlayNext);else overlayOrigin.append(overlay)}else d.body.append(overlay)}overlayOrigin=overlayNext=null}
function clearSelectionPaint(){for(const l of leaves){if(l.selectionHighlight!==null){l.page.removeHighlight(l.selectionHighlight);l.selectionHighlight=null;draw(l)}}}
function closeContext(){contextEpoch.cancel();restoreMeaning();clearSelectionPaint();choices=[];chosen=null;if(contextPane){contextPane.hidden=true;contextBody.replaceChildren();panel?.classList.remove('p474ContextOpen')}return true}
function chooseWord(q,mode){chosen=q;contextMode=mode;renderContext()}
// Existing reader/source APIs remain the only navigation owners. Do not
// replace native back, source selection or stored reader preferences.
const activeView=()=>d.querySelector('.view.active')?.id||'home';
const tafsirReturn=createTafsirReturn({view:activeView,close:()=>close(),open:n=>open(n),
 launch:(owner,q)=>owner.open(q),
 restoreNative:(n,q)=>{if(activeView()==='mushafReader'&&nativePage()===n)return;if(typeof w.openPage!=='function')throw Error('native reader unavailable');w.openPage(n,{surah:q.surah,ayah:q.ayah})},
 report:m=>w.toast?.(m)});
w.__BASAIR_P476_RETURN__=Object.freeze({status:tafsirReturn.status,afterBack:tafsirReturn.afterBack,cancel:tafsirReturn.cancel});
if(w.__BASAIR_P469_LOCAL_QA__)new MutationObserver(()=>tafsirReturn.observe()).observe(d.body,{subtree:true,attributes:true,attributeFilter:['class']});
let returnAnchors=null;
async function readReturnAnchors(){
 if(returnAnchors)return returnAnchors;
 const u=new URL('../p475/page-anchors.json',import.meta.url);if(u.origin!==location.origin)throw Error('nonlocal anchors');
 const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw Error('anchors unavailable');
 const b=await r.arrayBuffer();if(await hash(b)!=='ebf463b62305d99ca47cd8e2bec000ecf45ebe289724a6140c727f857413d646')throw Error('anchor checksum');
 returnAnchors=JSON.parse(new TextDecoder().decode(b));return returnAnchors;
}
async function launchTafsir(q,owner){
 const page=current,live=contextEpoch.next();
 try{const a=entryAnchor(await readReturnAnchors(),page,'vectorToNative');if(!live()||page!==current||!panel)return false;
  if(!a)throw Error('verified anchor unavailable');const [surah,ayah]=a.key.split(':').map(Number);
  return tafsirReturn.enter({q,vector:page,native:a.page,nativeFocus:{surah,ayah},owner})
 }catch(e){w.toast?.('تعذر التحقق من موضع الرجوع؛ لم يفتح التفسير');return false}
}
function renderContext(){
 if(!contextPane||contextPane.hidden)return;restoreMeaning();const live=contextEpoch.next();contextBody.replaceChildren();
 if(!chosen){contextTitle.textContent='اختر الكلمة المحددة';const buttons=el('div','p474Choices');for(const q of choices)buttons.append(button(q.word,()=>chooseWord(q,contextMode)));contextBody.append(buttons);return}
 const q=chosen,full=(w.LOCAL_QURAN||w.Q||[])[q.surah-1]?.ayahs?.[q.ayah-1],verse=full?.t||full?.text||'';
 contextTitle.textContent=(q.word||'الآية')+' · '+q.surah+':'+q.ayah;
 const tabs=el('div','p474ContextTabs');for(const [mode,text] of [['meaning','المعنى'],['grammar','الإعراب'],['tafsir','التفسير']]){if(mode==='meaning'&&!q.wordIndex)continue;const b=button(text,()=>{contextMode=mode;renderContext()});b.setAttribute('aria-pressed',String(mode===contextMode));tabs.append(b)}contextBody.append(tabs);
 if(choices.length>1){const b=button('اختيار الكلمة الأخرى',()=>{chosen=null;renderContext()});contextBody.append(b)}
 if(contextMode==='meaning'&&q.wordIndex){const api=w.__BASAIR_WORD_MEANING_B227__;if(!api?.show){contextBody.append(el('p','','أداة المعاني غير متاحة'));return}
  api.show(meaningNode(d,q));const n=api.overlay?.();if(!n){contextBody.append(el('p','','تعذر عرض المعنى'));return}overlayOrigin=n.parentNode;overlayNext=n.nextSibling;contextBody.append(n);return}
 if(contextMode==='grammar'){const api=w.__BASAIR_P324_IRAB__;if(!api?.rows||!api?.wordOnly){contextBody.append(el('p','','أداة الإعراب غير متاحة'));return}
  if(verse)contextBody.append(el('p','p474Verse',verse));const result=el('div','','جارٍ قراءة الإعراب المحفوظ…');contextBody.append(result);
  Promise.all([q.wordIndex?api.wordOnly(q):Promise.resolve({}),api.rows(q)]).then(([word,rows])=>{if(!live())return;result.replaceChildren();if(q.wordIndex){result.append(el('b','','إعراب الكلمة'),el('p','',word.wordText||'لا يتوفر إعراب موثق لهذه الكلمة'));if(word.wordSource)result.append(el('small','',word.wordSource))}for(const r of rows||[]){result.append(el('b','',r.wordIndex+' · '+r.word),el('p','',r.center||r.text||'لا يتوفر إعراب موثق'))}},()=>{if(live())result.textContent='تعذر فتح بيانات الإعراب'});return}
 if(verse)contextBody.append(el('p','p474Verse',verse));const owner=currentTafsirOwner(w);if(!owner){contextBody.append(el('p','','مصدر التفسير الحالي غير متاح'));return}
 // Full reader stays governed by the active exact-source owner. A missing
 // source must not be silently replaced by the concise Tafsir.
 contextBody.append(button('فتح التفسير المختار للآية',()=>launchTafsir(q,owner)));
}
function openSelection(l,x,y,mode='meaning'){
 if(!l||l.released||!contextPane)return null;const p=l.page.viewToLayout(l.view,x,y),exact=l.page.hitTestExactView(p.x,p.y),badge=hitVerse(l.page,l.map,exact);const hit=exact?.word>=0||badge?exact:l.page.hitTestView(p.x,p.y,{maxDistance:6,gapBias:.6});if(!hit)return null;
 const dec=badge||hitVerse(l.page,l.map,hit),next=!dec&&hit.word>=0?wordChoices(l.map,l.canonical,hit.word):[];
 if(!next.length&&!dec)return null;closeContext();choices=next;chosen=next.length===1?next[0]:next.length?null:dec;contextMode=next.length?mode:'tafsir';contextPane.hidden=false;panel.classList.add('p474ContextOpen');
 l.selectionHighlight=l.page.highlight(next.length?next[0].vectorKey:dec.surah+':'+dec.ayah,{mode:'band',band:'#a9761350',height:'lineSpacing',padX:1.2,radius:1.5,ms:0});draw(l);renderContext();return next.length?next:dec;
}
const select=(l,x,y)=>openSelection(l,x,y,'meaning');
function applyTarget(l,t){
 if(l.highlight!==null)l.page.removeHighlight(l.highlight);
 l.highlight=null;if(t)l.highlight=l.page.highlight(t.target,{mode:'band',band:'#0a7d3230',height:'lineSpacing',padX:1.2,radius:1.5,ms:0});
 draw(l);
}
function bindGesture(l){
 const c=l.c, dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);l.pointers.set(e.pointerId,point(l,e));if(l.drag?.timer)clearTimeout(l.drag.timer);l.drag={origin:point(l,e),moved:false,pinch:l.pointers.size===2,timer:0,held:false};if(l.pointers.size===1){const g=l.drag;g.timer=setTimeout(()=>{if(l.drag===g&&l.pointers.size===1&&!g.moved){g.held=true;openSelection(l,...g.origin,'grammar')}},550)}if(l.pointers.size===2){const a=[...l.pointers.values()];l.drag.distance=dist(...a);l.drag.mid=mid(...a)}});
 c.addEventListener('pointermove',e=>{if(!l.pointers.has(e.pointerId))return;const old=l.pointers.get(e.pointerId),next=point(l,e);l.pointers.set(e.pointerId,next);if(l.drag&&dist(next,l.drag.origin)>8){clearTimeout(l.drag.timer);l.drag.moved=true}
  if(l.pointers.size===2){const a=[...l.pointers.values()],r=dist(...a),m=mid(...a),prev=l.drag.distance||r;if(prev>0){zoomBy(l,r/prev,...(l.drag.mid||m));frameView(l,1,...m,m[0]-(l.drag.mid||m)[0],m[1]-(l.drag.mid||m)[1])}l.drag.distance=r;l.drag.mid=m;l.drag.moved=l.drag.pinch=true}
  else if(l.zoom>1&&l.drag){frameView(l,1,...next,next[0]-old[0],next[1]-old[1]);l.drag.moved=l.drag.moved||dist(next,l.drag.origin)>5}
 });
 const end=e=>{if(!l.pointers.has(e.pointerId))return;const pt=point(l,e),drag=l.drag;l.pointers.delete(e.pointerId);clearTimeout(drag?.timer);
  if(!l.pointers.size){if(e.type!=='pointercancel'&&drag&&!drag.held&&!drag.moved&&!drag.pinch&&dist(pt,drag.origin)<8)select(l,...pt);l.drag=null}};
 c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end);
}
function pair(n){return w.matchMedia('(orientation: landscape)').matches&&SAMPLE.includes(n+1)?[n,n+1]:[n]}
// Render in a hidden, identically sized flex container before replacing
// anything visible. A missing/corrupt asset or layout failure leaves the
// last verified page in place. The native reader remains independent.
let pendingStage=null;
const swap=createPageSwap({
 make:async n=>{await startEngine();return makeLeaf(n)},
 prepare:async rows=>{
  const holder=el('div','p470Preflight');
  holder.style.cssText='position:absolute;inset:0;display:flex;gap:4px;align-items:stretch;justify-content:center;padding:4px 0;visibility:hidden;pointer-events:none;box-sizing:border-box';
  holder.dir='rtl';pendingStage=holder;
  const parent=stage;
  if(!parent?.isConnected)throw Error('reader closed');
  parent.append(holder);holder.append(...rows.map(x=>x.wrap));
  try{rows.forEach(layout)}
  catch(e){holder.remove();if(pendingStage===holder)pendingStage=null;throw e}
  return {cleanup(){holder.remove();if(pendingStage===holder)pendingStage=null}};
 },
 commit(rows){
  const old=leaves,n=rows[0].n;
  stage.replaceChildren(...rows.map(x=>x.wrap));leaves=rows;current=n;
  stage.dataset.count=String(rows.length);highlightKey='';silentPaintKey='';
  old.forEach(releaseLeaf);
  label.textContent=rows.length===2?'الصفحتان '+n+'، '+(n+1):'الصفحة '+n;
  meta.textContent='مصحف متجهي محلي — مراجعة علمية مطلوبة';
  prewarm(n);
 },
 dispose:releaseLeaf,
 report(e){lastError=String(e);if(!panel)return;label.textContent=current?'الصفحة '+current:'تعذر عرض الصفحة الموثقة';meta.textContent='تعذر تجهيز الصفحة المطلوبة؛ لم يستبدل العرض بصفحة خاطئة'}
});
async function renderRequested(n){
 if(!Number.isInteger(n)||n<1||n>604)throw Error('page out of range');
 if(!panel||!swap.active)return false;
 closeContext();const began=performance.now();++generation;label.textContent='جارٍ تجهيز الصفحة '+n;
 const ok=await swap.show(pair(n));
 if(ok){perf.readyMs.push(round(performance.now()-began));if(perf.readyMs.length>20)perf.readyMs.shift()}
 return ok;
}
const nav=createNavigationIntent({render:renderRequested,committed:()=>current});
const show=n=>nav.request(n);
function nativeTarget(){
 const core=w.__BASAIR_P213_FOLLOW__?.status?.();if(!core||core.paused)return null;
 const r=get(),b=w.__BASAIR_B345_SEQUENCE__?.state;if(!r||!b?.running)return null;
 if(core.mode==='audio'&&b.exactAyahAudio&&b.exactAyahPage===b.page&&b.audioPage===b.page&&b.exactAyahSurah>0&&b.exactAyah>0&&!b.audioEnding){
  const audio=d.getElementById('tilawaAudio'),proof=b.p424ClockSource;
  if(audio?.readyState>=2&&!audio.paused&&!audio.seeking&&proof?.exact===true&&proof.generation===b.generation&&proof.token===b.exactPlaybackToken&&proof.surah===b.exactAyahSurah&&proof.ayah===b.exactAyah&&(audio.currentSrc||audio.src)===proof.actual)
   return {page:b.page,ayah:b.exactAyahSurah+':'+b.exactAyah,word:null,mode:'audio',wordTimingVerified:false,legacy:true};
 }
 if(core.mode==='audio'&&b.exactAyahAudio)return null;
 const marked=[...r.querySelectorAll('.b441FollowWord,.b441FollowAyah,.b441FollowHit')].filter(e=>e.dataset.s&&e.dataset.selectayah&&e.getBoundingClientRect().width>0);
 const n=marked.find(x=>x.classList.contains('b441FollowWord'))||marked[0];if(!n)return null;
 const a=key(n.dataset.s,n.dataset.selectayah,n.dataset.wordpos).split(':').slice(0,2).join(':');
 const proof=core.mode==='audio'&&w.__BASAIR_P219_SINGLE_SHADOW_OWNER__?.status?.().hasAudioWordTimingProof===true;
 return {page:Number(b.page)||nativePage(),ayah:a,word:n.dataset.wordpos?key(n.dataset.s,n.dataset.selectayah,n.dataset.wordpos):null,mode:core.mode,wordTimingVerified:proof,legacy:true};
}
async function mirror(){
 if(silent.status())return;
 if(!panel||mirrorBusy)return;const t=nativeTarget();if(!t){if(highlightKey){highlightKey='';leaves.forEach(l=>applyTarget(l,null))}return;}
 const pages=ayahIndex?.[t.ayah];if(!pages?.length){leaves.forEach(l=>applyTarget(l,null));return}
 mirrorBusy=true;
 try{
  // A proven word can select the appropriate vector leaf, without assuming an old edition page.
  const byWord=t.word&&leaves.find(x=>pages.includes(x.n)&&x.map.legacySafeAyahs.has(t.ayah)&&x.map.reverse.has(t.word));
  const existing=leaves.find(x=>pages.includes(x.n)&&x.map.canonAy.has(t.ayah));
  const targetPage=byWord?.n||(pages.includes(t.page)?t.page:existing?.n||pages[0]);
  if(!leaves.some(x=>x.n===targetPage)&&!await show(targetPage))return;
  // The real owner may have moved while the page was decoding. Re-evaluate on next tick, never paint stale target.
  const live=nativeTarget();if(!panel||!live||live.ayah!==t.ayah||live.page!==t.page||live.word!==t.word)return;
  const l=leaves.find(x=>x.n===targetPage),target=l&&projectFollow(l.map,t),k=targetPage+JSON.stringify(target);
  if(target&&k!==highlightKey){highlightKey=k;for(const row of leaves)applyTarget(row,row===l?target:null)}
 }finally{mirrorBusy=false}
}
// Only the isolated build containing the verified P477 native hook may
// issue a vector audio start. The original engine keeps its reciter, timing,
// repeat settings and source selection; no independent audio player.
const audioIntent=createAudioIntent();
let silentPaintKey='',silentPausedByVisibility=false;
const silent=createSilentFollow({clock:()=>performance.now(),
 words:n=>{const l=leaves.find(x=>x.n===n);return l?orderedWords(l.map):null},
 duration:()=>nativePageDuration({control:d.getElementById('sequenceSpeedV10')?.value,stored:w.localStorage?.getItem('v170Speed'),fallback:w.pagePerMinute}),
 render:async n=>{if(leaves.some(x=>x.n===n))return true;let ok=await show(n);if(ok&&silent.status()?.loading&&pair(n).join(',')!==leaves.map(x=>x.n).join(','))ok=await show(n);return ok},
 cancelRender:()=>{nav.reset();if(panel){swap.begin();pendingStage?.remove();pendingStage=null;label.textContent='الصفحة '+current}}, 
 paint:(n,t)=>{const k=n+':'+t;if(k===silentPaintKey)return;silentPaintKey=k;for(const l of leaves)applyTarget(l,l.n===n?{target:t}:null)},
 clear:()=>{silentPaintKey='';for(const l of leaves)applyTarget(l,null)},
 notify:q=>{if(meta&&q)meta.textContent=(q.paused?'متابعة صامتة متوقفة مؤقتًا':'متابعة صامتة · صفحة '+q.page)+' · '+Math.round(q.progress*100)+'٪'}
});
function tickFollow(){
 if(silent.status()){
  if(w.__BASAIR_P213_FOLLOW__?.status()||w.__BASAIR_B345_SEQUENCE__?.state?.running){silent.stop();return}
  if(d.hidden){if(!silent.status().paused){silent.pause();silentPausedByVisibility=true}return}
  if(silentPausedByVisibility){silentPausedByVisibility=false;silent.resume()}
  void silent.tick();return
 }
 void mirror()
}

if(w.__BASAIR_P469_LOCAL_QA__)w.__BASAIR_P477_NATIVE_INTENT__=Object.freeze({consume:audioIntent.consume});
let prepareAudio=null;
function audioReady(t,route){
 if(nativePage()!==t.page)return false;
 if(route==='digital'){
  const h=d.getElementById('stableDigitalHost');
  return +h?.dataset.b327Page===t.page&&h.getAttribute('aria-busy')!=='true'&&!!h.querySelector('.quranWord[data-s="'+t.s+'"][data-selectayah="'+t.a+'"]')
 }
 const img=get()?.querySelector('.localPageStage>img[data-mushaf-page="'+t.page+'"]');
 return !!(img?.complete&&img.naturalWidth);
}
function startFollow(mode='silent'){
 const core=w.__BASAIR_P213_FOLLOW__,native=w.__BASAIR_B345_SEQUENCE__;if(!core||!native)return false;
 if(core.status()||native.state.running){meta.textContent='المتابعة الأصلية قيد التشغيل؛ أوقفها أولًا';return false}
 const route=d.body.classList.contains('stableDigital')?'digital':'printed';
 if(mode==='silent'){
  const q=silent.status();if(q){if(q.paused)return silent.resume();return silent.pause()}
  return silent.start(current)
 }
 if(silent.status())silent.stop();

 if(!returnAnchors){meta.textContent='جارٍ تجهيز مراجع بدء الصوت';void readReturnAnchors().then(()=>{if(panel)meta.textContent='اضغط متابعة بالصوت بعد تجهيز الموضع'}).catch(()=>{if(panel)meta.textContent='مراجع الصوت غير متاحة'});return false}
 const t=audioAnchor(returnAnchors,current),repeat=native._test?.b107RepeatSetting?.(),reciter=d.getElementById('sequenceReciterV17')?.value||w.localStorage?.getItem('v170Reciter')||'alafasy';
 const decision=startDecision({target:t,page:nativePage(),ready:t&&audioReady(t,route),route,special:['arkani','minshawy_teacher'].includes(reciter),repeat,hook:w.__BASAIR_P477_NATIVE_READY__===true});
 if(decision==='prepare'){
  if(!t||typeof w.openPage!=='function')return false;
  if(prepareAudio!==t.page){prepareAudio=t.page;w.openPage(t.page,{surah:t.s,ayah:t.a})}
  meta.textContent='يجهز موضع القارئ الصحيح؛ اضغط متابعة بالصوت بعد التجهيز';return false
 }
 if(decision!=='start'){meta.textContent=decision==='unsupported-exact'?'هذا القارئ أو إعداد التكرار يحتاج دعم بدء الآية المحددة':'مسار الصوت الدقيق غير متاح';return false}
 let started=false;audioIntent.arm(t);
 try{started=core.start(route,'audio',{})===true;const b=native.state;
  if(started&&(!b.running||b.page!==t.page||t.exact&&(!b.exactAyahAudio||b.exactAyahSurah!==t.s||b.exactAyah!==t.a))){core.stop('p477-anchor-mismatch');started=false}
 }catch(e){lastError=String(e);if(core.status())core.stop('p477-start-error');started=false}
 finally{audioIntent.clear();prepareAudio=null}
 ownedFollow=started;meta.textContent=started?'متابعة صوتية من الموضع الصحيح عبر المحرك الحالي':'لم يبدأ الصوت من الموضع الصحيح';return started
}
function stopOwned(){silent.stop();silentPausedByVisibility=false;audioIntent.clear();prepareAudio=null;if(ownedFollow){w.__BASAIR_P213_FOLLOW__?.stop('p468-close');ownedFollow=false}highlightKey=''}
function button(text,fn){const b=el('button','',text);b.type='button';b.onclick=fn;return b}
function close(){
 ++generation;closeContext();stopOwned();nav.reset();swap.cancel();clearInterval(monitor);monitor=0;resize?.disconnect();resize=null;
 leaves.forEach(releaseLeaf);leaves=[];pageBytes.clear();pendingStage?.remove();pendingStage=null;panel?.remove();panel=null;contextPane=contextBody=contextTitle=null;
 if(get()){get().inert=origInert;if(origAria===null)get().removeAttribute('aria-hidden');else get().setAttribute('aria-hidden',origAria)}
 
 // Keep the verified shared engine warm. Closing during a pending page load
 // must not free a WASM engine that the cancelled request still references.
 // All leaf handles are disposed by swap or close; cached bytes are cleared.
 current=0;
}
async function open(n=nativePage()){
 if(!w.__BASAIR_P469_LOCAL_QA__||!active())return false;
 if(panel)return show(SAMPLE.includes(n)?n:current);
 swap.begin();void readReturnAnchors().catch(()=>{});
 origInert=get().inert;origAria=get().getAttribute('aria-hidden');
 panel=el('section','p468Panel');panel.id=ID;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','معاينة التجويد المتجهي التجريبية');
 const head=el('header','p468Header'),tools=el('div','p468Tools');label=el('b','p468Label','معاينة التجويد'),meta=el('div','p468Meta','عينة غير معتمدة للنشر');meta.setAttribute('aria-live','polite');
 head.append(button('رجوع',close),label);stage=el('div','p468Stage');stage.dir='rtl';stage.style.position='relative';
 bColor=button('الألوان: تشغيل',()=>{colored=!colored;bColor.textContent='الألوان: '+(colored?'تشغيل':'إيقاف');for(const l of leaves){color(l,colored);draw(l)}});
 bFollow=button('متابعة صامتة',()=>startFollow('silent'));tools.append(button('السابق',()=>{stopOwned();void nav.step(-1)}),button('التالي',()=>{stopOwned();void nav.step(1)}),bColor,button('تكبير +',()=>leaves.forEach(l=>{const b=l.c.getBoundingClientRect();zoomBy(l,1.25,b.width/2,b.height/2)})),button('تصغير −',()=>leaves.forEach(l=>{const b=l.c.getBoundingClientRect();zoomBy(l,.8,b.width/2,b.height/2)})),bFollow,button('متابعة بالصوت',()=>startFollow('audio')),button('إيقاف',()=>{stopOwned();leaves.forEach(l=>applyTarget(l,null))}));
 const info=el('small','p468Attribution','مرشح فني · 604 صفحات · لا يعتمد علميًا قبل المراجعة · Quran.ws / KFGQPC / DigitalKhatt · ألوان دار المعرفة');
 contextPane=el('section','p474Context');contextPane.id='p474Context';contextPane.hidden=true;contextTitle=el('b');contextBody=el('div','p474ContextBody');const ch=el('header');ch.append(contextTitle,button('إغلاق',closeContext));contextPane.append(ch,contextBody);panel.append(head,stage,tools,meta,info,contextPane);d.body.append(panel);
 get().inert=true;get().setAttribute('aria-hidden','true');
 let orientation=w.matchMedia('(orientation: landscape)').matches;
 resize=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!panel)return;const next=w.matchMedia('(orientation: landscape)').matches;if(next!==orientation){orientation=next;if(silent.status()){if(!silent.status().loading)void show(silent.status().page)}else void nav.reorient()}else if(leaves.length&&!pendingStage){for(const l of leaves){try{layout(l)}catch(e){lastError=String(e)}}}})});resize.observe(stage);
 monitor=setInterval(()=>{if(!active()){close();return}tickFollow()},100);
 return show(SAMPLE.includes(n)?n:SAMPLE[0])
}
function mount(){if(!w.__BASAIR_P469_LOCAL_QA__||!active()||d.getElementById('p468Entry'))return;const b=button('معاينة التجويد المتجهي (تجريبي)',()=>void open());b.id='p468Entry';get().append(b)}
if(w.__BASAIR_P469_LOCAL_QA__){const css=el('style');css.textContent='.p468Leaf.p472Slot{background:none;border:none;box-shadow:none;overflow:hidden;grid-template-rows:minmax(0,1fr) 18px}.p472SheetRegion{min-width:0;min-height:0;display:grid;place-items:center;overflow:hidden}.p472Sheet{background:#fffdf5;outline:1px solid #bea874;overflow:hidden;box-sizing:border-box}.p472Sheet canvas{width:100%;height:100%;display:block}';css.textContent+=' .p474Context[hidden]{display:none!important}.p474Context{position:relative;z-index:2147483001;min-height:0;overflow:hidden;display:grid;grid-template-rows:auto minmax(0,1fr);background:#fffdf5;color:#244b39;border:1px solid #adc6ae;border-radius:8px;padding:6px;max-height:30vh;touch-action:pan-y}.p474Context header{display:flex;justify-content:space-between;align-items:center}.p474ContextBody{min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}.p474ContextBody p{white-space:pre-wrap}.p474ContextTabs,.p474Choices{display:flex;gap:4px;flex-wrap:wrap}.p474ContextBody #b300WordMeaningOverlay{position:static!important;inset:auto!important;width:100%!important;max-width:none!important;transform:none!important;pointer-events:auto!important}.p468Panel.p474ContextOpen{grid-template-rows:auto minmax(0,1fr) auto auto auto auto}@media(orientation:landscape){.p468Panel.p474ContextOpen{grid-template-columns:minmax(0,1fr) clamp(140px,26vw,300px);grid-template-rows:auto minmax(0,1fr) auto auto auto;gap:4px}.p468Panel.p474ContextOpen>.p474Context{grid-column:2;grid-row:1/6;max-height:none}.p468Panel.p474ContextOpen>:not(.p474Context){grid-column:1}}';d.head.append(css);const observer=new MutationObserver(mount);observer.observe(d.body,{subtree:true,attributes:true,attributeFilter:['class']});mount()}
const status=()=>({open:!!panel,current,requested:nav.target,contextOpen:!!contextPane&&!contextPane.hidden,selection:chosen?{surah:chosen.surah,ayah:chosen.ayah,wordIndex:chosen.wordIndex,word:chosen.word}:null,colored,ownedFollow,silent:silent.status(),lastError,perf:{...perf,readyMs:[...perf.readyMs],cachedPages:[...pageBytes.keys()]},leaves:leaves.map(l=>({n:l.n,zoom:l.zoom,view:l.view,highlightBoxes:l.page.highlightBoxesView().length,inkBudget:l.renderer.inkBudget,drawStats:{...l.renderer.stats}}))});
w.__BASAIR_P468_VIEW__=Object.freeze({open,close,closeContext,show,projectFollow,startFollow,select:(n,x,y)=>select(leaves.find(l=>l.n===n),x,y),status,state:()=>({...status(),leaves:leaves.map(l=>({n:l.n,zoom:l.zoom,geometry:geometry(l),view:l.view,fixedPage:{width:l.page.width,height:l.page.height,scale:l.L.scale,reflowed:l.L.reflowed},highlightBoxes:l.page.highlightBoxesView().length,marks:markPixels(l),inkBudget:l.renderer.inkBudget}))})});

