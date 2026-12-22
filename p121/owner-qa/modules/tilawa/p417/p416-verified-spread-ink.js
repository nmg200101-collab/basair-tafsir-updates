/* Landscape QA: only exact frame timelines and reviewed artwork. */
((w,d)=>{
'use strict';
if(w.__BASAIR_P416_VERIFIED_INK__)return;
const reviewed={"3":{"sha":"af60a2eaf0bfe993086e2d1a3ead080d60deca95022da1cd981fb19f3eab1df2","rgba":"1f9d997ad464556dc705cb81083f54a72100eabe61ad242975334b36c24ab77a","page":3,"size":[720,1280],"verses":{"2:6":[[44,153,674,218],[564,215,674,281]],"2:7":[[45,215,525,281],[202,278,675,346]],"2:8":[[44,278,163,346],[87,339,675,410]],"2:9":[[45,402,675,472],[537,464,675,533]],"2:10":[[89,464,495,533],[239,529,676,595]],"2:11":[[38,529,203,595],[94,589,675,659]],"2:12":[[184,652,675,721]],"2:13":[[46,652,148,721],[83,716,675,786],[208,778,675,849]],"2:14":[[46,778,168,849],[45,839,676,911],[365,904,675,973]],"2:15":[[44,904,317,973],[433,965,674,1034]],"2:16":[[42,965,394,1034],[94,1029,675,1102]]}}},maher={"3":{"bytes":971903,"sha":"685ffa618e435ce56d4180276c0f92b2ac5c58c8d8633157fc8fb200b19edc0b","duration":121.443265,"rows":[[2,6,0.0,10.004898],[2,7,10.03102,19.853061],[2,8,19.879184,31.399183],[2,9,31.425306,41.665306],[2,10,41.691429,52.244898],[2,11,52.27102,60.107755],[2,12,60.133878,67.134693],[2,13,67.160816,86.073469],[2,14,86.099592,104.228571],[2,15,104.254694,110.654693],[2,16,110.680816,121.443265]]},"4":{"bytes":1078486,"sha":"26ab5fdcd6b9f567b4c16987b0861b9d222fc6ef93295a87c4aef12da7ed8895","duration":134.765714,"rows":[[2,17,0.0,16.300408],[2,18,16.326531,22.334693],[2,19,22.360816,40.96],[2,20,40.986122,65.384489],[2,21,65.410612,78.602449],[2,22,78.628571,100.310204],[2,23,100.336327,122.618775],[2,24,122.644898,134.765714]]},"5":{"bytes":968148,"sha":"e3db21477296408622db3f32f2d9a8df20d9fa38a1781ff85d6872fd47d47ea3","duration":120.973061,"rows":[[2,25,0.0,35.186938],[2,26,35.213061,66.324898],[2,27,66.35102,85.707755],[2,28,85.733878,99.84],[2,29,99.866122,120.973061]]}};
const colorBytes={3:138372};
const proofs=new Map(),art=new WeakMap();
let active=null;
async function hash(bytes){
 return Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',bytes)),k=>k.toString(16).padStart(2,'0')).join('');
}
async function confirm(url,len,sha,c){
 const res=await fetch(url,{mode:'cors',credentials:'omit',redirect:'error',cache:'force-cache',signal:c.signal});
 if(!res.ok||!res.body)throw Error('media not available');
 const reader=res.body.getReader(),a=new Uint8Array(len);let at=0;
 try{
  for(;;){const r=await reader.read();if(r.done)break;
   if(at+r.value.length>len){await reader.cancel();return false}
   a.set(r.value,at);at+=r.value.length;
  }
 }finally{reader.releaseLock()}
 return at===len&&await hash(a)===sha;
}
function validSource(u,p){
 try{
  const x=new URL(u);
  if(x.protocol==='blob:')return w.__BASAIR_V180_TEST__?.peek?.(p,'maher')===u;
  return x.protocol==='https:'&&['everyayah.com','www.everyayah.com'].includes(x.hostname)&&!x.username&&!x.password&&!x.port&&!x.search&&!x.hash&&
   x.pathname==='/data/Maher_AlMuaiqly_64kbps/PageMp3s/Page'+String(p).padStart(3,'0')+'.mp3';
 }catch(_){return false}
}
function track(q){
 if(q?.mode!=='audio'||q?.s?.exactAyahAudio||q?.s?.specialReciter||q?.s?.audioEnding||q?.s?.pending)return null;
 if(q.type==='native'&&+q.s.audioPage!==q.page)return null;
 const a=d.getElementById(q.type==='colored'?'p212DedicatedPageAudio':'tilawaAudio'),src=a?.currentSrc,p=q.page,spec=maher[p];
 if(!a||!spec||!src||src!==a.src||!validSource(src,p)||a.readyState<1||a.ended||a.seeking||
   !Number.isFinite(a.duration)||Math.abs(a.duration-spec.duration)>.12)return null;
 return {a,src,p,spec};
}
function release(){if(active){active.c.abort();active=null}}
function verified(t){
 const {src,p,spec}=t,key=p+'|'+src,old=proofs.get(key);
 if(old?.ready)return true;
 if(old&&(!old.retryAt||old.attempt>=2||performance.now()<old.retryAt))return false;
 if(!w.crypto?.subtle||!src.startsWith('blob:')&&w.navigator.connection?.saveData)return false;
 if(active?.key!==key)release();
 const c=new AbortController(),proof={ready:false,attempt:(old?.attempt||0)+1};proofs.set(key,proof);
 if(proofs.size>12)proofs.delete(proofs.keys().next().value);
 active={key,c};const timer=w.setTimeout(()=>c.abort(),8500);
 void confirm(src,spec.bytes,spec.sha,c).then(ok=>{proof.ready=ok},()=>{proof.retryAt=performance.now()+2200}).finally(()=>{
  w.clearTimeout(timer);if(active?.c===c)active=null;
 });
 return false;
}
function sample(q){
 const t=track(q);if(!t||!verified(t))return null;
 const now=t.a.currentTime,v=t.spec.rows.find(x=>now>=x[2]&&now<x[3]);
 return v?{s:v[0],a:v[1],page:t.p,clock:'verified-maher',f:(now-v[2])/(v[3]-v[2])}:null;
}
function colorProof(img,page){
 const ref=reviewed[page],url=img?.currentSrc;
 if(!ref||!url||!img.complete||img.naturalWidth!==ref.size[0]||img.naturalHeight!==ref.size[1]||!w.crypto?.subtle)return false;
 const old=art.get(img);if(old?.url===url)return old.verified;
 const proof={url,verified:false};art.set(img,proof);
 void (async()=>{
  if(url.startsWith('blob:')){
   const c=new AbortController(),timer=w.setTimeout(()=>c.abort(),5000);
   try{proof.verified=Number.isInteger(colorBytes[page])&&await confirm(url,colorBytes[page],ref.sha,c)}finally{w.clearTimeout(timer)}
  }else if(url===new URL('assets/tajweed-pages/tajweed-003.webp',d.baseURI).href){
   const canvas=d.createElement('canvas');[canvas.width,canvas.height]=ref.size;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
   const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;canvas.width=0;canvas.height=0;
   proof.verified=await hash(data)===ref.rgba;
  }
 })().catch(()=>{});
 return false;
}
function colorRect(img,p,v){
 const ref=reviewed[p];if(!ref||!v||!colorProof(img,p))return null;
 const r=ref.verses[v.s+':'+v.a];
 return Array.isArray(r)?{s:v.s,a:v.a,ratio:ref.size[0]/ref.size[1],
  rects:r.map(([x,y,xx,yy])=>[100*x/ref.size[0],100*y/ref.size[1],100*(xx-x)/ref.size[0],100*(yy-y)/ref.size[1]])}:null;
}
function silentColor(p,progress){
 const ref=reviewed[p],q=w.LOCAL_QURAN;if(!ref||!Number.isFinite(+progress)||!Array.isArray(q))return null;
 const keys=Object.keys(ref.verses).map(k=>k.split(':').map(Number)).sort(([s,a],[t,b])=>s-t||a-b);
 const weights=keys.map(([s,a])=>Math.max(1,String(q[s-1]?.ayahs?.[a-1]?.t||q[s-1]?.ayahs?.[a-1]?.text||'').length));
 const all=weights.reduce((a,b)=>a+b,0);let z=0;
 const index=weights.findIndex(x=>(z+=x)>Math.max(0,Math.min(1,+progress))*all);
 const a=keys[index<0?keys.length-1:index];return a&&{s:a[0],a:a[1],page:p};
}
w.addEventListener('pagehide',release);
w.__BASAIR_P416_VERIFIED_INK__=Object.freeze({sample,colorRect,silentColor,coverage:()=>({maher:Object.keys(maher).map(Number),color:Object.keys(reviewed).map(Number)})});
})(window,document);
