/* P461 independent Hifz landing layout and two-step navigation, preserving P460 self-assessment. Reuses
 * original locked Hifz, native recording, P450 Tilawa and H120 history owners. */
((w,d)=>{
'use strict';if(w.__BASAIR_P460_HIFZ__)return;
const E=id=>d.getElementById(id),H=()=>w.__BASAIR_HIFZ_READER_CORE__,R=()=>w.__BASAIR_HIFZ_STEP90__,S=()=>w.__BASAIR_SMART_HIFZ_FOLLOW_V1__,T=()=>w.__BASAIR_P450_TILAWA_SESSIONS__,V=()=>w.__BASAIR_H35_VOICE__;
const q=()=>H()?.q||w.LOCAL_QURAN||[],num=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false}),name=s=>q()[s-1]?.name||('سورة '+num(s));
const activeHub=()=>E('h24Hub')?.classList.contains('active'),key='basair:hifz:self-assessment:v1',handoff='basair:p460:voice-handoff',metaKey='h90:recordMeta';
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||def}catch(_){return def}},save=(k,o)=>{try{localStorage.setItem(k,JSON.stringify(o));return true}catch(_){return false}};
const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b,validRange=(s,f,t)=>int(s,1,q().length)&&int(f,1,q()[s-1]?.count||0)&&int(t,f,q()[s-1]?.count||0);
const labels={next:'ما الآية التالية؟',previous:'ما الآية السابقة؟',complete:'أكمل الآية',number:'استذكر الآية برقمها'},grades={correct:'متقن',hesitant:'متردد',wrong:'يحتاج مراجعة'};
const node=(tag,id,cls,text)=>{const n=d.createElement(tag);if(id)n.id=id;if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const btn=(id,t,fn,cls)=>{const n=node('button',id,cls||'p460Btn',t);n.type='button';n.addEventListener('click',fn);return n};
const text=(id,t)=>{const n=E(id);if(n&&n.textContent!==t)n.textContent=t};
const tabKey='basair:p462:active-tab',originKey='basair:p462:reader-origin';
function sessionGet(k){try{return sessionStorage.getItem(k)||''}catch(_){return ''}}
function sessionPut(k,v){try{if(v)sessionStorage.setItem(k,v);else sessionStorage.removeItem(k)}catch(_){}}
let selectedTab=sessionGet(tabKey)==='tasmee'?'tasmee':'memorize',readingOrigin=['memorize','review'].includes(sessionGet(originKey))?sessionGet(originKey):'',readingBackPending=false,centralTrace=null,centralObserver=null,centralTimer=0,centralAttempts=0,hubHistorySignature='',screen='',returnScreen='quizSetup',menuParent='',draft=null,form={s:1,from:1,to:7,type:'next',order:'ordered'},voiceForm={s:1,from:1,to:5,minutes:0,show:false},voice=null,voiceTimer=0,voiceTick=0,playerUrl='',playGen=0,activeUri='',hubObserver=null,mountTimer=0,voiceStatus='',lastVoiceRecord='',manualObserver=null,visibilityObserver=null,exitPending=null;
const state=()=>{const z=read(key,{v:1,history:[],draft:null});return z?.v===1&&Array.isArray(z.history)?z:{v:1,history:[],draft:null}};
function validDraft(x){return !!(x&&typeof x.id==='string'&&validRange(x.s,x.from,x.to)&&Object.hasOwn(labels,x.type)&&['ordered','random'].includes(x.order)&&Array.isArray(x.targets)&&x.targets.length>0&&x.targets.length<=286&&new Set(x.targets).size===x.targets.length&&x.targets.every(n=>int(n,x.from,x.to)&&(x.type!=='next'||n>x.from)&&(x.type!=='previous'||n<x.to))&&int(x.i,0,x.targets.length-1)&&x.ratings&&typeof x.ratings==='object'&&Object.entries(x.ratings).every(([a,g])=>x.targets.includes(+a)&&Object.hasOwn(grades,g)))}
function loadDraft(){const x=state().draft;return validDraft(x)?x:null}
function keepDraft(){const z=state();z.draft=draft;return save(key,z)}
function tell(s){try{w.toast?.(s)}catch(_){}}
function sessionLabel(k){return k==='memorize'?'حفظ جديد':'مراجعة الحفظ'}
function setReadingOrigin(k){readingOrigin=k;sessionPut(originKey,k);centralTrace=w.__BASAIR_P439_BACK__?.status?.().trace?.at(-1)||null;if(k)bindCentral();else stopCentral()}
function resumeReading(k){const t=T();if(!t?.status?.().ready){tell('تعذر فتح جلسة القراءة الآن؛ حاول من قسم التلاوة.');return}setReadingOrigin(k);if(!t.resume(k)){setReadingOrigin('');tell('تعذر فتح جلسة القراءة الآن؛ حاول من قسم التلاوة.')}}
function clickLegacy(id){const b=E(id);if(!b){tell('هذا المسار لم يتهيأ بعد.');return}b.click()}
// Original owner routes remain unchanged. This landing only exposes two choices.
const iconPaths={book:'M4 5h6a3 3 0 0 1 3 3v12a3 3 0 0 0-3-3H4z M20 5h-4a3 3 0 0 0-3 3 M13 20a3 3 0 0 1 3-3h4V5z',mic:'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M8 22h8',plus:'M12 5v14 M5 12h14 M3 3h18v18H3z',review:'M3 12a9 9 0 1 1 3 6.7 M3 12V5 M3 12h7',headphones:'M4 13v-2a8 8 0 0 1 16 0v2 M4 12h4v8H6a2 2 0 0 1-2-2z M20 12h-4v8h2a2 2 0 0 0 2-2z',repeat:'M5 7h14l-3-3 M19 7l-3 3 M19 17H5l3-3 M5 17l3 3 M3 10v4 M21 10v4',quiz:'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h3',sound:'M4 10v4 M8 7v10 M12 4v16 M16 7v10 M20 10v4',check:'M4 12l5 5L20 6 M3 3h18v18H3z',tajweed:'M4 5h16v14H4z M8 9h8 M8 13h8 M10 16h4',chevron:'M14 6l-6 6 6 6'};
function icon(k,cls){const svg=d.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('class',cls||'p461Icon');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.65');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const path=d.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',iconPaths[k]||iconPaths.book);svg.append(path);return svg}
function choice(id,title,sub,k,fn,entry=false){const n=btn(id,'',fn,entry?'p461Entry':'p461Route');const badge=node('span','','p461Badge');badge.append(icon(k));const copy=node('span','','p461Copy');copy.append(node('strong','','',title),node('small','','',sub));n.append(badge,copy,icon('chevron','p461Arrow'));return n}
function launch(fn){if(screen)close();fn()}
function mount(){
 const hub=E('h24Hub'),body=hub?.querySelector('.h24HubBody');if(!body)return;
 if(!E('p460Hub')){
  const root=node('div','p460Hub','p460Hub p461Hub');root.dir='rtl';
  const tabs=node('div','p462Tabs','p462Tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','مسارات الحفظ والتسميع');
  for(const [kind,id,title,glyph] of [['memorize','p461MemorizeMenu','الحفظ','book'],['tasmee','p461TasmeeMenu','التسميع','mic']]){const b=btn(id,'',()=>selectTab(kind),'p462Tab');b.setAttribute('role','tab');b.setAttribute('aria-controls','p462Panel');b.append(icon(glyph),node('span','','',title));tabs.append(b)}
  const panel=node('div','p462Panel','p462Panel');panel.setAttribute('role','tabpanel');
  const history=node('section','p460History','p460History p461History');const hh=node('div','','p461HistoryHead');hh.append(node('b','','','آخر جلسة'),btn('p460HistoryOpen','السجل',()=>open('history'),'p460Link p461HistoryLink'));history.append(hh,node('div','p460Recent','p460Recent'));
  root.append(tabs,panel,history);body.prepend(root);selectTab(selectedTab);
 }
 // The locked show(id) resets view.className on every transition. Reassert readiness
 // synchronously from the class observer, without rebuilding the already mounted root.
 const classes=['p460HubReady','p461HubReady','p462HubReady'];
 if(/Android/i.test(w.navigator?.userAgent||'')||w.BasairApp||w.BasairSpeech)classes.push('p461Native');
 for(const cls of classes)if(!hub.classList.contains(cls))hub.classList.add(cls);
 const legacy=E('h120SmartCard');if(legacy){legacy.setAttribute('aria-hidden','true');if(!legacy.hasAttribute('inert'))legacy.setAttribute('inert','');E('h120Open')?.setAttribute('tabindex','-1')}refreshHistory();
}
function menuGroup(title,subtitle,rows){const g=node('section','','p461MenuGroup');g.append(node('h3','','',title),node('p','','p461MenuSub',subtitle));const list=node('div','','p461RouteGrid');list.append(...rows);g.append(list);return g}
function selectTab(kind){
 if(!['memorize','tasmee'].includes(kind))return;selectedTab=kind;sessionPut(tabKey,kind);
 const panel=E('p462Panel');if(!panel)return;
 for(const [k,id] of [['memorize','p461MemorizeMenu'],['tasmee','p461TasmeeMenu']]){const b=E(id);b?.setAttribute('aria-selected',String(k===kind));b?.classList.toggle('p462Selected',k===kind)}
 panel.setAttribute('aria-labelledby',kind==='memorize'?'p461MemorizeMenu':'p461TasmeeMenu');
 panel.replaceChildren();
 if(kind==='memorize')renderMemorizeMenu(panel);else renderTasmeeMenu(panel)
}
function renderMemorizeMenu(box){
 box.append(menuGroup('الحفظ النظري','',[
  choice('p460Memorize','حفظ جديد','مصحف كامل · متابعة الموضع','plus',()=>launch(()=>resumeReading('memorize'))),
  choice('p460Review','مراجعة الحفظ','استئناف جلسة المراجعة','review',()=>launch(()=>resumeReading('review')))]));
 box.append(menuGroup('الحفظ السمعي','',[
  choice('p460Listen','حفظ واستماع','القارئ والتكرار','headphones',()=>launch(()=>clickLegacy('h24EnterListen'))),
  choice('p460Talqeen','التلقين والترديد','استمع ثم ردّد الآية','repeat',()=>launch(()=>clickLegacy('h100Card')))]));
}
function renderTasmeeMenu(box){
 const list=node('div','','p461RouteGrid p461TasmeeRoutes');
 list.append(choice('p460QuizOpen','اختبار ذاتي','استظهر الآية ثم قيّم نفسك','quiz',()=>open('quizSetup')),
 choice('p460VoiceOpen','تسجيل ومراجعة','سجّل واستمع مع المصحف','sound',()=>open('voiceSetup')),
 choice('p460General','تسميع عام','متابعة الكلمات الساقطة أو المنسية','check',()=>launch(()=>clickLegacy('h24EnterTasmee'))),
 choice('p460Tajweed','تسميع مجوّد','تدريب النطق والتجويد بالمحرك الحالي','tajweed',()=>launch(()=>clickLegacy('h24EnterStrong'))));box.append(list);
}
function refreshHistory(){
 const host=E('p460Recent');if(!host)return;const items=[];
 const records=T()?.status?.().records||{};
 for(const k of ['memorize','review']){const x=records[k];if(x?.checkpoint)items.push({at:x.at||0,title:sessionLabel(k)+' · '+name(x.checkpoint.s)+'، '+num(x.checkpoint.a),fn:()=>resumeReading(k)})}
 const sd=loadDraft();if(sd)items.push({at:sd.updated||0,title:'استئناف اختبار ذاتي · '+name(sd.s)+' · '+num(Object.keys(sd.ratings).length)+' / '+num(sd.targets.length),fn:()=>{draft=sd;open('quiz')}})
 for(const x of state().history.slice(-3))if(x&&int(x.s,1,q().length))items.push({at:x.finished||0,title:'اختبار ذاتي · '+name(x.s)+' · '+num(x.correct||0)+' متقن',fn:()=>{open('results',x)}})
 const native=S()?.state?.().sessions||[];
 if(native.length){const x=native[0];items.push({at:x.start||0,title:(x.label||'جلسة تدريب محفوظة')+' · '+(x.from?.name||x.last?.name||''),fn:()=>{close();S()?.open?.()}})}
 const list=items.sort((a,b)=>b.at-a.at).slice(0,1);const sig=JSON.stringify(list.map(x=>[x.at,x.title]));if(sig===hubHistorySignature&&host.childElementCount)return;hubHistorySignature=sig;host.replaceChildren();
 if(!list.length)host.append(node('small','','','لا توجد جلسات بعد.'));
 else list.forEach((x,i)=>host.append(btn('p460Recent'+i,x.title+' ‹',x.fn,'p460RecentRow')));
}
function queueMount(){if(activeHub()){mount();return}if(screen)close()}
function sheet(){
 const existing=E('h120Sheet');if(existing?.classList.contains('p460Custom')&&existing.classList.contains('show')&&E('p460Sheet'))return E('p460Sheet');const s=S();if(!s?.open)return null;s.open();const h=E('h120Sheet');if(!h)return null;
 let box=E('p460Sheet');if(!box){box=node('div','p460Sheet','p460Sheet');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','p460Title');h.append(box);
  E('h120Close')?.addEventListener('click',e=>{if(!screen)return;e.preventDefault();e.stopImmediatePropagation();back()},true);
  h.addEventListener('click',e=>{if(screen&&e.target===h){e.preventDefault();e.stopImmediatePropagation();back()}},true);
 }
 h.classList.add('p460Custom');h.classList.add('show');return box
}
function close(){screen='';menuParent='';E('h120Sheet')?.classList.remove('p460Custom');E('p460Sheet')?.classList.remove('p461MenuSheet');S()?.close?.();queueMount()}
function back(){if(screen==='quiz'){keepDraft();screen='quizSetup';draw();return}if(screen==='results'){screen=returnScreen;draw();return}if((screen==='quizSetup'||screen==='voiceSetup')&&menuParent==='history'){screen='history';menuParent='';draw();return}close()}
function head(box,title){box.replaceChildren();const h=node('header','','p460Head');h.append(btn('p460Back','رجوع',back),node('h2','p460Title','',title));box.append(h)}
function open(k,detail){if(!sheet()){tell('القسم لم يتهيأ بعد.');return}if(k==='quizSetup'||k==='voiceSetup'||k==='quiz'){if(screen==='tasmeeMenu'||screen==='history')menuParent=screen;else if(!screen)menuParent=''}if(k==='history')menuParent='';if(k==='results')returnScreen=screen==='history'?'history':screen?'quizSetup':'history';screen=k;if(k==='results')draft=detail;draw()}
function field(label,id,choices,value,onchange){const l=node('label','','p460Field');l.append(node('span','','',label));const x=node('select',id);for(const [v,t] of choices){const o=node('option','','',t);o.value=String(v);x.append(o)}x.value=String(value);x.onchange=()=>onchange(x.value);l.append(x);return l}
function opts(n){return Array.from({length:n},(_,i)=>[i+1,num(i+1)])}
function rangeFields(box,c,change){
 const n=q()[c.s-1]?.count||1;c.from=Math.min(n,Math.max(1,c.from));c.to=Math.min(n,Math.max(c.from,c.to));
 box.append(field('السورة','p460Surah',q().map((x,i)=>[i+1,num(i+1)+' · '+x.name]),c.s,v=>{c.s=+v;c.from=1;c.to=screen==='voiceSetup'?Math.min(5,q()[c.s-1]?.count||1):q()[c.s-1]?.count||1;change()}));
 const g=node('div','','p460Grid');g.append(field('من الآية','p460From',opts(n),c.from,v=>{c.from=+v;if(c.to<c.from)c.to=c.from;change()}),field('إلى الآية','p460To',opts(n).slice(c.from-1),c.to,v=>{c.to=+v;change()}));box.append(g);
}
function newQuiz(){
 if(!validRange(form.s,form.from,form.to))return;
 let targets=Array.from({length:form.to-form.from+1},(_,i)=>form.from+i).filter(a=>(form.type!=='next'||a>form.from)&&(form.type!=='previous'||a<form.to));
 if(!targets.length){text('p460Msg','اختر آيتين أو أكثر لهذا النوع من الأسئلة.');return}
 if(form.order==='random')for(let i=targets.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[targets[i],targets[j]]=[targets[j],targets[i]]}
 const old=loadDraft();if(old){text('p460Msg','أكمل الاختبار المحفوظ أولًا، أو اختر إلغاءه بوضوح.');return}
 draft={...form,id:w.crypto?.randomUUID?.()||String(Date.now()),targets,ratings:{},i:0,revealed:false,updated:Date.now()};
 if(!keepDraft()){text('p460Msg','تعذر حفظ الجلسة على الجهاز.');return}screen='quiz';draw()
}
function renderQuizSetup(box){
 head(box,'الاختبار الذاتي');const old=loadDraft();if(old){box.append(node('p','','p460Note','هناك اختبار محفوظ · '+name(old.s)+' · '+num(Object.keys(old.ratings).length)+' إجابة.'),btn('p460Continue','متابعة الاختبار المحفوظ',()=>{draft=old;screen='quiz';draw()},'p460Primary'),btn('p460Discard','إلغاء الاختبار غير المكتمل',()=>{if(!w.confirm('إلغاء هذا الاختبار غير المكتمل فقط؟'))return;const z=state();z.draft=null;if(save(key,z)){draft=null;draw()}},'p460Btn'))}
 rangeFields(box,form,draw);box.append(field('نوع السؤال','p460Type',Object.entries(labels),form.type,v=>{form.type=v;draw()}),field('ترتيب الأسئلة','p460Order',[['ordered','متسلسل'],['random','عشوائي دون تكرار']],form.order,v=>{form.order=v;draw()}),btn('p460StartQuiz','ابدأ الاختبار',newQuiz,'p460Primary'),node('p','p460Msg','p460Note','لا يظهر الجواب قبل طلبه. تقييمك ذاتي وليس حكمًا آليًا.'));
}
function verse(s,a){return q()[s-1]?.ayahs?.[a-1]?.t||''}
function question(x,a){if(x.type==='next')return verse(x.s,a-1);if(x.type==='previous')return verse(x.s,a+1);if(x.type==='complete'){const words=verse(x.s,a).trim().split(/\s+/);if(words.length>1)return words.slice(0,Math.max(1,Math.floor(words.length/2))).join(' ')+' …'}return 'الآية '+num(a)}
function answerGrade(g){if(!draft?.revealed||!Object.hasOwn(grades,g))return;draft.ratings[draft.targets[draft.i]]=g;draft.updated=Date.now();if(!keepDraft()){text('p460Msg','تعذر حفظ التقييم؛ أعد المحاولة.');return}draw()}
function navigate(delta){if(!validDraft(draft))return;const n=draft.i+delta;if(n<0)return;if(n>=draft.targets.length){const i=draft.targets.findIndex(a=>!draft.ratings[a]);if(i>=0){draft.i=i;draft.revealed=false;keepDraft();draw();text('p460Msg','أكمل تقييم الأسئلة المتبقية أولًا.');return}finishQuiz();return}draft.i=n;draft.revealed=false;draft.updated=Date.now();keepDraft();draw()}
function finishQuiz(){const z=state(),vals=Object.values(draft.ratings),item={id:draft.id,s:draft.s,from:draft.from,to:draft.to,type:draft.type,count:draft.targets.length,correct:vals.filter(x=>x==='correct').length,hesitant:vals.filter(x=>x==='hesitant').length,wrong:vals.filter(x=>x==='wrong').length,finished:Date.now(),ratings:{...draft.ratings}};if(!z.history.some(x=>x.id===item.id))z.history.push(item);z.draft=null;if(!save(key,z)){text('p460Msg','لم تُحفظ النتيجة؛ حاول مرة أخرى.');return}draft=item;returnScreen='quizSetup';screen='results';draw()}
function renderQuiz(box){
 if(!validDraft(draft)){screen='quizSetup';renderQuizSetup(box);return}
 head(box,'اختبار · '+name(draft.s));const a=draft.targets[draft.i],progress=node('progress','p460Progress');progress.max=draft.targets.length;progress.value=Object.keys(draft.ratings).length;box.append(node('p','','p460Note','السؤال '+num(draft.i+1)+' من '+num(draft.targets.length)+' · '+labels[draft.type]),progress,node('p','p460Question','p460Ayah',question(draft,a)));
 if(draft.revealed){box.append(node('p','','p460Note','الجواب من نص المصحف'),node('p','p460Answer','p460Ayah p460Answer',verse(draft.s,a)));const g=node('div','','p460Grid p460Grades');for(const [k,v] of Object.entries(grades)){const b=btn('p460Grade-'+k,v,()=>answerGrade(k));b.setAttribute('aria-pressed',String(draft.ratings[a]===k));g.append(b)}box.append(g)}
 else box.append(btn('p460Reveal','إظهار الجواب',()=>{draft.revealed=true;keepDraft();draw()},'p460Primary'));
 const n=node('div','','p460Grid');const prev=btn('p460Prev','السابق',()=>navigate(-1));prev.disabled=draft.i===0;n.append(prev,btn('p460Next',draft.i===draft.targets.length-1?'إنهاء الاختبار':'التالي',()=>navigate(1),'p460Primary'));box.append(n,node('p','p460Msg','p460Note',''))
}
function renderResults(box){head(box,'نتيجة الاختبار الذاتي');const x=draft;if(!x)return;box.append(node('p','','p460Note',name(x.s)+' · '+num(x.from)+'–'+num(x.to)),node('div','','p460Result','متقن: '+num(x.correct||0)+' · متردد: '+num(x.hesitant||0)+' · يحتاج مراجعة: '+num(x.wrong||0)));const list=Object.entries(x.ratings||{}).filter(([_,v])=>v!=='correct');if(list.length)box.append(node('p','','p460Note','مواضع المراجعة: '+list.map(([a,v])=>num(a)+' ('+grades[v]+')').join('، ')));box.append(btn('p460Done','العودة إلى الحفظ',close,'p460Primary'))}
function renderVoiceSetup(box){head(box,'تسجيل ومراجعة ذاتية');rangeFields(box,voiceForm,draw);box.append(field('المدة الاختيارية','p460Minutes',[[0,'حتى أوقف التسجيل'],[1,'دقيقة واحدة'],[3,'٣ دقائق'],[5,'٥ دقائق'],[10,'١٠ دقائق'],[15,'١٥ دقيقة']],voiceForm.minutes,v=>{voiceForm.minutes=+v;draw()}),field('النص أثناء التسجيل','p460Show',[[0,'إخفاء المصحف'],[1,'إظهار المصحف']],voiceForm.show?1:0,v=>{voiceForm.show=v==='1';draw()}));const go=btn('p460VoiceStart','فتح جلسة التسجيل',()=>startVoice(voiceForm),'p460Primary');go.disabled=!V()?.available?.();box.append(go,node('p','p460VoiceSetupStatus','p460Note',go.disabled?'مسجل Android الأصلي غير متاح على هذا الجهاز.':'اختر من آية إلى عشر آيات. يُستخدم المسجل الأصلي، وتُعرض الصفحة الفعلية للمراجعة اليدوية بعد الحفظ. لا تقييم آلي للتسجيل.'));
 const ms=read(metaKey,{}),list=(R()?.recordings?.()||[]).filter(r=>ms[r.uri]?.selfReview&&validRange(ms[r.uri].s,ms[r.uri].from,ms[r.uri].to));if(list.length){box.append(node('h3','','','تسجيلات المراجعة الذاتية'));for(const r of list.slice(0,12)){const m=ms[r.uri];box.append(btn('',name(m.s)+' · '+num(m.from)+'–'+num(m.to)+' · '+num(Math.round((r.duration||0)/1000))+' ث',()=>startVoice({...m,minutes:0,show:true,uri:r.uri}),'p460RecentRow'))}}
}
function renderHistory(box){head(box,'سجل جلسات الحفظ');const history=state().history.slice().reverse();box.append(btn('p460NativeHistory','سجل الاستماع والتلقين والتسميع الأصلي',()=>{close();S()?.open?.()},'p460Primary'));const old=loadDraft();if(old)box.append(btn('p460HistoryResume','استئناف الاختبار المحفوظ · '+name(old.s),()=>{draft=old;open('quiz')},'p460Primary'));box.append(node('h3','','','نتائج الاختبارات الذاتية'));if(!history.length)box.append(node('p','','p460Note','لا توجد نتائج مكتملة.'));for(const x of history){if(!x||!int(x.s,1,q().length))continue;box.append(btn('',name(x.s)+' · '+num(x.from)+'–'+num(x.to)+' · '+num(x.correct||0)+' متقن / '+num(x.count||0),()=>open('results',x),'p460RecentRow'))}box.append(btn('p460HistoryVoice','تسجيلات المراجعة الذاتية',()=>open('voiceSetup'),'p460Btn'))}
function draw(){const b=E('p460Sheet');if(!b)return;b.classList.toggle('p461MenuSheet',screen==='memorizeMenu'||screen==='tasmeeMenu');if(screen==='memorizeMenu')renderMemorizeMenu(b);else if(screen==='tasmeeMenu')renderTasmeeMenu(b);else if(screen==='quizSetup')renderQuizSetup(b);else if(screen==='quiz')renderQuiz(b);else if(screen==='results')renderResults(b);else if(screen==='voiceSetup')renderVoiceSetup(b);else if(screen==='history')renderHistory(b)}
function setH90(c){try{localStorage.setItem('h90:s',String(c.s));localStorage.setItem('h90:from',String(c.from));localStorage.setItem('h90:to',String(c.to));localStorage.setItem('h90:type','hifz');localStorage.setItem('h90:pageVis','visible');return true}catch(_){return false}}
function setHandoff(c){try{sessionStorage.setItem(handoff,JSON.stringify(c));return true}catch(_){return false}}
function getHandoff(){try{return JSON.parse(sessionStorage.getItem(handoff)||'null')}catch(_){return null}}
function clearHandoff(){try{sessionStorage.removeItem(handoff)}catch(_){}}
function startVoice(c){if(!R()?.open||!V()?.available?.()||!validRange(c.s,c.from,c.to)||c.to-c.from>9){text('p460VoiceSetupStatus','اختر نطاقًا صحيحًا لا يزيد عن عشر آيات، وتأكد من توفر مسجل Android.');return}
 const o={s:c.s,from:c.from,to:c.to,minutes:c.minutes||0,show:!!c.show,uri:c.uri||'',at:Date.now(),type:localStorage.getItem('h90:type'),pageVis:localStorage.getItem('h90:pageVis')};
 if(!setHandoff(o)||!setH90(o)){text('p460VoiceSetupStatus','تعذر حفظ إعداد الجلسة.');return}close();voice=o;R().open();waitVoice()
}
function waitVoice(){let n=0;const go=()=>{if(!voice)return;if(R()?.active?.()&&d.body.classList.contains('h90-review')&&E('mushafReader')?.classList.contains('active')){clearHandoff();mountVoice();return}if(++n<100)w.setTimeout(go,100);else{voice=null;clearHandoff();tell('تعذر فتح مراجعة التسجيل.')}};go()}
function resumeHandoff(){const c=getHandoff();if(!c||Date.now()-c.at>30000||!validRange(c.s,c.from,c.to)||c.to-c.from>9)return clearHandoff();let n=0;const go=()=>{if(w.__BASAIR_READER_ISOLATION_493__?.status?.().section==='hifz'&&E('mushafReader')?.classList.contains('active')&&R()?.open){voice=c;setH90(c);R().open();waitVoice();return}if(++n<100)w.setTimeout(go,100);else clearHandoff()};go()}
function clearPlayback(){playGen++;const a=E('p460Audio');if(a){a.pause();a.removeAttribute('src');a.load()}if(playerUrl){URL.revokeObjectURL(playerUrl);playerUrl=''}activeUri=''}
function records(){return R()?.recordings?.()||[]}
function recordMeta(uri){return read(metaKey,{})[uri]||null}
function ownRecord(uri){const all=read(metaKey,{}),old=all[uri];if(!old||!validRange(old.s,old.from,old.to)||!records().some(r=>r.uri===uri))return false;old.selfReview=true;old.selfMarks=Array.isArray(old.selfMarks)?old.selfMarks:[];return save(metaKey,all)}
function closeManual(){clearPlayback();const box=E('p460Player'),sheet=E('h90Sheet');if(box)box.hidden=true;if(sheet?.classList.contains('p460ManualLayer')){sheet.classList.remove('p460ManualLayer','show')}d.body.classList.remove('p460ManualPlayer')}
function manualPlayer(uri){if(!voice||!records().some(r=>r.uri===uri)||!recordMeta(uri))return false;clearPlayback();activeUri=uri;const box=E('p460Player'),sheet=E('h90Sheet');if(!box||!sheet)return false;box.hidden=false;sheet.classList.add('p460ManualLayer','show');d.body.classList.add('p460ManualPlayer');const gen=++playGen;const a=E('p460Audio');text('p460PlaybackStatus','جاري قراءة التسجيل المحلي…');try{const x=new XMLHttpRequest();x.open('GET',uri,true);x.responseType='blob';x.timeout=15000;x.onload=()=>{if(gen!==playGen)return;if(!x.response||!(x.status===0||x.status>=200&&x.status<300)){text('p460PlaybackStatus','تعذر قراءة الملف؛ جرّب تشغيل المسجل الأصلي.');return}playerUrl=URL.createObjectURL(x.response);a.src=playerUrl;text('p460PlaybackStatus','المزامنة يدوية · استمع وراجع الصفحة.');markLabel()};x.onerror=x.ontimeout=()=>{if(gen===playGen)text('p460PlaybackStatus','تعذر قراءة الملف؛ استخدم التشغيل الأصلي.')};x.send()}catch(_){text('p460PlaybackStatus','تعذر قراءة الملف؛ استخدم التشغيل الأصلي.')}return true}
function markLabel(){const m=recordMeta(activeUri);text('p460Mark','تحديد موضع للمراجعة'+(m?.selfMarks?.length?' ('+num(m.selfMarks.length)+')':''))}
function mark(){const all=read(metaKey,{}),m=all[activeUri],p=H()?.state?.();if(!m||!p||p.s!==m.s||!int(p.a,m.from,m.to)){text('p460PlaybackStatus','اختر آية ضمن نطاق التسجيل أولًا.');return}const arr=m.selfMarks||[];m.selfMarks=arr.includes(p.a)?arr.filter(a=>a!==p.a):[...arr,p.a];if(save(metaKey,all)){markLabel();text('p460PlaybackStatus','تم حفظ موضع المراجعة لهذه الآية.')}else text('p460PlaybackStatus','تعذر حفظ الموضع.')}
function mountVoice(){
 d.body.classList.add('p460VoiceSelf');
 const dock=E('h90ReviewDock');if(!dock)return;
 if(!E('p460VoiceManual'))dock.append(btn('p460VoiceManual','استماع لصوتي',()=>{const r=records().find(x=>x.uri===lastVoiceRecord)||records().find(x=>{const m=recordMeta(x.uri),r=R()?.scope?.();return m?.selfReview&&r&&m.s===r.s&&m.from===r.from&&m.to===r.to});if(r)manualPlayer(r.uri);else tell('لا يوجد تسجيل محفوظ لهذه المراجعة.')})); 
 if(!E('p460Player')){const box=node('aside','p460Player','p460Player');box.hidden=true;const a=node('audio','p460Audio');a.controls=true;a.preload='metadata';a.setAttribute('playsinline','');box.append(node('p','p460PlaybackStatus','p460Note',''),a,btn('p460Mark','تحديد موضع للمراجعة',mark),btn('p460NativePlay','تشغيل أصلي',()=>{if(activeUri&&records().some(r=>r.uri===activeUri)){E('p460Audio')?.pause?.();V()?.play?.(activeUri)}}),btn('p460PlayerClose','إغلاق المشغل',closeManual));E('h90Sheet')?.append(box);E('h90SheetBack')?.addEventListener('click',e=>{if(!E('h90Sheet')?.classList.contains('p460ManualLayer'))return;e.preventDefault();e.stopImmediatePropagation();closeManual()},true);for(const id of ['h90PlanBtn','h90SettingsBtn','h90RecordBtn'])E(id)?.addEventListener('click',()=>{if(E('h90Sheet')?.classList.contains('p460ManualLayer'))closeManual()},true)}
 if(!E('p460VoiceTimer')){const time=node('p','p460VoiceTimer','p460VoiceTimer');time.setAttribute('role','status');d.body.append(time)}
 manualObserver?.disconnect();const sh=E('h90Sheet');if(sh){manualObserver=new MutationObserver(()=>{if(sh.classList.contains('p460ManualLayer')&&!sh.classList.contains('show'))closeManual()});manualObserver.observe(sh,{attributes:true,attributeFilter:['class']})}
 visibilityObserver?.disconnect();if(voice.show){visibilityObserver=new MutationObserver(()=>{if(voice?.show&&['recording','starting'].includes(R()?.recordState?.())&&d.body.classList.contains('h90-page-hidden'))d.body.classList.remove('h90-page-hidden')});visibilityObserver.observe(d.body,{attributes:true,attributeFilter:['class']})}
 voice.before=new Set(records().map(r=>r.uri));voice.started=0;voice.saved=false;voiceTick=w.setInterval(voiceUpdate,500);if(voice.uri){lastVoiceRecord=voice.uri;manualPlayer(voice.uri)}
 voiceUpdate()
}
function voiceUpdate(){if(!voice)return;if(!R()?.active?.()){leaveVoice();return}const rs=R().recordState?.();if(voice.show&&(rs==='recording'||rs==='starting'))d.body.classList.remove('h90-page-hidden');
 if(rs==='recording'&&!voice.started){voice.started=Date.now();voice.scope=R()?.scope?.();voice.before=new Set(records().map(r=>r.uri));voice.saved=false}
 if(rs==='recording'&&voice.started){const sec=Math.floor((Date.now()-voice.started)/1000);text('p460VoiceTimer','● التسجيل · '+num(sec)+' ث'+(voice.minutes?' / '+num(voice.minutes*60)+' ث':''));if(voice.minutes&&sec>=voice.minutes*60)R().record()}
 else if(rs==='stopping')text('p460VoiceTimer','جارٍ حفظ التسجيل الفعلي…');else if(rs==='idle'&&voice.started&&!voice.saved){const r=records().find(x=>!voice.before.has(x.uri)&&recordMeta(x.uri));if(r&&ownRecord(r.uri)){voice.saved=true;voice.started=0;lastVoiceRecord=r.uri;manualPlayer(r.uri);text('p460VoiceTimer','✓ حُفظ التسجيل؛ استمع وراجع يدويًا.')}else text('p460VoiceTimer','بانتظار تأكيد ملف التسجيل…')}
 else if(!voice.started)text('p460VoiceTimer',voiceStatus||'مراجعة ذاتية · دون تحليل آلي')
}
function leaveVoice(){if(!voice)return;if(voice.started&&!voice.saved&&voice.scope)exitPending={at:Date.now(),scope:voice.scope,before:voice.before};clearInterval(voiceTick);voiceTick=0;clearTimeout(voiceTimer);voiceTimer=0;manualObserver?.disconnect();visibilityObserver?.disconnect();closeManual();d.body.classList.remove('p460VoiceSelf','p460ManualPlayer');
 try{for(const k of ['type','pageVis']){const field='h90:'+k;if(voice[k]===null)localStorage.removeItem(field);else localStorage.setItem(field,voice[k])}}catch(_){}voice=null;clearHandoff();lastVoiceRecord='';voiceStatus='';queueMount()}
