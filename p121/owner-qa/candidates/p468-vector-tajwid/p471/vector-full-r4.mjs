/* P468 isolated prototype. No production registration or stored preferences. */
import {QvpEngine, CanvasRenderer} from '../vendor/package/web/index.mjs';
import {bridge,projectFollow} from '../canonical-bridge.mjs';
import {createPageSwap} from '../p470/page-swap.mjs';
import {createNavigationIntent} from './nav-intent.mjs';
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
  const map=bridge(page,JSON.parse(new TextDecoder().decode(files[3]))), wrap=el('article','p468Leaf'),c=el('canvas');
  c.setAttribute('role','img');c.setAttribute('aria-label','صفحة '+n+'، رسم متجهي للمصحف برواية حفص');
  const sr=el('div','p468LeafNumber','الصفحة '+n);wrap.append(c,sr);
  const leaf={n,page,map,wrap,c,renderer:new CanvasRenderer(c),view:null,L:null,colorHandle:null,highlight:null,zoom:1,base:null,markProof:null,drag:null,pointers:new Map()};
  leaf.renderer.inkBudget=12<<20;bindGesture(leaf);return leaf;
 }catch(e){page.free();throw e}
}
const round=x=>Math.round(x*1000)/1000;
function releaseLeaf(l){if(l.released)return;l.released=true;l.wrap.remove();l.page.free();l.c.width=0;l.c.height=0;l.renderer.base.width=0;l.renderer.base.height=0;if(l.renderer.ornamentLayer){l.renderer.ornamentLayer.width=0;l.renderer.ornamentLayer.height=0}}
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
function openingView(l,W,H){
 // The opening vector pages include large intentional blank margins. Fit the
 // union of ALL authentic word and decoration bounds uniformly; never crop
 // or render a partial SVG. Every original draw path is retained.
 const L=l.L,boxes=l.page.words.map(x=>l.page.wordBoundsView(x.index));
 for(const x of l.page.decorations){
  const dy=L.lineDy?.[x.line]||0;boxes.push({x0:L.offsetX+L.scale*x.x0,y0:L.offsetY+L.scale*x.y0+dy,x1:L.offsetX+L.scale*x.x1,y1:L.offsetY+L.scale*x.y1+dy});
 }
 for(const m of l.page.ayahMarksView())boxes.push({x0:m.cx-m.r,y0:m.cy-m.r,x1:m.cx+m.r,y1:m.cy+m.r});
 const x0=Math.min(...boxes.map(x=>x.x0)),y0=Math.min(...boxes.map(x=>x.y0)),x1=Math.max(...boxes.map(x=>x.x1)),y1=Math.max(...boxes.map(x=>x.y1));
 if(![x0,y0,x1,y1].every(Number.isFinite)||x1<=x0||y1<=y0)throw Error('invalid opening ink geometry');
 const pad=12,scale=Math.min((W-2*pad)/(x1-x0),(H-2*pad)/(y1-y0),2.0);
 const view={scale,offsetX:(W-scale*(x1-x0))/2-scale*x0,offsetY:(H-scale*(y1-y0))/2-scale*y0};
 if(boxes.some(b=>b.x0*scale+view.offsetX<pad-1||b.x1*scale+view.offsetX>W-pad+1||b.y0*scale+view.offsetY<pad-1||b.y1*scale+view.offsetY>H-pad+1))throw Error('opening ink would clip');
 l.inkFit={bounds:[x0,y0,x1,y1],scale,boxes:boxes.length,allInside:true};return view;
}
function layout(l){
 const b=l.c.getBoundingClientRect(),W=Math.max(1,b.width),H=Math.max(1,b.height);
 l.dpr=Math.min(w.devicePixelRatio||1,2);l.c.width=Math.round(W*l.dpr);l.c.height=Math.round(H*l.dpr);
 l.L=l.page.layout({viewportW:W,viewportH:H,padTop:8,padBottom:8,padLeft:8,padRight:8,fillHeight:false,lineSpacing:1});
 l.view=l.n<=2?openingView(l,W,H):{scale:l.L.fitScale,offsetX:l.L.fitX,offsetY:l.L.fitY};l.baseView={...l.view};l.zoom=1;
 // Full build audit proves identical geometry; no per-open full recolor/recompare.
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
function select(l,x,y){
 const p=l.page.viewToLayout(l.view,x,y),hit=l.page.hitTestView(p.x,p.y,{maxDistance:6,gapBias:.6});
 if(!hit||hit.word<0)return null;
 const row=l.map.map.get(hit.word);meta.textContent=row.canonicalText+' · '+row.canonicalKeys.join(' / ');
 applyTarget(l,{kind:'word',target:row.vectorKey,index:hit.word});return row;
}
function applyTarget(l,t){
 if(l.highlight!==null)l.page.removeHighlight(l.highlight);
 l.highlight=null;if(t)l.highlight=l.page.highlight(t.target,{mode:'band',band:'#0a7d3230',height:'lineSpacing',padX:1.2,radius:1.5,ms:0});
 draw(l);
}
function bindGesture(l){
 const c=l.c, dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);l.pointers.set(e.pointerId,point(l,e));l.drag={origin:point(l,e),moved:false,pinch:l.pointers.size===2};if(l.pointers.size===2){const a=[...l.pointers.values()];l.drag.distance=dist(...a);l.drag.mid=mid(...a)}});
 c.addEventListener('pointermove',e=>{if(!l.pointers.has(e.pointerId))return;const old=l.pointers.get(e.pointerId),next=point(l,e);l.pointers.set(e.pointerId,next);
  if(l.pointers.size===2){const a=[...l.pointers.values()],r=dist(...a),m=mid(...a),prev=l.drag.distance||r;if(prev>0){zoomBy(l,r/prev,...(l.drag.mid||m));frameView(l,1,...m,m[0]-(l.drag.mid||m)[0],m[1]-(l.drag.mid||m)[1])}l.drag.distance=r;l.drag.mid=m;l.drag.moved=l.drag.pinch=true}
  else if(l.zoom>1&&l.drag){frameView(l,1,...next,next[0]-old[0],next[1]-old[1]);l.drag.moved=l.drag.moved||dist(next,l.drag.origin)>5}
 });
 const end=e=>{if(!l.pointers.has(e.pointerId))return;const pt=point(l,e),drag=l.drag;l.pointers.delete(e.pointerId);
  if(!l.pointers.size){if(e.type!=='pointercancel'&&drag&&!drag.moved&&!drag.pinch&&dist(pt,drag.origin)<8)select(l,...pt);l.drag=null}};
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
  stage.dataset.count=String(rows.length);highlightKey='';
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
 const began=performance.now();++generation;label.textContent='جارٍ تجهيز الصفحة '+n;
 const ok=await swap.show(pair(n));
 if(ok){perf.readyMs.push(round(performance.now()-began));if(perf.readyMs.length>20)perf.readyMs.shift()}
 return ok;
}
const nav=createNavigationIntent({render:renderRequested,committed:()=>current});
const show=n=>nav.request(n);
function nativeTarget(){
 const core=w.__BASAIR_P213_FOLLOW__?.status?.();if(!core||core.paused)return null;
 const r=get(),b=w.__BASAIR_B345_SEQUENCE__?.state;if(!r||!b?.running)return null;
 const marked=[...r.querySelectorAll('.b441FollowWord,.b441FollowAyah,.b441FollowHit')].filter(e=>e.dataset.s&&e.dataset.selectayah&&e.getBoundingClientRect().width>0);
 const n=marked.find(x=>x.classList.contains('b441FollowWord'))||marked[0];if(!n)return null;
 const a=key(n.dataset.s,n.dataset.selectayah,n.dataset.wordpos).split(':').slice(0,2).join(':');
 const proof=core.mode==='audio'&&w.__BASAIR_P219_SINGLE_SHADOW_OWNER__?.status?.().hasAudioWordTimingProof===true;
 return {page:Number(b.page)||nativePage(),ayah:a,word:n.dataset.wordpos?key(n.dataset.s,n.dataset.selectayah,n.dataset.wordpos):null,mode:core.mode,wordTimingVerified:proof,legacy:true};
}
async function mirror(){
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
function startFollow(mode='silent'){
 const core=w.__BASAIR_P213_FOLLOW__;if(!core)return false;
 if(core.status()){ownedFollow=false;meta.textContent='متابعة التلاوة الحالية';return true}
 if(nativePage()!==current){meta.textContent='ابدأ المتابعة من موضعها في المصحف الأصلي أولًا؛ اختلاف ترقيم الطبعات محفوظ';return false}
 const route=d.body.classList.contains('stableDigital')?'digital':'printed';
 ownedFollow=core.start(route,mode,{})===true;meta.textContent=ownedFollow?(mode==='audio'?'متابعة صوتية عبر المحرك الحالي':'متابعة صامتة عبر المحرك الحالي'):'لم يبدأ محرك المتابعة';return ownedFollow;
}
function stopOwned(){if(ownedFollow){w.__BASAIR_P213_FOLLOW__?.stop('p468-close');ownedFollow=false}highlightKey=''}
function button(text,fn){const b=el('button','',text);b.type='button';b.onclick=fn;return b}
function close(){
 ++generation;nav.reset();swap.cancel();stopOwned();clearInterval(monitor);monitor=0;resize?.disconnect();resize=null;
 leaves.forEach(releaseLeaf);leaves=[];pageBytes.clear();pendingStage?.remove();pendingStage=null;panel?.remove();panel=null;
 if(get()){get().inert=origInert;if(origAria===null)get().removeAttribute('aria-hidden');else get().setAttribute('aria-hidden',origAria)}
 
 // Keep the verified shared engine warm. Closing during a pending page load
 // must not free a WASM engine that the cancelled request still references.
 // All leaf handles are disposed by swap or close; cached bytes are cleared.
 current=0;
}
async function open(n=nativePage()){
 if(!w.__BASAIR_P469_LOCAL_QA__||!active())return false;
 if(panel)return show(SAMPLE.includes(n)?n:current);
 swap.begin();
 origInert=get().inert;origAria=get().getAttribute('aria-hidden');
 panel=el('section','p468Panel');panel.id=ID;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','معاينة التجويد المتجهي التجريبية');
 const head=el('header','p468Header'),tools=el('div','p468Tools');label=el('b','p468Label','معاينة التجويد'),meta=el('div','p468Meta','عينة غير معتمدة للنشر');meta.setAttribute('aria-live','polite');
 head.append(button('رجوع',close),label);stage=el('div','p468Stage');stage.dir='rtl';stage.style.position='relative';
 bColor=button('الألوان: تشغيل',()=>{colored=!colored;bColor.textContent='الألوان: '+(colored?'تشغيل':'إيقاف');for(const l of leaves){color(l,colored);draw(l)}});
 bFollow=button('متابعة صامتة',()=>startFollow('silent'));tools.append(button('السابق',()=>{stopOwned();void nav.step(-1)}),button('التالي',()=>{stopOwned();void nav.step(1)}),bColor,button('تكبير +',()=>leaves.forEach(l=>{const b=l.c.getBoundingClientRect();zoomBy(l,1.25,b.width/2,b.height/2)})),button('تصغير −',()=>leaves.forEach(l=>{const b=l.c.getBoundingClientRect();zoomBy(l,.8,b.width/2,b.height/2)})),bFollow,button('متابعة بالصوت',()=>startFollow('audio')),button('إيقاف',()=>{stopOwned();leaves.forEach(l=>applyTarget(l,null))}));
 const info=el('small','p468Attribution','مرشح فني · 604 صفحات · لا يعتمد علميًا قبل المراجعة · Quran.ws / KFGQPC / DigitalKhatt · ألوان دار المعرفة');
 panel.append(head,stage,tools,meta,info);d.body.append(panel);
 get().inert=true;get().setAttribute('aria-hidden','true');
 let orientation=w.matchMedia('(orientation: landscape)').matches;
 resize=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!panel)return;const next=w.matchMedia('(orientation: landscape)').matches;if(next!==orientation){orientation=next;void nav.reorient()}else if(leaves.length&&!pendingStage){for(const l of leaves){try{layout(l)}catch(e){lastError=String(e)}}}})});resize.observe(stage);
 monitor=setInterval(()=>{if(!active()){close();return}void mirror()},160);
 return show(SAMPLE.includes(n)?n:SAMPLE[0])
}
function mount(){if(!w.__BASAIR_P469_LOCAL_QA__||!active()||d.getElementById('p468Entry'))return;const b=button('معاينة التجويد المتجهي (تجريبي)',()=>void open());b.id='p468Entry';get().append(b)}
if(w.__BASAIR_P469_LOCAL_QA__){const observer=new MutationObserver(mount);observer.observe(d.body,{subtree:true,attributes:true,attributeFilter:['class']});mount()}
const status=()=>({open:!!panel,current,requested:nav.target,colored,ownedFollow,lastError,perf:{...perf,readyMs:[...perf.readyMs],cachedPages:[...pageBytes.keys()]},leaves:leaves.map(l=>({n:l.n,zoom:l.zoom,view:l.view,highlightBoxes:l.page.highlightBoxesView().length,inkBudget:l.renderer.inkBudget,drawStats:{...l.renderer.stats}}))});
w.__BASAIR_P468_VIEW__=Object.freeze({open,close,show,projectFollow,startFollow,select:(n,x,y)=>select(leaves.find(l=>l.n===n),x,y),status,state:()=>({...status(),leaves:leaves.map(l=>({n:l.n,zoom:l.zoom,geometry:geometry(l),view:l.view,openingInkFit:l.inkFit||null,highlightBoxes:l.page.highlightBoxesView().length,marks:markPixels(l),inkBudget:l.renderer.inkBudget}))})});

