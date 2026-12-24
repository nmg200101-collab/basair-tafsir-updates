/* Follow reading: group page time, voice and repetition without changing their native controls. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P371_FOLLOW_SETTINGS__)return;
const E=id=>d.getElementById(id);
const style=d.createElement('style');
style.id='p371FollowSettingsStyle';
style.textContent=`
#sequenceSheetV10 .sequencePanelV10{box-sizing:border-box!important;direction:rtl;max-height:min(92dvh,680px)!important;max-width:560px!important;padding:10px 14px max(12px,env(safe-area-inset-bottom))!important;overscroll-behavior:contain;overflow-y:auto!important}
#sequenceSheetV10 .sequenceTitleV10{padding:4px 0 8px!important;min-height:44px;align-items:center;gap:8px}
#sequenceSheetV10 #sequenceCloseV10{min-width:44px;min-height:44px;flex:none}
#sequenceSheetV10 #b106RateEnhancement{margin:3px 0 0!important;padding:0!important}
#sequenceSheetV10 #b106RateCaption{display:none!important}
#sequenceSheetV10 #b106RateReset{min-height:32px!important;padding:3px 6px!important;font-size:12px!important}
#sequenceSheetV10 .sequenceTitleV10 small{white-space:normal!important;line-height:1.45}
#sequenceSheetV10 .v170ReciterBlock{margin:4px 0 8px!important;padding:8px!important}
#sequenceSheetV10 .v170SequenceSettings{margin:4px 0 6px!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;align-items:start!important}
#sequenceSheetV10 .v170SequenceSettings>label{padding:7px!important;min-width:0!important;min-height:0!important;height:auto!important;box-sizing:border-box!important}
#sequenceSheetV10 select{width:100%!important;max-width:100%!important;min-width:0!important;min-height:42px!important;box-sizing:border-box!important;font-size:clamp(13px,3.7vw,16px)!important}
#sequenceSheetV10 .v170SequenceSettings>.p371-voice-mode{grid-column:1/-1!important}
#sequenceSheetV10 .v170SequenceSettings>label.p371-auto-rate{grid-column:1/-1!important}
#sequenceSheetV10 .p371-auto-rate #sequenceAudioRateV174,
#sequenceSheetV10 .p371-auto-rate #b106RateEnhancement{display:none!important}
#sequenceSheetV10 .p371-auto-speed{display:none}
#sequenceSheetV10 .p371-auto-rate .p371-auto-speed{display:block!important;line-height:1.55;font-weight:600;white-space:normal;overflow-wrap:anywhere}
#sequenceSheetV10 .p371-clock-note{grid-column:1/-1!important;width:auto!important;min-width:0!important}
#sequenceSheetV10 .p422-audio-check{grid-column:1/-1!important;border:1px solid currentColor;border-radius:9px;padding:7px;font-size:12px;line-height:1.5;overflow-wrap:anywhere}
#sequenceSheetV10 .p422-audio-check summary{cursor:pointer;font-weight:600}
#sequenceSheetV10 .p422-audio-check pre{white-space:pre-wrap;font:inherit;margin:5px 0 0;direction:rtl}

#sequenceSheetV10 .p371-clock-note{grid-column:1/-1;font:inherit;font-size:clamp(11px,3.2vw,13px);line-height:1.6;padding:4px 7px;color:inherit;white-space:normal;overflow-wrap:anywhere}
#sequenceSheetV10 :is(.sequenceModeV10,#r107RepeatHint){margin-block:4px!important}
#sequenceSheetV10 .sequenceModeV10{position:sticky!important;bottom:0!important;z-index:5!important;background:var(--card,var(--bg,#f6faf8))!important;padding-block:4px!important}
#sequenceSheetV10 .sequenceModeV10>button{min-width:0!important;min-height:58px!important;padding:6px!important;height:auto!important}
#sequenceSheetV10 .sequenceModeV10 small{display:none!important}
#sequenceSheetV10 :is(#r107RepeatHint,.sequenceHintV10){white-space:normal!important;overflow-wrap:anywhere;line-height:1.4!important;max-height:none!important;-webkit-line-clamp:unset!important}
@media(max-width:330px){#sequenceSheetV10 .sequencePanelV10{padding-inline:9px!important}}
`;
(d.head||d.documentElement).append(style);
const timing=()=>w.__BASAIR_P371_AUDIO_PAGE_TIME__;
const number=new Intl.NumberFormat('ar',{maximumFractionDigits:2});
function refreshAudioMessage(){
 const note=E('p371ClockNote'),control=E('p371AudioTimingMode'),engine=timing();
 if(!note||!control||!engine)return;
 const st=engine.status();
 if(st.mode==='target'||st.mode==='voice')control.value=st.mode;
 const voice=E('sequenceAudioRateV174'),label=voice?.closest('label'),auto=E('p371AutoRate');
 if(label)label.classList.toggle('p371-auto-rate',control.value==='target');
 // Preserve manual choice for the explicit voice mode; never display it
 // as though it governs the automatic target mode or overwrite its value.
 if(voice)voice.disabled=control.value==='target';
 const reset=E('b106ResetRate');if(reset)reset.disabled=control.value==='target';
 const seconds=n=>number.format(Math.round(n/1000))+' ث';
 let desc='بدون صوت: التمرير حسب زمن الصفحة. مع الصوت: التظليل والتمرير يتبعان صوت القارئ.';
 if(control.value==='target'){
  const requested=seconds(st.requestedMs);
  if(auto)auto.textContent=st.targetRate>0?'تلقائية حسب زمن الصفحة · ×'+number.format(st.targetRate):'تلقائية حسب زمن الصفحة';
  desc='زمن الصفحة المطلوب: '+requested+'.';
  if(!st.ready){
   desc+=' '+(st.reason==='unowned-reader-audio'?'الصوت الحالي خارج متابعة الصفحات؛ لا تُغيَّر سرعته تلقائيًا.':st.reason==='special-reciter'?'هذا التسجيل الخاص يتبع سرعة القارئ المختارة.':st.reason==='loading'?'جارٍ قراءة مدة تسجيل الصفحة لضبط السرعة.':st.reason==='verse-clip'?'مدة الصفحة غير متوفرة بعد؛ لا تُقطع الآيات.':'تُحسب السرعة والمدة الممكنة عند توفر مدة التسجيل.');
  }else{
   if(st.limited)desc+=' لا يمكن بلوغ هذا الزمن ضمن السرعة السليمة. الزمن الممكن: '+seconds(st.plannedMs)+'.';
   else desc+=' الزمن '+(st.approximate?'التقديري':'المحسوب')+': '+seconds(st.plannedMs)+'.';
   if(!st.preview&&st.decoderRejected)desc+=' المشغّل لم يحقق السرعة المطلوبة بعد محاولة التثبيت؛ الزمن المقاس: '+seconds(st.effectiveMs)+'.';
   else if(!st.preview&&st.reason==='paused')desc+=' المتابعة متوقفة مؤقتًا، يبقى الضبط محفوظًا.';
   else if(!st.preview&&st.reason==='loading')desc+=' انتظار جاهزية التسجيل لقياس السرعة.';
   else if(!st.preview&&(st.clockMismatch||st.observedRate!=null&&!st.active))desc+=' ساعة الصوت الفعلية تختلف عن السرعة المطلوبة؛ الزمن المقاس: '+seconds(st.effectiveMs)+'.';
   else if(!st.preview&&st.observedRate==null)desc+=' يجري قياس سرعة الصوت الفعلية.';
   else if(!st.preview&&st.active&&st.effectiveMs>0)desc+=' سرعة المشغّل: ×'+number.format(st.actualRate)+'.';
   if(!st.preview&&Number.isFinite(st.observedRate))desc+=' سرعة الصوت المقاسة: ×'+number.format(st.observedRate)+'.';
   if(st.remainingSeconds!=null)desc+=' المتبقي من موضعك: '+number.format(st.remainingSeconds)+' ث.';
   if(st.limited&&st.minMs>0)desc+=' نطاق زمن هذه الصفحة: '+number.format(Math.round(st.minMs/1000))+'–'+number.format(Math.round(st.maxMs/1000))+' ث.';
  }
  desc+=' لا تُحذف الآيات لتحقيق الزمن المطلوب.';
 }else desc='مع الصوت: تعتمد السرعة اليدوية المختارة ويظل التظليل والتمرير تابعين للصوت. زمن الصفحة يتحكم بالمتابعة بدون صوت فقط.';

 if(note.textContent!==desc)note.textContent=desc;
 const diag=E('p422AudioDiagnosticText'),details=engine.diagnostics?.();
 if(diag&&details){
  const current=details.current,q=current.transport==='none'?details.lastAudio:current;
  const rate=n=>Number.isFinite(n)?'×'+number.format(n):'—';
  const sec=n=>Number.isFinite(n)?seconds(n):'—';
  if(!q){diag.textContent='لم يبدأ اختبار الصوت بعد.';return}
  const routes={'native':'متابعة المصحف','colored':'متابعة الطبعة الملونة','legacy-page':'متابعة قديمة للصفحة','unowned-reader-audio':'مسار صوت غير تابع للمتابعة'};
  const states={'measured':'تم القياس','measuring':'جارٍ القياس','clock-mismatch':'اختلاف في ساعة المشغّل','decoder-mismatch':'المشغّل لم يطبق السرعة المطلوبة','waiting':'انتظار تحميل الصوت','unowned':'صوت خارج مسار المتابعة','idle':'متوقف'};
  const c=q.controls||{};
  const value=[
   current.transport==='none'?'آخر تشغيل محفوظ':'التشغيل الحالي',
   'الوضع: '+(q.mode==='voice'?'سرعة القارئ':'زمن الصفحة')+' · القارئ: '+q.reciter+' · صفحة '+q.page+(q.ayah?' · آية '+q.ayah:''),
   'المطلوب: '+sec(q.requestedMs)+' · مدة التسجيل: '+sec(q.naturalMs)+' · الممكن: '+sec(q.plannedMs)+(q.limited?' (ضمن نطاق السرعة)':''),
   'السرعة المطلوبة: '+rate(q.targetRate)+' · المضبوطة: '+rate(q.propertyRate)+' · المقاسة: '+rate(q.observedRate),
   'المسار: '+(routes[q.transport]||q.transport)+(q.special?' · '+q.special:'')+' · '+q.source,
   'الإعداد: '+(c.sequenceSpeedV10??'—')+' · المحفوظ: '+(c.canonical??'—')+' · سرعة يدوية: '+(c.sequenceAudioRateV174??'—'),
   'الحالة: '+(states[q.verification]||q.verification)+' · قياسات '+q.measurementSamples+' · محاولات تثبيت '+q.repairAttempts
  ].join('\n');
  if(diag.textContent!==value)diag.textContent=value;
 }
}
function apply(){
 const sheet=E('sequenceSheetV10'),grid=sheet?.querySelector('.v170SequenceSettings');
 const speed=E('sequenceSpeedV10'),voice=E('sequenceAudioRateV174');
 if(!sheet||!grid||!speed||!voice)return false;
 sheet.classList.add('p371-follow');
 const head=sheet.querySelector('.sequenceTitleV10 b');if(head)head.textContent='متابعة التلاوة';
 const intro=sheet.querySelector('.sequenceTitleV10 small');if(intro)intro.textContent='تبدأ المتابعة من موضعك الحالي.';
 if(!E('p371ClockNote')){
  const note=d.createElement('small');note.id='p371ClockNote';note.className='p371-clock-note';
  note.textContent='بدون صوت: يحدد زمن الصفحة سرعة التمرير. مع الصوت: تتبع الصفحة والتظليل تلاوة القارئ دون تقديمها.';
  const mode=d.createElement('label');mode.className='p371-voice-mode';
  const title=d.createElement('span');title.textContent='تزامن المتابعة مع الصوت';
  const select=d.createElement('select');select.id='p371AudioTimingMode';
  for(const [value,label] of [['target','زمن الصفحة (تلقائي)'],['voice','اتّباع سرعة القارئ (يدوي)']]){
   const option=d.createElement('option');option.value=value;option.textContent=label;select.append(option);
  }
  select.setAttribute('aria-describedby',note.id);
  select.addEventListener('change',()=>{timing()?.setMode(select.value);refreshAudioMessage();});
  select.disabled=!timing();mode.append(title,select);
  const before=grid.children[4]||null;grid.insertBefore(mode,before);grid.insertBefore(note,before);
  if(!E('p422AudioDiagnosticText')){
   const info=d.createElement('details');info.className='p422-audio-check';
   const title=d.createElement('summary');title.textContent='تشخيص سرعة الصوت · آخر قياس';
   const content=d.createElement('pre');content.id='p422AudioDiagnosticText';content.textContent='لم يبدأ اختبار الصوت بعد.';
   info.append(title,content);grid.append(info);
  }

  for(const el of [speed,voice]){
   const ids=(el.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);
   el.setAttribute('aria-describedby',[...new Set([...ids,note.id])].join(' '));
  }
 }
 const option=E('p371AudioTimingMode');if(option)option.disabled=!timing();
 if(!E('p371AutoRate')){const output=d.createElement('span');output.id='p371AutoRate';output.className='p371-auto-speed';voice.closest('label')?.append(output)}
 refreshAudioMessage();
 return true;
}
d.addEventListener('basair:p371-audio-page-time',()=>{const option=E('p371AudioTimingMode');if(option)option.disabled=!timing();refreshAudioMessage()});
d.addEventListener('click',e=>{if(e.target?.closest?.('#dockSequence,#sequenceAudioV10'))queueMicrotask(()=>timing()?.primePageDuration?.())},true);
if(!apply())d.addEventListener('DOMContentLoaded',apply,{once:true});
w.__BASAIR_P371_FOLLOW_SETTINGS__=Object.freeze({apply});
})(window,document);
