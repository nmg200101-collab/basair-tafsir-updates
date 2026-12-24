/* BASAIR QURAN / official clean home UI v1.1
 * One controller, one root, one set of layout states. No mutation observers,
 * reparenting of card buttons, legacy CSS overrides or cloned hit targets.
 * The core navigation and all reader engines remain owned by the original app.
 */
(()=>{'use strict';
const STORAGE='basair:home:clean:v1';
const SETTINGS_KEY='basair:home:ui-settings:v559';
const INBOX_KEY='basair:home:inbox:v559';
const APP_META=window.BASAIR_RELEASE_INFO||{};
const CURRENT_VERSION=APP_META.displayVersion||'V690/P92.3';
const LIBRARY_VERSION='1.3.6';
const SOURCE_DETAILS={"version":"V570-P12","libraryVersion":"1.3.6","libraryPublished":"2026-09-22","tafsirSources":[{"name":"تفسير بصائر القرآن","authority":"مشروع بصائر القرآن"},{"name":"التفسير الميسر","authority":"مجمع الملك فهد لطباعة المصحف الشريف — عبر QuranEnc"},{"name":"تفسير السعدي","authority":"QuranEnc"},{"name":"تفسير ابن كثير","authority":"مشروع المصحف الإلكتروني — جامعة الملك سعود"},{"name":"تفسير البغوي","authority":"مشروع المصحف الإلكتروني — جامعة الملك سعود"},{"name":"تفسير القرطبي","authority":"مشروع المصحف الإلكتروني — جامعة الملك سعود"},{"name":"تفسير الطبري","authority":"مشروع المصحف الإلكتروني — جامعة الملك سعود"},{"name":"التفسير المحرر","authority":"مؤسسة الدرر السنية"},{"name":"تفسير الجلالين","authority":"QUL/Tarteel — مورد التفسير 523"},{"name":"التحرير والتنوير","authority":"QUL/Tarteel — مورد التفسير 25"}],"meaningSources":[{"name":"السراج في بيان غريب القرآن","provider":"QuranEnc"}],"projectDev":"فريق مشروع بصائر القرآن","provenanceNote":"قائمة المصادر مستخرجة من ملفات مصادر التفسير والمعاني المضمّنة في التطبيق، ولا تعني أن كل مصدر تم تحميله أو تفعيله أو توثيق ترخيصه."};

const layouts=['arcades-horizontal','arcades-square','golden-orbit'];
const lights=['off','soft','rise','orbit','fajr'];
const names={'arcades-horizontal':'الأروقة المطورة','arcades-square':'أروقة القرآن','golden-orbit':'المدار الذهبي'};
const lightNames={off:'بدون أنوار',soft:'بريق هادئ',rise:'نور صاعد',orbit:'بريق مداري',fajr:'أنوار الفجر'};
const state={layout:'arcades-horizontal',light:'soft',motion:true,task:'قراءة صفحتين من سورة الملك',done:false,taskDate:'',nightOverride:null};
let host,root,sheet,plan,portal,hostObserver,noticePanel,morePanel;
let priorHomeVisible=false;
const planAPI=()=>window.__BASAIR_PLAN_READ_P03__;
const evidenceAPI=()=>window.__BASAIR_PLAN_EVIDENCE_P03__;
function actualPlan(){try{return planAPI()?planAPI().snapshot():null}catch(_){return null}}
function planProgress(x){try{return evidenceAPI()?evidenceAPI().progress(x):{state:'unavailable',percent:null,label:'دليل التقدم غير متاح'}}catch(_){return{state:'unavailable',percent:null,label:'دليل التقدم غير متاح'}}}
const escapePlan=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uiPrefs={font:'naskh',size:100,feedUrl:'',allowFeed:false,background:'classic',contrast:'standard',density:'balanced'};
const USER_BG_KEY='basair:home:user-background:p93';
let customBackground='';try{customBackground=localStorage.getItem(USER_BG_KEY)||''}catch(_e){}
try{Object.assign(uiPrefs,JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'))}catch(_e){}
if(!['naskh','kufi','amiri','system'].includes(uiPrefs.font))uiPrefs.font='naskh';
uiPrefs.size=Math.min(125,Math.max(90,Number(uiPrefs.size)||100));
if(!['classic','arcades','heritage','courtyard','garden','custom'].includes(uiPrefs.background))uiPrefs.background='classic';
if(uiPrefs.background==='custom'&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(customBackground))uiPrefs.background='classic';
if(!['standard','clear'].includes(uiPrefs.contrast))uiPrefs.contrast='standard';
if(!['balanced','compact'].includes(uiPrefs.density))uiPrefs.density='balanced';
let inbox=[];try{const temp=JSON.parse(localStorage.getItem(INBOX_KEY)||'[]');if(Array.isArray(temp))inbox=temp.filter(v=>v&&typeof v==='object').slice(0,50)}catch(_e){}
function savePrefs(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(uiPrefs))}catch(_e){}}
function saveInbox(){try{localStorage.setItem(INBOX_KEY,JSON.stringify(inbox.slice(0,50)))}catch(_e){}}
function insertNotice(item){if(!item||!item.id||inbox.some(v=>v.id===item.id))return;inbox.unshift({id:String(item.id).slice(0,120),type:String(item.type||'تحديث').slice(0,30),title:String(item.title||'تنبيه').slice(0,160),body:String(item.body||'').slice(0,600),date:String(item.date||today()),read:false});inbox=inbox.slice(0,50);saveInbox();}

let longPressTimer=null,longPressTarget=null,longPressStart=null,longPressHandled=null;
const today=()=>{const x=new Date();return [x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')};
try{let previous=JSON.parse(localStorage.getItem(STORAGE)||'{}');if(layouts.includes(previous.layout))state.layout=previous.layout;
else {let old=JSON.parse(localStorage.getItem('basair:home:visual-v525')||'{}');if(['orbit','orbit-spin'].includes(old.layout))state.layout='golden-orbit';else if(old.layout==='list')state.layout='arcades-horizontal';else if(old.layout==='arcade')state.layout='arcades-horizontal';}
if(lights.includes(previous.light))state.light=previous.light;if(typeof previous.motion==='boolean')state.motion=previous.motion;
if(typeof previous.task==='string'&&previous.task.trim())state.task=previous.task.slice(0,180);
if(previous.taskDate===today()){state.done=!!previous.done;state.taskDate=previous.taskDate;}
if(typeof previous.nightOverride==='boolean')state.nightOverride=previous.nightOverride;
}catch(_e){}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch(_e){}}
function legacyClick(selector){let b=document.querySelector(selector);if(!b)return false;b.click();return true}
function route(name){const routes={tilawa:'#v110MainGrid .v110MainCard[data-module="tilawa"]',tafsir:'#v110MainGrid .v110MainCard[data-module="tafsir"]',hifz:'#v110MainGrid .v110MainCard[data-module="hifz"]',library:'#v115MainLibrary',search:'#v114QuickSearchGo',insight:'#v114InsightOpen',resume:'#v117ResumeCard',more:'#v115TopMore',notices:'#v110Notifications',easy:'#v215TopEasy'};
 if(name==='library'){
  try{let lib=window.__BASAIR_QURAN_LIBRARY_V1__;
    if(lib&&typeof lib.open==='function'){lib.open();return true;}
    if(typeof window.openBasairLibrary==='function'){window.openBasairLibrary();return true;}
  }catch(e){return false}
  return legacyClick(routes.library)||legacyClick('[data-nav="library"]');
 }
 if(name==='resume'&&window.__BASAIR_P327_RESUME__){window.continueRead();return true;}
 if(name==='resume'||name==='follow-options'){
  try {var p89=window.__BASAIR_P89_FOLLOW__;if(p89){if(name==='follow-options'&&typeof p89.open==='function'){p89.open();return true}if(name==='resume'&&typeof p89.continueLast==='function'){p89.continueLast();return true}}}catch(_p89){}
  // P11: use the same public reader API as the legacy resume card, without
  // rendering or clicking that intermediate home component.
  try{const r=window.__BASAIR_HOME_STEP117__;
   if(r&&typeof r.resume==='function')return r.resume()!==false;
   if(typeof window.continueRead==='function'){window.continueRead();return true;}
  }catch(_e){}
  return legacyClick(routes.resume)||legacyClick('#v190Resume');
 }
 if(name==='insight')return legacyClick(routes.insight)||legacyClick('#v114Insight');
 return !!routes[name]&&legacyClick(routes[name]);}
function announce(t){let n=root.querySelector('.bq-status');n.textContent=t;n.classList.add('show');clearTimeout(announce.t);announce.t=setTimeout(()=>n.classList.remove('show'),1800)}
function lineIcon(k){const path={
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 10h18c0-2-3-3-3-10ZM10 21h4"/>',
 easy:'<path d="M12 6C9.5 4 6 3.7 3 4v13c4-.5 7-.1 9 2 2-2.1 5-2.5 9-2V4c-3-.3-6.5 0-9 2Z"/><path d="M12 6v13M5.5 8h4M5.5 11h4M14.5 8h4M14.5 11h4"/>',
 moon:'<path d="M20.8 15.3A8.7 8.7 0 0 1 8.7 3.2a8.7 8.7 0 1 0 12.1 12.1Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
 home:'<path d="m3 10 9-7 9 7v11H3V10Z"/>',
 book:'<path d="M12 5c-3-2-7-2-10-1v14c4-1 8-1 10 1 2-2 6-2 10-1V4c-3-1-7-1-10 1Zm0 0v14"/>',
 star:'<path d="m12 2 3 7 7 .5-5.5 5 1.5 7.5-6-4-6 4 1.5-7.5L2 9.5 9 9Z"/>',
 compass:'<path d="M12 2 14 9l8 3-8 3-2 7-2-7-8-3 8-3Z"/>',
 more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
 };return `<svg class="bq-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path[k]||''}</svg>`}
function service(action,icon,name,label){return btn(action,'bq-service-button',`<span class="bq-circle">${lineIcon(icon)}</span><small class="bq-service-label">${name}</small>`,label)}
function navIcon(action,icon,name){return btn(action,'bq-nav-button'+(action==='home'?' is-current':''),`${lineIcon(icon)}<small>${name}</small>`,name)}
function btn(action,cls,contents,label){return `<button type="button" class="${cls}" data-bq="${action}" aria-label="${label||action}">${contents}</button>`}
function moduleCard(key,label,desc){
 const asset={tilawa:'v558-icon-tilawa.svg',tafsir:'home-v531-icon-tafsir.webp',hifz:'home-v531-icon-hifz.webp',library:'home-v531-icon-library.webp'}[key];
 return `<article class="bq-card bq-${key}" aria-label="${label}"><span class="bq-card-art" aria-hidden="true"></span><span class="bq-card-light" aria-hidden="true"><i></i><i></i><i></i><i></i></span><button type="button" class="bq-card-target" data-bq="${key}" aria-label="فتح ${label}"><span class="bq-card-copy"><strong>${label}</strong><small>${desc}</small></span><span class="bq-card-arrow" aria-hidden="true">›</span></button><button type="button" class="bq-card-icon" data-bq="${key}" aria-label="فتح قسم ${label}"><img src="assets/${asset}" alt="" decoding="async"></button></article>`;
}
function build(){host=document.getElementById('home');if(!host)return false;
root=document.createElement('div');root.id='v521Home';root.className='bq-clean-home';root.dir='rtl';root.innerHTML=`
<div class="bq-background" aria-hidden="true"></div><div class="bq-background-shade" aria-hidden="true"></div>
<div class="bq-shell">
<header class="bq-head"><div class="bq-brand"><img src="assets/brand-logo.webp" alt=""><strong>بصائر القرآن</strong><small>نور · فهم · عمل</small></div>
<div class="bq-service bq-service-left">${service('more','menu','المزيد','فتح المزيد')}${service('notices','bell','الإشعارات','فتح الإشعارات')}</div>
<div class="bq-service bq-service-right">${service('theme','moon','الوضع','تبديل الوضع الليلي والنهاري')}${service('easy','easy','سهولة القراءة','فتح القراءة السهلة للمصحف')}</div></header>
<div class="bq-quick"><form class="bq-search" id="bqSearch"><button aria-label="البحث" type="submit">⌕</button><input id="bqSearchInput" type="search" placeholder="ابحث عن سورة أو آية أو كلمة" autocomplete="off" aria-label="البحث في القرآن"></form>
${btn('templates','bq-tool','◇<small>القالب</small>','لمسة للتبديل، ضغط مطوّل لعرض القوالب')}${btn('lights','bq-tool','✧<small>الأنوار</small>','لمسة للتبديل، ضغط مطوّل لعرض الأنوار')}${btn('resume','bq-resume','<span>▶</span><b>متابعة</b>','متابعة آخر نشاط مباشرة')}${btn('follow-options','bq-follow-options','<span aria-hidden="true">☷</span><small>الخيارات</small>','عرض جميع خيارات المتابعة')}</div>
<section class="bq-highlights" aria-label="أهداف القرآن"><button class="bq-highlight bq-insight" data-bq="insight" type="button"><span class="bq-highlight-art"></span><span class="bq-highlight-copy"><strong>بصيرة سريعة</strong><small>ابدأ بآية · قصة · فائدة</small></span><i aria-hidden="true">‹</i></button>
<button class="bq-highlight bq-planlink" data-bq="plan" type="button"><span class="bq-highlight-art"></span><span class="bq-highlight-copy"><strong>خطتي القرآنية</strong><small>أهدافي اليومية</small></span><i aria-hidden="true">‹</i></button></section>
<main class="bq-stage"><div class="bq-illumination" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
${btn('tilawa','bq-medallion',`<span class="bq-meda-halo" aria-hidden="true"></span><img class="bq-meda-lantern lantern-left" alt="" src="assets/bq-v1-lantern.svg"><img class="bq-meda-lantern lantern-right" alt="" src="assets/bq-v1-lantern.svg"><span class="bq-meda-inside"><span class="bq-meda-crescent" aria-hidden="true">☾</span><strong>التلاوة</strong><small>اقرأ · استمع · وتدبّر</small><img src="assets/v558-mushaf.webp" alt="مصحف مفتوح"><span class="bq-meda-open"><span aria-hidden="true">▶</span><b>افتح التلاوة</b></span></span>`,'فتح قسم التلاوة')}
<div class="bq-daily"><span class="bq-daily-art" aria-hidden="true"></span><div class="bq-daily-title"><span>☑</span><strong>نشاطي القرآني</strong></div><p class="bq-task-text"></p><div class="bq-daily-progress"><small class="bq-task-state">لم تكتمل</small><span><i></i></span></div>${btn('task-follow','bq-task-action','متابعة المهمة ›','فتح الموضع الصحيح للمهمة')}</div>
<div class="bq-modules">${moduleCard('tafsir','التفسير والتدبر','تأمل معاني القرآن')}${moduleCard('hifz','الحفظ والتسميع','ثبّت حفظك وتقدمك')}${moduleCard('library','مكتبة القرآن','موضوعات ومعارف متنوعة')}${moduleCard('tilawa','التلاوة','اقرأ · استمع · وتدبّر')}</div></main>
<nav class="bq-bottom" aria-label="التنقل الرئيسي">${navIcon('home','home','الرئيسية')}${navIcon('tilawa','compass','التلاوة')}${navIcon('tafsir','book','التفسير')}${navIcon('hifz','star','الحفظ')}${navIcon('more','more','المزيد')}</nav>
</div><div class="bq-status" role="status" aria-live="polite"></div>`;
sheet=document.createElement('section');sheet.id='bqTemplateSheet';sheet.className='bq-dialog';sheet.dir='rtl';sheet.hidden=true;sheet.innerHTML=`<div class="bq-dialog-scrim" data-bq="close"></div><div class="bq-dialog-body" role="dialog" aria-modal="true" aria-label="إعدادات قوالب الواجهة"><header><strong>قوالب بصائر القرآن</strong>${btn('close','bq-dialog-close','×','إغلاق')}</header><div class="bq-choices"><button data-bq-layout="arcades-square" type="button">أروقة القرآن <small>بطاقات مربعة</small></button><button data-bq-layout="arcades-horizontal" type="button">الأروقة المطورة <small>بطاقات أفقية</small></button><button data-bq-layout="golden-orbit" type="button">المدار الذهبي <small>توزيع مداري</small></button></div><p class="bq-dialog-label">أنوار الواجهة</p><div class="bq-light-choices">${lights.map(s=>`<button type="button" data-bq-light="${s}">${lightNames[s]}</button>`).join('')}</div></div>`;
plan=document.createElement('section');plan.className='bq-dialog';plan.id='bqPlanSheet';plan.dir='rtl';plan.hidden=true;plan.innerHTML=`<div class="bq-dialog-scrim" data-bq="close"></div><div class="bq-dialog-body" role="dialog" aria-modal="true" aria-label="خطتي القرآنية"><header><strong>خطتي القرآنية — بيانات فعلية</strong>${btn('close','bq-dialog-close','×','إغلاق')}</header><div class="bq-real-plan" aria-live="polite"></div><button type="button" data-bq="task-follow" class="bq-task-follow-real">فتح الموضع من محرك الحفظ</button><button type="button" data-bq="setup-hifz" class="bq-plan-setup" hidden>الانتقال إلى الحفظ لاختيار مقطع</button><p class="bq-muted">المهام معروضة من مصادر القراءة المتاحة؛ لا تُسجل أي نسبة إنجاز بمجرد فتح القسم أو الانتقال إلى الآية. الإكمال المحلي القديم غير معتمد.</p></div>`;
portal=document.createElement('div');portal.id='bqStandaloneHome';portal.setAttribute('role','region');portal.setAttribute('aria-label','الرئيسية — بصائر القرآن');
const dock=root.querySelector('.bq-bottom');dock.classList.add('bq-portal-dock');dock.remove();
noticePanel=document.createElement('section');noticePanel.id='bqNoticesSheet';noticePanel.className='bq-dialog';noticePanel.dir='rtl';noticePanel.hidden=true;
noticePanel.innerHTML=`<div class="bq-dialog-scrim" data-bq="close"></div><div class="bq-dialog-body" role="dialog" aria-modal="true" aria-label="الإشعارات"><header><strong>الإشعارات</strong>${btn('close','bq-dialog-close','×','إغلاق')}</header><p class="bq-muted">تحديثات التطبيق المحلية والتنبيهات الموقّعة، في نافذة مستقلة عن المزيد.</p><div class="bq-live-notices" aria-live="polite"></div><div class="bq-feed-box"><p>يجري فحص قناة التحديث الجزئي الموقّع عند اتصال التطبيق. لا تُقبل إعلانات غير موقّعة.</p><button type="button" data-bq="notice-refresh">حالة القناة الموثقة</button><button type="button" data-bq="notice-read">تمييز كمقروء</button><p class="bq-feed-status" role="status">قناة الاختبار متاحة عند وجود اتصال؛ لا توجد خدمة إشعارات خلفية لنظام Android.</p></div></div>`;
morePanel=document.createElement('section');morePanel.id='bqMoreCenter';morePanel.className='bq-dialog bq-more-center';morePanel.dir='rtl';morePanel.hidden=true;
morePanel.innerHTML=`<div class="bq-dialog-scrim" data-bq="close"></div><div class="bq-dialog-body" role="dialog" aria-modal="true" aria-label="مركز المزيد والإعدادات"><header class="bq-more-header"><button type="button" class="bq-more-back" data-bq="more-back" aria-label="رجوع">‹</button><strong id="bqMoreTitle">المزيد</strong>${btn('close','bq-dialog-close','×','إغلاق')}</header>
<div data-bq-view="main" class="bq-more-view"><p class="bq-more-intro">كل ما تحتاج إليه في مكان واحد، بإعدادات مريحة وواضحة.</p>
<div class="bq-more-grid"><button type="button" data-bq-page="about"><span class="bq-opt-icon">ⓘ</span><b>معلومات التطبيق</b><small>الإصدار والتطوير والإدارة</small></button><button type="button" data-bq-page="settings"><span class="bq-opt-icon">⚙</span><b>إعدادات التطبيق</b><small>المظهر والخلفيات من الهاتف</small></button><button type="button" data-bq-page="sources"><span class="bq-opt-icon">▤</span><b>المصادر والمراجع</b><small>تفاصيل التحرير وروابط المصادر</small></button><button type="button" data-bq-page="fonts"><span class="bq-opt-icon">أ</span><b>الخط والوضوح</b><small>خط الواجهة وحجم النص</small></button><button type="button" data-bq-page="updates"><span class="bq-opt-icon">↻</span><b>التحديثات الشاملة</b><small>جميع أقسام التطبيق</small></button><button type="button" data-bq-page="help"><span class="bq-opt-icon">؟</span><b>المساعدة والخصوصية</b><small>الاستخدام وحماية البيانات</small></button></div><p class="bq-quiet-note">الإشعارات لها زر مستقل في أعلى الرئيسية؛ ولن تتكرر هنا.</p></div>
<div data-bq-view="about" class="bq-more-view" hidden><div class="bq-about-brand"><img src="assets/brand-logo.webp" alt=""><div><b>بصائر القرآن</b><small>نور · فهم · عمل</small></div></div><div class="bq-info-list"><div><span>الإصدار الحالي</span><strong id="bqAboutVersion"></strong></div><div><span>رقم البناء</span><strong id="bqAboutCode"></strong></div><div><span>تاريخ الإصدار</span><strong id="bqAboutDate"></strong></div><div><span>الحالة</span><strong>نسخة اختبار — الاعتماد الميداني مطلوب</strong></div><div><span>المطور</span><strong>فريق نواة الإبداع</strong></div><div><span>المدير العام</span><strong>نايف العامري</strong></div><div><span>اسم حزمة Android</span><strong dir="ltr">app.basair.qurv2</strong></div><div><span>قناة التحديث</span><strong>إصلاحات WebView موقّعة بموافقة المالك</strong></div></div><p class="bq-section-text">بصائر القرآن مشروع للتلاوة والتفسير والتدبر والحفظ ومكتبة القرآن. تحفظ إعدادات العرض ومواضع القراءة محليًا حيث تدعمها الأقسام.</p><p class="bq-quiet-note">لا يغيّر تحديث الموارد الجزئية محركات Android الأصلية أو شهادة التوقيع. الإصدار المعروض مرتبط بملف هذا البناء ويُحدّث عند إصدار APK جديد.</p></div>
<div data-bq-view="sources" class="bq-more-view" hidden><div class="bq-subtitle"><b>أصول المحتوى وطريقة التحرير</b><small>مصادر مع روابط رسمية؛ التوثيق لكل آية مسؤولية مراجعتها</small></div><section class="bq-source-intro"><strong>تفسير بصائر القرآن — تحرير وتجميع</strong><p>مادة تفسيرية يعرضها المشروع على هيئة معنى وبيان وتدبر وخلاصة. يُستفاد في المقارنة والتحرير من مصادر تفسيرية متعددة مدرجة أدناه، وتُستخدم أدوات الذكاء الاصطناعي للمساعدة في تنظيم النصوص وصياغتها. لا تُعد الصياغة الآلية وحدها توثيقًا علميًا، ولا تعني قائمة المراجع أن كل فقرة منقولة منها.</p><p><b>تنبيه توثيقي:</b> الإشارة إلى هذه المصادر ليست إثباتًا للمراجعة البشرية النهائية أو الترخيص لكل مادة؛ تُراجع إحالات كل تفسير في موضعه.</p></section><div class="bq-subtitle"><b>المصحف والطبعات</b></div><div id="bqQuranSources" class="bq-sources-list"></div><div class="bq-subtitle"><b>مراجع التفسير</b></div><div id="bqTafsirSources" class="bq-sources-list"></div><div class="bq-subtitle"><b>معاني الكلمات</b></div><div id="bqMeaningSources" class="bq-sources-list"></div><div class="bq-subtitle"><b>مكتبة القرآن</b></div><p class="bq-section-text">الإصدار المضمّن للمكتبة: <b id="bqLibraryVersion"></b>؛ تحديث المحتويات منفصل عن تحديث APK.</p><p class="bq-quiet-note">المواقع الخارجية تخص جهاتها، وعند الضغط على المصدر سيُفتح الموقع مباشرة مع الحاجة إلى الإنترنت. يُنصح بمراجعة حقوق كل مادة قبل إعادة توزيعها.</p></div>
<div data-bq-view="settings" class="bq-more-view" hidden><p class="bq-more-intro">مظهر التطبيق والقراءة: خيارات محفوظة على هذا الجهاز.</p><label>القالب الرئيسي<select id="bqSettingTemplate"><option value="arcades-square">أروقة القرآن — المربعات</option><option value="arcades-horizontal">الأروقة المطورة — الأفقي</option><option value="golden-orbit">المدار الذهبي</option></select></label><label>أسلوب الإضاءة<select id="bqSettingLights"><option value="off">إيقاف الأنوار</option><option value="soft">هالة ناعمة</option><option value="rise">أشعة صاعدة</option><option value="orbit">بريق مداري</option><option value="fajr">ضياء الفجر</option></select></label><label>خلفية الواجهة الرئيسية<select id="bqSettingBackground"><option value="classic">أروقة السماء — الافتراضية</option><option value="arcades">الأروقة الذهبية</option><option value="heritage">العمارة التراثية</option><option value="courtyard">الفناء المزخرف</option><option value="garden">الحديقة القرآنية</option><option value="custom">صورتي من الهاتف</option></select></label><div class="bq-user-wallpaper"><label for="bqBgFile">اختيار صورة خلفية من الهاتف</label><input type="file" accept="image/jpeg,image/png,image/webp" id="bqBgFile" aria-label="صورة الخلفية من الهاتف"><small id="bqBgStatus" role="status">تُطبّق على الرئيسية فقط، ولا تغيّر خلفية جهازك أو صفحات المصحف.</small><button type="button" data-bq="background-reset">استعادة الخلفية الافتراضية</button></div><label>درجة وضوح النصوص<select id="bqSettingContrast"><option value="standard">متوازن</option><option value="clear">وضوح أعلى</option></select></label><label>كثافة الواجهة<select id="bqSettingDensity"><option value="balanced">مريح</option><option value="compact">مختصر</option></select></label><label class="bq-checkline"><input id="bqSettingMotion" type="checkbox"> حركة الأنوار الهادئة (اختياري)</label><button type="button" data-bq="toggle-theme">التبديل بين الوضع الليلي والنهاري</button><p class="bq-section-text">تُحفظ الخيارات على هذا الجهاز. لا تتغير إعدادات المصحف أو المحركات الداخلية.</p></div>
<div data-bq-view="fonts" class="bq-more-view" hidden><label>خط عناوين ونصوص الواجهة<select id="bqSettingFont"><option value="naskh">نسخ عربي واضح</option><option value="kufi">كوفي عربي</option><option value="amiri">أميري</option><option value="system">خط الجهاز</option></select></label><label>حجم خط الواجهة <output id="bqFontOutput">100%</output><input id="bqFontSize" type="range" min="90" max="125" step="5" value="100"></label><div class="bq-font-sample">بصائر القرآن — اقرأ واستمع وتدبّر</div><button type="button" data-bq="reset-font">استعادة إعداد الخط الافتراضي</button><p class="bq-section-text">هذه الخيارات تضبط الواجهة الجديدة فقط لحماية رسم آيات المصحف. لتغيير خط صفحات القرآن ونوع الطبعة استخدم إعدادات الصفحة داخل قسم التلاوة.</p><button type="button" data-bq="reader-font">الانتقال إلى قسم التلاوة لإعدادات خط المصحف</button></div>
<div data-bq-view="updates" class="bq-more-view" hidden><div class="bq-subtitle"><b>التحديثات الشاملة</b><small>مركز واحد لجميع الأقسام</small></div><div class="bq-update-state" id="bqUpdateState" role="status">افتح مركز التحديثات</div><div class="bq-update-actions"><button type="button" data-bq="updates-open">فتح التحديثات الشاملة</button></div></div>
<div data-bq-view="help" class="bq-more-view" hidden><p class="bq-section-text">اللمسة الواحدة على «القالب» تبدل الشكل، والضغط المطوّل يعرض الخيارات الثلاثة. وبالمثل تعمل «الأنوار».</p><p class="bq-section-text">إعدادات الواجهة وصندوق الإشعارات تحفظ محليًا في الجهاز. لا يُفعّل جلب إشعارات من عنوان خارجي إلا عند إدخاله وتفعيله يدويًا.</p><p class="bq-section-text">لا يرسل هذا الإصدار إشعارات نظام Android في الخلفية؛ تتطلب هذه الوظيفة تهيئة خدمة إشعارات للخادم والتطبيق.</p><button type="button" data-bq="nav-trace">عرض سجل التنقل التشخيصي (P06)</button><textarea id="bqNavP06Out" rows="8" readonly hidden aria-label="سجل التنقل التشخيصي" style="width:100%;max-width:100%;box-sizing:border-box;direction:ltr;white-space:pre;font:12px monospace"></textarea><p class="bq-section-text">يحفظ السجل أسماء الشاشات وتوقيت الانتقالات فقط، دون بيانات المصحف أو نص البحث.</p></div>
<footer class="bq-more-footer"><button type="button" data-bq="more-back">‹ العودة إلى القسم السابق</button></footer>
</div>`;
portal.append(root);document.body.append(portal,dock,sheet,plan,noticePanel,morePanel);
morePanel.addEventListener('click',function(e){const a=e.target.closest('a[data-bq-external]');if(a){e.preventDefault();const url=a.href;if(/^https:\/\//.test(url)){try{const popup=window.open(url,'_blank');if(!popup)window.location.href=url;}catch(_e){window.location.href=url;}}return;}});
morePanel.addEventListener('click',onAction);
morePanel.addEventListener('change',onMoreChange);morePanel.addEventListener('input',onMoreInput);
renderSources();seedLocalNotices();
 window.addEventListener('basair:universal-notice',function(e){const v=e.detail||{};insertNotice({id:'universal-'+(v.id||'latest'),type:'التحديثات الشاملة',title:v.title||'تحديث شامل متاح',body:(v.sections||'تحديث للأقسام')+' · افتح المزيد ← التحديثات الشاملة.'});if(!noticePanel.hidden)renderNotices();});
root.addEventListener('click',onAction);dock.addEventListener('click',onAction);sheet.addEventListener('click',onAction);plan.addEventListener('click',onAction);noticePanel.addEventListener('click',onAction);
root.addEventListener('pointerdown',startHold);root.addEventListener('pointerup',cancelHold);root.addEventListener('pointercancel',cancelHold);root.addEventListener('pointermove',moveHold);root.addEventListener('contextmenu',e=>{if(e.target.closest('[data-bq="templates"],[data-bq="lights"]'))e.preventDefault()});
root.querySelector('#bqSearch').addEventListener('submit',e=>{e.preventDefault();let s=root.querySelector('#bqSearchInput').value.trim();let inp=document.getElementById('v114QuickSearchInput');if(inp&&s){inp.value=s;inp.dispatchEvent(new Event('input',{bubbles:true}));if(!route('search'))announce('البحث غير متاح الآن')}else announce('أدخل نص البحث')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'||(e.key==='Backspace'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))){if(!morePanel.hidden||!noticePanel.hidden){e.preventDefault();backOverlay();}else if(!sheet.hidden||!plan.hidden){sheet.hidden=true;plan.hidden=true;e.preventDefault();}}});
window.addEventListener('popstate',restoreOverlayHistory);
return true;}
function showChoices(section){
 sheet.hidden=false;
 sheet.querySelectorAll('.bq-dialog-label,.bq-light-choices,.bq-choices').forEach(el=>el.classList.remove('bq-focus-choices'));
 const el=sheet.querySelector(section==='lights'?'.bq-light-choices':'.bq-choices');
 if(el){el.classList.add('bq-focus-choices');requestAnimationFrame(()=>el.scrollIntoView({block:'nearest',behavior:'instant'}));}
}
function cancelHold(){if(longPressTimer){clearTimeout(longPressTimer);longPressTimer=null;}longPressTarget=null;longPressStart=null;}
function startHold(e){
 const b=e.target.closest('[data-bq="templates"],[data-bq="lights"]');
 if(!b||e.button!==0)return;
 cancelHold();longPressTarget=b;longPressStart={x:e.clientX,y:e.clientY};
 longPressTimer=setTimeout(()=>{if(!longPressTarget)return;const target=longPressTarget.getAttribute('data-bq');longPressHandled={key:target,time:Date.now()};showChoices(target);cancelHold();},520);
}
function moveHold(e){if(!longPressStart)return;if(Math.abs(e.clientX-longPressStart.x)>12||Math.abs(e.clientY-longPressStart.y)>12)cancelHold();}
function onAction(e){let page=e.target.closest('[data-bq-page]');if(page){if(page.dataset.bqPage==='updates'&&window.BasairUniversalOTA?.open){closeOverlayHistory(()=>window.BasairUniversalOTA.open());return;}openMore(page.dataset.bqPage);return;}let b=e.target.closest('[data-bq-layout],[data-bq-light],[data-bq]');if(!b)return;let layout=b.getAttribute('data-bq-layout'),light=b.getAttribute('data-bq-light'),key=b.getAttribute('data-bq');
if(layout){state.layout=layout;save();refresh();sheet.hidden=true;fitViewport();return}
if(light){state.light=light;save();refresh();return}
if(!key)return;
if((key==='templates'||key==='lights')&&longPressHandled&&longPressHandled.key===key&&Date.now()-longPressHandled.time<850){e.preventDefault();return;}
if(key==='templates'){
 state.layout=layouts[(layouts.indexOf(state.layout)+1)%layouts.length];save();refresh();announce(names[state.layout]);fitViewport();
}
else if(key==='lights'){state.light=lights[(lights.indexOf(state.light)+1)%lights.length];save();refresh();announce(lightNames[state.light])}
else if(key==='plan'){showRealPlan()}
else if(key==='close'){if(!morePanel.hidden||!noticePanel.hidden){closeOverlayHistory();}else {sheet.hidden=true;plan.hidden=true}}
else if(key==='task-follow'){followRealTask()}
else if(key==='setup-hifz'){plan.hidden=true;if(!route('hifz'))announce('يتعذر فتح قسم الحفظ حاليًا')}
else if(key==='notices'){showNoticesPanel()}
 else if(key==='updates-open'||key==='updates-check'){const r=window.BasairUniversalOTA;if(r&&typeof r.open==='function')closeOverlayHistory(()=>r.open());else announce('مركز التحديثات غير جاهز بعد');}
 else if(key==='background-reset'){uiPrefs.background='classic';customBackground='';try{localStorage.removeItem(USER_BG_KEY)}catch(_e){}savePrefs();applyFont();syncMoreControls();announce('تمت استعادة الخلفية الافتراضية')}
else if(key==='more'){openMore('main')}
else if(key==='toggle-theme'){closeOverlayHistory(()=>{let t=root.querySelector('[data-bq="theme"]');if(t)t.click()})}
else if(key==='reader-font'){closeOverlayHistory(()=>{if(!route('tilawa'))announce('تعذر فتح التلاوة')})}
else if(key==='nav-trace'){const out=morePanel.querySelector('#bqNavP06Out');if(out){out.value=window.__BASAIR_NAV_P06__?.export?.()||'سجل التنقل غير متاح';out.hidden=false;}}
else if(key==='reset-font'){uiPrefs.font='naskh';uiPrefs.size=100;savePrefs();applyFont();syncMoreControls()}
else if(key==='more-back'){backOverlay()}
else if(key==='notice-refresh'){checkFeed();renderNotices()}
else if(key==='notice-read'){inbox.forEach(n=>n.read=true);saveInbox();try{window.__BASAIR_NOTIFICATION_P03__?.markRead('all')}catch(_e){}renderNotices()}
else if(key==='notice-feed-save'){saveFeedSettings()}
else if(key==='theme'){if(!legacyClick('#theme')){let next=!document.body.classList.contains('dark');document.body.classList.toggle('dark',next);state.nightOverride=next;save()}requestAnimationFrame(refresh)}
else if(key==='easy'){
 let ok=false;
 try{const api=window.__BASAIR_EASY_UI_V3__;if(api&&typeof api.open==='function'){ok=!!api.open(true)}}catch(_e){}
 if(!ok)ok=legacyClick('[data-easy-ui-open]')||legacyClick('#easyUiMoreOpen')||route('easy');
 if(!ok)announce('خيار القراءة السهلة غير متاح الآن');
}
else if(key==='insight'){if(!route('insight')&&!route('tafsir'))announce('تعذر فتح البصيرة والتفسير')}
else if(key==='home'){}else if(!route(key))announce('لا يمكن فتح هذا الخيار من البيئة الحالية');
}
// Dedicated more/settings and notifications. Never render the former home or more hub.
function renderSources(){const pairs=[['bqTafsirSources',SOURCE_DETAILS.tafsirSources,v=>v.name+' — '+v.authority],['bqMeaningSources',SOURCE_DETAILS.meaningSources,v=>v.name+' — '+v.provider]];
 const links={
 'تفسير بصائر القرآن':['', 'محتوى تحريري للمشروع؛ لا رابط ناشر مستقل'],
 'التفسير الميسر':['https://quranenc.com/','الميسر — مصدر مرجعي رقمي'],
 'تفسير السعدي':['https://quran.ksu.edu.sa/','يتوفر ضمن تفاسير مشروع آيات'],
 'تفسير ابن كثير':['https://quran.ksu.edu.sa/','ضمن تفاسير مشروع آيات'],
 'تفسير البغوي':['https://quran.ksu.edu.sa/','ضمن تفاسير مشروع آيات'],
 'تفسير القرطبي':['https://quran.ksu.edu.sa/','ضمن تفاسير مشروع آيات'],
 'تفسير الطبري':['https://quran.ksu.edu.sa/','ضمن تفاسير مشروع آيات'],
 'التفسير المحرر':['https://dorar.net/tafseer/','مؤسسة الدرر السنية'],
 'تفسير الجلالين':['https://qul.tarteel.ai/resources/tafsir','مورد تفسير عبر QUL'],
 'التحرير والتنوير':['https://qul.tarteel.ai/resources/tafsir','مورد تفسير عبر QUL'],
 'السراج في بيان غريب القرآن':['https://quranenc.com/','مورد معاني عبر QuranEnc']};
 function row(node,name,desc,url){const card=document.createElement('div');card.className='bq-source-card';const head=document.createElement('strong');head.textContent=name;const p=document.createElement('small');p.textContent=desc;card.append(head,p);if(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('data-bq-external','1');a.textContent='فتح موقع المصدر';card.append(a);}node.append(card)}
 const quran=morePanel.querySelector('#bqQuranSources');row(quran,'مجمع الملك فهد لطباعة المصحف الشريف','مرجع رسمي لصور مصحف المدينة والطبعات؛ لا يعني اعتماد جميع الصور لهذا الإصدار.','https://qurancomplex.gov.sa/');row(quran,'مشروع آيات — جامعة الملك سعود','مرجع لمصحف المدينة والتفاسير والتلاوات.','https://quran.ksu.edu.sa/');
 for(const [id,items] of [['bqTafsirSources',SOURCE_DETAILS.tafsirSources],['bqMeaningSources',SOURCE_DETAILS.meaningSources]]){const node=morePanel.querySelector('#'+id);for(const item of items){const data=links[item.name]||['','المصدر غير محدد'];row(node,item.name,(item.authority||item.provider||'')+' · '+data[1],data[0]);}}
 morePanel.querySelector('#bqLibraryVersion').textContent=SOURCE_DETAILS.libraryVersion;
 morePanel.querySelector('#bqAboutVersion').textContent=CURRENT_VERSION;
 morePanel.querySelector('#bqAboutCode').textContent=String(APP_META.versionCode||'689');
 morePanel.querySelector('#bqAboutDate').textContent=APP_META.date||'2026-11-06';
}
/* P05: one history state per open overlay level, with explicit instance/depth.
 * A native Back consumes exactly one entry. Closing/exiting consumes the entire
 * overlay stack before navigating; no invisible stale "More" levels remain.
 */
let overlayDepth=0, overlaySequence=0, pendingExit=null, overlayClosing=false;
const overlayToken='bq-p05-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function overlayPush(panel,view){
 if(overlayClosing)return false;
 const depth=overlayDepth+1;
 try{history.pushState(Object.assign({},history.state||{},{bqP05:overlayToken,bqOverlay:panel,bqView:view||'main',bqDepth:depth,bqSequence:++overlaySequence}),'',location.href);overlayDepth=depth;return true}
 catch(_e){return false}
}
function overlayHide(){morePanel.hidden=true;noticePanel.hidden=true;overlayDepth=0;overlayClosing=false;}
function overlayFinishExit(){const callback=pendingExit;pendingExit=null;overlayHide();if(callback)callback();}
function closeOverlayHistory(next){
 if(overlayClosing)return;
 if(overlayDepth>0){
  pendingExit=typeof next==='function'?next:null;overlayClosing=true;
  try{history.go(-overlayDepth);return}catch(_e){}
 }
 pendingExit=typeof next==='function'?next:null;overlayFinishExit();
}
function backOverlay(){
 if(overlayClosing)return;
 if(overlayDepth>0){try{history.back();return}catch(_e){}}
 if(!morePanel.hidden){const main=morePanel.querySelector('[data-bq-view="main"]');if(main.hidden)openMore('main',true);else morePanel.hidden=true}
 else noticePanel.hidden=true;
}
function restoreOverlayHistory(e){
 const h=e.state||{};
 // This event is authoritative, not an approximate decrement counter.
 if(h.bqP05===overlayToken&&Number.isInteger(h.bqDepth)&&h.bqDepth>0){
  overlayDepth=h.bqDepth;
  if(overlayClosing){ // an intermediate state while history.go(-N) is in flight
   morePanel.hidden=true;noticePanel.hidden=true;return;
  }
  if(h.bqOverlay==='more')openMore(h.bqView||'main',true);
  else if(h.bqOverlay==='notices')showNoticesPanel(true);
  return;
 }
 // Reached the real pre-overlay history entry: a subsequent Back must not revive More.
 overlayFinishExit();
}
function openMore(page,fromHistory=false){if(!fromHistory)overlayPush('more',page);morePanel.hidden=false;noticePanel.hidden=true;sheet.hidden=true;plan.hidden=true;
 const names={main:'المزيد',about:'معلومات التطبيق',sources:'المصادر والمراجع',settings:'إعدادات التطبيق',fonts:'الخط والوضوح',updates:'تحديثات التطبيق',help:'المساعدة والخصوصية'};
 const target=names[page]?page:'main';morePanel.querySelector('#bqMoreTitle').textContent=names[target];
 morePanel.querySelectorAll('[data-bq-view]').forEach(n=>n.hidden=n.dataset.bqView!==target);
 morePanel.querySelector('.bq-more-footer').hidden=target==='main';syncMoreControls();
 if(target==='updates'){const r=window.BasairUniversalOTA,o=morePanel.querySelector('#bqUpdateState');o.textContent=r?'الإصدار '+CURRENT_VERSION+' · افتح المركز للفحص والتفعيل.':'مركز التحديثات غير جاهز بعد';if(r?.info)r.info().then(v=>o.textContent='الإصدار V'+v.appVersion+' · التحديث '+v.sequence).catch(()=>{});}
 const scroll=morePanel.querySelector('.bq-dialog-body');if(scroll)scroll.scrollTop=0;
}
function applyFont(){if(!root)return;root.dataset.font=uiPrefs.font;root.dataset.background=uiPrefs.background;root.dataset.contrast=uiPrefs.contrast;root.dataset.density=uiPrefs.density;
 if(uiPrefs.background==='custom'&&customBackground)root.style.setProperty('--bq-phone-background','url(\"'+customBackground+'\")');else root.style.removeProperty('--bq-phone-background');root.style.setProperty('--bq-custom-size',String(uiPrefs.size/100));
 if(morePanel){morePanel.dataset.font=uiPrefs.font;morePanel.style.setProperty('--bq-custom-size',String(uiPrefs.size/100));}}
function syncMoreControls(){if(!morePanel)return;const f=morePanel.querySelector('#bqSettingFont'),s=morePanel.querySelector('#bqFontSize');
 f.value=uiPrefs.font;s.value=uiPrefs.size;morePanel.querySelector('#bqFontOutput').textContent=uiPrefs.size+'%';
 morePanel.querySelector('#bqSettingTemplate').value=state.layout;morePanel.querySelector('#bqSettingLights').value=state.light;
 morePanel.querySelector('#bqSettingMotion').checked=!!state.motion;morePanel.querySelector('#bqSettingBackground').value=uiPrefs.background;morePanel.querySelector('#bqSettingContrast').value=uiPrefs.contrast;morePanel.querySelector('#bqSettingDensity').value=uiPrefs.density;
}
function onMoreChange(e){const t=e.target;
 if(t.id==='bqBgFile'){const image=t.files&&t.files[0],status=morePanel.querySelector('#bqBgStatus');if(!image)return;
  if(!['image/jpeg','image/png','image/webp'].includes(image.type)||image.size>6*1024*1024){status.textContent='اختر صورة JPG أو PNG أو WEBP حجمها أقل من 6 ميجابايت.';t.value='';return;}
  status.textContent='جارٍ تجهيز الصورة وإعدادها كخلفية محلية...';const temp=URL.createObjectURL(image),im=new Image();im.onload=()=>{try{const c=document.createElement('canvas'),scale=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));const ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height);const data=c.toDataURL('image/jpeg',.70);if(data.length>1200000)throw Error('الصورة كبيرة بعد ضغطها');localStorage.setItem(USER_BG_KEY,data);customBackground=data;uiPrefs.background='custom';savePrefs();applyFont();syncMoreControls();status.textContent='تم تطبيق صورة الهاتف على خلفية الرئيسية وحفظها محليًا.';}catch(ex){status.textContent='تعذر حفظ الصورة: '+(ex.message||'المساحة غير كافية');}finally{URL.revokeObjectURL(temp);t.value='';}};im.onerror=()=>{status.textContent='تعذر قراءة الصورة المختارة';URL.revokeObjectURL(temp);t.value='';};im.src=temp;return;
 }
 if(t.id==='bqSettingFont'){uiPrefs.font=t.value;savePrefs();applyFont()}
 else if(t.id==='bqSettingTemplate'&&layouts.includes(t.value)){state.layout=t.value;save();refresh();fitViewport()}
 else if(t.id==='bqSettingLights'&&lights.includes(t.value)){state.light=t.value;save();refresh()}
 else if(t.id==='bqSettingMotion'){state.motion=!!t.checked;save();refresh()}
 else if(t.id==='bqSettingBackground'&&['classic','arcades','heritage','courtyard','garden','custom'].includes(t.value)){if(t.value==='custom'&&!customBackground){morePanel.querySelector('#bqBgStatus').textContent='اختر صورة من معرض الهاتف أولًا لتفعيل الخلفية الخاصة.';t.value=uiPrefs.background;return;}uiPrefs.background=t.value;savePrefs();applyFont()}
 else if(t.id==='bqSettingContrast'&&['standard','clear'].includes(t.value)){uiPrefs.contrast=t.value;savePrefs();applyFont()}
 else if(t.id==='bqSettingDensity'&&['balanced','compact'].includes(t.value)){uiPrefs.density=t.value;savePrefs();applyFont();requestAnimationFrame(fitViewport)}
}
function onMoreInput(e){if(e.target.id==='bqFontSize'){uiPrefs.size=Math.min(125,Math.max(90,Number(e.target.value)||100));savePrefs();applyFont();syncMoreControls()}}
function seedLocalNotices(){let prev='';try{prev=localStorage.getItem('basair:last-seen-app-version')||''}catch(_e){}
 if(prev!==CURRENT_VERSION){insertNotice({id:'installed-'+CURRENT_VERSION,type:'النظام المحلي',title:'إصدار التطبيق '+CURRENT_VERSION,body:'هذا الإصدار مُثبّت على الجهاز. ليس إشعارًا واردًا من الخادم.'});try{localStorage.setItem('basair:last-seen-app-version',CURRENT_VERSION)}catch(_e){}}
 let lib='';try{lib=localStorage.getItem('basair:last-library-bundle-version')||''}catch(_e){}
 if(lib&&lib!==LIBRARY_VERSION)insertNotice({id:'library-'+LIBRARY_VERSION,type:'المكتبة المحلية',title:'تغيرت بيانات المكتبة المضمّنة',body:'النسخة الحالية من المكتبة المضمّنة: '+LIBRARY_VERSION+'. لا يشمل ذلك التحديثات غير المحمّلة من الخادم.'});
 try{localStorage.setItem('basair:last-library-bundle-version',LIBRARY_VERSION)}catch(_e){}
}
function renderNotices(){const list=noticePanel.querySelector('.bq-live-notices');list.replaceChildren();
let trusted=[];try{trusted=window.__BASAIR_NOTIFICATION_P03__?.list()?.entries||[]}catch(_e){}
for(const item of trusted){const wrap=document.createElement('article');wrap.className='bq-notice-item';const title=document.createElement('strong');title.textContent=item.title;const meta=document.createElement('small');meta.textContent='اختبار توقيع موثق — ليست قناة إنتاج'+(item.readAt?' · مقروء':' · جديد');const b=document.createElement('p');b.textContent=item.body;wrap.append(title,meta,b);list.append(wrap);}
 if(!inbox.length&&!trusted.length){const p=document.createElement('p');p.className='bq-muted';p.textContent='لا توجد إشعارات جديدة.';list.append(p);return;}
 for(const item of inbox.slice(0,30)){const wrap=document.createElement('article');wrap.className='bq-notice-item';
 const title=document.createElement('strong');title.textContent=item.title;
 const meta=document.createElement('small');meta.textContent=item.type+' · '+item.date+(item.read?' · مقروء':' · جديد');
 const body=document.createElement('p');body.textContent=item.body;wrap.append(title,meta,body);list.append(wrap);}}
function showNoticesPanel(fromHistory=false){if(!fromHistory)overlayPush('notices','inbox');noticePanel.hidden=false;morePanel.hidden=true;renderNotices();}
function saveFeedSettings(){return false;}
async function checkFeed(){const out=noticePanel.querySelector('.bq-feed-status');
 if(out)out.textContent='افتح «المزيد ← التحديثات الشاملة» لفحص تحديثات جميع الأقسام. تظهر التنبيهات عند اتصال التطبيق.';
 renderNotices();}
function showRealPlan(){const x=actualPlan(),result=planProgress(x),target=plan.querySelector('.bq-real-plan');
 const task=x&&x.scheduledTask,activity=x&&x.resumeActivity;
 const other=x&&Array.isArray(x.domains)?x.domains:[];
 let h='<p class="bq-section-text"><b>الحالة:</b> '+escapePlan(x?x.status:'محرك الخطط غير متاح')+'</p>';
 if(task)h+='<p class="bq-section-text"><b>مهمة مجدولة:</b> '+escapePlan(task.title)+' — '+escapePlan(result.label)+'</p>';
 else h+='<p class="bq-section-text">لم تُثبت أي مهمة بتاريخ محدد؛ لا توجد نسبة إنجاز يومية معتمدة.</p>';
 if(!activity&&!task)h+='<p class="bq-section-text">لا يوجد مقطع حفظ محفوظ. افتح قسم الحفظ لاختيار مقطع أو إعداد خطة، دون إنشاء إنجاز تلقائيًا.</p>';
 if(activity)h+='<p class="bq-section-text"><b>نشاط متاح للاستئناف:</b> '+escapePlan(activity.title)+'</p><p class="bq-section-text">'+escapePlan(activity.detail)+' — لا يُعد فتح الموضع إنجازًا.</p>';
 if(x&&x.storedPlan&&activity?.taskId!==x.storedPlan.taskId)h+='<p class="bq-section-text">مقطع آخر محفوظ للاستئناف: '+escapePlan(x.storedPlan.title)+'</p>';
 if(x&&x.derivedReview&&activity?.taskId!==x.derivedReview.taskId)h+='<p class="bq-section-text">مراجعة متاحة (غير مجدولة): '+escapePlan(x.derivedReview.title)+'</p>';
 for(const a of other)h+='<p class="bq-section-text"><b>'+escapePlan(({tilawa:'التلاوة',tafsir:'التفسير',library:'المكتبة'})[a.domain]||a.domain)+':</b> '+escapePlan(a.status)+'</p>';
 target.innerHTML=h;
 const follow=plan.querySelector('.bq-task-follow-real'),setup=plan.querySelector('.bq-plan-setup');
 follow.hidden=!(task||activity);follow.disabled=!(task||activity);follow.textContent=task?'متابعة المهمة المجدولة من محرك الحفظ':'فتح مقطع الحفظ المحفوظ';setup.hidden=!!(task||activity);plan.hidden=false;
}
// P13-E: one direct activity handoff, with no intermediate plan sheet.
// The Hifz adapter remains the owner of destination validation and evidence.
let followBusy=false,followRelease=0;
function markFollowBusy(value){
 followBusy=value;
 for(const b of [plan?.querySelector('.bq-task-follow-real'),root?.querySelector('.bq-task-action')]){
  if(!b)continue;b.disabled=value;b.setAttribute('aria-busy',String(value));
 }
}
async function followRealTask(){
 if(followBusy)return;
 const x=actualPlan(),t=x&&(x.scheduledTask||x.resumeActivity);
 if(!t){showRealPlan();announce('لا توجد مهمة مجدولة أو نشاط متاح للاستئناف');return;}
 markFollowBusy(true);clearTimeout(followRelease);
 // Do not display the plan dialog on the direct navigation path.
 const wasOpen=!plan.hidden;plan.hidden=true;
 let nav;
 try{nav=await planAPI()?.navigate(t);}catch(_){nav={ok:false,reason:'تعذر التحقق من انتقال الحفظ'};}
 if(nav&&nav.ok){
  try{planAPI()?.rememberSelection(t);}catch(_e){}
  // Gate repeated taps while an isolation reload may still be in progress.
  if(nav.pending){followRelease=setTimeout(()=>markFollowBusy(false),3500);return;}
  markFollowBusy(false);syncVisibility();return;
 }
 markFollowBusy(false);
 if(wasOpen)showRealPlan();
 announce(nav?.reason||'لم يتأكد ظهور الموضع الصحيح');
}

function refresh(){if(!root)return;
// Legacy local task/done are retained for reference only; never written or migrated.
root.dataset.template=state.layout;root.dataset.lights=state.light;root.dataset.motion=state.motion?'on':'off';
root.dataset.mode=document.body.classList.contains('dark')?'night':'day';
const real=actualPlan(),progress=planProgress(real),task=real&&real.task;
root.querySelector('.bq-daily-title strong').textContent=task?'مهمتي القرآنية اليوم':(real?.resumeActivity?'نشاط الحفظ المتاح':'خطتي القرآنية');
 root.querySelector('.bq-task-text').textContent=task?task.title:(real?.resumeActivity?'نشاط حفظ متاح للاستئناف؛ لا توجد مهمة يومية مجدولة':'لا توجد مهمة يومية مجدولة بتاريخ موثوق');
root.querySelector('.bq-task-state').textContent=progress.label;
root.querySelector('.bq-task-action').textContent=task?'متابعة المهمة ›':(real?.resumeActivity?'عرض نشاط الاستئناف ›':'عرض حالة الخطط ›');
root.querySelector('.bq-daily-progress i').style.width=progress.percent===null?'0%':progress.percent+'%';
root.querySelector('.bq-daily-progress').setAttribute('aria-label',progress.label);
root.querySelector('[data-bq="templates"]').setAttribute('title','القالب: '+names[state.layout]+' — لمسة للتبديل أو ضغط مطوّل للاختيار');
root.querySelector('[data-bq="lights"]').setAttribute('title','الأنوار: '+lightNames[state.light]+' — لمسة للتبديل أو ضغط مطوّل للاختيار');
const night=root.dataset.mode==='night';const modeButton=root.querySelector('[data-bq="theme"]');
if(modeButton){const icon=modeButton.querySelector('.bq-circle');if(icon)icon.innerHTML=lineIcon(night?'moon':'sun');
 const label=modeButton.querySelector('.bq-service-label');if(label)label.textContent=night?'الوضع الليلي':'الوضع النهاري';
 modeButton.setAttribute('aria-label',night?'الوضع الليلي — التبديل إلى النهاري':'الوضع النهاري — التبديل إلى الليلي');}
sheet.querySelectorAll('[data-bq-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bqLayout===state.layout)));
sheet.querySelectorAll('[data-bq-light]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bqLight===state.light)));applyFont();
}
/* V553: complete presentation isolation.
 * The existing #home subtree remains untouched. Only the original app's
 * navigation/reader data and handlers remain responsible for routing.
 * The independent portal scrolls its own document area and occludes all
 * previous homepage renderers. Thus no old root can appear while scrolling.
 */
function fitViewport(){
 if(!root||!portal)return;
 // Fit the available screen without hiding content under the fixed bottom dock.
 const h=window.visualViewport?window.visualViewport.height:window.innerHeight;
 root.dataset.fit=h<755?'compact':h<880?'cozy':'relaxed';
 // V556: use *remaining real space* to deepen and lower the four square cards.
 // Other templates keep their independent geometry; zoom/short screens remain scrollable.
 root.style.setProperty('--bq-square-card-extend','0px');
 root.style.setProperty('--bq-square-card-offset','0px');
 if(state.layout==='arcades-square' && !portal.hidden){
  const dock=document.querySelector('body > .bq-portal-dock');
  const cards=[...root.querySelectorAll('.bq-modules .bq-card')].filter(x=>getComputedStyle(x).display!=='none');
  if(dock&&cards.length===4){
   const bottom=Math.max(...cards.map(el=>el.getBoundingClientRect().bottom));
   const usable=Math.max(0,dock.getBoundingClientRect().top-bottom-12);
   const extra=Math.min(64,Math.floor(usable*.46));
   const offset=Math.min(16,Math.max(0,Math.floor(usable-2*extra-18)));
   root.style.setProperty('--bq-square-card-extend',extra+'px');
   root.style.setProperty('--bq-square-card-offset',offset+'px');
  }
 }
}
// V568: a pending reader-intent is a real navigation target, not a home view.
// Do not mount the independent home during the isolation reload. The protected
// reader owns the subsequent transition and only it may declare ready.
function hasPendingReaderIntent(){
 try{
  const raw=localStorage.getItem('basair:reader-isolation:493:intent');
  if(!raw)return false;
  const intent=JSON.parse(raw),age=Date.now()-Number(intent&&intent.created);
  return intent&&intent.version===493&&intent.target==='hifz'&&
   Number.isFinite(age)&&age>=0&&age<30000;
 }catch(_){return false}
}
function syncVisibility(){
 host=document.getElementById('home');
 if(!host||!root||!portal)return;
 const homeIsActive=host.classList.contains('active')&&!hasPendingReaderIntent();
 document.body.classList.toggle('bq-home-visible',homeIsActive);
 portal.hidden=!homeIsActive;
 portal.setAttribute('aria-hidden',String(!homeIsActive));
 if(!homeIsActive){sheet.hidden=true;plan.hidden=true;noticePanel.hidden=true;morePanel.hidden=true;overlayDepth=0;}else {if(!priorHomeVisible)refresh();fitViewport();}priorHomeVisible=homeIsActive;
}
function boot(){
 if(!build())return;
 // The portal is a body child, not inside #home; legacy innerHTML cannot remove it.
 let last=document.body.classList.contains('dark');
 if(state.nightOverride!==null&&!document.getElementById('theme'))document.body.classList.toggle('dark',state.nightOverride);
 refresh();syncVisibility();
 window.addEventListener('resize',fitViewport,{passive:true});if(window.visualViewport)window.visualViewport.addEventListener('resize',fitViewport,{passive:true});requestAnimationFrame(fitViewport);
 const modeObserver=new MutationObserver(()=>{
  const now=document.body.classList.contains('dark');
  if(last!==now){last=now;refresh();}
 });
 modeObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
 hostObserver=new MutationObserver(syncVisibility);
 hostObserver.observe(host,{attributes:true,attributeFilter:['class']});
 // Other screens change views by toggling classes, while dynamic home rebuilds
 // are handled by the unmodified original application.
 window.addEventListener('pageshow',syncVisibility);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncVisibility()});
 window.addEventListener('popstate',()=>requestAnimationFrame(syncVisibility));
}
let attempts=0;
function mountAfterOriginalHome(){
 if(root)return;
 if(!document.getElementById('home')){if(++attempts<120)setTimeout(mountAfterOriginalHome,50);return;}
 // Delay display takeover until the original navigation handles are installed.
 if(!document.getElementById('v110MainGrid') && attempts<120){
  attempts++;setTimeout(mountAfterOriginalHome,50);return;
 }
 boot();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountAfterOriginalHome,{once:true});
else mountAfterOriginalHome();
window.__BASAIR_HOME_CLEAN_V1__={status:()=>({layout:state.layout,light:state.light,night:document.body.classList.contains('dark'),cards:root?.querySelectorAll('.bq-card').length||0,taskDone:planProgress(actualPlan()).state==='completed'}),setTemplate:(value)=>{if(!layouts.includes(value))return false;state.layout=value;save();refresh();fitViewport();return true},setLights:(value)=>{if(!lights.includes(value))return false;state.light=value;save();refresh();return true},refresh,overlayState:()=>({visible:!!(morePanel&&!morePanel.hidden||noticePanel&&!noticePanel.hidden),depth:overlayDepth,closing:overlayClosing,pending:!!pendingExit}),overlayPopstate:(event)=>restoreOverlayHistory(event),overlayBack:()=>backOverlay(),
 // P12: these dialogs have no browser-history entries; native Back owns them
 // before delegating to the legacy reader. One press closes one dialog only.
 transientState:()=>({visible:!!(plan&&!plan.hidden||sheet&&!sheet.hidden),plan:!!(plan&&!plan.hidden),choices:!!(sheet&&!sheet.hidden)}),
 transientBack:()=>{if(plan&&!plan.hidden){plan.hidden=true;return true;}if(sheet&&!sheet.hidden){sheet.hidden=true;return true;}return false;}};
})();
