from pathlib import Path
from hashlib import sha256
r=Path(__file__).resolve().parents[1]
def patch(src,pin,dst,replacements):
 p=r/src; b=p.read_bytes();assert sha256(b).hexdigest()==pin,src
 s=b.decode()
 for old,new in replacements:
  assert s.count(old)==1,(src,old,s.count(old))
  s=s.replace(old,new)
 (r/dst).write_text(s)
 return sha256(s.encode()).hexdigest()
print('P327',patch('v721/assets/www/p327-resume.js','a03e8db73143e3b55e2901a7a687b7d462a317427ef9827c5ac0688c2fee0c41','p481/p327-candidate.js',[
 ("const selected=w.__BASAIR_P327_READER__?.current();\n  const s=C()?.state", """const vector=w.__BASAIR_P481_VECTOR_SESSION__?.current?.();
  if(vector&&pos(vector.s,vector.a,vector.p)){
   const r={v:1,p:vector.p,s:vector.s,a:vector.a,...prefs(),scroll:null},enc=JSON.stringify(r);
   if(enc!==prior){put(key,enc);prior=enc}return true;
  }
  const selected=w.__BASAIR_P327_READER__?.current();
  const s=C()?.state""")
]))
print('P450',patch('p474/active/modules/tilawa/p450/p450-session.js','f4d8892d2db9662b396264a82851f9f6102c563dd425ed9e76ad8014417c31a5','p481/p450-candidate.js',[
 ("const page=()=>{const s=", """const page=()=>{const vector=w.__BASAIR_P481_VECTOR_SESSION__?.current?.();
  if(vector&&MAP()?.map(vector.s,vector.a)===vector.p)return vector.p;const s="""),
 ("  const x=canonical();\n  if(!x||x.p!==page())return false;", """  // The overlay changes independently of the native page input. Capture
  // through the existing P327 owner before copying the mapped checkpoint.
  if(w.__BASAIR_P481_VECTOR_SESSION__?.current?.())try{API()?.capture?.()}catch(_){}
  const x=canonical();
  if(!x||x.p!==page())return false;""")
]))
print('VECTOR',patch('p480/vector-full-r9.mjs','92e456117029f5bcd10068c09a60cda537b4663b02371cb8433bf51d32f59992','p481/vector-full-r10.mjs',[
 ("import {nativePageDuration,orderedWords,createSilentFollow} from './silent-follow.mjs';","""import {nativePageDuration,orderedWords,createSilentFollow} from '../p480/silent-follow.mjs';
import {createSessionPosition} from './session-position.mjs';"""),
 ("let returnAnchors=null;","""let returnAnchors=null;
const vectorSession=createSessionPosition({
 get:k=>w.localStorage.getItem(k),put:(k,v)=>(w.localStorage.setItem(k,v),true),
 session:()=>w.__BASAIR_P450_TILAWA_SESSIONS__?.status?.(),
 eligible:()=>active()&&!d.body.matches('.h25-hifz,.h90-review,.h100-teacher')&&!w.__BASAIR_HIFZ_CLONE_ACTIVE__&&w.__BASAIR_READER_ISOLATION_493__?.status?.().section!=='hifz',
 map:(s,a)=>w.__BASAIR_P327_READER__?.map(s,a),ayahPages:()=>ayahIndex||{},first:()=>returnAnchors?.vectorFirst||{}
});
if(w.__BASAIR_P469_LOCAL_QA__)w.__BASAIR_P481_VECTOR_SESSION__=Object.freeze({...vectorSession,prepare:async()=>{await Promise.all([startEngine(),readReturnAnchors()])}});
function saveSession(n,key){if(!vectorSession.commit(n,key))return;w.__BASAIR_P327_RESUME__?.capture?.()}
"""),
 ("  prewarm(n);\n },","""  prewarm(n);
  // The first committed page may precede the anchor fetch. Never use an
  // unverified number; retry only while the same live page remains.
  if(returnAnchors)saveSession(n);else void readReturnAnchors().then(()=>{if(panel&&current===n)saveSession(n)}).catch(()=>{});
 },"""),
 ("if(target&&k!==highlightKey){highlightKey=k;for(const row of leaves)applyTarget(row,row===l?target:null)}","if(target&&k!==highlightKey){highlightKey=k;for(const row of leaves)applyTarget(row,row===l?target:null);saveSession(targetPage,t.ayah)}"),
 ("silentPaintKey=k;for(const l of leaves)applyTarget(l,l.n===n?{target:t}:null)","silentPaintKey=k;for(const l of leaves)applyTarget(l,l.n===n?{target:t}:null);const row=leaves.find(l=>l.n===n)?.map.map.values();const hit=row&&[...row].find(x=>x.vectorKey===t);if(hit?.canonicalKeys?.[0])saveSession(n,hit.canonicalKeys[0])"),
 ("close:()=>close(),open:n=>open(n)","close:()=>close(false),open:n=>open(n)"),
 ("function close(){\n ++generation;closeContext();stopOwned();nav.reset();","""function close(restore=true){
 const x=restore&&active()?vectorSession.current():null;
 ++generation;closeContext();stopOwned();vectorSession.clear();nav.reset();"""),
 (" current=0;\n}\nasync function open",""" current=0;
 if(x&&active()&&w.__BASAIR_P327_READER__?.map(x.s,x.a)===x.p&&typeof w.openPage==='function'){
   try{if(nativePage()!==x.p)w.openPage(x.p,{surah:x.s,ayah:x.a});w.__BASAIR_P327_READER__?.select(x.s,x.a,x.p);w.__BASAIR_P327_RESUME__?.capture?.()}catch(e){lastError=String(e)}
 }
}
async function open"""),
 ("if(!w.__BASAIR_P469_LOCAL_QA__||!active())return false;","""if(!w.__BASAIR_P469_LOCAL_QA__||!active()||d.body.matches('.h25-hifz,.h90-review,.h100-teacher')||w.__BASAIR_HIFZ_CLONE_ACTIVE__||w.__BASAIR_READER_ISOLATION_493__?.status?.().section==='hifz')return false;""")
]))
print('ENTRY',patch('p475/vector-default-qa.mjs','c09c2a3de8642cbfe941df02853a2208e6aa9529b6165805c8f8194876742a17','p481/vector-default-qa-r3.mjs',[
 ("from './default-policy.mjs'","from '../p475/default-policy.mjs'"),
 ("let index=null,entered=false","let entryOverride=null,index=null,entered=false"),
 ("route:n=>entryAnchor(index,n)","route:n=>entryOverride||entryAnchor(index,n)"),
 ("new URL('./page-anchors.json',import.meta.url)","new URL('../p475/page-anchors.json',import.meta.url)"),
 ("const target=v===vectorStart?nativeStart:entryAnchor(index,v,'vectorToNative')?.page;save(LEGACY);","const exact=w.__BASAIR_P481_VECTOR_SESSION__?.current?.();const target=exact?.p||(v===vectorStart?nativeStart:entryAnchor(index,v,'vectorToNative')?.page);save(LEGACY);"),
 ("nativeStart=page();vectorStart=entryAnchor(index,nativeStart)?.page||0;try{return await tx.enter(nativeStart)}finally{starting=false;mount()}",
 """nativeStart=page();try{
 const session=w.__BASAIR_P481_VECTOR_SESSION__;await session?.prepare?.();
 if(!active()||page()!==nativeStart)return false;
 const live=w.__BASAIR_P327_READER__?.current?.(),saved=w.__BASAIR_P327_RESUME__?.read?.();
 const anchor=live?.p===nativeStart?live:saved?.p===nativeStart?saved:null;
 const target=session?.resolve?.(anchor);entryOverride=target?{page:target}:null;
 vectorStart=target||entryAnchor(index,nativeStart)?.page||0;
 return await tx.enter(nativeStart)
 }catch(_){showMessage('verified edition not ready');return false}
 finally{entryOverride=null;starting=false;mount()}""")
]))
