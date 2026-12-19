/* Digital only. A forward limit for the existing writer, not a new clock,
 * backward correction, or inferred audio timestamp. */
((w,d)=>{
 'use strict';
 const E=id=>d.getElementById(id),now=()=>performance.now();
 const diagnostic={checks:0,caps:0,padding:0};
 let cache=null,silent=null;
 function limit(r,s,y,to,preferred=null){
  if(!s?.running||s.paused||s.userScrolling||s.surfaceBusy||s.audioEnding||d.hidden||
     !d.body.matches('.reader-active.stableDigital:not(.h25-hifz,.h90-review,.h100-teacher,.bq942-guide-off)')||
     ['data-bq916-shade','data-bq945-shade'].some(k=>d.documentElement.getAttribute(k)==='off')||
     w.__BASAIR_P942_FOLLOW_FINAL__?.settings?.()?.enabled===false||
     +s.manualHoldPage===+s.page&&now()<s.manualHoldUntil||!Number.isFinite(to)||to<=y)return null;
  const zoom=s.scaleMode==='zoom',h=E('b274LargeTextHost'), page=Number(s.page);
  if(!Number.isInteger(page)||page<1||page>604||r!==(zoom&&h?.dataset.b345ScrollOwner==='host'?h:E('mushafReader')))return null;
  const card=(zoom?h:E('b345NormalStack'))?.querySelector('.b345ExactPage[data-b345-page="'+page+'"]:not(.r33PrintShell),.b345ZoomPage[data-b345-page="'+page+'"],.b345ZoomPage[data-page="'+page+'"]');
  if(!card||!r.contains(card))return null;
  let n=preferred&&card.contains(preferred)?preferred:null;
  if(s.mode==='silent'){
   n=w.__BASAIR_P399_DIGITAL_INK__?.silentCue?.(r,s,card)?.line;
   if(!n){
   const mark=w.__BASAIR_R93_FOLLOW_HIGHLIGHT__?.status?.().key?.split(':');
   if(+mark?.[0]!==page||!/^\d+$/.test(mark[1])||!/^\d+$/.test(mark[2]))return null;
   n=card.querySelector('.quranWord.b441FollowWord[data-s="'+mark[1]+'"][data-selectayah="'+mark[2]+'"]');
   if(!n)n=card.querySelector('.quranWord.b441FollowAyah[data-s="'+mark[1]+'"][data-selectayah="'+mark[2]+'"]');
   }
  }
  if(!n?.isConnected)return null;
  if(cache?.node!==n||cache.r!==r||cache.g!==s.generation||cache.card!==card||now()-cache.at>70){
   const b=n.getBoundingClientRect(),v=r.getBoundingClientRect(),api=w.__BASAIR_P387_READING_LINE__;
   const top=api?.sticky(r,v,b)?.bottom??v.top+(r.clientTop||0);
   if(!(b.height>3&&b.width>1&&v.bottom-top>60))return null;
   const padding=Math.min(64,(v.bottom-top)*.20,Math.max(12,b.height*1.5));
   cache={node:n,r,g:s.generation,card,at:now(),ceiling:y+b.top-top-padding-1,padding};
  }
  diagnostic.checks++;diagnostic.padding=cache.padding;
  let target=to,ceiling=cache.ceiling;
  if(s.mode==='audio'){
   // Slow toward the safe band instead of hitting a fixed stop. At the
   // very first line there may be less leading whitespace than a line.
   const p=Math.max(0,Math.min(1,Number(s.progress)||0));
   const hardPad=Math.min(cache.padding,6+Math.min(1,p/.20)*cache.padding*.48);
   const soft=Math.min(32,cache.padding*.62);
   ceiling+=cache.padding-hardPad;
   const start=ceiling-soft;
   if(to>start)target=ceiling-soft*Math.exp(-(to-start)/soft);
  }
  if(s.mode==='silent'){
   // Delay the continuous offset itself, not a whole verse. Let the
   // already-highlighted line get closer briefly before a hard stop.
   const progress=Math.max(0,Math.min(1,Number(s.progress)||0)), t=now();
   const delay=Math.min(86,cache.padding*1.8);
   // On narrow/short pages the old ramp (13 * progress) consumed
   // every pixel of forward motion at startup. Never ramp the cushion
   // faster than half the underlying page's travel.
   const span=Math.max(1,card.getBoundingClientRect().height);
   const ramp=Math.min(7,span*.5/Math.max(1,delay));
   const past=progress>.82?Math.max(.15,(1-progress)/.18):Math.min(1,progress*ramp);
   target-=delay*past;
   ceiling+=Math.min(cache.padding*.55,19);
   // Brake before meeting the active line, rather than moving to a hard
   // stop and waiting on that same line for the remaining words.
   const soft=Math.max(10,Math.min(32,cache.padding*.85));
   const start=ceiling-soft;
   if(target>start)target=ceiling-soft*Math.exp(-(target-start)/soft);
   if(silent?.s!==s||silent?.p!==page||silent?.r!==r||silent?.g!==s.generation)
    silent={s,p:page,g:s.generation,r,at:t-16,raw:to};
   // Preserve the chosen page duration at lower frame rates: a fixed
   // 8px/frame budget strands the viewport and then snaps to the next
   // page. Bound each step by the real frame delta and requested pace.
   const dt=Math.max(8,Math.min(120,t-silent.at)), rawStep=Math.max(0,to-silent.raw);
   const debt=Math.max(0,target-y-rawStep);
   const catchup=Math.min(dt*.18,debt*.20);
   target=Math.min(target,y+Math.max(1,Math.min(54,rawStep+catchup)));
   silent.at=t;silent.raw=to;
  }
  target=Math.max(y,Math.min(target,ceiling));
  if(target<to-.25)diagnostic.caps++;
  return {target,ceiling:Math.max(y,ceiling)};
 }
 w.__BASAIR_P400_MARGIN__=Object.freeze({limit,status:()=>({...diagnostic})});
})(window,document);
