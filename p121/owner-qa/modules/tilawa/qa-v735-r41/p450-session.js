/* BASAIR P450 — three session identities in the existing Tilawa reader.
 * This source-only module is appended to protected Tilawa after its existing
 * owners. It delegates all reading, position capture, settings, audio, page
 * geometry and navigation to P327. No Hifz routing or memorization marks.
 */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P450_TILAWA_SESSIONS__)return;
 const KEY='basair:tilawa-sessions:v1', PENDING=KEY+':pending', RUNTIME=KEY+':runtime',
       CANON='basair:tilawa-resume:v1', KINDS=['tilawa','review','memorize'];
 const LABEL={tilawa:'تلاوة',review:'مراجعة الحفظ',memorize:'حفظ جديد'};
 const ICON={tilawa:'۞',review:'↻',memorize:'◇'};
 const FOLLOW={tilawa:'متابعة التلاوة',review:'متابعة المراجعة',memorize:'متابعة الحفظ'}, START={tilawa:'بدء التلاوة',review:'بدء المراجعة',memorize:'بدء الحفظ'};
 const E=id=>d.getElementById(id), API=()=>w.__BASAIR_P327_RESUME__, MAP=()=>w.__BASAIR_P327_READER__;
 const iso=()=>w.__BASAIR_READER_ISOLATION_493__;
 const validKind=k=>KINDS.includes(k), isInt=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
 const raw=(k)=>{try{return w.localStorage.getItem(k)}catch(_){return null}};
 const put=(k,v)=>{try{if(v===null)w.localStorage.removeItem(k);else w.localStorage.setItem(k,v);return true}catch(_){return false}};
 const json=k=>{try{return JSON.parse(raw(k)||'null')}catch(_){return null}};
 const runtime=(k)=>{try{if(k===undefined)return w.sessionStorage.getItem(RUNTIME);if(k===null)w.sessionStorage.removeItem(RUNTIME);else w.sessionStorage.setItem(RUNTIME,k)}catch(_){}return null};
 const quran=()=>w.LOCAL_QURAN||w.Q||w.__BASAIR_TAFSIR_CORE__?.q||[];
 const number=(n)=>Number(n).toLocaleString('ar-EG');
 const fonts=['original','digital','uthmani','amiri','ruqaa','kufi','traditional'],
       prints=['original','muallam','blue','tajwid'], scales=[100,110,120,130,150,175,200,225,250];
 const pref=(v,choices,f)=>choices.includes(v)?v:f;
 const page=()=>{const vector=w.__BASAIR_P481_VECTOR_SESSION__?.current?.();
  if(vector&&MAP()?.map(vector.s,vector.a)===vector.p)return vector.p;const s=w.__BASAIR_B345_SEQUENCE__?.state,p=Number(s?.page),n=Number(E('readerPageInput')?.value);
  return s?.running&&isInt(p,1,604)?p:isInt(n,1,604)?n:Number(MAP()?.current?.().p)||0};
 function exact(s,a,p){
  return isInt(s,1,114)&&isInt(a,1,286)&&isInt(p,1,604)&&MAP()?.map(s,a)===p;
 }
 function sanitize(r){
  r=w.__BASAIR_PAGE_EDITION_ROUTE__?.migrate(r);if(!r||!exact(Number(r.s),Number(r.a),Number(r.p)))return null;
  const font=pref(r.font,fonts,'original'),print=pref(r.print,prints,'original');
  const sc=r.scroll&&['printEditionViewport','b274LargeTextHost'].includes(r.scroll.id)&&Number.isFinite(r.scroll.top)&&r.scroll.top>=0?
       {id:r.scroll.id,top:Math.round(r.scroll.top)}:null;
  return {v:1,p:Number(r.p),s:Number(r.s),a:Number(r.a),font,print,
    newEdition:font==='original'&&['original','muallam'].includes(print)&&r.newEdition===true,
    scale:pref(Number(r.scale),scales,100),reciter:/^[a-z0-9_]{1,40}$/.test(r.reciter||'')?r.reciter:'alafasy',scroll:sc};
 }
 function state(){
  const old=json(KEY),sessions={};
  if(old?.v===1&&old.sessions&&typeof old.sessions==='object')for(const k of KINDS){
   const record=old.sessions[k],x=sanitize(record?.checkpoint);
   if(x)sessions[k]={checkpoint:x,at:Number.isFinite(record.at)&&record.at>=0?record.at:0};
  }
  return {v:1,last:validKind(old?.last)&&sessions[old.last]?old.last:'tilawa',sessions};
 }
 function save(s){return put(KEY,JSON.stringify(s))}
 function canonical(){return sanitize(API()?.read?.())}
 function firstAt(p){
  const g=Number(w.LOCAL_PAGE_RANGES?.[p-1]?.[0]??w.BASAIR_PAGE_RANGES?.[p-1]?.[0]);
  if(g)for(const [i,s] of quran().entries()){
   const ay=s?.ayahs;if(!ay?.length)continue;
   if(g>=ay[0].g&&g<=ay.at(-1).g){const a=g-ay[0].g+1;if(exact(i+1,a,p))return {s:i+1,a,p}}
  }
  return {s:1,a:1,p:MAP()?.map(1,1)||1};
 }
 function sharedPrefs(prior){
  // Keep display options shared across all three identities. A session only
  // changes its position; old edition/zoom/reciter settings cannot leak.
  const b=prior||{font:'original',print:'original',newEdition:false,scale:100,reciter:'alafasy'};
  if(iso()?.status?.().section==='hifz')return {font:b.font,print:b.print,newEdition:b.newEdition,scale:b.scale,reciter:b.reciter};
  const font=pref(raw('stableFont'),fonts,b.font),print=pref(raw('v129PrintMode'),prints,b.print);
  const sc=Number(w.__BASAIR_B330_ZOOM__?.scale?.()??raw('basair:tilawa-page-font-scale:v1')??b.scale);
  const rec=raw('v170Reciter')||E('sequenceReciterV17')?.value||b.reciter;
  const skin=raw('basair.p228.skin');
  return {font,print,newEdition:font==='original'&&['original','muallam'].includes(print)&&(skin==='on'||(skin===null&&b.newEdition===true)),
    scale:pref(sc,scales,b.scale),reciter:/^[a-z0-9_]{1,40}$/.test(rec||'')?rec:b.reciter};
 }
 function legacy(){
  const l=json('basair:last')||{},mp=MAP()?.map(Number(l.s)||1,Number(l.a)||1),pg=Number(json('basair:lastPage'));
  const oldp=isInt(pg,1,604)?pg:isInt(mp,1,604)?mp:1;
  const mapped=w.__BASAIR_PAGE_EDITION_ROUTE__?.migrate({s:l.s,a:l.a,p:oldp});
  const p=mapped?.p??oldp;
  const v=exact(Number(l.s),Number(l.a),p)?{s:Number(l.s),a:Number(l.a),p}:firstAt(p);
  return sanitize({v:1,...v,...sharedPrefs(null),scroll:null});
 }
 function initialize(){
  const s=state();if(!s.sessions.tilawa){
   // Migrate an actual pre-existing checkpoint only; never create a new page-one session from defaults.
   const x=canonical()||(raw('basair:last')!==null||raw('basair:lastPage')!==null?legacy():null);if(x){s.sessions.tilawa={checkpoint:x,at:0};save(s)}
  }
 }
 const ordinary=()=>E('mushafReader')?.classList.contains('active')&&d.body?.classList.contains('v132TilawaSession')&&
       !d.body.matches('.h25-hifz,.h90-review,.h100-teacher')&&!w.__BASAIR_HIFZ_CLONE_ACTIVE__&&iso()?.status?.().section!=='hifz';
 const currentView=()=>d.querySelector('.view.active')?.id||'';
 const samePlace=(a,b)=>!!a&&!!b&&a.s===b.s&&a.a===b.a&&a.p===b.p;
 const displaySame=(a,b)=>a?.font===b?.font&&a?.print===b?.print&&a?.newEdition===b?.newEdition&&a?.scale===b?.scale;
 function restorePending(){
  const p=json(PENDING),age=Date.now()-Number(p?.at);
  if(!validKind(p?.kind)||!sanitize(p.x)||!Number.isFinite(age)||age<0||age>30000){if(p)put(PENDING,null);return null}
  return {kind:p.kind,x:sanitize(p.x),before:sanitize(p.before),at:p.at};
 }
 let ready=false,mode='tilawa',indexKind='tilawa',indexNote='',previousView='',previousOrdinary=false,pending=null,poll=0,scheduled=0,optionsObserver=null,viewObserver=null;
 let counters={saved:0,starts:0,reloaded:0,invalid:0,opts:0};
 function clearPending(){pending=null;put(PENDING,null)}
 function chooseMode(k){mode=k;runtime(k)}
 function savedRecord(k){const r=state().sessions[k];if(!r)return null;const c=r.checkpoint;return r.at>0||c.p!==1||c.s!==1||c.a!==1?r:null}
 function labelOf(k){
  const x=savedRecord(k)?.checkpoint;
  const name=x&&(quran()[x.s-1]?.name||'سورة '+number(x.s));
  return x?'سورة '+name.replace(/^سورة\s+/,'')+' · آية '+number(x.a)+' · ص '+number(x.p):'لم تبدأ بعد';
 }
 function storeCheckpoint(k,x,mark){
  if(!validKind(k)||!x)return false;
  const s=state(),prior=s.sessions[k]?.checkpoint;
  const changed=JSON.stringify(prior)!==JSON.stringify(x);
  if(!changed&&(!mark||s.last===k)&&(s.sessions[k]?.at||0)>0)return false;
  if(changed||!s.sessions[k]?.at)s.sessions[k]={checkpoint:x,at:Date.now()};
  if(mark)s.last=k;
  if(save(s)){counters.saved++;return true}return false;
 }
 function updateReaderMark(){
  const r=E('mushafReader');if(!r)return;
  if(ordinary()){if(r.dataset.p450Session!==mode)r.dataset.p450Session=mode}
  else if(r.hasAttribute('data-p450-session'))r.removeAttribute('data-p450-session');
 }
 function snapshot(force=false){
  if(!ordinary())return false;
  if(force)try{API()?.capture?.()}catch(_){}
  // The overlay changes independently of the native page input. Capture
  // through the existing P327 owner before copying the mapped checkpoint.
  if(w.__BASAIR_P481_VECTOR_SESSION__?.current?.())try{API()?.capture?.()}catch(_){}
  const x=canonical();
  if(!x||x.p!==page())return false;
  if(pending){
   const age=Date.now()-pending.at;
   // During P327 restoration the old canonical checkpoint may still be live.
   // Do not attribute it to the next session. Only commit an exact target
   // or a newly captured position after the user has actually navigated.
   const selected=MAP()?.current?.();
   if(!samePlace(x,pending.x)||!selected||selected.p!==x.p)return false;
   if(age<0||age>30000){clearPending();return false}
   chooseMode(pending.kind);clearPending();
  }
  return storeCheckpoint(mode,x,true);
 }
 function refreshIndex(){
  const index=E('tilawaIndex'),entry=E('r108Entry');
  if(!index||!entry||!index.contains(entry))return;
  let row=E('p450SessionRow'),card=E('p450SessionCard');
  const creatingRow=!row;
  if(creatingRow){row=d.createElement('div');row.id='p450SessionRow'}
  else if(entry.parentElement!==row)row.insertBefore(entry,row.firstChild);
  if(!card){card=d.createElement('div');card.id='p450SessionCard';card.dir='rtl';
   card.innerHTML='<label for="p450SessionSelect" class="p450SessionTitle"><span aria-hidden="true">۞</span><strong>نوع الجلسة</strong></label><select id="p450SessionSelect" aria-label="نوع الجلسة"></select><small id="p450SessionHint" role="status" aria-live="polite"></small><button type="button" id="p450SessionContinue" class="p450SessionContinue"></button>';
   const select=card.querySelector('select');for(const k of KINDS)select.append(new Option(LABEL[k],k));
   select.addEventListener('change',()=>{if(validKind(select.value)&&!pending){indexKind=select.value;indexNote='';refreshIndex()}});
   card.querySelector('button').addEventListener('click',()=>{if(pending)return;const k=indexKind;indexNote='';if(!resume(k)){indexNote='تعذر فتح الجلسة، حاول مجددًا.';refreshIndex()}});
  }
  if(!validKind(indexKind))indexKind=mode;
  const select=card.querySelector('#p450SessionSelect'),hint=card.querySelector('#p450SessionHint'),action=card.querySelector('#p450SessionContinue'),r=savedRecord(indexKind);
  if(select.value!==indexKind)select.value=indexKind;
  if(!pending&&r?.checkpoint){const x=checkpointFor(indexKind);if(x)w.__BASAIR_T03_PREFETCH__?.(x.p,x.font)}
  const busy=!!pending;if(select.disabled!==busy)select.disabled=busy;if(action.disabled!==busy)action.disabled=busy;if(action.getAttribute('aria-busy')!==String(busy))action.setAttribute('aria-busy',String(busy));
  const detail=indexNote||(r?labelOf(indexKind):'لم تبدأ هذه الجلسة بعد');
  if(hint.textContent!==detail)hint.textContent=detail;
  const title=busy?'جارٍ فتح الجلسة…':r?FOLLOW[indexKind]:START[indexKind];
  if(action.textContent!==title)action.textContent=title;
  const aria=title+(busy?'':' · '+detail);
  if(action.getAttribute('aria-label')!==aria)action.setAttribute('aria-label',aria);
  // Build and populate off-DOM. On a normal visit this is already mounted
  // while the index is hidden, so its first visible frame has the final row.
  if(card.parentElement!==row)row.appendChild(card);
  if(creatingRow){const parent=entry.parentElement;parent.insertBefore(row,entry);row.insertBefore(entry,card)}
 }
 function optionCard(k){
  const b=d.createElement('button');b.className='p89-card p450FollowCard';b.type='button';b.dataset.p450Resume=k;
  b.innerHTML='<span class="p89-icon" aria-hidden="true"></span><b></b><small></small>';
  return b;
 }
 function renderOptions(){
  const panel=E('bqp89Follow'),host=E('bqp89Cards');
  if(!panel||panel.hidden||!host)return;
  // P89 owns the dialog/back, its other cards, and every non-Tilawa route.
  // Reuse the normal card, substitute a delegated explicit session choice,
  // add only the two requested identity cards after it.
  let normal=host.querySelector('[data-p450-resume="tilawa"]'),native=host.querySelector('[data-p89-go="tilawa"]');
  if(!normal&&native){native.removeAttribute('data-p89-go');native.dataset.p450Resume='tilawa';native.classList.add('p450FollowCard');normal=native}
  if(!normal)return;
  let section=E('p450FollowSessions'),grid;
  if(!section){
   section=d.createElement('section');section.id='p450FollowSessions';section.setAttribute('aria-label','جلسات التلاوة');
   section.innerHTML='<strong>جلسات التلاوة</strong><div class="p450FollowTriplet"></div>';
   host.insertBefore(section,normal);grid=section.querySelector('.p450FollowTriplet');grid.appendChild(normal);
  }else grid=section.querySelector('.p450FollowTriplet');
  let after=normal;
  for(const k of KINDS){
   let b=grid.querySelector('[data-p450-resume="'+k+'"]');
   if(!b){b=optionCard(k);after.insertAdjacentElement('afterend',b)}
   const icon=b.querySelector('.p89-icon'),title=b.querySelector('b'),small=b.querySelector('small');
   if(icon&&icon.textContent!==ICON[k])icon.textContent=ICON[k];
   if(title&&title.textContent!==LABEL[k])title.textContent=LABEL[k];
   const l=labelOf(k);if(small&&small.textContent!==l)small.textContent=l;
   const aria='استكمال '+LABEL[k]+' · '+l;if(b.getAttribute('aria-label')!==aria)b.setAttribute('aria-label',aria);
   after=b;
  }
  const recent=E('bqp89Recent'),old=w.__BASAIR_P89_FOLLOW__?.status?.();
  if(recent&&old?.last==='tilawa'){
   const s=state(),l='آخر نشاط: '+LABEL[s.last]+' · '+labelOf(s.last);
   if(recent.textContent!==l)recent.textContent=l;
  }
  counters.opts++;
 }
 function watchOptions(){
  const panel=E('bqp89Follow');if(!panel)return;
  if(!optionsObserver){
   optionsObserver=new MutationObserver(()=>renderOptions());
   optionsObserver.observe(panel,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
   panel.addEventListener('click',e=>{
    const b=e.target?.closest?.('[data-p450-resume]');if(!b||!validKind(b.dataset.p450Resume))return;
    e.preventDefault();e.stopImmediatePropagation();w.__BASAIR_P89_FOLLOW__?.close?.();resume(b.dataset.p450Resume);
   },true);
  }
  renderOptions();
 }
 function updateView(){
  const view=currentView();
  if(view!==previousView){
   // Leaving the reader via Back to its index keeps the current session.
   // A fresh normal index visit from Home or another section is normal
   // Tilawa, while Home's direct Continue uses the last saved identity.
   if(view!=='mushafReader'&&view!=='tilawaIndex'&&!pending){mode='tilawa';runtime(null)}
   if(view==='tilawaIndex'&&!pending){if(previousView!=='mushafReader'){mode='tilawa';runtime(null)}indexKind=mode;indexNote=''}
   previousView=view;
  }
  previousOrdinary=!!ordinary();updateReaderMark();if(view==='tilawaIndex')refreshIndex();
  watchOptions();
 }
 function checkpointFor(k){
  const s=state(),stored=s.sessions[k]?.checkpoint,prior=canonical()||s.sessions.tilawa?.checkpoint||legacy();
  if(!prior)return null;
  const prefs=sharedPrefs(prior),p=stored||firstAt(1);
  return sanitize({v:1,s:p.s,a:p.a,p:p.p,...prefs,scroll:stored&&displaySame(stored,prefs)?stored.scroll:null});
 }
 function resume(k){
  if(!validKind(k)||!ready||typeof API()?.open!=='function'||pending)return false;
  snapshot(true);
  const x=checkpointFor(k);if(!x){counters.invalid++;return false}
  const former=mode,before=canonical();
  pending={kind:k,x,before,at:Date.now()};
  if(!put(PENDING,JSON.stringify(pending))){pending=null;return false}
  chooseMode(k);indexKind=k;if(currentView()==='tilawaIndex')refreshIndex();
  const isolation=iso();let wroteCanonical=false;
  try{
   if(isolation?.status?.().section==='hifz'){
    // Existing app's own isolation route consumes the canonical P327
    // checkpoint after its hard reload. Never invoke a Hifz entrypoint.
    if(!put(CANON,JSON.stringify(x))){chooseMode(former);clearPending();return false}
    wroteCanonical=true;
    if(isolation.enterTilawa(x)){counters.reloaded++;return true}
    if(before)put(CANON,JSON.stringify(before));else put(CANON,null);wroteCanonical=false;
   }
   if(!API().open(x)){chooseMode(former);clearPending();return false}
   counters.starts++;updateReaderMark();
   try{w.toast?.('جلسة '+LABEL[k])}catch(_){}
   w.setTimeout(tick,80);return true;
  }catch(_){if(wroteCanonical){if(before)put(CANON,JSON.stringify(before));else put(CANON,null)}chooseMode(former);clearPending();return false}
 }
 function tick(){
  if(!ready)return;
  const v=currentView();if(!pending&&v===previousView&&v!=='mushafReader'&&v!=='tilawaIndex'){watchOptions();return}
  if(pending&&Date.now()-pending.at>30000){clearPending();chooseMode(ordinary()?state().last:'tilawa');if(currentView()==='tilawaIndex')indexNote='لم يكتمل فتح الجلسة، حاول مجددًا.'}
  const changed=snapshot(false);updateView();
  if(changed&&E('bqp89Follow')&&!E('bqp89Follow').hidden)renderOptions();
 }
 function queue(){
  if(scheduled)return;scheduled=w.setTimeout(()=>{scheduled=0;tick()},90)
 }
 function init(){
  if(ready)return true;
  if(!API()?.read||!API()?.capture||!API()?.open||!MAP()?.map||!E('mushafReader'))return false;
  initialize();pending=restorePending();
  const r=runtime();mode=pending?.kind||((ordinary()||currentView()==='tilawaIndex')&&validKind(r)?r:'tilawa');
  if(pending)runtime(mode);
  previousView=currentView();indexKind=mode;ready=true;
  // P327's own API is immutable. Keep it intact and interpose only the
  // existing direct-reader continuation route, which has always returned false.
  const native=w.continueRead;
  if(typeof native==='function'){
   const wrapper=function(){if(!resume(state().last))try{w.toast?.('تعذر استكمال موضع جلسة التلاوة؛ اختر الموضع من الفهرس')}catch(_){}return false};
   wrapper.__p450SessionContinue=true;w.continueRead=wrapper;
  }
  // Prepare the final index row now even when Home is active. The view
  // observer publishes selection in its mutation microtask, ahead of paint,
  // rather than waiting for the historical 90ms checkpoint debounce.
  refreshIndex();
  viewObserver=new MutationObserver(()=>{const v=currentView();const active=!!ordinary();if(v===previousView&&active===previousOrdinary)return;updateView();queue()});
  for(const n of [d.body,E('mushafReader'),E('tilawaIndex'),E('home')].filter(Boolean))viewObserver.observe(n,{attributes:true,attributeFilter:['class']});
  const index=E('tilawaIndex');if(index)new MutationObserver(()=>{
   // R108/R109 can attach its genuine entry after the session owner. Mount
   // in the same mutation turn regardless of whether the index is visible.
   if(!E('p450SessionRow')||E('r108Entry')?.parentElement!==E('p450SessionRow'))refreshIndex();
   if(index.classList.contains('active'))queue();
  }).observe(index,{childList:true,subtree:false});
  // Existing P327 owns the periodic verified checkpoint capture. This
  // light observer only copies it into the active identity after validation.
  d.addEventListener('pointerdown',()=>snapshot(true),true);
  d.addEventListener('visibilitychange',()=>{if(d.hidden)snapshot(true)});
  w.addEventListener('pagehide',()=>snapshot(true));
  w.addEventListener('pageshow',queue);
  poll=w.setInterval(()=>{if(!d.hidden)tick()},350);
  tick();return true;
 }
 const publicAPI=Object.freeze({version:'P450-TILAWA-SESSION-IDENTITY',resume,
  status:()=>({ready,mode,indexSelection:indexKind,last:state().last,records:state().sessions,pending:pending?.kind||null,ordinary:ordinary(),counters:{...counters}})});
 w.__BASAIR_P450_TILAWA_SESSIONS__=publicAPI;
 let attempts=0;(function boot(){if(init())return;if(++attempts<80)w.setTimeout(boot,150)})();
})(window,document);
