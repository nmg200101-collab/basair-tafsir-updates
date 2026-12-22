/* Follow reading: group page time, voice and repetition without changing their native controls. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P371_FOLLOW_SETTINGS__)return;
const E=id=>d.getElementById(id);
const style=d.createElement('style');
style.id='p371FollowSettingsStyle';
style.textContent=`
#sequenceSheetV10.p371-follow .sequencePanelV10{box-sizing:border-box!important;direction:rtl;max-height:min(92dvh,680px)!important;max-width:560px!important;padding:10px 14px max(12px,env(safe-area-inset-bottom))!important;overscroll-behavior:contain;overflow-y:auto!important}
#sequenceSheetV10.p371-follow .sequenceTitleV10{padding:4px 0 8px!important;min-height:44px;align-items:center;gap:8px}
#sequenceSheetV10.p371-follow #sequenceCloseV10{min-width:44px;min-height:44px;flex:none}
#sequenceSheetV10.p371-follow #b106RateEnhancement{margin:3px 0 0!important;padding:0!important}
#sequenceSheetV10.p371-follow #b106RateCaption{display:none!important}
#sequenceSheetV10.p371-follow #b106RateReset{min-height:32px!important;padding:3px 6px!important;font-size:12px!important}
#sequenceSheetV10.p371-follow .sequenceTitleV10 small{white-space:normal!important;line-height:1.45}
#sequenceSheetV10.p371-follow .v170ReciterBlock{margin:4px 0 8px!important;padding:8px!important}
#sequenceSheetV10.p371-follow .v170SequenceSettings{margin:4px 0 6px!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;align-items:start!important}
#sequenceSheetV10.p371-follow .v170SequenceSettings>label{padding:7px!important;min-width:0!important;min-height:0!important;height:auto!important;box-sizing:border-box!important}
#sequenceSheetV10.p371-follow select{width:100%!important;max-width:100%!important;min-width:0!important;min-height:42px!important;box-sizing:border-box!important;font-size:clamp(13px,3.7vw,16px)!important}
#sequenceSheetV10.p371-follow .v170SequenceSettings>.p371-voice-mode{grid-column:1/-1}
#sequenceSheetV10.p371-follow .p371-clock-note{grid-column:1/-1;font:inherit;font-size:clamp(11px,3.2vw,13px);line-height:1.6;padding:4px 7px;color:inherit;white-space:normal;overflow-wrap:anywhere}
#sequenceSheetV10.p371-follow :is(.sequenceModeV10,#r107RepeatHint){margin-block:4px!important}
#sequenceSheetV10.p371-follow .sequenceModeV10{position:sticky!important;bottom:0!important;z-index:5!important;background:var(--card,var(--bg,#f6faf8))!important;padding-block:4px!important}
#sequenceSheetV10.p371-follow .sequenceModeV10>button{min-width:0!important;min-height:58px!important;padding:6px!important;height:auto!important}
#sequenceSheetV10.p371-follow .sequenceModeV10 small{display:none!important}
#sequenceSheetV10.p371-follow :is(#r107RepeatHint,.sequenceHintV10){white-space:normal!important;overflow-wrap:anywhere;line-height:1.4!important;max-height:none!important;-webkit-line-clamp:unset!important}
@media(max-width:330px){#sequenceSheetV10.p371-follow .sequencePanelV10{padding-inline:9px!important}}
`;
(d.head||d.documentElement).append(style);
const timing=()=>w.__BASAIR_P371_AUDIO_PAGE_TIME__;
const number=new Intl.NumberFormat('ar',{maximumFractionDigits:2});
function refreshAudioMessage(){
 const note=E('p371ClockNote'),control=E('p371AudioTimingMode'),engine=timing();
 if(!note||!control||!engine)return;
 const st=engine.status();
 if(st.mode==='target'||st.mode==='voice')control.value=st.mode;
 let desc='بدون صوت: التمرير حسب زمن الصفحة. مع الصوت: اختيار زمن الصفحة يضبط سرعة القارئ تلقائيًا؛ التمرير والتظليل يتبعان التلاوة.';
 if(control.value==='target'){
  desc='مع الصوت: سرعة القارئ تتكيّف تلقائيًا مع زمن الصفحة، ضمن الحدود المتاحة ودون قطع الآيات.';
  if(st.reason==='loading')desc='جارٍ قراءة مدة تسجيل الصفحة لضبط سرعة القارئ.';
  if(st.reason==='special-reciter')desc='هذا المسار الخاص يتّبع سرعة القارئ المختارة، ولا يعاد توقيت مقاطعه.';
  if(st.reason==='verse-clip')desc='مدة تسجيل الصفحة غير متوفرة بعد؛ يُشغَّل صوت الآية دون قطع.';
  if(st.reason==='clock-mismatch')desc='تم ضبط سرعة المشغّل، لكن ساعة الصوت الفعلية لا تطابقها بعد؛ يجري تثبيت السرعة دون قطع التلاوة.';
  if(st.reason==='unsupported')desc='تعذّر تطبيق السرعة المطلوبة على مشغّل الصوت.';

  if(st.active&&st.effectiveMs>0){
   desc+=' المطلوب: '+number.format(Math.round(st.requestedMs/1000))+' ث. السرعة المضبوطة: ×'+number.format(st.actualRate)+'.';
   if(Number.isFinite(st.observedRate))desc+=' سرعة الصوت المقاسة: ×'+number.format(st.observedRate)+'.';
   desc+=' '+(st.approximate?'الزمن التقديري للصفحة كاملة: ':'زمن الصفحة كاملة بهذه السرعة: ')+number.format(Math.round(st.effectiveMs/1000))+' ث.';
   if(st.remainingSeconds!=null)desc+=' المتبقي من موضعك: '+number.format(st.remainingSeconds)+' ث.';
   if(st.limited&&st.minMs>0)desc+=' نطاق هذه الصفحة: '+number.format(Math.ceil(st.minMs/1000))+'–'+number.format(Math.floor(st.maxMs/1000))+' ث؛ لن تُقصّ التلاوة لتطابق الزمن المطلوب.';
  }
 }
 if(note.textContent!==desc)note.textContent=desc;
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
  for(const [value,label] of [['voice','اتّباع سرعة القارئ'],['target','مزامنة زمن الصفحة (حسب التسجيل)']]){
   const option=d.createElement('option');option.value=value;option.textContent=label;select.append(option);
  }
  select.setAttribute('aria-describedby',note.id);
  select.addEventListener('change',()=>{timing()?.setMode(select.value);refreshAudioMessage();});
  select.disabled=!timing();mode.append(title,select);
  const before=grid.children[4]||null;grid.insertBefore(mode,before);grid.insertBefore(note,before);

  for(const el of [speed,voice]){
   const ids=(el.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean);
   el.setAttribute('aria-describedby',[...new Set([...ids,note.id])].join(' '));
  }
 }
 const option=E('p371AudioTimingMode');if(option)option.disabled=!timing();
 refreshAudioMessage();
 return true;
}
d.addEventListener('basair:p371-audio-page-time',()=>{const option=E('p371AudioTimingMode');if(option)option.disabled=!timing();refreshAudioMessage()});
if(!apply())d.addEventListener('DOMContentLoaded',apply,{once:true});
w.__BASAIR_P371_FOLLOW_SETTINGS__=Object.freeze({apply});
})(window,document);
