window.__BASAIR_P376_PILOT__=true;
/* One position decision per frame. No audio or DOM mutations. Coordinates
 * are local to the active artwork, so mounting/retiring adjacent cards
 * cannot look like a direction reversal. */
(function(root){
'use strict';
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
function create(){
 let shown=0,epoch=null,ended=null,queued=null,lastT=null,carry=0,source=null,speed=0,recovery=null,pace=null,returning=false;
 function reset(){
  shown=0;epoch=null;ended=null;queued=null;lastT=null;carry=0;source=null;speed=0;recovery=null;pace=null;returning=false;
 }
 function endedPage(page,transport,generation){
  if(page===shown&&generation===epoch&&transport&&transport===source)ended={page,transport};
 }
 function seek(page,generation,request,keepVisible=false){
  if(!Number.isInteger(page)||page<1||page>604)return;
  if(epoch===null){epoch=generation;shown=page;}
  if(generation===epoch){queued={page,request,keepVisible};ended=null;}
 }
 function step(q){
  if(q.epoch!==epoch){reset();epoch=q.epoch;shown=q.initial;}
  if(!Number.isInteger(shown)||shown<1)return {action:'hold',page:shown};
  if(q.t===lastT)return {action:'hold',page:shown};
  const dt=clamp(lastT==null?16:q.t-lastT,1,34);lastT=q.t;
  const seeking=queued&&queued.page===q.page;
  const media=q.mediaReady&&q.mediaPage===q.page&&typeof q.transport==='string'&&q.transport;
  if(q.manual&&q.manualActivity)returning=true;
  if(q.manual||q.paused||!media||!q.face?.ready||q.face.page!==q.page){carry=0;speed=0;recovery=null;pace=null;return {action:'hold',page:shown};}
  const previous=shown;
  if(q.page!==shown){
   if(!seeking&&!(q.page===shown+1&&ended?.page===shown&&ended.transport!==q.transport))return {action:'hold',page:shown};
   shown=q.page;ended=null;
  }
  const admitted=previous!==shown;
  if(source!==q.transport){if(!admitted)ended=null;carry=0;speed=0;recovery=null;pace=null;source=q.transport;}
  const y=q.y,h=q.height;
  if(!(h>40&&Number.isFinite(y)&&Number.isFinite(q.maxY)&&Number.isFinite(q.face.top)))return {action:'hold',page:shown};
  const verse=q.verse&&q.verse.page===shown&&q.verse.transport===q.transport?q.verse:null;
  const valid=verse&&Number.isFinite(verse.top)&&Number.isFinite(verse.bottom)&&verse.bottom>verse.top;
  if(!valid&&!Number.isFinite(q.fallbackY)){carry=0;speed=0;return {action:'hold',page:shown};}
  const line=clamp(Number(verse?.line)||18,8,h*.27);
  const f=Number.isFinite(verse?.f)?clamp(verse.f,0,1):null;
  const reserve=Math.min(2*line,h*.52);
  // Card boundaries are not camera boundaries. Keeping an absolute target
  // allows the old and new pages to share the viewport during handoff.
  const safeFront=valid?verse.top-Math.min(reserve,Math.max(0,h-(verse.bottom-verse.top)-line*.35)):q.fallbackY;
  let target=clamp(safeFront,0,q.maxY);
  // On natural progression, never rewind for padding, geometry, or media reset.
  // A real manual seek is allowed to go backwards to reach the chosen verse.
  const lineKey=valid?shown+'|'+verse.key:null;
  // For digital text the live spoken row, not the first row of the
  // whole ayah, is the upper visibility boundary during natural follow.
  const flowing=valid&&!seeking&&verse.flow&&f!==null;
  const visibleTop=flowing?verse.flow.liveTop:verse?.top;
  const rail=flowing&&Number.isFinite(verse.flow.cursor);
  if(flowing) target=clamp(visibleTop-Math.min(1.2*line,h*.46),0,q.maxY);
  if(recovery!==lineKey)recovery=null;
  // Only repair a measured clipping, never reverse just to chase an ideal
  // margin or during a tap, pause, missing geometry or an uncommitted page.
  if(valid&&verse.verified===true&&lineKey&&visibleTop<y+2&&target<y-1)recovery=lineKey;
  if(recovery&&(!valid||target>=y-1))recovery=null;
  if(rail&&!recovery){
    // The rail advances inside the row and keeps its coordinate across
    // verse boundaries. The visible-row cap is a guard, not a destination.
    const preferred=verse.flow.cursor+line*.16-Math.min(2*line,h*.46);
    const ensureVisible=verse.flow.liveBottom-h+Math.min(line,h*.12);
    target=Math.min(target,Math.max(0,preferred,ensureVisible));
    pace=null;
  }else if(valid&&f!==null&&!seeking&&!recovery&&lineKey){
    // Travel toward the current line as it is recited. The furthest allowed
    // position still preserves 1.5 lines, regardless of the clock or rate.
    if(!pace||pace.key!==lineKey||f+.015<pace.lastF)pace={key:lineKey,y,f,lastF:f};
    pace.lastF=f;
    if(flowing&&pace.row!==verse.flow.index){
     const g=verse.flow;
     // Spread the move over the time spent reading this row rather
     // than arriving up front and waiting for the next highlight.
     pace.row=g.index;pace.rowY=y;pace.rowF=f;
     pace.rowUntil=Math.min(1,Math.max(g.until,f+.52/g.count));
    }
    const room=Math.max(0,h-(verse.bottom-verse.top)-line*.35);
    const endpoint=clamp(flowing?verse.flow.liveTop-Math.min(2*line,h*.46):
      verse.top-Math.min(2*line,h*.52,room),0,q.maxY);
    const u=flowing?clamp((f-pace.rowF)/Math.max(.012,pace.rowUntil-pace.rowF),0,1):
      clamp((f-pace.f)/Math.max(.08,1-pace.f),0,1);
    // If the next text starts near the visible bottom, start easing toward
    // it immediately. Otherwise follow the audio evenly through the verse.
    const ensureVisible=clamp((flowing?verse.flow.liveBottom:verse.bottom)-h+Math.min(line,h*.12),0,q.maxY);
    const from=flowing?pace.rowY:pace.y;
    const gliding=from+Math.max(0,endpoint-from)*u;
    target=Math.min(target,Math.max(ensureVisible,gliding));
  }else if(!valid||f===null||seeking||recovery)pace=null;
  // Tapping visible text must not also recenter it. Start the new
  // reading motion from what the person was already looking at.
  if(seeking&&queued.keepVisible&&valid&&verse.top>=y+Math.min(line*.45,18)&&verse.bottom<=y+h-Math.min(line*.4,16)){
   queued=null;carry=0;speed=0;recovery=null;
   pace=f===null?null:{key:lineKey,y,f,lastF:f};
   return {action:'hold',page:shown};
  }
  // A completed drag grants one bounded return, not perpetual permission
  // to rewind when the geometry or audio changes.
  if(returning&&valid&&!seeking){
   const aim=clamp((flowing?visibleTop:verse.top)-reserve,0,q.maxY);
   if(y>aim+line*.6)target=aim;else returning=false;
  }
  if(!seeking&&!recovery&&!returning)target=Math.max(y,target);
  const delta=target-y;
  if(Math.abs(delta)<1){if(seeking)queued=null;carry=0;speed=0;return {action:'hold',page:shown};}
  const direction=Math.sign(delta);
  const desired=direction*clamp(.055+Math.abs(delta)*.0025,.055,(seeking||returning) ? .74 : .91);
  if(speed*direction<0){speed=0;carry=0;}
  speed+=(desired-speed)*Math.min(1,dt/64);
  const budget=Math.min(16,Math.abs(speed)*dt)+carry;
  const amount=Math.min(Math.abs(delta),Math.floor(budget));
  carry=budget-Math.floor(budget);
  if(seeking&&amount>=Math.abs(delta))queued=null;

  return {action:amount?'move':'hold',page:shown,y:y+Math.sign(delta)*amount,recovering:!!recovery};
 }
 return Object.freeze({step,seek,endedPage,reset,status:()=>({page:shown,epoch,waitingForEnd:!!ended,seek:queued?.request??null})});
}
function viewport(v){
 const d=v.ownerDocument, b=v.getBoundingClientRect(), y=b.top+v.clientTop;
 let top=y,bottom=Math.min(b.bottom,y+v.clientHeight);
 const overlap=r=>Math.min(b.right,r.right)-Math.max(b.left,r.left)>b.width*.45;
 for(const h of d.querySelectorAll('.app > header.top,#mushafReader > .readerHead,#mushafReader > .readerNav')){
  const r=h.getBoundingClientRect(),style=d.defaultView.getComputedStyle(h);
  if(r.height>1&&overlap(r)&&style.visibility==='visible'&&+style.opacity>.01&&
      r.bottom>top&&r.top<y+135&&r.bottom<bottom-75)top=r.bottom;
 }
 for(const id of ['mushafDock','sequenceMiniControl']){
  const bar=d.getElementById(id);if(!bar)continue;
  const r=bar.getBoundingClientRect(),style=d.defaultView.getComputedStyle(bar);
  if(r.height>1&&overlap(r)&&style.visibility==='visible'&&+style.opacity>.01&&r.top>top+110&&r.top<bottom)bottom=r.top;
 }
 return {top,height:Math.max(0,bottom-top)};
}
const api=Object.freeze({create,viewport});
if(typeof module==='object'&&module.exports)module.exports=api;
else root.__BASAIR_P376_CORE__=api;
})(globalThis);

