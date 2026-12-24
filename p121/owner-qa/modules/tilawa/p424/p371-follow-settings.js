/* P424: two explicit follow modes, one shared optional session timer. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P371_FOLLOW_SETTINGS__)return;
 const E=id=>d.getElementById(id),KEY='basair:tilawa:follow-sheet-mode:v1';
 const engine=()=>w.__BASAIR_P371_AUDIO_PAGE_TIME__;
 const ar=new Intl.NumberFormat('ar',{maximumFractionDigits:2});
 let selected='audio',queued=false,observer=null;const inlineDisplay=new WeakMap();
 const startSelectors={audio:'#sequenceAudio,#sequenceAudioV10,#sequenceAudioB336,#sequenceAudioB337,#sequenceAudioB338,#sequenceAudioB339,#sequenceAudioB340,#sequenceAudioB345,[data-b336-sequence="audio"],[data-b337-sequence="audio"],[data-b338-sequence="audio"],[data-b339-sequence="audio"],[data-b340-sequence="audio"],[data-b345-sequence="audio"]',silent:'#sequenceSilent,#sequenceSilentV10,#sequenceSilentV177,#sequenceSilentV178,#sequenceSilentB336,#sequenceSilentB337,#sequenceSilentB338,#sequenceSilentB339,#sequenceSilentB340,#sequenceSilentB345,[data-b336-sequence="silent"],[data-b337-sequence="silent"],[data-b338-sequence="silent"],[data-b339-sequence="silent"],[data-b340-sequence="silent"],[data-b345-sequence="silent"]'};
 try{if(w.localStorage.getItem(KEY)==='silent')selected='silent'}catch(_){}
 const css=d.createElement('style');css.id='p424FollowSettingsStyle';css.textContent=`
 #sequenceSheetV10 .sequencePanelV10{box-sizing:border-box!important;direction:rtl;max-height:min(94dvh,700px)!important;max-width:560px!important;padding:10px 14px max(12px,env(safe-area-inset-bottom))!important;overscroll-behavior:contain;overflow-y:auto!important}
 #sequenceSheetV10 .sequenceTitleV10{padding:4px 0 8px!important;min-height:44px;align-items:center;gap:8px}
 #sequenceSheetV10 .sequenceTitleV10 small{white-space:normal!important;line-height:1.45}
 #sequenceSheetV10 #sequenceCloseV10{min-width:44px;min-height:44px;flex:none}
 #sequenceSheetV10 #p424FollowTabs{display:grid!important;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 8px}
 #sequenceSheetV10 #p424FollowTabs button{width:100%;min-height:46px;padding:7px;border:1px solid var(--line,#bed8cd);border-radius:12px;background:var(--paper,#fff);color:var(--ink,#183f32);font:inherit;font-weight:800}
 #sequenceSheetV10 #p424FollowTabs button[aria-selected="true"]{background:var(--green,#156048);border-color:var(--green,#156048);color:#fff}
 #sequenceSheetV10[data-p424-mode="audio"] [data-p424-only="silent"],#sequenceSheetV10[data-p424-mode="silent"] [data-p424-only="audio"]{display:none!important}
 #sequenceSheetV10[data-p424-mode="audio"] [data-p424-start-mode="silent"],#sequenceSheetV10[data-p424-mode="silent"] [data-p424-start-mode="audio"]{display:none!important}
 #sequenceSheetV10 #v194s4FinalNote,#sequenceSheetV10 #b106RateCaption{display:none!important}
 #sequenceSheetV10 .v170ReciterBlock{margin:4px 0 7px!important;padding:8px!important}
 #sequenceSheetV10 .v170SequenceSettings{margin:4px 0 6px!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;align-items:start!important}
 #sequenceSheetV10 .v170SequenceSettings>label{padding:7px!important;min-width:0!important;height:auto!important;min-height:0!important;box-sizing:border-box!important;grid-column:auto!important}
 #sequenceSheetV10 .v170SequenceSettings>label[data-p424-only="silent"],#sequenceSheetV10 .v170SequenceSettings>label[data-p424-voice]{grid-column:1/-1!important}
 #sequenceSheetV10 select{width:100%!important;max-width:100%!important;min-width:0!important;min-height:42px!important;box-sizing:border-box!important;font-size:clamp(13px,3.7vw,16px)!important}
 #sequenceSheetV10 #b106RateEnhancement{margin:3px 0 0!important;padding:0!important}
 #sequenceSheetV10 #b106ResetRate{min-height:32px!important;padding:3px 6px!important;font-size:12px!important}
 #sequenceSheetV10 [data-p380-duration="v180SleepTimer"]{grid-column:1/-1!important;order:98;box-sizing:border-box;border:1px solid var(--line,#bed8cd);padding:7px;border-radius:10px}
 #sequenceSheetV10 [data-p380-duration="v180SleepTimer"]>label{padding:0!important;border:0!important;background:transparent!important;font-size:.87em!important}
 #sequenceSheetV10 #p424FollowHelp{font:inherit;font-size:clamp(11px,3.2vw,13px);line-height:1.55;margin:3px 0 6px;color:inherit;white-space:normal;overflow-wrap:anywhere}
 #sequenceSheetV10 .p424-audio-check{grid-column:1/-1!important;order:99;border:1px solid var(--line,#bed8cd);border-radius:9px;padding:7px;font-size:12px;line-height:1.5;overflow-wrap:anywhere}
 #sequenceSheetV10 .p424-audio-check summary{cursor:pointer;font-weight:600}
 #sequenceSheetV10 .p424-audio-check pre{white-space:pre-wrap;font:inherit;margin:5px 0 0;direction:rtl}
 #sequenceSheetV10 :is(.sequenceModeV10,#r107RepeatHint){margin-block:4px!important}
 #sequenceSheetV10[data-p424-mode] .sequenceModeV10{display:grid!important;grid-template-columns:1fr!important;position:sticky!important;bottom:0!important;z-index:5!important;background:var(--card,var(--bg,#f6faf8))!important;padding-block:4px!important}
 #sequenceSheetV10[data-p424-mode] .sequenceModeV10>button{grid-column:1/-1!important;width:100%!important;min-width:0!important;min-height:52px!important;padding:6px!important;height:auto!important}
 #sequenceSheetV10 .sequenceModeV10 small{display:none!important}
 #sequenceSheetV10 :is(#r107RepeatHint,.sequenceHintV10){white-space:normal!important;overflow-wrap:anywhere;line-height:1.4!important;max-height:none!important;-webkit-line-clamp:unset!important}
 @media(max-width:330px){#sequenceSheetV10 .sequencePanelV10{padding-inline:9px!important}}
 `;
 (d.head||d.documentElement).append(css);
 function text(n,value){if(n&&n.textContent!==value)n.textContent=value}
 function mark(n,mode){if(n&&n.dataset.p424Only!==mode)n.dataset.p424Only=mode}
 function label(id){return E(id)?.closest('label')}
 function controlText(id,value){
  const n=label(id);if(!n)return;
  const span=n.querySelector(':scope>span');
  if(span)text(span,value);
  else{const a=[...n.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(a&&a.textContent!==value)a.textContent=value}
 }
 function syncStartButtons(sheet){
  for(const mode of ['audio','silent'])for(const n of sheet.querySelectorAll(startSelectors[mode])){
   if(n.dataset.p424StartMode!==mode)n.dataset.p424StartMode=mode;
   if(mode!==selected){if(!inlineDisplay.has(n))inlineDisplay.set(n,[n.style.getPropertyValue('display'),n.style.getPropertyPriority('display')]);if(n.style.getPropertyValue('display')!=='none'||n.style.getPropertyPriority('display')!=='important')n.style.setProperty('display','none','important')}
   else if(inlineDisplay.has(n)){const [value,priority]=inlineDisplay.get(n);inlineDisplay.delete(n);if(value)n.style.setProperty('display',value,priority);else n.style.removeProperty('display')}
  }
 }
 function selectedMode(mode,persist=true){
  const sheet=E('sequenceSheetV10');if(!sheet||!['audio','silent'].includes(mode))return false;
  selected=mode;sheet.dataset.p424Mode=mode;syncStartButtons(sheet);
  if(persist)try{w.localStorage.setItem(KEY,selected)}catch(_){}
  for(const [id,k] of [['p424FollowAudioTab','audio'],['p424FollowSilentTab','silent']])E(id)?.setAttribute('aria-selected',String(mode===k));
  text(E('p424FollowHelp'),mode==='audio'?'تتحرك الصفحة مع صوت القارئ الحقيقي. السرعة الطبيعية هي ١×، ويمكن تغييرها يدويًا.':'حدد زمن الصفحة للتمرير الصامت. ليس لهذا الخيار أي تأثير على الصوت.');
  const hint=E('sequenceHintV17');
  text(hint,mode==='audio'?'تبدأ من موضعك الحالي. يستخدم التسجيل المحفوظ إن كان متاحًا.':'متابعة صامتة تعمل على الصفحات المحفوظة دون اتصال.');
  const timer=sheet.querySelector('[data-p380-duration="v180SleepTimer"] label');
  if(timer){const n=[...timer.childNodes].find(x=>x.nodeType===3);const t=mode==='audio'?'مدة الاستماع · مؤقت اختياري':'مدة المتابعة · مؤقت اختياري';if(n&&n.textContent!==t)n.textContent=t}
  return true;
 }
 function refreshDiagnostic(){
  const box=E('p424AudioDiagnosticText'),info=engine()?.diagnostics?.();
  if(!box||!info||selected!=='audio'||!E('sequenceSheetV10')?.classList.contains('open')||!E('p424AudioDiagnostic')?.open)return;
  const q=info.current.transport==='none'?info.lastAudio:info.current;
  if(!q){text(box,'لم يبدأ تشغيل التلاوة بعد.');return}
  const rate=n=>Number.isFinite(n)?'×'+ar.format(n):'—';
  const stat={measured:'تم قياس سرعة الصوت',measuring:'جارٍ القياس',waiting:'انتظار التسجيل',paused:'متوقف مؤقتًا','clock-mismatch':'السرعة المقاسة تختلف عن المختارة، والمتابعة تظل مع الصوت الحقيقي',idle:'متوقف'};
  text(box,[
   info.current.transport==='none'?'آخر تشغيل محفوظ':'التشغيل الحالي',
   'صفحة '+ar.format(q.page)+(q.ayah?' · آية '+ar.format(q.ayah):'')+' · '+q.reciter,
   'السرعة المختارة '+rate(q.selectedVoiceRate)+' · الفعلية '+rate(q.propertyRate)+' · المقاسة '+rate(q.observedRate),
   stat[q.verification]||q.verification,
   'زمن الصفحة لا يغير سرعة الصوت.'
  ].join('\n'));
 }
 function markControls(){
  const sheet=E('sequenceSheetV10');if(!sheet)return;
  mark(sheet.querySelector('.v170ReciterBlock'),'audio');
  mark(label('sequenceSpeedV10'),'silent');
  for(const id of ['sequenceAudioRateV174','sequenceRepeatModeR107','sequenceRepeatV17','v194s3Volume'])mark(label(id),'audio');
  mark(E('r107RepeatHint'),'audio');mark(E('p424AudioDiagnostic'),'audio');
  const voiceLabel=label('sequenceAudioRateV174');if(voiceLabel&&!voiceLabel.hasAttribute('data-p424-voice'))voiceLabel.setAttribute('data-p424-voice','');
  const finalNote=E('v194s4FinalNote');if(finalNote&&finalNote.style.getPropertyValue('display')!=='none')finalNote.style.setProperty('display','none','important');
  controlText('sequenceAudioRateV174','سرعة القارئ');
  // Existing settings rail already labels the silent mirror separately.
  const voice=E('sequenceAudioRateV174');if(voice)voice.disabled=false;
  const reset=E('b106ResetRate');if(reset)reset.disabled=false;
  selectedMode(selected,false);refreshDiagnostic();
 }
 function mount(){
  const sheet=E('sequenceSheetV10'),grid=sheet?.querySelector('.v170SequenceSettings'),rec=sheet?.querySelector('.v170ReciterBlock'),head=sheet?.querySelector('.sequenceTitleV10');
  if(!sheet||!grid||!rec||!head||!E('sequenceSpeedV10')||!E('sequenceAudioRateV174'))return false;
  text(head.querySelector('b'),'متابعة التلاوة');text(head.querySelector('small'),'اختر طريقة المتابعة من موضعك الحالي.');
  // Remove old adaptive UI only if a legacy node survived a migration.
  for(const id of ['p371AudioTimingMode','p371ClockNote','p371AutoRate','p422AudioDiagnosticText']){
   const n=E(id);if(!n)continue;(id==='p371AudioTimingMode'?n.closest('label'):id==='p422AudioDiagnosticText'?n.closest('details'):n)?.remove()
  }
  const voiceLabel=label('sequenceAudioRateV174');if(voiceLabel?.classList.contains('p371-auto-rate'))voiceLabel.classList.remove('p371-auto-rate');
  if(!E('p424FollowTabs')){
   const tabs=d.createElement('div');tabs.id='p424FollowTabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','طريقة متابعة التلاوة');
   for(const [id,k,name] of [['p424FollowAudioTab','audio','🔊 مع الصوت'],['p424FollowSilentTab','silent','▤ بدون صوت']]){
    const b=d.createElement('button');b.id=id;b.type='button';b.textContent=name;b.setAttribute('role','tab');b.addEventListener('click',()=>selectedMode(k));tabs.append(b)
   }
   head.after(tabs);const help=d.createElement('div');help.id='p424FollowHelp';tabs.after(help);
  }
  if(!E('p424AudioDiagnostic')){
   const det=d.createElement('details');det.id='p424AudioDiagnostic';det.className='p424-audio-check';
   const sum=d.createElement('summary');sum.textContent='معلومات تشغيل الصوت';
   const pre=d.createElement('pre');pre.id='p424AudioDiagnosticText';pre.textContent='لم يبدأ تشغيل التلاوة بعد.';
   det.append(sum,pre);det.addEventListener('toggle',refreshDiagnostic);grid.append(det)
  }
  markControls();return true;
 }
 function queue(){if(!queued){queued=true;w.requestAnimationFrame(()=>{queued=false;mount()})}}
 function start(){
  mount();const sheet=E('sequenceSheetV10');
  if(sheet&&!observer){
   observer=new MutationObserver(records=>{
    if(records.some(x=>x.type==='attributes'&&x.target===sheet&&sheet.classList.contains('open'))){
     const s=w.__BASAIR_B345_SEQUENCE__?.state;
     if(s?.running&&['audio','silent'].includes(s.mode))selected=s.mode;
    }
    queue();
   });
   observer.observe(sheet,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})
  }
 }
 d.addEventListener('basair:p371-audio-page-time',refreshDiagnostic);
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
 w.__BASAIR_P371_FOLLOW_SETTINGS__=Object.freeze({apply:mount,mode:()=>selected,selectMode:selectedMode});
})(window,document);