// Display only real media playback, never accept the engine's optimistic audio flag as proof.
let audioActive=false,audioRef='',audioObserver=null;
function audioStatus(reason){
 const st=H()?.state?.(),ui=w.__BASAIR_HIFZ_STEP25_UI__?.state?.(),a=E('tilawaAudio');
 const eligible=!!(ui?.active&&ui.mode==='listen'&&d.body.classList.contains('h25-hifz')&&!d.body.classList.contains('h90-review')&&!d.body.classList.contains('h100-teacher'));
 if(!eligible){audioActive=false;audioRef='';for(const x of d.querySelectorAll('.p462AudioAyah'))x.classList.remove('p462AudioAyah');E('p462NowPlaying')?.remove();return}
 const ref=st?.s+':'+st?.a;
 if(reason==='playing'&&st?.audio&&!a?.paused&&!a?.ended){audioActive=true;audioRef=ref}
 if(['pause','waiting','stalled','ended','error','emptied','seeking'].includes(reason)||!st?.audio||a?.paused||a?.ended||audioRef!==ref){audioActive=false;audioRef=''}
 const nodes=d.querySelectorAll('.p462AudioAyah');for(const x of nodes)if(!audioActive||x.dataset.s!==String(st.s)||x.dataset.selectayah!==String(st.a))x.classList.remove('p462AudioAyah');
 if(audioActive&&int(st.s,1,114)&&int(st.a,1,q()[st.s-1]?.count||0)){for(const x of d.querySelectorAll('#stableDigitalHost .quranWord[data-s="'+st.s+'"][data-selectayah="'+st.a+'"],#mushafText .verse[data-s="'+st.s+'"][data-selectayah="'+st.a+'"],#bqHifzZoomContent472 .quranWord[data-s="'+st.s+'"][data-selectayah="'+st.a+'"]'))if(!x.classList.contains('p462AudioAyah'))x.classList.add('p462AudioAyah')}
 const head=E('h25Head');if(head){let n=E('p462NowPlaying');if(!n){n=node('span','p462NowPlaying','p462NowPlaying');n.setAttribute('role','status');head.append(n)}let label=audioActive?'▶ '+name(st.s)+' · '+num(st.a):st?.audio?'جار تشغيل القارئ…':'';n.hidden=!label;if(n.textContent!==label)n.textContent=label}
}
function bindAudio(){const a=E('tilawaAudio');if(a&&!a.dataset.p462Bound){a.dataset.p462Bound='1';for(const reason of ['playing','pause','waiting','stalled','ended','error','emptied','seeking'])a.addEventListener(reason,()=>audioStatus(reason));}audioStatus('state')}
// P439's protected native accessor deliberately ignores replacement wrappers.
 // Observe only active reader exit, and distinguish a genuine Back via its
 // published trace from manual index/open navigation. Mutation observers run
 // before the browser paints the intermediate section.
