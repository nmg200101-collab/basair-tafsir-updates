/* Stock raster reader: limit B345's own requested position on media seek.
 * No animation, page timer, media ownership, prototype patch or extra scroll loop. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P382_SILENT__)return;
 const E=id=>d.getElementById(id), time=()=>w.performance.now();
 let seek=null;
 const counters={starts:0,holds:0,bounded:0,released:0};
 function eligible(s,r){
  return s?.running&&s.mode==='audio'&&s.scaleMode==='normal'&&s.printEditionAtStart==='original'&&
   r?.matches('#mushafReader.active:not([data-p233-edition])')&&d.body.matches('.reader-active:not(.stableDigital)')&&
   !s.specialReciter&&!s.exactAyahAudio;
 }
 function current(q,s,a,r){
  return q&&q.r===r&&q.s===s&&q.g===s.generation&&q.p===s.page&&q.a===a&&
   a.currentSrc===q.source&&time()<q.until&&eligible(s,r)&&!s.userScrolling&&!s.paused;
 }
 d.addEventListener('seeking',e=>{
  const s=w.__BASAIR_B345_SEQUENCE__?.state,r=E('mushafReader'),a=E('tilawaAudio');
  if(e.target!==a||!eligible(s,r)||s.surfaceBusy||!a.currentSrc)return;
  seek={s,r,a,g:s.generation,p:s.page,source:a.currentSrc,until:time()+1800};counters.starts++;
 },true);
 function place(r,s,wanted){
  if(s?.mode==='silent'&&d.body.classList.contains('stableDigital')&&Number(s.progress)<.999){
   const current=r?.scrollTop;
   const cap=w.__BASAIR_P400_MARGIN__?.limit(r,s,current,wanted);
   if(cap&&cap.target<wanted){if(cap.target>current)r.scrollTop=cap.target;return r.scrollTop}
   return null;
  }
  let q=seek;const a=E('tilawaAudio');
  if(!Number.isFinite(wanted)||!eligible(s,r)||s.p342BoundaryCommit||s.surfaceBusy||s.audioEnding){
   if(q?.r===r)seek=null;return null
  }
  const currentY=r.scrollTop;
  if(!current(q,s,a,r)){
   if(q&&q.r===r&&(q.source!==a?.currentSrc||q.p!==s.page||q.g!==s.generation)){seek=null;return null}
   if(q?.r===r)seek=null;
   // B345 can read the changed media time before WebView dispatches
   // 'seeking'. Catch a same-page forward jump at that first write.
   if(!a?.currentSrc||s.userScrolling||s.paused||wanted-currentY<38)return null;
   const known=w.__BASAIR_P259_CLOCK__?.target(s,a);
   if(!a.seeking&&(!known||known.gap||+known.page!==s.page))return null;
   q=seek={s,r,a,g:s.generation,p:s.page,source:a.currentSrc,until:time()+1800};counters.starts++;
  }
  if(a.seeking||a.readyState<2){counters.holds++;return currentY}
  const verse=w.__BASAIR_P259_CLOCK__?.target(s,a);
  const card=r.querySelector('#b345NormalStack > .r33PrintShell[data-b345-ready="1"][data-r33-print-page="'+q.p+'"]');
  if(!card||!verse||verse.gap||+verse.page!==q.p||!Number.isInteger(verse.s)||!Number.isInteger(verse.a)){counters.holds++;return currentY}
  const mark=verse.s+':'+verse.a;
  if(q.mark&&q.mark!==mark){seek=null;counters.released++;return null}
  const sel='.ayahHit[data-s="'+verse.s+'"][data-selectayah="'+verse.a+'"]';
  const lines=[...card.querySelectorAll(sel)].map(n=>n.getBoundingClientRect()).filter(x=>x.width>1&&x.height>1);
  const rail=w.__BASAIR_P387_READING_LINE__;
  if(!lines.length||!rail){counters.holds++;return currentY}
  const view=r.getBoundingClientRect(),row=lines.reduce((x,y)=>x.top<=y.top?x:y);
  const b=rail.policy({current:currentY,wanted,viewport:view,header:rail.sticky(r,view,row),lines,mark});
  if(!b)return null;
  // Once verified, keep this lease for this verse/source only. Release
  // on the next confirmed verse, generation, manual gesture, or page.
  q.mark=mark;q.until=Infinity;
  const delta=Math.max(0,Math.min(10,b.target-currentY));
  if(delta>0)r.scrollTop=currentY+delta;
  counters.bounded++;
  return r.scrollTop;
 }
 w.__BASAIR_P382_SILENT__=Object.freeze({place,status:()=>({...counters})});
})(window,document);
