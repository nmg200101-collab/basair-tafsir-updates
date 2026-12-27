// Local-only reader for the original Android file:///android_asset WebView
// and the separate QA browser. No network fallback and no skipped digest.
export function assetURL(root,relative){
 if(typeof relative!=='string'||relative.startsWith('/')||relative.includes('..')||
    !/^[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(relative))throw Error('unsafe local asset path');
 const base=new URL(root),url=new URL(relative,base);
 if(!base.href.endsWith('/')||!['file:','http:','https:'].includes(base.protocol)||
    url.protocol!==base.protocol||url.origin!==base.origin||!url.href.startsWith(base.href))throw Error('nonlocal asset refused');
 return url;
}
export async function verifiedAsset(root,relative,pin,{fetcher=globalThis.fetch,xhrFactory=()=>new XMLHttpRequest(),cryptoAPI=globalThis.crypto}={}){
 if(!/^[0-9a-f]{64}$/.test(pin||''))throw Error('missing asset pin');
 const u=assetURL(root,relative);let b;
 if(u.protocol==='file:'){
  // Chromium/WebView fetch does not universally support the file scheme.
  // XHR reads the bundled asset only, subject to the actual WebView policy.
  b=await new Promise((ok,bad)=>{const req=xhrFactory();req.open('GET',u.href,true);req.responseType='arraybuffer';
   req.onload=()=>((req.status===0||req.status===200)&&req.response instanceof ArrayBuffer)?ok(req.response):bad(Error('missing local file'));
   req.onerror=req.ontimeout=()=>bad(Error('local asset unavailable'));req.timeout=15000;req.send()});
 }else{const res=await fetcher(u,{cache:'no-store',credentials:'same-origin'});if(!res.ok)throw Error('missing local asset');b=await res.arrayBuffer()}
 if(!(b instanceof ArrayBuffer)||!b.byteLength||!cryptoAPI?.subtle)throw Error('asset bytes/digest unavailable');
 const hash=Array.from(new Uint8Array(await cryptoAPI.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
 if(hash!==pin)throw Error('asset hash mismatch '+relative);return b;
}
