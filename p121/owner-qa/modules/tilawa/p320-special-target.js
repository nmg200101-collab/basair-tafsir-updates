/* P320 — display the current ayah for the exact special reader schedules.
   No audio control, source replacement, or invented timing. */
((w,d)=>{
 'use strict';
 const stats={arkani:0,teacher:0,unverified:0,gaps:0};let last=null;
 const gap=()=>{stats.gaps++;last=null;return {gap:true}};
 function matches(x,y){
  try{return !!x&&!!y&&new URL(x,d.baseURI).href===new URL(y,d.baseURI).href}catch(_){return false}
 }
 function sample(q){
  const {s,a,p}=q;
  if(!s.specialReciter||s.mode!=='audio'||!a||a.ended||a.seeking||a.readyState<2||
     Number(s.page)!==p||Number(s.audioPage)!==p)return null;
  const stamp=Number(a.currentTime),url=a.currentSrc||a.src;
  if(!Number.isFinite(stamp)||stamp<0||!url)return null;
  let match;
  if(s.specialReciter==='minshawy_teacher'){
   const plan=s.specialTeacherPage;
   if(Number(plan?.page)!==p||!matches(url,plan?.url)||!plan.items?.length){stats.unverified++;return null}
   match=plan.items.find(x=>stamp>=Number(x.start)&&stamp<Number(x.end));
   if(!match)return gap();
  }else if(s.specialReciter==='arkani'){
   const plan=s.specialPlan,seg=plan?.segments?.[Number(s.specialSegmentIndex)];
   const source=w.__BASAIR_SPECIAL_RECITER_R62__?.arkaniTrackUrl?.(seg?.s);
   // Both recordings for Al-Baqarah were checked byte-for-byte in QA.
   // Other fallback mirrors are not assumed to share identical timing.
   const reviewedMirror=Number(seg?.s)===2&&matches(source,'https://cdn.mp3quran.net/audio/abdulwali-arkani/r1/002.mp3')&&
    matches(url,'https://server6.mp3quran.net/arkani/002.mp3');
   if(Number(plan?.page)!==p||!seg?.positions?.length||
     !(matches(url,source)||reviewedMirror)){stats.unverified++;return null}
   for(const x of seg.positions){
    const t=seg.timing?.[x.a];
    if(t&&stamp>=Number(t.start)&&stamp<Number(t.end)){match={s:x.s||seg.s,a:x.a,...t};break}
   }
   if(!match)return gap();
  }else return null;
  const start=Number(match.start),end=Number(match.end),surah=Number(match.s),ayah=Number(match.a);
  if(!Number.isInteger(surah)||surah<1||surah>114||!Number.isInteger(ayah)||ayah<1||ayah>286||
     !Number.isFinite(end)||!Number.isFinite(start)||!(end>start))return null;
  if(s.specialReciter==='arkani')stats.arkani++;else stats.teacher++;
  last={page:p,s:surah,a:ayah,reader:s.specialReciter};
  // The teacher clip may contain repeated lines and a student echo. Its verse
  // boundary is known; a linear word marker across those repeats is not.
  return {kind:'ayah',s:surah,a:ayah,f:s.specialReciter==='minshawy_teacher'?NaN:Math.max(0,Math.min(1,(stamp-start)/(end-start)))}
 }
 let warming=false,lastWarm=-Infinity;
 function warmSelection(){
  const picker=d.getElementById('sequenceReciterV17'),api=w.__BASAIR_SPECIAL_RECITER_R62__;
  if(picker?.value!=='arkani'||api?.arkaniState?.readId>0||typeof api?.arkaniResolveRead!=='function'||
     warming||performance.now()-lastWarm<8000)return;
  warming=true;lastWarm=performance.now();
  Promise.resolve().then(()=>api.arkaniResolveRead()).catch(()=>{}).finally(()=>{warming=false})
 }
 d.addEventListener('change',e=>{if(e.target?.id==='sequenceReciterV17'||e.target?.id==='v180ReaderReciter')warmSelection()},false);
 const sheet=d.getElementById('sequenceSheetV10');
 if(sheet)new MutationObserver(()=>{if(sheet.getAttribute('aria-hidden')==='false'||sheet.classList.contains('open'))warmSelection()})
  .observe(sheet,{attributes:true,attributeFilter:['aria-hidden','class']});
 w.__BASAIR_P320_SPECIAL_FOLLOW__=Object.freeze({sample,status:()=>({...stats,last:last&&{...last}})});
})(window,document);
