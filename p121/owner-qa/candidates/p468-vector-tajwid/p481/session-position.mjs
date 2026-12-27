// QA checkpoint bridge: native positions are canonical, vector page is an
// edition-specific sidecar. Never infer a native page from the vector number.
export const KEY='basair:p481:qa-vector-sessions:v1';
const KINDS=['tilawa','review','memorize'];
const valid=n=>Number.isInteger(n)&&n>=1&&n<=604;
const ref=k=>{const m=/^(\d{1,3}):(\d{1,3})(?::\d{1,3})?$/.exec(k||'');return m&&[+m[1],+m[2]]};
export function createSessionPosition({get,put,session,eligible,map,ayahPages,first}){
 let live=null;
 const context=()=>{const s=session();return eligible()&&s?.ready&&s.ordinary&&!s.pending&&KINDS.includes(s.mode)?s.mode:null};
 function store(){try{const v=JSON.parse(get(KEY)||'null');return v?.v===1&&v.records&&typeof v.records==='object'?v.records:{}}catch(_){return {}}}
 function point(page,key){const a=ref(key);if(!valid(page)||!a||!ayahPages()[a.join(':')]?.includes(page))return null;const p=map(...a);return valid(p)?{p,s:a[0],a:a[1],vectorPage:page}:null}
 function commit(page,key=first()[page]){
  const mode=context(),x=point(page,key);if(!mode||!x)return false;
  live={mode,...x};
  const records=store(),prior=records[mode];if(prior&&prior.p===x.p&&prior.s===x.s&&prior.a===x.a&&prior.vectorPage===x.vectorPage)return true;
  try{records[mode]=x;return put(KEY,JSON.stringify({v:1,records}))!==false}catch(_){return false}
 }
 function current(){const mode=context();return mode&&live?.mode===mode?{p:live.p,s:live.s,a:live.a,vectorPage:live.vectorPage}:null}
 function resolve(native){const mode=context();if(!mode||!native||map(native.s,native.a)!==native.p)return null;
  const r=store()[mode],k=native.s+':'+native.a;
  if(r&&r.p===native.p&&r.s===native.s&&r.a===native.a&&point(r.vectorPage,k))return r.vectorPage;
  const pages=ayahPages()[k];return Array.isArray(pages)&&pages.length===1&&valid(pages[0])?pages[0]:null;
 }
 return Object.freeze({commit,current,resolve,clear(){live=null}});
}
