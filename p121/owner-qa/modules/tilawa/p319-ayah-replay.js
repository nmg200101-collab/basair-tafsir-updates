/* P319 — exact repeat can rewind the same already-loaded recording.
   Native B345 still owns source selection, repeat count, playback and errors. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P319_AYAH_REPLAY__)return;
 const stats={eligible:0,reused:0,failed:0};let intent=null;
 function ended(ev){
  const a=ev.target,c=w.__BASAIR_B345_SEQUENCE__,s=c?.state;
  intent=null;
  if(a!==d.getElementById('tilawaAudio')||!a?.ended||a.seeking||a.error||a.readyState<2||
   !(Number.isFinite(a.duration)&&a.duration>0)||!a.seekable?.length||a.seekable.start(0)>.02||
   !s?.running||s.paused||s.mode!=='audio'||!s.exactAyahAudio||s.specialReciter||
   Number(s.page)!==Number(s.exactAyahPage))return;
  const mode=c._test?.b107RepeatSetting?.(),repeat=c._test?.b107RepeatState?.();
  if(mode?.mode!=='ayah'||repeat?.mode!=='ayah'||repeat.generation!==s.generation||
   repeat.surah!==s.exactAyahSurah||repeat.ayah!==s.exactAyah||
   (!mode.infinite&&Number(repeat.completed)+1>=Number(mode.count)))return;
  const actual=a.currentSrc||a.src;
  if(!actual||s.exactAudioSources?.[0]!==actual||a.src!==actual)return;
  const mark={s,a,actual,gen:s.generation,page:s.page,ayah:s.exactAyah,surah:s.exactAyahSurah,count:repeat.completed};
  intent=mark;stats.eligible++;
  // Source assignment for native repeat is synchronous in this ended event.
  w.setTimeout(()=>{if(intent===mark)intent=null},0);
 }
 function reuse(a,c,next){
  const q=intent,s=c?.state;
  if(!q||a!==q.a||s!==q.s)return false;
  intent=null;
  const r=c._test?.b107RepeatState?.(),src=a.currentSrc||a.src;
  if(String(next)!==q.actual||src!==q.actual||a.src!==q.actual||!a.ended||a.error||!s.running||s.paused||
     !s.exactAyahAudio||s.generation!==q.gen||s.page!==q.page||s.exactAyah!==q.ayah||s.exactAyahSurah!==q.surah||
     r?.mode!=='ayah'||r.generation!==q.gen||Number(r.completed)!==Number(q.count)+1)return false;
  try{a.currentTime=0;stats.reused++;return true}catch(_){stats.failed++;return false}
 }
 d.addEventListener('ended',ended,true);
 w.__BASAIR_P319_AYAH_REPLAY__=Object.freeze({reuse,status:()=>({...stats,bound:!!intent})});
})(window,document);