function stopCentral(){if(centralTimer)w.clearInterval(centralTimer);centralTimer=0;centralAttempts=0}
function armCentral(){if(centralTimer||!readingOrigin||!w.__BASAIR_P439_BACK__)return;centralAttempts=0;centralTimer=w.setInterval(()=>{if(!readingOrigin){stopCentral();return}const v=d.querySelector('.view.active')?.id;if(v==='mushafReader'){centralAttempts=0;return}if(v==='home'||v==='tilawaIndex'){if(centralReturn())return;if(++centralAttempts>=8)stopCentral()}},60)}
function centralReturn(){
 if(!readingOrigin)return false;const api=w.__BASAIR_P439_BACK__;if(!api)return false;
 const v=d.querySelector('.view.active')?.id||'';
 if(v==='mushafReader'){armCentral();return false}
 if(v!=='home'&&v!=='tilawaIndex')return false;
 const last=api.status?.().trace?.at(-1)||null;
 if(!last||last===centralTrace||last.view!=='mushafReader'||last.target!=='p79-section'||!['android-hardware','keyboard'].includes(last.source))return false;
 setReadingOrigin('');selectedTab='memorize';sessionPut(tabKey,selectedTab);w.openHifz?.();return true
}
function bindCentral(){
 if(!centralObserver)centralObserver=new MutationObserver(()=>{if(readingOrigin){armCentral();centralReturn()}});
 for(const id of ['home','tilawaIndex','mushafReader','h24Hub']){const v=E(id);if(v)centralObserver.observe(v,{attributes:true,attributeFilter:['class']})}
 armCentral()
}
function init(){if(E('h24Hub')){mount();hubObserver=new MutationObserver(queueMount);hubObserver.observe(E('h24Hub'),{attributes:true,attributeFilter:['class']});queueMount()}
 for(const ev of ['basair-hifz-open','basair-hifz-state','basair-hifz-close','basair-hifz-hub'])d.addEventListener(ev,bindAudio);
 bindAudio();
 // P89 periodically reinstalls its wrapper and captures the current delegate.
 // Never delegate back into that same wrapper after it has captured us.
 centralTrace=w.__BASAIR_P439_BACK__?.status?.().trace?.at(-1)||null;bindCentral();
 const nativeBack=w.bqNativeBack;
 function ownerBack(self,args){
  const follow=w.__BASAIR_P89_FOLLOW__,panel=E('bqp89Follow'),selected=w.__BASAIR_R109_SELECTED__;
  if(follow?.back&&((panel&&!panel.hidden)||selected?.active?.()))return follow.back.apply(self,args);
  const nav=w.__BASAIR_NAV_P79__;if(nav?.back)return nav.back('android-hardware');
  return typeof w.basairBack==='function'?w.basairBack():false
 }
 if(!w.__BASAIR_P439_BACK__&&typeof nativeBack==='function')w.bqNativeBack=function(...args){
  const isReading=readingOrigin&&E('mushafReader')?.classList.contains('active')&&T()?.status?.().ordinary&&T()?.status?.().mode===readingOrigin;
  const scope=w.__BASAIR_NAV_P79__?.gestureScope?.();
  const ownSheet=E('h120Sheet'),own=screen&&ownSheet?.classList.contains('p460Custom')&&ownSheet.classList.contains('show');
  // H120's original sheet is not in P79's known layer list. Consume our own
  // setup/quiz/history modal before the generic hub-to-Home fallback.
  const otherSheet=scope?.startsWith('sheet:')&&!['sheet:h120Sheet','sheet:h100Setup','sheet:h100Summary'].includes(scope);
  if(own&&!otherSheet){back();return false}
  if(!screen&&ownSheet?.classList.contains('show')&&!otherSheet){S()?.close?.();return false}
  const teacher=w.__BASAIR_HIFZ_STEP100__,teacherLayer=E('h100Setup')?.classList.contains('show')||E('h100Summary')?.classList.contains('show');
  if(teacherLayer&&!otherSheet&&typeof teacher?.back==='function'){teacher.back();return false}
  if(!isReading||scope?.startsWith('sheet:')||readingBackPending)return ownerBack(this,args);
  readingBackPending=true;const res=ownerBack(this,args);let n=0;
  const check=()=>{const view=d.querySelector('.view.active')?.id;
   if(view==='home'||view==='tilawaIndex'){setReadingOrigin('');readingBackPending=false;selectedTab='memorize';sessionPut(tabKey,selectedTab);w.openHifz?.();return}
   if(view==='h24Hub'){setReadingOrigin('');readingBackPending=false;return}
   if(++n<45)w.setTimeout(check,25);else readingBackPending=false;
  };check();return res
 };
 d.addEventListener('pointerdown',()=>{if(readingOrigin&&E('mushafReader')?.classList.contains('active'))centralTrace=w.__BASAIR_P439_BACK__?.status?.().trace?.at(-1)||null},true);
 d.addEventListener('click',ev=>{if(!readingOrigin)return;const t=ev.target?.closest?.('[data-nav="home"],#bqStandaloneHome .bq-card-target');if(t)setReadingOrigin('')},true);
d.addEventListener('basair-hifz-hub',()=>{leaveVoice();queueMount()});d.addEventListener('basair-h35-voice',e=>{if(!voice){const x=exitPending,uri=e.detail?.value;if(x&&Date.now()-x.at<15000&&e.detail?.type==='saved'&&uri&&!x.before?.has(uri)&&records().some(r=>r.uri===uri)){const all=read(metaKey,{}),p=x.scope;if(validRange(p.s,p.from,p.to)){all[uri]={...(all[uri]||{}),s:p.s,from:p.from,to:p.to,type:'hifz',ts:Date.now(),selfReview:true,selfMarks:all[uri]?.selfMarks||[]};save(metaKey,all)}exitPending=null}return}if(e.detail?.type==='error'){voice.started=0;voiceStatus='تعذر التسجيل؛ أعد المحاولة من المسجل الأصلي.'}w.setTimeout(voiceUpdate,80)});w.addEventListener('pagehide',()=>{stopCentral();clearInterval(voiceTick);clearPlayback()});if(getHandoff())resumeHandoff()}
w.__BASAIR_P460_HIFZ__=w.__BASAIR_P461_HIFZ__=w.__BASAIR_P462_HIFZ__=Object.freeze({version:462,status:()=>({hub:!!E('p460Hub'),screen,selectedTab,readingOrigin,centralWatching:!!centralObserver,centralPolling:!!centralTimer,audioActive,audioRef,draft:loadDraft(),history:state().history.length,voice:!!voice,recordState:R()?.recordState?.()||'unavailable'}),open});
init();
})(window,document);
