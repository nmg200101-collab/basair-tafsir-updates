/* Basair — measure active follow time, never own the reader or audio transport. */
((w,d)=>{
 'use strict';
 const NAME='__BASAIR_P380_FOLLOW_DURATION__';
 if(w[NAME])return;
 const KEY='basair:tilawa:follow-duration:v1';
 const PRESETS=new Set(['1','5','10','15','30']);
 const IDS=['v180SleepTimer','v180SleepTimerSettings'];
 const MIN=1,MAX=300;
 const E=id=>d.getElementById(id), now=()=>w.performance.now(), ctl=()=>w.__BASAIR_B345_SEQUENCE__;
 const whole=n=>Number.isInteger(n)&&n>=MIN&&n<=MAX;
 const ar=new Intl.NumberFormat('ar',{useGrouping:false});
 let pref=load(),running=null,lastResult=null,timer=0,serial=0,queued=false,parked=false;
 const rows=new Map(), mediaWaiting=new WeakSet();
 function load(){
  try{
   const saved=JSON.parse(w.localStorage.getItem(KEY)||'null');
   if(saved&&(saved.mode==='off'||saved.mode==='page'||PRESETS.has(saved.mode)||saved.mode==='custom')&&whole(saved.custom))return saved;
   const old=w.localStorage.getItem('v180Sleep');
   return {mode:old==='page'?'page':PRESETS.has(old)?old:whole(Number(old))?'custom':'off',custom:whole(Number(old))?Number(old):20};
  }catch(_){return {mode:'off',custom:20}}
 }
 function persist(){
  try{w.localStorage.setItem(KEY,JSON.stringify(pref))}catch(_){}
 }
 function legacy(){
  const v=pref.mode==='page'?'page':'off';
  try{if(w.localStorage.getItem('v180Sleep')!==v)w.localStorage.setItem('v180Sleep',v)}catch(_){}
  for(const id of IDS){const x=E(id);if(x&&x.value!==v&&Array.from(x.options||[]).some(o=>o.value===v))x.value=v}
 }
 function duration(){
  if(pref.mode==='custom')return pref.custom*60000;
  return PRESETS.has(pref.mode)?Number(pref.mode)*60000:0;
 }
 function active(s){
  if(!s||s.paused||s.surfaceBusy)return false;
  if(s.mode==='silent')return !d.hidden;
  const a=E('tilawaAudio');
  return s.mode==='audio'&&a&&!a.paused&&!a.ended&&!a.seeking&&!s.audioEnding&&a.readyState>=2&&!mediaWaiting.has(a);
 }
 function valid(c,s){return c?.state===s&&s?.running===true&&['silent','audio'].includes(s.mode)}
 function tick(){
  const c=ctl(),s=c?.state,t=now(),limit=duration();
  if(!valid(c,s)||!limit){running=null;render();return}
  if(!running||running.s!==s||running.start!==s.starts||running.edit!==serial){
   running={s,start:s.starts,edit:serial,at:t,spent:0,count:!!active(s),stopped:false};
  }
  const job=running;
  if(job.count&&!job.stopped)job.spent+=Math.max(0,t-job.at);
  job.at=t;job.count=!!active(s);
  if(!job.stopped&&job.count&&job.spent>=limit&&typeof c.stop==='function'){
   // Mark before calling native stop; event callbacks can run synchronously.
   job.stopped=true;
   const page=Number(s.page)||null,mode=s.mode;
   c.stop();
   lastResult={page,mode,elapsedMs:Math.round(job.spent)};
   try{if(typeof w.toast==='function')w.toast('انتهى مؤقت متابعة التلاوة')}catch(_){}
  }
  render();
 }
 function modeText(){
  if(pref.mode==='off')return 'المؤقت متوقف';
  if(pref.mode==='page')return 'التوقف عند نهاية الصفحة الحالية';
  if(!running)return 'يبدأ عند تشغيل المتابعة';
  const rest=Math.max(0,Math.ceil((duration()-running.spent)/1000));
  const m=Math.floor(rest/60),s=rest%60;
  return (running.count?'المتبقي: ':'متوقف مؤقتًا، المتبقي: ')+ar.format(m)+':'+('٠'+ar.format(s)).slice(-2);
 }
 function render(){
  const msg=modeText();
  for(const ui of rows.values()){
   if(ui.select.value!==pref.mode)ui.select.value=pref.mode;
   ui.custom.hidden=pref.mode!=='custom';
   if(d.activeElement!==ui.input&&ui.input.value!==String(pref.custom))ui.input.value=String(pref.custom);
   if(ui.note.textContent!==msg)ui.note.textContent=msg;
  }
 }
 function set(mode,n){
  if(!['off','page','custom'].includes(mode)&&!PRESETS.has(mode))return false;
  if(mode==='custom'&&n!=null&&!whole(n))return false;
  const custom=mode==='custom'&&n!=null?n:pref.custom;
  if(pref.mode!==mode||pref.custom!==custom){pref={mode,custom};serial++;persist()}
  legacy();tick();return true;
 }
 let css=false;
 function installStyle(){
  if(css||!d.head)return;css=true;
  const s=d.createElement('style');
  s.textContent='[data-p380-legacy-timer],[data-p380-duration] [hidden]{display:none!important} [data-p380-duration]{display:flex!important;min-width:0;flex-direction:column;gap:.24em;font-size:.91em} [data-p380-duration] label{display:flex;flex-direction:column;min-width:0} [data-p380-duration] .p380-duration-time{font-size:.82em;line-height:1.3} [data-p380-duration] :is(select,input){max-width:100%;min-width:0;box-sizing:border-box}';
  d.head.append(s);
 }
 function mount(){
  installStyle();
  for(const id of IDS){
   const old=E(id),label=old?.closest('label'),prior=rows.get(id);
   const sheet=E('sequenceSheetV10');
   const speed=sheet?.querySelector('#sequenceSpeedV10');
   const anchor=id==='v180SleepTimer'?(speed?.closest('label')||speed?.parentElement):label;
   if(label)label.dataset.p380LegacyTimer='1';
   if(!anchor?.parentNode)continue;
   if(prior?.anchor===anchor&&prior.box.isConnected&&prior.box.parentNode===anchor.parentNode)continue;
   prior?.box.remove();
   const box=d.createElement('div');box.dataset.p380Duration=id;box.dir='rtl';
   const selectId='p380-'+id+'-preset',inpId='p380-'+id+'-minutes',infoId='p380-'+id+'-description';
   const l=d.createElement('label');l.htmlFor=selectId;l.textContent='مدة المتابعة';
   const select=d.createElement('select');select.id=selectId;select.setAttribute('aria-describedby',infoId);
   const labels=[['off','بدون مؤقت'],['1','دقيقة واحدة'],['5','٥ دقائق'],['10','١٠ دقائق'],['15','١٥ دقيقة'],['30','٣٠ دقيقة'],['custom','مدة مخصصة'],['page','نهاية الصفحة الحالية']];
   for(const [value,name] of labels){const o=d.createElement('option');o.value=value;o.textContent=name;select.append(o)}
   l.append(select);
   const help=d.createElement('span');help.id=infoId;help.hidden=true;help.textContent='يحسب وقت المتابعة الفعلي فقط. لا يحسب وقت الإيقاف المؤقت.';
   const custom=d.createElement('label');custom.htmlFor=inpId;custom.textContent='عدد الدقائق (١ إلى ٣٠٠)';
   const input=d.createElement('input');input.id=inpId;input.type='number';input.inputMode='numeric';input.min=String(MIN);input.max=String(MAX);input.step='1';input.required=true;
   const alert=d.createElement('span');alert.setAttribute('role','alert');alert.hidden=true;
   custom.append(input,alert);
   const note=d.createElement('span');note.className='p380-duration-time';note.setAttribute('aria-hidden','true');
   select.addEventListener('change',()=>{set(select.value);if(select.value==='custom')input.focus()});
   input.addEventListener('change',()=>{
    const n=input.valueAsNumber,ok=whole(n);
    input.setAttribute('aria-invalid',ok?'false':'true');
    alert.hidden=ok;
    alert.textContent=ok?'':'اكتب عدد دقائق صحيحًا من ١ إلى ٣٠٠.';
    if(ok)set('custom',n);
   });
   box.append(l,help,custom,note);anchor.after(box);
   rows.set(id,{anchor,box,select,input,custom,note});
  }
  legacy();render();
 }
 function soon(){
  if(queued||parked)return;queued=true;
  queueMicrotask(()=>{queued=false;if(!parked)tick()});
 }
 function loop(){
  if(parked)return;
  mount();tick();timer=w.setTimeout(loop,running?100:500);
 }
 for(const ev of ['playing','pause','waiting','seeking','seeked','ended','emptied'])
  d.addEventListener(ev,e=>{
   const a=e.target;if(a!==E('tilawaAudio')||!a)return;
   if(ev==='waiting'||ev==='seeking'||ev==='emptied')mediaWaiting.add(a);
   else if(ev==='playing'||ev==='seeked')mediaWaiting.delete(a);
   soon();
  },true);
 for(const ev of ['click','pointerup','touchend','keydown'])d.addEventListener(ev,e=>{
  if(e.target?.closest?.('#sequenceMiniPause,#sequenceMiniStop,#sequenceSilentV10,#sequenceAudioV10,[data-b345-sequence]'))soon();
 },true);
 d.addEventListener('visibilitychange',soon);
 w.addEventListener('pagehide',()=>{tick();parked=true;w.clearTimeout(timer);if(running)running.count=false});
 w.addEventListener('pageshow',e=>{if(e.persisted&&parked){parked=false;loop()}});
 w[NAME]=Object.freeze({setMode:set,status:()=>({mode:pref.mode,custom:pref.custom,elapsedMs:Math.round(running?.spent||0),active:!!running?.count,remainingMs:running?Math.max(0,duration()-running.spent):null,last:lastResult})});
 persist();loop();
})(window,document);
