/* BASAIR P92 secure local WebView update receiver — 2026-11-06.
 * Only signed, SHA-256 validated small web resources; no APK / DEX / native update.
 * Owner confirmation is required to stage. Uses A/B slots and crash-loop rollback.
 */
(function () {
  'use strict';
  var ROOT='basair:p92:', VERSION=691, MAX_BYTES=1024*1024, MAX_RESOURCE=524288;
  var PIN=window.BASAIR_P92_PUBLIC_KEY_SPKI_B64||'';
  var DEFAULT_URL=window.BASAIR_P92_DEFAULT_MANIFEST_URL||'https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p92/owner-qa-001/release.json';
  var keys={current:ROOT+'active',previous:ROOT+'previous',stage:ROOT+'stage',trial:ROOT+'trial',seq:ROOT+'seq',previousSeq:ROOT+'previous-seq',url:ROOT+'url'};
  var ui={};
  function read(k){try{return localStorage.getItem(k)||'';}catch(e){return '';}}
  function put(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
  function drop(k){try{localStorage.removeItem(k);}catch(e){}}
  function b64bin(s){var raw=atob(s),out=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out;}
  function b64utf8(s){return new TextDecoder('utf-8',{fatal:true}).decode(b64bin(s));}
  function hex(ab){return Array.from(new Uint8Array(ab)).map(function(b){return ('0'+b.toString(16)).slice(-2);}).join('');}
  function cryptoReady(){return !!(window.crypto&&crypto.subtle&&PIN);}
  async function verify(bytes,signature){
    if(!cryptoReady())throw Error('التحقق التشفيري غير متاح في WebView');
    var key=await crypto.subtle.importKey('spki',b64bin(PIN),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    if(!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64bin(signature),bytes)))throw Error('توقيع غير صحيح');
  }
  function checkEnvelope(e){
    if(!e||typeof e!=='object'||typeof e.payload!=='string'||typeof e.signature!=='string'||e.payload.length>20000||e.signature.length>2000)throw Error('غلاف تحديث غير صالح');
  }
  async function parseSignedEnvelope(envelope){
    checkEnvelope(envelope);
    var bytes=b64bin(envelope.payload);await verify(bytes,envelope.signature);
    var manifest=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    if(!manifest||manifest.schema!==1||manifest.channel!=='owner-qa'||!Number.isSafeInteger(manifest.sequence)||manifest.sequence<1||!Number.isInteger(manifest.minAppVersion)||manifest.minAppVersion<1||manifest.minAppVersion>VERSION||manifest.sequence>9999999)throw Error('بيانات إصدار غير متوافقة');
    if(!/^[A-Za-z0-9._-]{1,50}$/.test(manifest.id||'')||!(manifest.assets instanceof Array)||manifest.assets.length>8)throw Error('قائمة ملفات غير صالحة');
    var size=0,seen={};
    manifest.assets.forEach(function(a){
      if(!a||!/^[a-z0-9][a-z0-9._-]{0,80}\.(js|css)$/i.test(a.path||'')||seen[a.path]||!['js','css'].includes(a.kind)||!/^[0-9a-f]{64}$/.test(a.sha256||'')||!Number.isInteger(a.size)||a.size<0||a.size>MAX_RESOURCE)throw Error('مورد غير مصرح به');
      if(a.path.slice(-3)!=='.js'&&a.kind==='js')throw Error('امتداد غير صالح');
      if(a.path.slice(-4)!=='.css'&&a.kind==='css')throw Error('امتداد غير صالح');
      seen[a.path]=1;size+=a.size;
    });
    if(size>MAX_BYTES)throw Error('حزمة أكبر من المسموح');
    await requireTilawaOwnerApproval(manifest);
    return manifest;
  }

  /* P117 / QA050 owner lock: frozen, owner-accepted Tilawa OTA resource hashes.
   * Protected section remains readable. To mutate ANY of these resources,
   * a separate owner-approval signature is required in the RSA-signed OTA manifest.
   * The passphrase and private signing key are NEVER embedded here. */
  var TILAWA_FROZEN_ASSETS=Object.freeze([{"path":"p93-original-return.css","kind":"css","size":2772,"sha256":"ea3616639e38313c912acd45b583257716ca5052b643a1fafc9a6945e808da33"},{"path":"p932-uthmani-hold.css","kind":"css","size":954,"sha256":"ec4d36b0fb05832f75d850655e02c0f817b6afb643fb1abecd89f1adfa880cb8"},{"path":"p935-night-notices.css","kind":"css","size":3203,"sha256":"c9203c0e04637e08aa02ee049dc94be85cf9dffc668f364bd6434a240fed86fe"},{"path":"p98-qa033-tilawa-home-with-qa032.css","kind":"css","size":53190,"sha256":"29bc8b19518da0d8a0f8db930ab49bd383216257967c2f3f0a21b00f6b319d1d"},{"path":"p93-original-return.js","kind":"js","size":1004,"sha256":"e2009a464188b35226dd3e81df6dc86af9d11eb1777a7820b9dacf16542295ac"},{"path":"p961-uthmani-hold-safe.js","kind":"js","size":3542,"sha256":"226e29f0c981b2c27e955c829d0045e0badfd3574c9d21394f488a823dbf4e27"},{"path":"p935-night-notices.js","kind":"js","size":8806,"sha256":"55d1c95acae7947ff4fdd042e06408ad89e4ee5a721469aeaf44443e4b33daee"},{"path":"p116-qa050-qa045-with-print-zoom-smart-follow.js","kind":"js","size":231351,"sha256":"42f91b09f46182561dbf68138d937b3f13764dc9396e29598d423284f971d8fe"}]);
  var TILAWA_APPROVAL_PUB='E5w/6ZiOP+TAolg6STpmeDl0Yo2A/NPHhcqhCo5pitk=';
  function b64clean(b){return b.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
  async function sha256of(s){return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));}
  async function requireTilawaOwnerApproval(manifest){
    var unchanged=manifest.assets.length===TILAWA_FROZEN_ASSETS.length&&manifest.assets.every(function(a,i){
      var f=TILAWA_FROZEN_ASSETS[i];return a.path===f.path&&a.kind===f.kind&&a.size===f.size&&a.sha256===f.sha256;
    });
    if(unchanged)return;
    var p=manifest.tilawaApproval;
    if(!p||p.schema!==1||p.algorithm!=='Ed25519'||!Number.isInteger(p.sequence)||p.sequence!==manifest.sequence||
       typeof p.assetsSha256!=='string'||!/^[a-f0-9]{64}$/.test(p.assetsSha256)||
       typeof p.expiresAt!=='string'||typeof p.signature!=='string'||p.signature.length>256){
      throw Error('قسم التلاوة مقفل: يلزم توقيع موافقة المالك الخاص بالتلاوة');
    }
    var expiry=Date.parse(p.expiresAt);
    if(!Number.isFinite(expiry)||expiry<Date.now()||expiry>Date.now()+7*86400000){
      throw Error('انتهت صلاحية موافقة المالك على تعديل التلاوة');
    }
    var actual=await sha256of(JSON.stringify(manifest.assets));
    if(actual!==p.assetsSha256)throw Error('موافقة التلاوة لا تطابق ملفات التحديث');
    var proof='basair-tilawa-apk-unlock-v1\n'+manifest.sequence+'\n'+actual+'\n'+p.expiresAt;
    try{
      var key=await crypto.subtle.importKey('raw',b64bin(TILAWA_APPROVAL_PUB),{name:'Ed25519'},false,['verify']);
      if(!(await crypto.subtle.verify({name:'Ed25519'},key,b64bin(p.signature),new TextEncoder().encode(proof))))throw Error('رفض التوقيع');
    }catch(e){throw Error('توقيع قفل التلاوة غير معتمد أو غير مدعوم على هذا الهاتف');}
  }
  function qa050Frozen(m){return m&&m.sequence===50&&m.assets&&m.assets.length===TILAWA_FROZEN_ASSETS.length&&m.assets.every(function(a,i){
    var f=TILAWA_FROZEN_ASSETS[i];return a.path===f.path&&a.kind===f.kind&&a.size===f.size&&a.sha256===f.sha256;
  });}

  function sourceUrl(){return read(keys.url)||DEFAULT_URL;}
  function safeUrl(s){
    var u=new URL(s);
    if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))throw Error('يتطلب تحديث HTTPS');
    if(u.username||u.password||u.hash)throw Error('عنوان غير صالح');
    return u;
  }
  async function readJson(url){var ctrl=new AbortController(),t=setTimeout(function(){ctrl.abort();},12000);try{
    var response=await fetch(url,{cache:'no-store',mode:'cors',credentials:'omit',redirect:'error',signal:ctrl.signal});
    if(!response.ok)throw Error('الخادم '+response.status);
    var txt=await response.text();if(txt.length>30000)throw Error('استجابة كبيرة');return JSON.parse(txt);
  }finally{clearTimeout(t);}}
  async function fetchText(url,limit){var ctrl=new AbortController(),t=setTimeout(function(){ctrl.abort();},18000);try{
    var response=await fetch(url,{cache:'no-store',mode:'cors',credentials:'omit',redirect:'error',signal:ctrl.signal});
    if(!response.ok)throw Error('المورد '+response.status);
    var buf=await response.arrayBuffer();if(buf.byteLength>limit)throw Error('تجاوز الحجم');return buf;
  }finally{clearTimeout(t);}}
  function notify(txt){if(ui.status)ui.status.textContent=txt;}
  async function getLatest(){
    var src=sourceUrl();if(!src)throw Error('لم يُربط عنوان خادم التحديثات بعد');
    var url=safeUrl(src);var envelope=await readJson(url.href),manifest=await parseSignedEnvelope(envelope);
    var previous=Number(read(keys.seq)||'0');
    if(manifest.sequence<=previous)return {newer:false,manifest:manifest,src:url,envelope:envelope};
    return {newer:true,manifest:manifest,src:url,envelope:envelope};
  }
  async function downloadRelease(item){
    var bundle={envelope:item.envelope,files:{},downloadedAt:new Date().toISOString()},list=item.manifest.assets;
    var sum=0;
    for(var i=0;i<list.length;i++){
      var a=list[i],url=new URL(a.path,item.src);if(url.origin!==item.src.origin)throw Error('مصدر غير مصرح به');
      var buf=await fetchText(url.href,MAX_RESOURCE);
      if(buf.byteLength!==a.size||hex(await crypto.subtle.digest('SHA-256',buf))!==a.sha256)throw Error('عدم تطابق SHA256 للملف: '+a.path);
      var content=new TextDecoder('utf-8',{fatal:true}).decode(buf);bundle.files[a.path]=content;sum+=buf.byteLength;
      notify('تنزيل: '+Math.round(sum/Math.max(1,list.reduce(function(n,v){return n+v.size;},0))*100)+'%');
    }
    if(!put(keys.stage,JSON.stringify(bundle)))throw Error('تعذر حفظ التحديث محليًا');
    return bundle;
  }
  async function validateStored(bundle){
    if(!bundle||typeof bundle!=='object'||typeof bundle.files!=='object')throw Error('حزمة تخزين غير صالحة');
    var m=await parseSignedEnvelope(bundle.envelope),total=0;
    for(var i=0;i<m.assets.length;i++){
      var a=m.assets[i],s=bundle.files[a.path];if(typeof s!=='string')throw Error('ملف غير موجود');
      var bytes=new TextEncoder().encode(s);if(bytes.length!==a.size||hex(await crypto.subtle.digest('SHA-256',bytes))!==a.sha256)throw Error('بصمة محلية غير صحيحة');total+=bytes.length;
    }
    if(total>MAX_BYTES)throw Error('حجم غير متوافق');return m;
  }
  function addStyle(css){var style=document.createElement('style');style.dataset.p92Resource='css';style.textContent=css;document.head.appendChild(style);}
  function addScript(src){var sc=document.createElement('script');sc.dataset.p92Resource='js';sc.textContent='try{\n'+src+'\n}catch(__p92e){window.dispatchEvent(new CustomEvent("basair-p92-runtime-error",{detail:String(__p92e)}));}';document.body.appendChild(sc);}
  async function activate(bundle){
    var manifest=await validateStored(bundle);
    manifest.assets.filter(function(a){return a.kind==='css';}).forEach(function(a){addStyle(bundle.files[a.path]);});
    manifest.assets.filter(function(a){return a.kind==='js';}).forEach(function(a){addScript(bundle.files[a.path]);});
    window.BasairP92.activeSequence=manifest.sequence;
  }
  function rollback(reason){
    var prev=read(keys.previous);if(prev)put(keys.current,prev);else drop(keys.current);
    put(keys.seq,read(keys.previousSeq)||'0');drop(keys.trial);drop(keys.stage);notify('تم الرجوع للحزمة السابقة: '+reason);
  }
  async function startup(){
    if(!cryptoReady())return;
    if(read(keys.trial)==='running'){rollback('لم يكتمل التشغيل السابق');}
    var raw=read(keys.current);if(!raw)return;
    try{
      var bundle=JSON.parse(raw);await activate(bundle);
      if(read(keys.trial)==='pending'){
        put(keys.trial,'running');
        var failed=false;window.addEventListener('basair-p92-runtime-error',function(){failed=true;rollback('خطأ تشغيل');},{once:true});
        setTimeout(function(){if(!failed){drop(keys.trial);notify('اكتمل تفعيل التحديث بنجاح');}},12000);
      }
    }catch(err){rollback(String(err));}
  }

  async function bootstrapQa050WhenNeeded(){
    if(read(keys.current)||!cryptoReady())return;
    try{
      var info=await getLatest();
      // Never auto-install a future release without owner action. Only our QA050 baseline.
      if(!qa050Frozen(info.manifest))return;
      var bundle=await downloadRelease(info);await validateStored(bundle);
      if(!put(keys.current,JSON.stringify(bundle)))return;
      put(keys.seq,'50');drop(keys.stage);drop(keys.trial);
      await activate(bundle);
      if(ui.status)notify('تم تثبيت QA-050 المحمي من الحزمة الموقعة.');
    }catch(e){/* First offline boot remains fully readable as V690; retry on next launch. */}
  }

  function modal(){
    if(ui.dialog){ui.dialog.hidden=false;refresh();return;}
    var bg=document.createElement('div');bg.id='basairP92Dialog';bg.dir='rtl';
    bg.innerHTML='<div class="p92-panel" role="dialog" aria-modal="true" aria-label="تحديثات بصائر القرآن"><div class="p92-head"><b>تحديثات بصائر القرآن</b><button type="button" id="p92Close" aria-label="إغلاق">×</button></div><p id="p92Status">فحص حالة التحديثات</p><div class="p92-actions"><button id="p92Check" type="button">فحص التحديث</button><button id="p92Apply" type="button" disabled>تنزيل وتفعيل</button><button id="p92Rollback" type="button">رجوع</button></div><section class="p92-server-config" aria-label="إعداد رابط التحديثات"><label for="p92Endpoint">رابط خادم التحديثات (المالك)</label><input type="url" id="p92Endpoint" dir="ltr" placeholder="https://.../release.json" autocomplete="off" inputmode="url"><button id="p92Set" type="button">حفظ الرابط</button></section><small>تُقبل الملفات الموقّعة من المالك فقط. تُحفظ نسخة سابقة للرجوع، ولا يُحدَّث APK من هنا.</small></div>';
    document.body.appendChild(bg);ui.dialog=bg;ui.status=bg.querySelector('#p92Status');ui.apply=bg.querySelector('#p92Apply');ui.pending=null;
    bg.querySelector('#p92Endpoint').value=sourceUrl();
    bg.querySelector('#p92Close').onclick=function(){bg.hidden=true;};
    bg.querySelector('.p92-panel small').textContent += ' | قفل التلاوة QA-050: تعديل الملفات محظور دون موافقة المالك الموقّعة.';
    bg.onclick=function(e){if(e.target===bg)bg.hidden=true;};
    bg.querySelector('#p92Set').onclick=function(){
      try{var u=bg.querySelector('#p92Endpoint').value.trim();if(u)safeUrl(u);if(!put(keys.url,u))throw Error('تعذر حفظ الرابط محليًا');notify(u?'تم حفظ رابط الخادم':'تم استعادة رابط الخادم الافتراضي');}catch(e){notify(String(e.message||e));}
    };
    bg.querySelector('#p92Check').onclick=async function(){notify('جارٍ التحقق...');ui.apply.disabled=true;try{
      var x=await getLatest();ui.pending=x;notify(x.newer?'تحديث متاح: '+x.manifest.id+' — '+(x.manifest.title||'إصلاح معتمد'):'لا يوجد تحديث أحدث');ui.apply.disabled=!x.newer;
    }catch(e){notify('تعذر الفحص: '+e.message);}};
    bg.querySelector('#p92Apply').onclick=async function(){if(!ui.pending||!ui.pending.newer)return;
      ui.apply.disabled=true;try{
        var x=ui.pending,latest=await downloadRelease(x);await validateStored(latest);
        var old=read(keys.current);put(keys.previousSeq,read(keys.seq)||'0');if(old)put(keys.previous,old);else drop(keys.previous);
        if(!put(keys.current,JSON.stringify(latest)))throw Error('تعذر تفعيل الحزمة');
        put(keys.seq,String(x.manifest.sequence));put(keys.trial,'pending');drop(keys.stage);
        notify('تم التحميل والتحقق. أعد فتح التطبيق لتفعيل الإصلاح.');
      }catch(e){drop(keys.stage);notify('فشل التحديث: '+e.message);}
    };
    bg.querySelector('#p92Rollback').onclick=function(){rollback('بطلب المالك');notify('تم الرجوع. أعد فتح التطبيق.');};
    refresh();
  }
  function refresh(){if(ui.status)notify('الإصدار الأساسي V690 | الإصلاح النشط: '+(window.BasairP92.activeSequence||'لا يوجد'));}
  function notifyAvailable(info){
    if(document.getElementById('p92UpdateNotice'))return;
    var el=document.createElement('div');el.id='p92UpdateNotice';el.dir='rtl';
    window.dispatchEvent(new CustomEvent('basair:p92-notice',{detail:{id:info.manifest.id,title:'تحديث معتمد: '+(info.manifest.title||info.manifest.id)}}));
    return;
    var label=document.createElement('span');label.textContent='تحديث معتمد: '+(info.manifest.title||info.manifest.id);
    var b=document.createElement('button');b.type='button';b.textContent='عرض التحديث';b.onclick=function(){el.remove();modal();};
    var close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','إغلاق إشعار التحديث');close.onclick=function(){el.remove();};
    el.appendChild(label);el.appendChild(b);el.appendChild(close);document.body.appendChild(el);
  }
  async function autoCheck(){
    if(!sourceUrl()||!cryptoReady())return;
    try{var info=await getLatest();if(info.newer)notifyAvailable(info);}catch(e){/* offline mode: never block reading */}
  }
  function installUi(){
    var menu=document.getElementById('bqP26Menu');if(menu&&!document.getElementById('p92MenuButton')){
      var b=document.createElement('button');b.id='p92MenuButton';b.type='button';b.textContent='تحديثات التطبيق';b.onclick=function(e){e.preventDefault();e.stopPropagation();modal();};menu.appendChild(b);
    }
  }
  var css=document.createElement('style');css.textContent='#p92UpdateNotice{position:fixed;z-index:2147483300;top:75px;right:8px;left:8px;border:1px solid #85ab93;border-radius:10px;background:#eef8ef;color:#1d5037;box-shadow:0 4px 12px #0002;padding:8px;font:13px system-ui,sans-serif;display:flex;gap:7px;align-items:center;flex-wrap:wrap}#p92UpdateNotice span{flex:1;min-width:150px}#p92UpdateNotice button{border:0;border-radius:7px;padding:7px;background:#237454;color:#fff}#basairP92Dialog{position:fixed;inset:0;z-index:2147483400;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:15px}#basairP92Dialog[hidden]{display:none!important}.p92-panel{background:#fff;color:#203a32;border-radius:16px;padding:18px;max-width:460px;width:100%;box-shadow:0 10px 40px #0005;font:15px system-ui,sans-serif;max-height:84vh;overflow:auto}.p92-head{display:flex;justify-content:space-between;align-items:center;font-size:17px}.p92-head button{font-size:26px;background:transparent;border:0;cursor:pointer;color:#284f40}.p92-actions{display:flex;gap:7px;flex-wrap:wrap}.p92-actions button,.p92-panel .p92-server-config button{border:0;border-radius:9px;padding:9px;background:#257456;color:white}.p92-actions button:disabled{opacity:.5}.p92-panel .p92-server-config{margin-top:16px;display:block}.p92-panel .p92-server-config label{display:block;font-weight:700;margin-bottom:6px}.p92-panel input{box-sizing:border-box;width:100%;padding:8px;margin:8px 0;border:1px solid #a7b9a9;border-radius:8px}.p92-panel small{display:block;margin-top:14px;color:#557064}';document.head.appendChild(css);
  window.BasairP92={open:modal,check:getLatest,ready:cryptoReady(),activeSequence:0,baseVersion:VERSION,tilawaLock:'QA050',tilawaProtected:true};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installUi);else installUi();
  startup().then(function(){setTimeout(bootstrapQa050WhenNeeded,700);});
  // P424: frozen QA050 bootstrap/runtime remains; all new update polling
  // belongs exclusively to the comprehensive signed module receiver.
})();