/* Continuous read line on the existing normal-scale page rail.
 * Transport, verse timing, artwork and highlighting remain app-owned.
 * The layout adapter holds the sole programmatic vertical motion lease. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P376_PRINT__||!w.__BASAIR_P376_CORE__||w.__BASAIR_P376_PILOT__!==true)return;
const prints=['original','blue','tajwid'];
const E=id=>d.getElementById(id), state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
const core=w.__BASAIR_P376_CORE__.create();
let own=null,painted=null,hiddenGuides=new Set(),loop=0,lastSource=null,pending=null,gestureUntil=0,wheelUntil=0,epoch=null,initial=0,req=0,observer;
const stats={claims:0,moves:0,blockedWrites:0,ends:0,retargets:0,leasesLost:0};
function reader(s){
 return s?.scaleMode==='zoom'&&d.body.classList.contains('stableDigital')?E('b274LargeTextHost'):E('mushafReader');
}
function scope(r,s){
 const digital=d.body.classList.contains('stableDigital');
 const eligible=s?.scaleMode==='normal'?(digital||prints.includes(s.printEditionAtStart)):
    digital&&s?.scaleMode==='zoom'&&r?.hasAttribute('data-b345-sequence-stack');
 return !!(r&&r===reader(s)&&E('mushafReader')?.classList.contains('active')&&s?.running&&s.mode==='audio'&&eligible&&
 !s.specialReciter&&d.body.matches('.reader-active:not(.h25-hifz,.h90-review,.h100-teacher)')&&!d.hidden);
}
function lease(r,s){
 if(own?.r===r&&Object.getOwnPropertyDescriptor(r,'scrollTop')?.set===own.set)return own;
 if(own){stats.leasesLost++;release();}
 w.__BASAIR_P258_FOLLOW__?.release?.();
 w.__BASAIR_P257_CONTINUITY__?.stopMotion?.();
 w.__BASAIR_P257_MOTION_HANDOFF__?.();
 const previous=Object.getOwnPropertyDescriptor(r,'scrollTop');
 if(previous&&!previous.configurable)return null;
 let base;for(let p=Object.getPrototypeOf(r);p&&!base;p=Object.getPrototypeOf(p))base=Object.getOwnPropertyDescriptor(p,'scrollTop');
 if(!base?.get||!base.set)return null;
 const q={r,s,base,previous,set(v){
  if(scope(r,s)&&own===q){
   // The shipped touch controller writes through this setter. Only its
   // active drag may write here; audio/layout writers remain excluded.
   if(s.userScrolling&&r.getAttribute('data-r68-manual-scroll')==='dragging'&&
       w.__BASAIR_MANUAL_SCROLL_R68__?.status()?.active){
    q.base.set.call(this,v);return;
   }
   stats.blockedWrites++;return;
  }
  return base.set.call(this,v);
 }};
 // Native user drag/wheel alters the scroll box without assigning the
 // script property. Other app surfaces and browsers keep their own behavior.
 Object.defineProperty(r,'scrollTop',{get:base.get,set:q.set,configurable:true,enumerable:base.enumerable});
 own=q;stats.claims++;
 r.setAttribute('data-p376-print-motion','');
 return q;
}
function guides(card,expected,newPrint){
 const hide=new Set();
 if(card&&!newPrint){
  const modern=[...card.querySelectorAll('svg.p316Shade[data-recitation-verse]')];
  const native=[...card.querySelectorAll('.b441FollowHit[data-s][data-selectayah]')];
  const other=[...card.querySelectorAll('.p258SteadyShade,.bq972-shade-hold,.bq963-fallback,.bq942-guide')];
  const key=n=>n.dataset.recitationVerse||(n.dataset.s&&n.dataset.selectayah?n.dataset.s+':'+n.dataset.selectayah:null);
  const key0=expected||(native.find(n=>key(n))&&key(native.find(n=>key(n))))||(modern.length?key(modern[0]):null);
  if(key0){
   const top=modern.find(n=>key(n)===key0&&n.querySelector('rect'));
   for(const n of modern){if(n!==top)hide.add(n);}
   for(const n of native){if(top||key(n)!==key0)hide.add(n);}
   for(const n of other){if(top||native.some(m=>key(m)===key0)||key(n)!==key0)hide.add(n);}
  }
 }
 for(const n of hiddenGuides)if(!hide.has(n))n.removeAttribute('data-p376-suppress-guide');
 for(const n of hide)if(!hiddenGuides.has(n))n.setAttribute('data-p376-suppress-guide','');
 hiddenGuides=hide;
}
function paintPage(card){
 if(card===painted)return;
 painted?.removeAttribute('data-p376-confirmed-paint');
 painted=card;
 painted?.setAttribute('data-p376-confirmed-paint','');
}
function release(){
 guides(null,null,false);paintPage(null);
 const q=own;own=null;if(!q)return;
 q.r.removeAttribute('data-p376-print-motion');
 if(Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set===q.set){
  if(q.previous)Object.defineProperty(q.r,'scrollTop',q.previous);else delete q.r.scrollTop;
 }
}
function pageN(p){return Number.isInteger(+p)&&+p>=1&&+p<=604?+p:0;}
function frameFor(r,p){
 if(r.id==='b274LargeTextHost'){
  const z=r.querySelector(':scope>.b345ZoomPage[data-b345-page="'+p+'"]');
  return z?.querySelector('.quranWord[data-selectayah],.v160Ayah[data-selectayah]')&&!z.querySelector('.b329ZoomDiagnostic')?z:null;
 }
 if(d.body.classList.contains('stableDigital'))return r.querySelector('#b345NormalStack > .b345ExactPage[data-b345-page="'+p+'"][data-b345-ready="1"]');
 const ed=state()?.printEditionAtStart;if(!prints.includes(ed))return null;
 const n=r.querySelector('#b345NormalStack > .r33PrintShell[data-print-edition="'+ed+'"][data-b345-ready="1"][data-r33-print-page="'+p+'"]');
 const im=n?.querySelector(ed==='original'&&r.hasAttribute('data-p233-edition')?':scope>.p228V4NativeSurface':':scope>.r33PrintImage');
 return im?.complete&&im.naturalWidth>0&&n.offsetHeight>1?n:null;
}
function bounds(n){const b=n?.getBoundingClientRect();return b&&b.width>1&&b.height>1?b:null;}
// Cache measured page rows once per layout. Verse fractions are mapped into
// the words occupying the whole row, including words from neighboring ayahs.
const railCache=new WeakMap();
let fontEpoch=0;
d.fonts?.addEventListener?.('loadingdone',()=>{fontEpoch++;});
const wordWeight=n=>Math.max(1,String(n.dataset.word||n.textContent||'').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\sـ]/g,'').length);
function digitalRail(card,width,height){
 const first=card.querySelector('.quranWord[data-s][data-selectayah]');
 let cache=railCache.get(card);
 if(cache&&cache.first===first&&cache.width===width&&cache.height===height&&cache.fontEpoch===fontEpoch)return cache;
 if(!first||!width||!height)return null;
 const anchor=card.getBoundingClientRect().top;
 const rows=[],verses=new Map(),byNode=new WeakMap();
 let row=null;
 for(const word of card.querySelectorAll('.quranWord[data-s][data-selectayah]')){
  const r=bounds(word);if(!r)continue;
  const top=r.top-anchor,bottom=r.bottom-anchor,mid=(top+bottom)/2;
  if(!row||mid>row.mid+Math.max(6,row.h*.53)){
   row={top,bottom,mid,h:r.height,prior:rows.at(-1)||null,total:0};
   rows.push(row);
  }else if(mid<row.mid-Math.max(6,row.h*.53))return null; // unordered or changed layout
  row.top=Math.min(row.top,top);row.bottom=Math.max(row.bottom,bottom);
  const weight=wordWeight(word),key=word.dataset.s+':'+word.dataset.selectayah;
  let verse=verses.get(key);if(!verse)verses.set(key,verse={items:[],total:0,pageWeight:0});
  const entry={row,wordOffset:row.total,verseOffset:verse.total,weight};
  row.total+=weight;verse.total+=weight;verse.items.push(entry);byNode.set(word,entry);
  verse.pageWeight+=String(word.dataset.word||word.textContent||'').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\s]/g,'').length;
 }
 if(!rows.length||!verses.size)return null;
 const pitches=rows.slice(1).map((r,i)=>r.top-rows[i].top).filter(v=>v>4).sort((a,b)=>a-b);
 const pitch=pitches[pitches.length>>1]||rows[0].h*1.08;
 let pageWeight=0;
 for(const verse of verses.values()){verse.pageOffset=pageWeight;pageWeight+=verse.pageWeight;}
 cache={first,width,height,fontEpoch,verses,byNode,pitch,pageWeight};railCache.set(card,cache);
 return cache;
}
function paintedFraction(card,s,key){
 // A non-Maher page recording generally has no vetted verse timestamp
 // table. Reuse the R93 painter's weighted-page clock only after it has
 // painted this exact verse on this page; do not infer new ayat or timing.
 const painter=w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.status?.();
 if(painter?.key!==s.page+':'+key||!Number.isFinite(s.progress))return null;
 const box=card.getBoundingClientRect(),rail=digitalRail(card,box.width,box.height);
 const verse=rail?.verses.get(key);
 if(!verse?.pageWeight||!rail?.pageWeight)return null;
 const pageTick=Math.max(0,Math.min(1,s.progress))*rail.pageWeight;
 return Math.max(0,Math.min(1,(pageTick-verse.pageOffset)/verse.pageWeight));
}
function rowProgress(card,key,f,marked,highlight,y,origin){
 const b=card.getBoundingClientRect(),rail=digitalRail(card,b.width,b.height);
 const verse=rail?.verses.get(key);if(!verse)return null;
 const tick=Math.max(0,Math.min(1,f))*verse.total;
 const entry=verse.items.find(v=>tick<v.verseOffset+v.weight)||verse.items.at(-1),row=entry.row;
 const sub=Math.max(0,Math.min(entry.weight,tick-entry.verseOffset));
 const phase=(entry.wordOffset+sub)/row.total;
 const prev=row.prior?.top??row.top-rail.pitch;
 let guarded=row;
 // If the existing word painter lags our interpolation, don't push its
 // visible word through the top. This doesn't generate any new cue.
 const painted=rail.byNode.get(marked)?.row;
 if(painted&&painted.top<guarded.top)guarded=painted;
 const base=b.top+y-origin;
 const paintTop=highlight?.top;
 const textTop=base+guarded.top;
 const liveTop=Number.isFinite(paintTop)?Math.min(textTop,paintTop+y-origin):textTop;
 return {cursor:base+prev+(row.top-prev)*phase,liveTop,liveBottom:base+row.bottom,pitch:rail.pitch};
}
function verseRect(r,n,s,a,y,origin,height,transport){
 if(!n)return null;
 const exact=s.exactAyahAudio&&Number(s.exactAyahPage)===s.page;
 const clock=exact?{s:s.exactAyahSurah,a:s.exactAyah,f:a.currentTime/a.duration}:w.__BASAIR_P259_CLOCK__?.target(s,a);
 if(clock?.gap)return null;
 let key=clock?.s&&clock?.a?clock.s+':'+clock.a:null,ns=[],highlight=null;
 if(s.printEditionAtStart==='tajwid'){
  const m=n.querySelector('svg.p316Shade[data-recitation-verse]:has(rect)');
  if(!m||!key||m.dataset.recitationVerse!==key)return null;
  ns=[...m.querySelectorAll('rect:not([data-word])')];
 }else if(d.body.classList.contains('stableDigital')){
  const active=n.querySelector('.quranWord.current[data-s][data-selectayah],.quranWord[aria-current="true"][data-s][data-selectayah],.b441FollowWord[data-s][data-selectayah],.b441FollowAyah[data-s][data-selectayah]');
  const painter=w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.status?.()?.key?.split(':');
  if(!key&&painter?.length===3&&+painter[0]===s.page)key=painter[1]+':'+painter[2];
  if(!key&&active)key=active.dataset.s+':'+active.dataset.selectayah;
  if(!key)key=n.querySelector('svg.p316Shade[data-recitation-verse]')?.dataset.recitationVerse;
  if(!key)return null;
  const [su,ay]=key.split(':');
  const word=n.querySelector('svg.p346FirstCue[data-active-verse="'+key+'"] rect[data-word],svg.p316Shade[data-recitation-verse="'+key+'"] rect[data-word]');
  if(word)highlight=bounds(word);
  ns=[...new Set([...n.querySelectorAll('.quranWord[data-s="'+su+'"][data-selectayah="'+ay+'"]')].map(x=>x.closest('.exactLine')||x))];
  if(!ns.length){
   const br=n.querySelector('.v160Ayah[data-s="'+su+'"][data-selectayah="'+ay+'"]');
   if(br)ns=[...br.getClientRects()].map(rect=>({getBoundingClientRect:()=>rect}));
  }
 }else
 if(key){
  const [su,ay]=key.split(':');
  ns=[...n.querySelectorAll('.ayahHitLayer > .ayahHit[data-s="'+su+'"][data-selectayah="'+ay+'"]')];
 }else{
  // Do not infer Quran/audio timing from page progress. Without verified
  // timing, the drawable existing band can only guide forward visibility.
  const m=n.querySelector(':scope>svg.p316Shade[data-recitation-verse],:scope>.p360AyahPaint[data-ayah]');
  if(m){
   key=m.dataset.recitationVerse||m.dataset.ayah?.split(':').slice(-2).join(':');
   ns=[...m.querySelectorAll('rect:not([data-word]),:scope>i')];
  }else{
   const hits=[...n.querySelectorAll('.ayahHit.b441FollowHit[data-s][data-selectayah]')];
   key=hits.length?hits[0].dataset.s+':'+hits[0].dataset.selectayah:null;
   if(key&&hits.every(k=>k.dataset.s+':'+k.dataset.selectayah===key))ns=hits;
  }
 }
 const rects=ns.map(bounds).filter(Boolean).sort((a,b)=>a.top-b.top);
 if(!key||!rects.length)return null;
 const rows=rects.filter((b,i)=>!i||b.top>rects[i-1].top+Math.min(b.height,rects[i-1].height)*.48);
 const lineSize=[...rows].map(b=>b.height).sort((a,b)=>a-b)[rows.length>>1];
 const pitch=rows.slice(1).map((b,i)=>b.top-rows[i].top).sort((a,b)=>a-b);
 const line=pitch.length?pitch[pitch.length>>1]:lineSize*1.06;
 let lo=rows[0],hi=rows[rows.length-1];
 if(!d.body.classList.contains('stableDigital')&&rows.length>1&&Number.isFinite(clock?.f)){
  const active=highlight&&rows.find(row=>highlight.top+highlight.height/2>=row.top&&highlight.top+highlight.height/2<=row.bottom);
  lo=hi=active||rows[Math.min(rows.length-1,Math.max(0,Math.floor(clock.f*rows.length)))];
 }
 let f=Number.isFinite(clock?.f)?clock.f:null,flow=null;
 if(!d.body.classList.contains('stableDigital')&&f!==null){
  const k=Math.max(0,Math.min(rows.length-1,Math.floor(f*rows.length)));
  const band=rows[k],base=y-origin,prior=rows[k-1]?.top??band.top-line;
  const phase=Math.max(0,Math.min(1,f*rows.length-k));
  flow={cursor:base+prior+(band.top-prior)*phase,liveTop:base+band.top,liveBottom:base+band.bottom};
 }
 if(d.body.classList.contains('stableDigital')){
  const [su,ay]=key.split(':');
  if(f===null&&Number(s.rasterTimelinePage)===s.page&&s.rasterTimelineReady&&
     +s.rasterFollowSurah===+su&&+s.rasterFollowAyah===+ay&&Number.isFinite(s.rasterFollowFraction)){
   f=s.rasterFollowFraction;
  }
  if(f===null)f=paintedFraction(n,s,key);
  if(f!==null){
   const marked=n.querySelector('.b441FollowWord[data-s="'+su+'"][data-selectayah="'+ay+'"]');
   const moment=highlight||bounds(marked);
   const live=moment?rows.find(row=>moment.top+moment.height/2>=row.top-1&&moment.top+moment.height/2<=row.bottom+1):null;
   // With no matching word paint, keep the first row visible rather than
   // guessing which row is actually being recited.
   const band=live||rows[0];
   const index=rows.indexOf(band);
   flow=rowProgress(n,key,f,marked,highlight,y,origin)||
    {liveTop:band.top+y-origin,liveBottom:band.bottom+y-origin,index,count:rows.length,until:(index+1)/rows.length};
   if(clock?.s&&!exact&&Number.isFinite(flow.cursor)){
    const status=w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.status?.();
    const painted=status?.key?.split(':');
    if(painted?.length===3&&+painted[0]===s.page&&status.word>=0){
     const activeKey=painted[1]+':'+painted[2];
     const activeWord=n.querySelector('.b441FollowWord[data-s="'+painted[1]+'"][data-selectayah="'+painted[2]+'"]');
     const activeF=activeWord?paintedFraction(n,s,activeKey):null;
     const active=activeF!==null?rowProgress(n,activeKey,activeF,activeWord,null,y,origin):null;
     // When the two clocks disagree, don't race to the older word's
     // visibility cap and stop; let the slower continuous cue lead.
     if(active)flow={...flow,cursor:Math.min(flow.cursor,active.cursor),
       liveTop:Math.min(flow.liveTop,active.liveTop)};
    }
   }
  }
 }
 return {page:s.page,key,transport,top:Math.min(lo.top,highlight?.top??lo.top)+y-origin,bottom:Math.max(hi.bottom,highlight?.bottom??hi.bottom)+y-origin,line:flow?.pitch||line,f,flow,verified:!!clock?.s};
}
function transport(a){return a?.currentSrc&&a.currentSrc===a.src?a.currentSrc:null;}
function run(t){
 loop=0;
 const s=state(),r=reader(s),a=E('tilawaAudio');
 if(!scope(r,s)){release();core.reset();epoch=null;lastSource=null;pending=null;initial=0;return;}
 loop=w.requestAnimationFrame(run);
 if(epoch!==s.generation){epoch=s.generation;initial=pageN(s.page);lastSource=null;pending=null;}
 if(!initial||(r.id==='mushafReader'&&!r.querySelector('#b345NormalStack')))return;
 const q=lease(r,s);if(!q)return;
 const y=q.base.get.call(r),v=bounds(r),p=pageN(s.page),n=frameFor(r,p),b=bounds(n);
 if(!v||!p)return;
 const {top:start,height}=w.__BASAIR_P376_CORE__.viewport(r);
 const tr=transport(a),ready=!!(tr&&a.readyState>=2&&!a.seeking&&!a.ended&&a.currentTime>=0&&
  Number(s.audioPage)===p&&!s.audioEnding&&!s.surfaceBusy);
 const resetToOld=!!(pending&&pending.page===p&&
  !(ready&&(tr!==pending.source||pending.playing)&&s.exactAyahAudio&&Number(s.exactAyahPage)===p&&
   Number(s.exactAyahSurah)===pending.s&&Number(s.exactAyah)===pending.a));
 const verse=ready&&!resetToOld?verseRect(r,n,s,a,y,start,height,tr):null;
 const selected=!!(pending&&pending.page===p&&!resetToOld&&ready&&verse?.verified);
 if(selected&&core.status().seek==null&&!pending.admitted)core.seek(p,epoch,++req,true);
 if(selected)pending.admitted=true;
 if(ready&&tr&&p===core.status().page)lastSource={p,tr,g:epoch};
 const next=frameFor(r,p+1);
 const maxVisualY=b&&p<604&&!next?Math.max(y,b.bottom+y-start-height):Infinity;
 const fallbackY=ready&&!resetToOld&&s.printEditionAtStart==='tajwid'&&!verse&&b?
  b.top+y-start+Math.max(0,Math.min(1,Number(s.progress)||0))*b.height-Math.min(height*.28,b.height*.16):null;
 const result=core.step({t,epoch,initial,page:p,fallbackY,mediaPage:Number(s.audioPage),mediaReady:ready&&!resetToOld,
  transport:tr,face:{page:p,ready:!!b,top:b?b.top+y-start:0},y,height,maxY:Math.min(maxVisualY,Math.max(0,r.scrollHeight-r.clientHeight)),
  verse,paused:s.paused||a?.paused,manualActivity:r.getAttribute('data-r68-manual-scroll')==='dragging'||t<wheelUntil,manual:s.userScrolling||(!selected&&(t<gestureUntil||(s.manualHoldPage===p&&t<s.manualHoldUntil)))});
 if(ready&&result.page===p)lastSource={p,tr,g:epoch};
 // A preloaded or retiring page cannot display a shadow driven by
 // the wrong audio clock. Keep the app's existing painter on one
 // admitted decoded page only; preserve the same paint when paused.
 const admitted=ready&&!resetToOld&&result.page===p?n:null;
 paintPage(admitted);
 guides(admitted,verse?.verified?verse.key:null,r.hasAttribute('data-p233-edition'));
 if(pending&&!resetToOld&&core.status().seek==null&&pending.admitted)pending=null;
 if(result.action==='move'){q.base.set.call(r,result.y);stats.moves++;}
}
function kick(){if(!loop&&scope(reader(state()),state()))loop=w.requestAnimationFrame(run);}
function media(e){
 if(e.target!==E('tilawaAudio'))return;
 if(e.type==='playing'&&pending){
  const s=state();
  if(s?.generation===epoch&&Number(s.exactPlaybackToken)!==pending.before&&
    s.exactAyahAudio&&+s.exactAyahPage===pending.page&&
    +s.exactAyahSurah===pending.s&&+s.exactAyah===pending.a&&transport(e.target))pending.playing=true;
 }
 if(e.type==='ended'&&lastSource&&lastSource.tr===(e.target.currentSrc||e.target.src)){
  core.endedPage(lastSource.p,lastSource.tr,lastSource.g);stats.ends++;
 }
 kick();
}
function target(v,before){
 const s=state();if(!v||!scope(reader(s),s)||epoch!==s.generation)return;
 const p=pageN(v.page||s.page);if(!p)return;
 const su=Number(v.s),a=Number(v.a);if(!su||!a)return;
 core.seek(p,epoch,++req,true);
 pending={page:p,source:before?.src||null,before:Number(before?.token),s:su,a,playing:false};
 stats.retargets++;
}
function gesture(e){
 if(!e.target?.closest?.('#mushafReader')||e.target.closest('button,input,select,a'))return;
 if(e.type==='pointerdown')gestureUntil=performance.now()+160;
 else {gestureUntil=performance.now()+550;if(e.type==='wheel')wheelUntil=gestureUntil;}
}
for(const x of ['playing','loadeddata','ended','seeked','pause','emptied'])d.addEventListener(x,media,true);
for(const x of ['pointerdown','touchmove','wheel'])w.addEventListener(x,gesture,{capture:true,passive:true});
w.addEventListener('pagehide',release);
const css=d.createElement('style');
css.textContent=':is(#mushafReader,#b274LargeTextHost)[data-p376-print-motion]{overflow-anchor:none!important;scroll-behavior:auto!important} #mushafReader[data-p376-print-motion] [data-p376-suppress-guide]{display:none!important}'+
 '#mushafReader[data-p376-print-motion] #b345NormalStack>.r33PrintShell:not([data-p376-confirmed-paint]) :is(.b441FollowHit,.bq972-shade-hold,.bq963-fallback,.bq942-guide,.p257OutgoingShade,.p258SteadyShade,.p360AyahPaint,svg.p316Shade){display:none!important}';
// CSS arbitration takes effect as soon as the current painter inserts its
// renderable SVG, including insertions after this lease's animation callback.
// Keep native fallback visible when the arbiter has rejected the SVG.
css.textContent += '#mushafReader[data-p376-print-motion]:not([data-p233-edition]) #b345NormalStack>.r33PrintShell[data-p376-confirmed-paint]:has(svg.p316Shade[data-recitation-verse]:not([data-p376-suppress-guide]) rect) :is(.b441FollowHit,.bq972-shade-hold,.bq963-fallback,.bq942-guide,.p257OutgoingShade,.p258SteadyShade){display:none!important}';
d.head.append(css);
observer=new MutationObserver(kick);observer.observe(d.body,{attributes:true,attributeFilter:['data-b345-sequence-surface','class']});
w.__BASAIR_P376_PRINT__=Object.freeze({scope,target,kick,rebase(r,delta){if(own?.r!==r)return false;own.base.set.call(r,Math.max(0,own.base.get.call(r)-delta));return true;},status:()=>({...stats,...core.status(),active:!!own})});
kick();
})(window,document);

/* P228 V4 native lifecycle — verified page assets only. No automatic start
 * until the caller provides its approved source/asset catalog and provider.
 * The existing native renderer retains all page, scroll and playback ownership. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P228_V4_LIFECYCLE__)return;
 const sel='img[data-mushaf-page],.r33PrintShell[data-print-edition="original"]>img.r33PrintImage';
 const paletteNames=['green','blue','brown'];
 const positive=n=>Number.isInteger(n)&&n>=1&&n<=604;
 const hashOK=h=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
 let catalog=new Map(),provider=null,observer=null,queued=false,running=false,serial=0,continuityStyle=null;
 const live=new Map(),pending=new Map(),failed=new WeakMap(),retries=new WeakMap(),retryTimers=new Set(),networkFailed=new Map();
 const retryLimit=5,composed=new Map(),renderJobs=new Map();
 let warmTimer=0,warming=false,warmGeneration=0,lastWarm=0,warmAnchor=null,firstTask=null,pixelPreview=null;
 const stats={mounted:0,restored:0,failures:0,skipped:0,layoutRetries:0,renderCacheHits:0,preparedNearby:0,artCommitted:0,preparedFirst:0,preparedRestart:0,reusedSnapshot:0,paintedPixels:0,foregroundCompose:0,scans:0,mutationBatches:0,relevantBatches:0,skippedBatches:0};
 const recentFailures=[],earlyChecked=new WeakSet(),readingDisk=new Map(),previewChecked=new WeakMap();
 function cacheKey(e,composer=w.__BASAIR_P228_V4_COMPOSER__){
  const recipe=composer?.revisionFor?.(e.page)||(typeof composer?.REVISION==='string'?composer.REVISION:(composer?.revision||'p243-generic-green'));
  return recipe+'|'+key(e.page,e.palette)+'|'+e.sourceHash+'|'+e.asset.sha256;
 }
 function getComposed(k){
  if(composed.has(k))return Promise.resolve(composed.get(k));
  const store=w.__BASAIR_P244_OFFLINE__;
  if(!store)return Promise.resolve(null);
  if(!readingDisk.has(k)){
   const job=store.get(k).then(row=>{
    if(row){retain(k,row)}
    return row
   }).finally(()=>readingDisk.delete(k));
   readingDisk.set(k,job)
  }
  return readingDisk.get(k)
 }
 function retain(k,row){
  composed.delete(k);composed.set(k,row);
  if(composed.size>12)composed.delete(composed.keys().next().value);
 }
 function persistArt(k,row){
  const store=w.__BASAIR_P244_OFFLINE__;
  if(!store?.saveRendered||row.committed!==false||row.saving)return;
  row.saving=store.saveRendered(k,row.blob,row.asset.sha256).then(ok=>{
   if(ok){row.committed=true;stats.artCommitted++}
  }).catch(()=>{}).finally(()=>{row.saving=null});
 }
 function entry(page,color){
  const row=catalog.get(key(page,color));
  return row?.compose&&row.page===3?{...row,profile:{...row.profile,approvedReference:true}}:row;
 }
 function build(k,e,localSource,background=false,still=()=>true,early=false){
  if(renderJobs.has(k))return renderJobs.get(k);
  const generation=serial,composer=w.__BASAIR_P228_V4_COMPOSER__;
  const load=provider,alive=()=>early?still():generation===serial&&running;
  const job=(async()=>{
   const cached=await getComposed(k);if(cached)return cached;
   const original=await localSource();
   if(!original||!alive())return null;
   // For idle warming we require the already-installed shared artwork.
   const resources=w.__BASAIR_P230_RESOURCES__;
   if(background&&!still())return null;
   const template=background&&resources?.localPageAsset?await resources.localPageAsset(e.page):await load(e);
   if(!template)return null;
   if(!alive()||background&&!still())return null;
   if(!background)stats.foregroundCompose++;
   const blob=await composer.compose({original,template,profile:e.profile,meta:e.meta,asset:e.asset,palette:e.palette,verifiedEarly:early&&background,onPixels:canvas=>acceptPixels(e.page,canvas,alive)});
   if(!blob)return null;
   const sha256=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await blob.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
   const row={blob,asset:{status:'reviewed',sha256},committed:false,prepared:background};
   persistArt(k,row);if(!alive())return null;retain(k,row);return row;
  })().finally(()=>{if(renderJobs.get(k)===job)renderJobs.delete(k)});
  renderJobs.set(k,job);return job;
 }
 const exactSha=async b=>Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',await b.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');
 async function initialEntry(page){
  const b=await w.__BASAIR_P230_RESOURCES__?.prepareBundle?.();
  const p=b?.pages?.[page-1], a=p?.assets?.green;
  if(p?.page!==page||!hashOK(p.sourceHash)||p.profile?.sourceSha256!==p.sourceHash||
    p.profile?.status!=='reviewed'||p.profile.marginalMarksPreserved!==true||
    a?.palette!=='green'||a.status!=='reviewed'||!hashOK(a.sha256)||typeof a.path!=='string')return null;
  if(p.compose){
   if(page<3||a.path!=='ordinary-blank-green.png'||a.width!==725||a.height!==1234||p.meta?.page!==page)return null;
  }else if(page>2||a.path!=='opening-'+page+'-green.png'||a.width!==p.profile.width||a.height!==p.profile.height)return null;
  return {page,sourceHash:p.sourceHash,profile:page===3?{...p.profile,approvedReference:true}:p.profile,palette:'green',compose:p.compose===true,meta:p.meta,asset:a,path:a.path};
 }
 function warmFirst(page,resume=false){
  const store=w.__BASAIR_P244_OFFLINE__,surface=w.__BASAIR_P228_V4_SURFACE__;
  if(!positive(page)||!store?.readSaved||!surface?.prime||!staticMode())return Promise.resolve(false);
  if(firstTask?.page===page)return firstTask.job;
  const valid=()=>staticMode()&&firstTask?.page===page;
  const job=(async()=>{
   const rawJob=store.readSaved(page).catch(()=>null),resources=w.__BASAIR_P230_RESOURCES__;
   const mark=early=>{firstTask.ready=true;stats.preparedFirst++;if(early)stats.preparedRestart++;w.__BASAIR_P228_NATIVE__?.mount();queue()};
   const green=(w.localStorage.getItem('basair.p228.palette')||'green')==='green';
   const resumeProof=resume&&green&&resources?.restartProof?.(page);
   if(resumeProof&&surface.primeBase){
    const {sourceHash,assetHash}=resumeProof;
    const verifiedRaw=rawJob.then(raw=>raw instanceof w.Blob?exactSha(raw).then(hash=>hash===sourceHash):false).catch(()=>false);
    const k=cacheKey({page,palette:'green',sourceHash,asset:{sha256:assetHash}});
    // Accept the first verified local raster that is actually decoded. An
    // older last-page snapshot must never serialize the exact page-cache read.
    const direct=(async()=>{
     const saved=await store.readResume?.(page,k,page<=2?assetHash:null);
     if(!saved||!valid()||!await surface.primeBase(page,saved.blob,resumeProof,verifiedRaw)||!await verifiedRaw||!valid())return false;
     if(page>2&&!composed.has(k)){
      // A single startup snapshot is not the per-page cache. Commit this
      // validated row before another page can replace the startup snapshot.
      saved.committed=false;retain(k,saved);persistArt(k,saved);
     }
     return 'snapshot';
    })();
    const disk=(async()=>{
     const blob=await (page>2?getComposed(k).then(x=>x?.blob):resources.localPageAsset(page));
     if(!blob||!valid())return false;
     const gate=Promise.all([verifiedRaw,page>2?true:exactSha(blob).then(hash=>hash===assetHash)]).then(v=>v.every(Boolean));
     return await surface.primeBase(page,blob,resumeProof,gate)&&await gate&&valid()?'disk':false;
    })();
    const first=await new Promise(resolve=>{
     let remaining=2;
     const finish=x=>{if(x)resolve(x);else if(!--remaining)resolve(false)};
     direct.then(finish,()=>finish(false));disk.then(finish,()=>finish(false));
    });
    if(first&&valid()){if(first==='snapshot')stats.reusedSnapshot++;mark(true);return true;}
   }
   const [e,raw]=await Promise.all([Promise.resolve(entry(page,'green')||initialEntry(page)),rawJob]);
   if(!e||!(raw instanceof w.Blob)||!valid())return false;
   const assets=resources;
   let blob;
   if(e.compose){
    const k=cacheKey(e);
    const [cached,sourceHash]=await Promise.all([getComposed(k),exactSha(raw)]);
    // An early visual must not be shown over missing, corrupt or wrong source.
    if(sourceHash!==e.sourceHash||!valid())return false;
    blob=(cached||await build(k,e,()=>raw,true,valid,true))?.blob;
   }else{
    const [asset,sourceHash]=await Promise.all([assets?.localPageAsset?.(page),exactSha(raw)]);
    if(sourceHash!==e.sourceHash||!asset||await exactSha(asset)!==e.asset.sha256)return false;
    blob=asset;
   }
   if(!valid()||!blob)return false;
   const tint=w.localStorage.getItem('basair:p243:frame-color:v1');
   const ok=green&&(!tint||tint==='original')&&surface.primeBase
    ?await surface.primeBase(page,blob,e.profile)
    :await surface.prime(page,blob,e.profile,!!e.compose);
   if(ok&&valid())mark(false);
   return ok;
  })().catch(()=>false);
  firstTask={page,job,ready:false};
  job.then(ok=>{if(!ok&&firstTask?.job===job)firstTask=null});
  return job;
 }
 function warmPrepared(page){
  const proof=w.__BASAIR_P230_RESOURCES__?.restartProof?.(page);
  const surface=w.__BASAIR_P228_V4_SURFACE__,store=w.__BASAIR_P244_OFFLINE__;
  if(!proof||!surface?.primeBase||!store?.readSaved||!currentStatic(page))return Promise.resolve(false);
  const key=cacheKey({page,palette:'green',sourceHash:proof.sourceHash,asset:{sha256:proof.assetHash}});
  const data=page>2?getComposed(key).then(r=>r?.blob):w.__BASAIR_P230_RESOURCES__.localPageAsset(page);
  const rawProof=store.readSaved(page).then(raw=>raw instanceof w.Blob&&exactSha(raw).then(hash=>hash===proof.sourceHash)).catch(()=>false);
  return data.then(async blob=>{
   if(!blob||!currentStatic(page))return false;
   const gate=Promise.all([rawProof,page>2?true:exactSha(blob).then(hash=>hash===proof.assetHash)]).then(v=>v.every(Boolean));
   if(!await surface.primeBase(page,blob,proof,gate)||!await gate)return false;
   const now=currentStatic(page);if(!now||now.parentElement?.querySelector('.pageDownloadPlaceholder'))return false;
   return surface.preview(now,page)===true;
  }).catch(()=>false);
 }
 function currentStatic(page){
  const b=d.body,r=d.getElementById('mushafReader');
  if(!staticMode()||!b?.classList.contains('reader-active')||b.classList.contains('stableDigital')||
     ['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c))||
     !r?.classList.contains('active')||!r.hasAttribute('data-p233-edition')||
     !nativePageIdentityCompatible(page)&&!w.__BASAIR_P228_SOURCE_ROUTE__?.active())return null;
  try{
   if((w.localStorage.getItem('basair.p228.palette')||'green')!=='green'||
      w.localStorage.getItem('stableFont')!=='original'||
      !['original','muallam'].includes(w.localStorage.getItem('v129PrintMode')))return null
  }catch(_){return null}
  const im=r.querySelector('.localPageStage>img[data-mushaf-page]');
  return im&&pageOf(im)===page?im:null;
 }
 function clearPixels(){
  const row=pixelPreview;if(!row)return;
  row.canvas.remove();
  pixelPreview=null;
 }
 function drawPixels(){
  const tint=w.localStorage.getItem('basair:p243:frame-color:v1');
  if(tint&&tint!=='original'){clearPixels();return false;}
  const row=pixelPreview;
  if(!row)return false;
  const im=currentStatic(row.page),host=im?.parentElement;
  if(!host){if(row.canvas.isConnected)clearPixels();return false;}
  if(host.querySelector('.pageDownloadPlaceholder,.p228V4NativeSurface,.p234VerifiedPage:not(.p234VerifiedTrim)')){
   clearPixels();return false;
  }
  if(row.canvas.parentElement!==host){
   row.canvas.className='p266VerifiedCanvas';row.canvas.setAttribute('aria-hidden','true');
   row.canvas.dataset.p266Page=row.page;
   row.canvas.style.cssText='position:absolute!important;display:block!important;object-fit:contain!important;object-position:center!important;max-width:none!important;max-height:none!important;pointer-events:none!important;z-index:2!important;padding:0!important;margin:0!important;border:0!important;';
   host.append(row.canvas);stats.paintedPixels++;
  }
  Object.assign(row.canvas.style,im.offsetWidth&&im.offsetHeight?
   {left:im.offsetLeft+'px',top:im.offsetTop+'px',width:im.offsetWidth+'px',height:im.offsetHeight+'px'}:
   {left:'0',top:'0',width:'100%',height:'100%'});
  return true;
 }
 function acceptPixels(page,canvas,alive){
  if(!alive()||!canvas.width||!canvas.height||!staticMode())return;
  const current=d.querySelector('#mushafReader.active .localPageStage>img[data-mushaf-page]');
  if(pageOfSafe(current)!==page)return;
  clearPixels();pixelPreview={page,canvas};
  if(drawPixels()&&currentStatic(page)===current)warmNeighbors(current,page);
 }
 function paintFirst(img){
  if(drawPixels())return true;
  const n=img&&pageOf(img);
  if(n&&currentStatic(n)&&!img.parentElement?.querySelector('.p228V4NativeSurface')&&!earlyChecked.has(img)){
   earlyChecked.add(img);void warmPrepared(n);
  }
  if(!n||!staticMode()||!firstTask?.ready||firstTask.page!==n||
     !nativePageIdentityCompatible(n)&&!w.__BASAIR_P228_SOURCE_ROUTE__?.active()||
     img.parentElement?.querySelector('.pageDownloadPlaceholder,.p228V4NativeSurface'))return false;
  const shown=w.__BASAIR_P228_V4_SURFACE__?.preview(img,n)===true;
  if(shown&&currentStatic(n)===img)warmNeighbors(img,n);
  return shown;
 }
 function warmNeighbors(img,page){
  const store=w.__BASAIR_P244_OFFLINE__,surface=w.__BASAIR_P228_V4_SURFACE__;
  if(!store?.readSaved||!surface?.prime||!img.parentElement?.matches('.localPageStage')||!staticMode())return;
  const current=()=>context()?.r.querySelector('.localPageStage>img[data-mushaf-page]');
  // The verified pixel preview can precede edition activation. Do not
  // consume the one warm slot before this image owns the active reader.
  if(warmAnchor===img||current()!==img)return;
  warmAnchor=img;
  const direction=lastWarm&&page<lastWarm?-1:1;lastWarm=page;
  const token=++warmGeneration;if(warmTimer)w.clearTimeout(warmTimer);
  const valid=()=>token===warmGeneration&&staticMode()&&img.isConnected&&current()===img;
  const candidates=[page+direction,page-direction,page+2*direction];
  const schedule=delay=>warmTimer=w.setTimeout(run,delay);
  async function run(){
   warmTimer=0;if(!valid()){if(warmAnchor===img)warmAnchor=null;return;}
   if(warming){schedule(220);return}
   const at=candidates.shift();if(at==null)return;
   const row=entry(at,'green');
   if(!row?.compose){if(candidates.length)schedule(220);return}
   warming=true;
   try{
    const intended=()=>staticMode()&&(valid()||pageOfSafe(current())===at);
    const cached=await build(cacheKey(row),row,()=>store.readSaved(at),true,intended);
    if(cached&&intended()){
     const color=w.localStorage.getItem('basair:p243:frame-color:v1')||'original';
     const legacy=w.localStorage.getItem('basair.p228.palette')||'green';
     // The default green art needs no color-mask PNG. Do not build a
     // second full-size canvas on the critical path of a quick page turn.
     const ready=color==='original'&&legacy==='green'?await surface.primeBase(at,cached.blob,row.profile):await surface.prime(at,cached.blob,row.profile);
     if(ready&&intended()){
      stats.preparedNearby++;
      const dest=current();
      if(pageOfSafe(dest)===at&&!dest.parentElement?.querySelector('.pageDownloadPlaceholder,.p228V4NativeSurface'))surface.preview(dest,at);
     }
    }
   }catch(_){}finally{warming=false;if(valid()&&candidates.length)schedule(400)}
  }
  schedule(75);
 }
 function staticMode(){
  return !d.hidden&&!d.body.classList.contains('reader-continuous')&&!w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status();
 }
 function pageOf(img){return Number(img.getAttribute('data-mushaf-page')||img.parentElement?.getAttribute('data-r33-print-page'))}
 function context(){
  const r=d.getElementById('mushafReader'),b=d.body,color=r?.getAttribute('data-p228-skin');
  if(!running||!r||!b?.classList.contains('reader-active')||b.classList.contains('stableDigital')||!paletteNames.includes(color)||['h25-hifz','h90-review','h100-teacher'].some(c=>b.classList.contains(c)))return null;
  try{if(w.localStorage.getItem('stableFont')!=='original'||!['original','muallam'].includes(w.localStorage.getItem('v129PrintMode')))return null}catch(_){return null}
  return {r,color:'green'};
 }
 // Actual hafs-wasat raster ranges differ from V695 native hit identities on
 // 36 pages identified by the source companion CSV. See p228-source-page-boundaries-580-604.json.
 // No bypass or synthetic review flag: these need real source-specific maps.
 const incompatiblePages=new Set([120,121,122,123,144,145,531,532,533,534,564,565,567,568,569,570,575,576,583,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600]);
 function nativePageIdentityCompatible(page){return positive(page)&&!incompatiblePages.has(page)}
 function validEntry(e){
  const p=e?.profile,a=e?.asset;
  return !!(positive(e?.page)&&(nativePageIdentityCompatible(e.page)||w.__BASAIR_P228_SOURCE_ROUTE__?.status().installed===true)&&paletteNames.includes(e.palette)&&p?.status==='reviewed'&&p.marginalMarksPreserved===true&&hashOK(e.sourceHash)&&a?.status==='reviewed'&&hashOK(a.sha256)&&typeof e.path==='string'&&e.path.length>0&&(!e.compose||(p.sourceSha256===e.sourceHash&&a.palette===e.palette&&a.width===725&&a.height===1234&&e.meta?.page===e.page)));
 }
 function key(page,color){return page+':'+color}
 function source(img){return img.currentSrc||img.src}
 function eligible(img,c){
  return !!(c&&img.isConnected&&c.r.contains(img)&&img.matches(sel)&&img.complete&&img.naturalWidth>0&&img.offsetWidth>0&&img.offsetHeight>0&&positive(pageOf(img)));
 }
 function signature(img,c){return key(pageOf(img),c.color)+'|'+source(img)}
 function restore(img){
  if(!live.has(img))return;
  live.delete(img);w.__BASAIR_P228_V4_SURFACE__?.restore(img);stats.restored++;
 }
 function prepareCurrent(im,e,k){
  const store=w.__BASAIR_P244_OFFLINE__;
  const valid=()=>staticMode()&&im.isConnected&&context()?.r.contains(im)&&pageOf(im)===e.page;
  if(!store?.readSaved||!valid())return getComposed(k);
  return build(k,e,()=>store.readSaved(e.page),true,valid);
 }
 async function attach(img,c,e,sig){
  const generation=serial;pending.set(img,sig);
  try{
   if(!nativePageIdentityCompatible(e.page)&&!w.__BASAIR_P228_SOURCE_ROUTE__?.active())throw Error('source-specific route not active');
   let blob,asset=e.asset,render=null;
   const opened=img.parentElement?.matches('.localPageStage');
   let original=null;
   if(e.compose){
    const composer=w.__BASAIR_P228_V4_COMPOSER__;
    if(!composer)throw Error('composer missing');
    // The approved source hash identifies the exact page even when native navigation renews its blob URL.
    // The surface adapter still checks the current raster and the derived image before every attach.
    const k=cacheKey(e,composer);
    const getSource=()=>w.fetch(source(img)).then(r=>r.blob()).then(b=>(original=b));
    let cached=await getComposed(k);
    if(cached)stats.renderCacheHits++;
    else{
     // A recent idle job may have yielded to this navigation before its
     // composition began. In that case finish through the foreground path.
     const inProgress=renderJobs.get(k);
     if(inProgress)try{cached=await inProgress}catch(_){}
     if(!cached&&eligible(img,context())&&signature(img,c)===sig)cached=await build(k,e,getSource);
    }
    if(!cached)throw Error('composition rejected');
    blob=cached.blob;asset=cached.asset;
    render={key:k,blob,sha256:asset.sha256,cached:cached.committed!==false};
   }else blob=await provider(e);
   const now=context();
   if(generation!==serial||!eligible(img,now)||signature(img,now)!==sig)return;
   if(!blob)throw Error('missing approved asset');
   const wordCatalog=w.__BASAIR_P228_SOURCE_WORD_CATALOG__;
   // Production candidate requires source geometry when the catalog is present.
   // Old QA callers with no catalog keep the previous explicitly tested route.
   const wordGeometry=wordCatalog?.pages?.[e.page-1];
   if(wordCatalog&&(wordCatalog.schema!=='p228-source-word-catalog-v1'||wordGeometry?.page!==e.page||wordGeometry.sourceSha256!==e.sourceHash))throw Error('source word catalog identity mismatch');
   const ok=await w.__BASAIR_P228_V4_SURFACE__.mount(img,{profile:e.profile,asset,sourceHash:e.sourceHash,blob,wordGeometry,trimDecoration:true,ordinary:e.compose,sourceRouteRequired:!nativePageIdentityCompatible(e.page),page:e.page,stillCurrent:()=>{const c=context();return generation===serial&&eligible(img,c)&&signature(img,c)===sig}});
   if(!ok)throw Error(w.__BASAIR_P228_V4_SURFACE__.failure?.(img)||'surface refused');
   const after=context();
   if(generation!==serial||!eligible(img,after)||signature(img,after)!==sig){w.__BASAIR_P228_V4_SURFACE__.restore(img);return}
   retries.delete(img);networkFailed.delete(img);live.set(img,sig);stats.mounted++;
   if(opened){
    warmNeighbors(img,e.page);
    // The adapted renderer has accepted both exact signed page identities.
    // Start the transaction now; later turns do not cancel it.
    const src=source(img),storage=w.__BASAIR_P244_OFFLINE__;
    // Native mount has checked the rendered picture and its actual source.
    // Record it while the user is still on this page. On reopen the fast
    // reader independently checks that the exact native source is on disk.
    if(staticMode()&&img.isConnected&&pageOf(img)===e.page)storage?.saveResume?.(e.page,cacheKey(e),blob,asset.sha256);
    if(storage)void Promise.resolve(original||w.fetch(src).then(r=>r.blob())).then(verified=>
     storage.savePage(e.page,e.sourceHash,verified,render)).then(ok=>{
      if(!ok)return;
      if(render&&composed.get(render.key)?.asset.sha256===render.sha256)composed.get(render.key).committed=true;

     }).catch(()=>{});
   }
  }catch(err){
   const reason=String(err?.message||err),now=context();
   if(generation!==serial||!eligible(img,now)||signature(img,now)!==sig)return;
   // A native renderer may finish layout after the first image load event.
   // Retry only known layout failures, never a hash, source, or identity rejection.
   const prev=retries.get(img),attempt=prev?.sig===sig?prev.attempt+1:1;
   if(reason.startsWith('layout: ')&&attempt<=retryLimit){
    const delay=100*Math.pow(2,attempt-1);
    retries.set(img,{sig,attempt,until:Date.now()+delay});stats.layoutRetries++;
    const timer=w.setTimeout(()=>{retryTimers.delete(timer);if(generation===serial)queue()},delay);
    retryTimers.add(timer);return;
   }
   if(reason.startsWith('resource-network: '))networkFailed.set(img,sig);
   failed.set(img,sig);stats.failures++;recentFailures.push({page:pageOf(img),palette:c.color,reason,connected:img.isConnected,routeActive:!!w.__BASAIR_P228_SOURCE_ROUTE__?.active(),attempt});if(recentFailures.length>12)recentFailures.shift()
  }
  finally{pending.delete(img);queue()}
 }
 function scan(){
  stats.scans++;
  const c=context();
  for(const [img,sig] of networkFailed)if(!eligible(img,c)||signature(img,c)!==sig)networkFailed.delete(img);
  for(const [img,sig] of live){
   if(!eligible(img,c)||signature(img,c)!==sig||!img.parentElement?.querySelector('.p228V4NativeSurface'))restore(img);
  }
  if(!c)return;
  for(const img of c.r.querySelectorAll(sel)){
   if(!eligible(img,c)||live.has(img)||pending.has(img))continue;
   const e=entry(pageOf(img),c.color),sig=signature(img,c);
   if(!e||failed.get(img)===sig)continue;
   const retry=retries.get(img);if(retry?.sig===sig&&Date.now()<retry.until)continue;
   attach(img,c,e,sig);
  }
 }
 function paintCached(){
  const c=context(),surface=w.__BASAIR_P228_V4_SURFACE__;
  if(!surface)return;
  const im=c?.r.querySelector('.localPageStage img[data-mushaf-page]');
  const p=pageOfSafe(im);
  const current=im&&positive(p)&&(nativePageIdentityCompatible(p)||w.__BASAIR_P228_SOURCE_ROUTE__?.active())?im:null;
  const frozen=c?.r.querySelector('#b345NormalStack[data-r39-static-print]');
  if(frozen){surface.handoff?.(null,null,0);return;}
  const staticReader=c?.r.classList.contains('active')&&
   d.body.classList.contains('reader-active')&&!d.body.classList.contains('reader-continuous')&&
   !w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status()&&
   !d.hidden;
  surface.handoff?.(staticReader?c.r:null,current,p);
  if(staticReader&&current)w.__BASAIR_P257_CONTINUITY__?.remember(c.r,current);
  if(surface.preview(current,p)){clearPixels();if(currentStatic(p)===current)warmNeighbors(current,p);return;}
  if(drawPixels()&&current&&currentStatic(p)===current)warmNeighbors(current,p);
  if(!current)return;
  const e=catalog.get(key(p,c.color));
  if(!e?.compose||current.parentElement?.querySelector('.p228V4NativeSurface'))return;
  const cache=cacheKey(e),token=serial;
  if(previewChecked.get(current)===cache)return;
  previewChecked.set(current,cache);
  prepareCurrent(current,e,cache).then(row=>{
   if(!row||row.committed===false&&!row.prepared||token!==serial||!running)return;
    const color=w.localStorage.getItem('basair:p243:frame-color:v1')||'original';
    const legacy=w.localStorage.getItem('basair.p228.palette')||'green';
    const render=color==='original'&&legacy==='green'&&c.color==='green'&&surface.primeBase
     ?surface.primeBase(p,row.blob,e.profile):surface.prime(p,row.blob,e.profile);
    return render.then(()=>{
    const active=context(),node=active?.r.querySelector('.localPageStage img[data-mushaf-page]');
    if(token===serial&&pageOfSafe(node)===p)surface.preview(node,p);
   })
  }).catch(()=>{});
 }
 function pageOfSafe(im){return im?pageOf(im):0}
 function queue(){if(!running||queued)return;queued=true;w.requestAnimationFrame(()=>{queued=false;if(running){paintCached();scan()}})}
 // B345 writes the same status/text nodes and guide classes at frame rate.
 // Those records do not change any verified raster. Ignore them rather than
 // forcing layout or re-scanning every loaded card during each scroll tick.
 const structural='#mushafReader,#mushafPage,#pageReading,#b345NormalStack,.localPageStage,.r33PrintShell,.pageDownloadPlaceholder,'+sel;
 const lane='.localPageStage,.r33PrintShell';
 const layers='.ayahHitLayer,.stableWordLayer';
 function relevantBatch(records){
  const r=d.getElementById('mushafReader');
  for(const m of records){
   const t=m.target;
   if(m.type==='attributes'){
    if(t===d.body&&(m.attributeName==='class'||m.attributeName==='data-b345-sequence-surface'))return true;
    if(t===r&&(m.attributeName==='class'||m.attributeName==='data-p228-skin'))return true;
    if(!r?.contains(t))continue;
    if(t.matches(sel)||t.matches('.r33PrintShell,.localPageStage,#mushafPage,#pageReading,#b345NormalStack'))return true;
    continue
   }
   const inLane=t.nodeType===1&&r?.contains(t)&&t.matches(lane);
   for(const group of [m.addedNodes,m.removedNodes])for(const n of group){
    if(n.nodeType===1&&(n.matches(structural)||n.querySelector(structural)||inLane&&n.matches(layers)))return true;
   }
  }
  return false
 }
 function changes(records){
  stats.mutationBatches++;
  if(!relevantBatch(records)){stats.skippedBatches++;return}
  stats.relevantBatches++;
  // The P248 handoff must still run before the browser can paint a removed
  // static page. Follow itself stays on the normal rAF queue.
  if(!w.__BASAIR_B345_SEQUENCE__?.state?.running&&!w.__BASAIR_P213_FOLLOW__?.status())paintCached();
  queue();
 }
 function imageLoaded(event){
  if(event.target?.matches?.(sel))queue()
 }
 function stop(){
  running=false;serial++;warmGeneration++;lastWarm=0;warmAnchor=null;firstTask=null;clearPixels();w.clearTimeout(warmTimer);warmTimer=0;renderJobs.clear();continuityStyle?.remove();continuityStyle=null;w.__BASAIR_P228_V4_SURFACE__?.clearPreviews();observer?.disconnect();observer=null;
  for(const timer of retryTimers)w.clearTimeout(timer);retryTimers.clear();networkFailed.clear();
  d.removeEventListener('load',imageLoaded,true);d.removeEventListener('visibilitychange',queue);w.removeEventListener('resize',queue);
  for(const img of [...live.keys()])restore(img);catalog.clear();composed.clear();provider=null;
 }
 function start(entries,load){
  if(running||!w.__BASAIR_P228_V4_SURFACE__||!Array.isArray(entries)||!entries.length||typeof load!=='function'||!d.body)return false;
  const next=new Map();
  for(const e of entries){if(!validEntry(e)||next.has(key(e.page,e.palette)))return false;next.set(key(e.page,e.palette),e)}
  catalog=next;provider=load;running=true;serial++;
  continuityStyle=d.createElement('style');
  continuityStyle.textContent='body.reader-active:not(.reader-continuous) #mushafReader[data-p228-skin] #mushafPage:is(.page-enter-next,.page-enter-prev):has(.localPageStage>img[data-mushaf-page]){animation:none!important}';
  (d.head||d.documentElement).append(continuityStyle);
  observer=new w.MutationObserver(changes);observer.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['src','class','data-p228-skin','data-mushaf-page','data-r33-print-page','data-image-ready','data-b345-ready','data-b345-sequence-surface']});
  d.addEventListener('load',imageLoaded,true);d.addEventListener('visibilitychange',queue);w.addEventListener('resize',queue);queue();return true;
 }
 w.__BASAIR_P228_V4_LIFECYCLE__=Object.freeze({start,stop,scan,warmFirst,paintFirst,async upcomingArt(p,still){
  if(!running||!context()||!still())return null;
  const e=entry(p,'green'),store=w.__BASAIR_P244_OFFLINE__;
  if(!e||!validEntry(e))return null;
  if(!e.compose)return await provider(e);
  if(!store?.readSaved)return null;
  const row=await build(cacheKey(e),e,()=>store.readSaved(p),true,still);
  return row?.blob||null;
 },retryNetwork:()=>{for(const [img,sig] of networkFailed){if(failed.get(img)===sig)failed.delete(img)}networkFailed.clear();queue()},nativePageIdentityCompatible,status:()=>({...stats,running,live:live.size,pending:pending.size,approved:catalog.size,recentFailures:recentFailures.slice()})});
})(window,document);

/* P252, route-aware coordinated viewport-only protection and audio-follow pacing.
 * B345 remains the only clock/navigation/scroll target owner. Observe the
 * actual current-page hit/guide; never derive an ayah from page audio.
 * The native accessor is leased only near the top edge, on one reader
 * instance. Never patch a prototype, own an animation, or start audio. */
