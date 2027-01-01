/* P431: native one-press follow actions below independent, scrollable settings. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P371_FOLLOW_SETTINGS__)return;
 const E=id=>d.getElementById(id),KEY='basair:tilawa:follow-sheet-mode:v1';
 const engine=()=>w.__BASAIR_P371_AUDIO_PAGE_TIME__;
 const ar=new Intl.NumberFormat('ar',{maximumFractionDigits:2});
 let selected='audio',queued=false,observer=null,lastOpen=false,dispatching=false;
 const startSelectors={audio:'#sequenceAudio,#sequenceAudioV10,#sequenceAudioB336,#sequenceAudioB337,#sequenceAudioB338,#sequenceAudioB339,#sequenceAudioB340,#sequenceAudioB345,[data-b336-sequence="audio"],[data-b337-sequence="audio"],[data-b338-sequence="audio"],[data-b339-sequence="audio"],[data-b340-sequence="audio"],[data-b345-sequence="audio"],#p212Audio',silent:'#sequenceSilent,#sequenceSilentV10,#sequenceSilentV177,#sequenceSilentV178,#sequenceSilentB336,#sequenceSilentB337,#sequenceSilentB338,#sequenceSilentB339,#sequenceSilentB340,#sequenceSilentB345,[data-b336-sequence="silent"],[data-b337-sequence="silent"],[data-b338-sequence="silent"],[data-b339-sequence="silent"],[data-b340-sequence="silent"],[data-b345-sequence="silent"],#p212Silent'};
 try{if(w.localStorage.getItem(KEY)==='silent')selected='silent'}catch(_){}
 const css=d.createElement('style');css.id='p424FollowSettingsStyle';css.textContent=`
 #sequenceSheetV10[data-p427-follow] .sequencePanelV10{box-sizing:border-box!important;direction:rtl;display:flex!important;flex-flow:column nowrap!important;top:auto!important;bottom:max(6px,env(safe-area-inset-bottom))!important;left:6px!important;right:6px!important;width:auto!important;min-height:0!important;height:auto!important;max-height:min(68dvh,calc(100dvh - max(8px,env(safe-area-inset-top)) - max(6px,env(safe-area-inset-bottom))))!important;max-width:560px!important;padding:7px 10px 8px!important;overscroll-behavior:contain;overflow:hidden!important}
 #sequenceSheetV10[data-p427-follow] .sequenceGrabV10{position:static!important;flex:none;margin:0 auto 3px!important}
 #sequenceSheetV10[data-p427-follow] .sequenceTitleV10{position:static!important;padding:3px 0 5px!important;min-height:40px!important;align-items:center;gap:8px;flex:none}
 #sequenceSheetV10 .sequenceTitleV10 small{white-space:normal!important;line-height:1.3}
 #sequenceSheetV10 #sequenceCloseV10{min-width:40px;min-height:40px;flex:none}
 #sequenceSheetV10[data-p427-follow] .sequenceModeV10{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;position:static!important;margin:4px 0 5px!important;padding:0!important;gap:6px!important;flex:none}
 #sequenceSheetV10[data-p427-follow] .sequenceModeV10>button{display:none!important}
 #sequenceSheetV10[data-p427-follow] .sequenceModeV10>button[data-p427-primary]{display:flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;grid-column:auto!important;width:100%!important;min-width:0!important;min-height:48px!important;height:auto!important;padding:6px!important;font-size:clamp(13px,3.7vw,16px)!important;border-radius:10px!important;font-weight:800!important}
 #sequenceSheetV10[data-p427-follow] .sequenceModeV10>button[data-p427-primary="audio"]{background:#105b4a!important;border-color:#105b4a!important;color:#fff!important}
 #sequenceSheetV10[data-p427-follow] .sequenceModeV10>button[data-p427-primary="silent"]{background:var(--paper,#fff)!important;border-color:var(--line,#b7d0c4)!important;color:var(--ink,#183f32)!important}
 #sequenceSheetV10[data-p427-follow] .sequenceModeV10>button[data-p427-primary] :is(b,span){font-size:inherit!important;line-height:1.25!important;margin:0!important;font-weight:inherit!important}
 #sequenceSheetV10[data-p427-follow] .sequenceModeV10>button[data-p368-wait]{opacity:.55!important;pointer-events:none!important}
 #sequenceSheetV10[data-p427-active="audio"] .sequenceModeV10>button[data-p427-primary="audio"],#sequenceSheetV10[data-p427-active="silent"] .sequenceModeV10>button[data-p427-primary="silent"]{display:none!important}
 #sequenceSheetV10[data-p427-active="audio"] .sequenceModeV10,#sequenceSheetV10[data-p427-active="silent"] .sequenceModeV10{grid-template-columns:1fr!important}
 #sequenceSheetV10 #p427FollowStatus{flex:none;font-size:12px;line-height:1.3;margin:0 0 3px;color:inherit}
 #sequenceSheetV10 #p427FollowStatus[hidden]{display:none!important}
 #sequenceSheetV10 #p427FollowSettingsScroll{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:thin!important;padding:0 1px 2px!important}
 #sequenceSheetV10 #p424FollowTabs{display:grid!important;grid-template-columns:1fr 1fr;gap:5px;margin:3px 0 4px}
 #sequenceSheetV10 #p424FollowTabs button{width:100%;min-height:34px;padding:5px;border:1px solid var(--line,#bed8cd);border-radius:8px;background:var(--paper,#fff);color:var(--ink,#183f32);font:inherit;font-size:12px!important;font-weight:700}
 #sequenceSheetV10 #p424FollowTabs button[aria-selected="true"]{border-color:#21755f!important;box-shadow:inset 0 -2px #21755f!important;background:#dceee7!important;color:#174f40!important}
 #sequenceSheetV10 #p427FollowSettingsLabel{font-size:12px;margin:2px 0;color:inherit;font-weight:700}
 #sequenceSheetV10[data-p424-mode="audio"] [data-p424-only="silent"],#sequenceSheetV10[data-p424-mode="silent"] [data-p424-only="audio"]{display:none!important}
 #sequenceSheetV10 #v194s4FinalNote,#sequenceSheetV10 #b106RateCaption{display:none!important}
 #sequenceSheetV10 .v170ReciterBlock{margin:3px 0 4px!important;padding:6px!important}
 #sequenceSheetV10 .v170SequenceSettings{margin:4px 0 6px!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;align-items:start!important}
 #sequenceSheetV10 .v170SequenceSettings>label{padding:5px!important;min-width:0!important;height:auto!important;min-height:0!important;box-sizing:border-box!important;grid-column:auto!important}
 #sequenceSheetV10 .v170SequenceSettings>label[data-p424-only="silent"],#sequenceSheetV10 .v170SequenceSettings>label[data-p424-voice]{grid-column:1/-1!important}
 #sequenceSheetV10 select{width:100%!important;max-width:100%!important;min-width:0!important;min-height:34px!important;box-sizing:border-box!important;font-size:clamp(13px,3.7vw,15px)!important}
 #sequenceSheetV10 #b106RateEnhancement{margin:3px 0 0!important;padding:0!important}
 #sequenceSheetV10 #b106ResetRate{min-height:30px!important;padding:2px 5px!important;font-size:11px!important}
 #sequenceSheetV10 [data-p380-duration="v180SleepTimer"]{grid-column:1/-1!important;order:98;box-sizing:border-box;border:1px solid var(--line,#bed8cd);padding:5px;border-radius:10px}
 #sequenceSheetV10 [data-p380-duration="v180SleepTimer"]>label{padding:0!important;border:0!important;background:transparent!important;font-size:.87em!important}
 #sequenceSheetV10 #p424FollowHelp{font:inherit;font-size:clamp(11px,3.2vw,13px);line-height:1.55;margin:3px 0 6px;color:inherit;white-space:normal;overflow-wrap:anywhere}
 #sequenceSheetV10 .p424-audio-check{grid-column:1/-1!important;order:99;border:1px solid var(--line,#bed8cd);border-radius:9px;padding:7px;font-size:12px;line-height:1.5;overflow-wrap:anywhere}
 #sequenceSheetV10 .p424-audio-check summary{cursor:pointer;font-weight:600}
 #sequenceSheetV10 .p424-audio-check pre{white-space:pre-wrap;font:inherit;margin:5px 0 0;direction:rtl}
 #sequenceSheetV10 :is(.sequenceModeV10,#r107RepeatHint){margin-block:4px!important}
 #sequenceSheetV10 .sequenceModeV10 small{display:none!important}
 #sequenceSheetV10 :is(#r107RepeatHint,.sequenceHintV10){white-space:normal!important;overflow-wrap:anywhere;line-height:1.4!important;max-height:none!important;-webkit-line-clamp:unset!important}
 #sequenceSheetV10[data-p424-mode="silent"] #r107RepeatCountNote{display:none!important}
 #sequenceSheetV10[data-p427-follow] .v170ReciterBlock label small{display:none!important}
 @media(max-width:330px){#sequenceSheetV10[data-p427-follow] .sequencePanelV10{padding-inline:7px!important}}
 @media(orientation:landscape) and (max-height:450px){#sequenceSheetV10[data-p427-follow] .sequencePanelV10{top:auto!important;max-height:82dvh!important;padding-block:4px!important}#sequenceSheetV10[data-p427-follow] .sequenceTitleV10{min-height:36px!important}#sequenceSheetV10[data-p427-follow] .sequenceModeV10>button[data-p427-primary]{min-height:40px!important}}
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
 function currentMode(){
  const native=w.__BASAIR_B345_SEQUENCE__?.state;
  if(native?.running&&['audio','silent'].includes(native.mode))return native.mode;
  const colored=w.__BASAIR_P212_TAJWID_STATIC_FOLLOW__?.status?.();
  return colored?.running&&['audio','silent'].includes(colored.mode)?colored.mode:'';
 }
 function nativeAction(mode){
  const colored=d.body?.getAttribute('data-p212-tajwid-route')==='1';
  return E(colored?(mode==='audio'?'p212Audio':'p212Silent'):(mode==='audio'?'sequenceAudioV10':'sequenceSilentV178'));
 }
 function startFromGesture(mode,ev){
  ev.preventDefault();ev.stopPropagation();
  const sheet=E('sequenceSheetV10'),native=nativeAction(mode);
  if(dispatching||!sheet?.classList.contains('open')||currentMode()===mode||!native||native.disabled||native.hasAttribute('data-p368-wait'))return;
  dispatching=true;
  try{
   // One trusted click (also activated by keyboard/assistive technology)
   // gives one canonical start, even when slow native work stretches the
   // physical pointerup/touchend/click triplet beyond B345 debounce.
   // Keep the native controls and owners completely intact. Forward the
   // existing P359/P375 pointerdown readiness/page checks synchronously
   // before the existing native click route; never call the audio engine.
   const P=w.PointerEvent||w.MouseEvent;
   native.dispatchEvent(new P('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch',isPrimary:true}));
   if(!native.disabled&&!native.hasAttribute('data-p368-wait')&&sheet.classList.contains('open'))native.click();
  }finally{dispatching=false;queue()}
 }
 function syncStartButtons(sheet){
  // Existing route buttons are kept offscreen as native dispatch targets,
  // because their legacy capture listeners start on three event types.
  const row=sheet.querySelector('.sequenceModeV10');if(!row)return;
  for(const mode of ['audio','silent'])for(const n of sheet.querySelectorAll(startSelectors[mode])){
   if(n.style.getPropertyValue('display')!=='none'||n.style.getPropertyPriority('display')!=='important')n.style.setProperty('display','none','important');
  }
  for(const mode of ['audio','silent']){
   const id=mode==='audio'?'p427FollowAudioStart':'p427FollowSilentStart';
   let b=E(id);
   if(!b){
    b=d.createElement('button');b.id=id;b.type='button';b.dataset.p427Primary=mode;
    const title=mode==='audio'?'مع الصوت':'بدون صوت';
    b.setAttribute('aria-label','ابدأ متابعة التلاوة '+title);
    const icon=d.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent=mode==='audio'?'🔊':'▤';
    const name=d.createElement('b');name.textContent=title;b.append(icon,name);
    b.addEventListener('click',ev=>startFromGesture(mode,ev));row.append(b);
   }
   const native=nativeAction(mode),wait=!!native?.hasAttribute('data-p368-wait'),blocked=!native||native.disabled||wait;
   if(b.disabled!==blocked)b.disabled=blocked;
   if(b.hasAttribute('data-p368-wait')!==wait)b.toggleAttribute('data-p368-wait',wait);
  }
  const active=currentMode();
  if(active){
   if(sheet.dataset.p427Active!==active)sheet.dataset.p427Active=active;
  }else if(sheet.hasAttribute('data-p427-active'))sheet.removeAttribute('data-p427-active');
  const notice=E('p427FollowStatus');
  if(notice){notice.hidden=!active;text(notice,active==='audio'?'المتابعة مع الصوت تعمل الآن.':'المتابعة بدون صوت تعمل الآن.')}
 }
 function selectedMode(mode,persist=true){
  const sheet=E('sequenceSheetV10');if(!sheet||!['audio','silent'].includes(mode))return false;
  selected=mode;if(sheet.dataset.p424Mode!==mode)sheet.dataset.p424Mode=mode;syncStartButtons(sheet);
  if(persist)try{w.localStorage.setItem(KEY,selected)}catch(_){}
  for(const [id,k] of [['p424FollowAudioTab','audio'],['p424FollowSilentTab','silent']]){const b=E(id),v=String(mode===k);if(b?.getAttribute('aria-selected')!==v)b?.setAttribute('aria-selected',v);}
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
  mark(E('r107RepeatHint'),'audio');mark(E('r107RepeatCountNote'),'audio');mark(E('p424AudioDiagnostic'),'audio');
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
  const panel=sheet.querySelector('.sequencePanelV10'),actions=sheet.querySelector('.sequenceModeV10');
  if(!panel||!actions)return false;
  if(!sheet.hasAttribute('data-p427-follow'))sheet.setAttribute('data-p427-follow','');
  text(head.querySelector('b'),'متابعة التلاوة');text(head.querySelector('small'),'اضبط الإعدادات أو ابدأ مباشرة من الأسفل.');
  let status=E('p427FollowStatus');if(!status){status=d.createElement('div');status.id='p427FollowStatus';status.hidden=true;status.setAttribute('role','status');head.after(status)}
  if(status.previousElementSibling!==head)head.after(status);
  let scroll=E('p427FollowSettingsScroll');
  if(!scroll){scroll=d.createElement('div');scroll.id='p427FollowSettingsScroll';scroll.setAttribute('role','region');scroll.setAttribute('aria-label','إعدادات متابعة التلاوة');status.after(scroll)}
  if(scroll.previousElementSibling!==status)status.after(scroll);
  if(actions.previousElementSibling!==scroll)scroll.after(actions);
  // Keep the header and bottom start row visible while only settings scroll.
  // Move existing input nodes intact, retaining their values/listeners.
  for(const n of [...panel.children])if(n!==head&&n!==status&&n!==actions&&n!==scroll&&!n.classList.contains('sequenceGrabV10'))scroll.append(n);

  // Remove old adaptive UI only if a legacy node survived a migration.
  for(const id of ['p371AudioTimingMode','p371ClockNote','p371AutoRate','p422AudioDiagnosticText']){
   const n=E(id);if(!n)continue;(id==='p371AudioTimingMode'?n.closest('label'):id==='p422AudioDiagnosticText'?n.closest('details'):n)?.remove()
  }
  const voiceLabel=label('sequenceAudioRateV174');if(voiceLabel?.classList.contains('p371-auto-rate'))voiceLabel.classList.remove('p371-auto-rate');
  if(!E('p424FollowTabs')){
   const tabs=d.createElement('div');tabs.id='p424FollowTabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','اختيار إعدادات المتابعة فقط');
   for(const [id,k,name] of [['p424FollowAudioTab','audio','إعدادات الصوت'],['p424FollowSilentTab','silent','إعدادات بدون صوت']]){
    const b=d.createElement('button');b.id=id;b.type='button';b.textContent=name;b.setAttribute('role','tab');b.addEventListener('click',()=>selectedMode(k));tabs.append(b)
   }
   const category=d.createElement('div');category.id='p427FollowSettingsLabel';category.textContent='الإعدادات (اختياري)';scroll.prepend(category,tabs);const help=d.createElement('div');help.id='p424FollowHelp';tabs.after(help);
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
    const open=sheet.classList.contains('open');
    if(lastOpen!==open){
     lastOpen=open;const active=currentMode();
     if(active)selectedMode(active); // persist only the actually started mode
     if(open)E('p427FollowSettingsScroll')?.scrollTo(0,0);
    }
    queue();
   });
   observer.observe(sheet,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','disabled']});
   if(d.body)observer.observe(d.body,{attributes:true,attributeFilter:['data-p212-tajwid-route','data-p212-tajwid-running']});
  }
 }
 // B345 intercepts the old start handler, which previously wrote v170Repeat.
 // Save only an explicit repeat-count change here, so opening settings or
 // choosing silent cannot reset the user's preferred count/loop.
 d.addEventListener('change',ev=>{
  const n=ev.target;
  if(n!==E('sequenceRepeatV17')||!['1','2','3','5','loop'].includes(n.value))return;
  try{w.localStorage.setItem('v170Repeat',n.value)}catch(_){}
 },true);
 d.addEventListener('basair:p371-audio-page-time',refreshDiagnostic);
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
 w.__BASAIR_P371_FOLLOW_SETTINGS__=Object.freeze({apply:mount,mode:()=>selected,selectMode:selectedMode,version:427});
})(window,document);
