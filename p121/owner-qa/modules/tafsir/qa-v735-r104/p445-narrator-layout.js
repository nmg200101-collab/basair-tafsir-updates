/* BASAIR P144 — matched compact mic/note, framed status, contextual spoken-only Arabic diction.
 * Staged only; do not publish without signed manifest and device testing. NEVER uses synthetic voice for Quran recitation.
 * Voice recording requires a verified read-only selected-reciter/one-ayah bridge.
 * Does not modify Tilawa engine, P120/R114, Quran text, signing, or navigation.
 */
(function(w,d){
'use strict';
var VERSION='P498-ARABIC-VOICE-LOCAL-FIRST', KEY='basair:tafsir:natiq:p132:prefs';
var previousNarrator=w.__BASAIR_TAFSIR_NATIQ_P132__||null;
if(previousNarrator&&previousNarrator.version===VERSION)return;
var takeover=!!previousNarrator;
if(takeover&&typeof previousNarrator.stop==='function'){
 try{previousNarrator.stop('',true)}catch(_){}
}
var baseV695=w.__BASAIR_TAFSIR_NATIQ_V695__;
if(baseV695&&baseV695!==previousNarrator&&typeof baseV695.stop==='function'){
 try{baseV695.stop('',true)}catch(_){}
}
var opts={mode:'both',sections:'all',rate:0.9,autoNext:false,preferLocal:true,voiceURI:'',reciterId:'follow',religiousGuide:true,voiceSource:'auto',showShade:true,followSpeech:true};
var active=null,token=0,mountTimer=0,mountAll=false,mountRows=new Set(),observer=null,viewObserver=null,longTimer=0,longPressUntil=0,press=null;
var lastDrawnButton=null,lastLiveLabel=null,lastTappedButton=null,paintedAnchor=null,paintedRange=null,positionDock=null;
var nativeReq=0,nativePending=Object.create(null),lastWorkingVoiceURI='',beforeVoiceChoice='',statusTimer=0;
var stats={starts:0,stops:0,spokenChunks:0,skippedSymbols:0,sourceUnavailable:0,staleCancelled:0,errors:0,nativeStarts:0,nativeErrors:0,nativeNoStart:0,nativeRetries:0,browserFallbacks:0,nextTransitions:0,voiceReverted:0,legacyHidden:0};
function E(id){return d.getElementById(id)}
function tafsirOpen(){var x=E('tafsirReader');return !!(x&&x.classList.contains('active'))}
function q(s){return String(s==null?'':s)}
function setPriority(el,key,val){
 if(el&&el.style&&typeof el.style.setProperty==='function')
  el.style.setProperty(key,val,'important');
}
function showSpeechFrame(message,kind){
 if(!tafsirOpen()||!q(message))return;
 var card=E('p144SpeechFrame');
 if(!card&&d.body&&typeof d.body.appendChild==='function'){
  card=d.createElement('div');card.id='p144SpeechFrame';
  card.hidden=true;
  card.setAttribute('role','status');
  card.setAttribute('aria-live','polite');
  card.setAttribute('aria-atomic','true');
  card.setAttribute('data-basair-tafsir-status','1');
  d.body.appendChild(card);
 }
 if(!card)return;
 if(statusTimer)w.clearTimeout(statusTimer);
 card.textContent=q(message);card.hidden=false;
 card.setAttribute('data-tone',kind==='error'?'error':'normal');
 statusTimer=w.setTimeout(function(){
  card.hidden=true;card.textContent='';statusTimer=0;
 },kind==='error'?4600:2700);
}
function clamp(n,min,max,defaultValue){n=Number(n);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):defaultValue}
function toast(msg){
 showSpeechFrame(msg,/فشل|تعذر|خطأ|توقف محرك/.test(q(msg))?'error':'normal');
 var panelStatus=E('p144VoiceStatus');
 if(panelStatus)panelStatus.textContent=q(msg);
 // A single status card replaces duplicate host toasts.
}
function normalize(raw){
 var x=q(raw);
 x=x.replace(/\uFDFA/g,' صلى الله عليه وسلم ').replace(/\uFDFB/g,' جل جلاله ');
 x=x.replace(/\uFDFD/g,' بسم الله الرحمن الرحيم ').replace(/\uFDF2/g,' الله ');
 x=x.replace(/[\u06DD\u06DE\u06E9\u06E6\u06E7\u06E8\u06E5\u06E0\u06D6-\u06DC\uFDFE\uFD3E\uFD3F]/g,' ');
 x=x.replace(/[﴿﴾۞۩۝«»]/g,' ').replace(/\u0640/g,'');
 x=x.replace(/[\u200B-\u200F\uFEFF]/g,' ').replace(/[ \t]+/g,' ');
 x=x.replace(/\s*([،؛:،؟.!?])\s*/g,'$1 ');
 x=x.replace(/\?/g,'؟').replace(/!/g,'.').replace(/;/g,'؛').replace(/:/g,'،');
 x=x.replace(/[ \t]*\n[ \t]*/g,'\n').replace(/\n{3,}/g,'\n\n');
 return x.trim();
}
function ineligible(el){
 if(!el||el.nodeType!==1)return false;
 if(/^(SCRIPT|STYLE|NOSCRIPT|BUTTON|INPUT|SELECT|TEXTAREA|AUDIO|VIDEO|SVG|CANVAS|NAV|FOOTER)$/i.test(el.tagName||''))return true;
 var cls=String(el.className||'');
 if(/(^|\s)(v194T2Qrow|basairB231AyahActions|b118CarryArticle|p124ExportDialog|v695NatiqBar|v695NatiqLive|v695NatiqButton|p132NatiqBar|p132NatiqLive|p132NatiqButton|p142WaveButton|p142WaveLive|p144MicLive|p143MicButton|p143MicLive|p137NatiqButton|p137NatiqSettings|p137NatiqNext|p144VoicePanel|p144VoiceStatus|v194T5Sentinel)(\s|$)/.test(cls))return true;
 // Placeholder text is not exegesis; do not pretend it is a valid tafsir.
 if(/(^|\s)v194T2Field(\s|$)/.test(cls)&&/(^|\s)pending(\s|$)/.test(cls))return true;
 if(el.matches&&el.matches('details[data-r104-references]'))return !el.open;
 if(el.matches&&el.matches('.p434SourceUnavailable,.b258SourceLine,.v194T5Fallback,.bqIrrabShortcut,[data-p435-irab]'))return true;
 if(el.hasAttribute('hidden')||el.getAttribute('aria-hidden')==='true')return true;
 return false;
}
function heading(el){
 if(!el||el.nodeType!==1)return false;
 if(/^H[1-6]$/.test(el.tagName||''))return true;
 return el.matches&&el.matches('[data-tafsir-section-title],.v194T2SectionTitle,.v194T2Heading,.tafsirSectionTitle,.v194T2FieldTitle');
}
function headingText(node){
 if(node.matches&&node.matches('.v194T2FieldTitle')){
  // V690/P117 renders <b>section title</b><small>source metadata</small>;
  // speak the section heading, not its small attribution on every paragraph.
  var label=node.querySelector&&node.querySelector('b');
  if(label)return label.textContent||'';
 }
 return node.textContent||'';
}
function segments(row){
 if(!row||!row.querySelector)return [];
 // This is the actual rendered Tafsir body. NEVER fall back to entire verse
 // article: otherwise Quran text and toolbar labels would be spoken as Tafsir.
 var root=row.querySelector('.v194T2Body')||row.querySelector('[data-tafsir-content]');
 if(!root)return [];
 // P434 exact-source verification is required before any external Tafsir speech.
 var source=record(row).type;
 if(source!=='basair'&&row.getAttribute('data-p434-source-status')!=='verified-source')return [];
 // 'التفسير المحرر' is an external source card in the original renderer,
 // not the content of the tafsir. Never read that introduction as full tafsir.
 if(/(^|\s)v194T108Muharrar(\s|$)/.test(String(row.className||'')))return [];
 if(row.querySelector('.v194T108OfficialOpen'))return [];
 var out=[],parts=[],title='',titleNode=null;
 function flush(){
  var body=normalize(parts.join(''));parts=[];
  if(body||normalize(title))out.push({title:normalize(title),text:body,headingNode:titleNode,anchor:titleNode&&(titleNode.closest('.v194T2Field')||titleNode.parentElement)||root});
  title='';titleNode=null;
 }
 function walk(node){
  if(!node)return;
  if(node.nodeType===3){parts.push(node.nodeValue||'');return}
  if(node.nodeType!==1||ineligible(node))return;
  if(node.matches?.('details[data-r104-references]')){flush();if(node.open){var txt=Array.from(node.querySelectorAll('p')).map(p=>p.textContent.replace(/https?:\/\/[^\s)]+/g,'').trim()).filter(Boolean).join('\n');if(txt)out.push({title:'المصدر والمراجع',text:normalize(txt),headingNode:null,anchor:node})}return}
 
  if(heading(node)){
   flush();title=headingText(node);titleNode=node;return;
  }
  var tag=String(node.tagName||'').toUpperCase();
  if(tag==='BR'){parts.push('\n');return}
  var block=/^(P|DIV|SECTION|ARTICLE|LI|UL|OL|BLOCKQUOTE|DD|DT|TABLE|TR|TD)$/i.test(tag);
  if(block&&parts.length)parts.push('\n');
  for(var child=node.firstChild;child;child=child.nextSibling)walk(child);
  if(block)parts.push('\n');
 }
 walk(root);flush();
 return out;
}
function splitSpeech(text,max){
 // Short punctuation-aware prose clauses only; Quran stays recorded MP3.
 max=clamp(max,85,165,145);
 var val=normalize(text).replace(/\s*\n+\s*/g,'، ').replace(/\s+/g,' ').trim();
 if(!val)return [];
 var words=val.split(/\s+/),out=[],part='';
 for(var i=0;i<words.length;i++){
  var word=words[i];
  if(part&&part.length+1+word.length>max){out.push(part);part=''}
  part+=(part?' ':'')+word;
  if(part.length>=35&&/[.؟!؛]$/.test(word)){out.push(part);part=''}
  else if(part.length>=75&&/[،]$/.test(word)){out.push(part);part=''}
 }
 if(part)out.push(part);
 return out;
}
// P136 optional, narrowly scoped spoken-text substitutions. NEVER used for
// Quran recordings, displayed Tafsir, search text or author/editor content.
// Do not attach case endings: the grammatical reading depends on context.
var RELIGIOUS_READING={
 'الله':'اللَّه',
 'لله':'لِلَّهِ',
 'اللهم':'اللَّهُمَّ',
 'القرآن':'الْقُرْآن',
 'الرحمن':'الرَّحْمَٰن',
 'الرحيم':'الرَّحِيم',
 'الإيمان':'الْإِيمَان',
 'الصلاة':'الصَّلَاة',
 'الزكاة':'الزَّكَاة',
 'التقوى':'التَّقْوَى',
 'الآخرة':'الْآخِرَة',
 'العبادة':'الْعِبَادَة',
 'الملائكة':'الْمَلَائِكَة',
 'النبوة':'النُّبُوَّة',
 'محمد':'مُحَمَّد',
 'إبراهيم':'إِبْرَاهِيم',
 'موسى':'مُوسَى',
 'عيسى':'عِيسَى'
};
// Known fixed expressions for Tafsir prose TTS only, never Quran audio.
// No guessing of case endings in surrounding sentences.
var FIXED_PHRASES={
 'بسم الله':'بِسْمِ اللَّهِ',
 'الحمد لله':'الْحَمْدُ لِلَّهِ',
 'سبحان الله':'سُبْحَانَ اللَّهِ',
 'الله أكبر':'اللَّهُ أَكْبَرُ',
 'لا إله إلا الله':'لَا إِلَهَ إِلَّا اللَّهُ',
 'إن شاء الله':'إِنْ شَاءَ اللَّهُ',
 'ما شاء الله':'مَا شَاءَ اللَّهُ',
 'صلى الله عليه وسلم':'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ'
};
function guideFixedPhrases(raw){
 return q(raw).replace(/(^|[^\u0621-\u064A\u064B-\u065F\u0670\u0671-\u06D3])([وف]?)(بسم الله|الحمد لله|سبحان الله|الله أكبر|لا إله إلا الله|إن شاء الله|ما شاء الله|صلى الله عليه وسلم)(?=$|[^\u0621-\u064A\u064B-\u065F\u0670\u0671-\u06D3])/g,
 function(full,boundary,prefix,phrase){
  var p=prefix?({و:'وَ',ف:'فَ'}[prefix]||prefix):'';
  return boundary+p+FIXED_PHRASES[phrase];
 });
}
// ONLY these grammatically stable contexts are vocalized. Ambiguous single
// words such as خلق (خَلَقَ / خُلُق / خَلْق / خُلِقَ) are left unchanged.
// This transforms Tafsir speech input, never Quran audio, printed text or
// saved annotations.
var CONTEXT_PRONUNCIATIONS={
 'إن الله تعالى':'إِنَّ اللَّهَ تَعَالَى',
 'أن الله تعالى':'أَنَّ اللَّهَ تَعَالَى',
 'إن الله خلق':'إِنَّ اللَّهَ خَلَقَ',
 'لقد خلق الله':'لَقَدْ خَلَقَ اللَّهُ',
 'خلق الله السماوات':'خَلَقَ اللَّهُ السَّمَاوَاتِ',
 'خلق الله الإنسان':'خَلَقَ اللَّهُ الْإِنْسَانَ',
 'إن الله':'إِنَّ اللَّهَ',
 'أن الله':'أَنَّ اللَّهَ',
 'قال الله':'قَالَ اللَّهُ',
 'الله تعالى':'اللَّهُ تَعَالَى',
 'رسول الله':'رَسُول اللَّهِ',
 'عبد الله':'عَبْد اللَّهِ',
 'كتاب الله':'كِتَاب اللَّهِ',
 'كلام الله':'كَلَام اللَّهِ',
 'رحمة الله':'رَحْمَة اللَّهِ',
 'رضا الله':'رِضَا اللَّهِ',
 'ذكر الله':'ذِكْر اللَّهِ',
 'توحيد الله':'تَوْحِيد اللَّهِ',
 'حسن الخلق':'حُسْن الْخُلُق',
 'سوء الخلق':'سُوء الْخُلُق',
 'صاحب خلق حسن':'صَاحِب خُلُق حَسَن',
 'صاحب خلق كريم':'صَاحِب خُلُق كَرِيم',
 'مكارم الأخلاق':'مَكَارِم الْأَخْلَاق'
};
function guideContext(raw){
 var boundary='[^\\u0621-\\u064A\\u064B-\\u065F\\u0670\\u0671-\\u06D3]';
 var keys=Object.keys(CONTEXT_PRONUNCIATIONS).sort(function(a,b){return b.length-a.length});
 // All phrases are plain Arabic letters/spaces; no regex metacharacters.
 var re=new RegExp('(^|'+boundary+')([وف]?)('+keys.join('|')+')(?=$|'+boundary+')','g');
 return q(raw).replace(re,function(full,edge,prefix,key){
  return edge+(prefix?({و:'وَ',ف:'فَ'}[prefix]||prefix):'')+
   CONTEXT_PRONUNCIATIONS[key];
 });
}
function prepareSpeech(source,forceGuide){
 var raw=q(source);
 if(forceGuide===false||(forceGuide===undefined&&!opts.religiousGuide))return raw;
 // Whole, unvowelled words only. Avoid changing mixed/vowelled Arabic terms,
 // suffixes, place names and homographs for which fixed tashkeel is unsafe.
 return guideFixedPhrases(guideContext(raw)).replace(/(^|[^\u0621-\u064A\u064B-\u065F\u0670\u0671-\u06D3])([وفب]?)(الله|لله|اللهم|القرآن|الرحمن|الرحيم|الإيمان|الصلاة|الزكاة|التقوى|الآخرة|العبادة|الملائكة|النبوة|محمد|إبراهيم|موسى|عيسى)(?=$|[^\u0621-\u064A\u064B-\u065F\u0670\u0671-\u06D3])/g,
  function(full,boundary,prefix,term){
   var p=prefix?({و:'وَ',ف:'فَ',ب:'بِ'}[prefix]||prefix):'';
   return boundary+p+(RELIGIOUS_READING[term]||term);
  });
}
function sayHeading(title){
 title=normalize(title);if(!title)return '';
 if(/لمس[ةه]\s+بياني[ةه]|اللمس[ةه]\s+البياني[ةه]/.test(title))return 'والآن، اللمسة البيانية.';
 if(/تدب[رّ]|لطائف التدبر/.test(title))return 'ومن لطائف التدبر في الآية.';
 if(/فوائد|تطبيقات|العمل بالآية/.test(title))return 'ومن الفوائد العملية.';
 if(/الخلاص[ةه]|خلاصة المعنى/.test(title))return 'وخلاصة المعنى.';
 if(/^المعنى$|معنى الآية/.test(title))return 'نبدأ الآن ببيان معنى الآية.';
 if(/البيان|الشرح/.test(title))return 'ننتقل إلى البيان والشرح.';
 return title;
}
function getState(){try{var t=w.__BASAIR_TAFSIR_STEP2__;return t&&typeof t.state==='function'?t.state():null}catch(_){return null}}
function record(row){
 var st=getState()||{},bar=row&&row.querySelector&&row.querySelector('.basairB231AyahActions');
 var a=Number(row&&row.getAttribute('data-t2ayah')||row&&row.getAttribute('data-t5-a')||bar&&bar.getAttribute('data-a')||st.a);
 var s=Number(row&&row.getAttribute('data-t5-s')||bar&&bar.getAttribute('data-s')||st.s);
 var type=q(row&&row.getAttribute('data-t5-type')||bar&&bar.getAttribute('data-type')||st.type||'basair');
 return {s:s,a:a,type:type};
}
function valid(x){return !!(x&&Number.isInteger(x.s)&&x.s>=1&&x.s<=114&&Number.isInteger(x.a)&&x.a>=1&&x.a<=286&&x.type)}
function visibleRow(){
 var host=E('tafsirAyahs');if(!host)return null;
 var rows=host.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)');
 var line=Math.min((w.innerHeight||700)-100,Math.max(135,(w.innerHeight||700)*.52)),best=null,dist=Infinity;
 for(var i=0;i<rows.length;i++){
  var r=rows[i].getBoundingClientRect();if(r.height<=0)continue;
  var dd=r.top<=line&&r.bottom>=line?0:Math.min(Math.abs(r.top-line),Math.abs(r.bottom-line));
  if(dd<dist){best=rows[i];dist=dd}
 }
 return best;
}
function loadOpts(){
 try{var o=JSON.parse(w.localStorage.getItem(KEY)||'{}');
  if(['both','recitation','tafsir'].indexOf(o.mode)>=0)opts.mode=o.mode;
  if(['all','explanation','reflection','summary'].indexOf(o.sections)>=0)opts.sections=o.sections;
  if(o.rate!==undefined)opts.rate=clamp(o.rate,.7,1.3,.9);opts.autoNext=o.autoNext===true;opts.preferLocal=true;opts.showShade=o.showShade!==false;opts.followSpeech=o.followSpeech!==false;
  opts.reciterId=typeof o.reciterId==='string'&&/^(follow|[a-z][a-z0-9_-]{1,40})$/.test(o.reciterId)?o.reciterId:'follow';
  opts.religiousGuide=o.p140ReligiousGuide!==false;
   try{lastWorkingVoiceURI=q(w.localStorage.getItem(KEY+':verified-voice')||'').slice(0,160)}catch(_){lastWorkingVoiceURI=''}
  opts.voiceSource=o.voicePolicyV2===true&&o.voiceSource==='local'?'local':'auto';
  opts.voiceURI=typeof o.voiceURI==='string'?o.voiceURI.slice(0,160):'';
 }catch(_){}
}
function saveOpts(){try{w.localStorage.setItem(KEY,JSON.stringify(Object.assign({},opts,{p140ReligiousGuide:opts.religiousGuide,voicePolicyV2:true})))}catch(_){}}
function nativeBridge(){var b=w.BasairNativeArabicTts;return b&&typeof b.capabilities==='function'&&typeof b.speak==='function'?b:null}
function nativeStatus(){
 var n=nativeBridge();if(!n)return {ready:false,reason:'NATIVE_TTS_BRIDGE_NOT_INSTALLED',voices:[]};
 try{var v=JSON.parse(n.capabilities());return v&&v.ready===true?v:Object.assign({ready:false,voices:[]},v||{})}
 catch(_){return {ready:false,reason:'NATIVE_TTS_CAPABILITIES_ERROR',voices:[]}}
}
// Policy: local first, explicit local voice or actual male metadata; never infer gender from a name.
// The optional newer protocol is capability gated. V729's legacy bridge remains local only.
function v2(n){return n?.bridgeVersion===2}
function networkAllowed(n){return opts.voiceSource==='auto'&&v2(n)&&n.networkVoiceAvailable===true&&n.networkValidated===true&&n.networkProvider==='android-system-tts'&&w.navigator.onLine!==false}
function canInstall(n){return v2(n)&&n.canInstallVoiceData===true&&typeof nativeBridge()?.installVoiceData==='function'}
function canRefresh(n){return v2(n)&&n.canRefreshVoices===true&&typeof nativeBridge()?.refreshVoices==='function'}
function nativeVoice(v,n){
 var local=v.localService===true||(v2(n)&&v.local===true);
 var id=v2(n)?q(v.id||v.name):q(v.name),name=q(v.name||v.id),lang=q(v.lang||v.locale).replace(/_/g,'-');
 if(!id||!/^ar(?:-|$)/i.test(lang)||!local&&!(v2(n)&&v.local===false&&v.localService!==true&&networkAllowed(n)))return null;
 return {name,lang,localService:local,gender:v2(n)&&['male','female'].includes(v.gender)?v.gender:'unknown',voiceURI:'native:'+id,_basairNative:true,id,protocol:v2(n)?2:1};
}
function voices(n){
 n=n||nativeStatus();var list=[];
 if(n.ready&&Array.isArray(n.voices))list=n.voices.filter(Boolean).map(v=>nativeVoice(v,n)).filter(Boolean);
 var synth=w.speechSynthesis;
 if(synth&&typeof synth.getVoices==='function'){
  try{list=list.concat(synth.getVoices().filter(v=>/^ar(?:-|$)/i.test(v.lang||'')&&v.localService===true))}catch(_){}
 }
 return list;
}
function eligibleVoices(n){return voices(n)}
function preference(list){
 var wanted=opts.voiceURI;
 return list.find(v=>(v.voiceURI||v.name)===wanted)||list.find(v=>v.gender==='male')||list.find(v=>v.voiceURI===lastWorkingVoiceURI)||list[0]||null;
}
function voice(n){
 var list=eligibleVoices(n),local=list.filter(v=>v.localService===true);
 return preference(local.length?local:list);
}
function voiceStatus(){
 var n=nativeStatus(),list=eligibleVoices(n),v=voice(n),local=list.filter(x=>x.localService===true),network=list.filter(x=>x.localService!==true);
 return {available:!!v,localAvailable:!!local.length,networkAvailable:!!network.length,networkValidated:networkAllowed(n),offline:w.navigator.onLine===false,
  installAvailable:canInstall(n),refreshAvailable:canRefresh(n),packImportAvailable:false,
  selected:v?{id:v.voiceURI||v.name,name:v.name,lang:v.lang,local:v.localService===true,gender:v.gender||'unknown'}:null,
  reason:q(n.reason||''),policy:opts.voiceSource};
}
function installVoiceData(){
 var n=nativeStatus(),b=nativeBridge();if(!canInstall(n))return false;
 try{return b.installVoiceData()===true}catch(_){return false}
}
function refreshVoiceData(){
 var n=nativeStatus(),b=nativeBridge();if(canRefresh(n))try{b.refreshVoices()}catch(_){}
 return voiceStatus();
}
function localVoiceInfo(){
 var n=nativeStatus(),st=voiceStatus(),reason=st.reason;
 var setup='من إعدادات الهاتف افتح تحويل النص إلى كلام ← المحرك المفضل ← تثبيت بيانات الصوت ← العربية. ثم أعد الفحص. هذا الصوت يديره محرك الهاتف؛ لا توجد حزمة تطبيق معتمدة للاستيراد حاليًا.';
 if(st.available&&st.selected.local)return {available:true,description:'صوت عربي محلي متاح · '+st.selected.name+(st.selected.gender==='male'?' · ذكر (بيانات المحرك)':''),guide:'الأولوية للصوت المحلي. اختر الصوت المفضل أو اترك الاختيار تلقائيًا؛ تجربة الصوت تؤكد نجاح تشغيله. لا نستنتج جنس الصوت من اسمه.'};
 if(st.available)return {available:true,description:'الصوت العربي متاح عبر محرك الهاتف المتصل بالإنترنت · '+st.selected.name,guide:'لا يوجد صوت محلي متاح الآن. سيُستخدم اتصال محرك الهاتف الموثق حسب وضع تلقائي؛ نزّل صوتًا محليًا للاستخدام دون إنترنت.'};
 if(reason==='INITIALIZING')return {available:false,description:'جارٍ تهيئة محرك الصوت الأصلي؛ لم تُثبت جاهزيته بعد.',guide:'انتظر قليلًا ثم أعد فحص الحالة. '+setup};
 if(reason==='ANDROID_TTS_INIT_FAILED')return {available:false,description:'أخفق بدء محرك الصوت في الهاتف.',guide:setup};
 if(reason==='NATIVE_TTS_BRIDGE_NOT_INSTALLED')return {available:false,description:'جسر الصوت الأصلي غير متصل بهذه الجلسة.',guide:'أعد فتح التطبيق الأصلي، لا صفحة المتصفح. '+setup};
 return {available:false,description:st.offline?'لا يوجد صوت عربي محلي جاهز، والاتصال غير متاح.':'لا يوجد صوت عربي قابل للتشغيل وفق الإعداد الحالي.',guide:setup};
}
function syncVoiceHelp(p){
 var info=localVoiceInfo(),hint=p.querySelector('[data-p497-voice-help]'),install=p.querySelector('[data-p498-install-voice]');
 if(hint)hint.textContent=info.guide;
 if(install)install.hidden=!voiceStatus().installAvailable;
 return info;
}
function recordWorkingVoice(v){
 if(!v||!v._basairNative||!v.voiceURI||!v.localService)return;
 lastWorkingVoiceURI=v.voiceURI;
 try{w.localStorage.setItem(KEY+':verified-voice',lastWorkingVoiceURI)}catch(_){}
}
function alternateNativeVoice(current){
 var list=eligibleVoices().filter(v=>v._basairNative&&v.localService===current.localService&&v.voiceURI!==current.voiceURI);
 return preference(list)||current;
}
function revertUnusableVoice(failed){
 // Keep the user's explicit choice and report the failure, not a false install.
 stats.voiceReverted++;
 var p=E('p144VoicePanel');if(p&&!p.hidden){populateVoices(p);syncVoiceHelp(p)}
 toast('تعذر تشغيل الصوت المختار. أعد الفحص أو اختر صوتًا عربيًا آخر.');
}
function ttsReady(){var v=voice();return !!(v&&(v._basairNative?nativeStatus().ready:(w.speechSynthesis&&typeof w.SpeechSynthesisUtterance==='function')))}
function speakNative(n,id,text,rate,v){
 var caps=nativeStatus();
 if(v.protocol===2&&v2(caps)){
  if(!v.localService&&!networkAllowed(caps))return false;
  return n.speak(id,text,rate,v.name,{allowNetwork:!v.localService,voiceId:v.id});
 }
 return v.localService&&n.speak(id,text,rate,v.name);
}
function bridge(){
 // Only a dedicated, audited one-ayah adapter is acceptable. The ordinary
 // Tilawa audio element is page/surah audio, not a proven one-ayah track.
 var b=w.__BASAIR_TAFSIR_AYAH_RECITER_BRIDGE__;
 return b&&typeof b.selected==='function'&&typeof b.playOne==='function'?b:null;
}
// P445: use the actual utterance/recording start event, never a clock estimate.
// A CSS Custom Highlight marks the spoken *clause* where supported, otherwise
// the exact paragraph/section gets an outline. Quran recordings mark the ayah.
function clearPosition(){
 if(paintedAnchor){paintedAnchor.removeAttribute('data-p445-spoken');paintedAnchor=null}
 try{w.CSS?.highlights?.delete('p445-spoken-passage')}catch(_){}
 paintedRange=null;
}
function tokenList(root){
 var items=[],re=/[\u0621-\u065f\u0670-\u06ffA-Za-z0-9\u0660-\u0669]+/g;
 var walk=d.createTreeWalker(root,NodeFilter.SHOW_TEXT),n;
 while((n=walk.nextNode())){
  var parent=n.parentElement;if(!parent||parent.closest('.v194T2FieldTitle,.b258SourceLine,button,[hidden],[aria-hidden="true"]'))continue;
  re.lastIndex=0;var m;
  while((m=re.exec(n.nodeValue||''))){var key=wordKey(m[0]);if(key)items.push({key:key,node:n,from:m.index,to:m.index+m[0].length})}
 }
 return items;
}
function wordKey(s){return q(s).replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g,'').toLowerCase()}
function clauseWords(s){return (q(s).match(/[\u0621-\u065f\u0670-\u06ffA-Za-z0-9\u0660-\u0669]+/g)||[]).map(wordKey).filter(Boolean)}
function clauseLocation(item,chunk,isHeading,locationCursor){
 var section=item.anchor,range=null,anchor=section;
 if(isHeading&&item.headingNode)return {anchor:item.headingNode,range:null};
 if(section&&section.isConnected){
  var words=clauseWords(chunk),list=locationCursor.list||(locationCursor.list=tokenList(section));
  if(words.length)for(var i=locationCursor.index||0;i<=list.length-words.length;i++){
   if(!words.every(function(key,j){return list[i+j].key===key}))continue;
   var a=list[i],b=list[i+words.length-1];locationCursor.index=i+words.length;
   try{range=d.createRange();range.setStart(a.node,a.from);range.setEnd(b.node,b.to);
    anchor=a.node.parentElement?.closest('p,li,blockquote,.v194T2Field')||section;
    if(!anchor.contains(b.node))anchor=section;
   }catch(_){range=null;anchor=section}break;
  }
 }
 return {anchor:anchor,range:range};
}
function positionPanel(){
 if(positionDock&&positionDock.isConnected)return positionDock;
 positionDock=d.createElement('div');positionDock.id='p445SpeechDock';positionDock.hidden=true;
 positionDock.dir='rtl';positionDock.setAttribute('role','group');positionDock.setAttribute('aria-label','الناطق التفسيري الجاري');
 positionDock.innerHTML='<span class="p445SpeechLabels"><b data-p445-status role="status" aria-live="polite"></b><small data-p445-place></small></span><button type="button" data-p445-position title="العودة لموضع النطق" aria-label="العودة لموضع النطق">الموضع</button><button type="button" data-p445-pause aria-label="إيقاف مؤقت">Ⅱ</button><button type="button" data-p445-stop aria-label="إيقاف الناطق">■</button>';
 d.body.appendChild(positionDock);
 positionDock.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b||!active)return;
  if(b.hasAttribute('data-p445-stop'))stop('تم إيقاف الناطق');
  else if(b.hasAttribute('data-p445-pause'))active.paused?resume():pause();
  else if(b.hasAttribute('data-p445-position'))revealPosition(active,true);
 });
 return positionDock;
}
function renderPosition(s){
 if(!s||active!==s||!tafsirOpen()){if(positionDock)positionDock.hidden=true;return}
 var panel=positionPanel(),loc=s.location,phase=s.paused?'متوقف مؤقتًا':s.sounding?'يعمل الآن':'جارٍ التجهيز';
 var status=phase+' · الآية '+s.verse.a+' · سورة '+s.verse.s;
 var name=w.__BASAIR_TAFSIR_CORE__?.q?.[s.verse.s-1]?.name;if(name)status=phase+' · '+name+' : '+s.verse.a;
 var detail=loc?.label||s.stage||'';
 var st=panel.querySelector('[data-p445-status]');if(st.textContent!==status)st.textContent=status;
 var place=panel.querySelector('[data-p445-place]');if(place.textContent!==detail)place.textContent=detail;
 panel.dataset.phase=s.paused?'paused':s.sounding?'playing':'loading';
 panel.querySelector('[data-p445-position]').disabled=!loc?.anchor?.isConnected;
 var btn=panel.querySelector('[data-p445-pause]');btn.textContent=s.paused?'▶':'Ⅱ';btn.setAttribute('aria-label',s.paused?'استئناف النطق':'إيقاف مؤقت');
 panel.hidden=false;
}
function revealPosition(s,force){
 if(active!==s||s.paused&&!force||!tafsirOpen()||(!opts.followSpeech&&!force))return;
 var loc=s.location,target=loc?.anchor;if(!target?.isConnected)return;
 var rect=null;try{rect=loc.range?.getClientRects()?.[0]||target.getBoundingClientRect()}catch(_){rect=target.getBoundingClientRect()}
 var h=w.innerHeight||720,top=Math.min(h*.45,Math.max(64,E('tafsirReader')?.querySelector('.readerHead')?.getBoundingClientRect().bottom||0)),bottom=h-175;
 if(!force&&rect.top>=top+12&&rect.top<=bottom-35)return;
 var effective=rect.top-(top+20),port=target.parentElement;
 while(port&&port!==d.body&&port!==d.documentElement){
  if(/auto|scroll/.test(w.getComputedStyle(port).overflowY)&&port.scrollHeight>port.clientHeight+4)break;
  port=port.parentElement;
 }
 var smooth=force?'smooth':'auto';
 try{if(port&&port!==d.body&&port!==d.documentElement)port.scrollBy({top:effective,behavior:smooth});else w.scrollBy({top:effective,behavior:smooth})}catch(_){target.scrollIntoView({block:'nearest',behavior:smooth})}
}
function paintPosition(s,reveal){
 clearPosition();if(!s||active!==s)return;
 var loc=s.location;
 if(opts.showShade&&loc?.anchor?.isConnected){
  paintedAnchor=loc.anchor;paintedAnchor.setAttribute('data-p445-spoken',s.paused?'paused':s.sounding?'active':'waiting');
  try{if(s.sounding&&!s.paused&&loc.range&&w.CSS?.highlights&&typeof w.Highlight==='function'){w.CSS.highlights.set('p445-spoken-passage',new w.Highlight(loc.range));paintedRange=loc.range}}catch(_){}
 }
 renderPosition(s);if(reveal)revealPosition(s,false);
}
function speakingStart(s){
 if(token!==s.token||active!==s||s.paused)return;
 s.sounding=true;s.location=s.nextLocation||{anchor:s.row,label:'تلاوة الآية',range:null};
 paintPosition(s,true);
}
function speakingEnd(s){
 if(active!==s||token!==s.token)return;s.sounding=false;paintPosition(s,false);
}
function awaitResume(s){
 if(token!==s.token||active!==s)return Promise.resolve(false);
 if(!s.paused)return Promise.resolve(true);
 return new Promise(function(resolve){s.resumeWaiters.push(resolve)});
}
function pause(){
 var s=active;if(!s||s.paused)return false;
 s.paused=true;s.sounding=false;s.pauseEpoch++;
 if(s.audioSession?.pause)s.audioSession.pause();
 else if(s.cancelChunk){try{s.cancelChunk()}catch(_){}}
 paintPosition(s,false);return true;
}
function resume(){
 var s=active;if(!s||!s.paused)return false;
 s.paused=false;
 if(s.audioSession?.resume){try{s.audioSession.resume()}catch(_){}}
 s.resumeWaiters.splice(0).forEach(function(resolve){resolve(true)});
 paintPosition(s,false);return true;
}
function stage(label){if(!active)return;active.stage=label;drawStatus(label);renderPosition(active)}
function drawStatus(value){
 var el=E('p144VoiceStatus');if(el)el.textContent=value||'';
 if(value&&!active)showSpeechFrame(value,/فشل|تعذر|خطأ/.test(q(value))?'error':'normal');
 // P132.1 performance: touch only the active/previous button, not every
 // rendered verse on every TTS chunk.
 var current=active&&active.row&&active.row.querySelector('.p144MicButton');
 if(lastDrawnButton&&lastDrawnButton!==current){
  lastDrawnButton.classList.remove('p132-on');
  lastDrawnButton.setAttribute('aria-pressed','false');
  var oldText=lastDrawnButton.querySelector('b');if(oldText)oldText.textContent='الناطق';
 }
 if(lastLiveLabel&&(!active||lastLiveLabel!==active.row.querySelector('.p144MicLive'))){
  lastLiveLabel.textContent='';lastLiveLabel.hidden=true;lastLiveLabel=null;
 }
 lastDrawnButton=current||null;
 if(current){
  current.setAttribute('aria-pressed','true');current.classList.add('p132-on');
  var title=current.querySelector('b');if(title)title.textContent='إيقاف';
  var live=active.row.querySelector('.p144MicLive');
  if(live){live.hidden=true;live.textContent='';lastLiveLabel=live}
 }
}
function stop(reason,quiet){
 token++;
 var n=nativeBridge();if(n&&typeof n.stop==='function'){try{n.stop()}catch(_){}}
 Object.keys(nativePending).forEach(function(id){var finish=nativePending[id];delete nativePending[id];finish(false)});

 var old=active;active=null;
 if(old){old.resumeWaiters?.splice(0).forEach(function(resolve){resolve(false)});try{old.cancelChunk?.()}catch(_){}}
 clearPosition();if(positionDock)positionDock.hidden=true;
 if(old&&old.audioSession&&typeof old.audioSession.stop==='function'){
  try{old.audioSession.stop()}catch(_){}
 }
 if(w.speechSynthesis&&typeof w.speechSynthesis.cancel==='function'){
  try{w.speechSynthesis.cancel()}catch(_){}
 }
 if(old)stats.stops++;
 if(!quiet)drawStatus(reason||'تم إيقاف الناطق');
 else drawStatus('');
}
function filterSections(all){
 if(opts.sections==='all')return all;
 var re=opts.sections==='summary'?/خلاص[ةه]|ملخ[صّ]/
   :opts.sections==='reflection'?/تدبر|فوائد|تطبيقات|لطائف/
   :/الشرح|البيان|المعنى|تفسير/;
 return all.filter(function(x){return re.test(x.title||'')});
}
// Native JS transport acknowledges requests immediately, not audio playback.
// Android P133 emits start/end/error/cancel asynchronously. Enforce an explicit
// start acknowledgement and bounded end deadline; never wait 60s silently.
var lastNativeIssue='';
function readNativeChunk(s,content,isHeading,v,plain){
 return new Promise(function(resolve,reject){
  if(token!==s.token||!active){resolve(false);return}
  var n=nativeBridge(),id='p137_'+(++nativeReq);
  if(!n||!nativeStatus().ready){reject(new Error('محرك النطق المحلي غير جاهز'));return}
  var done=false,started=false,ackTimer=0,watchdog=0;
  function finish(ok,error){
   if(done)return;
   done=true;clearTimeout(ackTimer);clearTimeout(watchdog);
   delete nativePending[id];if(s.cancelChunk===cancel)s.cancelChunk=null;
   speakingEnd(s);
   if(error){lastNativeIssue=q(error.message);reject(error)}
   else{if(ok)recordWorkingVoice(v);resolve(ok)}
  }
  nativePending[id]=function(ok,error,event){
   if(done)return;
   if(event==='start'){
    started=true;clearTimeout(ackTimer);stats.nativeStarts++;speakingStart(s);return;
   }
   finish(ok,error);
  };
  function cancel(){finish(false);try{n.stop()}catch(_){}}
  s.cancelChunk=cancel;
  ackTimer=setTimeout(function(){
   if(!done&&!started){
    stats.nativeNoStart++;
    finish(false,new Error('لم يبدأ محرك Android نطق العبارة خلال المهلة؛ قد يكون الاتصال بالجسر الصوتي متوقفًا'));
   }
  },9500);
  watchdog=setTimeout(function(){
   if(!done)finish(false,new Error('تأخر محرك Android في إكمال العبارة الصوتية'));
  },Math.min(45000,Math.max(25000,content.length*250)));
  try{
   var text=plain?content:prepareSpeech(content);
   var accepted=speakNative(n,id,text,isHeading?Math.max(.7,opts.rate-.08):opts.rate,v);
   if(!accepted)finish(false,new Error('رفض الجسر الصوتي بدء العبارة'));
  }catch(e){finish(false,new Error('تعذر إرسال العبارة إلى محرك Android'))}
 });
}
w.__BASAIR_P133_NATIVE_TTS_EVENT__=function(id,event){
 var cb=nativePending[id];if(!cb)return;
 if(event==='start')cb(null,null,'start');
 else if(event==='end')cb(true);
 else if(event==='cancel')cb(false,new Error('أوقف Android العبارة الصوتية قبل اكتمالها'));
 else if(event==='error')cb(false,new Error('رفض محرك Android نطق العبارة الحالية'));
};
function readBrowserChunk(s,content,isHeading,v,plain){
 return new Promise(function(resolve,reject){
  if(token!==s.token||!active){resolve(false);return}
  var synth=w.speechSynthesis;
  if(!synth||typeof w.SpeechSynthesisUtterance!=='function'){
   reject(new Error('لا يوجد محرك Web Speech عربي بديل على الهاتف'));return;
  }
  var u=new w.SpeechSynthesisUtterance(plain?content:prepareSpeech(content));
  u.lang=v.lang||'ar-SA';u.voice=v;u.rate=isHeading?Math.max(.7,opts.rate-.08):opts.rate;
  u.pitch=1;u.volume=1;var done=false,watchdog=0;
  function finish(ok,error){
   if(done)return;done=true;clearTimeout(watchdog);
   u.onstart=null;u.onend=null;u.onerror=null;if(s.cancelChunk===cancel)s.cancelChunk=null;speakingEnd(s);if(error)reject(error);else resolve(ok);
  }
  function cancel(){finish(false);try{synth.cancel()}catch(_){}}
  s.cancelChunk=cancel;u.onstart=function(){speakingStart(s)};
  u.onend=function(){finish(true)};
  u.onerror=function(){
   if(token!==s.token){finish(false);return}
   finish(false,new Error('فشل محرك Web Speech في نطق العبارة'));
  };
  watchdog=setTimeout(function(){
   finish(false,new Error('لم يكتمل نطق Web Speech ضمن المهلة'));
  },45000);
  try{synth.speak(u)}catch(e){finish(false,new Error('تعذر بدء Web Speech'))}
 });
}
async function readChunk(s,content,isHeading){
 if(token!==s.token||!active)return false;
 var epoch=s.pauseEpoch,current=eligibleVoices().find(v=>s.voiceFallback&&(v.voiceURI||v.name)===s.voiceFallback)||voice();
 if(!current)throw new Error('لا يتوفر صوت عربي، افتح الإعدادات أو نزّل صوت الهاتف.');
 var run=(v,plain)=>v._basairNative?readNativeChunk(s,content,isHeading,v,plain):readBrowserChunk(s,content,isHeading,v,plain);
 var alive=()=>token===s.token&&active===s&&s.pauseEpoch===epoch;
 try{return await run(current,false)}catch(first){
  if(!alive())return false;
  stats.nativeErrors++;
  var n=nativeBridge();if(n&&typeof n.stop==='function')try{n.stop()}catch(_){}
  if(!await sectionPause(s,260)||!alive())return false;
  stats.nativeRetries++;
  var same=alternateNativeVoice(current);
  try{var ok=await run(same,true);if(ok&&same!==current)s.voiceFallback=same.voiceURI||same.name;return ok}
  catch(second){
   if(!alive())return false;stats.nativeErrors++;
   // Prefer any remaining locally available alternative; online engine fallback
   // may only be selected from the fresh native capability list.
   var options=eligibleVoices().filter(v=>(v.voiceURI||v.name)!==(current.voiceURI||current.name)&&(v.voiceURI||v.name)!==(same.voiceURI||same.name));
   var local=options.filter(v=>v.localService===true),network=options.filter(v=>v.localService!==true);
   var finalists=[preference(local),preference(network)].filter(Boolean);
   for(var candidate of finalists){
    try{var recovered=await run(candidate,true);if(recovered){s.voiceFallback=candidate.voiceURI||candidate.name;toast(candidate.localService?'تم استخدام صوت عربي محلي بديل.':'تم استخدام صوت محرك الهاتف المتصل بالإنترنت لعدم نجاح الصوت المحلي.')}return recovered}
    catch(error){if(!alive())return false;lastNativeIssue=q(error.message)}
   }
   if(!alive())return false;
   revertUnusableVoice(current.voiceURI);
   throw new Error('تعذر تشغيل الناطق بالصوت العربي المتاح. '+q(lastNativeIssue||second.message));
  }
 }
}
function sectionPause(s,ms){return new Promise(function(resolve){
  setTimeout(function(){resolve(token===s.token&&!!active)},ms);
 });
}
async function readTafsir(s){
 if(!ttsReady())throw new Error('WebView لا يوفر صوتًا عربيًا قابلًا للتشغيل؛ يحتاج التطبيق جسر Android TextToSpeech أصليًا');
 var ss=filterSections(segments(s.row));
 if(!ss.length)throw new Error('لم يُعثر على نص التفسير المعروض للقسم المحدد');
 for(var i=0;i<ss.length;i++){
  if(token!==s.token)return false;
  var item=ss[i],all=[],locationCursor={index:0,list:null};
  var h=sayHeading(item.title);
  if(h)all.push(h);
  all=all.concat(splitSpeech(item.text,96));
  for(var j=0;j<all.length;j++){
   if(token!==s.token)return false;
   stage('قراءة التفسير: '+(item.title||'المعنى')+' • '+(i+1)+'/'+ss.length);
   var isHeading=!!(h&&j===0),loc=clauseLocation(item,all[j],isHeading,locationCursor);
   s.nextLocation={anchor:loc.anchor||s.row.querySelector('.v194T2Body'),range:loc.range,label:(item.title||'المعنى')+' · '+(j+1)+'/'+all.length};
   var ok=false;
   do{
    if(!await awaitResume(s))return false;
    var epoch=s.pauseEpoch;
    ok=await readChunk(s,all[j],isHeading);
    if(!ok&&epoch===s.pauseEpoch)return false;
   }while(!ok);
   stats.spokenChunks++;
   if(j<all.length-1){
    var pause=isHeading?300:/[.؟!؛]$/.test(all[j])?240:90;
    if(!await sectionPause(s,pause))return false;
   }
  }
  if(i<ss.length-1&&!(await sectionPause(s,420)))return false;
 }
 return true;
}
async function readQuran(s){
 var b=bridge();
 if(!b){stats.sourceUnavailable++;throw new Error('لم يكتمل ربط تسجيل الآية بصوت القارئ المحدد؛ اختر وضع التفسير فقط')}
 var selected=s.reciter;
 if(!selected||!selected.id)throw new Error('لم يتم اختيار قارئ للآية في إعدادات الناطق');
 s.nextLocation={anchor:s.row.querySelector('.v194T2Qrow')||s.row,range:null,label:'تلاوة الآية · '+q(selected.name||'القارئ المختار')};
 stage('تلاوة الآية بصوت '+q(selected.name||'القارئ المختار'));
 if(!await awaitResume(s))return false;
 var handle=await b.playOne({surah:s.verse.s,ayah:s.verse.a,reciterId:selected.id});
 if(token!==s.token){if(handle&&handle.stop)handle.stop();return false}
 if(!handle||Number(handle.surah)!==s.verse.s||Number(handle.ayah)!==s.verse.a||
     q(handle.reciterId)!==q(selected.id)||handle.verified!==true||
     !handle.ended||typeof handle.ended.then!=='function'||typeof handle.stop!=='function'){
  if(handle&&typeof handle.stop==='function')handle.stop();
  throw new Error('مصدر التلاوة لم يؤكد مطابقة القارئ والآية');
 }
 s.audioSession=handle;
 if(s.paused&&handle.pause)handle.pause();
 var unsubscribe=typeof handle.subscribe==='function'?handle.subscribe(function(on){if(s.audioSession!==handle)return;if(on)speakingStart(s);else speakingEnd(s)}):null;
 if(!unsubscribe&&handle.started&&typeof handle.started.then==='function')handle.started.then(function(ok){if(ok&&s.audioSession===handle)speakingStart(s)},function(){});
 try{await handle.ended}finally{unsubscribe?.();s.audioSession=null;speakingEnd(s)}
 return token===s.token;
}
function nextVerse(v){
 var core=w.__BASAIR_TAFSIR_CORE__,quran=core&&core.q;
 if(!Array.isArray(quran)||!quran[v.s-1])return null;
 var cur=quran[v.s-1],count=Number(cur.count||cur.ayahs&&cur.ayahs.length);
 if(!Number.isInteger(count)||count<1)return null;
 if(v.a<count)return {s:v.s,a:v.a+1,type:v.type};
 if(v.s<quran.length)return {s:v.s+1,a:1,type:v.type};
 return null;
}
function readyNext(target,s){
 return new Promise(function(resolve,reject){
  var host=E('tafsirAyahs'),feed=w.__BASAIR_TAFSIR_P130__;
  if(!host){reject(new Error('انتقال الآية غير جاهز'));return}
  var finished=false,obs=null,limit=0,appended=false;
  function finish(row,error){if(finished)return;finished=true;if(obs)obs.disconnect();w.clearTimeout(limit);if(error)reject(error);else resolve(row)}
  function exact(){return Array.from(host.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)')).find(function(row){var p=record(row);return p.s===target.s&&p.a===target.a&&p.type===target.type})}
  function inspect(){
   if(token!==s.token||active!==s){finish(null,new Error('cancelled'));return}
   if(!tafsirOpen()||!s.row.isConnected){finish(null,new Error('تغير موضع التفسير'));return}
   var row=exact();
   if(row&&(s.mode==='recitation'||segments(row).length)){finish(row);return}
   if(!row&&!appended){appended=true;try{feed?.manualNext?.()}catch(_){}row=exact();if(row&&(s.mode==='recitation'||segments(row).length)){finish(row);return}}
  }
  if(w.MutationObserver){obs=new w.MutationObserver(inspect);obs.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['data-p434-source-status']})}
  limit=w.setTimeout(function(){finish(null,new Error('تعذر تجهيز الآية التالية في موضع التفسير الحالي؛ تحكم بالانتقال أو أعد التشغيل'))},8000);
  inspect();
 });
}
async function sequence(s){
 try{
  while(token===s.token){
   if(!tafsirOpen()||!s.row.isConnected)throw new Error('تم إغلاق التفسير أو تغيير الآية');
   if(s.mode==='both'||s.mode==='recitation'){
    try{
     var heard=await readQuran(s);if(!heard)return;
    }catch(ayahError){
     if(token!==s.token||!active)return;
     stats.sourceUnavailable++;
     // Never silently change the requested ayah-first mode.
     throw new Error('تعذر تشغيل تسجيل الآية بصوت القارئ المحدد. جرّب قارئًا آخر أو اختر التفسير فقط.');
    }
    if(s.mode==='both'&&!(await sectionPause(s,420)))return;
   }
   if(s.mode==='both'||s.mode==='tafsir'){
    var spoken=await readTafsir(s);if(!spoken)return;
   }
   if(!await awaitResume(s))return;
   if(!opts.autoNext){stop('اكتملت قراءة الآية');return}
   var next=nextVerse(s.verse);
   if(!next){stop('اكتملت القراءة حتى نهاية السورة أو المصحف');return}
   stage('الانتقال إلى الآية التالية');
   // Page replacement during automatic Next is expected, not a stale
   // manual navigation; do not let the Tafsir MutationObserver stop us.
   s.transitioning=true;
   try{
    var nextRow=await readyNext(next,s);
    if(token!==s.token)return;
    s.row=nextRow;s.verse=next;s.location=null;s.nextLocation=null;s.sounding=false;clearPosition();renderPosition(s);stats.nextTransitions++;
   }finally{s.transitioning=false}
  }
 }catch(e){
  if(token===s.token){stats.errors++;stop(q(e&&e.message||'تعذر تشغيل الناطق'));toast(q(e&&e.message||'تعذر تشغيل الناطق'))}
 }
}
function conflictingTilawaAudio(){
 var a=E('tilawaAudio');
 if(a&&!a.paused&&(a.currentSrc||a.src))return true;
 var r=w.__BASAIR_R109_SELECTED__,st=r&&r._test&&r._test.state||null;
 var other=st&&st.audio;
 return !!(other&&other!==a&&!other.paused&&(other.currentSrc||other.src));
}
function start(row){
 if(conflictingTilawaAudio()){
  toast('أوقف صوت التلاوة الجاري أولًا، ثم شغّل الناطق لمنع تداخل الصوتين');
  return false;
 }
 if(!tafsirOpen()){toast('افتح التفسير أولًا');return false}
 row=row||visibleRow();var v=record(row);
 if(!row||!valid(v)){toast('اختر آية صحيحة أولًا');return false}
 var follow=w.__BASAIR_TAFSIR_R114__;
 if(follow&&follow.status&&follow.status().running){
  var guard=w.__BASAIR_TAFSIR_P130__;
  if(!guard||typeof guard.stop!=='function'){toast('أوقف متابعة الآيات أولًا');return false}
  guard.stop();if(follow.status().running){toast('أوقف متابعة الآيات أولًا');return false}
 }
 var mode=opts.mode,selectedReciter=null;
 if(mode==='both'||mode==='recitation'){
  var reciter=bridge(),canRecite=false,reason='';
  selectedReciter=reciter&&typeof reciter.selected==='function'?reciter.selected(opts.reciterId):null;
  if(reciter&&selectedReciter&&typeof reciter.availability==='function'){
   var av;try{av=reciter.availability({surah:v.s,ayah:v.a,reciterId:selectedReciter.id})}catch(_){av=null}
   canRecite=!!(av&&av.available);reason=av&&av.reason||'';
  }else{reason='القارئ غير متاح في فهرس الآيات المنفردة'}
  if(!canRecite){
   stats.sourceUnavailable++;
   toast((reason||'لا يتوفر تسجيل مستقل لهذه الآية')+'؛ اختر قارئًا آخر أو وضع التفسير فقط');return false;
  }
 }
 if((mode==='both'||mode==='tafsir')&&!ttsReady()){
  toast(localVoiceInfo().description);settings();return false;
 }
 if((mode==='both'||mode==='tafsir')&&!filterSections(segments(row)).length){
  var external=/(^|\s)v194T108Muharrar(\s|$)/.test(String(row.className||''))||
    !!row.querySelector('.v194T108OfficialOpen');
  toast(external?'هذه الصفحة تحتوي رابطًا رسميًا فقط ولا تعرض نص التفسير للنطق':'لم يكتمل تحميل التفسير؛ اختر مصدرًا محمّلًا');return false;
 }
 stop('',true);
 var s={token:token,verse:v,row:row,audioSession:null,stage:'start',mode:mode,reciter:selectedReciter,transitioning:false,paused:false,pauseEpoch:0,resumeWaiters:[],location:null,nextLocation:null,sounding:false,cancelChunk:null};
 active=s;stats.starts++;if(E('p144SpeechFrame'))E('p144SpeechFrame').hidden=true;stage('جارٍ تجهيز الناطق');
 sequence(s);return true;
}
function syncNextButtons(){
 var host=E('tafsirAyahs');if(!host||!host.querySelectorAll)return;
 var buttons=host.querySelectorAll('.p137NatiqNext');
 for(var i=0;i<buttons.length;i++){
  var btn=buttons[i];btn.setAttribute('aria-pressed',opts.autoNext?'true':'false');
  btn.textContent=opts.autoNext?'التالي: مفعّل':'التالي: متوقف';
 }
}
function sizeChip(btn){
 if(!btn)return;
 // P436: redundant old note chip has its native R2 action in More.
 // Remove only its inline layout reserve in a unified row.
 if(btn.classList.contains('p144NoteChip')&&btn.closest('.v194T2Ayah[data-p436-strip="1"],#tafsirAyahs[data-p439-stable-reader="1"] .v194T2Ayah:not(.b118CarryArticle)')){[['display','none'],['height','0px'],['min-height','0px'],['max-height','0px'],['margin','0px'],['padding','0px']].forEach(function(pair){setPriority(btn,pair[0],pair[1])});return;}
 if(btn.classList.contains('p144MicButton')){
  // P436 only: native mic is one measured cell in the unified per-ayah strip.
  // Keep the same button/gesture/audio owner and active Stop state.
  if(btn.closest('.p177VoiceDock[data-p436-strip="1"]')){[['box-sizing','border-box'],['width','100%'],['min-width','0px'],['max-width','100%'],['height','40px'],['min-height','40px'],['max-height','40px'],['padding','2px'],['margin','0px'],['display','inline-flex'],['flex-direction','column'],['align-items','center'],['justify-content','center'],['gap','2px'],['overflow','hidden'],['border-radius','9px']].forEach(function(pair){setPriority(btn,pair[0],pair[1])});return;}
  // P177 moves this same owner into a horizontal voice dock: avoid the old
  // 62px fixed column that clipped its icon and running/stop label.
  [['box-sizing','border-box'],['width','auto'],['min-width','92px'],['max-width','100%'],['height','auto'],['min-height','40px'],['max-height','none'],['padding','7px 11px'],['margin','0px'],['display','inline-flex'],['flex-direction','row'],['align-items','center'],['justify-content','center'],['gap','7px'],['overflow','visible'],['border-radius','12px']].forEach(function(pair){setPriority(btn,pair[0],pair[1])});return;
 }
 [
  ['box-sizing','border-box'],['width','62px'],['min-width','62px'],['max-width','62px'],
  ['height','50px'],['min-height','50px'],['max-height','50px'],
  ['padding','4px 2px'],['margin','0 2px'],['display','inline-flex'],
  ['flex-direction','column'],['align-items','center'],['justify-content','center'],
  ['gap','2px'],['overflow','hidden'],['border-radius','13px']
 ].forEach(function(pair){setPriority(btn,pair[0],pair[1])});
}
function compactActions(row){
 if(!row||!row.querySelector)return;
 var bar=row.querySelector('.basairB231AyahActions');
 if(!bar)return;
 [
  ['box-sizing','border-box'],['display','grid'],
  ['grid-template-columns','repeat(4,minmax(0,1fr))'],['gap','3px'],
  ['padding','3px'],['height','auto'],['min-height','0px'],
  ['max-height','62px'],['margin','4px 0 5px'],['align-items','stretch']
 ].forEach(function(pair){setPriority(bar,pair[0],pair[1])});
 var children=bar.children||[];
 for(var i=0;i<children.length;i++){
  var b=children[i];if(b.tagName!=='BUTTON')continue;
  [
   ['box-sizing','border-box'],['width','100%'],['min-width','0px'],
   ['height','48px'],['min-height','44px'],['max-height','48px'],
   ['margin','0px'],['padding','2px'],['border-radius','9px'],
   ['display','flex'],['flex-direction','column'],['align-items','center'],
   ['justify-content','center'],['font-size','9.5px'],['line-height','1.1']
  ].forEach(function(pair){setPriority(b,pair[0],pair[1])});
 }
}
function decorateNote(row){
 if(!row||!row.querySelector)return;
 var n=row.querySelector('.b263r3NoteChip,[data-r3-note-pos]');
 if(!n||n.tagName!=='BUTTON'||n.closest&&n.closest('.basairB231AyahActions'))return;
 // Preserve original note click/long-press, even after old scripts redraw it.
 n.classList.add('p144NoteChip');sizeChip(n);
 if(n.querySelector&&n.querySelector('.p144NoteIcon')&&n.querySelector('.p144NoteLabel'))return;
 n.classList.add('p144NoteChip');
 n.setAttribute('aria-label','ملاحظة الآية');
 n.innerHTML='<svg class="p144NoteIcon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"></path><path d="m16 4 4 4M9 15l-1 3 3-1 9-9a2.1 2.1 0 0 0-3-3l-8 10Z"></path></svg><b class="p144NoteLabel">ملاحظة</b>';
}
function control(row){
 decorateNote(row);compactActions(row);
 // Keep old nodes in place so P132/P137 MutationObservers do not recreate
 // them. Make old controls inert and invisible instead of touching Tilawa.
 var prior=row.querySelectorAll('.v695NatiqButton,.v695NatiqLive,.p132NatiqButton,.p132NatiqLive,.p137NatiqButton,.p137NatiqSettings,.p137NatiqNext,.p137NatiqLive,.p138MicButton,.p138MicLive,.p139WaveButton,.p139WaveLive,.p140WaveButton,.p140WaveLive,.p141WaveButton,.p141WaveLive,.p142WaveButton,.p142WaveLive,.p143MicButton,.p143MicLive');
 for(var i=0;i<prior.length;i++){
  var old=prior[i];
  if(!old.hidden){old.hidden=true;stats.legacyHidden++}
  if(old.getAttribute('aria-hidden')!=='true')old.setAttribute('aria-hidden','true');
  if(old.tagName==='BUTTON'&&!old.disabled){old.disabled=true;old.tabIndex=-1}
 }
 if(row.querySelector('.p144MicButton')){sizeChip(row.querySelector('.p144MicButton'));return}
 var btn=d.createElement('button');btn.type='button';btn.className='p144MicButton';
 btn.setAttribute('aria-label','الناطق: ضغطة للتشغيل أو الإيقاف، وضغطة مطوّلة للإعدادات');
 btn.setAttribute('aria-haspopup','dialog');
 btn.setAttribute('title','الناطق: اضغط مطولًا للإعدادات');
 btn.innerHTML='<svg class="p144MicIcon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"></rect><path d="M5.5 10.5v1.5a6.5 6.5 0 0 0 13 0v-1.5M12 18.5V22M8 22h8"></path></svg><b class="p144MicLabel">الناطق</b>';
 sizeChip(btn);
 var live=d.createElement('small');live.className='p144MicLive';live.hidden=true;
 live.setAttribute('role','status');
 // Do not insert the new P142 control inside an old .v695NatiqBar:
 // native V695 bar must be hidden without hiding its P142 successor.
 var anchor=row.querySelector('.b263r3NoteChip,[data-r3-note-pos],.p124FollowAboveTools');
 if(anchor&&anchor.parentElement){
  anchor.insertAdjacentElement('afterend',btn);
  btn.insertAdjacentElement('afterend',live);
 }else{
  var head=row.querySelector('.v194T2Body');if(!head||!head.parentElement)return;
  var bar=d.createElement('span');bar.className='p144MicBar';
  bar.appendChild(btn);bar.appendChild(live);head.parentElement.insertBefore(bar,head);
 }
}
function hideAllOldNarrators(){
 // P141 fixes the dual-root layout: #tafsirAyahs can be a sibling of
 // #tafsirReader, so do NOT use reader || ayahs. Inspect BOTH roots.
 if(!tafsirOpen())return;
 var roots=[E('tafsirReader'),E('tafsirAyahs')],seen=[];
 var oldSelector='.v695NatiqButton,.v695NatiqLive,.v695NatiqBar,.p132NatiqButton,.p137NatiqButton,.p137NatiqSettings,.p137NatiqNext,.p138MicButton,.p139WaveButton,.p140WaveButton,.p141WaveButton,.p142WaveButton,.p143MicButton,.p132NatiqLive,.p137NatiqLive,.p138MicLive,.p139WaveLive,.p140WaveLive,.p141WaveLive,.p142WaveLive,.p143MicLive';
 for(var r=0;r<roots.length;r++){
  var root=roots[r];if(!root||typeof root.querySelectorAll!=='function')continue;
  var nodes=root.querySelectorAll(oldSelector);
  for(var i=0;i<nodes.length;i++){
   var el=nodes[i];if(seen.indexOf(el)!==-1)continue;seen.push(el);
   if(!el.hidden){el.hidden=true;stats.legacyHidden++}
   if(el.getAttribute&&el.setAttribute&&el.getAttribute('aria-hidden')!=='true')
    el.setAttribute('aria-hidden','true');
   if(el.tagName==='BUTTON'){
    if(!el.disabled)el.disabled=true;
    if(el.tabIndex!==-1)el.tabIndex=-1;
   }
  }
 }
}
// P439: assemble the original mic and its modern strip in one turn,
// before rendering; do not wait 95ms plus two animation frames per verse.
// A targeted mutation worklist avoids rescanning the entire growing feed.
function attach(rows){
 if(!tafsirOpen())return;
 var host=E('tafsirAyahs');if(!host)return;
 var all=rows==null, batch=all?Array.from(host.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)')):Array.from(rows).filter(function(row){return row?.isConnected&&host.contains(row)&&row.matches('.v194T2Ayah:not(.b118CarryArticle)')});
 for(var i=0;i<batch.length;i++)control(batch[i]);
 if(all)hideAllOldNarrators();
 // P177 moves the ORIGINAL button, then the P436 UI completes its toolstrip.
 w.__BASAIR_TAFSIR_P177_FINAL__?.refreshRowsNow?.(batch);
}
function queueMount(rows){
 if(rows==null)mountAll=true;else for(var row of rows)mountRows.add(row);
 if(mountTimer)return;mountTimer=1;
 Promise.resolve().then(function(){
  mountTimer=0;var batch=mountAll?null:Array.from(mountRows);mountRows.clear();mountAll=false;
  attach(batch)
 });
}
function mountSoon(){queueMount(null)}
function panel(){
 var box=E('p144VoicePanel');
 // P134 settings were already inserted in the DOM before the signed P135
 // module ran. Never reuse a panel missing the reciter selector.
 if(box&&!box.querySelector('[data-p132-option="reciterId"]')){
  if(box.parentNode&&typeof box.parentNode.removeChild==='function')box.parentNode.removeChild(box);
  else if(typeof box.remove==='function')box.remove();
  box=E('p144VoicePanel');
 }
 if(box&&box.getAttribute&&box.getAttribute('data-basair-natiq-revision')===VERSION)return box;
 if(box&&typeof box.remove==='function')box.remove();
 else if(box&&box.parentNode)box.parentNode.removeChild(box);
 box=d.createElement('div');box.id='p144VoicePanel';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('data-basair-natiq-revision',VERSION);
 box.setAttribute('aria-label','إعدادات الناطق');box.dir='rtl';
 box.innerHTML='<div class="p132Sheet"><header><strong>الناطق التفسيري</strong><button type="button" data-p132-close="1" aria-label="إغلاق">×</button></header>'+
 '<label>نمط التشغيل<select data-p132-option="mode"><option value="both">الآية ثم التفسير</option><option value="tafsir">التفسير فقط</option><option value="recitation">تلاوة الآية فقط</option></select></label>'+
 '<label>قارئ الآية<select data-p132-option="reciterId" aria-label="اختيار قارئ تلاوة الآية"></select></label>'+
 '<label>أقسام التفسير<select data-p132-option="sections"><option value="all">جميع أقسام التفسير</option><option value="explanation">البيان والشرح</option><option value="reflection">التدبر والفوائد</option><option value="summary">الخلاصة</option></select></label>'+
 '<label>سرعة النطق<select data-p132-option="rate"><option value="0.78">بطيء جدًا</option><option value="0.9">واضح وهادئ</option><option value="0.95">هادئ</option><option value="1">طبيعي</option><option value="1.15">أسرع</option></select></label>'+ 
 '<label>مصدر الصوت<select data-p132-option="voiceSource" aria-label="مصدر صوت التفسير"><option value="auto">تلقائي — المحلي أولًا</option><option value="local">محلي فقط دون إنترنت</option></select></label>'+
 '<label>الصوت العربي<select data-p132-option="voiceURI" aria-label="اختيار الصوت العربي"></select></label>'+ 
 '<button type="button" data-p132-preview="1" aria-label="تجربة صوت التفسير">▶ تجربة صوت التفسير</button>'+
 '<button type="button" data-p497-voice-check="1">إعادة فحص حالة الصوت</button><button type="button" data-p498-install-voice hidden>تنزيل بيانات الصوت من محرك الهاتف</button><small data-p497-voice-help role="status"></small>'+ 
 '<div class="p144NextRow"><span>متابعة الآية التالية تلقائيًا</span><button type="button" data-p144-next-switch role="switch" aria-checked="false"><span data-p144-next-state>متوقفة</span><span class="p144SwitchThumb" aria-hidden="true"></span></button></div>'+
 '<div class="p144NextRow"><span>تظليل موضع النطق</span><button type="button" data-p445-switch="showShade" role="switch" aria-label="تظليل موضع النطق (الآية أو الفقرة المقروءة)" aria-checked="true"><span data-p445-switch-state>مفعّلة</span><span class="p144SwitchThumb" aria-hidden="true"></span></button></div>'+
 '<div class="p144NextRow"><span>متابعة موضع النطق على الشاشة</span><button type="button" data-p445-switch="followSpeech" role="switch" aria-label="متابعة موضع النطق على الشاشة تلقائيًا" aria-checked="true"><span data-p445-switch-state>مفعّلة</span><span class="p144SwitchThumb" aria-hidden="true"></span></button></div>'+
 '<small class="p144CloudNote">الصوت المحلي لا يحتاج الإنترنت. الاتصال عند تعذر المحلي يعتمد على إمكانات محرك الهاتف الموثقة؛ لا نستخدم خادم بصائر أو حزم التلاوة للنطق.</small>'+
 '<label class="p132Check"><input type="checkbox" data-p132-option="religiousGuide">تحسين ألفاظ التفسير الدينية (تشكيل مخصص للنطق فقط)</label>'+
 '<button type="button" data-p136-preview-plain="1" aria-label="مقارنة النطق دون تحسين الألفاظ">▶ مقارنة الصوت الأصلي</button>'+
 '<small>التحسين المحلي يضبط عبارات دينية ثابتة ويُمكن إيقافه أو مقارنته بالصوت الأصلي، دون تغيير النص المعروض أو تسجيلات التلاوة. عند تعذر صوتك تُجرب البدائل الموثقة دون تغيير اختيارك المحفوظ. اضغط مطوّلًا على الميكروفون لفتح إعدادات الناطق.</small>'+
 '<p id="p144VoiceStatus" aria-live="polite"></p></div>';
 d.body.appendChild(box);
 box.addEventListener('click',function(e){
  if(e.target&&e.target.closest('[data-p132-close]')){box.hidden=true;return}
  var vSwitch=e.target?.closest?.('[data-p445-switch]');
  if(vSwitch){e.preventDefault();e.stopPropagation();var key=vSwitch.dataset.p445Switch;
   if(key==='showShade'||key==='followSpeech'){opts[key]=!opts[key];saveOpts();syncPositionSwitches(box);if(active)paintPosition(active,key==='followSpeech'&&opts.followSpeech)}return;
  }
  var next=e.target&&e.target.closest&&e.target.closest('[data-p144-next-switch]');
  if(next){
   e.preventDefault();e.stopPropagation();
   opts.autoNext=!opts.autoNext;
   saveOpts();syncNextSwitch(box);
   var s=box.querySelector('#p144VoiceStatus');
   if(s)s.textContent=opts.autoNext?
    'المتابعة مفعّلة: سينتقل الناطق إلى الآية التالية بعد انتهاء الحالية.':
    'المتابعة متوقفة: سينتهي الناطق بعد الآية الحالية.';
   return;
  }
  if(e.target&&e.target.closest('[data-p497-voice-check]')){refreshVoiceData();settings();return}
  if(e.target&&e.target.closest('[data-p498-install-voice]')){if(!installVoiceData())toast('لم يفتح محرك الهاتف تنزيل بيانات الصوت؛ راجع إعدادات الهاتف.');return}
  if(e.target&&e.target.closest('[data-p132-preview]'))previewVoice();
  if(e.target&&e.target.closest('[data-p136-preview-plain]'))previewVoice(false);
 });
 box.addEventListener('change',function(e){var target=e.target,key=target&&target.getAttribute('data-p132-option');
  if(!key)return;
  if(key==='voiceSource'){opts.voiceSource=target.value==='local'?'local':'auto';saveOpts();if(active)stop('تم تغيير مصدر الصوت');populateVoices(box);syncVoiceHelp(box);return}
  if(key==='voiceURI')beforeVoiceChoice=lastWorkingVoiceURI||opts.voiceURI;
  opts[key]=key==='autoNext'||key==='religiousGuide'||key==='showShade'||key==='followSpeech'?target.checked:key==='rate'?clamp(target.value,.7,1.3,.95):target.value;
  if(key==='preferLocal'){opts.voiceURI='';populateVoices(box)}
  if(key==='reciterId'){var b=bridge();if(opts.reciterId!=='follow'&&(!b||!b.selected(opts.reciterId)))opts.reciterId='follow'}
  if(key==='voiceURI'){
   beforeVoiceChoice=opts.voiceURI===target.value?lastWorkingVoiceURI:beforeVoiceChoice;
   saveOpts();
   // A rejected Android voice must revert immediately during preview,
   // not break the next Tafsir narration session.
   if(opts.voiceURI)previewVoice();else {populateVoices(box);syncVoiceHelp(box)}return;
  }
  saveOpts();if(key==='autoNext')syncNextButtons();if(active&&(key==='showShade'||key==='followSpeech'))paintPosition(active,key==='followSpeech'&&opts.followSpeech);
 });
 return box;
}
function populateReciters(panel){
 var select=panel&&panel.querySelector&&panel.querySelector('[data-p132-option="reciterId"]');
 if(!select)return;
 select.textContent='';
 var b=bridge(),current=b&&b.selected&&b.selected('follow'),list=b&&b.list&&b.list()||[];
 var fallback=d.createElement('option');fallback.value='follow';
 fallback.textContent='قارئ متابعة التلاوة'+(current?' — '+current.name:' (الحالي)');
 select.appendChild(fallback);
 list.forEach(function(reader){
  var option=d.createElement('option');option.value=reader.id;
  option.textContent=reader.name;select.appendChild(option);
 });
 select.value=opts.reciterId;
 if(select.value!==opts.reciterId)select.value='follow';
}
function populateVoices(p){
 var box=p&&p.querySelector&&p.querySelector('[data-p132-option="voiceURI"]');if(!box)return;
 box.textContent='';
 var list=eligibleVoices(),local=list.filter(v=>v.localService===true),chosen=voice();
 var auto=d.createElement('option');auto.value='';auto.textContent='تلقائي · '+(chosen?chosen.name:'لا يوجد صوت متاح');box.appendChild(auto);
 (local.length?local:list).forEach(function(v){
  var opt=d.createElement('option');opt.value=v.voiceURI||v.name||'';
  opt.textContent=(v.name||'صوت عربي')+' — '+(v.lang||'ar')+(v.localService?' · محلي':' · اتصال موثق')+(v.gender==='male'?' · ذكر':v.gender==='female'?' · أنثى':'');
  box.appendChild(opt)
 });
 if(opts.voiceURI&&![...box.options].some(x=>x.value===opts.voiceURI)){
  var saved=d.createElement('option');saved.value=opts.voiceURI;saved.textContent='الصوت المختار سابقًا · غير متاح الآن';saved.disabled=true;box.appendChild(saved);
 }
 box.value=opts.voiceURI||'';
}
function previewVoice(forceGuide){
 if(!ttsReady()){toast(localVoiceInfo().description);settings();return false}
 if(active)stop('توقف التشغيل لاختبار الصوت',true);
 var v=voice(),sample='إن الله تعالى رحيم. لقد خلق الله الإنسان. حسن الخلق من الإيمان. سبحان الله، والحمد لله.';
 sample=prepareSpeech(sample,forceGuide);
 if(v&&v._basairNative){
  var n=nativeBridge(),id='p140_preview_'+(++nativeReq);
  var previous=lastWorkingVoiceURI||beforeVoiceChoice,started=false,done=false;
  var ack=w.setTimeout(function(){if(!started&&!done)fail()},9000);
  function cleanup(){done=true;w.clearTimeout(ack);delete nativePending[id]}
  function fail(){
   if(done)return;cleanup();
   revertUnusableVoice(v.voiceURI);
  }
  nativePending[id]=function(ok,error,event){
   if(done)return;
   if(event==='start'){
    started=true;w.clearTimeout(ack);
    var p=E('p144VoiceStatus');if(p)p.textContent='بدأ الصوت المختار. اكتمل التحقق عند نهاية الجملة.';
    return;
   }
   if(error||ok===false){fail();return}
   if(ok){cleanup();recordWorkingVoice(v);beforeVoiceChoice=v.voiceURI;
    var p=E('p144VoiceStatus');if(p)p.textContent='أكد المحرك اكتمال عينة الصوت المختار.'}
  };
  try{if(!speakNative(n,id,sample,opts.rate,v)){fail();return false}return true}
  catch(_){fail();return false}
 }
 var u=new w.SpeechSynthesisUtterance(sample);
 u.lang=v.lang||'ar-SA';u.voice=v;u.rate=opts.rate;u.pitch=1;u.volume=1;
 u.onerror=function(){toast('فشل الصوت العربي المختار في المتصفح')};
 try{w.speechSynthesis.cancel();w.speechSynthesis.speak(u);return true}
 catch(_){toast('تعذر بدء تجربة الصوت');return false}
}
function syncNextSwitch(p){
 var button=p&&p.querySelector&&p.querySelector('[data-p144-next-switch]');
 if(!button)return;
 button.setAttribute('aria-checked',opts.autoNext?'true':'false');
 var label=button.querySelector('[data-p144-next-state]');
 if(label)label.textContent=opts.autoNext?'مفعّلة':'متوقفة';
}
function syncPositionSwitches(p){
 for(var key of ['showShade','followSpeech']){var button=p.querySelector('[data-p445-switch="'+key+'"]');if(button){button.setAttribute('aria-checked',opts[key]?'true':'false');button.querySelector('[data-p445-switch-state]').textContent=opts[key]?'مفعّلة':'متوقفة'}}
}
function settings(){
 var p=panel();populateVoices(p);populateReciters(p);syncNextSwitch(p);syncPositionSwitches(p);['mode','sections','rate','voiceSource','voiceURI','reciterId','religiousGuide','showShade','followSpeech'].forEach(function(key){
  var x=p.querySelector('[data-p132-option="'+key+'"]');if(!x)return;
  if(x.type==='checkbox')x.checked=!!opts[key];
  else if(key!=='voiceURI'||opts.voiceURI)x.value=q(opts[key]);
 });
 var status=p.querySelector('#p144VoiceStatus'),b=bridge(),sel=b&&typeof b.selected==='function'&&b.selected(opts.reciterId);
 var info=syncVoiceHelp(p);
 if(status)status.textContent=info.description
   +' • '+(sel?'القارئ المحدد: '+q(sel.name):'لم يتم العثور على قارئ محدد')
   +' • '+(b&&typeof b.diagnostics==='function'&&b.diagnostics().exactAyahCatalogAvailable?'تسجيلات الآيات: فهرس متاح':'تسجيلات الآيات: يلزم مصدر آيات منفردة');
 p.hidden=false;
}
function pointerDown(e){
 var b=e.target&&e.target.closest&&e.target.closest('.p144MicButton');
 if(!b||!tafsirOpen())return;
 press={btn:b,pid:e.pointerId,x:e.clientX,y:e.clientY};
 w.clearTimeout(longTimer);
 longTimer=w.setTimeout(function(){if(!press)return;press=null;longPressUntil=Date.now()+900;settings()},570);
}
function pointerEnd(e){
 if(!press)return;
 if(e.pointerId!==undefined&&press.pid!==undefined&&press.pid!==e.pointerId)return;
 press=null;w.clearTimeout(longTimer);
}
function onClick(e){
 var btn=e.target&&e.target.closest&&e.target.closest('.p144MicButton');
 if(!btn||!tafsirOpen())return;
 e.preventDefault();e.stopPropagation();
 if(Date.now()<longPressUntil)return;
 if(active){stop('تم إيقاف الناطق');return}
 lastTappedButton=btn;start(btn.closest('.v194T2Ayah'));
}
function natiqUiNode(node){
 var el=node&&node.nodeType===1?node:node&&node.parentElement;
 return !!(el&&el.closest&&el.closest('.v695NatiqBar,.v695NatiqButton,.v695NatiqLive,.p132NatiqBar,.p132NatiqButton,.p132NatiqLive,.p137NatiqButton,.p137NatiqSettings,.p137NatiqNext,.p142WaveButton,.p142WaveLive,.p143MicButton,.p143MicLive,.p143NoteChip,.p144MicButton,.p144MicLive,.p144MicBar,.p144NoteChip,#p144VoiceStatus,#p144SpeechFrame'));
}
function onTafsirChanged(mutations){
 if(!active)return;
 if(!tafsirOpen()){stop('خرجت من التفسير');return}
 if(active.transitioning)return
 if(!active.row.isConnected){stats.staleCancelled++;stop('تغيرت الآية؛ أعد تشغيل الناطق');return}
 var now=record(active.row);
 if(now.s!==active.verse.s||now.a!==active.verse.a||now.type!==active.verse.type){
  stats.staleCancelled++;stop('تغير التفسير؛ أعد تشغيل الناطق');return;
 }
 for(var i=0;i<mutations.length;i++){
  var m=mutations[i];
  if(m.type!=='childList'&&m.type!=='characterData')continue;
  var body=active.row.querySelector('.v194T2Body');
  if(body&&(m.target===body||body.contains(m.target))){
   if(natiqUiNode(m.target))continue;
   if(m.type==='childList'&&m.target===body){
    var changed=Array.prototype.slice.call(m.addedNodes).concat(Array.prototype.slice.call(m.removedNodes));
    if(changed.length&&changed.every(natiqUiNode))continue;
   }
   stats.staleCancelled++;stop('تحدث نص التفسير؛ أعد تشغيل الناطق');return;
  }
 }
}
function observe(){
 var host=E('tafsirAyahs');if(!host||!w.MutationObserver)return;
 observer=new w.MutationObserver(function(mutations){
  hideAllOldNarrators();
  onTafsirChanged(mutations);
  // Old verse-tool scripts can restore the pencil after P143 attached.
  // Reapply only if our SVG is gone, preventing mutation/repaint loops.
  var affected=new Set(),noteSelector='button.b263r3NoteChip,button[data-r3-note-pos]';
  function noteChanged(n){
   if(n&&!n.querySelector('.p144NoteIcon')){var r=n.closest('.v194T2Ayah:not(.b118CarryArticle)');if(r)affected.add(r)}
  }
  for(var m of mutations){
   var el=m.target?.nodeType===1?m.target:m.target?.parentElement;
   noteChanged(el?.closest?.(noteSelector));
   if(m.type!=='childList')continue;
   for(var n of m.addedNodes){
    if(n.nodeType!==1)continue;
    if(n.matches('.v194T2Ayah:not(.b118CarryArticle)'))affected.add(n);
    for(var row of n.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)'))affected.add(row);
    if(n.matches(noteSelector))noteChanged(n);
    for(var note of n.querySelectorAll(noteSelector))noteChanged(note);
   }
  }
  if(affected.size)queueMount(affected);
 });
 observer.observe(host,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['data-t5-type','data-type','data-t2ayah']});
}
function observeReaderExit(){
 var rdr=E('tafsirReader');
 if(!rdr||!w.MutationObserver)return;
 viewObserver=new w.MutationObserver(function(){
  if(active&&!tafsirOpen())stop('توقف الناطق بعد الخروج من التفسير');
  if(tafsirOpen()){hideAllOldNarrators();mountSoon()}
 });
 viewObserver.observe(rdr,{attributes:true,attributeFilter:['class','hidden','style']});
}
function init(){
 if(!E('tafsirReader'))return;
 loadOpts();
 ['v695NatiqPanel','p138NatiqPanel','p139VoicePanel','p140VoicePanel','p141VoicePanel','p142VoicePanel','p143VoicePanel','p132Panel'].forEach(function(id){var old=E(id);if(old){old.hidden=true;old.setAttribute('aria-hidden','true')}})
 attach();panel();observe();observeReaderExit();
 // An older narrator attached capture listeners to document and cannot remove
 // them. In a hot upgrade intercept ONLY narrator button events at window
 // capture (earlier in the path), preventing simultaneous old/new players.
 function narratorButton(e){return e.target&&e.target.closest&&e.target.closest('.p144MicButton')}
 function captureButton(e,fn){
  if(!narratorButton(e)||!tafsirOpen())return;
  if(e.stopImmediatePropagation)e.stopImmediatePropagation();
  else e.stopPropagation();
  fn(e);
 }
 var events=takeover?w:d;
 events.addEventListener('click',takeover?function(e){captureButton(e,onClick)}:onClick,true);
 events.addEventListener('pointerdown',takeover?function(e){captureButton(e,pointerDown)}:pointerDown,true);
 events.addEventListener('pointerup',takeover?function(e){captureButton(e,pointerEnd)}:pointerEnd,true);
 events.addEventListener('pointercancel',takeover?function(e){captureButton(e,pointerEnd)}:pointerEnd,true);
 events.addEventListener('pointermove',function(e){
  if(press&&(Math.abs(e.clientX-press.x)>12||Math.abs(e.clientY-press.y)>12))pointerEnd(e)
 },true);
 w.addEventListener('pagehide',function(){stop('تم إيقاف الصوت عند الخروج',true)});
  var synth=w.speechSynthesis;
  if(synth&&typeof synth.addEventListener==='function')synth.addEventListener('voiceschanged',function(){
   var p=E('p144VoicePanel');if(p&&!p.hidden){populateVoices(p);syncVoiceHelp(p)}
  });
 d.addEventListener('visibilitychange',function(){if(d.hidden&&active)stop('توقف الصوت عند إخفاء التطبيق');else if(!d.hidden){var p=E('p144VoicePanel');if(p&&!p.hidden)settings()}});
}
var API={version:VERSION,normalize:normalize,segments:segments,splitSpeech:splitSpeech,prepareSpeech:prepareSpeech,
 sayHeading:sayHeading,record:record,capabilities:function(){return {arabicTTS:ttsReady(),arabicVoices:voices().length,verifiedAyahAudioBridge:!!bridge()}},
 status:function(){return {running:!!active,paused:!!active?.paused,sounding:!!active?.sounding,location:active?.location?{surah:active.verse.s,ayah:active.verse.a,label:active.location.label,exactClause:!!paintedRange}:null,stage:active&&active.stage||'',options:Object.assign({},opts),stats:Object.assign({},stats)}},
 diagnostics:function(){
  var b=bridge();return {nativeTTS:nativeStatus(),arabicTTS:ttsReady(),localArabicVoices:voices().filter(function(x){return x.localService}).length,
   reciterSelected:!!(b&&b.selected&&b.selected(opts.reciterId)),reciterChoice:opts.reciterId,
   supportedReciters:b&&b.list?b.list().length:0,
   nextEnabled:opts.autoNext,visibleSettings:true,compactMic:true,singleMic:true,unifiedNote:true,compactActions:true,framedStatus:true,contextualArabic:true,dualRootCleanup:true,originalV695Cleanup:true,legacyCleanup:true,verifiedLocalVoice:!!lastWorkingVoiceURI,voiceSource:opts.voiceSource,serverAvailable:false,voicePolicy:voiceStatus(),
   lastNativeIssue:lastNativeIssue,
   narratorTakeover:takeover,religiousGuideEnabled:opts.religiousGuide,
   hasReciterSelector:!!(E('p144VoicePanel')&&E('p144VoicePanel').querySelector('[data-p132-option="reciterId"]')),
   exactAyahSource:!!(b&&b.diagnostics&&b.diagnostics().exactAyahCatalogAvailable),
   mounted:!!E('tafsirReader'),currentVersion:VERSION};
 },
 start:start,stop:stop,pause:pause,resume:resume,settings:settings,preview:previewVoice,refresh:mountSoon,refreshRowsNow:attach,voiceStatus,installVoiceData,refreshVoiceData};
w.__BASAIR_TAFSIR_NATIQ_P132__=API;
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window,document);