(function(w,d){
 'use strict';
 const API='__BASAIR_P250_READING_LINE__';
 if(w[API])return;
 const inset=28,engage=84,release=110,paintGapMs=120,recoverWindow=160,recoverStep=20;
 // Hands off to B345 for the destination and cadence. Only interpolate jumps
 // it requests inside the same rendered page; no scroll animation/timer.
 const initialRate=.105,maxRate=.48,accel=.0028,catchUp=9,frameLimit=34;
 const glide={r:null,active:false,at:-Infinity,pos:NaN,carry:0,velocity:0};
 const resetGlide=()=>Object.assign(glide,{r:null,active:false,at:-Infinity,pos:NaN,carry:0,velocity:0});
 function paced(r,here,dest){
  const t=now(),delta=dest-here,elapsed=t-glide.at;
  const contiguous=glide.r===r&&Math.abs(here-glide.pos)<=1.25&&elapsed<=92;
  if(!contiguous){glide.velocity=0;glide.carry=0;}
  if(delta<=0){if(delta<-.8)stats.backwardFiltered++;glide.velocity=0;glide.carry=0;glide.at=t;glide.pos=here;glide.r=r;return here}
  if(delta<=.8){resetGlide();return dest}
  if(contiguous&&elapsed<4)return here;
  const dt=contiguous?Math.min(frameLimit,elapsed):16;
  const v=Math.min(maxRate,Math.max(initialRate,glide.velocity+accel*dt),Math.sqrt(2*accel*delta));
  const budget=v*dt+glide.carry,step=Math.min(delta,Math.floor(budget));
  const y=here+step;glide.r=r;glide.at=t;glide.pos=y;
  glide.velocity=step>=delta?0:v;glide.carry=step>=delta?0:budget-step;if(step>=delta)glide.active=false;
  if(step<delta)stats.glideFrames++;
  return y;
 }

 const liveMark={
  'native-hit':'b441FollowHit','retained-hit':'bq972-shade-hold','modern-guide':'bq963-fallback','legacy-guide':'bq942-guide','digital-hit':'b441FollowAyah','digital-word':'b441FollowWord'
 };
 const excluded=['h25-hifz','h90-review','h100-teacher'];
 const events=['timeupdate','playing','loadedmetadata','seeked','seeking','pause','ended','emptied'];
 const keys=new Set(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ']);
 const own=new WeakMap(),cleanup=new WeakMap();
 const stats={samples:0,leases:0,capped:0,released:0,paintGaps:0,recovered:0,foreign:0,sharedPulses:0,exact:0,approximate:0,glideFrames:0,backwardFiltered:0,exactHeldWrites:0,exactHandoffs:0,staleGuideRelease:0,openingReverseSuppressed:0};
 let originalSeen=null,originalBoundary=null;
 let exactHold=null,lease=null,raf=0,retry=0,manualUntil=0,lastSampleAt=-Infinity,installed=true;
 // A fallback guide can remain painted at a fixed page coordinate while
 // audible media and the native requested position both advance. Treat it
 // as stale only when it actually pins the reader, not just on a long ayah.
 // Exact/current ayah hits remain protected, regardless of their duration.
 let stale=null;
 function assessFallback(q,s,ceiling,node,marker,approx) {
  const a=q?.audio,t=now(),clock=Number(a?.currentTime),position=Number(q?.r.scrollTop);
  // Only a generic guide (no identified verse) may expire while the clock moves.
  // An actual painted verse hit can remain still for many seconds by design.
  if(!q||!approx||!['modern-guide','legacy-guide'].includes(marker)||q.ayah||!node||!Number.isFinite(ceiling)||!Number.isFinite(clock)){
   stale=null;return false;
  }
  const comparable=same(q,q.r,s,a)&&stale?.card===q.card&&stale.node===node&&stale.marker===marker&&
    Math.abs(ceiling-stale.cap)<=3&&clock>=stale.clock;
  if(!comparable){
   stale={card:q.card,node,marker,cap:ceiling,clock,at:t,pinnedAt:0,mediaAt:clock,released:false};return false;
  }
  if(stale.released)return true;
  const backedUp=position>=ceiling-3&&position<=ceiling+recoverWindow&&Number(s.lastFollowScrollTop)>ceiling+10;
  if(!backedUp){stale.pinnedAt=0;stale.mediaAt=clock;return false;}
  if(!stale.pinnedAt){stale.pinnedAt=t;stale.mediaAt=clock;return false;}
  if(t-stale.pinnedAt<680||clock-stale.mediaAt<.45)return false;
  stale.released=true;stats.staleGuideRelease++;return true;
 }
 const el=k=>d.getElementById(k);
 const state=()=>w.__BASAIR_B345_SEQUENCE__?.state;
 const now=()=>w.performance?.now?.()??Date.now();
 function owner(r,s){
  const b=d.body;
  if(!r?.isConnected||!b?.classList.contains('reader-active')||excluded.some(k=>b.classList.contains(k)))return '';
  if(b.classList.contains('stableDigital'))return '';
  if(s?.scaleMode!=='normal'||r.id!=='mushafReader'||!r.classList.contains('active')||
     b.getAttribute('data-b345-sequence-surface')!=='normal')return '';
  const ed=s.printEditionAtStart;
  if(!['original','blue','tajwid'].includes(ed))return '';
  if(ed==='original'&&r.hasAttribute('data-p228-skin')&&r.hasAttribute('data-p233-edition'))return 'print:new-original';
  return 'print:'+ed;
 }
 function route(r,s){
  if(w.__BASAIR_P376_PRINT__?.scope(r,s))return false;
  return !!(owner(r,s)&&s?.running&&s.mode==='audio'&&!s.surfaceBusy&&!s.paused&&
   !s.userScrolling&&(s.manualHoldPage!==s.page||now()>=s.manualHoldUntil)&&now()>=manualUntil&&!d.hidden);
 }
 function reader(s){
  return s?.scaleMode==='zoom'&&d.body.classList.contains('stableDigital')?el('b274LargeTextHost'):el('mushafReader');
 }
 function committedCard(r,s,p){
  const kind=owner(r,s),host=s.scaleMode==='zoom'?r:el('b345NormalStack');
  if(!kind||!host)return null;
  const card=kind.startsWith('digital:')?host.querySelector('.b345ExactPage[data-b345-page="'+p+'"][data-b345-ready="1"],.b345ZoomPage[data-b345-page="'+p+'"]'):
   host.querySelector('.r33PrintShell[data-print-edition="'+(kind==='print:new-original'?'original':kind.slice(6))+'"][data-r33-print-page="'+p+'"][data-b345-ready="1"]');
  if(!card||!r.contains(card))return null;
  if(kind.startsWith('digital:'))return card.querySelector('.quranWord[data-selectayah],.v160Ayah[data-selectayah]')?card:null;
  const image=card.querySelector(kind==='print:new-original'?':scope > .p228V4NativeSurface':':scope > .r33PrintImage');
  return image?.complete&&image.naturalWidth?card:null;
 }
 function valid(r,s,a){return route(r,s)&&!s.audioEnding&&a&&!a.paused&&!a.ended&&!a.seeking}
 // The native event sequence briefly reports no duration between two exact
 // verse files. Keep just the same-page viewport steady, never pause or
 // retime audio. A real seek/gesture/page change is always native.
 function terminal(a){return a&&Number.isFinite(a.duration)&&a.duration>0&&a.currentTime>=a.duration-.16}
 function observeExactEnd(q,s,a){
  if(exactHold||!q?.ayah||!route(q.r,s)||!same(q,q.r,s,a)||!terminal(a)||a.seeking)return;
  exactHold={q,until:now()+620,advances:Number(s.exactAyahAdvances)||0};
 }
 function exactBridge(r,s,a){
  const h=exactHold,q=h?.q;
  if(!q)return '';
  if(!route(r,s)||!shadeFlags()||q.r!==r||q.audio!==a||q.s!==s||a.seeking||
     q.generation!==s.generation||q.page!==s.page||q.owner!==owner(r,s)||q.retarget!==(Number(s.printRetargets)||0)||!q.card.isConnected||now()>h.until){
   exactHold=null;return ''
  }
  const target=stamp(s),count=Number(s.exactAyahAdvances)||0;
  if(target===q.ayah&&count===h.advances&&q.source===(a.currentSrc||a.src))return 'terminal';
  if(target&&target!==q.ayah&&count===h.advances+1)return 'incoming';
  exactHold=null;return '';

 }
 function stamp(s){return s.exactAyahAudio&&s.exactAyahPage===s.page?s.exactAyahSurah+':'+s.exactAyah:''}
 function shadeFlags(){
  return !d.body.classList.contains('bq942-guide-off')&&d.documentElement.getAttribute('data-bq916-shade')!=='off'&&
   d.documentElement.getAttribute('data-bq945-shade')!=='off';
 }
 function shadeOn(){return shadeFlags()&&w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled!==false}
 function rect(node){
  if(!node?.isConnected||node.hidden)return null;
  const css=w.getComputedStyle(node);
  if(css.display==='none'||css.visibility!=='visible'||Number(css.opacity)===0)return null;
  const b=node.getBoundingClientRect();
  return b.width>0&&b.height>0&&Number.isFinite(b.top)&&Number.isFinite(b.bottom)?b:null;
 }
 function paintedHit(card,selector,exact){
  const matches=Array.from(card.querySelectorAll(selector));
  const id=n=>{
   const surah=Number(n.getAttribute('data-s')),ayah=Number(n.getAttribute('data-selectayah'));
   return Number.isInteger(surah)&&surah>=1&&surah<=114&&Number.isInteger(ayah)&&ayah>=1&&ayah<=286?surah+':'+ayah:''
  };
  const group=matches.map(n=>({key:id(n),node:n,box:rect(n)})).filter(m=>m.key&&m.box&&(!exact||m.key===exact));
  // R95 paints one ayah group. An ambiguous set is not a safe anchor.
  if(!group.length||group.some(m=>m.key!==group[0].key))return null;
  const heights=group.map(x=>x.box.height).sort((a,b)=>a-b);
  return {top:Math.min(...group.map(x=>x.box.top)),bottom:Math.max(...group.map(x=>x.box.bottom)),
   line:heights[heights.length>>1],kind:exact?'exact':'approximate',node:group[0].node,label:group[0].key};
 }
 function readingRect(card,s,r,opening=false){
  const exact=stamp(s);
  if(r.hasAttribute('data-p362-print-shade')){
   const node=card.querySelector(':scope > .p360AyahPaint[data-ayah]');
   const label=node?.dataset.ayah;
   if(!label?.startsWith(s.page+':')||exact&&label!==s.page+':'+exact||!rect(node))return null;
   const rows=Array.from(node.children).map(rect).filter(Boolean);
   if(!rows.length)return null;
   const heights=rows.map(x=>x.height).sort((a,b)=>a-b);
   return {top:Math.min(...rows.map(x=>x.top)),bottom:Math.max(...rows.map(x=>x.bottom)),line:heights[heights.length>>1],kind:'exact',marker:'p360',node,label};
  }
  const clock=w.__BASAIR_P259_CLOCK__?.target(s,el('tilawaAudio'));
  const ayah=exact||(!clock?.gap&&+clock?.page===s.page&&clock?.s&&clock?.a?clock.s+':'+clock.a:'');
  const marked=card.querySelector(':scope > svg.p316Shade[data-recitation-verse]');
  if(ayah&&marked?.dataset.recitationVerse===ayah&&rect(marked)){
   const rows=[...marked.querySelectorAll(':scope>rect:not([data-word])')].map(rect).filter(Boolean);
   const heights=rows.map(x=>x.height).sort((a,b)=>a-b);
   if(rows.length)return {top:Math.min(...rows.map(x=>x.top)),bottom:Math.max(...rows.map(x=>x.bottom)),line:heights[heights.length>>1],kind:'exact',marker:'p316',node:marked,label:ayah};
  }
  if(ayah&&owner(r,s)==='print:original'&&!exact&&s.lastReason!=='manual-page-index'&&(opening||(originalSeen?.generation===s.generation&&originalSeen.page===s.page-1))){
   const [su,ay]=ayah.split(':');
   const global=Number(w.globalFor?.(+su,+ay));
   const nodes=global>0?[...card.querySelectorAll(':scope > .ayahHitLayer > .ayahHit[data-s="'+su+'"][data-selectayah="'+ay+'"][data-g="'+global+'"]')]:[];
   const boxes=nodes.map(rect).filter(Boolean),hs=boxes.map(b=>b.height).sort((a,b)=>a-b);
   if(boxes.length)return {top:Math.min(...boxes.map(b=>b.top)),bottom:Math.max(...boxes.map(b=>b.bottom)),line:hs[hs.length>>1],kind:'exact',marker:'p374-incoming',node:nodes[0],label:ayah};
  }
  const native=paintedHit(card,'.ayahHit.b441FollowHit[data-s][data-selectayah]',exact);
  if(native)return {...native,marker:'native-hit'};
  const held=paintedHit(card,'.ayahHit.bq972-shade-hold[data-s][data-selectayah]',exact);
  if(held)return {...held,marker:'retained-hit'};
  // QA050 hides the legacy P942 band where the modern shade is active.
  // Use only actually painted guides, and never read an audio position as
  // ayah timing. A regular R95 rendered hit is still only approximate.
  for(const [sel,marker] of [
   [':scope > .bq916-reading-line.bq963-fallback[data-bq963-accuracy="approximate"]','modern-guide'],
   [':scope > .bq942-guide','legacy-guide']
  ]){
   const node=card.querySelector(sel),q=rect(node);
   if(q)return {top:q.top,bottom:q.bottom,kind:'approximate',marker,node};
  }
  return null;
 }
 function clear(n){
  const rec=own.get(n);if(!rec)return;
  const dsc=Object.getOwnPropertyDescriptor(n,'scrollTop');
  if(dsc?.get===rec.get&&dsc.set===rec.set)delete n.scrollTop;
 }
 function disarm(){
  exactHold=null;stale=null;if(!lease)return;
  const r=lease.r;lease=null;resetGlide();stats.released++;clear(r);
  // If a legacy pulse currently wraps ours, its saved descriptor can
  // be restored after this stop. Clean up only ours after the pulse,
  // never while a new active lease uses the same reader.
  if(own.has(r)&&Object.hasOwn(r,'scrollTop')&&!cleanup.has(r)){
   cleanup.set(r,w.setTimeout(()=>{
    cleanup.delete(r);if(lease?.r!==r)clear(r);
   },95));
  }
 }
 function same(q,r,s,a){
  return q?.r===r&&q.owner===owner(r,s)&&q.s===s&&q.audio===a&&s.generation===q.generation&&s.page===q.page&&
    stamp(s)===q.ayah&&q.card.isConnected&&q.source===(a.currentSrc||a.src)&&q.retarget===(Number(s.printRetargets)||0);
 }
 function painting(q){
  if(q.missingAt==null){q.missingAt=now();stats.paintGaps++}
  return now()-q.missingAt<=paintGapMs;
 }
 function accessor(r){
  for(let p=Object.getPrototypeOf(r);p;p=Object.getPrototypeOf(p)){
   const t=Object.getOwnPropertyDescriptor(p,'scrollTop');
   if(typeof t?.get==='function'&&typeof t.set==='function')return t;
  }
  return null;
 }
 // Cooperate with the bundled P316 recovery writer even during the
 // transient marker replacement at first audible play. Check geometry
 // only for a reversing request, never on the forward animation path.
 function openingVisible(r,s,a){
  const h=originalBoundary;
  if(!h||h.page!==s?.page||h.generation!==s.generation||s.exactAyahAudio||
     h.source!==(a?.currentSrc||a?.src)||!valid(r,s,a)||!shadeFlags()||
     owner(r,s)!=='print:original'||(!h.key&&(now()-h.at>1600||a.currentTime<0||a.currentTime>1.3)))return false;
  const card=committedCard(r,s,h.page), view=r.getBoundingClientRect();
  const b=card&&readingRect(card,s,r,true);
  if(!b||!['p316','p374-incoming'].includes(b.marker))return false;
  if(h.key&&h.key!==b.label){originalBoundary=null;return false;}
  // A wall timeout only bounds acquiring the first timed verse. Once
  // verified, allow it to finish, not a later verse, without an upward snap.
  h.key=b.label;
  return b.top>=view.top+(r.clientTop||0)+1&&b.bottom<=view.bottom-1;
 }
 function arm(r,retain){
  const previous=Object.getOwnPropertyDescriptor(r,'scrollTop');
  let rec=own.get(r);
  if(previous){
   // Never stack over another module's temporary or native write owner.
   if(rec&&previous.get===rec.get&&previous.set===rec.set)return true;
   stats.foreign++;
   // P970 snapshots the older getter/setter, wraps it for a short pulse,
   // then restores it. Keep the valid active lease underneath rather
   // than dropping its cap for the duration of each audio pulse.
   if(rec&&retain){stats.sharedPulses++;return true}
   return false;
  }
  const base=accessor(r);if(!base)return false;
  if(!rec){
   rec={
    get(){return base.get.call(this)},
    set(request){
     let q=lease;const s=state();
     if(originalBoundary&&Number(request)<Number(base.get.call(this))-.5&&openingVisible(this,s,el('tilawaAudio'))){stats.openingReverseSuppressed++;return;}

     if(q?.r!==this)return base.set.call(this,request);
     observeExactEnd(q,s,q.audio);
     const bridge=exactBridge(this,s,q.audio);
     if(bridge){
      if(bridge==='incoming'&&valid(this,s,q.audio))sample(false,true);
      q=lease;
      if(exactHold){stats.exactHeldWrites++;return}
      if(q?.r!==this)return base.set.call(this,request);
     }
     // Every hold is tied to the exact old page/card and audio session.
     if(!valid(this,s,q.audio)||!shadeFlags()||!same(q,this,s,q.audio)){
      disarm();return base.set.call(this,request);
     }
     if(q.node&&(!q.node.isConnected||q.node.hidden||(q.marker==='p360'?q.node.dataset.ayah!==q.label:q.marker==='p316'?q.node.dataset.recitationVerse!==q.label:q.marker==='p374-incoming'?q.node.dataset.s+':'+q.node.dataset.selectayah!==q.label:!q.node.classList.contains(liveMark[q.marker])))){
      // Native R95 removes the old mark before acknowledging the next one.
      // Keep the known ceiling across a short same-page paint gap rather
      // than accepting an unbounded full-page clock write mid-handoff.
      if(!painting(q)){if(q.ayah){disarm();return base.set.call(this,request)}q.ceiling=Infinity;}
      queue();
     }
     const wanted=Number(request),current=Number(base.get.call(this));
     if(Number.isFinite(wanted)&&Number.isFinite(current)&&current-q.ceiling<=(q.marker==='p316'||q.marker==='p360'?Math.max(recoverWindow,this.clientHeight*.45):recoverWindow)){
      const timedMark=q.marker==='p316'||q.marker==='p360';
      const incoming=originalBoundary;
      if(q.owner==='print:original'&&['p316','p374-incoming'].includes(q.marker)&&incoming?.label===q.label&&
         incoming.page===q.page&&incoming.generation===s.generation&&incoming.source===(q.audio.currentSrc||q.audio.src)&&
         (q.marker==='p374-incoming'||q.node?.dataset.recitationVerse===q.label)&&current<=q.visibleThrough){
       // The opening audible lines are already readable. Do not reverse
       // a genuine page advance just to recover the preferred reserve.
       if(wanted<=current||q.ceiling<current)return;
      }
      const above=current>q.ceiling+.2;
      let step=recoverStep;
      if(timedMark&&above){
       const at=now();
       step=at-(rec.lastVerifiedMove||0)>=15?4:0;
       if(step)rec.lastVerifiedMove=at;
      }
      const ceiling=Math.max(q.ceiling,current-step);
      if(wanted>ceiling+.2){if(ceiling<current)stats.recovered++;stats.capped++;}
      const target=Math.min(wanted,ceiling);
      const verseMark=timedMark||['native-hit','retained-hit'].includes(q.marker);
      // If the line is already readable, a preferred reserve is a forward
      // ceiling, not permission to reverse. Reserve recovery is only for a
      // genuinely clipped line and explicit taps/gestures remain native.
      if(verseMark&&target<current-.5&&Number.isFinite(q.visibleThrough)&&current<=q.visibleThrough+.5)return;
      const candidate=w.__BASAIR_P316_SHADE__?.cap(this,target)??target;
      // The legacy shade guard may also request recovery in this frame.
      // Share the same paced lower bound rather than adding two steps.
      const dest=timedMark&&above?Math.max(current-step,candidate):candidate;
      if(dest<current-.5&&openingVisible(this,s,q.audio)){stats.openingReverseSuppressed++;return;}
      // A guessed band may hold forward motion briefly, but must not send
      // a reader backwards when the target itself is not reversing.
      if(!q.ayah&&q.kind==='approximate'&&dest<current-.5&&wanted>=current)return;
      if(ceiling<current-.5){resetGlide();return base.set.call(this,dest)}
      if(glide.active&&dest<current-12)resetGlide();
      if(!glide.active&&dest-current>14&&!q.ayah){
       glide.active=true;glide.r=this;glide.pos=current;glide.at=now()-16;
      }
      if(glide.active){
       const next=paced(this,current,dest);
       if(Math.abs(next-current)>.2)base.set.call(this,next);
       return;
      }
      return base.set.call(this,dest);
     }
     return base.set.call(this,request);
    }
   };
   own.set(r,rec);
  }
  try{Object.defineProperty(r,'scrollTop',{...rec,configurable:true});stats.leases++;return true}catch(_){return false}
 }
 function sample(fromRetry=false,fromBridge=false){
  if(!fromBridge)raf=0;if(!installed)return;
  lastSampleAt=now();
  const s=state(),r=reader(s),a=el('tilawaAudio'),old=lease;
  const bridge=exactBridge(r,s,a);
  if(bridge==='terminal'||(bridge==='incoming'&&!valid(r,s,a)))return;
  if(!valid(r,s,a)||!shadeOn()){disarm();if(r)clear(r);return}
  const p=Number(s.page);
  if(!Number.isInteger(p)||p<1||p>604){disarm();return}
  const card=committedCard(r,s,p);
  if(!card){disarm();return}
  const band=readingRect(card,s,r),view=r.getBoundingClientRect();
  if(owner(r,s)==='print:original'){
   const source=a.currentSrc||a.src;
   if(originalBoundary&&(originalBoundary.page!==p||originalBoundary.source!==source||originalBoundary.generation!==s.generation))
    originalBoundary=null;
   if(originalSeen?.generation===s.generation&&originalSeen.page===p-1&&!s.exactAyahAudio&&s.lastReason!=='manual-page-index'&&a.currentTime<=1.3)
    originalBoundary={page:p,generation:s.generation,source,label:band?.label,at:now()};
   originalSeen={generation:s.generation,page:p};
  }
  if(bridge==='incoming'&&band?.kind!=='exact')return;
  if(!band){
   if(same(old,r,s,a)&&old.card===card&&old.node&&painting(old))return;
   if(stamp(s)){disarm();return}
  }
  if(!Number.isFinite(view.top)||view.height<80){disarm();return}
  const pad=band?.line?Math.min(view.height*.27,Math.max(inset,band.line*2)):inset;
  const padTop=view.top+(r.clientTop||0)+pad;
  const gap=band?band.top-padTop:Infinity;
  const fit=!!(band&&band.bottom-band.top<=view.height-pad-inset&&
    gap<=((old?.card===card)?release:engage)&&gap>=-(band.line?Math.max(recoverWindow,view.height*.45):recoverWindow)&&band.top<=view.bottom);
  stats.samples++;
  if(old&&old.r!==r)disarm();
  if(!arm(r,(bridge==='incoming'||same(old,r,s,a))&&old?.card===card)){
   disarm();
   // A pre-existing P970 pulse lasts 64 ms. Try once after that pulse
   // without stacking on top of or disabling its own native guard.
   if(!retry&&!fromRetry)retry=w.setTimeout(()=>{retry=0;sample(true)},80);
   return
  }
  let ceiling=fit?Math.max(0,Math.floor(Number(r.scrollTop)+gap)):Infinity;
  // Do not diagnose a stale guide using an outgoing card's state.
  const sameCard=old?.card===card&&same(old,r,s,a);
  if(assessFallback(sameCard?old:null,s,ceiling,band?.node,band?.marker,band?.kind==='approximate'))ceiling=Infinity;
  // A genuine painted band moved down and removed a ceiling that held
  // the reader. Pace only that release, leaving P250's other writes alone.
  if(same(old,r,s,a)&&old.card===card&&ceiling-old.ceiling>catchUp&&Number.isFinite(old.ceiling)&&Number(r.scrollTop)<=old.ceiling+2&&
     Number(s.lastFollowScrollTop)>Number(r.scrollTop)+catchUp){
   glide.active=true;
   if(glide.r!==r){glide.r=r;glide.pos=Number(r.scrollTop);glide.at=now()-16;}
  }
  if(bridge==='incoming'){
   exactHold=null;resetGlide();glide.active=true;
   glide.r=r;glide.pos=Number(r.scrollTop);glide.at=now()-16;stats.exactHandoffs++;
  }
  lease={r,s,audio:a,card,owner:owner(r,s),page:s.page,ayah:stamp(s),generation:s.generation,source:a.currentSrc||a.src,ceiling,kind:band?.kind||'unmarked',node:band?.node,marker:band?.marker,label:band?.label,visibleThrough:['p316','p360','p374-incoming','native-hit','retained-hit'].includes(band?.marker)?Number(r.scrollTop)+band.top-view.top-(r.clientTop||0)+1:NaN,retarget:Number(s.printRetargets)||0};
  if(band)stats[band.kind]++;
 }
 function queue(){
  if(installed&&!raf)raf=w.requestAnimationFrame(()=>sample());
 }
 function media(e){
  if(e.target?.id!=='tilawaAudio')return;
  if(e.type==='seeking')originalBoundary=null;
  if(['timeupdate','pause','ended'].includes(e.type))observeExactEnd(lease,state(),e.target);
  if(!['timeupdate','loadedmetadata','playing','seeked'].includes(e.type)&&
     (e.type==='seeking'||!exactBridge(reader(state()),state(),e.target)))disarm();
  // Queue ordinary sampling, but establish the incoming Original guard
  // synchronously at first playing, before the shade recovery microtask.
  if(e.type==='playing'&&originalSeen?.generation===state()?.generation&&originalSeen?.page===state()?.page-1&&owner(reader(state()),state())==='print:original'){if(raf)w.cancelAnimationFrame(raf);sample();}
  if(['timeupdate','loadedmetadata','playing','seeked'].includes(e.type))queue();
 }
 function scroll(e){
  // Absolute ceiling is invariant under scroll; timeupdate refreshes the
  // moving guide. Between audio events only probe approach to the edge,
  // at no more than 10 Hz (avoid undoing P249's low-latency scan work).
  if(e.target===reader(state())&&!lease&&now()-lastSampleAt>=100)queue()
 }
 function gesture(e){
  if(!e.target?.closest?.('#mushafReader'))return;
  if(e.type==='keydown'&&!keys.has(e.key))return;
  if(e.type==='pointerdown'&&e.target?.closest?.('button,input,select,a'))return;
  originalBoundary=null;
  manualUntil=now()+(e.type==='pointerdown'?500:1300);
  disarm();
 }
 function visibility(){if(d.hidden)disarm();else queue()}
 const gestures=['pointerdown','touchmove','wheel','keydown'];
 for(const k of events)d.addEventListener(k,media,true);
 for(const k of gestures)d.addEventListener(k,gesture,{capture:true,passive:true});
 d.addEventListener('scroll',scroll,{capture:true,passive:true});
 d.addEventListener('visibilitychange',visibility);
 w.addEventListener('resize',queue,{passive:true});
 w.addEventListener('pagehide',disarm);
 function stop(){
  installed=false;
  if(raf)w.cancelAnimationFrame(raf);if(retry)w.clearTimeout(retry);raf=retry=0;
  for(const k of events)d.removeEventListener(k,media,true);
  for(const k of gestures)d.removeEventListener(k,gesture,true);
  d.removeEventListener('scroll',scroll,true);
  d.removeEventListener('visibilitychange',visibility);
  w.removeEventListener('resize',queue);
  w.removeEventListener('pagehide',disarm);
  disarm();for(const id of ['mushafReader','b274LargeTextHost']){const r=el(id);if(r)clear(r);}
 }
 w[API]=Object.freeze({status:()=>({...stats,active:!!lease,page:lease?.page??null,kind:lease?.kind??null,marker:lease?.marker??null,inset}),stop});
})(window,document);

/* One verified upcoming ayah, and one audio retarget per physical tap.
   B345 owns source selection, playback, verse order and scrolling. */
(function(w,d){
 'use strict';
 const key='__BASAIR_P253_TRANSITION__';
 if(w[key])return;
 const counts={warmed:0,used:0,duplicateTap:0,misses:0,wellFormed:0,candidateNext:0,zoomRetargets:0,terminal:0,digitalTouches:0,maherWarm:0,maherUsed:0,maherTimeout:0,manualPacedFrames:0};
 const node=()=>d.getElementById('tilawaAudio');
 const engine=()=>w.__BASAIR_B345_SEQUENCE__;
 const time=()=>w.performance.now();
 let binding=null,prepared=null,activeURL='',tap=null,attempted=null;
 const ahead=new Map();
 function eligible(s){
  const b=d.body,cl=b?.classList;
  return !!(s?.running&&s.mode==='audio'&&cl?.contains('reader-active')&&
    !cl.contains('h25-hifz')&&!cl.contains('h90-review')&&!cl.contains('h100-teacher')&&!d.hidden);
 }
 function same(a,s){return a&&a.state===s&&a.page===s.page&&a.gen===s.generation;}
 function forget(){
  if(!prepared)return;
  const p=prepared;prepared=null;
  p.abort.abort(); if(p.blob)w.URL.revokeObjectURL(p.blob);
 }
 function revokePrevious(){
  if(activeURL){w.URL.revokeObjectURL(activeURL);activeURL=''}
 }
 function srcSafe(value){
  try{
   const u=new w.URL(value);
   return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&
    ['everyayah.com','www.everyayah.com'].includes(u.hostname)&&
    /^\/data\/[^/]+\/\d{6}\.mp3$/.test(u.pathname)&&!u.search&&!u.hash?u.href:'';
  }catch(_){return ''}
 }
 function positionAfter(s,from=null){
  let su=Number(from?.su??s.exactAyahSurah),a=Number(from?.a??s.exactAyah),g;
  if(!Number.isInteger(su)||!Number.isInteger(a)||!(su>0&&su<=114&&a>0))return null;
  const cat=w.LOCAL_QURAN||w.Q;
  let length=Number(cat?.[su-1]?.count||cat?.[su-1]?.ayahs?.length);
  if(!length)return null;
  if(a<length)a++;else if(su<114){su++;a=1}else return null;
  try{
   g=Number(w.globalFor?.(su,a)||cat?.[su-1]?.ayahs?.[a-1]?.g);
   const host=d.getElementById(s.scaleMode==='zoom'&&d.body.classList.contains('stableDigital')?'b274LargeTextHost':'b345NormalStack');
   const key='[data-s="'+su+'"][data-selectayah="'+a+'"]';
   const sameCard=host?.querySelector('[data-b345-page="'+s.page+'"] '+key+', [data-r33-print-page="'+s.page+'"] '+key);
   const printed=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__;
   if(!sameCard&&!(s.scaleMode==='zoom'&&printed?.active?.()&&printed.visualRange(s.page,su,a))){
    if(!g||Number(w.pageForGlobal?.(g))!==Number(s.page))return null;
   }
  }catch(_){return null}
  return {su,a};
 }
 function newMaher(s){
  if(!eligible(s)||s.specialReciter||d.body.classList.contains('stableDigital'))return false;
  const r=d.getElementById('mushafReader');
  if(!r?.hasAttribute('data-p228-skin')||!r.hasAttribute('data-p233-edition'))return false;
  try{return (d.getElementById('sequenceReciterV17')?.value||w.localStorage?.getItem('v170Reciter'))==='maher'}catch(_){return false}
 }
 function disposeAhead(p){
  if(!p)return;
  if(ahead.get(p.url)===p)ahead.delete(p.url);
  p.abort.abort();if(p.blob)w.URL.revokeObjectURL(p.blob);
 }
 function clearAhead(){for(const p of ahead.values())disposeAhead(p)}
 async function loadBlob(p,ttl,valid){
  const limit=p.limit||2*1024*1024;
  const timer=w.setTimeout(()=>p.abort.abort(),ttl);
  try{
   const result=await w.fetch(p.url,{mode:'cors',credentials:'omit',cache:'force-cache',signal:p.abort.signal,redirect:'error'});
   const type=(result.headers.get('content-type')||'').split(';')[0].toLowerCase().trim();
   const length=Number(result.headers.get('content-length'));
   if(result.status!==200||!['audio/mpeg','audio/mp3','application/octet-stream'].includes(type)||length>limit||!result.body)throw Error();
   const reader=result.body.getReader();let size=0;const data=[];
   for(;;){
    const {value,done}=await reader.read();if(done)break;
    size+=value.byteLength;if(size>limit){await reader.cancel();throw Error()}data.push(value);
   }
   if(!valid()||!size||p.abort.signal.aborted)return '';
   p.payloadSize=size;const blob=new w.Blob(data,{type:'audio/mpeg'});
   const first=new Uint8Array(await blob.slice(0,3).arrayBuffer());
   if(!((first[0]===73&&first[1]===68&&first[2]===51)||(first[0]===255&&(first[1]&224)===224)))throw Error();
   return valid()&&!p.abort.signal.aborted?w.URL.createObjectURL(blob):'';
  } finally {w.clearTimeout(timer)}
 }
 function warmAhead(c,s,n){
  const urls=new Map();
  for(let k=0;k<2&&n;k++,n=positionAfter(s,n)){
   const url=srcSafe(c._test?.exactAyahUrls?.(n.su,n.a)?.[0]);
   if(url&&/\/data\/(?:MaherAlMuaiqly128kbps|Maher_AlMuaiqly_64kbps)\//.test(url))urls.set(url,n);
  }
  for(const item of ahead.values())if(!same(item,s)||!urls.has(item.url))disposeAhead(item);
  for(const [url,ref] of urls){
   if(ahead.has(url))continue;
   const p={state:s,page:s.page,gen:s.generation,su:ref.su,a:ref.a,url,abort:new w.AbortController(),blob:''};
   const valid=()=>ahead.get(url)===p&&same(p,s)&&newMaher(s)&&s.exactAyahAudio;
   ahead.set(url,p);
   // Slow delivery can exceed the existing six-second deadline; use a
   // measured bounded window and only one extra verified upcoming ayah.
   void loadBlob(p,13000,valid).then(blob=>{
    if(!blob)return;
    if(!valid()){w.URL.revokeObjectURL(blob);return}
    p.blob=blob;counts.maherWarm++;
   }).catch(()=>{if(ahead.get(url)===p)counts.maherTimeout++});
  }
 }
 let nextPageClip=null;
 function discardPageClip(){
  const q=nextPageClip;if(!q)return;nextPageClip=null;
  q.abort.abort();if(q.blob)w.URL.revokeObjectURL(q.blob);
 }
 function warmPageClip(s,a){
  if(!newMaher(s)||s.scaleMode!=='normal'||s.paused||s.userScrolling||!a||a.readyState<2||s.page>=604)return;
  const current=s.page,next=current+1;
  if(nextPageClip&&!((s.page===nextPageClip.from||s.page===nextPageClip.to)&&s.generation===nextPageClip.gen))discardPageClip();
  if(nextPageClip)return;
  const r=d.getElementById('mushafReader');
  const ready=r?.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+next+'"][data-b345-ready="1"]');
  if(!ready)return;
  // Do not compete with short intra-page verse lookahead. For exact audio
  // start only once the actual last verse begins; for ordinary page audio
  // use a bounded near-end window. B345 chooses the actual incoming source.
  if(s.exactAyahAudio){
   const layer=r.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+current+'"] .ayahHitLayer');
   const hits=layer?.querySelectorAll('.ayahHit[data-s][data-selectayah]');
   const tail=hits?.[hits.length-1];
   if(tail?.dataset.s!==String(s.exactAyahSurah)||tail?.dataset.selectayah!==String(s.exactAyah))return;
  } else if(!Number.isFinite(a.duration)||a.duration-a.currentTime>10||a.currentTime<1)return;
  let url='';
  try{
   const raw=w.__BASAIR_V180_TEST__?.packUrl?.('maher',next),u=new w.URL(raw);
   if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&
     ['everyayah.com','www.everyayah.com'].includes(u.hostname)&&
     u.pathname==='/data/Maher_AlMuaiqly_64kbps/PageMp3s/Page'+String(next).padStart(3,'0')+'.mp3')url=u.href;
  }catch(_){}
  if(!url)return;
  const q=nextPageClip={from:current,to:next,gen:s.generation,url,blob:'',limit:4*1024*1024,abort:new w.AbortController()};
  const valid=()=>nextPageClip===q&&newMaher(s)&&s.scaleMode==='normal'&&s.generation===q.gen&&(s.page===q.from||s.page===q.to);
  void loadBlob(q,15000,valid).then(b=>{
   if(!b)return;
   if(valid())q.blob=b;else w.URL.revokeObjectURL(b);
  }).catch(()=>{});
 }
 async function prewarm(){
  const c=engine(),s=c?.state;
  if(!eligible(s)||!newMaher(s)||s.scaleMode!=='normal'||nextPageClip&&(nextPageClip.gen!==s.generation||![nextPageClip.from,nextPageClip.to].includes(s.page)))discardPageClip();
  const repeat=c?._test?.b107RepeatState?.();
  if(s?.exactAyahAudio&&repeat?.generation===s.generation&&repeat?.mode==='ayah'){
   discardPageClip();forget();clearAhead();return;
  }
  warmPageClip(s,node());
  if(!eligible(s)||s.paused||!s.exactAyahAudio||s.exactAyahPage!==s.page||!w.fetch||!w.AbortController){forget();clearAhead();return}
  const n=positionAfter(s);
  if(newMaher(s)){forget();warmAhead(c,s,n);return}
  clearAhead();
  const url=n&&srcSafe(c._test?.exactAyahUrls?.(n.su,n.a)?.[0]);
  if(n)counts.candidateNext++;if(!url){forget();return}counts.wellFormed++;
  if(same(prepared,s)&&prepared.url===url||same(attempted,s)&&attempted.url===url&&attempted.token===s.exactPlaybackToken)return;
  forget();
  const p={state:s,page:s.page,gen:s.generation,su:n.su,a:n.a,url,abort:new w.AbortController(),blob:''};
  prepared=p;attempted={...p,token:s.exactPlaybackToken};
  const valid=()=>prepared===p&&eligible(s)&&same(p,s);
  try{
   const blob=await loadBlob(p,6500,valid);
   if(!blob)return;
   if(!valid()){w.URL.revokeObjectURL(blob);return}
   p.blob=blob;counts.warmed++;
  }catch(_){if(prepared===p){forget();counts.misses++}}
 }
 function hookSource(a,c){
  if(Object.getOwnPropertyDescriptor(a,'src'))return null;
  let p=Object.getPrototypeOf(a),src=null;
  for(;p&&!src;p=Object.getPrototypeOf(p))src=Object.getOwnPropertyDescriptor(p,'src');
  if(!src?.get||!src.set)return null;
  const set=function(value){
   if(w.__BASAIR_P319_AYAH_REPLAY__?.reuse(this,c,value))return;
   const s=c.state,enhanced=newMaher(s),q=enhanced?ahead.get(value):prepared;
   const n=nextPageClip;
   if(n&&s.page===n.to&&s.audioPage===n.to){
    if(n.blob&&enhanced&&!s.exactAyahAudio&&s.scaleMode==='normal'&&s.generation===n.gen&&value===n.url){
     const old=activeURL,b=n.blob;
     try{src.set.call(this,b)}catch(_){discardPageClip();return src.set.call(this,value)}
     n.blob='';discardPageClip();activeURL=b;if(old)w.URL.revokeObjectURL(old);
     w.__BASAIR_P259_CLOCK__?.bind(b,n.to,n.payloadSize);
     counts.pageAudioUsed=(counts.pageAudioUsed||0)+1;return;
    }
    // On an already local blob, a still-pending fetch, or any other source
    // allow native playback immediately; no waiting or alternate listener.
    discardPageClip();
   }
   if(q?.blob&&eligible(s)&&s.exactAyahAudio&&s.exactAyahSurah===q.su&&s.exactAyah===q.a&&same(q,s)&&value===q.url){
    const old=activeURL,b=q.blob;
    try{src.set.call(this,b)}catch(_){if(enhanced)disposeAhead(q);else forget();return src.set.call(this,value)}
    q.blob='';if(enhanced){disposeAhead(q);counts.maherUsed++;}else forget();activeURL=b;if(old)w.URL.revokeObjectURL(old);counts.used++;return;
   }
   const result=src.set.call(this,value);revokePrevious();
   // An in-flight prefetch may describe this destination or a previous
   // generation. Do not substitute it belatedly after native play started.
   if(enhanced){disposeAhead(q);}else clearAhead();forget();return result;
  };
  Object.defineProperty(a,'src',{configurable:true,enumerable:src.enumerable,get:src.get,set});
  return set;
 }
 let manualLease=null;
 const motion={sessions:0,frames:0,changes:0,holds:0,unknown:0};
 w.__BASAIR_P256_FOLLOW__=Object.freeze({status:()=>({...motion,active:!!manualLease?.visual})});
 const bounded=(n,min,max)=>Math.max(min,Math.min(max,n));
 function armVisual(q,s,a,native){
  if(manualLease!==q||q.visual||!q.readyAt||time()-q.readyAt<230||!s.exactAyahAudio||s.exactAyahPage!==q.page)return false;
  if(q.timer)w.clearTimeout(q.timer);q.timer=0;
  q.visual=true;motion.sessions++;
  q.raf=w.requestAnimationFrame(t=>visualFrame(q,s,a,native,t));return true;
 }
 function followGeometry(q,s,here){
  const r=q.r,card=q.card,view=r.getBoundingClientRect(),cr=card.getBoundingClientRect();
  const su=s.exactAyahSurah,ay=s.exactAyah;
  const layer=card.querySelector('.ayahHitLayer');
  if(!layer||!(cr.height>0)||view.height<85)return null;
  const key=su+':'+ay,width=cr.width,height=cr.height;
  let cache=q.geometry;
  if(!cache||cache.layer!==layer||cache.key!==key||cache.width!==width||cache.height!==height){
   const selector='.ayahHit[data-s="'+su+'"][data-selectayah="'+ay+'"]';
   const boxes=[...layer.querySelectorAll(selector)].map(n=>n.getBoundingClientRect()).filter(b=>b.width>0&&b.height>0);
   if(!boxes.length)return null;
   cache=q.geometry={layer,key,width,height,top:Math.min(...boxes.map(b=>b.top))-cr.top,bottom:Math.max(...boxes.map(b=>b.bottom))-cr.top};
  }
  const dock=d.getElementById('mushafDock')?.getBoundingClientRect();
  const usable=Math.min(r.clientHeight,dock?.height>0&&dock.top>view.top+128?dock.top-view.top-12:r.clientHeight);
  const origin=cr.top-view.top+here-r.clientTop;
  const top=origin+cache.top,bottom=origin+cache.bottom;
  const lo=Math.max(0,bottom-usable+28),hi=Math.max(0,top-32),fits=lo<=hi;
  if(fits){
   // The tapped verse can be fully on screen even near the bottom.
   // Lock the actual reading position instead of moving it to an arbitrary
   // center line, then keep it until the current recording has finished.
   if(top>=here&&bottom<=here+usable&&here>hi)return {key,start:here,end:here,lo:here,hi:here};
   const start=bounded(here,lo,hi);
   return {key,start,end:start,lo,hi};
  }
  // A long verse can span more than one viewport. Move through its
  // verified hit bounds at the fraction of its actual recording.
  return {key,start:hi,end:Math.max(hi,lo),lo:hi,hi:Math.max(hi,lo)};
 }
 function reownExact(q,native){
  if(manualLease!==q||Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set===q.set)return;
  // The legacy short visibility pulse can restore a previous descriptor
  // after the tap. Recover this same scoped owner once the pulse is gone.
  if(w.__BASAIR_P970_NATURAL_FOLLOW__?.status?.().temporaryBridge)return;
  try{Object.defineProperty(q.r,'scrollTop',{configurable:true,enumerable:native.enumerable,get:native.get,set:q.set})}catch(_){}
 }
 function visualFrame(q,s,a,native,t){
  q.raf=0;
  if(manualLease!==q)return;
  if(!eligible(s)||s.surfaceBusy||s.scaleMode!=='normal'||s.page!==q.page||s.generation!==q.gen||
     !q.card.isConnected||!q.r.contains(q.card)||!q.r.hasAttribute('data-p228-skin')||!q.r.hasAttribute('data-p233-edition')||
     !s.exactAyahAudio||s.exactAyahPage!==s.page||s.userScrolling){
   restoreManual(q);return;
  }
  reownExact(q,native);
  q.raf=w.requestAnimationFrame(next=>visualFrame(q,s,a,native,next));
  const dt=q.tick?bounded(t-q.tick,4,22):16;q.tick=t;
  if(s.paused||s.audioEnding||a.seeking||a.paused||a.ended||a.readyState<2||!Number.isFinite(a.duration)||a.duration<=0){
   motion.holds++;q.velocity=0;return;
  }
  const here=Number(native.get.call(q.r)),g=followGeometry(q,s,here);
  if(!g){motion.unknown++;if(!q.missingSince)q.missingSince=t;if(t-q.missingSince>900)restoreManual(q);return}
  q.missingSince=0;
  if(q.verse!==g.key){
   if(q.verse){motion.changes++;q.forwardOnly=true;}
   q.verse=g.key;q.floor=here;q.fraction=0;
  }
  const f=bounded(a.currentTime/a.duration,0,1);
  q.fraction=Math.max(q.fraction,f);
  // Never chase a resetting page clock or an approximate guide. Only
  // exact media + exact cached verse geometry can move this viewport.
  const planned=g.start+(g.end-g.start)*q.fraction;
  const target=bounded(Math.max(q.floor,planned),g.lo,g.hi);
  const wanted=bounded(target,0,Math.max(0,q.r.scrollHeight-q.r.clientHeight));
  // Do not reverse to improve padding on a visible verse. A deliberately
  // selected earlier verse which is actually offscreen still moves upward.
  const delta=q.forwardOnly?Math.max(0,wanted-here):wanted-here;
  if(Math.abs(delta)<1){q.velocity=0;q.carry=0;return}
  const rate=Math.min(.25,Math.max(.055,Math.abs(delta)*.003));
  q.velocity=Math.min(rate,(q.velocity||0)+.002*dt);
  const pixels=q.velocity*dt+(q.carry||0),step=Math.min(Math.abs(delta),Math.floor(pixels));
  q.carry=pixels-Math.floor(pixels);
  if(step>=1){
   native.set.call(q.r,here+Math.sign(delta)*step);
   motion.frames++;
  }
 }

 function restoreManual(q=manualLease){
  if(!q)return;
  if(manualLease===q)manualLease=null;
  if(q.raf)w.cancelAnimationFrame(q.raf);q.raf=0;
  if(q.timer)w.clearTimeout(q.timer);q.timer=0;
  const name='scrollTop';
  function release(){if(!manualLease&&Object.getOwnPropertyDescriptor(q.r,name)?.set===q.set)delete q.r[name]}
  release();
  if(Object.hasOwn(q.r,name)&&!manualLease)w.setTimeout(release,95);
 }
 function scopedPrint(s,r){
  return eligible(s)&&s.scaleMode==='normal'&&!s.paused&&!s.surfaceBusy&&
   !d.body.classList.contains('stableDigital')&&r?.hasAttribute('data-p228-skin')&&
   r.hasAttribute('data-p233-edition')&&r.querySelector('#b345NormalStack .r33PrintShell[data-b345-ready="1"]');
 }
 function tappedGeometry(r,s,target,position){
  const card=r.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+s.page+'"]');
  // The verified skin can arrive a frame after B345's exact hit shell.
  // Keep the anchor tied to that shell, not to a replaceable bitmap node.
  if(!card?.isConnected||card.getAttribute('data-b345-ready')!=='1')return null;
  const su=Number(target.s),ay=Number(target.a);
  if(!Number.isInteger(su)||su<1||su>114||!Number.isInteger(ay)||ay<1||ay>286)return null;
  const selector='.ayahHit[data-s="'+su+'"][data-selectayah="'+ay+'"]';
  const boxes=[...card.querySelectorAll(selector)].map(n=>n.getBoundingClientRect()).filter(b=>b.width>0&&b.height>0);
  if(!boxes.length)return null;
  const view=r.getBoundingClientRect(),touchY=Number(w.event?.clientY),dock=d.getElementById('mushafDock')?.getBoundingClientRect();
  const picked=boxes.find(b=>b.top<=touchY&&touchY<=b.bottom)||
     boxes.find(b=>b.top>=view.top+26&&b.bottom<=view.bottom-26)||boxes[0];
  const top=view.top+34,bottom=Math.min(view.bottom-30,dock?.height>0&&dock.top>view.top+100?dock.top-10:view.bottom-30);
  if(bottom<=top)return null;
  const delta=picked.top<top?picked.top-top:picked.bottom>bottom?picked.bottom-bottom:0;
  return {su,ay,card,anchor:Math.max(0,Math.min(r.scrollHeight-r.clientHeight,position+delta))};
 }
 function wrapPrint(c){
  const original=c.retargetPrintAyah;if(typeof original!=='function')return;
  c.retargetPrintAyah=function(target){
   const s=c.state,r=d.getElementById('mushafReader'),a=node();
   if(w.__BASAIR_P376_PRINT__?.scope(r,s)){
    const before={src:a?.currentSrc,token:s?.exactPlaybackToken};
    const accepted=original.apply(this,arguments);
    if(accepted)w.__BASAIR_P376_PRINT__.target(target,before);
    if(accepted&&newMaher(s)&&s.exactAyahAudio&&s.exactAyahPage===s.page)warmAhead(c,s,positionAfter(s));
    return accepted;
   }
   w.__BASAIR_P258_FOLLOW__?.beforeRetarget();
   restoreManual();
   if(!target||Number(target.page||s.page)!==s.page||!scopedPrint(s,r)||!a||s.specialReciter||
    Object.getOwnPropertyDescriptor(r,'scrollTop')?.configurable===false||w.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    return original.apply(this,arguments);
   }
   let proto=Object.getPrototypeOf(r),native=null;
   for(;proto&&!native;proto=Object.getPrototypeOf(proto))native=Object.getOwnPropertyDescriptor(proto,'scrollTop');
   if(!native?.get||!native.set)return original.apply(this,arguments);
   const position=Number(native.get.call(r)), line=tappedGeometry(r,s,target,position);
   if(!line)return original.apply(this,arguments);
   const q={r,card:line.card,visual:false,raf:0,page:s.page,gen:s.generation,begin:time(),at:-Infinity,set:null,moves:0,readyAt:0,token:s.exactPlaybackToken,dir:0,againstSince:0};
   q.set=function(raw){
    const now=time(),current=Number(native.get.call(this)),nativeTarget=Number(raw);
    if(manualLease!==q||!eligible(s)||s.paused&&!q.visual||s.scaleMode!=='normal'||s.page!==q.page||
      s.generation!==q.gen||!r.contains(line.card)||!r.hasAttribute('data-p228-skin')){
     restoreManual(q);return native.set.call(this,raw);
    }
    if(q.visual){
     if(s.exactAyahAudio&&s.exactAyahPage===s.page&&r.hasAttribute('data-p233-edition')&&!a.seeking)return;
     restoreManual(q);return native.set.call(this,raw);
    }
    const exact=s.exactAyahSurah===line.su&&s.exactAyah===line.ay&&s.exactAyahPage===q.page;
    if(!q.readyAt&&exact&&s.exactPlaybackToken!==q.token&&!s.audioEnding&&!a.paused&&a.readyState>=2&&!a.seeking)q.readyAt=now;
    // Do not follow the old clip's page-wide clock while the selected
    // recording is loading. Keep a visibly tapped line where it was.
    const held=!q.readyAt||now-q.readyAt<230;
    if(!held&&armVisual(q,s,a,native))return;
    const dest=held?line.anchor:nativeTarget,delta=dest-current;
    if(!Number.isFinite(delta))return;
    if(Math.abs(delta)<=1){
     if(!held&&q.readyAt&&now-q.readyAt>=360)restoreManual(q);
     return;
    }
    if(now-q.at<10)return;
    const sign=Math.sign(delta);
    if(!held&&q.dir&&q.dir!==sign){
     if(!q.againstSince)q.againstSince=now;
     if(now-q.againstSince<280)return;
     q.moves=0;
    } else q.againstSince=0;
    q.dir=sign;q.at=now;q.moves++;counts.manualPacedFrames++;
    const step=Math.min(Math.abs(delta),Math.min(13,2+q.moves*.9));
    native.set.call(this,current+sign*step);
   };
   try{Object.defineProperty(r,'scrollTop',{configurable:true,enumerable:native.enumerable,get:native.get,set:q.set});manualLease=q}
   catch(_){return original.apply(this,arguments);}
   let ok;try{ok=original.apply(this,arguments)}finally{if(!ok)restoreManual(q);}
   if(ok&&newMaher(s)&&s.exactAyahAudio&&s.exactAyahPage===s.page){
    // Start verified next-ayah fetches when B345 accepts the tap, not only
    // after the selected recording begins (it can be short after a slow start).
    warmAhead(c,s,positionAfter(s));
   }
   if(ok){
    function confirm(){
     if(manualLease!==q||q.visual)return;
     if(!eligible(s)||s.page!==q.page||s.generation!==q.gen||s.scaleMode!=='normal'||time()-q.begin>12000){restoreManual(q);return}
     if(!q.readyAt&&s.exactAyahSurah===line.su&&s.exactAyah===line.ay&&s.exactAyahPage===q.page&&
       s.exactPlaybackToken!==q.token&&!s.audioEnding&&!a.paused&&a.readyState>=2&&!a.seeking)q.readyAt=time();
     reownExact(q,native);
     if(!armVisual(q,s,a,native))q.timer=w.setTimeout(confirm,40);
    }
    q.timer=w.setTimeout(confirm,40);
   }
   return ok;
  };
 }
 function eventPoint(ev){return ev.changedTouches?.[0]||ev.touches?.[0]||ev}
 function nearest(ev){return ev.target?.closest?.('#mushafReader [data-s][data-selectayah],#b274LargeTextHost [data-s][data-selectayah]')}
 function pointerDown(ev){
  if(!manualLease?.visual||ev.target?.closest?.('#mushafReader')&&!ev.target.closest('button,input,select,a'))restoreManual();tap=null;const s=engine()?.state,n=nearest(ev),p=eventPoint(ev);
  if(!eligible(s)||s.paused||!n||ev.isPrimary===false)return;
  const digital=d.body.classList.contains('stableDigital');
  const zoom=!digital&&s.scaleMode==='zoom'&&n.matches('.ayahHit')&&!!n.closest('#printEditionViewport');
  if(!digital&&!zoom)return;
  // After B345 records pointerdown, retain that exact ayah before a follow
  // frame can move the next line underneath the same screen coordinate.
  // Only take ownership where B345 actually recognized a digital ayah.
  const digitalOwned=digital&&!!s.digitalTapDown&&n.isConnected&&!!n.closest('#b345NormalStack,#b274LargeTextHost');
  if(digitalOwned){s.digitalTapDown=null;counts.digitalTouches++;}
  tap={state:s,gen:s.generation,before:Number(zoom?s.printRetargets:s.digitalRetargets)||0,
      su:Number(n.dataset.s),a:Number(n.dataset.selectayah),x:p.clientX,y:p.clientY,ended:0,
      originalPage:s.page,id:ev.pointerId??p.identifier,zoom,digitalOwned,n};
 }
 function pointerEnd(ev){
  const c=engine(),s=c?.state,p=eventPoint(ev),t=tap;
  if(!t||t.state!==s||t.gen!==s.generation||t.id!==(ev.pointerId??p.identifier)||
   Math.hypot(p.clientX-t.x,p.clientY-t.y)>18){tap=null;return}
  if(t.zoom){
   const vp=t.n.closest('#printEditionViewport'),stage=t.n.closest('.localPageStage'),box=vp?.getBoundingClientRect();
   if(t.originalPage!==s.page||!t.n.isConnected||!box||!stage||p.clientX<box.left||p.clientX>box.right||p.clientY<box.top||p.clientY>box.bottom||
      !c.retargetDigitalAyah({s:t.su,a:t.a,page:s.page,g:Number(t.n.dataset.g)||0})){tap=null;return}
  }
  if(t.digitalOwned){
   const card=t.n.closest('[data-b345-page]'),pg=Number(card?.dataset.b345Page)||s.page;
   if(!t.n.isConnected||!card||!eligible(s)||s.page!==t.originalPage||
      !c.retargetDigitalAyah({s:t.su,a:t.a,page:pg,g:Number(t.n.dataset.g)||0})){tap=null;return}
  }
  if(Number(t.zoom?s.printRetargets:s.digitalRetargets)!==t.before+1||
     Number(w.selectedSurah)!==t.su||Number(w.selectedTilawaAyah)!==t.a){tap=null;return}
  t.page=s.page;t.ended=time();
 }
 function wrapDigital(c){
  const orig=c.retargetDigitalAyah;
  if(typeof orig!=='function')return null;
  const wrapped=function(target){
   const t=tap,s=c.state;
   const ev=w.event,matchingClick=ev?.type==='click'&&ev.detail>0&&t&&Math.hypot(ev.clientX-t.x,ev.clientY-t.y)<=22;
   const matchingTarget=Number(target?.page||s.page)===t?.page&&Number(target?.s)===t?.su&&Number(target?.a)===t?.a;
   if(t?.ended&&time()-t.ended<1700&&eligible(s)&&!s.paused&&same(t,s)&&
       (matchingClick||matchingTarget)&&Number(t.zoom?s.printRetargets:s.digitalRetargets)===t.before+1){
    // The synthetic click can land on a neighboring line after follow
    // moved the viewport. Keep P942's shade attached to the actual touch.
    if(target&&matchingClick&&!matchingTarget){target.page=t.page;target.s=t.su;target.a=t.a;target.g=Number(t.n.dataset.g)||0;}
    tap=null;counts.duplicateTap++;return true;
   }
   if(target&&eligible(s)&&!s.paused&&!s.surfaceBusy&&s.scaleMode==='zoom'&&!d.body.classList.contains('stableDigital')&&
    !s.specialReciter&&Number(target.page||s.page)===s.page){
    const ruler=w.__BASAIR_PRINT_ZOOM_FOLLOW_R51__,su=Number(target.s),ay=Number(target.a);
    if(ruler?.active?.()&&ruler.visualRange(s.page,su,ay)&&c._test?.exactAyahUrls?.(su,ay)?.length){
     const wasTimed=s.rasterTimedFollow;
     s.rasterTimedFollow=false;
     if(c._test.startExactAyahAudio?.(su,ay,s.page,Number(target.progress)||0)){
      s.rasterExactFollow=true;
      s.userScrolling=false;s.manualHoldPage=0;s.manualHoldUntil=0;s.printRetargets++;
      ruler.resetSession?.('exact-ayah-retarget');counts.zoomRetargets++;
      return true;
     }
     s.rasterTimedFollow=wasTimed;
    }
   }
   return orig.apply(this,arguments);
  };
  c.retargetDigitalAyah=wrapped;return {orig,wrapped};
 }
 function clearTap(){tap=null}
 const down=w.PointerEvent?'pointerdown':'touchstart',up=w.PointerEvent?'pointerup':'touchend',cancel=w.PointerEvent?'pointercancel':'touchcancel';
 function cleanupAudio(){
  forget();const s=engine()?.state;if(!newMaher(s)||!s?.exactAyahAudio)clearAhead();
  const a=binding?.a;if(a&&!String(a.getAttribute('src')||'').startsWith('blob:'))revokePrevious();
 }
 function ended(e){
  const c=engine(),s=c?.state,a=e.currentTarget,g=s?.generation,t=s?.exactPlaybackToken;
  if(!eligible(s)||s.paused||s.page!==604||s.exactAyahAudio||s.specialReciter)return;
  // Let B345's native ended listener make its repeat decision first.
  Promise.resolve().then(()=>{
   if(!eligible(s)||s.generation!==g||s.exactPlaybackToken!==t||s.page!==604||!s.audioEnding||
      !a.ended||a.seeking||s.exactAyahAudio||s.specialReciter)return;
   const repeat=c._test?.b107RepeatSetting?.(), count=c._test?.b107RepeatState?.();
   if(!repeat||repeat.infinite||count?.pending||(Number(count?.completed)||0)+1<repeat.count)return;
   counts.terminal++;c.stop('quran-end');
  });
 }
 w.__BASAIR_P257_MOTION_HANDOFF__=()=>restoreManual();
 function visibility(){if(d.hidden){restoreManual();forget();clearAhead();discardPageClip();clearTap()}}
 function install(){
  const a=node(),c=engine();if(!a||!c?.state?.installed)return false;
  if(binding)return binding.a===a&&binding.c===c;
  const set=hookSource(a,c),digital=wrapDigital(c);wrapPrint(c);
  binding={a,c,set,digital};
  a.addEventListener('playing',prewarm);a.addEventListener('timeupdate',prewarm);a.addEventListener('ended',ended);a.addEventListener('emptied',cleanupAudio);
  w.addEventListener(down,pointerDown,{capture:true,passive:true});w.addEventListener(up,pointerEnd,{capture:true,passive:true});
  w.addEventListener(cancel,clearTap,{capture:true,passive:true});
  d.addEventListener('visibilitychange',visibility);w.addEventListener('resize',()=>restoreManual(),{passive:true});w.addEventListener('wheel',()=>restoreManual(),{capture:true,passive:true});w.addEventListener('touchmove',()=>restoreManual(),{capture:true,passive:true});
  return true;
 }
 w[key]=Object.freeze({install,status:()=>({installed:!!binding,...counts})});
 if(!install())d.addEventListener('DOMContentLoaded',install,{once:true});
})(window,document);

