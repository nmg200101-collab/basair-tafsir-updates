/* P452: truthful signed updater receipts and notices in the actual home/update UI.
   Additive UI only. The embedded loader remains the sole verifier/installer.
   Never modify its IndexedDB, anti-rollback counter or authorization policy. */
((w,d)=>{
'use strict';if(w.__BASAIR_P452_UPDATE_UI__)return;
const A=()=>w.BasairUniversalOTA,E=id=>d.getElementById(id);
const NUM=new Intl.NumberFormat('ar',{useGrouping:false}),n=x=>NUM.format(x),bytes=x=>Number.isFinite(x)&&x>=0?(x<1024?n(x)+' بايت':x<1048576?n(Math.ceil(x/1024))+' ك.ب':new Intl.NumberFormat('ar',{maximumFractionDigits:1}).format(x/1048576)+' م.ب'):'غير محدد';
const LABELS={home:'الرئيسية',tafsir:'التفسير',tilawa:'التلاوة',hifz:'الحفظ والتسميع',library:'المكتبة',reciters:'القراء',downloads:'التنزيلات',settings:'الإعدادات',navigation:'التنقل',shared:'الوظائف المشتركة',updates:'التحديثات',search:'البحث',memorization:'الحفظ',design:'التصميم'};
const label=id=>LABELS[id]||'قسم آخر',names=x=>x.map(m=>label(m.id)).join('، ');
const STATE={info:null,candidate:null,error:'',phase:'unknown',checking:false,auditing:false,installing:false,verified:null,loadedErrors:new Set(),lastCheck:0,checkedAt:null,legacyTrial:null};
let checkJob=null,infoJob=null,auditJob=null,timer=0,drawPending=false,lastPoll=0,noticeDismissed='',lastLegacyRead=0,receiptSig='',lastAutoAttempt=0,lastInfoAt=0,lastInfoReport='';
function el(tag,id,cls,text){const e=d.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function button(id,txt,fn){const b=el('button',id,'p452Button',txt);b.type='button';b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();void fn()});return b}
function text(e,v){if(e&&e.textContent!==v)e.textContent=v}
function hide(e,v){if(e&&e.hidden!==v)e.hidden=v}
function hasVisible(e){return !!(e&&e.getClientRects().length&&!e.hidden&&e.getAttribute('aria-hidden')!=='true')}
function centerOpen(){return hasVisible(E('basairUniversalP121Dialog'))}
function online(){return w.navigator.onLine!==false}
function mode(){try{return w.localStorage.getItem('basair:p121:universal:user-mode')==='automatic'?'automatic':'manual'}catch(_){return 'manual'}}
function busyView(){
 if(d.hidden||!d.body||d.body.matches('.reader-active,.h25-hifz,.h90-review,.h100-teacher'))return true;
 if(d.querySelector('#tafsirReader.active,#tafsirReader.show,#reader.active,#mushafReader.active,#tilawaReader.active,#hifzReader.active,#h25Session.active,#h25Hub.active,.v194T2Reading.active'))return true;
 if(w.__BASAIR_B345_SEQUENCE__?.state?.running)return true;
 if(w.__BASAIR_TAFSIR_R114__?.status?.()?.running)return true;
 if([...d.querySelectorAll('audio,video')].some(x=>!x.paused&&!x.ended))return true;
 if(d.activeElement?.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]),textarea,[contenteditable=true]'))return true;
 return false
}
function safeIdle(allowCenter=false){
 if(busyView())return false;
 if(!hasVisible(E('home'))&&!hasVisible(d.querySelector('#bqStandaloneHome:not([hidden])')))return false;
 const openDialogs=[...d.querySelectorAll('dialog[open],[role=dialog][aria-modal=true]')].filter(hasVisible);
 return !openDialogs.some(e=>!allowCenter||!e.closest('#basairUniversalP121Dialog'))
}
function sourceSig(info){return JSON.stringify([info?.sequence,info?.activeSequence,info?.pending,info?.trialStatus,info?.modules?.map(m=>[m.id,m.version])])}
function expected(){return STATE.candidate?.manifest?.modules||[]}
function changes(){return (STATE.candidate?.changes||[]).filter(m=>LABELS[m.id])}
function activeMap(){return new Map((STATE.info?.modules||[]).map(m=>[m.id,m.version]))}
function mismatch(){
 const m=activeMap();return expected().filter(x=>m.get(x.id)!==undefined?m.get(x.id)<x.version:true)
}
function olderFeed(){const i=STATE.info,c=STATE.candidate;if(!i||!c)return false;const m=activeMap();return c.manifest.sequence<(i.highestSequence??i.sequence)||expected().some(x=>Number(m.get(x.id))>x.version)}
function loaded(mod){return Array.isArray(A()?.activeModules)&&A().activeModules.includes(mod)&&!STATE.loadedErrors.has(mod)}
function recentReport(){const list=A()?.status?.();if(!Array.isArray(list)||!list.length)return '';const last=list[list.length-1];return typeof last?.message==='string'?last.message.slice(0,300):''}
function trialStatus(){
 const i=STATE.info;if(!i?.pending)return '';
 return i.trialStatus||STATE.legacyTrial?.status||'pending'
}
// Legacy V720 does not retain an active-sequence mapping. Read only trial flags
// on demand; never write state or use it as an authorization source.
async function legacyTrialRead(){
 if(!STATE.info?.pending||STATE.info.trialStatus||Date.now()-lastLegacyRead<10000)return;
 lastLegacyRead=Date.now();
 try{
 if(w.indexedDB.databases){const rows=await w.indexedDB.databases();if(!rows.some(x=>x.name==='basair:p121:universal:db'))return}
 const db=await new Promise((ok,no)=>{const r=w.indexedDB.open('basair:p121:universal:db',1);r.onupgradeneeded=()=>{try{r.transaction.abort()}catch(_){}no(Error('no loader db'))};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 try{STATE.legacyTrial=await new Promise((ok,no)=>{const tx=db.transaction('meta','readonly'),r=tx.objectStore('meta').get('state');r.onsuccess=()=>{const s=r.result?.trial;ok(s&&['pending','running'].includes(s.status)?{status:s.status,seq:s.seq}:null)};r.onerror=()=>no(r.error)})}finally{db.close()}
 }catch(_){STATE.legacyTrial=null}
}
function derive(){
 const i=STATE.info,c=STATE.candidate,last=recentReport();
 if(!i)return {kind:'unknown',title:'جارٍ قراءة حالة التحديث',detail:'لا يُعرض رقم كتحديث فعّال قبل التحقق.'};
 if(i.pending){
   if(trialStatus()==='running')return {kind:'trial',title:'جارٍ اعتماد التحديث في هذه الجلسة',detail:'الملفات المجهزة لم تُعتمد نهائيًا بعد. أبقِ التطبيق مفتوحًا حتى اكتمال التحقق.'};
   return {kind:'pending',title:'التحديث جاهز للتفعيل',detail:'تم تنزيل الملفات، والتفعيل يحتاج إعادة فتح آمنة بعد الخروج من القراءة. لا تُعد الملفات مطبقة بعد.'}
 }
 if(STATE.installing||c?.newer&&(/جارٍ (?:تنزيل التحديث|استئناف التنزيل|تجهيز الملفات)/.test(last)||E('buP121Apply')?.disabled&&/جارٍ تجهيز الملفات/.test(E('buP121Apply')?.textContent||'')))return {kind:'transfer',title:'جارٍ تنزيل التحديث الموقّع',detail:'التقدم محفوظ؛ لا تُحذف بيانات القراءة أو الحزم.'};
 if(STATE.auditing)return {kind:'audit',title:'جارٍ فحص بصمات الملفات المحلية',detail:'فحص قراءة فقط؛ لا يُعاد تنزيل أي ملف ولا تتغير بياناتك.'};
 if(STATE.error&&!c)return {kind:'unknown',title:online()?'تعذر التحقق من أحدث تحديث':'غير متصل الآن',detail:'تظل الملفات المحلية المحفوظة كما هي. أعد الفحص عند الاتصال.'};
 if(!c)return {kind:'unknown',title:'لم يُفحص فهرس الخادم بعد',detail:'الأقسام المعروضة هي إصدارات الوحدات المسجلة محليًا.'};
 const differ=mismatch(),higher=olderFeed();
 if(STATE.error&&(c.newer||!differ.length))return {kind:'unknown',title:online()?'تعذر التحقق من أحدث تحديث':'غير متصل الآن',detail:'تظل الملفات المحلية المحفوظة كما هي. أعد الفحص عند الاتصال.'};
 if(higher)return {kind:'unknown',title:'فهرس الخادم أقدم من الحالة المحلية',detail:'لا يُعرض تأكيد أحدث نسخة. أعد الفحص لاحقًا.'};
 if(c.newer&&changes().length)return {kind:'available',title:'يتوفر تحديث موقّع '+n(c.manifest.sequence),detail:'يتغير فقط: '+names(changes())+(Number.isFinite(c.downloadBytes)?' · حجم التنزيل '+bytes(c.downloadBytes):'')};
 if(differ.length||STATE.loadedErrors.size||STATE.verified?.bad?.length)return {kind:'repair',title:'رقم مسجل لكن الملفات غير مطابقة',detail:(differ.length?'الأقسام غير المطابقة: '+names(differ)+'. ':'')+'قد تكون استعيدت نسخة سابقة. أعد الفحص؛ قد يلزم تحديث موقّع أعلى أو إصدار تطبيق مصحح. لا تعدّل بياناتك ولا تكرر تثبيتًا غير معتمد.'};
 const missingRuntime=expected().some(m=>!loaded(m.id));
 if(missingRuntime)return {kind:'repair',title:'نسخة محلية مسجلة؛ التشغيل غير مؤكد',detail:'لم تثبت أسماء جميع وحدات الفهرس في جلسة التشغيل الحالية. أعد فتح التطبيق وأعد الفحص.'};
 if(STATE.verified?.ok&&STATE.verified.sig===sourceSig(i)&&STATE.verified.seq===c.manifest.sequence)return {kind:'verified',title:'ملفات التحديث '+n(c.manifest.sequence)+' مطابقة',detail:'بصمات '+n(STATE.verified.assets)+' ملفًا ومصادر التشغيل المحقونة مطابقة للفهرس. نجاح كل أداة يبقى خاضعًا للتجربة.'};
 if(infoActiveMatches())return {kind:'matched',title:'إصدارات الوحدات مطابقة للفهرس',detail:'تطابق أرقام الإصدارات وأسماء وحدات الجلسة؛ يمكن فحص البصمات المحلية قبل تأكيد سلامة جميع الملفات.'};
 return {kind:'unknown',title:'حالة التحديث تحتاج فحصًا',detail:'أعد فحص الفهرس الموقّع.'}
}
function infoActiveMatches(){const m=activeMap();return expected().length>0&&expected().every(x=>m.get(x.id)===x.version)}
async function refreshInfo(){
 if(infoJob)return infoJob;const api=A();if(!api?.ready||typeof api.info!=='function')return null;
 infoJob=(async()=>{try{const i=await api.info();if(!i||!Array.isArray(i.modules))return null;if(sourceSig(STATE.info)!==sourceSig(i))STATE.verified=null;STATE.info=i;lastInfoAt=Date.now();lastInfoReport=recentReport();if(!i.pending)STATE.legacyTrial=null;else await legacyTrialRead();return i}catch(_){return null}finally{infoJob=null;scheduleDraw()}})();return infoJob
}
async function verifyManifest(interactive=false){
 if(checkJob)return checkJob;if(!online()){STATE.error='offline';scheduleDraw();return null}
 if(!interactive&&!safeIdle())return null;
 const api=A();if(!api?.check)return null;
 STATE.checking=true;STATE.error='';scheduleDraw();
 checkJob=(async()=>{try{
  const c=await api.check();if(!c?.manifest||!Array.isArray(c.manifest.modules))throw Error('no verified catalog');
  STATE.candidate=c;STATE.checkedAt=Date.now();STATE.lastCheck=Date.now();
  await refreshInfo();
  // Use only the existing signed updater's own auto-processing path. The UI
  // never forces a reload; on old V720 the core's internal scheduler persists.
  if(!interactive&&c.newer&&changes().length&&mode()==='automatic'&&safeIdle()&&Date.now()-lastAutoAttempt>60000&&!STATE.info?.pending){
    lastAutoAttempt=Date.now();void Promise.resolve(api.processSignedUpdate?.(false)).catch(()=>{});
  }
  return c
 }catch(_){STATE.error='check-failed';STATE.lastCheck=Date.now();return null}
 finally{checkJob=null;STATE.checking=false;scheduleDraw()}})();return checkJob
}
async function auditLocal(){
 if(auditJob||STATE.installing||STATE.info?.pending)return auditJob;
 const api=A(),c=STATE.candidate;if(!c||c.newer||olderFeed()||mismatch().length){await verifyManifest(true);return}
 const initial=STATE.info,sig=sourceSig(initial);if(!initial||!infoActiveMatches()||!api.readAsset||!w.crypto?.subtle)return;
 STATE.auditing=true;STATE.verified=null;scheduleDraw();
 auditJob=(async()=>{
  let total=0,bad=[];
  try{
   const decoder=new TextDecoder('utf-8',{fatal:true});
   for(const m of c.manifest.modules){
    if(!loaded(m.id)){bad.push(m.id+':runtime');continue}
    const scripts=[...d.querySelectorAll('script[data-basair-p121],style[data-basair-p121]')].filter(e=>e.dataset.basairP121===m.id);
    for(const x of m.assets){
      const raw=await api.readAsset(m.id,x.path);
      if(!(raw instanceof ArrayBuffer)||raw.byteLength!==x.size){bad.push(x.path);continue}
      const hash=Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',raw)),b=>b.toString(16).padStart(2,'0')).join('');
      if(hash!==x.sha256){bad.push(x.path);continue}
      if(x.kind==='js'||x.kind==='css'){
       const src=decoder.decode(raw);
       if(!scripts.some(e=>x.kind==='css'?e.tagName==='STYLE'&&e.textContent===src:e.tagName==='SCRIPT'&&e.textContent.startsWith('try{\n'+src+'\n}catch(__err)'))){bad.push(x.path+':runtime');continue}
      }
      total++;if(total%12===0){text(E('p452AuditProgress'),'فُحص '+n(total)+' ملفًا');await new Promise(r=>w.setTimeout(r,0))}
    }
   }
   const now=await api.info();STATE.info=now;
   if(sourceSig(now)!==sig||now.pending||STATE.candidate!==c)throw Error('state changed');
   STATE.verified={ok:bad.length===0,bad,assets:total,sig,seq:c.manifest.sequence,at:Date.now()};
  }catch(_){STATE.verified=null;STATE.error='audit-failed'}
  finally{STATE.auditing=false;auditJob=null;scheduleDraw()}
 })();return auditJob
}
function openCenter(){
 const api=A();if(!api?.open)return false;
 const n1=E('v110NoticeSheet');if(n1){n1.classList.remove('show');n1.setAttribute('aria-hidden','true')}
 const n2=E('bqNoticesSheet');if(n2)n2.hidden=true;
 api.open();mountCenter();scheduleDraw();void refreshInfo();
 if(Date.now()-STATE.lastCheck>30000)void verifyManifest(true);
 return true
}
function makeCenter(){
 const c=el('section','p452UpdateReceipt','p452Receipt');c.dir='rtl';
 c.append(el('b','p452Head','p452Head'),el('small','p452Ver','p452Sub'),el('p','p452Detail','p452Detail'),el('div','p452Matrix','p452Matrix'),el('small','p452AuditProgress','p452Sub'));
 const row=el('div',null,'p452Actions');
 row.append(button('p452Check','إعادة الفحص',()=>verifyManifest(true)),button('p452Audit','فحص البصمات',auditLocal));c.append(row);
 return c
}
function mountCenter(){
 const dialog=E('basairUniversalP121Dialog'),panel=dialog?.querySelector('.bu-p121-panel');if(!panel)return;
 let card=E('p452UpdateReceipt');if(!card||!panel.contains(card)){receiptSig='';card=makeCenter();const native=panel.querySelector('.bu-p121-card');panel.insertBefore(card,native||panel.firstChild);dialog.dataset.p452Owned='1'}
}
const BELL='[data-v521="notices"],[data-bq="notices"],#v115TopNotices,#v110Notifications';
function mountNotices(){
 for(const bell of d.querySelectorAll(BELL)){let s=bell.querySelector('.p452BellDot');if(!s){s=el('span',null,'p452BellDot','!');s.hidden=true;s.setAttribute('aria-hidden','true');bell.append(s);bell.classList.add('p452Bell')}}
 for(const [sheet,sel] of [['v110NoticeSheet','.v110SheetPanel'],['bqNoticesSheet','.bq-dialog-body']]){
  const panel=E(sheet)?.querySelector(sel);if(!panel)continue;
  if(!panel.querySelector('.p452NoticeItem')){const wrap=el('article',null,'p452NoticeItem');wrap.hidden=true;const action=sheet==='bqNoticesSheet'&&w.__BASAIR_HOME_CLEAN_V1__?el('button',null,'p452Button','فتح التحديثات الشاملة'):button('', 'فتح التحديثات الشاملة',openCenter);if(sheet==='bqNoticesSheet'&&w.__BASAIR_HOME_CLEAN_V1__){action.type='button';action.dataset.bq='updates-open'}wrap.append(el('b',null,'p452NoticeTitle'),el('small',null,'p452NoticeDetail'),action);const list=panel.querySelector('#v110NoticeList,.bq-live-notices');if(list?.parentElement===panel)panel.insertBefore(wrap,list);else panel.append(wrap)}
 }
}
function mountBanner(){
 let b=E('p452UpdateBanner');if(b)return b;
 b=el('aside','p452UpdateBanner','p452Banner');b.dir='rtl';b.hidden=true;b.setAttribute('role','status');b.setAttribute('aria-live','polite');
 b.append(el('span','p452BannerText'),button('p452BannerOpen','تفاصيل',openCenter),button('p452BannerClose','×',()=>{noticeDismissed=noticeKey(derive());scheduleDraw()}));d.body.append(b);return b
}
function noticeKey(p){return p.kind+':'+(STATE.candidate?.manifest?.sequence??STATE.info?.sequence??'none')}
function attention(p){return ['available','pending','trial','repair','transfer'].includes(p.kind)}
function draw(){
 if(!d.body)return;mountCenter();mountNotices();
 const p=derive(),i=STATE.info,c=STATE.candidate;STATE.phase=p.kind;
 const dialog=E('basairUniversalP121Dialog'),card=E('p452UpdateReceipt');
 if(dialog&&card){
  dialog.dataset.p452Phase=p.kind;
  text(E('p452Head'),STATE.checking?'جارٍ فحص الفهرس الموقّع…':p.title);text(E('p452Detail'),p.detail);
  const hi=i?.highestSequence??i?.sequence;
  text(E('p452Ver'),'V'+(i?.appVersion??A()?.baseVersion??'—')+' · '+(Number.isInteger(hi)?'أعلى رقم محفوظ '+n(hi):'رقم الإصدار غير متاح')+(Number.isInteger(i?.activeSequence)?' · التفعيل '+n(i.activeSequence):''));
  const matrix=E('p452Matrix'),active=activeMap();
  const rows=(i?.modules||[]).map(x=>{const exp=expected().find(m=>m.id===x.id);return [x.id,x.version,exp?.version,!!i.pending,loaded(x.id)]});
  for(const exp of expected())if(!active.has(exp.id))rows.push([exp.id,null,exp.version,!!i?.pending,false]);
  const s=JSON.stringify(rows);if(matrix&&receiptSig!==s){receiptSig=s;matrix.replaceChildren();for(const [id,v,ex,pending,rt] of rows){const row=el('div',null,'p452Row');const l=el('b',null,'',label(id));const key=el('small',null,'',v==null?'غير مثبت':(pending?'مجهز ':rt?'مسجل ومحمّل ':'مسجل ')+n(v)+(Number.isInteger(ex)&&ex!==v?' / المطلوب '+n(ex):''));if(Number.isInteger(ex)&&(!Number.isInteger(v)||v<ex))row.dataset.mismatch='1';row.append(l,key);matrix.append(row)}}
  const check=E('p452Check'),audit=E('p452Audit');if(check)check.disabled=STATE.checking||STATE.auditing||STATE.installing;
  if(audit)audit.disabled=STATE.checking||STATE.auditing||STATE.installing||!c||c.newer||i?.pending||!infoActiveMatches();
  if(!STATE.auditing)text(E('p452AuditProgress'),STATE.verified?.bad?.length?'ملفات غير مطابقة: '+n(STATE.verified.bad.length):'');
 }
 const alert=attention(p);for(const bell of d.querySelectorAll(BELL)){const dot=bell.querySelector('.p452BellDot');if(dot)hide(dot,!alert);if(bell.dataset.p452Alert!==String(alert))bell.dataset.p452Alert=String(alert)}
 for(const item of d.querySelectorAll('.p452NoticeItem')){hide(item,!alert);text(item.querySelector('.p452NoticeTitle'),p.title);text(item.querySelector('.p452NoticeDetail'),p.detail)}
 const nativeBanner=hasVisible(E('basairUniversalP122Notice'));
 const b=mountBanner(),idle=safeIdle(),reader=d.querySelector('#tafsirReader.active,#tafsirReader.show');
 // Keep the real update status accessible while reading, but never float it
 // over the fixed verse pager. Use the existing notice card, in normal flow.
 const inline=!!reader&&!idle,host=inline?reader:d.body;
 if(b.dataset.p452Layout!==(inline?'reader':'idle'))b.dataset.p452Layout=inline?'reader':'idle';
 if(b.parentElement!==host){if(inline)host.insertBefore(b,host.firstChild);else host.append(b)}
 const show=alert&&!nativeBanner&&(idle||inline)&&!centerOpen()&&noticeDismissed!==noticeKey(p);
 hide(b,!show);text(E('p452BannerText'),p.title)
}
function scheduleDraw(){if(drawPending)return;drawPending=true;w.requestAnimationFrame(()=>{drawPending=false;draw()})}
function shouldRefreshInfo(center,now=Date.now()){return center||!STATE.info||STATE.info.pending||STATE.installing||STATE.auditing||recentReport()!==lastInfoReport||now-lastInfoAt>=60000}
function queue(ms=3000){w.clearTimeout(timer);timer=w.setTimeout(async()=>{try{if(!d.hidden&&(centerOpen()||safeIdle())){if(shouldRefreshInfo(centerOpen()))await refreshInfo();if(online()&&Date.now()-STATE.lastCheck>=60000){if(centerOpen())void verifyManifest(true);else if(safeIdle())void verifyManifest(false)}}}finally{if(!d.hidden)scheduleDraw();queue(centerOpen()?3000:30000)}},ms)}
function attach(){
 if(!d.body)return;
 const relevant='[data-v521="notices"],[data-bq="notices"],#v115TopNotices,#v110Notifications,#v110NoticeSheet,#bqNoticesSheet,#basairUniversalP121Dialog';
 // Observe only view shells and visibility attributes, not every verse or
 // style mutation. Rebind on replacement of a relevant shell.
 const shells='#home,#bqStandaloneHome,#tafsirIndex,#tafsirReader,#reader,#mushafReader,#tilawaReader,#hifzReader,#h25Session,#h25Hub,#basairUniversalP121Dialog,#basairUniversalP122Notice';
 const visibility=new MutationObserver(scheduleDraw);
 const bindViews=()=>{visibility.disconnect();for(const root of [d.body,...d.querySelectorAll(shells)])visibility.observe(root,{attributes:true,attributeFilter:['class','hidden','aria-hidden']})};
 bindViews();
 new MutationObserver(rs=>{let rebind=false,redraw=false;for(const rec of rs){for(const x of [...rec.addedNodes,...rec.removedNodes]){if(x.nodeType!==1)continue;if(x.matches?.(shells)||x.querySelector?.(shells))rebind=true;if(x.matches?.(relevant)||x.querySelector?.(relevant))redraw=true}}if(rebind)bindViews();if(rebind||redraw)scheduleDraw()}).observe(d.body,{childList:true,subtree:true});
 d.addEventListener('click',e=>{if(e.target?.closest?.(BELL))scheduleDraw();if(e.target?.closest?.('#buP121Apply,#buP121Auto'))queue(350)},true);
 w.addEventListener('basair:universal-notice',()=>{void refreshInfo();if(safeIdle())void verifyManifest(false);scheduleDraw()});
 w.addEventListener('basair-p121-module-error',e=>{if(e.detail?.module){STATE.loadedErrors.add(e.detail.module);scheduleDraw()}});
 w.addEventListener('online',()=>{STATE.lastCheck=0;queue(250)});
 d.addEventListener('visibilitychange',()=>{if(!d.hidden){queue(300)}});
 scheduleDraw();queue(800)
}
w.__BASAIR_P452_UPDATE_UI__=Object.freeze({open:openCenter,refresh:()=>refreshInfo(),check:()=>verifyManifest(true),audit:auditLocal,status:()=>({phase:STATE.phase,info:STATE.info?{...STATE.info}:null,manifestSequence:STATE.candidate?.manifest?.sequence??null,changes:changes().map(x=>x.id),verified:STATE.verified?{...STATE.verified}:null,checking:STATE.checking,auditing:STATE.auditing})});
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',attach,{once:true});else attach();
})(window,document);
