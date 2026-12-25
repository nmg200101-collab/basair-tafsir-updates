/* P434: reuse the already installed, SHA-verified V209 Seraj bundle in
 * Tafsir's original B233 word sheet. Preserve every successful existing
 * meaning and native control; only replace pending/unavailable results
 * with selected word's genuine local entry. No storage duplication,
 * shared resolver hooks, network access, or changes to Tilawa. */
((w,d)=>{'use strict';if(w.__BASAIR_P434_TAFSIR_WORD__)return;
 const E=id=>d.getElementById(id),active=()=>E('tafsirReader')?.classList.contains('active')===true;
 let sheet=null,content=null,sheetObs=null,contentObs=null,bodyObs=null,readerObs=null,gen=0,lookup=null,queued=false;
 const stats={lookups:0,shown:0,retained:0,absent:0,stale:0,errors:0};
 function identity(){if(!active()||!sheet?.classList.contains('show'))return null;let s=Number(sheet.dataset.s),a=Number(sheet.dataset.a),p=Number(sheet.dataset.b232Pos),word=String(sheet.dataset.word||'').trim();if(!Number.isInteger(s)||s<1||s>114||!Number.isInteger(a)||a<1||!Number.isInteger(p)||p<1||!word)return null;
  const row=Array.from(d.querySelectorAll('#tafsirAyahs .v194T5Ayah')).find(x=>Number(x.dataset.t5S)===s&&Number(x.dataset.t5A)===a);if(!row)return null;
  const node=row.querySelectorAll('.v194T5Word')[p-1];if(!node||String(node.dataset.t5Word||node.textContent).trim()!==word)return null;
  return {s,a,p,word,key:[s,a,p,word].join('|')};
 }
 function ready(){return !!content?.querySelector('.b239TafsirMeaningText')}
 function show(q,r){if(identity()?.key!==q.key||!content||lookup?.key!==q.key){stats.stale++;return}if(ready()){stats.retained++;return}const text=String(r?.text||'').trim();if(!text||r.missing||r.quran_word_position!==q.p||!Number.isInteger(r.pack_word_position)||r.pack_word_position<1)return;
  const p=d.createElement('p');p.className='b239TafsirMeaningText';p.textContent=text;
  const source=d.createElement('small');source.className='b238TafsirWordSourcePlain';source.textContent='المصدر: السراج في بيان غريب القرآن · حزمة المعاني المثبتة';
  content.setAttribute('data-p434-seraj-key',q.key);content.setAttribute('data-b239-expanded','1');content.replaceChildren(p,source);stats.shown++;
 }
 async function resolve(q,token){const api=w.__BASAIR_MEANINGS_V209__;try{if(!api||!await api.installed()){stats.absent++;return}const r=await api.resolve(q.s,q.a,q.word,q.p);if(token!==gen||identity()?.key!==q.key){stats.stale++;return}if(r?.missing||r.quran_word_position!==q.p||!r.text)return;lookup.result=r;show(q,r)}catch(_){stats.errors++}}
 function sync(){queued=false;const q=identity();if(!q){if(lookup){gen++;lookup=null}return}if(lookup?.key!==q.key){gen++;lookup={key:q.key,result:null};content?.removeAttribute('data-p434-seraj-key');if(ready()){stats.retained++;return}stats.lookups++;void resolve(q,gen)}else if(lookup.result&&!ready())show(q,lookup.result)}
 function queue(){if(!queued){queued=true;Promise.resolve().then(sync)}}
 function bind(){const next=E('v194TFWord');if(next!==sheet){sheetObs?.disconnect();contentObs?.disconnect();sheet=next;content=E('v194TFWordMeaning');gen++;lookup=null;if(sheet){sheetObs=new MutationObserver(queue);sheetObs.observe(sheet,{attributes:true,attributeFilter:['class','data-s','data-a','data-word','data-b232-pos']})}if(content){contentObs=new MutationObserver(queue);contentObs.observe(content,{childList:true})}}queue()}
 function view(){if(active()){if(!bodyObs){bodyObs=new MutationObserver(bind);bodyObs.observe(d.body,{childList:true})}bind()}else{bodyObs?.disconnect();bodyObs=null;sheetObs?.disconnect();contentObs?.disconnect();sheet=content=null;gen++;lookup=null}}
 function init(){const r=E('tafsirReader');if(!r)return;readerObs=new MutationObserver(view);readerObs.observe(r,{attributes:true,attributeFilter:['class']});view()}
 w.addEventListener('basair-package-import-committed',()=>{if(active()){gen++;lookup=null;queue()}});w.addEventListener('pagehide',()=>{bodyObs?.disconnect();sheetObs?.disconnect();contentObs?.disconnect();readerObs?.disconnect();gen++});
 w.__BASAIR_P434_TAFSIR_WORD__=Object.freeze({status:()=>({...stats,active:active(),key:lookup?.key||''})});if(d.body)init();else d.addEventListener('DOMContentLoaded',init,{once:true});
})(window,document);