/* Visual leases only during a verified new-print start/automatic page edge.
 * B345 owns playback, exact ayah order, page order, timers and stop/repeat. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P257_CONTINUITY__)return;
 const reader=()=>d.getElementById('mushafReader'),engine=()=>w.__BASAIR_B345_SEQUENCE__,audio=()=>d.getElementById('tilawaAudio');
 const time=()=>performance.now(),readStyle=n=>w.getComputedStyle(n);
 const nativeAccessor=r=>{for(let p=Object.getPrototypeOf(r);p;p=Object.getPrototypeOf(p)){const x=Object.getOwnPropertyDescriptor(p,'scrollTop');if(x?.get&&x.set)return x}return null};
 const card=(r,p)=>r.querySelector('#b345NormalStack .r33PrintShell[data-r33-print-page="'+p+'"][data-print-edition="original"]');
 const viewNode=(c)=>c?.querySelector(':scope>.p228V4NativeSurface');
 const visible=n=>!!n?.complete&&n.naturalWidth>0&&readStyle(n).visibility==='visible'&&n.getBoundingClientRect().width>0;
 const limit=(v,max)=>Math.max(0,Math.min(max,v));
 const reduced=()=>w.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const stats={snapshots:0,starts:0,startFrames:0,startCommits:0,startTimeouts:0,edges:0,moved:0,edgeCommits:0,edgeTimeouts:0,shadeMoves:0};
 let last=null,cover=null,edge=null,live=false,sty=null,nearRaf=0;
 function route(r,s){
  const b=d.body;
  return !!r?.isConnected&&r.classList.contains('active')&&r.hasAttribute('data-p228-skin')&&r.hasAttribute('data-p233-edition')&&
   b?.classList.contains('reader-active')&&!b.classList.contains('stableDigital')&&!b.classList.contains('h25-hifz')&&
   !b.classList.contains('h90-review')&&!b.classList.contains('h100-teacher')&&(!s||s.running&&s.scaleMode==='normal'&&
   s.printEditionAtStart==='original'&&!s.specialReciter)&&!d.hidden;
 }
 function edgeRoute(r,s){
  if(w.__BASAIR_P376_PRINT__?.scope(r,s))return false;
  return route(r,s)||!!(r?.classList.contains('active')&&
   d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')&&
   !r.hasAttribute('data-p228-skin')&&!d.hidden&&s?.running&&s.scaleMode==='normal'&&
   s.printEditionAtStart==='original'&&!s.specialReciter);
 }
 function pct(){return w.__BASAIR_B330_ZOOM__?.scale?.()??100}
 function box(n){const r=n.getBoundingClientRect();return {top:r.top,left:r.left,width:r.width,height:r.height,bottom:r.bottom,right:r.right}}
 function remember(r,img){
  if(!route(r)||!img?.isConnected||engine()?.state?.running||pct()!==100)return;
  const p=Number(img.dataset.mushafPage),raster=viewNode(img.parentElement);
  if(!(p>=1&&p<=604)||!visible(raster))return;
  const v=box(r),layers=[raster,img.parentElement.querySelector(':scope>.p233EditionTrim')].filter(visible).map(im=>{
   const b=box(im),style=readStyle(im);
   return {left:b.left-v.left,top:b.top-v.top,width:b.width,height:b.height,image:im,
    fit:style.objectFit,filter:style.filter,clip:style.clipPath,mask:style.maskImage||style.webkitMaskImage,opacity:style.opacity}
  });
  if(layers.length){last={r,p,layers,w:v.width,h:v.height,background:readStyle(r).backgroundColor};stats.snapshots++}
 }
 function releaseStart(ok=false){
  const h=cover;if(!h)return;cover=null;
  if(h.raf)w.cancelAnimationFrame(h.raf);h.el.remove();if(ok)stats.startCommits++;
 }
 function startCover(r,s,p){
  const old=last;if(cover||!old||old.r!==r||old.p!==p||!route(r,s)||s.page!==p||s.starts===old.used)return;
  const v=box(r);if(Math.abs(v.width-old.w)>3||v.height<120)return;
  old.used=s.starts;
  const el=d.createElement('div');el.className='p257StartCover';el.setAttribute('aria-hidden','true');el.dataset.page=String(p);
  el.style.cssText='position:fixed!important;z-index:10!important;overflow:hidden!important;pointer-events:none!important;box-sizing:border-box!important;contain:paint!important;';
  Object.assign(el.style,{top:v.top+'px',left:v.left+'px',width:v.width+'px',height:v.height+'px',background:old.background});
  for(const l of old.layers){
   const img=l.image;if(!img.complete||!img.naturalWidth||l.width<1||l.height<1)continue;
   const n=d.createElement('canvas'),density=Math.min(2,w.devicePixelRatio||1,Math.sqrt(1250000/(l.width*l.height)));
   n.width=Math.max(1,Math.round(l.width*density));n.height=Math.max(1,Math.round(l.height*density));
   const ctx=n.getContext('2d');
   if(!ctx)continue;
   try{
    const fit=l.fit==='contain'?Math.min(n.width/img.naturalWidth,n.height/img.naturalHeight):
     l.fit==='cover'?Math.max(n.width/img.naturalWidth,n.height/img.naturalHeight):null;
    const width=fit===null?n.width:img.naturalWidth*fit,height=fit===null?n.height:img.naturalHeight*fit;
    ctx.drawImage(img,(n.width-width)/2,(n.height-height)/2,width,height);
   }catch(_){continue}
   n.style.cssText='position:absolute!important;display:block!important;transition:none!important;animation:none!important;pointer-events:none!important;max-width:none!important;max-height:none!important;';
   Object.assign(n.style,{top:l.top+'px',left:l.left+'px',width:l.width+'px',height:l.height+'px',filter:l.filter,opacity:l.opacity,clipPath:l.clip});
   if(l.mask&&l.mask!=='none'){n.style.maskImage=l.mask;n.style.maskSize='100% 100%';n.style.maskRepeat='no-repeat'}
   el.append(n);
  }
  if(!el.firstChild)return;
  // Attach to the fixed reader layer (not the replaceable native page).
  r.append(el);stats.starts++;
  const h=cover={r,s,p,g:s.generation,el,at:time(),raf:0,commit:0};
  function verify(t){
   h.raf=0;if(cover!==h)return;
   if(!route(r,s)||s.generation!==h.g||s.page!==p){releaseStart();return}
   if(t-h.at>2800){stats.startTimeouts++;releaseStart();return}
   const ready=visible(viewNode(card(r,p)));
   h.commit=ready?h.commit+1:0;
   if(h.commit>=2){releaseStart(true);return}
   stats.startFrames++;h.raf=w.requestAnimationFrame(verify);
  }
  h.raf=w.requestAnimationFrame(verify);
 }
 function releaseEdge(ok=false){
  const q=edge;if(!q)return;edge=null;
  if(q.raf)w.cancelAnimationFrame(q.raf);
  for(const n of q.held)n.classList.remove('p257OutgoingShade');
  q.incoming?.removeAttribute('data-p257-shade-pending');
  const undo=()=>{if(edge?.r===q.r)return;if(Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set!==q.set)return;
   if(q.prior)Object.defineProperty(q.r,'scrollTop',q.prior);else delete q.r.scrollTop};
  undo();if(Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set!==q.prior?.set)w.setTimeout(undo,80);
  if(ok)stats.edgeCommits++;
 }
 function pageOffset(r,c,native){return c.getBoundingClientRect().top-r.getBoundingClientRect().top+native.get.call(r)-r.clientTop}
 function enabledShade(){
  return d.documentElement.getAttribute('data-bq916-shade')!=='off'&&d.documentElement.getAttribute('data-bq945-shade')!=='off'&&
   w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled!==false;
 }
 function pulse(q,t){
  q.raf=0;if(edge!==q)return;
  const {s,r,old,gen,native}=q;
  if(!edgeRoute(r,s)||!old.isConnected||s.generation!==gen||s.userScrolling||audio()?.seeking||s.page<q.p||s.page>q.next){releaseEdge();return}
  if((!q.moveAt&&t-q.at>2800)||t-q.at>8500){stats.edgeTimeouts++;releaseEdge();return}
  q.raf=w.requestAnimationFrame(v=>pulse(q,v));
  if(!enabledShade()&&q.held.length){for(const n of q.held)n.classList.remove('p257OutgoingShade');q.held=[]}
  const next=card(r,q.next);
  const media=audio(),src=media?.currentSrc;
  const incomingReady=s.audioPage===q.next&&!!src&&src!==q.source&&src===media.src&&!s.audioEnding&&media.readyState>=2;
  if(next!==q.incoming){q.incoming?.removeAttribute('data-p257-shade-pending');q.incoming=next;if(next&&!incomingReady)next.setAttribute('data-p257-shade-pending','1')}
  if(incomingReady&&q.incoming?.hasAttribute('data-p257-shade-pending')){
   q.incoming.removeAttribute('data-p257-shade-pending');
   if(enabledShade())w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.refresh?.();
  }
  if(s.page!==q.next||!next||s.paused)return;
  // Do not traverse an unloaded card. Fall back to the native already decoded
  // page if the verified decorative layer is still late after a bounded wait.
  if(!visible(viewNode(next))&&!((q.stock||t-q.at>950)&&visible(next.querySelector(':scope>.r33PrintImage'))))return;
  if(!q.moveAt){q.moveAt=t;q.duration=Math.min(690,Math.max(390,Math.abs(next.getBoundingClientRect().top-r.getBoundingClientRect().top)*1.7));}
  const dt=q.last?Math.min(24,Math.max(0,t-q.last)):0;q.last=t;
  q.elapsed+=dt;
  const f=Math.min(1,q.elapsed/q.duration),ease=f*f*(3-2*f);
  const oldBase=pageOffset(r,old,native),dest=pageOffset(r,next,native);
  let y=oldBase+q.local+(dest-oldBase-q.local)*ease,close=false;
  if(f>=1&&incomingReady){
   // Native playback may have advanced during the visual page move.
   // Join that valid position gradually; do not append a last-frame jump.
   const here=Math.max(dest,native.get.call(r)),target=w.__BASAIR_P258_FOLLOW__?.projected(r,s,audio(),next,native)??Number(s.lastFollowScrollTop);
   const safe=!q.stock&&Number.isFinite(target)&&target>=dest&&target<=dest+Math.min(130,next.offsetHeight*.22)?target:dest;
   y=Math.max(here,Math.min(safe,here+Math.min(6,.255*Math.max(12,dt))));
   close=safe-y<=2;
  }
  native.set.call(r,limit(y,r.scrollHeight-r.clientHeight));stats.moved++;
  if(f>=.48&&q.held.length){for(const n of q.held)n.classList.remove('p257OutgoingShade');q.held=[];stats.shadeMoves++}
  if(f>=1&&incomingReady&&close)releaseEdge(true);
 }
 function armEdge(a0){
  const r=reader(),c=engine(),s=c?.state,a=audio();
  if(edge||a0!==a||!edgeRoute(r,s)||!s||s.mode!=='audio'||s.paused||s.surfaceBusy||s.userScrolling||s.page>=604||reduced()||
     s.manualHoldPage===s.page&&time()<s.manualHoldUntil)return;
  const p=s.page,old=card(r,p),stock=!r.hasAttribute('data-p228-skin');
  if(!old||!visible(stock?old.querySelector(':scope>.r33PrintImage'):viewNode(old)))return;
  const pref=c._test?.b107RepeatSetting?.(),rep=c._test?.b107RepeatState?.();
  if(!pref||pref.mode!=='page'||pref.infinite||rep?.pending||!s.exactAyahAudio&&(Number(rep?.completed||0)+1)<pref.count)return;
  if(s.exactAyahAudio){
   const layer=old.querySelector('.ayahHitLayer'),last=[...(layer?.querySelectorAll('.ayahHit[data-s][data-selectayah]')||[])].at(-1);
   if(last?.dataset.s!==String(s.exactAyahSurah)||last?.dataset.selectayah!==String(s.exactAyah))return;
  }
  releaseEdge();
  w.__BASAIR_P258_FOLLOW__?.release();
  w.__BASAIR_P257_MOTION_HANDOFF__?.();
  const native=nativeAccessor(r),prior=Object.getOwnPropertyDescriptor(r,'scrollTop');
  if(!native||prior&&!prior.configurable)return;
  const q={r,s,old,p,next:p+1,incoming:card(r,p+1),gen:s.generation,native,prior,source:a.currentSrc||a.src,stock,at:time(),moveAt:0,last:0,elapsed:0,held:[],set:null,raf:0};
  q.local=native.get.call(r)-pageOffset(r,old,native);
  if(enabledShade()){
   q.held=[...old.querySelectorAll('.ayahHit.b441FollowHit,.ayahHit.bq972-shade-hold')];
   for(const n of q.held)n.classList.add('p257OutgoingShade');
  }
  q.set=function(y){
   if(edge!==q||!edgeRoute(r,s)||s.generation!==q.gen||!old.isConnected||s.page<q.p||s.page>q.next||s.userScrolling){
    releaseEdge();return (prior?.set||native.set).call(this,y);
   }
   // When B345 trims preceding cards, keep the same outgoing frame in
   // screen coordinates until the first paced move. Never jump to y=0.
   if(!q.moveAt)native.set.call(r,limit(pageOffset(r,old,native)+q.local,r.scrollHeight-r.clientHeight));
  };
  try{Object.defineProperty(r,'scrollTop',{get:native.get,set:q.set,enumerable:false,configurable:true})}
  catch(_){for(const n of q.held)n.classList.remove('p257OutgoingShade');return}
  edge=q;q.incoming?.setAttribute('data-p257-shade-pending','1');stats.edges++;q.raf=w.requestAnimationFrame(t=>pulse(q,t));
 }
 function onEnd(ev){if(ev.target===audio())armEdge(ev.target)}
 function nearEnd(ev){
  const a=audio(),s=engine()?.state;
  if(ev.target!==a||nearRaf||edge||!edgeRoute(reader(),s)||s.mode!=='audio'||s.audioEnding||s.paused||a.seeking||
    !Number.isFinite(a.duration)||a.duration<=0||a.duration-a.currentTime>1.25)return;
  const p=s.page,g=s.generation,src=a.src,until=time()+2100;
  function check(t){
   nearRaf=0;
   if(edge||s.page!==p||s.generation!==g||t>until||a.src!==src||a.paused&&!a.ended||a.seeking||!edgeRoute(reader(),s))return;
   if(a.duration-a.currentTime<.24){armEdge(a);return}
   nearRaf=w.requestAnimationFrame(check);
  }
  nearRaf=w.requestAnimationFrame(check);
 }
 function scopesChanged(ev){
  if(ev?.type==='pointerdown'&&!ev.target?.closest?.('#mushafReader .r33PrintShell,#mushafReader [data-r33-print-page]'))return;
  releaseStart();releaseEdge();
 }
 function install(){
  const print=w.__BASAIR_PRINT_FOLLOW_100__;
  if(live||!print?.appendNormalPage)return;
  const original=print.appendNormalPage;
  print.appendNormalPage=function(p,t,stack,s){
   if(Number(p)===s?.page&&!s.normalTransitionPending&&s.lastReason?.startsWith('start-'))startCover(reader(),s,p);
   return original.apply(this,arguments);
  };
  sty=d.createElement('style');sty.textContent='#mushafReader #b345NormalStack .ayahHit.p257OutgoingShade:not(.b441FollowHit){background:rgba(24,150,126,.11)!important;box-shadow:inset 0 0 0 1.5px rgba(19,126,107,.42)!important;border-radius:7px!important;transition:none!important} #mushafReader #b345NormalStack .r33PrintShell[data-p257-shade-pending] :is(.b441FollowHit,.bq972-shade-hold,.bq963-fallback,.bq942-guide,svg.p316Shade){visibility:hidden!important}';
  (d.head||d.documentElement).append(sty);
  d.addEventListener('ended',onEnd,true);d.addEventListener('timeupdate',nearEnd,true);
  w.addEventListener('pointerdown',scopesChanged,{capture:true,passive:true});w.addEventListener('wheel',scopesChanged,{capture:true,passive:true});w.addEventListener('touchmove',scopesChanged,{capture:true,passive:true});w.addEventListener('resize',scopesChanged,{passive:true});
  w.addEventListener('pagehide',scopesChanged);d.addEventListener('visibilitychange',()=>{if(d.hidden)scopesChanged()});
  live=true;
 }
 w.__BASAIR_P257_CONTINUITY__=Object.freeze({remember,stopMotion:()=>{releaseStart();releaseEdge()},status:()=>({...stats,live,cover:cover?.p??null,edge:edge?.p??null})});
 install();if(!live)d.addEventListener('DOMContentLoaded',install,{once:true});
})(window,document);

/* Stable viewport and verified highlight for the new normal print.
 * Stock controls, page identity, media and recitation sequence remain B345's. */
