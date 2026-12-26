/* P468 isolated prototype. No production registration or stored preferences. */
import {QvpEngine, CanvasRenderer} from './vendor/package/web/index.mjs';
const SAMPLE=[1,2,3,262,604], d=document,w=window, ID='p468VectorPreview';
const key=(s,a,i)=>s+':'+a+':'+i, ay=x=>x.split(':').slice(0,2).join(':');
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const el=(tag,cls,text)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
const get=()=>d.getElementById('mushafReader');
const active=()=>get()?.classList.contains('active');
const nativePage=()=>Number(d.getElementById('readerPageInput')?.value)||0;
const sameOrigin=path=>new URL(path,import.meta.url);
const pageBytes=new Map(), perf={loads:0,hits:0,readyMs:[]};
let pins, canonical, engine, scheme, initJob, panel, stage, label, meta, bColor, bFollow, origInert, origAria, current=0, colored=true, generation=0, ownedFollow=false, monitor=0, resize, leaves=[], highlightKey='', frame=0, lastError='';
async function local(path){
 const u=sameOrigin(path);if(u.origin!==location.origin)throw Error('nonlocal asset refused');
 const r=await fetch(u,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('missing local asset '+path);
 const b=await r.arrayBuffer();if(pins?.[path]&&await hash(b)!==pins[path])throw Error('asset hash mismatch '+path);
 return b;
}
async function startEngine(){
 if(initJob)return initJob;
 initJob=(async()=>{pins=JSON.parse(new TextDecoder().decode(await local('pins.json')));
  canonical=JSON.parse(new TextDecoder().decode(await local('data/canonical-v721.json')));
  engine=await QvpEngine.init(new Uint8Array(await local('vendor/package/web/qvp_ffi.wasm')));
  scheme=engine.loadTajweed(new Uint8Array(await local('data/dar-al-maarifa.qtd')));
  if(!scheme||scheme.header.riwayah!=='hafs-an-asim'||scheme.header.missing?.length)throw Error('unverified scheme');
 })().catch(e=>{initJob=null;throw e});return initJob;
}
/* All five maps are reconciled by page and canonical word identity; special
  compound only: 15:7 vector1 → canonical1 and2, other vector digits +1.
  Never invent a Quran word or claim word timing for a compound mismatch. */
export function bridge(page,canon){
 const q=canon.words, map=new Map(), reverse=new Map(), consumed=new Set();
 for(const v of page.words){const k=key(v.surah,v.ayah,v.word);let ks=[k];
  if(v.surah===15&&v.ayah===7){ks=v.word===1?['15:7:1','15:7:2']:[key(15,7,v.word+1)]}
  if(ks.some(x=>typeof q[x]!=='string'||consumed.has(x)))throw Error('canonical word mismatch '+k);
  for(const x of ks){consumed.add(x);reverse.set(x,v.index)}
  map.set(v.index,{vectorKey:k,canonicalKeys:ks,canonicalText:ks.map(x=>q[x]).join(' ')});
 }
 if(consumed.size!==Object.keys(q).length||Object.keys(q).some(x=>!consumed.has(x)))throw Error('canonical coverage mismatch');
 const canonAy=new Set(Object.keys(q).map(ay)),pageAy=new Set(page.ayahKeys().map(x=>x.join(':')));
 if(canonAy.size!==pageAy.size||[...canonAy].some(x=>!pageAy.has(x)))throw Error('ayah coverage mismatch');
 return {map,reverse,canonAy};
}
/** The audio target only uses word identity if the owner has genuine timing
  proof and the source word count agrees. Otherwise illuminate the ayah. */
export function projectFollow(bridge,target){
 if(!target||!bridge.canonAy.has(target.ayah))return null;
 if(target.ayah==='15:7'||!target.word||(target.mode==='audio'&&target.wordTimingVerified!==true))return {kind:'ayah',target:target.ayah};
 const index=bridge.reverse.get(target.word);
 if(index===undefined||ay(target.word)!==target.ayah)return {kind:'ayah',target:target.ayah};
 return {kind:'word',target:bridge.map.get(index).vectorKey,index};
}
function readPage(n){
 if(pageBytes.has(n)){const hit=pageBytes.get(n);pageBytes.delete(n);pageBytes.set(n,hit);perf.hits++;return hit}
 const prefix='data/'+String(n).padStart(3,'0');perf.loads++;
 const job=Promise.all(['.qvp','.qvl','.words.json'].map(x=>local(prefix+x))).catch(e=>{if(pageBytes.get(n)===job)pageBytes.delete(n);throw e});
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
  const map=bridge(page,canonical[n]), wrap=el('article','p468Leaf'),c=el('canvas');
  c.setAttribute('role','img');c.setAttribute('aria-label','صفحة '+n+'، رسم متجهي للمصحف برواية حفص');
  const sr=el('div','p468LeafNumber','الصفحة '+n);wrap.append(c,sr);
  const leaf={n,page,map,wrap,c,renderer:new CanvasRenderer(c),view:null,L:null,colorHandle:null,highlight:null,zoom:1,base:null,markProof:null,drag:null,pointers:new Map()};
  leaf.renderer.inkBudget=12<<20;bindGesture(leaf);return leaf;
 }catch(e){page.free();throw e}
}
const round=x=>Math.round(x*1000)/1000;
function releaseLeaf(l){l.page.free();l.c.width=0;l.c.height=0;l.renderer.base.width=0;l.renderer.base.height=0;if(l.renderer.ornamentLayer){l.renderer.ornamentLayer.width=0;l.renderer.ornamentLayer.height=0}}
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
 // Prove uncoloured original and coloured layer use exactly the same word boxes.
 color(l,false);l.base={geometry:geometry(l),draw:Array.from(l.page.layoutDrawList()),colors:Array.from(l.page.colors())};
 color(l,colored);if(JSON.stringify(l.base.geometry.bounds)!==JSON.stringify(geometry(l).bounds))throw Error('colour changed word geometry');
 draw(l);l.restorationOK=verifyToggle(l);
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
async function show(n){
 if(!SAMPLE.includes(n))throw Error('sample page not bundled');
 const began=performance.now(),token=++generation,old=leaves;label.textContent='جارٍ تجهيز عينة الصفحة '+n;
 const made=[];try{await startEngine();for(const m of pair(n))made.push(await makeLeaf(m));
  if(token!==generation||!panel){made.forEach(releaseLeaf);return false}
  stage.replaceChildren(...made.map(x=>x.wrap));leaves=made;current=n;stage.dataset.count=String(made.length);
  old.forEach(releaseLeaf);made.forEach(layout);label.textContent=made.length===2?'الصفحتان '+n+'، '+(n+1):'الصفحة '+n;
  meta.textContent='عينة محلية موثقة · دار المعرفة (الألوان الأصلية)';perf.readyMs.push(round(performance.now()-began));if(perf.readyMs.length>20)perf.readyMs.shift();prewarm(n);return true;
 }catch(e){made.forEach(x=>{if(!leaves.includes(x))releaseLeaf(x)});lastError=String(e);label.textContent='تعذر عرض العينة الموثقة';meta.textContent='لم يُعرض بديل غير مطابق';return false}
}
function nativeTarget(){
 const core=w.__BASAIR_P213_FOLLOW__?.status?.();if(!core||core.paused)return null;
 const r=get(),b=w.__BASAIR_B345_SEQUENCE__?.state;if(!r||!b?.running)return null;
 const marked=[...r.querySelectorAll('.b441FollowWord,.b441FollowAyah,.b441FollowHit')].filter(e=>e.dataset.s&&e.dataset.selectayah&&e.getBoundingClientRect().width>0);
 const n=marked.find(x=>x.classList.contains('b441FollowWord'))||marked[0];if(!n)return null;
 const a=key(n.dataset.s,n.dataset.selectayah,n.dataset.wordpos).split(':').slice(0,2).join(':');
 const proof=core.mode==='audio'&&w.__BASAIR_P219_SINGLE_SHADOW_OWNER__?.status?.().hasAudioWordTimingProof===true;
 return {page:Number(b.page)||nativePage(),ayah:a,word:n.dataset.wordpos?key(n.dataset.s,n.dataset.selectayah,n.dataset.wordpos):null,mode:core.mode,wordTimingVerified:proof};
}
async function mirror(){
 if(!panel)return;const t=nativeTarget();if(!t)return;
 if(!SAMPLE.includes(t.page)){if(ownedFollow){w.__BASAIR_P213_FOLLOW__?.stop('p468-sample-boundary');ownedFollow=false}meta.textContent='انتهت حدود العينة؛ لم يُعرض نص آخر';return}
 if(!leaves.some(l=>l.n===t.page)&&!await show(t.page))return;
 const l=leaves.find(x=>x.n===t.page),p=l&&projectFollow(l.map,t),k=t.page+JSON.stringify(p);
 if(p&&k!==highlightKey){highlightKey=k;for(const row of leaves)applyTarget(row,row===l?p:null)}
}
function startSilent(){
 const core=w.__BASAIR_P213_FOLLOW__;if(!core)return false;
 if(core.status()){ownedFollow=false;meta.textContent='متابعة التلاوة الحالية';return true}
 if(nativePage()!==current){meta.textContent='ابدأ المتابعة من الصفحة نفسها في المصحف الأصلي';return false}
 const route=d.body.classList.contains('stableDigital')?'digital':'printed';
 ownedFollow=core.start(route,'silent',{})===true;meta.textContent=ownedFollow?'متابعة صامتة عبر المحرك الحالي':'لم يبدأ محرك المتابعة';return ownedFollow;
}
function stopOwned(){if(ownedFollow){w.__BASAIR_P213_FOLLOW__?.stop('p468-close');ownedFollow=false}highlightKey=''}
function button(text,fn){const b=el('button','',text);b.type='button';b.onclick=fn;return b}
function close(){
 ++generation;stopOwned();clearInterval(monitor);monitor=0;resize?.disconnect();resize=null;
 leaves.forEach(releaseLeaf);leaves=[];pageBytes.clear();panel?.remove();panel=null;
 if(get()){get().inert=origInert;if(origAria===null)get().removeAttribute('aria-hidden');else get().setAttribute('aria-hidden',origAria)}
 
 if(engine){engine.free();engine=null;scheme=null;initJob=null}current=0;
}
async function open(n=nativePage()){
 if(!w.__BASAIR_P468_LOCAL_QA__||!active())return false;
 if(panel)return show(SAMPLE.includes(n)?n:current);
 origInert=get().inert;origAria=get().getAttribute('aria-hidden');
 panel=el('section','p468Panel');panel.id=ID;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','معاينة التجويد المتجهي التجريبية');
 const head=el('header','p468Header'),tools=el('div','p468Tools');label=el('b','p468Label','معاينة التجويد'),meta=el('div','p468Meta','عينة غير معتمدة للنشر');meta.setAttribute('aria-live','polite');
 head.append(button('رجوع',close),label);stage=el('div','p468Stage');stage.dir='rtl';
 bColor=button('الألوان: تشغيل',()=>{colored=!colored;bColor.textContent='الألوان: '+(colored?'تشغيل':'إيقاف');for(const l of leaves){color(l,colored);draw(l)}});
 bFollow=button('متابعة صامتة',startSilent);tools.append(button('السابق',()=>{const i=SAMPLE.indexOf(current);if(i>0){stopOwned();void show(SAMPLE[i-1])}}),button('التالي',()=>{const i=SAMPLE.indexOf(current);if(i<SAMPLE.length-1){stopOwned();void show(SAMPLE[i+1])}}),bColor,button('تكبير +',()=>leaves.forEach(l=>{const b=l.c.getBoundingClientRect();zoomBy(l,1.25,b.width/2,b.height/2)})),button('تصغير −',()=>leaves.forEach(l=>{const b=l.c.getBoundingClientRect();zoomBy(l,.8,b.width/2,b.height/2)})),bFollow,button('إيقاف',()=>{stopOwned();leaves.forEach(l=>applyTarget(l,null))}));
 const info=el('small','p468Attribution','عينة فنية فقط · صفحات 1، 2، 3، 262، 604 · Quran.ws / KFGQPC / DigitalKhatt · ألوان دار المعرفة');
 panel.append(head,stage,tools,meta,info);d.body.append(panel);
 get().inert=true;get().setAttribute('aria-hidden','true');
 let orientation=w.matchMedia('(orientation: landscape)').matches;
 resize=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!panel||!leaves.length)return;const next=w.matchMedia('(orientation: landscape)').matches;if(next!==orientation){orientation=next;void show(current)}else leaves.forEach(layout)})});resize.observe(stage);
 monitor=setInterval(()=>{if(!active()){close();return}void mirror()},160);
 return show(SAMPLE.includes(n)?n:SAMPLE[0])
}
function mount(){if(!w.__BASAIR_P468_LOCAL_QA__||!active()||d.getElementById('p468Entry'))return;const b=button('معاينة التجويد المتجهي (تجريبي)',()=>void open());b.id='p468Entry';get().append(b)}
if(w.__BASAIR_P468_LOCAL_QA__){const observer=new MutationObserver(mount);observer.observe(d.body,{subtree:true,attributes:true,attributeFilter:['class']});mount()}
const status=()=>({open:!!panel,current,colored,ownedFollow,lastError,perf:{...perf,readyMs:[...perf.readyMs],cachedPages:[...pageBytes.keys()]},leaves:leaves.map(l=>({n:l.n,zoom:l.zoom,view:l.view,highlightBoxes:l.page.highlightBoxesView().length,inkBudget:l.renderer.inkBudget,drawStats:{...l.renderer.stats}}))});
w.__BASAIR_P468_VIEW__=Object.freeze({open,close,show,projectFollow,select:(n,x,y)=>select(leaves.find(l=>l.n===n),x,y),status,state:()=>({...status(),leaves:leaves.map(l=>({n:l.n,zoom:l.zoom,geometry:geometry(l),restored:l.restorationOK,view:l.view,openingInkFit:l.inkFit||null,highlightBoxes:l.page.highlightBoxesView().length,marks:markPixels(l),inkBudget:l.renderer.inkBudget}))})});
