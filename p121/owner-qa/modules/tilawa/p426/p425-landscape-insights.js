/* P426. Compact word inspection; P425 Landscape context viewer, using native B227 meanings, offline P324
   reviewed grammar, and B248's existing Basair Tafsir source. The exact page
   nodes remain in place. Do not replace Quran words or the follow owner. */
((w,d)=>{
 'use strict';
 if(w.__BASAIR_P425_INSIGHTS__)return;
 const E=id=>d.getElementById(id), spread=()=>E('basairP412Spread'), book=()=>spread()?.querySelector('.p412-spread');
 const meaning=()=>w.__BASAIR_WORD_MEANING_B227__,grammar=()=>w.__BASAIR_P324_IRAB__, tafsir=()=>w.__BASAIR_B248_TAFSIR_TOUCH__||w.__BASAIR_B247_PRIMARY_TAFSIR__;
 const num=new Intl.NumberFormat('ar',{useGrouping:false});
 const el=(tag,text,cls)=>{const n=d.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
 const stop=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
 const int=(x,max)=>Number.isInteger(+x)&&+x>0&&+x<=max?+x:0;
 let pane,bar,content,heading,reference,verse,selection=null,lastSelection=null,mode='meaning',generation=0,held=null,suppressed=0,original=null,originalNext=null,saved=null,mo=null,bookBound=null;
 const pointers=new Set();
 const target=n=>n?.closest?.('#basairP412Spread .p412-spread > .p412-leaf .quranWord[data-s][data-selectayah][data-wordpos],#basairP412Spread .p412-spread > .p412-leaf .ayahMedallion[data-s][data-selectayah]');
 function context(node){
  const leaf=node?.closest('.p412-leaf'),page=int(leaf?.dataset.page,604),surah=int(node?.dataset.s,114),ayah=int(node?.dataset.selectayah,286);
  const wordIndex=node?.classList.contains('quranWord')?int(node.dataset.wordpos,128):0;
  const word=wordIndex?String(node.dataset.word||node.textContent||'').trim():'';
  const q=(w.LOCAL_QURAN||w.Q||[])[surah-1],a=q?.ayahs?.[ayah-1],text=a?.t||a?.text||'';
  if(!page||!surah||!ayah||!a||(wordIndex&&!word))return null;
  return {page,surah,ayah,wordIndex,word,text,surahName:q.name||'سورة '+num.format(surah),node};
 }
 function styles(){
  const s=el('style');s.textContent=`
  #basairP412Spread.p425-insights-open{grid-template-columns:clamp(36px,6.4vw,57px) minmax(0,1fr) clamp(108px,19vw,175px) clamp(36px,6.4vw,57px)!important;grid-template-rows:minmax(0,1fr)!important}
  #basairP412Spread.p425-insights-open.p426-detail-open{grid-template-columns:clamp(36px,6.4vw,57px) minmax(0,1fr) clamp(175px,32vw,320px) clamp(36px,6.4vw,57px)!important}
  #basairP412Spread.p425-insights-open.p426-detail-open.p412-immersive{grid-template-columns:0 minmax(0,1fr) clamp(175px,32vw,320px) 34px!important}
  #basairP412Spread.p425-insights-open>header{grid-column:1;grid-row:1}
  #basairP412Spread.p425-insights-open>.p412-spread{grid-column:2;grid-row:1}
  #basairP412Spread.p425-insights-open>footer{grid-column:4;grid-row:1}
  #basairP412Spread.p425-insights-open.p412-immersive{grid-template-columns:0 minmax(0,1fr) clamp(108px,19vw,175px) 34px!important}
  #p425Insights[hidden]{display:none!important}
  #p425Insights{grid-column:3;grid-row:1;direction:rtl;min-width:0;min-height:0;display:grid;grid-template-rows:auto auto minmax(0,1fr);overflow:hidden;background:var(--p412-action,#fff);color:var(--p412-ink,#173329);border:1px solid var(--p412-chrome-border,#b9d0c5);border-radius:10px;padding:5px;gap:4px;font:13px/1.65 Tahoma,Arial,sans-serif;z-index:7;touch-action:pan-y!important}
  #p425Insights *{box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere}
  #p425Insights .p425-head{display:grid;grid-template-columns:minmax(0,1fr) 32px;align-items:center;gap:3px}
  #p425Insights .p425-head strong{font-family:'Noto Naskh Arabic',serif;line-height:1.35;font-size:clamp(14px,2.3vw,20px)}
  #p425Insights .p425-head small{display:block;color:var(--p412-ink,#173329);opacity:.8;font-size:10px}
  #p425Insights .p425-verse{margin:0;font-family:'Noto Naskh Arabic',serif;font-size:13px;line-height:1.65;max-height:73px;overflow:auto;touch-action:pan-y!important}
  #p425Insights [hidden]{display:none!important}
  #p425Insights.p426-meaning-only{grid-template-rows:auto minmax(0,1fr);gap:6px;padding:6px}
  #p425Insights.p426-meaning-only .p425-head{grid-template-columns:minmax(0,1fr) 29px;align-items:start}
  #p425Insights.p426-meaning-only .p425-head strong{font-size:clamp(16px,2.5vw,23px);line-height:1.45;overflow-wrap:anywhere}
  #p425Insights.p426-meaning-only .p425-content{font-size:13px;line-height:1.8;padding:3px 2px}
  #p425Insights.p426-meaning-only .p425-meaning-value{font-size:clamp(13px,1.9vw,16px);line-height:1.75}
  #p425Insights button{min-height:30px!important;font:600 11px/1.35 Tahoma,Arial,sans-serif!important;white-space:normal!important;touch-action:manipulation!important}
  #p425Insights button[aria-selected=true],#p425Insights button[aria-pressed=true]{background:#d5eee3!important;color:#114e39!important;border-color:#438c6f!important}
  #p425Insights .p425-content{overflow:auto;min-height:0;overscroll-behavior:contain;touch-action:pan-y!important;padding:2px}
  #p425Insights .p425-content p{margin:5px 0;white-space:pre-wrap}
  #p425Insights .p425-content h3{font-size:13px;margin:6px 0;color:inherit}
  #p425Insights .p425-content small{display:block;font-size:10px;opacity:.82}
  #p425Insights .p425-grammar-list{display:grid;gap:3px}
  #p425Insights .p425-grammar-list button{text-align:start;display:block;padding:5px}
  #p425Insights .p425-grammar-list b{display:block;font-family:'Noto Naskh Arabic',serif;font-size:14px}
  #p425Insights #b300WordMeaningOverlay{position:static!important;inset:auto!important;transform:none!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;border:none!important;box-shadow:none!important;background:transparent!important;pointer-events:auto!important;overflow:visible!important;display:block!important;z-index:auto!important;opacity:1!important;visibility:visible!important;font-size:13px!important}
  #p425Insights #b300WordMeaningOverlay .b303CardRow{display:flex!important;flex-direction:column!important;gap:4px!important;width:100%!important;max-width:100%!important;height:auto!important;max-height:none!important;overflow:visible!important}
  #p425Insights #b300WordMeaningOverlay .b301WordTab{display:none!important}
  #p425Insights #b300WordMeaningOverlay .b301MeaningTab{width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;max-height:none!important;overflow:visible!important;padding:8px!important;font-size:13px!important}
  #p425Insights #b300WordMeaningOverlay .b303MeaningText{white-space:normal!important;display:block!important;overflow:visible!important;max-height:none!important;font-size:13px!important;line-height:1.7!important;-webkit-line-clamp:unset!important}
  #p425Insights #b300WordMeaningOverlay button{width:auto!important;max-width:100%!important;min-height:31px!important}
  @media(max-height:300px){#p425Insights .p425-verse{max-height:43px}#p425Insights{gap:2px;padding:3px}#p425Insights .p425-head strong{font-size:14px}}
  `;(d.head||d.documentElement).append(s);
 }
 function build(){
  if(pane?.isConnected)return true;const root=spread();if(!root)return false;
  pane=el('aside');pane.id='p425Insights';pane.hidden=true;pane.setAttribute('aria-label','معاني الكلمات والإعراب والتفسير');
  bar=el('div','','p425-head');const title=el('div');heading=el('strong');reference=el('small');title.append(heading,reference);
  const close=el('button','×');close.type='button';close.setAttribute('aria-label','إغلاق معلومات الآية');close.addEventListener('click',dismiss);bar.append(title,close);
  verse=el('p','','p425-verse');
  content=el('div','','p425-content');content.setAttribute('aria-live','polite');pane.append(bar,verse,content);root.append(pane);
  pane.addEventListener('keydown',e=>{if(e.key==='Escape'){stop(e);dismiss()}});
  mo=new MutationObserver(()=>{if(!pane.hidden&&(root.hidden||!w.matchMedia('(orientation:landscape)').matches))dismiss()});mo.observe(root,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(()=>{const st=w.__BASAIR_P412_SPREAD__?.status?.();if(!pane.hidden&&saved&&st?.shown&&st.shown!==saved.shown){dismiss();lastSelection=null}}).observe(book(),{childList:true});
  // A dedicated tool, not an ordinary word tap, opens the full verse view.
  root.addEventListener('click',e=>{const b=e.target?.closest?.('#p412Tafsir,#p412Close,#p412Prev,#p412Next,#p423Size,#p423SizeDown,#p423SizeUp,#p412HideBars,#p412ShowBars');
   if(!b)return;if(b.id==='p412Tafsir'){const q=lastSelection,st=w.__BASAIR_P412_SPREAD__?.status?.();
    if(q&&st?.visible&&q.node?.isConnected&&[st.shown,st.shown+1].includes(q.page)){stop(e);openContext(q,'tafsir');return}
   }
   if(!pane.hidden)dismiss();
  },true);
  return true;
 }
 function restoreMeaning(){
  const n=meaning()?.overlay?.();if(n&&n.parentNode===content){
   meaning().close();if(original?.isConnected){if(originalNext?.parentNode===original)original.insertBefore(n,originalNext);else original.append(n)}else d.body.append(n);
  }
  original=null;originalNext=null;
 }
 function dismiss(){
  if(!pane||pane.hidden)return false;
  generation++;restoreMeaning();pane.hidden=true;spread()?.classList.remove('p425-insights-open','p426-detail-open');w.__BASAIR_P412_SPREAD__?.inspectionFit?.(false);
  const q=saved;saved=null;selection=null;
  if(q&&book()===q.book&&w.__BASAIR_P412_SPREAD__?.status?.().shown===q.shown&&w.__BASAIR_P412_SPREAD__?.status?.().edition===q.edition&&w.__BASAIR_P412_SPREAD__?.status?.().zoom===q.zoom){
   // inspectionFit(false) synchronously restores the original measured
   // leaf size. Restore focal pan before a deliberate zoom button handler
   // runs, then recheck after two frames if the view remains unchanged.
   const before=w.__BASAIR_P412_SPREAD__?.status?.();if(!before?.pending&&before?.fit?.ok){q.book.scrollLeft=q.x;q.book.scrollTop=q.y}
   const restoreToken=generation;w.requestAnimationFrame(()=>w.requestAnimationFrame(()=>{const b=book(),st=w.__BASAIR_P412_SPREAD__?.status?.();if(generation===restoreToken&&b===q.book&&pane.hidden&&st?.shown===q.shown&&st.edition===q.edition&&st.zoom===q.zoom&&!st.pending){b.scrollLeft=q.x;b.scrollTop=q.y;if(q.node?.isConnected)q.node.focus?.({preventScroll:true})}}));
  }
  return true;
 }
 function selected(q){
  selection=q;heading.textContent=mode==='tafsir'?'تفسير الآية '+num.format(q.ayah):q.word||'الآية '+num.format(q.ayah);reference.textContent=q.surahName+' · '+num.format(q.ayah)+' · ص '+num.format(q.page);verse.textContent=q.text;reference.hidden=verse.hidden=mode==='meaning';
 }
 function exactNode(q){
  if(q.node?.classList.contains('quranWord'))return q.node;
  const node=el('span',q.word,'quranWord');node.dataset.s=q.surah;node.dataset.selectayah=q.ayah;node.dataset.wordpos=q.wordIndex;node.dataset.word=q.word;return node;
 }
 function openContext(q,key){
  if(!q||!build()||spread().hidden)return false;const api=w.__BASAIR_P412_SPREAD__;
  if(pane.hidden){const b=book(),st=api?.status?.();saved={book:b,shown:st?.shown,edition:st?.edition,zoom:st?.zoom,x:b.scrollLeft,y:b.scrollTop,node:q.node};pane.hidden=false;spread().classList.add('p425-insights-open')}
  mode=key;pane.classList.toggle('p426-meaning-only',mode==='meaning');spread().classList.toggle('p426-detail-open',mode!=='meaning');
  selected(q);api?.inspectionFit?.(true);render(key);return true;
 }
 function show(node,key='meaning'){
  const q=context(node);if(!q)return false;lastSelection=q;
  // The verse badge identifies the exact ayah for the separate Tafsir tool;
  // never show a full interpretation from the ordinary short-tap route.
  if(!q.wordIndex&&key==='meaning'){if(pane&&!pane.hidden)dismiss();return true}
  return openContext(q,key);
 }
 function message(text){content.append(el('p',text))}
 function render(key){
  if(!selection||pane.hidden)return;
  restoreMeaning();const q=selection,token=++generation;mode=key==='meaning'&&!q.wordIndex?'tafsir':key;
  pane.classList.toggle('p426-meaning-only',mode==='meaning');spread().classList.toggle('p426-detail-open',mode!=='meaning');selected(q);content.replaceChildren();content.scrollTop=0;
  if(mode==='meaning'){
   // Use the verified V209 offline package's existing resolver directly;
   // preserve exact surah/ayah/word coordinates and let its own mapping
   // determine pack positions. The compact B227 UI still owns local-cache
   // and explicit download/retry when the complete package is unavailable.
   const api=meaning(),pack=w.__BASAIR_MEANINGS_V209__;
   const fallback=()=>{if(token!==generation||pane.hidden)return;content.replaceChildren();
     if(!api?.show){message('تعذّر فتح أداة المعاني الحالية.');return}
     api.show(exactNode(q));const n=api.overlay();if(!n){message('تعذّر إظهار معنى الكلمة.');return}
     original=n.parentNode;originalNext=n.nextSibling;content.append(n);
   };
   if(!pack?.installed||!pack?.resolve){fallback();return}
   message('جارٍ قراءة معنى الكلمة من الحزمة المحفوظة…');
   Promise.resolve(pack.installed()).then(ok=>ok?pack.resolve(q.surah,q.ayah,q.word,q.wordIndex,exactNode(q)):null).then(result=>{
    if(token!==generation||pane.hidden)return;
    const text=String(result?.text||'').trim();
    if(!result||result.missing||Number(result.quran_word_position)!==q.wordIndex||!text){fallback();return}
    content.replaceChildren();content.append(el('small','المعنى'),el('p',text,'p425-meaning-value'),el('small','المصدر: '+String(result.source||'حزمة معاني الكلمات المحمّلة')));
   },fallback);return;
  }
  if(mode==='grammar'){
   const api=grammar();if(!api?.wordOnly||!api?.rows){message('تعذّر فتح بيانات الإعراب.');return}
   message('جارٍ قراءة الإعراب المحفوظ…');
   Promise.all([q.wordIndex?api.wordOnly(q):Promise.resolve({}),api.rows(q)]).then(([result,rows])=>{
    if(token!==generation||pane.hidden)return;content.replaceChildren();
    if(q.wordIndex){content.append(el('h3','إعراب الكلمة المختارة'));message(result.wordText||'لا يتوفر إعراب موثق لهذه الكلمة.');if(result.wordSource)content.append(el('small',result.wordSource))}
    if(!rows.length){message('لا توجد كلمات مفهرسة متاحة لهذه الآية.');return}
    content.append(el('h3','كلمات الآية'));const list=el('div','','p425-grammar-list');
    for(const row of rows){const b=el('button');b.type='button';b.setAttribute('aria-pressed',String(row.wordIndex===q.wordIndex));b.append(el('b',num.format(row.wordIndex)+' · '+row.word),el('span',row.center||row.text||'لا يتوفر إعراب موثق'));
      b.onclick=()=>{selected({...q,node:null,word:row.word,wordIndex:row.wordIndex});render('grammar')};list.append(b)}
    content.append(list);content.append(el('small','الإعراب المفصل: مركز تفسير للدراسات القرآنية؛ الوظائف المتاحة: الشجرة النحوية للقرآن · NoorBayan.'));
   },()=>{if(token===generation){content.replaceChildren();message('تعذّر قراءة حزمة الإعراب المحفوظة.')}});return;
  }
  const api=tafsir(),sections=api?.sections?.(q.surah,q.ayah)||[];
  for(const x of sections){if(!String(x.text||'').trim())continue;if(x.title)content.append(el('h3',x.title));message(String(x.text))}
  if(!content.childElementCount)message('لا توجد مادة تفسير بصائر المحفوظة لهذه الآية حاليًا.');
  else content.append(el('small','المصدر: تفسير بصائر القرآن'));
  const b=el('button','فتح التفسير الكامل للآية');b.type='button';b.onclick=()=>{const s=q.surah,a=q.ayah;dismiss();api?.open?.(s,a)};content.append(b);
 }
 function cancelHeld(){if(held){w.clearTimeout(held.timer);held=null}}
 function bind(){
  const b=book();if(!b||b===bookBound)return;bookBound=b;
  b.addEventListener('pointerdown',e=>{
   pointers.add(e.pointerId);cancelHeld();if(pointers.size!==1||!e.isPrimary||e.button!==0)return;
   const n=target(e.target);if(!n)return;
   const h=held={id:e.pointerId,x:e.clientX,y:e.clientY,n,timer:0};
   h.timer=w.setTimeout(()=>{if(held!==h||!n.isConnected||pointers.size!==1||w.__BASAIR_P412_SPREAD__?.status?.().gestureActive||w.__BASAIR_P414_CURL__?.status?.().active)return;cancelHeld();suppressed=performance.now()+850;w.__BASAIR_P414_CURL__?.cancel?.();show(n,'grammar')},520);
  },true);
  b.addEventListener('pointermove',e=>{if(held?.id===e.pointerId&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>8)cancelHeld()},true);
  b.addEventListener('contextmenu',e=>{if(target(e.target))e.preventDefault()},true);
  // Existing spread's click capture runs earlier and suppresses pinch/curl
  // ghost taps. In active follow, short tap still reaches P415 retarget.
  b.addEventListener('click',e=>{const n=target(e.target);if(!n)return;if(performance.now()<suppressed){stop(e);return}
   if(w.__BASAIR_P412_SPREAD__?.status?.().gestureActive||w.__BASAIR_P414_CURL__?.status?.().active)return;
   if(show(n,'meaning')&&!w.__BASAIR_P415_LANDSCAPE_FOLLOW__?.session())stop(e);
  },true);
 }
 for(const type of ['pointerup','pointercancel'])w.addEventListener(type,e=>{pointers.delete(e.pointerId);if(held?.id===e.pointerId)cancelHeld()},true);
 w.addEventListener('blur',()=>{pointers.clear();cancelHeld()});
 w.matchMedia('(orientation:landscape)').addEventListener('change',()=>{pointers.clear();cancelHeld();if(!w.matchMedia('(orientation:landscape)').matches){dismiss();lastSelection=null}});
 d.addEventListener('basair:p412-spread-mounted',bind);
 d.addEventListener('keydown',e=>{if(e.key==='Escape'&&pane&&!pane.hidden){stop(e);dismiss()}},true);
 styles();bind();
 w.__BASAIR_P425_INSIGHTS__=Object.freeze({close:dismiss,status:()=>({visible:!!pane&&!pane.hidden,mode,selection:selection?{page:selection.page,surah:selection.surah,ayah:selection.ayah,wordIndex:selection.wordIndex,word:selection.word}:null})});
})(window,document);