(function(w,d){
'use strict';
const key='__BASAIR_P258_FOLLOW__';if(w[key])return;
const r0=()=>d.getElementById('mushafReader'),ctl=()=>w.__BASAIR_B345_SEQUENCE__,a0=()=>d.getElementById('tilawaAudio');
const ct=(r,p)=>r?.querySelector('#b345NormalStack>.r33PrintShell[data-r33-print-page="'+p+'"][data-b345-ready="1"]');
const now=()=>performance.now(),lohi=(v,l,h)=>Math.max(l,Math.min(h,v)),id=n=>n.dataset.s+':'+n.dataset.selectayah;
let motion=null,shine=null,suppressed=null,raf=0,blocked=0,on=false,freeze=null;
const stats={steps:0,peak:0,shade:0,shadeHolds:0,stops:0,stopPage:0,restores:0};
function localized(r){return r?.isConnected&&r.classList.contains('active')&&r.hasAttribute('data-p228-skin')&&r.hasAttribute('data-p233-edition')&&d.body.classList.contains('reader-active')&&!d.body.classList.contains('stableDigital')}
function active(r,s){return localized(r)&&s?.running&&s.mode==='audio'&&s.scaleMode==='normal'&&s.printEditionAtStart==='original'&&!s.specialReciter&&!d.hidden}
function access(r){for(let p=Object.getPrototypeOf(r);p;p=Object.getPrototypeOf(p)){const x=Object.getOwnPropertyDescriptor(p,'scrollTop');if(x?.get&&x.set)return x}return null}
function unlease(){
 const q=motion;if(!q)return;motion=null;
 const put=()=>{if(motion?.r===q.r||Object.getOwnPropertyDescriptor(q.r,'scrollTop')?.set!==q.set)return;
  if(q.prior)Object.defineProperty(q.r,'scrollTop',q.prior);else delete q.r.scrollTop;};
 put();w.setTimeout(put,82);
}
function lease(r,s,card){
 const native=access(r),prior=Object.getOwnPropertyDescriptor(r,'scrollTop');
 if(!native||prior&&!prior.configurable)return null;
 const q={r,s,card,native,prior,p:s.page,g:s.generation,y:native.get.call(r),t:0,v:0,phase:0,source:'',set:null};
 q.set=function(v){
  if(motion===q&&active(r,s)&&s.page===q.p&&s.generation===q.g&&!s.exactAyahAudio&&!s.userScrolling)return;
  if(motion===q)unlease();(prior?.set||native.set).call(r,v);
 };
 try{Object.defineProperty(r,'scrollTop',{configurable:true,enumerable:native.enumerable,get:native.get,set:q.set})}catch(_){return null}
 motion=q;return q;
}
function clearShade(){
 if(shine){for(const n of shine.nodes)n.remove();shine=null}
 if(suppressed){suppressed.removeAttribute('data-p258-shade');suppressed=null}
}
function suppressLegacy(r){
 if(suppressed!==r||!r.hasAttribute('data-p258-shade'))r.setAttribute('data-p258-shade','1');
 suppressed=r;
}
function shadeAllowed(){
 const root=d.documentElement;
 return root.getAttribute('data-bq916-shade')!=='off'&&root.getAttribute('data-bq945-shade')!=='off'&&
 !d.body.classList.contains('bq942-guide-off')&&w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.().enabled!==false;
}
function shadeUpdate(r,s,a,card,t,clock){
 if(!shadeAllowed()||!card){clearShade();return}
 const previous=shine;
 // While a recording is being replaced keep the last acknowledged native
 // shade. The entering page may not borrow the previous recording's clock.
 if(s.audioEnding||a.seeking||a.ended||a.readyState<2){
  if(previous?.r===r&&previous.card?.isConnected){stats.shadeHolds++;return}
  clearShade();return;
 }
 // A signed inserted basmalah has no verified ayah on this page.
 // Retire the old line and do not let the approximate legacy paint replace it.
 if(clock?.gap){clearShade();suppressLegacy(r);return}
 const exact=s.exactAyahAudio&&s.exactAyahPage===s.page;
 const timed=clock?.s&&clock.page===s.page;
 const known=exact?s.exactAyahSurah+':'+s.exactAyah:timed?clock.s+':'+clock.a:'';
 const same=previous?.r===r&&previous.card===card&&previous.g===s.generation;
 if(same&&previous.at+50>t&&(!known||known===previous.stamp))return;
 let nodes=[];
 if(s.exactAyahAudio&&!exact)return;
 if(known){
  const [surah,ayah]=known.split(':');
  // Do not paint this edition using the old edition's temporary hit map.
  // These nodes are generated from the verified source-word geometry, per line.
  nodes=[...card.querySelectorAll('.ayahHit.p228ExactAyahHit[data-s="'+surah+'"][data-selectayah="'+ayah+'"]')];
 }else{
  const candidates=[...card.querySelectorAll('.ayahHit.b441FollowHit[data-s][data-selectayah]')];
  if(candidates.length){
   const stamp=id(candidates[0]);if(candidates.every(n=>id(n)===stamp))nodes=candidates;
  }
 }
 if(previous)previous.at=t;
 if(!nodes.length){
  // Native hit layers can be rebound between paint frames.
  if(same&&(!known||previous.stamp===known)&&previous.nodes.some(n=>n.isConnected)){stats.shadeHolds++;return}
  clearShade();if(known)suppressLegacy(r);return;
 }
 const stamp=id(nodes[0]),row=card.getBoundingClientRect();
 const sx=row.width/card.offsetWidth,sy=row.height/card.offsetHeight;
 const left=row.left+card.clientLeft*sx,top=row.top+card.clientTop*sy;
 const width=card.clientWidth*sx,height=card.clientHeight*sy;
 if(!(width>0&&height>0))return;
 const rects=nodes.map(n=>n.getBoundingClientRect()).filter(b=>b.width>1&&b.height>1);
 // Commit one complete group. Never flash a subset of the known ayah lines.
 if(!rects.length||known&&rects.length!==nodes.length){
  clearShade();if(known)suppressLegacy(r);return
 }
 const positions=rects.map(b=>[(b.left-left)/width,(b.top-top)/height,b.width/width,b.height/height]);
 const order=positions.map(a=>a.map(v=>Math.round(v*800)).join(',')).join(';');
 if(previous?.card===card&&previous.stamp===stamp&&previous.order===order)return;
 const made=[],[ss,aa]=stamp.split(':');
 for(const [x,y,wid,h] of positions){
  const n=d.createElement('i');n.className='p258SteadyShade';n.dataset.s=ss;n.dataset.selectayah=aa;n.setAttribute('aria-hidden','true');
  Object.assign(n.style,{left:x*100+'%',top:y*100+'%',width:wid*100+'%',height:h*100+'%'});
  made.push(n);
 }
 if(!made.length)return;
 // Use the already verified hit rectangles. The new layer is inert and
 // survives an asynchronous rebinding of the tapped/native hit nodes.
 for(const n of previous?.nodes||[])n.remove();
 const f=d.createDocumentFragment();for(const n of made)f.append(n);card.append(f);
 suppressLegacy(r);shine={r,card,g:s.generation,stamp,order,nodes:made,at:t};stats.shade++;
}
function projected(r,s,a,card,native,phase){
 if(!card||!Number.isFinite(a?.duration)||a.duration<=0)return null;
 const here=native.get.call(r),view=r.getBoundingClientRect(),row=card.getBoundingClientRect();
 const base=row.top-view.top+here-r.clientTop,next=ct(r,s.page+1);
 const max=next?r.scrollHeight-r.clientHeight:Math.max(base,base+row.height-r.clientHeight);
 const f=Number.isFinite(phase)?phase:lohi(a.currentTime/a.duration,0,1);
 const safeSpan=Math.max(0,row.height-Math.min(r.clientHeight*.16,row.height*.22));
 const lead=Math.min(28,r.clientHeight*.043)*Math.min(1,f*15);
 return lohi(base+safeSpan*f-lead,0,Math.max(0,max));
}
function animate(t){
 raf=0;
 const r=r0(),s=ctl()?.state,a=a0();
 if(!active(r,s)||!a){unlease();clearShade();return}
 raf=w.requestAnimationFrame(animate);
 const card=ct(r,s.page);
 const clock=w.__BASAIR_P259_CLOCK__?.target(s,a);
 shadeUpdate(r,s,a,card,t,clock);
 if(w.__BASAIR_P376_PRINT__?.scope(r,s)){unlease();return;}
 const edge=w.__BASAIR_P257_CONTINUITY__?.status()?.edge;
 if(!card||s.surfaceBusy||s.exactAyahAudio||s.userScrolling||t<blocked||s.manualHoldPage===s.page&&t<s.manualHoldUntil||
    edge!=null||w.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
  unlease();return;
 }
 if(motion&&(motion.p!==s.page||motion.g!==s.generation||motion.card!==card))unlease();
 const q=motion||lease(r,s,card);if(!q)return;
 const dt=q.t?lohi(t-q.t,4,22):16;q.t=t;
 if(s.paused||s.audioEnding||a.seeking||a.paused||a.ended||a.readyState<2||!Number.isFinite(a.duration)||a.duration<=0){q.v=0;return}
 const src=a.currentSrc||a.src;
 if(q.source!==src){q.source=src;q.phase=0;}
 const here=q.native.get.call(r);
 const phase=lohi(a.currentTime/a.duration,0,1);
 // In a full-page recording only the media's progress is exact. Keep
 // enough of the current page visible up to the separately paced page edge.
 q.phase=Math.max(q.phase,phase);
 let wanted=projected(r,s,a,card,q.native,q.phase);
 wanted=w.__BASAIR_P316_SHADE__?.cap(r,wanted)??wanted;
 if(shine?.card===card&&shine.nodes.length){
  const key=id(shine.nodes[0]);
  if(q.shadeKey!==key){q.shadeKey=key;q.shadeHeldAt=0;}
  const view=r.getBoundingClientRect();
  const rects=shine.nodes.filter(n=>n.isConnected).map(n=>n.getBoundingClientRect()).filter(x=>x.height>1&&x.width>1);
  const top=Math.min(...rects.map(x=>x.top)),bottom=Math.max(...rects.map(x=>x.bottom));
  if(Number.isFinite(top)&&Number.isFinite(bottom)){
   const lines=rects.map(n=>n.height).sort((a,b)=>a-b);
   const pad=clock?.s?Math.min(view.height*.27,Math.max(20,lines[lines.length>>1]*2)):20;
   const fits=bottom-top<=view.height-pad-12;
   // Protect the first actual line, not only the last six pixels of
   // the final segment. Never infer a timing or change media playback.
   const rail=Math.max(0,here+(fits?top-view.top-pad:Math.max(0,bottom-view.top-6)));
   const timed=!!clock?.s;
   if(wanted>rail){
    if(!q.shadeHeldAt)q.shadeHeldAt=t;
    if(t-q.shadeHeldAt<520||timed)wanted=rail;
   }
   // During automatic playback the reading rail is a forward cap, never an
   // instruction to reverse the viewport. Manual seeks remain controller-owned.
   wanted=Math.max(here,wanted);
  }
 }
 let diff=wanted-q.y;
 if(Math.abs(here-q.y)>7){q.y=here;q.v=0;diff=wanted-here;}
 const speed=Math.min(.29,Math.max(.035,Math.abs(diff)*.0035));
 if(diff<=.35){q.v=0;return}
 q.v=Math.min(speed,q.v+.0028*dt);
 const before=here;q.y+=Math.min(diff,q.v*dt);
 q.native.set.call(r,q.y);
 const step=Math.abs(q.native.get.call(r)-before);if(step>0){stats.steps++;stats.peak=Math.max(stats.peak,step)}
}
function kick(){if(!raf&&active(r0(),ctl()?.state))raf=w.requestAnimationFrame(animate)}
function gesture(ev){
 if(!ev.target?.closest?.('#mushafReader')||ev.target.closest('button,input,select,a'))return;
 blocked=now()+(ev.type==='pointerdown'?320:1050);unlease();
}
function pick(r,p){
 const v=r.getBoundingClientRect(),dock=d.getElementById('mushafDock')?.getBoundingClientRect();
 const bottom=dock?.top>v.top+100?Math.min(v.bottom,dock.top):v.bottom;
 const rows=[...r.querySelectorAll('#b345NormalStack>.r33PrintShell[data-b345-ready="1"][data-print-edition="original"]')].map(n=>{
  const b=n.getBoundingClientRect(),signed=n.querySelector(':scope>.p228V4NativeSurface'),im=signed?.complete&&signed.naturalWidth?signed:n.querySelector(':scope>.r33PrintImage');
  return {el:n,p:+n.dataset.r33PrintPage,top:b.top-v.top,visible:Math.max(0,Math.min(b.bottom,bottom)-Math.max(b.top,v.top)),ready:im?.complete&&im.naturalWidth};
 }).filter(x=>x.visible>2&&x.ready).sort((a,b)=>b.visible-a.visible);
 if(!rows.length)return null;
 const exact=rows.find(x=>x.p===p);
 return exact&&rows[0].visible-exact.visible<42?exact:rows[0];
}
function prepareFreeze(print,orig,r,c,p,edition,args){
 const s=c?.state;
 const shot=pick(r,p),native=access(r);
 if(!shot||!native)return orig.apply(print,args);
 unlease();clearShade();w.__BASAIR_P257_CONTINUITY__?.stopMotion?.();
 w.__BASAIR_P257_MOTION_HANDOFF__?.();
 const result=orig.call(print,shot.p,edition);
 if(result===false)return false;
 if(s)s.page=shot.p;
 // Do not repaint the original start page. R33's current mounted stack,
 // title and saved location all use the same visible card.
 const commit=()=>{
  if(s?.running||!print.frozenActive()||!shot.el.isConnected||!localized(r))return;
  const y=native.get.call(r)+shot.el.getBoundingClientRect().top-r.getBoundingClientRect().top-shot.top;
  if(Math.abs(y-native.get.call(r))>.7){native.set.call(r,y);stats.restores++}
  w.currentPage=shot.p;w.readerMode='page';w.pageBusy=false;
  try{w.localStorage.setItem('basair:lastPage',String(shot.p));const n=d.getElementById('readerPageInput');if(n)n.value=shot.p}catch(_){}
 };
 try{if(shot.p!==Number(p))w.setPageChrome?.(shot.p,[])}catch(_){}
 freeze={r,p:shot.p};stats.stops++;stats.stopPage=shot.p;
 commit();
 w.__BASAIR_P259_STATIC_STOP__?.toStatic(r,s,shot,native);
 w.requestAnimationFrame(()=>{if(freeze?.r===r&&freeze.p===shot.p)commit()});
 return result;
}
function install(){
 if(on)return;
 const print=w.__BASAIR_PRINT_FOLLOW_100__;
 if(!print||typeof print.appendNormalPage!=='function'||typeof print.freezeAfterStop!=='function')return;
 const orig=print.freezeAfterStop,append=print.appendNormalPage,thaw=print.thawStatic;
 if(typeof thaw==='function')print.thawStatic=function(){
  const r=r0(),s=ctl()?.state,ev=w.event;
  const arrow=ev?.target?.closest?.('#prevPage,#nextPage');
  const leaving=!!arrow&&localized(r)&&!s?.running&&print.frozenActive();
  const p=Number(freeze?.p||s?.page||w.currentPage),direction=arrow?.id==='prevPage'?1:-1;
  const out=thaw.apply(this,arguments);freeze=null;
  if(leaving&&p>=1&&p<=604&&p+direction>=1&&p+direction<=604){
   // On a frozen print the legacy capture handler can consume the arrow
   // while thawing. Let its normal click run first, then route the same
   // explicit arrow only if the page still has not changed.
   w.setTimeout(()=>{
    const input=d.getElementById('readerPageInput');
    if((!s||!s.running)&&localized(r)&&Number(w.currentPage)===p&&Number(input?.value)===p&&!print.frozenActive())w.openPage?.(p+direction);
   },ev.type==='click'?0:350);
  }
  return out;
 };
 print.freezeAfterStop=function(p,k){
  const r=r0();
  if(!localized(r)||k!=='original')return orig.apply(this,arguments);
  return prepareFreeze(this,orig,r,ctl(),p,k,arguments);
 };
 print.appendNormalPage=function(){
  const out=append.apply(this,arguments);freeze=null;kick();return out;
 };
 const css=d.createElement('style');css.textContent=`
 #mushafReader[data-p258-shade] #b345NormalStack .r33PrintShell :is(.ayahHit.b441FollowHit,.ayahHit.bq972-shade-hold,.ayahHit.bq968-selected-ayah,.p257OutgoingShade):not(.p258SteadyShade) {
 background:transparent!important;box-shadow:none!important;outline:none!important;transition:none!important}
 #mushafReader[data-p258-shade] #b345NormalStack .r33PrintShell :is(.bq963-fallback,.bq942-guide){opacity:0!important}
 html:not([data-bq916-shade="off"]):not([data-bq945-shade="off"]) body.reader-active:not(.bq942-guide-off)
 #mushafReader[data-p258-shade] #b345NormalStack .r33PrintShell>.p258SteadyShade {
 position:absolute!important;display:block!important;box-sizing:border-box!important;margin:0!important;padding:0!important;border:0!important;z-index:7!important;pointer-events:none!important;
 background:rgba(var(--bq942-rgb,24,150,126),var(--bq942-strength,.18))!important;box-shadow:inset 0 0 0 1.5px rgba(var(--bq942-rgb,19,126,107),.48)!important;
 border-radius:6px!important;transition:none!important;visibility:visible!important}
 `;
 (d.head||d.documentElement).append(css);
 for(const e of ['playing','timeupdate','loadedmetadata','seeked'])d.addEventListener(e,ev=>{if(ev.target===a0())kick()},true);
 for(const e of ['pointerdown','touchmove','wheel'])w.addEventListener(e,gesture,{capture:true,passive:true});
 w.addEventListener('resize',()=>{unlease();clearShade();},{passive:true});
 w.addEventListener('pagehide',()=>{unlease();clearShade()});
 on=true;
}
w[key]=Object.freeze({release:unlease,projected,beforeRetarget:()=>{unlease();blocked=now()+130},status:()=>({...stats,motion:motion?.p??null,highlight:shine?.nodes[0]?id(shine.nodes[0]):null,on})});
install();if(!on)d.addEventListener('DOMContentLoaded',install,{once:true});
})(window,document);

