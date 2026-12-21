/* Pace native B345 handoffs on the already decoded stock/colored page rail.
 * No new movement loop, audio source, drawn ayah, timer, or page selection. */
((w,d)=>{
 'use strict';
 const key='__BASAIR_P402_PRINT_RAIL__',prior=w.__BASAIR_P382_SILENT__;
 if(w[key]||typeof prior?.place!=='function')return;
 const editions=['original','blue','tajwid'],stats={boundaries:0,verseTurns:0,steps:0,holds:0,stockBounds:0,stockStarts:0,stockRecoveries:0};
 let q=null,explicitSeek=null,tapGuard=null,guard=null,ownedWrite=0,arrival=null,silent=null;
 const sheet=d.createElement('style');
 sheet.textContent=`body.reader-active:not(.stableDigital)[data-b345-sequence-surface="normal"] #mushafReader[data-p403-stock]:not([data-p233-edition],[data-p228-skin]),
 body.reader-active:not(.stableDigital)[data-b345-sequence-surface="normal"] #mushafReader[data-p403-stock]:not([data-p233-edition],[data-p228-skin]) #b345NormalStack{overflow-anchor:none!important;scroll-snap-type:none!important}`;
 sheet.textContent+=`
 body.reader-active:not(.stableDigital)[data-b345-sequence-surface="normal"] #mushafReader[data-p410-silent-rail],
 body.reader-active:not(.stableDigital)[data-b345-sequence-surface="normal"] #mushafReader[data-p410-silent-rail] #b345NormalStack{overflow-anchor:none!important;scroll-snap-type:none!important}
 `;
 d.head.append(sheet);
 let stockHost=null;
 function scopeStock(r){
  if(stockHost===r)return;
  stockHost?.removeAttribute('data-p403-stock');stockHost=r||null;
  stockHost?.setAttribute('data-p403-stock','');
 }
 function own(write){ownedWrite++;try{return write()}finally{ownedWrite--}}
 function scopeLegacy(r,s){
  if(guard&&(!r||guard.r!==r||guard.s!==s||guard.g!==s.generation)){
   const k=guard;guard=null;
   if(Object.getOwnPropertyDescriptor(k.r,'scrollTop')?.set===k.set){
    if(k.prior)Object.defineProperty(k.r,'scrollTop',k.prior);else delete k.r.scrollTop;
   }
  }
  if(!r||guard)return;
  const prior=Object.getOwnPropertyDescriptor(r,'scrollTop');
  if(prior&&!prior.configurable)return;
  let x=prior;
  if(!x){for(let p=Object.getPrototypeOf(r);p&&!x;p=Object.getPrototypeOf(p))x=Object.getOwnPropertyDescriptor(p,'scrollTop')}
  if(!x?.get||!x.set)return;
  const k={r,s,g:s.generation,prior,set:null};
  k.set=function(to){
   const delta=Number(to)-x.get.call(this),a=d.getElementById('tilawaAudio');
   // Bundled P342 still paints the ayah. Its small backward correction
   // must not compete with the stock rail during automatic playback.
   const seek=a?.seeking||explicitSeek?.state===s&&explicitSeek.p===s.page&&explicitSeek.until>time();
   if(guard===k&&s.running&&s.generation===k.g&&s.scaleMode==='normal'&&s.mode==='audio'&&
      s.printEditionAtStart==='original'&&!s.paused&&!s.userScrolling&&!s.specialReciter&&!s.surfaceBusy&&
      !s.p342BoundaryCommit&&!seek&&!(s.manualHoldPage===s.page&&time()<s.manualHoldUntil)&&
      !d.hidden&&r.matches('#mushafReader.active:not([data-p233-edition],[data-p228-skin])')&&
      !d.body.classList.contains('stableDigital')&&!ownedWrite&&delta<-.5&&delta>=-8.05){
    stats.legacyBackBlocks=(stats.legacyBackBlocks||0)+1;return
   }
   return x.set.call(this,to)
  };
  try{Object.defineProperty(r,'scrollTop',{configurable:true,get:x.get,set:k.set});guard=k}catch(_){}
 }
 function stockRange(r,n,y){
  const b=n.getBoundingClientRect(),v=r.getBoundingClientRect();
  if(!Number.isFinite(b.top)||!(b.height>40&&v.height>40))return null;
  const head=Math.max(0,y+b.top-v.top);
  const next=n.nextElementSibling,edge=y+(next?.getBoundingClientRect().top??(b.bottom+2))-v.top;
  const max=Math.max(0,r.scrollHeight-r.clientHeight);
  return {head:Math.min(max,head),tail:Math.min(max,head+b.height+(edge-head>=b.height-2&&edge-head<b.height+16?Math.max(0,edge-head-b.height):2)),height:b.height};
 }
 const time=()=>w.performance.now();
 const card=(r,s)=>r.querySelector('#b345NormalStack>.r33PrintShell[data-b345-ready="1"][data-print-edition="'+s.printEditionAtStart+'"][data-r33-print-page="'+s.page+'"]');
 const ready=c=>{const i=c?.querySelector(':scope>.r33PrintImage');return i?.complete&&i.naturalWidth>0&&i.naturalHeight>0};
 const reduced=()=>w.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function delegate(r,s,wanted){return prior.place.call(prior,r,s,wanted)}
 // Protect a user-selected, verified raster line on the very first write.
 // No media seeks, new animation or changes to normal automatic page turns.
 function tapCeiling(r,s,wanted){
  if(!s?.running||s.scaleMode!=='normal'||s.userScrolling||s.surfaceBusy||d.hidden||
     !r?.matches('#mushafReader.active')||!d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)')){
   tapGuard=null;return wanted;
  }
  const k=Number(s.printRetargets)||0,p=+s.page,t=time();
  const same=tapGuard?.r===r&&tapGuard.g===s.generation&&tapGuard.p===p&&tapGuard.k===k;
  if(k&&s.lastReason==='print-ayah-retarget'&&!same){
   const su=Number(w.selectedSurah),ay=Number(w.selectedTilawaAyah);
   if(Number.isInteger(su)&&su>=1&&su<=114&&Number.isInteger(ay)&&ay>=1&&ay<=286)
    tapGuard={r,g:s.generation,p,k,su,ay,until:t+2000};
  }
  const a=tapGuard;
  const exact=!!a&&s.mode==='audio'&&s.exactAyahAudio&&+s.exactAyahPage===p&&
    +s.exactAyahSurah===a.su&&+s.exactAyah===a.ay;
  if(!a||a.r!==r||a.g!==s.generation||a.p!==p||a.k!==k||t>=a.until&&!exact||
     Number(w.selectedSurah)!==a.su||Number(w.selectedTilawaAyah)!==a.ay)return wanted;
  const c=card(r,s);
  if(!ready(c))return wanted;
  const suffix='[data-s="'+a.su+'"][data-selectayah="'+a.ay+'"]';
  const proven=[...c.querySelectorAll('.p228ExactAyahHit'+suffix)];
  const hit=proven.length?proven:(s.printEditionAtStart==='original'&&!r.hasAttribute('data-p228-skin')?[...c.querySelectorAll('.ayahHit'+suffix)]:[]);
  const rows=hit.map(n=>n.getBoundingClientRect()).filter(b=>b.width>1&&b.height>1);
  const api=w.__BASAIR_P387_READING_LINE__,v=r.getBoundingClientRect();
  if(!rows.length||!api||v.height<100)return wanted;
  const row=rows.reduce((x,y)=>x.top<=y.top?x:y);
  const edge=api.sticky(r,v,row)?.bottom??v.top;
  const pad=Math.min(42,Math.max(14,row.height*1.18),(v.bottom-edge)*.18);
  const ceiling=Math.max(0,r.scrollTop+row.top-edge-pad);
  if(Number.isFinite(ceiling)&&wanted>ceiling){stats.tapBounds=(stats.tapBounds||0)+1;return ceiling}
  return wanted;
 }
 // Keep the opening line in the reading area without snapping the viewport.
 function easeSelection(r,s){
  const a=tapGuard,t=time(),p=+s.page,k=Number(s.printRetargets)||0;
  if(!a||a.r!==r||a.g!==s.generation||a.p!==p||a.k!==k||
     s.printEditionAtStart!=='original'||s.mode!=='audio'||s.paused||s.userScrolling||
     (s.manualHoldPage===p&&t<s.manualHoldUntil)||s.p342BoundaryCommit||s.specialReciter||
     Number(w.selectedSurah)!==a.su||Number(w.selectedTilawaAyah)!==a.ay){arrival=null;return null}
  const exact=s.exactAyahAudio&&+s.exactAyahPage===p&&+s.exactAyahSurah===a.su&&+s.exactAyah===a.ay;
  if(!exact&&t>=a.until){arrival=null;return null}
  const c=card(r,s),api=w.__BASAIR_P387_READING_LINE__;
  if(!ready(c)||!api)return null;
  const selector='[data-s="'+a.su+'"][data-selectayah="'+a.ay+'"]';
  const node=c.querySelector('.p228ExactAyahHit'+selector);
  const hits=[...c.querySelectorAll((node?'.p228ExactAyahHit':'.ayahHit')+selector)];
  const rows=hits.map(n=>n.getBoundingClientRect()).filter(b=>b.width>1&&b.height>1);
  const v=r.getBoundingClientRect();
  if(!rows.length||v.height<100)return null;
  const row=rows.reduce((x,y)=>x.top<=y.top?x:y);
  const y=r.scrollTop,top=api.sticky(r,v,row)?.bottom??v.top;
  const dock=d.getElementById('mushafDock')?.getBoundingClientRect();
  const bottom=dock?.height>1&&dock.top>top+100?Math.min(v.bottom,dock.top):v.bottom;
  const room=bottom-top;
  if(room<100)return null;
  const pad=Math.min(42,Math.max(14,row.height*1.18),room*.18);
  const ceil=Math.max(0,y+row.top-top-pad);
  if(arrival?.selection!==a){
   const upper=top+pad, lower=bottom-Math.max(20,room*.18);
   const raw=row.top<upper?ceil:row.bottom>lower?y+row.bottom-lower:y;
   const to=Math.max(0,Math.min(r.scrollHeight-r.clientHeight,ceil,raw));
   const length=Math.abs(to-y);
   arrival={selection:a,from:y,to,start:t,at:t,duration:length<2?140:Math.max(350,Math.min(1600,length/.60))};
   stats.manualArrivals=(stats.manualArrivals||0)+1;
  }
  return {arrival,ceil,now:t,y};
 }
 // Reuse native silent progress. Pace only writes to the decoded print stack.
 function silentPlace(r,s,wanted){
  const active=s?.mode==='silent'&&s.running&&s.scaleMode==='normal'&&editions.includes(s.printEditionAtStart)&&
   r?.matches('#mushafReader.active')&&d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)[data-b345-sequence-surface="normal"]');
  if(!active||d.hidden){
   silent?.r.removeAttribute('data-p410-silent-rail');silent=null;return null;
  }
  if(s.surfaceBusy||s.userScrolling||s.paused||s.generation==null||!Number.isFinite(wanted))return null;
  const n=card(r,s);if(!ready(n)||reduced())return null;
  const y=r.scrollTop,p=Number(s.page),k=Number(s.printRetargets)||0,t=time();
  const before=silent;
  if(!before||before.g!==s.generation||before.r!==r||before.token!==s.surfaceToken){
   silent={r,g:s.generation,token:s.surfaceToken,p,k,at:t,arrive:null};
   r.setAttribute('data-p410-silent-rail','');
   return null; // A fresh start keeps the native page anchor.
  }
  const clock=before;
  const direction=Math.sign(wanted-y);
  if(clock.p!==p||clock.k!==k){
   const boundary=clock.p===p-1&&s.p342BoundaryCommit;
   const tap=clock.p===p&&clock.k!==k&&s.lastReason==='print-ayah-retarget';
   clock.p=p;clock.k=k;
   if(!boundary&&!tap){clock.arrive=null;clock.at=t;return null}
   clock.arrive={dir:boundary?1:direction,end:t+1350,tap};
   clock.at=t;stats.silentHandoffs=(stats.silentHandoffs||0)+1;return y;
  }
  const hand=clock.arrive;
  if(hand&&t>=hand.end)clock.arrive=null;
  const delta=wanted-y;
  const elapsed=t-clock.at;if(elapsed<6)return y;
  clock.at=t;
  // Tail-to-head moves monotonically; a deliberate tap may go backward once.
  if(delta<0&&!(clock.arrive?.tap&&clock.arrive.dir<0))return y;
  if(delta>0&&clock.arrive?.tap&&clock.arrive.dir<0)clock.arrive=null;
  const dt=Math.min(35,elapsed),rate=Math.max(.35,1.6*n.offsetHeight/Math.max(1000,s.selectedDurationMs));
  const step=Math.min(16,dt*rate,Math.abs(delta));
  if(step>.45)own(()=>{r.scrollTop=y+Math.sign(delta)*step;});
  return r.scrollTop;
 }
 function place(r,s,wanted){
  const nativeWanted=wanted;
  const commit=(target)=>{const owned=own(()=>delegate(r,s,target));if(owned==null&&Math.abs(target-nativeWanted)>.5){own(()=>{r.scrollTop=target});return r.scrollTop}return owned};
  wanted=tapCeiling(r,s,wanted);
  const held=silentPlace(r,s,wanted);if(held!=null)return held;
  const reduce=reduced(),manual=easeSelection(r,s);
  if(manual){
   const m=manual.arrival,t=manual.now,y=manual.y;
   const u=Math.min(1,(t-m.start)/m.duration),dt=Math.max(0,Math.min(30,t-m.at));
   m.at=t;
   let target=m.from+(Math.min(m.to,manual.ceil)-m.from)*(u*u*(3-2*u));
   const arrivalEnd=Math.min(m.to,manual.ceil);
   if(u===1&&Math.abs(arrivalEnd-y)<=2)m.reached=true;
   if(m.reached){
    if(!s.exactAyahAudio||s.audioEnding||s.audioPage!==s.page)target=y;
    else target=Math.max(y,Math.min(manual.ceil,wanted,y+.36*dt));
   }
   if(reduce)target=!m.reached?arrivalEnd:target;
   else{const maxStep=Math.min(13,dt*.48);target=Math.max(y-maxStep,Math.min(y+maxStep,target));}
   if(Math.abs(target-y)>.45)own(()=>{r.scrollTop=target});
   if(q&&q.g===s.generation&&q.p===s.page){q.k=Number(s.printRetargets)||0;q.tap=null;q.until=0}
   return r.scrollTop;
  }
  const ok=Number.isFinite(wanted)&&s?.running&&s.scaleMode==='normal'&&s.mode==='audio'&&
   editions.includes(s.printEditionAtStart)&&!s.specialReciter&&!s.surfaceBusy&&!s.paused&&!s.userScrolling&&!d.hidden&&
   r?.matches('#mushafReader.active')&&!(s.printEditionAtStart==='original'&&(r.hasAttribute('data-p233-edition')||r.hasAttribute('data-p228-skin')))&&
   d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)[data-b345-sequence-surface="normal"]');
  let skin=false;try{skin=w.localStorage.getItem('basair.p228.skin')==='on'}catch(_){}
  const stock=!skin&&s?.printEditionAtStart==='original'&&r?.matches('#mushafReader.active:not([data-p233-edition],[data-p228-skin])')&&
   s.running&&s.mode==='audio'&&s.scaleMode==='normal'&&!d.body.classList.contains('stableDigital');
  scopeStock(stock?r:null);scopeLegacy(ok&&stock?r:null,s);
  if(!ok||reduce&&!stock){q=null;return commit(wanted)}
  const n=card(r,s);if(!ready(n)){q=null;return delegate(r,s,wanted)}
  const p=s.page,ed=s.printEditionAtStart,t=time(),a=d.getElementById('tilawaAudio'),y=r.scrollTop;
  const bounds=stock?stockRange(r,n,y):null;
  let corrected=false;
  if(bounds){
   if(!s.exactAyahAudio&&(s.lastReason==='start-audio'||s.lastReason==='normal-start-deferred')&&
      (a?.readyState<2||a?.currentTime<.25||s.audioPage!==p)){
    wanted=Math.min(wanted,bounds.head+bounds.height*.20);
   }
   const z=Math.min(bounds.tail,Math.max(bounds.head,wanted));
   if(Math.abs(wanted-z)>.5){stats.stockBounds++;wanted=z}
   if(y>bounds.tail+Math.max(18,bounds.height*.15)){
    // The preload rail is never a reading target. If the viewport was
    // already anchored in a farther card, recover before painting it.
    own(()=>{r.scrollTop=wanted});stats.stockRecoveries++;corrected=true;
   }
  }
  if(reduce&&!stock){q=null;return corrected?r.scrollTop:commit(wanted)}
  const k=Number(s.printRetargets)||0,x=Number(s.exactAyahAdvances)||0;
  if(!q||q.reader!==r||q.state!==s||q.g!==s.generation||q.nt!==s.surfaceToken||q.ed!==ed||
    q.p!==p&&(!s.p342BoundaryCommit||p!==q.p+1)){
   q={reader:r,state:s,g:s.generation,nt:s.surfaceToken,ed,p,k,x,at:t,rate:0,carry:0,until:0,dir:1};
   if(bounds){q.freshUntil=t+1250;stats.stockStarts++;}
   if(corrected)return r.scrollTop;
   if(bounds&&!s.exactAyahAudio&&(a?.readyState<2||a?.currentTime<.25)){
    const target=Math.min(wanted,bounds.head+bounds.height*.20);
    const applied=delegate(r,s,target);if(applied==null)own(()=>{r.scrollTop=target});return r.scrollTop;
   }
   return commit(wanted)
  }
  if(corrected)return r.scrollTop;
  if(bounds&&q.p===p&&q.freshUntil>t&&q.k===k&&!s.exactAyahAudio&&
     (a?.readyState<2||a?.currentTime<.25||s.audioPage!==p)){
   wanted=Math.min(wanted,bounds.head+bounds.height*.20);
   const applied=delegate(r,s,wanted);if(applied==null)own(()=>{r.scrollTop=wanted});return r.scrollTop;
  }
  const media=()=>a?.currentSrc||a?.src;
  const terminal=!q.tap&&!q.edge&&s.audioEnding&&!s.paused&&!a?.seeking&&(a?.ended||Number(a?.duration)>0&&a.currentTime>=a.duration-.055);
  if(q.p!==p){q.p=p;q.k=k;q.x=x;q.edge=null;q.verse=null;q.rate=0;q.carry=0;q.dir=1;q.until=t+1700;q.at=t-16;q.tap=null;q.verse=null;
   q.edge={start:y,head:bounds?.head??wanted,source:media(),until:t+8500};stats.boundaries++;}
  else if(q.k!==k){
   // One explicit tap can move backward; subsequent old-clip writes cannot
   // reverse that accepted target while the replacement recording loads.
   q.k=k;q.x=x;q.edge=null;q.verse=null;q.rate=0;q.carry=0;q.dir=wanted<y?-1:1;
   q.tap={wanted,token:s.exactPlaybackToken,audioSource:a?.currentSrc||a?.src};q.until=t+1150;q.at=t-16;stats.verseTurns++;
  }else if(q.x!==x){
   q.x=x;q.tap=null;q.until=t+650;q.dir=1;stats.verseTurns++;
   if(stock&&s.exactAyahAudio&&+s.exactAyahPage===p)q.verse={readyAt:null};
  }
  if(terminal&&wanted>y+10){
   q.until=Math.max(q.until,t+350);q.dir=1;q.tap=null;
  }
  if(q.edge){
   const incoming=s.audioPage===p&&media()!==q.edge.source&&a.readyState>=2&&!a.paused&&!a.ended&&!a.seeking&&!s.audioEnding;
   if(!incoming&&t<q.edge.until){wanted=q.edge.head;q.until=Math.max(q.until,t+450)}
   else if(incoming&&Math.abs(q.edge.head-y)>4&&t<q.edge.until){
    // B345 can render the outgoing duration against the new page before
    // the next recording owns it. Do not scroll past the incoming head.
    wanted=q.edge.head;q.until=Math.max(q.until,t+250);
   } else q.edge=null;
  }
  if(q.verse){
   if(!stock||!s.exactAyahAudio||+s.exactAyahPage!==p)q.verse=null;
   else if(q.verse.readyAt===null){
    // Loading a new verse can reset the media clock to zero for longer
    // than the old 650 ms animation. Retain position until actual media.
    if(s.audioEnding||s.audioPage!==p||!a||a.readyState<2||a.paused||a.ended||a.seeking||
       !a.currentSrc||(a.src&&a.currentSrc!==a.src)){stats.holds++;return y}
    q.verse.readyAt=t;q.until=Math.max(q.until,t+460);q.at=t-12;
   }
  }
  if(reduce)return commit(wanted);
  if(t>=q.until){
   q.tap=null;q.verse=null;
   const userSeek=explicitSeek?.state===s&&explicitSeek.p===p&&explicitSeek.g===s.generation&&
     explicitSeek.source===media()&&explicitSeek.until>t;
   if(!stock||s.p342BoundaryCommit||userSeek)return commit(wanted);
   const dt=Math.min(40,Math.max(8,t-(q.autoAt??t-16)));q.autoAt=t;
   if(s.audioEnding||wanted<y-.5)return y;
   return commit(Math.min(wanted,y+Math.max(4,dt*.80)));
  }
  if(q.tap){
   const replacement=s.exactPlaybackToken!==q.tap.token&&a?.readyState>=2&&!a.paused&&!a.seeking&&!s.audioEnding&&
    (a.currentSrc||a.src)!==q.tap.audioSource;
   if(replacement&&Math.abs(q.tap.wanted-y)<=2){q.tap=null;q.dir=1;}
   else wanted=q.tap.wanted;
  }
  const delta=(wanted-y)*q.dir;
  if(!(delta>1)){stats.holds++;return y}
  const elapsed=t-q.at;
  if(elapsed<5)return y;
  q.at=t;const dt=Math.min(28,elapsed);
  q.rate=Math.min(.92,Math.max(.24,q.rate+dt*.006),Math.sqrt(.019*delta));
  const travel=q.rate*dt+q.carry,step=Math.min(delta,Math.floor(travel));q.carry=travel-step;
  const target=y+q.dir*step;
  const owned=own(()=>delegate(r,s,target));
  if(owned==null&&step>0)own(()=>{r.scrollTop=target});
  stats.steps++;
  return r.scrollTop
 }
 function noteSeek(e){
  const a=e.target,s=w.__BASAIR_B345_SEQUENCE__?.state;
  if(a?.id!=='tilawaAudio'||!q||q.state!==s||!stockHost||q.p!==s.page||q.g!==s.generation||
     s.exactAyahAudio||s.audioEnding||!a.currentSrc||(a.src&&a.currentSrc!==a.src))return;
  explicitSeek={state:s,p:s.page,g:s.generation,source:a.currentSrc,until:time()+(e.type==='seeking'?1800:360)};
 }
 for(const type of ['seeking','seeked'])d.addEventListener(type,noteSeek,true);
 function clear(e){
  if(e.type==='resize'||e.target?.closest?.('#mushafReader')){q=null;arrival=null;tapGuard=null;silent?.r.removeAttribute('data-p410-silent-rail');silent=null;}
 }
 w.addEventListener('resize',clear,{passive:true});
 w.addEventListener('wheel',clear,{passive:true,capture:true});
 w.addEventListener('touchmove',clear,{passive:true,capture:true});
 d.addEventListener('visibilitychange',()=>{if(d.hidden){q=null;scopeLegacy(null)}});
 w.addEventListener('pagehide',()=>{scopeLegacy(null);silent?.r.removeAttribute('data-p410-silent-rail');silent=null});
 w.__BASAIR_P382_SILENT__=Object.freeze({...prior,place});
 w[key]=Object.freeze({holds:(r,s)=>!!(arrival&&tapGuard===arrival.selection&&tapGuard.r===r&&tapGuard.p===s.page&&tapGuard.g===s.generation&&time()<arrival.start+arrival.duration)||q?.reader===r&&q.state===s&&q.g===s.generation&&q.p===s.page&&time()<q.until,status:()=>({...stats,transition:!!q&&time()<q.until})});
})(window,document);
