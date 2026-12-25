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
  selected=X;save();syncPickers();prime(position.s,position.a);return true;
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
let primedIndex='';
function mountIndex(){
 if(selected===X&&primedIndex!==position.s+':'+position.a){primedIndex=position.s+':'+position.a;prime(position.s,position.a)}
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
 const tabs=E('basairTafsirPrimaryTabs');if(tabs){const type=expanded?X:known(state()?.type)?state().type:selected;tabs.setAttribute('data-p436-source',type);if(type!==B&&type!==X&&w.__BASAIR_TAFSIR_UI_REORG_V2__?.status?.().tab!=='tafsir')w.__BASAIR_TAFSIR_UI_REORG_V2__?.tab?.('tafsir',false);for(const [k,title] of [['tafsir',TABS.ayah],['intro',TABS.surah_intro],['thread',TABS.surah_thread]]){const b=tabs.querySelector('[data-basair-main-tab="'+k+'"]');if(b&&b.textContent.trim()!==title)b.textContent=title}}
}
function syncIdentity(){if(d.body?.dataset.p436Grammar==='1')return;const h=E('basairTafsirB231Identity'),b=h?.querySelector('b'),small=h?.querySelector('small');if(!h||!b)return;const name=scope()?NAMES[selected]||NAMES[B]:'تفسير بصائر القرآن';if(b.textContent!==name)b.textContent=name;h.setAttribute('aria-label',name);if(small){const sub=scope()&&expanded?'سورة '+(Q()[position.s-1]?.name||position.s):'بصائر القرآن';if(small.textContent!==sub)small.textContent=sub}}
function syncPickers(){
 if(!scope()||d.body?.dataset.p436Grammar==='1')return;
 // Known legacy state remains authoritative unless explicit expanded is active/selected.
 if(!expanded&&selected!==X){const t=state()?.type;if(known(t)&&t!==selected){selected=t;save()}}
 if(idx())mountIndex();if(reader())mountReader();syncIdentity();
}
function scrollTop(){try{w.scrollTo(0,0);E('p436ExpandedReader')?.scrollTo(0,0)}catch(_){}}
function showNative(id){const c=C();if(typeof c?.show==='function'){c.setMode?.(id);c.show(id);return true}if(id==='tafsirIndex'&&typeof w.openTafsirIndex==='function'){w.openTafsirIndex();return true}return false}
function leaveExpanded(){if(!expanded)return;expanded=false;token++;sectionRecord=null;restoreNativePosition();restoreCompare();w.__BASAIR_TAFSIR_UI_REORG_V2__?.tab?.('tafsir',false);const r=E('tafsirReader');r?.removeAttribute('data-p436-expanded');for(const id of ['p443ReaderSurah','p443ReaderAyah'])E(id)?.remove();if(r)r.dataset.basairMainTab='tafsir';const host=E('tafsirAyahs');if(host){host.style.removeProperty('display');host.replaceChildren()}save()}
function back(){if(!expanded||!reader())return false;leaveExpanded();selected=X;save();const api=w.__BASAIR_TAFSIR_STEP104__;if(typeof api?.index==='function')api.index();else showNative('tafsirIndex');schedule();return true}
const api=()=>w.__BASAIR_P435_EXPANDED__,feed=()=>w.__BASAIR_TAFSIR_P130__,XROWS=new WeakMap();
let originalState=null,originalOpen=null,patched=null,loaded=new Map(),sectionRecord=null,nativeSaved=null,compareSaved=null;
const NATIVE_KEY=KEY+':native-position';
function officialRecord(r,s,a,section='ayah'){return !!(r&&r.source===X&&r.section===section&&Number(r.surah)===s&&typeof r.sha256==='string'&&/^[0-9a-f]{64}$/.test(r.sha256)&&r.packageId&& (section==='ayah'?r.ayah===a&&r.key===s+':'+a:section==='surah_intro'||r.from<=a&&r.to>=a))}
function joined(r){return [['المعنى والتفسير',r.meaning],['اللمسات البيانية',r.bayan],['التدبر والمعرفة',(r.tadabbur||[]).map(x=>[x.question,x.answer].filter(Boolean).join('\n')).join('\n\n')],['الفوائد والتطبيقات',r.benefits],['مراجعة المصدر',r.review+' · '+r.version+' · '+r.revision],['المراجع',(r.citations||[]).map(c=>c.title+' · '+c.edition+' · '+c.locator).join('\n')]].filter(x=>x[1]?.trim()).map(x=>x.join('\n')).join('\n\n')}
const ayahKey=(s,a,revision)=>s+':'+a+':'+(revision??'latest');
function prime(s,a){
 s=Number(s);a=Number(a);if(!valid(s,a)||!api())return;
 void exactAyah(s,a,null);
}
function primeNeighbors(s,a){
 const n=Number(Q()[s-1]?.count)||1,ns=a<n?s:s+1,na=a<n?a+1:1;
 if(valid(ns,na))prime(ns,na);
 const ps=a>1?s:s-1,pa=a>1?a-1:Number(Q()[ps-1]?.count)||0;if(valid(ps,pa))prime(ps,pa)
}
function cachedAyah(s,a,revision){return loaded.get(ayahKey(s,a,revision))?.record||null}
function exactAyah(s,a,revision){
 const key=ayahKey(s,a,revision),old=loaded.get(key);if(old)return old.promise;const entry={promise:null,record:null};
 entry.promise=Promise.resolve(api()?.getAyah(s,a,revision??undefined)).then(r=>officialRecord(r,s,a)?r:null).catch(()=>null).then(r=>{entry.record=r;if(!r)w.setTimeout(()=>{if(loaded.get(key)===entry)loaded.delete(key)},4000);return r});
 loaded.set(key,entry);if(loaded.size>12)loaded.delete(loaded.keys().next().value);return entry.promise
}
function recordAsPack(s,a,r){const q=Q()[s-1],ayahs=new Array(Number(q?.count)||0).fill('');if(r)ayahs[a-1]=joined(r);return {record:{k:X+':'+s,type:X,s,source:NAMES[X],ayahs,sourceKey:X,sourceRevision:r?.revision||'',provider:X},cached:true,sourceLabel:NAMES[X]}}
function restoreNativePosition(){try{const q=JSON.parse(localStorage.getItem('v194TafsirLast')||'null');if(q?.type===X){const previous=nativeSaved||localStorage.getItem(NATIVE_KEY);if(previous)localStorage.setItem('v194TafsirLast',previous);else localStorage.removeItem('v194TafsirLast')}}catch(_){}}
function compareOptions(){const a=E('v194T5CmpA'),b=E('v194T5CmpB');if(!a||!b)return;
 if(!compareSaved)compareSaved=[a.value,b.value];for(const x of [a,b])if(!x.querySelector('option[value="'+X+'"]')){const o=node('option',null,NAMES[X]);o.value=X;x.append(o)}if(a.dataset.p443Compare!=='1'){a.dataset.p443Compare='1';a.value=X;b.value=B}
}
function restoreCompare(){const a=E('v194T5CmpA'),b=E('v194T5CmpB');if(a&&b&&compareSaved){a.value=compareSaved[0];b.value=compareSaved[1];delete a.dataset.p443Compare;for(const x of [a,b])x.querySelector('option[value="'+X+'"]')?.remove()}compareSaved=null}
function patchNative(){
 const t=T(),b=w.__BASAIR_TAFSIR_B258__;if(!t||!b||patched===t)return;
 patched=t;restoreNativePosition();originalState=t.state?.bind(t);originalOpen=t.open?.bind(t);
 t.state=function(){return expanded?{s:position.s,a:position.a,type:X}:originalState?.()||{s:1,a:1,type:B}};
 t.open=function(s,a,type){if(type===X)return openExpanded(s,a,'ayah');if(expanded){leaveExpanded();selected=known(type)?type:B;save()}return originalOpen?.apply(t,arguments)};
 // Keep the original source owners for every other book. Expanded pack access
 // supports the existing comparison/export APIs and NEVER substitutes concise.
 if(t.packs&&!Object.hasOwn(t.packs,X))Object.defineProperty(t.packs,X,{value:{name:NAMES[X],short:'بصائر الموسّع',source:NAMES[X]},enumerable:false,configurable:true});
 const get=t.getPack?.bind(t);if(get)t.getPack=async function(type,s,net){if(type!==X)return get.apply(t,arguments);s=Number(s);const a=position.s===s?position.a:1,r=await exactAyah(s,a,position.revision);return recordAsPack(s,a,r).record};
 const ensure=b.ensureAyah?.bind(b),meta=b.sourceMeta?.bind(b);if(ensure)b.ensureAyah=async function(type,s,a){if(type!==X)return ensure.apply(b,arguments);s=Number(s);a=Number(a);const r=await exactAyah(s,a,position.s===s&&position.a===a?position.revision:null);if(!r)throw Error('expanded-unavailable');return recordAsPack(s,a,r)};
 if(meta)b.sourceMeta=function(type){return type===X?{name:NAMES[X],short:'بصائر الموسّع',authority:'مشروع بصائر القرآن',trust:'project'}:meta(type)};
 const step104=w.__BASAIR_TAFSIR_STEP104__;if(step104){for(const [method,section] of [['introHtml','surah_intro'],['threadHtml','surah_thread']]){const old=step104[method]?.bind(step104);if(old)step104[method]=function(s){if(!expanded)return old.apply(step104,arguments);const panel=node('div');panel.className='v194T104Panel p443SectionBody';const where={s:position.s,a:position.a,section};if(sectionRecord&&officialRecord(sectionRecord,where.s,where.a,section))fields(sectionRecord,panel,where,position.revision);else panel.append(pending('جارٍ التحقق من محتوى بصائر الموسّع المثبت…'));return panel.outerHTML}}}

}
function primaryTabs(){
 const r=E('tafsirReader'),tabs=E('basairTafsirPrimaryTabs');if(!r||!tabs)return;
 const k=position.section==='ayah'?'tafsir':position.section==='surah_intro'?'intro':'thread';
 if(k!=='tafsir'||!['p128-follow','p129-manual'].includes(r.dataset.basairMainTab))r.dataset.basairMainTab=k;
 tabs.dataset.p436Source=X;
 for(const b of tabs.querySelectorAll('[data-basair-main-tab]')){const on=b.dataset.basairMainTab===k;b.classList.toggle('on',on);b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on))}
}
function syncPositionControls(){
 if(!expanded||!reader())return;mountReader();primaryTabs();
 for(const [part,id,val] of [['Surah','p443ReaderSurah',position.s],['Ayah','p443ReaderAyah',position.a]]){
  const native=E('v194T2Reader'+part);if(!native)continue;let x=E(id);
  if(!x||x.parentNode!==native.parentNode){x?.remove();x=native.cloneNode(false);x.id=id;x.removeAttribute('aria-hidden');x.removeAttribute('tabindex');native.after(x);x.addEventListener('change',e=>{e.stopPropagation();const s=Number(E('p443ReaderSurah')?.value)||position.s,a=part==='Surah'?1:Number(x.value)||position.a;openExpanded(s,a,position.section)})}
  const len=part==='Surah'?Q().length:Number(Q()[position.s-1]?.count)||1;
  if(x.options.length!==len||x.dataset.s!==String(position.s)&&part==='Ayah'){const fmt=new Intl.NumberFormat('ar'),labels=part==='Surah'?Q().map((q,i)=>[i+1,(i+1)+' · '+q.name]):Array.from({length:len},(_,i)=>[i+1,'الآية '+fmt.format(i+1)]);x.replaceChildren(...labels.map(([v,label])=>{const o=node('option',null,label);o.value=v;return o}));x.dataset.s=position.s}
  x.value=String(val);x.disabled=part==='Ayah'&&position.section==='surah_intro';
 }
 const t=E('tTitle'),m=E('tMeta');if(t)t.textContent=NAMES[X]+' · سورة '+Q()[position.s-1]?.name;if(m)m.textContent=Q()[position.s-1]?.count+' آية · الآية '+position.a;
 const pager=E('v194T4Pos');if(pager&&position.section!=='ayah')pager.textContent='سورة '+Q()[position.s-1]?.name;
 syncIdentity();compareOptions();
}
function field(title,kind,value){
 if(typeof value!=='string'||!value.trim())return null;const f=node('section');f.className='v194T2Field '+kind;const h=node('div');h.className='v194T2FieldTitle';h.append(node('b',null,title));f.append(h,node('p',null,value));return f
}
function pending(text){return field(NAMES[X],'pending',text)}
function provenance(r,where,revision){
 const info=node('details');info.className='b258SourceLine p443Provenance';const pilot=r.review.includes('نسخة تجريبية')&&r.review.includes('لم تعتمد');const label=node('summary',null,NAMES[X]+' · '+(pilot?'نسخة تجريبية غير معتمدة شرعيًا':r.review)+' · مراجعة '+r.revision);info.append(label);
 const inner=node('div');inner.append(node('p',null,'الإصدار '+r.version+' · '+r.editor+' · '+r.date),node('p',null,r.review));
 for(const c of r.citations||[])inner.append(node('p',null,c.title+' · '+c.edition+' · '+c.locator));
 info.append(inner);
 // Full review/source detail and revision selector only on intentional expansion.
 info.addEventListener('toggle',async()=>{if(!info.open||info.dataset.revisions)return;info.dataset.revisions='1';
  try{const st=await api().status();if(!info.isConnected)return;const revisions=[...new Set(st.packages.filter(p=>p.state==='installed'&&p.section===where.section&&p.surah===where.s&&(where.section==='surah_intro'||p.from<=where.a&&p.to>=where.a)).map(p=>p.revision))].sort((a,b)=>b-a);
   if(revisions.length<=1)return;const select=node('select');select.setAttribute('aria-label','مراجعة المحتوى');for(const rev of [null,...revisions]){const o=node('option',null,rev===null?'أحدث إصدار مثبت':'مراجعة '+rev);o.value=rev??'';select.append(o)}select.value=revision??'';select.onchange=()=>{position={...where,revision:select.value?Number(select.value):null};save();renderExpanded()};inner.append(select)
  }catch(_){}
 });return info
}
function fields(r,body,where,revision){
 if(where.section==='ayah'){
  for(const f of [field('المعنى والتفسير','meaning',r.meaning),field('اللمسات البيانية','bayan',r.bayan)])if(f)body.append(f);
  const entries=(r.tadabbur||[]).filter(q=>q.answer?.trim());if(entries.length){const f=field('التدبر والمعرفة','tadabbur',entries.map(q=>[q.question,q.answer].filter(Boolean).join('\n')).join('\n\n'));body.append(f)}
  const f=field('الفوائد والتطبيقات','summary',r.benefits);if(f)body.append(f);
 }else{const f=field(TABS[where.section],where.section==='surah_intro'?'meaning':'bayan',r.body);if(f)body.append(f)}
 body.append(provenance(r,where,revision));
}
function missing(body,where){body.replaceChildren(pending('لم تثبت مادة بصائر الموسّع لهذا الموضع بعد. لا يُعرض المختصر بدلًا منه.'));const b=button('', 'مكتبة الحزم والتحديثات',()=>api()?.open?.());b.className='btn p443Library';body.append(b)}
function renderRow(row,p,revision,request){
 const body=row.querySelector('.v194T2Body');if(!body)return;const seq=(XROWS.get(row)||0)+1;XROWS.set(row,seq);
 function paint(r){
  if(!expanded||!reader()||position.section!=='ayah'||!row.isConnected||XROWS.get(row)!==seq||row.dataset.t5Type!==X)return;
  const commit=()=>{body.replaceChildren();if(!officialRecord(r,p.s,p.a)){row.dataset.p434SourceStatus='unavailable';missing(body,{...p,section:'ayah'});return}
  fields(r,body,{s:p.s,a:p.a,section:'ayah'},revision);row.dataset.p434SourceStatus='verified-source';};
  if(typeof feed()?.preserveBeforeRow==='function')feed().preserveBeforeRow(row,commit);else commit();
  if(officialRecord(r,p.s,p.a)&&!row.hasAttribute('data-p445-prepended'))primeNeighbors(p.s,p.a);
 }
 // A prefetched, authenticated immutable verse is rendered in the same task
 // as its Quran card, so the reader cannot paint a transient loading/fallback.
 const cached=cachedAyah(p.s,p.a,revision);if(cached){paint(cached);return}
 row.dataset.p434SourceStatus='checking';const wait=pending('جارٍ التحقق من محتوى بصائر الموسّع المثبت…');wait.classList.add('v194T2Loading');body.replaceChildren(wait);
 Promise.resolve(request||exactAyah(p.s,p.a,revision)).then(paint,()=>paint(null))
}
function openExpanded(s,a,section){
 s=Number(s);a=Number(a);if(!valid(s,a)||!api())return false;
 const same=position.s===s&&position.a===a,previous=expanded;
 const f=w.__BASAIR_TAFSIR_R114__?.status?.(),oldS=position.s,oldA=position.a,n=Number(Q()[oldS-1]?.count)||1;
 const adjacent=oldA<n?s===oldS&&a===oldA+1:s===oldS+1&&a===1;
 const seam=!!(previous&&position.section==='ayah'&&section==='ayah'&&adjacent&&f?.running&&f?.seam&&E('tafsirAyahs')?.querySelector('.b118CarryArticle'));
 position={s,a,section:Object.hasOwn(TABS,section)?section:'ayah',revision:same?position.revision:null};selected=X;expanded=true;save();
 if(!previous){try{nativeSaved=localStorage.getItem('v194TafsirLast');if(nativeSaved&&JSON.parse(nativeSaved)?.type!==X)localStorage.setItem(NATIVE_KEY,nativeSaved)}catch(_){}stopSpeech();w.__BASAIR_TAFSIR_P130__?.stop?.()}
 patchNative();const r=E('tafsirReader'),host=E('tafsirAyahs');if(!r||!host){leaveExpanded();return false}
 r.dataset.p436Expanded='1';if(!seam)host.replaceChildren();if(!reader()&&!showNative('tafsirReader')){leaveExpanded();return false}
 try{C()?.setCurrent?.(s)}catch(_){};renderExpanded(seam);if(!seam)scrollTop();return true;
}
function renderExpanded(seam=false){
 if(!expanded||!reader())return;const host=E('tafsirAyahs'),r=E('tafsirReader');if(!host)return;const stamp=++token,{s,a,section,revision}=position;sectionRecord=null;
 const ui=w.__BASAIR_TAFSIR_UI_REORG_V2__;ui?.tab?.(section==='ayah'?'tafsir':section==='surah_intro'?'intro':'thread',false);syncPositionControls();if(!seam)host.replaceChildren();else{for(const n of [...host.children])if(!n.matches('.b118CarryArticle'))n.remove()}
 // Keep the existing reader shell, and ask its canonical manual-feed builder
 // to create the identical Qur'an row, word spans and per-ayah control anchor.
 if(section==='ayah'){
  const row=feed()?.buildArticle?.({s,a,type:X});if(!row)return;row.classList.remove('v194T5Generated');row.dataset.t2ayah=a;host.append(row);
  const sentinel=node('div','v194T5Sentinel');sentinel.className='v194T5Sentinel';host.append(sentinel);renderRow(row,{s,a,type:X},revision);feed()?.refreshSentinel?.();return
 }
 const panel=E('basairTafsirInlinePanel');if(!panel)return;
 Promise.resolve(section==='surah_intro'?api()?.getIntro(s,revision??undefined):api()?.getThread(s,a,revision??undefined)).then(x=>{
  if(stamp!==token||!expanded||!panel.isConnected)return;sectionRecord=officialRecord(x,s,a,section)?x:null;panel.replaceChildren();const body=node('div');body.className='v194T104Panel p443SectionBody';panel.append(body);if(!sectionRecord)return missing(body,{s,a,section});fields(sectionRecord,body,{s,a,section},revision)
 }).catch(()=>{if(stamp===token&&panel.isConnected)missing(panel,{s,a,section})});

}
function step(delta){let s=position.s,a=position.a+delta,n=Number(Q()[s-1]?.count)||1;if(position.section==='surah_intro'){s+=delta;a=1}else if(a<1){if(s<=1)return;s--;a=Number(Q()[s-1]?.count)||1}else if(a>n){if(s>=114)return;s++;a=1}if(valid(s,a))openExpanded(s,a,position.section)}
function expandedClick(e){
 if(expanded&&reader()&&e.target?.closest?.('#basairTafsirB231Surahs')){e.preventDefault();e.stopImmediatePropagation();back();return}
 if(expanded&&reader()){
  const tab=e.target?.closest?.('#basairTafsirPrimaryTabs [data-basair-main-tab]'),pager=e.target?.closest?.('#v194T4Prev,#v194T4Next');
  if(tab){const k={tafsir:'ayah',intro:'surah_intro',thread:'surah_thread'}[tab.dataset.basairMainTab];if(k){e.preventDefault();e.stopImmediatePropagation();w.__BASAIR_TAFSIR_P130__?.stop?.();position={...position,section:k,revision:null};save();renderExpanded();return}}
  if(pager){e.preventDefault();e.stopImmediatePropagation();step(pager.id==='v194T4Next'?1:-1);return}
 }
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
 syncPickers();if(expanded)syncPositionControls();
}
function bind(){
 patchNative();if(prepared||!d.body)return;prepared=true;const views=['tafsirIndex','tafsirReader'].map(E).filter(Boolean);viewObs=new MutationObserver(schedule);for(const v of views)viewObs.observe(v,{attributes:true,attributeFilter:['class']});
 // Observe Tafsir-owned subtrees only when source card/native nav rebuilds.
 bodyObs=new MutationObserver(rs=>{if(!scope())return;if(rs.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#bqTf117Type,#v194T2ReaderType,#bqTf118Topbar,#basairTafsirPrimaryTabs,#p436IndexType,#p436ReaderType')||n.querySelector?.('#bqTf117Type,#v194T2ReaderType,#bqTf118Topbar,#basairTafsirPrimaryTabs')))))schedule()});
 for(const v of views)bodyObs.observe(v,{childList:true,subtree:true});schedule();
}
w.addEventListener('pointerdown',e=>{if(!idx()||selected!==X)return;const c=e.target?.closest?.('#tafsirIndex [data-t104-surah],#tafsirIndex [data-tafsir-surah]');if(c)prime(Number(c.getAttribute('data-t104-surah')||c.getAttribute('data-tafsir-surah')),1);else if(e.target?.closest?.('#bqTf117Resume,#bqTf118Last'))prime(position.s,position.a)},true);
w.addEventListener('click',expandedClick,true);w.addEventListener('change',nativeChange,true);
w.__BASAIR_P436_SOURCE__=Object.freeze({back,isOpen:()=>expanded&&reader(),status:()=>({selected,expanded,position:{...position}}),openExpanded,refresh:schedule,exactAyah,renderRow,visible:(p)=>{if(expanded&&position.section==='ayah'&&p?.type===X&&valid(p.s,p.a)&&(p.s!==position.s||p.a!==position.a)){position={...position,s:p.s,a:p.a,revision:null};save();syncPositionControls()}}});
const style=node('style','p436SourceStyle');style.textContent=
'html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar [data-p436-source-card="1"]{position:relative!important;min-width:0!important;display:block!important;height:56px!important;min-height:56px!important;max-height:56px!important;padding:0!important;box-sizing:border-box!important;overflow:hidden!important}html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar [data-p436-source-card="1"]>*:not(#p436IndexType):not(#p436IndexVisual){display:none!important;visibility:hidden!important;pointer-events:none!important}html body #tafsirIndex #p435ExpandedPicker{display:none!important}html body #tafsirIndex #p436IndexType{display:block!important;position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;padding:0!important;margin:0!important;opacity:0!important;z-index:8!important;pointer-events:auto!important}html body.bq-tf117-index #tafsirIndex #bqTf117Dashboard #bqTf118Topbar #p436IndexVisual{position:absolute!important;inset:3px 2px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;overflow:visible!important;text-align:center!important;pointer-events:none!important;box-sizing:border-box!important}html body #tafsirIndex #p436IndexTypeCaption{display:block!important;flex:0 0 auto!important;max-width:100%!important;font:600 9px/1.15 Tahoma,Arial,sans-serif!important;white-space:nowrap!important;margin:0!important;padding:0!important;color:var(--muted,#5b7167)}html body #tafsirIndex #p436IndexTypeLabel{display:block!important;flex:0 0 auto!important;width:100%!important;max-width:100%!important;font:700 clamp(10px,2.8vw,12px)/1.15 Tahoma,Arial,sans-serif!important;white-space:pre-line!important;overflow-wrap:normal!important;text-align:center!important;margin:0!important;padding:0!important;color:var(--green,#145a43)}html body #tafsirReader #basairTafsirPrimaryTabs[data-p436-source]:not([data-p436-source="basair"]):not([data-p436-source="basair-expanded"]) [data-basair-main-tab="intro"],html body #tafsirReader #basairTafsirPrimaryTabs[data-p436-source]:not([data-p436-source="basair"]):not([data-p436-source="basair-expanded"]) [data-basair-main-tab="thread"]{display:none!important}html body #tafsirReader [data-p436-reader-source="1"] #v194T2ReaderType{display:none!important}html body #tafsirReader #p436ReaderType{display:block!important;min-width:0!important;width:100%!important;max-width:100%!important;font:700 12px/1.2 Tahoma,Arial,sans-serif!important;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:7px;padding:5px}html body #tafsirReader[data-p436-expanded="1"] :is(#v194T2ReaderSurah,#v194T2ReaderAyah){display:none!important}html body #tafsirReader[data-p436-expanded="1"] :is(#p443ReaderSurah,#p443ReaderAyah){min-width:0!important;width:100%!important;max-width:100%!important}#tafsirReader .p443Provenance{display:block!important;padding:8px;line-height:1.5}#tafsirReader .p443Provenance summary{cursor:pointer;font-size:12px;font-weight:700}#tafsirReader .p443Provenance p{font-size:12px!important;white-space:pre-wrap}#tafsirReader .p443Library{margin:6px 0}#tafsirReader .p443SectionBody{margin:7px 0;padding:5px}#tafsirReader[data-p436-expanded="1"]:is([data-basair-main-tab="intro"],[data-basair-main-tab="thread"]) #v194T5Sentinel{display:none!important}';
(d.head||d.documentElement).append(style);if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',bind,{once:true});else bind();w.addEventListener('basair:p435-expanded-ready',()=>{loaded.clear();schedule();if(expanded)renderExpanded()});w.addEventListener('basair:p443-expanded-content-changed',()=>{loaded.clear();sectionRecord=null;});
})(window,document);