/* EveryAyah Maher 64k: signed byte-length map of source page recordings.
 * Concatenation offsets are used only when the exact source and audio
 * duration both match. Mismatched pages retain native behavior. */
(function(w,d){
'use strict';
const length64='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', accepted64='AAEBAQEBAQEBAQEBAQEBAQEBAQAAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQEBAQEAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAEBAAEBAQABAQEBAQEAAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAEBAQEBAQABAAEBAQEBAQEBAQEAAQABAQEBAAEAAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAQEAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAQEBAQEBAQEBAQEBAQEBAQEAAQEBAQEAAQEBAQEBAQEBAQEBAQEBAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQ==';
const sizes=atob(length64),eligible=atob(accepted64);
const slots=new Map();
let blob=null,cached=null,verified=0;
function size(g){const o=(g-1)*3;return sizes.charCodeAt(o)+sizes.charCodeAt(o+1)*256+sizes.charCodeAt(o+2)*65536}
function descriptorFrom(g){
 const q=w.LOCAL_QURAN||w.Q;
 if(!Array.isArray(q))return null;
 let l=0,h=q.length-1;
 while(l<=h){const m=(l+h)>>1, aa=q[m]?.ayahs;
  if(!aa?.length)return null;
  const first=Number(aa[0].g),last=Number(aa[aa.length-1].g);
  if(g<first)h=m-1;else if(g>last)l=m+1;else return {s:m+1,a:g-first+1};
 }
 return null;
}
function page(p){
 if(slots.has(p))return slots.get(p);
 if(eligible.charCodeAt(p-1)!==1)return null;
 const r=w.BASAIR_PAGE_RANGES?.[p-1];if(!r||r.length!==2)return null;
 const lo=Number(r[0]),hi=Number(r[1]);if(!(lo>0&&hi>=lo&&hi<=6236))return null;
 let byte=0;const items=[];
 for(let g=lo;g<=hi;g++){
  const id=descriptorFrom(g),amount=size(g);
  if(!id||!Number.isFinite(amount)||amount<512)return null;
  if(g>lo&&id.a===1&&id.s!==1&&id.s!==9)byte+=30510;
  items.push({...id,start:byte/8000,end:(byte+amount)/8000});
  byte+=amount;
 }
 const v={items,duration:byte/8000,size:byte+163};
 if(slots.size>=12)slots.delete(slots.keys().next().value);
 slots.set(p,v);return v;
}
function reciter(){try{return d.getElementById('sequenceReciterV17')?.value||w.localStorage.getItem('v170Reciter')}catch(_){return ''}}
function source(a,s,group,p){
 const input=a.currentSrc||a.src;
 if(!input)return false;
 if(input.startsWith('blob:')){
  if(blob?.src===input&&blob.page===p&&blob.size===group.size)return true;
  return w.__BASAIR_V180_TEST__?.peek?.(p,'maher')===input;
 }
 try{const u=new URL(input);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&
  ['everyayah.com','www.everyayah.com'].includes(u.hostname)&&u.pathname==='/data/Maher_AlMuaiqly_64kbps/PageMp3s/Page'+String(p).padStart(3,'0')+'.mp3'}catch(_){return false}
}
function target(s,a){
 if(!s?.running||!['normal','zoom'].includes(s.scaleMode)||s.mode!=='audio'||s.specialReciter||s.exactAyahAudio||s.audioEnding||
    !a||a.seeking||a.readyState<2||!Number.isFinite(a.duration)||s.audioPage!==s.page)return null;
 const p=Number(s.page),src=a.currentSrc||a.src;
 if(cached?.p!==p||cached.src!==src||cached.duration!==a.duration||cached.g!==s.generation){
  const group=page(p);
  const ok=!!group&&reciter()==='maher'&&source(a,s,group,p)&&Math.abs(group.duration-a.duration)<.22;
  cached={p,src,duration:a.duration,g:s.generation,group:ok?group:null};
  if(ok)verified++;
 }
 if(reciter()!=='maher')return null;
 const rows=cached.group?.items;if(!rows)return null;
 const t=a.currentTime;
 let i=rows.findIndex(v=>t<v.end);
 if(i<0)i=rows.length-1;
 const q=rows[i];
 if(t<q.start)return {gap:true,page:p}; // inserted basmalah, not the next ayah
 return {s:q.s,a:q.a,page:p,f:Math.max(0,Math.min(1,(t-q.start)/Math.max(.01,q.end-q.start)))};
}
w.__BASAIR_P259_CLOCK__=Object.freeze({target,bind:(src,page,size)=>{blob={src,page,size};cached=null},status:()=>({verified,confirmedPage:cached?.group?cached.p:null,coverage:574})});
})(window,document);

