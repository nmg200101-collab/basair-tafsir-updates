/* P436 source-safe 10-source picker. Retain legacy native 9-source state,
 * use independent authenticated expanded reader without invoking legacy fallback.
 * Install before P434's window card capture. No data migration or shared nav changes. */
((w,d)=>{'use strict';if(w.__BASAIR_P436_SOURCE__)return;
const X='basair-expanded',B='basair',KEY='basair:tafsir:p436:source-v1',NAMES={basair:'بصائر القرآن المختصر','basair-expanded':'بصائر القرآن الموسّع',muyassar:'التفسير الميسر',saadi:'تفسير السعدي',ibn_kathir:'تفسير ابن كثير',baghawi:'تفسير البغوي',qurtubi:'تفسير القرطبي',jalalayn:'تفسير الجلالين',tahrir:'التحرير والتنوير',muharrar:'التفسير المحرر'},TABS={ayah:'تفسير الآيات',surah_intro:'مقدمة السورة',surah_thread:'خيط السورة'},E=id=>d.getElementById(id),idx=()=>E('tafsirIndex')?.classList.contains('active'),reader=()=>E('tafsirReader')?.classList.contains('active'),scope=()=>idx()||reader(),T=()=>w.__BASAIR_TAFSIR_STEP2__,C=()=>w.__BASAIR_TAFSIR_CORE__,Q=()=>w.LOCAL_QURAN||C()?.q||[],state=()=>T()?.state?.()||{s:1,a:1,type:B},known=t=>Object.hasOwn(NAMES,t)&&t!==X,valid=(s,a)=>Number.isInteger(s)&&s>=1&&s<=114&&Number.isInteger(a)&&a>=1&&a<=Number(Q()[s-1]?.count||0);
let saved={type:B,s:1,a:1,section:'ayah',revision:null,expanded:false};try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(q&&Object.hasOwn(NAMES,q.type))saved={...saved,...q}}catch(_){}
if(!Object.hasOwn(TABS,saved.section))saved.section='ayah';let selected=saved.type,expanded=false,token=0,queued=false,viewObs,bodyObs,prepared=false,position={s:Number(saved.s)||1,a:Number(saved.a)||1,section:saved.section,revision:saved.revision??null};
function save(){try{localStorage.setItem(KEY,JSON.stringify({type:selected,...position,expanded}))}catch(_){}}
function node(tag,id,txt){const n=d.createElement(tag);if(id)n.id=id;if(txt!==undefined)n.textContent=txt;return n}
function button(id,txt,fn){const b=node('button',id,txt);b.type='button';b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn()});return b}
function options(select){const wanted=Object.keys(NAMES);if(select.options.length!==wanted.length||wanted.some((k,i)=>select.options[i]?.value!==k)){select.replaceChildren(...wanted.map(k=>{const o=node('option',null,NAMES[k]);o.value=k;return o}))}select.value=Object.hasOwn(NAMES,selected)?selected:B}
function labelNative(select){const o=select?.querySelector('option[value="basair"]');if(o&&o.textContent!==NAMES.basair)o.textContent=NAMES.basair}
function current(){let q=state();const s=Number(q.s||q.surah),a=Number(q.a||q.ayah);return valid(s,a)?{s,a}:valid(position.s,position.a)?{s:position.s,a:position.a}:{s:1,a:1}}
function stopSpeech(){try{w.__BASAIR_TAFSIR_NATIQ_P132__?.stop?.('source-change',true);w.__BASAIR_P435_NARRATOR__?.stop?.()}catch(_){}}
function choose(type,from){
 if(!Object.hasOwn(NAMES,type))return false;
 if(type===X){
  if(reader()&&!expanded){const p=current();position={...position,...p};selected=X;save();return openExpanded(p.s,p.a,position.section)}
  selected=X;save();syncPickers();return true;
 }
 const at=expanded?{s:position.s,a:position.a}:current();
 selected=type;save();
 if(expanded||reader()){
   leaveExpanded();T()?.open?.(at.s,at.a,type);
 }else if(idx()){
   const native=E('bqTf117Type');if(native){native.value=type;native.dispatchEvent(new Event('change',{bubbles:true}))}
 }
 schedule();return true;
}
function selector(id,from){
 const x=node('select',id);x.setAttribute('aria-label','نوع التفسير');options(x);x.addEventListener('change',e=>{e.stopPropagation();choose(x.value,from)});return x;
}
function mountIndex(){
 const native=E('bqTf117Type'),card=native?.closest('.bq-tf117-type');if(!card)return;
 labelNative(native);card.setAttribute('data-p436-source-card','1');native.setAttribute('aria-hidden','true');native.tabIndex=-1;
 let x=E('p436IndexType');if(!x||x.parentElement!==card){x?.remove();x=selector('p436IndexType','index');card.append(x)}
 let visual=E('p436IndexVisual');if(!visual||visual.parentElement!==card){visual?.remove();E('p436IndexTypeLabel')?.remove();visual=node('span','p436IndexVisual');visual.setAttribute('aria-hidden','true');visual.append(node('span','p436IndexTypeCaption','نوع التفسير'),node('span','p436IndexTypeLabel'));card.append(visual)}
 // Native labels/mirrors remain mounted for their controllers, but must not
 // reserve any vertical layout. P175/P118 have higher-specificity legacy rules.
 for(const n of card.children){if(n!==x&&n!==visual&&n.style.getPropertyValue('display')!=='none')n.style.setProperty('display','none','important')}
 const mirror=E('p436IndexTypeLabel'),shown=(selected===B||selected===X)?NAMES[selected].replace('بصائر القرآن ','بصائر القرآن\n'):NAMES[selected];options(x);if(mirror.textContent!==shown)mirror.textContent=shown;
}
function mountReader(){
 const native=E('v194T2ReaderType');if(!native)return;labelNative(native);native.setAttribute('aria-hidden','true');native.tabIndex=-1;
 const host=native.closest('label')||native.parentElement;if(!host)return;host.setAttribute('data-p436-reader-source','1');
 let x=E('p436ReaderType');if(!x||x.parentElement!==host){x?.remove();x=selector('p436ReaderType','reader');host.append(x)}options(x);
 // Keep the existing concise three tabs and their genuine STEP104 routes.
 const tabs=E('basairTafsirPrimaryTabs');if(tabs){const type=known(state()?.type)?state().type:selected;tabs.setAttribute('data-p436-source',type);if(type!==B&&w.__BASAIR_TAFSIR_UI_REORG_V2__?.status?.().tab!=='tafsir')w.__BASAIR_TAFSIR_UI_REORG_V2__?.tab?.('tafsir',false);for(const [k,title] of [['tafsir',TABS.ayah],['intro',TABS.surah_intro],['thread',TABS.surah_thread]]){const b=tabs.querySelector('[data-basair-main-tab="'+k+'"]');if(b&&b.textContent.trim()!==title)b.textContent=title}}
}
function syncIdentity(){if(d.body?.dataset.p436Grammar==='1')return;const h=E('basairTafsirB231Identity'),b=h?.querySelector('b'),small=h?.querySelector('small');if(!h||!b)return;const name=scope()?NAMES[selected]||NAMES[B]:'تفسير بصائر القرآن';if(b.textContent!==name)b.textContent=name;h.setAttribute('aria-label',name);if(small){const sub=scope()&&expanded?'سورة '+(Q()[position.s-1]?.name||position.s):'بصائر القرآن';if(small.textContent!==sub)small.textContent=sub}}
function syncPickers(){
 if(!scope()||d.body?.dataset.p436Grammar==='1')return;
 // Known legacy state remains authoritative unless explicit expanded is active/selected.
 if(!expanded&&selected!==X){const t=state()?.type;if(known(t)&&t!==selected){selected=t;save()}}
 if(idx())mountIndex();if(reader()&&!expanded)mountReader();syncIdentity();
}
function scrollTop(){try{w.scrollTo(0,0);E('p436ExpandedReader')?.scrollTo(0,0)}catch(_){}}
function showNative(id){const c=C();if(typeof c?.show==='function'){c.setMode?.(id);c.show(id);return true}if(id==='tafsirIndex'&&typeof w.openTafsirIndex==='function'){w.openTafsirIndex();return true}return false}
function leaveExpanded(){expanded=false;token++;E('tafsirReader')?.removeAttribute('data-p436-expanded');E('p436ExpandedReader')?.remove();save()}
function back(){if(!expanded||!reader())return false;leaveExpanded();selected=X;save();const api=w.__BASAIR_TAFSIR_STEP104__;if(typeof api?.index==='function')api.index();else showNative('tafsirIndex');schedule();return true}
function openExpanded(s,a,section){
 s=Number(s);a=Number(a);if(!valid(s,a)||!w.__BASAIR_P435_EXPANDED__)return false;
 const same=position.s===s&&position.a===a;position={s,a,section:Object.hasOwn(TABS,section)?section:'ayah',revision:same?position.revision:null};selected=X;expanded=true;save();stopSpeech();
 const host=E('tafsirReader');if(!host)return false;host.setAttribute('data-p436-expanded','1');if(!reader()&&!showNative('tafsirReader')){leaveExpanded();return false}
 mountExpanded(host);renderExpanded();scrollTop();return true;
}
function mountExpanded(host){
 if(E('p436ExpandedReader'))return;
 const pane=node('section','p436ExpandedReader');pane.dir='rtl';pane.setAttribute('aria-label',NAMES[X]);
 const top=node('header','p436ExpandedHeader'),title=node('strong','p436ExpandedTitle',NAMES[X]);
 top.append(title,selector('p436ExpandedReaderType','expanded'));
 const chooseRow=node('div','p436ExpandedPosition'),surah=node('select','p436ExpandedSurah'),ayah=node('input','p436ExpandedAyah');
 surah.setAttribute('aria-label','السورة');for(let i=0;i<Q().length;i++){const o=node('option',null,Q()[i].name||String(i+1));o.value=String(i+1);surah.append(o)}
 ayah.type='number';ayah.min='1';ayah.inputMode='numeric';ayah.setAttribute('aria-label','الآية');
 surah.onchange=()=>{position.s=Number(surah.value);position.a=1;position.revision=null;save();renderExpanded()};ayah.onchange=()=>{let a=Math.max(1,Math.min(Number(Q()[position.s-1]?.count)||1,Number(ayah.value)||1));position.a=a;position.revision=null;save();renderExpanded()};
 const prev=button('p436ExpandedPrev','السابق',()=>step(-1)),next=button('p436ExpandedNext','التالي',()=>step(1));chooseRow.append(surah,ayah,prev,next);
 const tabs=node('div','p436ExpandedSections');tabs.setAttribute('role','tablist');for(const [k,label] of Object.entries(TABS)){const b=button('p436ExpandedSection-'+k,label,()=>{position.section=k;position.revision=null;save();renderExpanded()});b.setAttribute('role','tab');tabs.append(b)}
 const body=node('article','p436ExpandedContent');body.setAttribute('aria-live','polite');
 const version=node('select','p436ExpandedVersion');version.setAttribute('aria-label','إصدار المحتوى');version.onchange=()=>{position.revision=version.value?Number(version.value):null;save();renderExpanded()};
 const library=button('p436ExpandedLibrary','مكتبة الحزم والتحديثات',()=>w.__BASAIR_TAFSIR_STEP107__?.library?.());
 pane.append(top,chooseRow,tabs,version,body,library);host.append(pane);
}
function step(delta){let s=position.s,a=position.a+delta,n=Number(Q()[s-1]?.count)||1;if(a<1){if(s<=1)return;s--;a=Number(Q()[s-1]?.count)||1}else if(a>n){if(s>=114)return;s++;a=1}position={...position,s,a,revision:null};save();renderExpanded();scrollTop()}
function field(target,title,value){if(typeof value!=='string'||!value.trim())return;const section=node('section');section.append(node('h3',null,title),node('p',null,value));target.append(section)}
async function renderExpanded(){
 const pane=E('p436ExpandedReader'),content=E('p436ExpandedContent');if(!expanded||!pane||!content)return;
 const stamp=++token,{s,a,section,revision}=position,api=w.__BASAIR_P435_EXPANDED__,surah=Q()[s-1];E('p436ExpandedSurah').value=String(s);E('p436ExpandedAyah').value=String(a);E('p436ExpandedAyah').max=String(surah?.count||1);E('p436ExpandedAyah').disabled=section==='surah_intro';E('p436ExpandedPrev').disabled=s===1&&a===1;E('p436ExpandedNext').disabled=s===114&&a===Number(surah?.count||6);
 for(const k of Object.keys(TABS)){const b=E('p436ExpandedSection-'+k);b.setAttribute('aria-selected',String(k===section));b.classList.toggle('on',k===section)}
 E('p436ExpandedReaderType').value=X;E('p436ExpandedTitle').textContent='سورة '+(surah?.name||s);syncIdentity();content.replaceChildren(node('p',null,'جارٍ التحقق من المحتوى المعتمد…'));
 let record=null,st=null;try{st=await api.status();const rev=revision??undefined;record=section==='ayah'?await api.getAyah(s,a,rev):section==='surah_intro'?await api.getIntro(s,rev):await api.getThread(s,a,rev)}catch(_){}
 if(stamp!==token||!expanded||!content.isConnected)return;
 const versions=[...new Set((st?.packages||[]).filter(p=>p.state==='installed'&&p.section===section&&p.surah===s&&(section==='surah_intro'||p.from<=a&&p.to>=a)).map(p=>p.revision))].sort((x,y)=>y-x),v=E('p436ExpandedVersion');
 v.replaceChildren(...[null,...versions].map(n=>{const o=node('option',null,n===null?'أحدث إصدار مثبت':'مراجعة '+n);o.value=n??'';return o}));v.value=revision??'';v.hidden=!versions.length;
 content.replaceChildren();const h=node('h2',null,TABS[section]+' · سورة '+(surah?.name||s)+(section==='surah_intro'?'':' · الآية '+a));content.append(h);
 if(!record){content.append(node('p',null,'لا يوجد محتوى موسّع معتمد ومثبت لهذا الموضع بعد. سيظهر بعد وصول الحزمة الموثوقة، دون عرض المختصر بدلًا منه.'));return}
 content.append(node('small',null,NAMES[X]+' · '+record.version+' · مراجعة '+record.revision+' · '+record.key));
 if(section==='ayah'){
  field(content,'المعنى والتفسير',record.meaning);field(content,'اللمسات البيانية',record.bayan);
  const entries=(record.tadabbur||[]).filter(q=>typeof q.answer==='string'&&q.answer.trim());
  if(entries.length){const group=node('section');group.append(node('h3',null,'التدبر والمعرفة'));for(const q of entries){if(typeof q.question==='string'&&q.question.trim())group.append(node('h4',null,q.question));group.append(node('p',null,q.answer))}content.append(group)}
  field(content,'الفوائد والتطبيقات',record.benefits)
 }else field(content,TABS[section],record.body);
 const citations=(record.citations||[]).map(c=>c.title+' · '+c.edition+' · '+c.locator).join('\n');field(content,'المراجع والإصدار',citations+'\n'+record.editor+' · '+record.review+' · '+record.date);
}
function expandedClick(e){
 if(expanded&&reader()&&e.target?.closest?.('#basairTafsirB231Surahs')){e.preventDefault();e.stopImmediatePropagation();back();return}
 const nativeTab=e.target?.closest?.('#tafsirReader #basairTafsirPrimaryTabs [data-basair-main-tab]');if(reader()&&!expanded&&nativeTab&&selected===B){const tab=nativeTab.getAttribute('data-basair-main-tab');if(['tafsir','intro','thread'].includes(tab)&&typeof w.__BASAIR_TAFSIR_UI_REORG_V2__?.tab==='function'){e.preventDefault();e.stopImmediatePropagation();w.__BASAIR_TAFSIR_UI_REORG_V2__.tab(tab,true);return}}
 if(!idx()||selected!==X||expanded)return;
 const card=e.target?.closest?.('#tafsirIndex [data-t104-surah],#tafsirIndex [data-tafsir-surah]');
 const resume=e.target?.closest?.('#bqTf117Resume,#bqTf118Last');
 const search=e.target?.closest?.('#bqTf117GlobalSearch,#bqTf118SearchAction');if(search){e.preventDefault();e.stopImmediatePropagation();C()?.toast?.('البحث النصي في بصائر الموسّع غير متاح قبل وصول المحتوى المعتمد؛ اختر السورة أو الآية.');return}
 const bookmark=e.target?.closest?.('[data-tf117-mark]');
 const jump=e.target?.closest?.('#bqTf117Go');
 if(!card&&!resume&&!bookmark&&!jump)return;
 let s=position.s,a=position.a;
 if(card){s=Number(card.getAttribute('data-t104-surah')||card.getAttribute('data-tafsir-surah'));a=1}
 if(bookmark){[s,a]=bookmark.dataset.tf117Mark.split('|').map(Number)}
 if(jump){const mode=E('bqTf117JumpMode')?.value;if(mode==='page'){const page=Number(E('bqTf117Page')?.value);const hits=w.BASAIR_MUSHAF_HIT?.pages?.[String(page)];let min=null;for(const x of Array.isArray(hits)?hits:[]){if(!Array.isArray(x)||!valid(Number(x[0]),Number(x[1])))continue;const p={s:Number(x[0]),a:Number(x[1])};if(!min||p.s<min.s||p.s===min.s&&p.a<min.a)min=p}if(!min){e.preventDefault();e.stopImmediatePropagation();C()?.toast?.('خريطة آيات الصفحة غير متاحة؛ اختر السورة والآية');return}s=min.s;a=min.a}else{s=Number(E('bqTf117Surah')?.value);a=Number(E('bqTf117Ayah')?.value)}}
 if(!valid(s,a))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(jump)E('bqTf117Close')?.click();openExpanded(s,a,position.section);
}
function nativeChange(e){const id=e.target?.id;if(!scope()||expanded)return;if(id==='bqTf117Type'||id==='v194T2ReaderType'){const t=e.target.value;if(known(t)){selected=t;save();schedule()}}}
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;tick()})}
function tick(){
 if(expanded&&!reader()){leaveExpanded();selected=X;save()}
 if(!scope()){syncIdentity();return}
 // If an explicit legacy saved-item route opens a real reader, label its actual source.
 if(reader()&&!expanded&&selected===X){selected=known(state()?.type)?state().type:B;save()}
 syncPickers();
}
function bind(){
 if(prepared||!d.body)return;prepared=true;const views=['tafsirIndex','tafsirReader'].map(E).filter(Boolean);viewObs=new MutationObserver(schedule);for(const v of views)viewObs.observe(v,{attributes:true,attributeFilter:['class']});
 // Observe Tafsir-owned subtrees only when source card/native nav rebuilds.
 bodyObs=new MutationObserver(rs=>{if(!scope())return;if(rs.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#bqTf117Type,#v194T2ReaderType,#bqTf118Topbar,#basairTafsirPrimaryTabs,#p436IndexType,#p436ReaderType')||n.querySelector?.('#bqTf117Type,#v194T2ReaderType,#bqTf118Topbar,#basairTafsirPrimaryTabs')))))schedule()});
 for(const v of views)bodyObs.observe(v,{childList:true,subtree:true});schedule();
}
w.addEventListener('click',expandedClick,true);w.addEventListener('change',nativeChange,true);
w.__BASAIR_P436_SOURCE__=Object.freeze({back,isOpen:()=>expanded&&reader(),status:()=>({selected,expanded,position:{...position}}),openExpanded,refresh:schedule});
const style=node('style','p436SourceStyle');style.textContent=
'html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar [data-p436-source-card="1"]{position:relative!important;min-width:0!important;display:block!important;height:56px!important;min-height:56px!important;max-height:56px!important;padding:0!important;box-sizing:border-box!important;overflow:hidden!important}html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar [data-p436-source-card="1"]>*:not(#p436IndexType):not(#p436IndexVisual){display:none!important;visibility:hidden!important;pointer-events:none!important}html body #tafsirIndex #p435ExpandedPicker{display:none!important}html body #tafsirIndex #p436IndexType{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;padding:0!important;margin:0!important;opacity:0!important;z-index:8!important;pointer-events:auto!important}html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar #p436IndexVisual{position:absolute!important;inset:3px 2px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;overflow:visible!important;text-align:center!important;pointer-events:none!important;box-sizing:border-box!important}html body #tafsirIndex #p436IndexTypeCaption{display:block!important;flex:0 0 auto!important;max-width:100%!important;font:600 9px/1.15 Tahoma,Arial,sans-serif!important;white-space:nowrap!important;margin:0!important;padding:0!important;color:var(--muted,#5b7167)}html body #tafsirIndex #p436IndexTypeLabel{display:block!important;flex:0 0 auto!important;width:100%!important;max-width:100%!important;font:700 clamp(10px,2.8vw,12px)/1.15 Tahoma,Arial,sans-serif!important;white-space:pre-line!important;overflow-wrap:normal!important;text-align:center!important;margin:0!important;padding:0!important;color:var(--green,#145a43)}html body #tafsirReader #basairTafsirPrimaryTabs[data-p436-source]:not([data-p436-source="basair"]) [data-basair-main-tab="intro"],html body #tafsirReader #basairTafsirPrimaryTabs[data-p436-source]:not([data-p436-source="basair"]) [data-basair-main-tab="thread"]{display:none!important}html body #tafsirReader [data-p436-reader-source="1"] #v194T2ReaderType{display:none!important}html body #tafsirReader #p436ReaderType{display:block!important;min-width:0!important;width:100%!important;max-width:100%!important;font:700 12px/1.2 Tahoma,Arial,sans-serif!important;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:7px;padding:5px}html body #tafsirReader[data-p436-expanded="1"]>*:not(#p436ExpandedReader){display:none!important}html body #tafsirReader[data-p436-expanded="1"] #p436ExpandedReader{display:block!important;min-height:75vh;background:var(--paper);color:var(--ink);padding:9px 10px 24px;box-sizing:border-box;direction:rtl}#p436ExpandedHeader,#p436ExpandedPosition,#p436ExpandedSections{display:grid;gap:6px;align-items:center;margin-bottom:8px}#p436ExpandedHeader{grid-template-columns:1fr minmax(110px,1.5fr)}#p436ExpandedHeader strong{font-size:13px;line-height:1.4}#p436ExpandedPosition{grid-template-columns:minmax(100px,1.4fr) minmax(48px,.55fr) auto auto}#p436ExpandedSections{grid-template-columns:repeat(3,minmax(0,1fr))}#p436ExpandedReader button,#p436ExpandedReader select,#p436ExpandedReader input{min-width:0;min-height:34px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);font:700 12px/1.4 Tahoma,Arial,sans-serif;padding:5px;box-sizing:border-box}#p436ExpandedReader button.on{background:var(--soft);color:var(--green);border-color:var(--green)}#p436ExpandedContent{border:1px solid var(--line);border-radius:12px;padding:12px;line-height:1.8;margin:8px 0;white-space:normal}#p436ExpandedContent h2{font-size:16px}#p436ExpandedContent h3{font-size:14px;color:var(--green);margin:12px 0 4px}#p436ExpandedContent p{white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}#p436ExpandedReader [hidden]{display:none!important}';
(d.head||d.documentElement).append(style);if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',bind,{once:true});else bind();w.addEventListener('basair:p435-expanded-ready',schedule);
})(window,document);

