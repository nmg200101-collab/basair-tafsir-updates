/* Pace native B345 handoffs on the already decoded stock/colored page rail.
 * No new movement loop, audio source, drawn ayah, timer, or page selection. */
((w,d)=>{
 'use strict';
 const key='__BASAIR_P402_PRINT_RAIL__',prior=w.__BASAIR_P382_SILENT__;
 if(w[key]||typeof prior?.place!=='function')return;
 const editions=['original','blue','tajwid'],stats={boundaries:0,verseTurns:0,steps:0,holds:0,stockBounds:0,stockStarts:0,stockRecoveries:0};
 let q=null;
 const sheet=d.createElement('style');
 sheet.textContent=`body.reader-active:not(.stableDigital)[data-b345-sequence-surface="normal"] #mushafReader[data-p403-stock]:not([data-p233-edition],[data-p228-skin]),
 body.reader-active:not(.stableDigital)[data-b345-sequence-surface="normal"] #mushafReader[data-p403-stock]:not([data-p233-edition],[data-p228-skin]) #b345NormalStack{overflow-anchor:none!important;scroll-snap-type:none!important}`;
 d.head.append(sheet);
 let stockHost=null;
 function scopeStock(r){
  if(stockHost===r)return;
  stockHost?.removeAttribute('data-p403-stock');stockHost=r||null;
  stockHost?.setAttribute('data-p403-stock','');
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
 function place(r,s,wanted){
  const nativeWanted=wanted;
  const commit=(target)=>{const owned=delegate(r,s,target);if(owned==null&&Math.abs(target-nativeWanted)>.5){r.scrollTop=target;return r.scrollTop}return owned};
  const reduce=reduced();
  const ok=Number.isFinite(wanted)&&s?.running&&s.scaleMode==='normal'&&s.mode==='audio'&&
   editions.includes(s.printEditionAtStart)&&!s.specialReciter&&!s.surfaceBusy&&!s.paused&&!s.userScrolling&&!d.hidden&&
   r?.matches('#mushafReader.active')&&!(s.printEditionAtStart==='original'&&(r.hasAttribute('data-p233-edition')||r.hasAttribute('data-p228-skin')))&&
   d.body.matches('.reader-active:not(.stableDigital,.h25-hifz,.h90-review,.h100-teacher)[data-b345-sequence-surface="normal"]');
  let skin=false;try{skin=w.localStorage.getItem('basair.p228.skin')==='on'}catch(_){}
  const stock=!skin&&s?.printEditionAtStart==='original'&&r?.matches('#mushafReader.active:not([data-p233-edition],[data-p228-skin])')&&
   s.running&&s.mode==='audio'&&s.scaleMode==='normal'&&!d.body.classList.contains('stableDigital');
  scopeStock(stock?r:null);
  if(!ok||reduce&&!stock){q=null;return delegate(r,s,wanted)}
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
    r.scrollTop=wanted;stats.stockRecoveries++;corrected=true;
   }
  }
  if(reduce){q=null;return corrected?r.scrollTop:commit(wanted)}
  const k=Number(s.printRetargets)||0,x=Number(s.exactAyahAdvances)||0;
  if(!q||q.reader!==r||q.state!==s||q.g!==s.generation||q.nt!==s.surfaceToken||q.ed!==ed||
    q.p!==p&&(!s.p342BoundaryCommit||p!==q.p+1)){
   q={reader:r,state:s,g:s.generation,nt:s.surfaceToken,ed,p,k,x,at:t,rate:0,carry:0,until:0,dir:1};
   if(bounds){q.freshUntil=t+1250;stats.stockStarts++;}
   if(corrected)return r.scrollTop;
   if(bounds&&!s.exactAyahAudio&&(a?.readyState<2||a?.currentTime<.25)){
    const target=Math.min(wanted,bounds.head+bounds.height*.20);
    const applied=delegate(r,s,target);if(applied==null)r.scrollTop=target;return r.scrollTop;
   }
   return commit(wanted)
  }
  if(corrected)return r.scrollTop;
  if(bounds&&q.p===p&&q.freshUntil>t&&q.k===k&&!s.exactAyahAudio&&
     (a?.readyState<2||a?.currentTime<.25||s.audioPage!==p)){
   wanted=Math.min(wanted,bounds.head+bounds.height*.20);
   const applied=delegate(r,s,wanted);if(applied==null)r.scrollTop=wanted;return r.scrollTop;
  }
  const media=()=>a?.currentSrc||a?.src;
  const terminal=!q.tap&&!q.edge&&s.audioEnding&&!s.paused&&!a?.seeking&&(a?.ended||Number(a?.duration)>0&&a.currentTime>=a.duration-.055);
  if(q.p!==p){q.p=p;q.k=k;q.x=x;q.edge=null;q.rate=0;q.carry=0;q.dir=1;q.until=t+1700;q.at=t-16;q.tap=null;
   q.edge={start:y,head:bounds?.head??wanted,source:media(),until:t+8500};stats.boundaries++;}
  else if(q.k!==k){
   // One explicit tap can move backward; subsequent old-clip writes cannot
   // reverse that accepted target while the replacement recording loads.
   q.k=k;q.x=x;q.edge=null;q.rate=0;q.carry=0;q.dir=wanted<y?-1:1;
   q.tap={wanted,token:s.exactPlaybackToken,audioSource:a?.currentSrc||a?.src};q.until=t+1150;q.at=t-16;stats.verseTurns++;
  }else if(q.x!==x){
   q.x=x;q.tap=null;q.until=t+650;q.dir=1;stats.verseTurns++;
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
  if(t>=q.until){q.tap=null;return commit(wanted)}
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
  const owned=delegate(r,s,target);
  if(owned==null&&step>0)r.scrollTop=target;
  stats.steps++;
  return r.scrollTop
 }
 function clear(e){
  if(e.type==='resize'||e.target?.closest?.('#mushafReader'))q=null;
 }
 w.addEventListener('resize',clear,{passive:true});
 w.addEventListener('wheel',clear,{passive:true,capture:true});
 w.addEventListener('touchmove',clear,{passive:true,capture:true});
 d.addEventListener('visibilitychange',()=>{if(d.hidden)q=null});
 w.__BASAIR_P382_SILENT__=Object.freeze({...prior,place});
 w[key]=Object.freeze({holds:(r,s)=>q?.reader===r&&q.state===s&&q.g===s.generation&&q.p===s.page&&time()<q.until,status:()=>({...stats,transition:!!q&&time()<q.until})});
})(window,document);