/* Real static native page after Stop, with the already painted page held through
 * the renderer handoff. No continuous stack survives successful return. */
(function(w,d){
'use strict';
const key='__BASAIR_P259_STATIC_STOP__';if(w[key])return;
let job=null,finished=null;const stats={starts:0,committed:0,failed:0,page:0,rejected:''};
const snap=n=>n.getBoundingClientRect();
function clear(ok=false){
 const q=job;if(!q)return;job=null;q.el?.remove();if(q.raf)w.cancelAnimationFrame(q.raf);
 if(ok){stats.committed++;finished={r:q.r,s:q.s,p:q.p,g:q.g};}
}
function valid(q){
 return job===q&&!q.s.running&&q.s.generation===q.g&&q.r.isConnected&&q.r.classList.contains('active')&&
 q.r.hasAttribute('data-p228-skin')&&q.r.hasAttribute('data-p233-edition')&&Number(w.currentPage)===q.p&&!d.hidden;
}
function cover(q,shot){
 const view=snap(q.r);
 const el=d.createElement('div');
 el.className='p259StopCover';el.setAttribute('aria-hidden','true');el.dataset.page=String(q.p);
 el.style.cssText='position:fixed!important;z-index:10!important;overflow:hidden;contain:paint;pointer-events:none!important;';
 Object.assign(el.style,{left:view.left+'px',top:view.top+'px',width:view.width+'px',height:view.height+'px',background:w.getComputedStyle(q.r).backgroundColor});
 const skin=shot.el.querySelector(':scope>.p228V4NativeSurface');
 const images=skin?.complete&&skin.naturalWidth?shot.el.querySelectorAll(':scope>.p228V4NativeSurface,:scope>.p233EditionTrim'):[shot.el.querySelector(':scope>.r33PrintImage')];
 for(const img of images){
  if(!img)continue;
  const css=w.getComputedStyle(img),b=snap(img);
  if(!img.complete||!img.naturalWidth||img.classList.contains('p233EditionTrim')&&css.visibility!=='visible'||b.width<1||b.height<1)continue;
  const c=d.createElement('canvas'),density=Math.min(w.devicePixelRatio||1,2,Math.sqrt(1250000/(b.width*b.height)));
  c.width=Math.max(1,Math.round(b.width*density));c.height=Math.max(1,Math.round(b.height*density));
  try{
   const ctx=c.getContext('2d'),k=css.objectFit==='contain'?Math.min(c.width/img.naturalWidth,c.height/img.naturalHeight):null;
   const iw=k===null?c.width:img.naturalWidth*k,ih=k===null?c.height:img.naturalHeight*k;
   ctx.drawImage(img,(c.width-iw)/2,(c.height-ih)/2,iw,ih);
  }catch(_){continue}
  c.style.cssText='position:absolute!important;display:block!important;max-width:none!important;max-height:none!important;';
  Object.assign(c.style,{left:b.left-view.left+'px',top:b.top-view.top+'px',width:b.width+'px',height:b.height+'px',filter:css.filter,opacity:css.opacity,clipPath:css.clipPath});
  const mask=css.maskImage||css.webkitMaskImage;
  if(mask&&mask!=='none'){c.style.maskImage=mask;c.style.maskSize=css.maskSize;c.style.maskRepeat=css.maskRepeat;c.style.maskPosition=css.maskPosition;}
  el.append(c);
 }
 if(!el.firstChild)return null;
 q.r.append(el);return el;
}
function toStatic(r,s,shot,native){
 if(job)clear();
 const show=typeof w.renderLocalPage==='function'?w.renderLocalPage:w.openPage;
 if(!s||s.running||!shot?.el?.isConnected||typeof show!=='function'){stats.rejected='scope';return false;}
 const q=job={r,s,g:s.generation,p:shot.p,top:shot.top,native,el:null,at:performance.now(),raf:0,paint:0,sequenceAt:0};
  stats.starts++;stats.page=q.p;
 // The enclosing stock stop() marks printStaticHeld only after
 // freezeAfterStop returns. Don't release that owner early.
 Promise.resolve().then(()=>{
  if(!valid(q)||!s.printStaticHeld){stats.rejected='handoff';clear();return}
  q.el=cover(q,shot);
  if(!q.el){stats.rejected='snapshot';stats.failed++;clear();return}
  const c=w.__BASAIR_B345_SEQUENCE__;
  try{if(!c.releaseStaticPrint()){stats.failed++;clear();return}
   w.readerMode='page';w.pageBusy=false;w.currentPage=q.p;
   show.call(w,q.p,null);
  }catch(_){stats.failed++;clear();return}
  function tick(t){
   q.raf=0;if(!valid(q)){clear();return}
   const img=r.querySelector('.localPageStage>img[data-mushaf-page="'+q.p+'"]');
   const painted=img?.parentElement?.querySelector(':scope>.p228V4NativeSurface,:scope>.p234VerifiedPage');
   if(painted?.complete&&painted.naturalWidth&&snap(painted).height>0){
    if(!q.paint){
     const here=native.get.call(r),desired=here+snap(painted).top-snap(r).top-q.top;
     const bound=Math.max(0,r.scrollHeight-r.clientHeight);native.set.call(r,Math.max(0,Math.min(bound,desired)));
     w.currentPage=q.p;d.getElementById('readerPageInput').value=q.p;w.localStorage.setItem('basair:lastPage',String(q.p));
    }
    if(++q.paint>=2){clear(true);return}
   }
   if(t-q.at>2800){stats.failed++;clear();return}
   q.raf=w.requestAnimationFrame(tick);
  }
  q.raf=w.requestAnimationFrame(tick);
 });
 return true;
}
w[key]=Object.freeze({toStatic,owns:(p)=>!!job&&valid(job)&&job.p===Number(p)||!!finished&&finished.p===Number(p)&&!finished.s.running&&finished.s.generation===finished.g&&finished.r.isConnected&&finished.r.hasAttribute('data-p233-edition')&&Number(w.currentPage)===finished.p,status:()=>({...stats,active:job?.p??null})});
})(window,document);

/* Remember only a real, stationary tap on a currently displayed ayah. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P377_START__||w.__BASAIR_P376_PILOT__!==true)return;
let down=null,seed=null;
const E=id=>d.getElementById(id);
function view(){
 const r=E('mushafReader');
 if(!r?.classList.contains('active')||!d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')||d.hidden)return null;
 const v=E('printEditionViewport');
 const box=v?.matches('[data-b313-active="1"]')&&v.getBoundingClientRect().width>50?v:r;
 const stage=box.querySelector('#mushafText.localRasterPage .localPageStage');
 const img=stage?.querySelector(':scope>img[data-mushaf-page]');
 if(!img?.complete||img.naturalWidth<100||stage.querySelector('.pageDownloadPlaceholder'))return null;
 const p=+img.dataset.mushafPage;
 if(!Number.isInteger(p)||p<1||p>604)return null;
 const ed=d.body.getAttribute('data-v144-print')||'original';
 return ['original','muallam'].includes(ed)?{p,stage,box,ed}:null;
}
function verseIn(p,s,a){
 const range=w.BASAIR_PAGE_RANGES?.[p-1];
 const verse=w.LOCAL_QURAN?.[s-1]?.ayahs?.[a-1];
 return !!range&&!!verse&&Number(verse.g)>=Number(range[0])&&Number(verse.g)<=Number(range[1]);
}
function point(ev){
 const v=view(),t=ev.target;
 if(!v||w.__BASAIR_B345_SEQUENCE__?.state?.running||!t?.closest?.('.localPageStage')||t.closest('button,select,input,a'))return null;
 const b=v.box.getBoundingClientRect();
 if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)return null;
 const nodes=[...v.stage.querySelectorAll('.ayahHit[data-s][data-selectayah]')].filter(n=>{
  const b=n.getBoundingClientRect();return b.width>2&&b.height>2&&ev.clientX>=b.left&&ev.clientX<=b.right&&ev.clientY>=b.top&&ev.clientY<=b.bottom&&w.getComputedStyle(n).visibility!=='hidden';
 });
 const exact=nodes.filter(n=>n.classList.contains('p228ExactAyahHit'));
 const hits=exact.length?exact:nodes,ids=new Set(hits.map(n=>n.dataset.s+':'+n.dataset.selectayah));
 if(ids.size!==1)return null;
 const n=hits[0],s=+n.dataset.s,a=+n.dataset.selectayah;
 if(!Number.isInteger(s)||!Number.isInteger(a)||s<1||s>114||a<1||a>286||!verseIn(v.p,s,a))return null;
 return {...v,s,a};
}
w.addEventListener('pointerdown',e=>{
 if(!e.isTrusted)return;
 const q=point(e);
 down=q?{q,x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()}:null;
},{capture:true,passive:true});
w.addEventListener('pointerup',e=>{
 const f=down;down=null;
 if(!e.isTrusted||!f||f.id!==e.pointerId||performance.now()-f.t>450||Math.hypot(f.x-e.clientX,f.y-e.clientY)>10)return;
 const q=point(e);
 if(q&&q.stage===f.q.stage&&q.s===f.q.s&&q.a===f.q.a)seed=q;
},{capture:true,passive:true});
w.addEventListener('pointercancel',()=>{down=null},{capture:true,passive:true});
w.__BASAIR_P377_START__=Object.freeze({verseIn,peek:()=>{
 const q=view();return seed&&q?.p===seed.p&&q.stage===seed.stage&&q.ed===seed.ed?{p:q.p,s:seed.s,a:seed.a}:null;
},clear:()=>{seed=null}});
})(window,document);

/* Use the shared line-placement controller for zoomed print, but retain the
 * app's decoded-image swap and horizontal touch behavior. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P377_ZOOM__||w.__BASAIR_P376_PILOT__!==true)return;
let pilot=null,gestured=0,wheelUntil=0,pending=null,request=0,bridge=null,preview=null,silent=null;
const prints=['original','blue','tajwid'];
const E=id=>d.getElementById(id);
const stats={moves:0,holds:0,claims:0,resets:0,bridges:0};
const validNum=(x,min,max)=>Number.isInteger(Number(x))&&+x>=min&&+x<=max;
function cue(s,a){
 if(s.exactAyahAudio&&Number(s.exactAyahPage)===s.page)return {s:s.exactAyahSurah,a:s.exactAyah,f:Number(a.duration)>0?a.currentTime/a.duration:null};
 const verified=w.__BASAIR_P259_CLOCK__?.target(s,a);
 if(verified?.gap)return null;
 if(verified?.page===s.page)return verified;
 if(s.rasterTimedFollow&&s.rasterTimelineReady&&Number(s.rasterTimelinePage)===s.page)
  return {s:s.rasterFollowSurah,a:s.rasterFollowAyah,f:s.rasterFollowFraction};
 return null;
}
function stamp(s,a){return [s.generation,s.page,s.exactPlaybackToken,a.currentSrc].join('|');}
function g(b){return b&&b.width>1&&b.height>1;}
function dropPreview(){
 const q=preview;preview=null;
 if(!q)return;q.node?.remove();if(q.url)URL.revokeObjectURL(q.url);
}
async function warmNext(v,stage,s,edition){
 if(!v||!stage||s.page>=604||!prints.includes(edition)||!s.running||s.specialReciter||
    +stage.querySelector(':scope>img[data-mushaf-page]')?.dataset.mushafPage!==s.page)return;
 const r=E('mushafReader'),p=s.page+1,generation=s.generation,newPrint=edition==='original'&&r.hasAttribute('data-p233-edition');
 const theme=newPrint?(localStorage.getItem('basair:p243:frame-color:v1')||'original'):'original';
 if(theme!=='original'){dropPreview();return;}
 const box0=stage.getBoundingClientRect();
 if(preview?.p===p&&preview.g===generation&&preview.kind===newPrint&&preview.edition===edition&&Math.abs(preview.width-box0.width)<1&&
  (!preview.retryAt||preview.retryAt>performance.now()))return;
 dropPreview();
 // Use only a preview whose palette and exact signed/source artwork match.
 // Non-default tint continues via the same-edition outgoing bridge.
 const layer=stage.querySelector(newPrint?':scope>.p228V4NativeSurface':edition==='tajwid'?':scope>.rc18TajwidRaster':':scope>img[data-mushaf-page]');
 const b=stage.getBoundingClientRect();
 if(!layer?.complete||!layer.naturalWidth||!g(b))return;
 const q={p,g:generation,kind:newPrint,edition,v,width:b.width,retryAt:0};preview=q;
 const current=()=>preview===q&&s.running&&s.generation===generation&&s.page===p-1&&s.scaleMode==='zoom'&&edition===s.printEditionAtStart&&newPrint===(edition==='original'&&r.hasAttribute('data-p233-edition'));
 try{
  let src;
  if(newPrint){
   const art=await w.__BASAIR_P228_V4_LIFECYCLE__?.upcomingArt(p,current);
   if(!current())return;if(!art){q.retryAt=performance.now()+3500;return;}
   q.url=src=URL.createObjectURL(art);
  }else if(edition==='tajwid'){
   src=await w.__BASAIR_OPTIONAL_PRINT__.page(p);if(!src)return;
  }else{
   src=await w.__BASAIR_PRINT_BRIDGE__?.resolvePage(p);
   if(!current())return;if(typeof src!=='string'){q.retryAt=performance.now()+3500;return;}
  }
  const img=d.createElement('img');img.alt='';img.src=src;
  await img.decode();
  if(!current()||!img.naturalWidth)return;
  const box=stage.getBoundingClientRect(),sty=getComputedStyle(layer);
  const node=d.createElement('div');node.className='p381NextZoom';node.setAttribute('aria-hidden','true');
  node.style.cssText='position:relative!important;display:block!important;flex:none!important;pointer-events:none!important;overflow:hidden!important;padding:0!important;margin:0 auto!important;';
  node.style.setProperty('width',box.width+'px','important');node.style.setProperty('height',box.height+'px','important');
  Object.assign(img.style,{display:'block',height:'100%',width:'100%',objectFit:sty.objectFit,objectPosition:sty.objectPosition,filter:sty.filter});
  const old=v.scrollTop,left=v.scrollLeft;
  node.append(img);v.append(node);v.scrollTop=old;v.scrollLeft=left;q.node=node;
 }catch(_){if(current()){if(q.url)URL.revokeObjectURL(q.url);q.url=null;q.retryAt=performance.now()+3500;}}
}
function removeBridge(preserve=true){
 const q=bridge;if(!q)return;bridge=null;
 const y=q.v.scrollTop,span=q.node.getBoundingClientRect().height;
 q.node.remove();q.v.removeAttribute('data-p381-continuous-zoom');
 if(preserve)q.v.scrollTop=Math.max(0,y-span);
}
function bridging(v,p){return !!(bridge?.v===v&&bridge.to===Number(p)&&bridge.node.isConnected)}
function beforeTurn(s,to){
 const v=E('printEditionViewport'),root=E('mushafPage'),r=E('mushafReader');
 if(!v||root?.parentElement!==v||to!==s.page+1||!prints.includes(s.printEditionAtStart)||s.specialReciter||s.scaleMode!=='zoom'||!s.running)return false;
 if(bridge)removeBridge(true);
 const stage=root.querySelector('.localPageStage'),stageBox=stage?.getBoundingClientRect(),rootBox=root.getBoundingClientRect();
 const isNew=s.printEditionAtStart==='original'&&r?.hasAttribute('data-p233-edition'),classNames=isNew?['.p228V4NativeSurface','.p233EditionTrim']:s.printEditionAtStart==='tajwid'?['.rc18TajwidRaster']:['img[data-mushaf-page]'];
 if(!g(stageBox)||Number(stage.querySelector(':scope>img[data-mushaf-page]')?.dataset.mushafPage)!==s.page)return false;
 const image=stage.querySelector(':scope>'+classNames[0]);
 if(!image?.complete||!image.naturalWidth)return false;
 // Capture only decoded artwork of the outgoing edition. No loading shell,
 // hit targets, ids, or old verse highlight is duplicated.
 const node=d.createElement('div'),size=stageBox.height;
 node.setAttribute('aria-hidden','true');node.className='p381OutgoingZoom';
 node.style.cssText='position:relative!important;display:block!important;flex:none!important;pointer-events:none!important;overflow:hidden!important;box-sizing:border-box!important;padding:0!important;margin:0 auto!important;';
 node.style.setProperty('width',rootBox.width+'px','important');node.style.setProperty('height',size+'px','important');
 node.style.background=getComputedStyle(root).backgroundColor;
 for(const sel of classNames){
  const layer=stage.querySelector(':scope>'+sel),b=layer?.getBoundingClientRect();
  if(!g(b)||!layer.complete||!layer.naturalWidth)continue;
  const style=getComputedStyle(layer);
  if(style.visibility!=='visible'||style.display==='none'||+style.opacity===0)continue;
  const canvas=d.createElement('canvas');canvas.width=layer.naturalWidth;canvas.height=layer.naturalHeight;
  try{canvas.getContext('2d').drawImage(layer,0,0);}catch(_){continue;}
  Object.assign(canvas.style,{position:'absolute',left:(b.left-rootBox.left)+'px',top:(b.top-stageBox.top)+'px',width:b.width+'px',height:b.height+'px',display:'block',objectFit:style.objectFit,objectPosition:style.objectPosition,opacity:style.opacity,filter:style.filter,clipPath:style.clipPath,maskImage:style.maskImage});
  node.append(canvas);
 }
 if(!node.children.length)return false;
 const y=v.scrollTop,x=v.scrollLeft;
 v.setAttribute('data-p381-continuous-zoom','');
 v.insertBefore(node,root);dropPreview();v.scrollTop=y;v.scrollLeft=x;
 bridge={v,node,to,gen:s.generation,span:size};
 stats.bridges++;
 return true;
}
function tidy(s,v){
 if(!bridge)return;
 if(!s?.running||s.generation!==bridge.gen||s.scaleMode!=='zoom'||bridge.v!==v||s.page!==bridge.to||!prints.includes(s.printEditionAtStart)){removeBridge(true);return;}
 if(v.scrollTop>=bridge.node.offsetHeight+Math.min(180,v.clientHeight*.31))removeBridge(true);
}
const css=d.createElement('style');
css.textContent='#printEditionViewport[data-p381-continuous-zoom]{overflow-anchor:none!important;scroll-behavior:auto!important}'+
 'body:has(#mushafReader:not([data-p233-edition])) #printEditionViewport[data-p381-line-active] .localPageStage:has(svg.p316Shade[data-recitation-verse] rect) :is(.b441FollowHit,.bq972-shade-hold,.bq963-fallback,.bq942-guide,.p257OutgoingShade,.p258SteadyShade){display:none!important}';
d.head.append(css);
function run(v,stage,s,edition,gesture){
 tidy(s,v);
 if(s?.running&&(s.mode==='audio'||s.mode==='silent'))void warmNext(v,stage,s,edition);
 if(!v||!stage||!prints.includes(edition)||!s?.running||!['audio','silent'].includes(s.mode)||s.scaleMode!=='zoom'||s.specialReciter||d.hidden){v?.removeAttribute('data-p381-line-active');return null;}
 v.toggleAttribute('data-p381-line-active',s.mode==='audio');
 const a=E('tilawaAudio'),p=Number(s.page),img=stage.querySelector(':scope>img[data-mushaf-page]');
 const reader=E('mushafReader'),isNew=edition==='original'&&reader?.hasAttribute('data-p233-edition')&&reader?.hasAttribute('data-p228-skin');
 const face=isNew?stage.querySelector(':scope>.p228V4NativeSurface'):edition==='tajwid'?stage.querySelector(':scope>.rc18TajwidRaster[data-page="'+p+'"]'):img;
 const ready=!!(face?.complete&&face.naturalWidth&&+img?.dataset.mushafPage===p&&g(face.getBoundingClientRect()));
 if(s.mode==='silent'){
  if(!ready||s.paused||s.surfaceBusy||s.userScrolling||gesture||performance.now()<gestured||
    s.manualHoldPage===p&&performance.now()<s.manualHoldUntil){silent=null;return true;}
  const at=performance.now(),y=v.scrollTop,vr=v.getBoundingClientRect(),sr=stage.getBoundingClientRect(),
   top=sr.top-vr.top-v.clientTop+y,span=sr.height,lead=Math.min(span*.17,v.clientHeight*.33),progress=Math.max(0,Math.min(1,Number(s.progress)||0));
  if(!silent||silent.v!==v||silent.gen!==s.generation)silent={v,gen:s.generation,t:at-16,carry:0};
  const dt=Math.max(1,Math.min(34,at-silent.t));silent.t=at;
  const target=Math.max(0,Math.min(v.scrollHeight-v.clientHeight,top+span*progress-lead));
  const diff=target-y;
  if(diff>=1){
   const cap=Math.min(16,dt*Math.min(.83,Math.max(.07,diff*.018)))+silent.carry;
   const n=Math.min(diff,Math.floor(cap));silent.carry=cap-Math.floor(cap);
   if(n>=1){v.scrollTop=y+n;stats.moves++;}
  }else silent.carry=0;
  return true;
 }
 silent=null;
 if(!ready||!a?.currentSrc||a.src!==a.currentSrc||a.readyState<2||a.ended||a.seeking||+s.audioPage!==p||s.audioEnding||s.surfaceBusy){stats.holds++;return true;}
 if(!pilot||pilot.v!==v||pilot.page!==p||pilot.gen!==s.generation){
  pilot={v,page:p,gen:s.generation,core:w.__BASAIR_P376_CORE__.create(),last:null};stats.claims++;
 }
 const t=performance.now(),y=v.scrollTop;
 const {top:origin,height}=w.__BASAIR_P376_CORE__.viewport(v);
 const liveStamp=stamp(s,a),z=cue(s,a);
 const chosen=pending&&pending.gen===s.generation&&pending.page===p&&pending.token===s.exactPlaybackToken&&Number(z?.s)===pending.s&&Number(z?.a)===pending.a;
 if(chosen&&pilot.last!==liveStamp){pilot.core.seek(p,s.generation,++request,true);pending=null;}
 let verse=null;
 if(!z||!validNum(z.s,1,114)||!validNum(z.a,1,286)){stats.holds++;return true;}
 const hit='.ayahHit[data-s="'+z.s+'"][data-selectayah="'+z.a+'"]';
 const nodes=edition==='tajwid'?[...stage.querySelectorAll('svg.p316Shade[data-recitation-verse="'+z.s+':'+z.a+'"] rect:not([data-word])')]:[...stage.querySelectorAll(isNew?'.p228ExactAyahHit'+hit:hit)];
 const boxes=nodes.map(n=>n.getBoundingClientRect()).filter(g).sort((a,b)=>a.top-b.top);
 if(boxes.length){
  const local=b=>b+y-origin;
  let top=local(boxes[0].top),bottom=local(Math.max(...boxes.map(b=>b.bottom)));
  const sizes=boxes.map(b=>b.height).sort((a,b)=>a-b),line=sizes[sizes.length>>1];
  let flow=null;
  if(Number.isFinite(z.f)){
   // Multiline ayahs larger than the viewport cannot fit simultaneously.
   // Move only within the current ayah from its own confirmed clock.
   const rows=boxes.filter((b,i)=>!i||b.top>boxes[i-1].top+Math.min(b.height,boxes[i-1].height)*.48);
   const i=Math.min(rows.length-1,Math.max(0,Math.floor(z.f*rows.length))),band=rows[i];
   const phase=Math.max(0,Math.min(1,z.f*rows.length-i)),prior=local(rows[i-1]?.top??band.top-line);
   top=local(band.top);bottom=local(band.bottom);
   flow={cursor:prior+(top-prior)*phase,liveTop:top,liveBottom:bottom};
  }
  verse={page:p,transport:a.currentSrc,key:z.s+':'+z.a,top,bottom,line,flow,f:Number.isFinite(z.f)?z.f:null,verified:true};
 }
 if(!verse&&edition!=='tajwid'){stats.holds++;return true;}
 const manual=gesture||s.userScrolling||t<gestured;
 const motion=pilot.core.step({epoch:s.generation,initial:p,page:p,t,mediaPage:p,transport:a.currentSrc,
  mediaReady:true,face:{page:p,ready:true,top:stage.getBoundingClientRect().top+y-origin},y,height,maxY:Math.max(0,v.scrollHeight-v.clientHeight),
  paused:s.paused||a.paused,manual:s.manualHoldPage===p&&t<s.manualHoldUntil||manual,manualActivity:v.getAttribute('data-r68-manual-scroll')==='dragging'||t<wheelUntil,verse,fallbackY:edition==='tajwid'&&!verse?stage.getBoundingClientRect().top+y-origin+stage.offsetHeight*Math.max(0,Math.min(1,s.progress)) - Math.min(height*.28,stage.offsetHeight*.16):null});
 pilot.last=liveStamp;
 if(motion.action==='move'){v.scrollTop=motion.y;stats.moves++;}
 return true;
}
function drag(e){if(e.target?.closest('#printEditionViewport')&&!e.target.closest('button,a,input,select')){gestured=performance.now()+550;if(e.type==='wheel')wheelUntil=gestured;}}
w.addEventListener('touchmove',drag,{passive:true,capture:true});
w.addEventListener('wheel',drag,{passive:true,capture:true});
w.addEventListener('pagehide',()=>{pilot=null;dropPreview();removeBridge(false)});
new MutationObserver(()=>{const v=E('printEditionViewport'),s=w.__BASAIR_B345_SEQUENCE__?.state;if(!s?.running||s.scaleMode!=='zoom'){v?.removeAttribute('data-p381-line-active');dropPreview();tidy(s,v);}}).observe(d.body,{attributes:true,attributeFilter:['class','data-b345-sequence-surface']});
w.__BASAIR_P377_ZOOM__=Object.freeze({run,beforeTurn,bridging,selected(s,x){pending={gen:s.generation,page:s.page,token:s.exactPlaybackToken,s:+x.s,a:+x.a};},status:()=>({...stats,page:pilot?.page??null})});
})(window,document);

/* B345 owns the silent page clock and calls this once with its absolute target. */
((w,d)=>{
 'use strict';
 let current=null;
 const stats={moves:0,peak:0,anchored:0,corrected:0};
 function clear(){
  current?.sc.removeAttribute('data-p382-digital-silent');
  current=null;
 }
 const box=n=>{
  const r=n?.getBoundingClientRect();
  return r?.width>1&&r.height>1?r:null;
 };
 function guidance(sc,s,y){
  const p=+s.page,card=s.scaleMode==='zoom'?
   sc.querySelector('#b274LargeTextHost .b345ZoomPage[data-b345-page="'+p+'"],.b345ZoomPage[data-b345-page="'+p+'"]'):
   sc.querySelector('#b345NormalStack > .b345ExactPage[data-b345-page="'+p+'"][data-b345-ready="1"]');
  const painter=w.__BASAIR_R93_FOLLOW_HIGHLIGHT__;
  const key=painter?.status()?.key||'';
  if(!card||!key.startsWith(p+':'))return null;
  const [,,ay]=key.split(':'),su=key.split(':')[1];
  const id='[data-s="'+su+'"][data-selectayah="'+ay+'"]';
  const active=card.querySelector('.b441FollowWord'+id);
  const groups=new Set([...card.querySelectorAll('.b441FollowAyah'+id)].map(n=>n.closest('.exactLine,.b345ZoomLine')||n));
  const bounds=[...groups].map(box).filter(Boolean).sort((a,b)=>a.top-b.top);
  if(!bounds.length)return null;
  const v=w.__BASAIR_P376_CORE__.viewport(sc);
  if(!(v.height>40))return null;
  const rows=bounds.filter((r,i)=>!i||r.top>bounds[i-1].top+Math.min(r.height,bounds[i-1].height)*.52);
  let top=rows[0].top,bottom=Math.max(...bounds.map(b=>b.bottom));
  const sizes=rows.map(r=>r.height).sort((a,b)=>a-b);
  const pitch=rows.slice(1).map((r,i)=>r.top-rows[i].top).sort((a,b)=>a-b);
  const line=Math.max(9,pitch.length?pitch[pitch.length>>1]:sizes[sizes.length>>1]*1.06);
  const activeBox=box(active?.closest('.exactLine,.b345ZoomLine')||active);
  if(bottom-top+line*2>v.height*.94&&activeBox){
   top=activeBox.top;bottom=activeBox.bottom;
  }
  const reserve=Math.min(1.75*line,v.height*.50,Math.max(0,v.height-(bottom-top)-4));
  if(!(bottom>top))return null;
  return {key,hidden:top<v.top+2,high:y+top-v.top-reserve,low:y+bottom-v.top-v.height+4,margin:top-v.top};
 }
 function place(sc,s,target){
  if(!s?.running||s.mode!=='silent'||!d.body.classList.contains('stableDigital')||!sc||!Number.isFinite(target))return null;
  if(d.hidden||s.paused||s.userScrolling||s.surfaceBusy)return sc.scrollTop;
  const at=performance.now(),y=sc.scrollTop;
  if(!current||current.sc!==sc||current.g!==s.generation){
   clear();current={sc,g:s.generation,at:at-16,carry:0,atPaint:0,fix:null,band:null};
   sc.setAttribute('data-p382-digital-silent','');
  }
  const dt=Math.max(0,Math.min(34,at-current.at));current.at=at;
  if(at-current.atPaint>=34||current.page!==s.page){
   current.atPaint=at;current.page=s.page;
   // Read from the same silent-page clock / focus painter. Don't infer the
   // active verse from the scroll offset (that would create a feedback loop).
   w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.refresh?.();
  }
  const g=guidance(sc,s,y);current.band=g;
  if(!g){
   current.fix=null;current.carry=0;return y;
  }
  stats.anchored++;
  if(current.fix!==g.key)current.fix=null;
  if(g.hidden&&g.high<y-1)current.fix=g.key;
  const bottom=Math.max(0,sc.scrollHeight-sc.clientHeight);
  // Never push the highlighted line through the header just to reach a
  // page-clock position. Allow only a measured, eased recovery from a clip.
  let goal=Math.max(0,Math.min(bottom,g.high,Math.max(g.low,target)));
  if(!current.fix)goal=Math.max(y,goal);
  if(goal>=y-1)current.fix=null;
  const diff=goal-y;
  if(Math.abs(diff)<1){current.carry=0;return y;}
  const budget=Math.min(16,dt*Math.min(.95,Math.max(.075,Math.abs(diff)*.02)))+current.carry;
  const step=Math.min(Math.abs(diff),Math.floor(budget));
  current.carry=budget-Math.floor(budget);
  if(step>=1){
   stats.moves++;stats.peak=Math.max(stats.peak,step);
   if(diff<0)stats.corrected++;
   sc.scrollTop=y+Math.sign(diff)*step;
  }
  return sc.scrollTop;
 }
 const style=d.createElement('style');style.textContent='[data-p382-digital-silent]{overflow-anchor:none!important;scroll-behavior:auto!important}';d.head.append(style);
 new MutationObserver(()=>{const s=w.__BASAIR_B345_SEQUENCE__?.state;
  if(!s?.running||s.mode!=='silent'||!d.body.classList.contains('stableDigital'))clear();
 }).observe(d.body,{attributes:true,attributeFilter:['class','data-b345-sequence-surface']});
 w.addEventListener('pagehide',clear);
 w.__BASAIR_P382_SILENT__=Object.freeze({place,clear,status:()=>({...stats,margin:current?.band?.margin??null,key:current?.band?.key??null})});
})(window,document);
