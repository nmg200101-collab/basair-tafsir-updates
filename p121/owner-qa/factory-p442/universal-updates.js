/* BASAIR P122 — signed dual-delivery OTA: notify/manual or automatic/on-next-start.
   Separate from frozen P92/QA050. Signed module bundles only; no APK/DEX/native replacement.
   No key/password/private credential is included. */
(function () {
  'use strict';
  if (window.BasairUniversalOTA) return;
  var NS = 'basair:p121:universal:', APP = 'app.basair.qurv2', APP_VERSION = 720;
  var PUB = 'MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAyXkxNwLNb5VBj2+tMN6/LEj7JyAQ+jyuaxPajj6iAoItN2JLqyu9JBVsesMkQLxwv78MtDJFH1dX+ZAAFNw0Q2d5CBxlhz06kugb7aTQaXcKIPXHAZ7jyo+uH95vWT1uhQqRTH8nAXjq6Z/rxJQJLZ72MYR8NapMTmZys4qlhwCXo6AyB0yBhzpAiMERAy3OIUH4lUXz+EDKnMhpBDPLzwkGAT8pfJ/TFA/wX1ld0Pn16zzUMEXOR3kAbKa3N0bJqs6B+Hlvrd2QwYt2PNDEFdvLKx5R1unkNGWVb8ky/Hs6DW137ONjY5w3luJPpV/sdtRZSOPQwKit6fLbSSCCEICY9BxELcAB4NrA1QTjS6qsA6KPrmhB6+70wnaFgsYdr3mev3bafWFS4mFpKu4WmklQFTZSGCDwfBoQnw3ruAa3sdyURV++0N1wxlT9qVO+VSFNLLrPOnjbYSsjBmCwDNfEVXWB1vnxkEGtDeeW3X29AYOCPQ8/QoXELBdAOa5lAgMBAAE=';
  var OWNER_ED25519 = 'E5w/6ZiOP+TAolg6STpmeDl0Yo2A/NPHhcqhCo5pitk=';
  var ORIGIN = 'https://raw.githubusercontent.com';
  var ROOT = '/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/';
  var MANIFEST_URL = ORIGIN + ROOT + 'release.json';
  // A cumulative feed may include independent modules, not just TILAWA.
  // Bound per-file, per-module, total and signed-envelope sizes separately.
  var MAX_FILE = 8 * 1024 * 1024, MAX_TOTAL = 64 * 1024 * 1024,
      MAX_FILES = 256, MAX_MODULE_FILES = 128, MAX_PAYLOAD = 192 * 1024,
      MAX_ENVELOPE = 280 * 1024;
  var MODULES = ['home','tafsir','tilawa','hifz','library','reciters','downloads','settings','navigation','shared','updates','search','memorization','design'];
  var PROTECTED = ['tilawa','shared','navigation','reciters','updates']; // includes the signed update UI itself
  var LABELS = {home:'الرئيسية',tafsir:'التفسير',tilawa:'التلاوة',hifz:'الحفظ والتسميع',
    library:'المكتبة',reciters:'القراء',downloads:'التنزيلات',settings:'الإعدادات',
    navigation:'التنقل',shared:'الوظائف المشتركة',updates:'التحديثات',search:'البحث',
    memorization:'الحفظ',design:'التصميم'};
  function sectionNames(rows){return [...new Set((rows||[]).map(function(x){return LABELS[x.id]||x.id;}))].join('، ');}
  function byteLabel(n){return n<1024?'أقل من 1 كيلوبايت':n<1024*1024?Math.ceil(n/1024)+' كيلوبايت':(n/1024/1024).toFixed(1)+' ميجابايت';}
  function availableBytes(state,mods){return mods.reduce(function(total,mod){
    var old=state.active[mod.id],known=new Map((old?.assets||[]).map(x=>[x.path,x]));
    return total+mod.assets.reduce(function(n,a){
      var prior=known.get(a.path),b=old?.files?.[a.path];
      return n+(prior?.sha256===a.sha256&&b instanceof ArrayBuffer&&b.byteLength===a.size?0:a.size);
    },0);
  },0);}
  var cssNodes = [], blobUrls = [], ui = { status:null, progress:null, apply:null };
  var dbPromise, manualApplyWanted=false, updateTimer=0, updateBackoff=2500, retainedProgress='', cancelledByPreference=false, transferController=null, reloadWanted=0, reloadTimer=0, checkPromise = null, installPromise = null, pendingNotice = null, dismissedSequence = 0, events = [];
  var encoder = new TextEncoder(), decoder = new TextDecoder('utf-8',{fatal:true});
  function report(message) { events.push({at:new Date().toISOString(),message:message}); if(events.length>30)events.shift(); if(ui.status)ui.status.textContent=message; }
  function decode64(s) { var raw=atob(s), out=new Uint8Array(raw.length); for(var i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i); return out; }
  function shaHex(data) { return crypto.subtle.digest('SHA-256',data).then(function(buf){return Array.from(new Uint8Array(buf)).map(function(x){return x.toString(16).padStart(2,'0');}).join('');}); }
  function requireCrypto() { if(!window.crypto||!crypto.subtle||!window.indexedDB) throw Error('التخزين الآمن أو التحقق الرقمي غير متاح'); }
  function sameOriginLink(raw, prefix) { var u=new URL(raw); if(u.protocol!=='https:'||u.origin!==ORIGIN||!u.pathname.startsWith(prefix)||u.search||u.hash||u.username||u.password)throw Error('عنوان مصدر غير معتمد'); return u.href; }
  /* P441: drop a stale IndexedDB connection without deleting data.
     Retry only a synchronous transaction-open failure: no read or write was
     initiated, so an in-flight commit must never be replayed. */
  function openDB(){
    if(dbPromise)return dbPromise;
    var pending=new Promise(function(resolve,reject){
      var req=indexedDB.open(NS+'db',1);
      req.onupgradeneeded=function(){if(!req.result.objectStoreNames.contains('meta'))req.result.createObjectStore('meta');};
      req.onsuccess=function(){
        var db=req.result;
        db.onclose=function(){if(dbPromise===pending)dbPromise=null;};
        db.onversionchange=function(){if(dbPromise===pending)dbPromise=null;db.close();};
        resolve(db);
      };
      req.onerror=function(){if(dbPromise===pending)dbPromise=null;reject(req.error||Error('تعذر فتح قاعدة التحديثات'));};
    });
    dbPromise=pending;return pending;
  }
  async function beginMetaTransaction(mode){
    var pending=openDB(),db=await pending;
    try{return db.transaction('meta',mode);}
    catch(e){
      if(e?.name!=='InvalidStateError')throw e;
      if(dbPromise===pending)dbPromise=null;
      var reopened=await openDB();
      return reopened.transaction('meta',mode);
    }
  }
  function readState(){return beginMetaTransaction('readonly').then(function(tx){return new Promise(function(resolve,reject){var r=tx.objectStore('meta').get('state');r.onsuccess=function(){resolve(r.result||{active:{},previous:null,trial:null,highestSequence:0});};r.onerror=function(){reject(r.error);};});});}
  function writeState(state){return beginMetaTransaction('readwrite').then(function(tx){return new Promise(function(resolve,reject){tx.objectStore('meta').put(state,'state');tx.oncomplete=function(){resolve(state);};tx.onerror=function(){reject(tx.error||Error('تعذر حفظ الحالة'));};tx.onabort=function(){reject(tx.error||Error('تم إلغاء التخزين'));};});});}
  function checkpoint(key,value){
    var writing=arguments.length===2;
    return beginMetaTransaction(writing?'readwrite':'readonly').then(function(tx){return new Promise(function(resolve,reject){
      var store=tx.objectStore('meta');
      var req=writing?(value==null?store.delete(key):store.put(value,key)):store.get(key);
      tx.oncomplete=function(){resolve(writing?value:req.result);};
      tx.onabort=tx.onerror=function(){reject(tx.error||req.error||Error('تعذر حفظ تقدم التنزيل'));};
    });});
  }
  function updateMode(){try{return localStorage.getItem(NS+'user-mode')==='automatic'?'automatic':'manual';}catch(e){return 'manual';}}
  function saveMode(value){
    if(!['manual','automatic'].includes(value))return;
    localStorage.setItem(NS+'user-mode',value);
    if(value==='manual'&&transferController?.automatic){cancelledByPreference=true;transferController.ctrl?.abort();}
    report(value==='automatic'?'التحديث التلقائي مفعّل':'التحديث اليدوي مفعّل');
    queuePoll(0);
  }
  function strictKeys(m, expected){return Object.keys(m).every(function(x){return expected.indexOf(x)>=0;});}
  async function verifyEnvelope(envelope){
    requireCrypto();
    if(!envelope||typeof envelope.payload!=='string'||typeof envelope.signature!=='string'||envelope.payload.length>Math.ceil(MAX_PAYLOAD*4/3)+4||envelope.signature.length>1000)throw Error('غلاف غير صالح');
    var payload=decode64(envelope.payload), signed=decode64(envelope.signature);
    if(payload.length>MAX_PAYLOAD||signed.length!==384)throw Error('بيانات التوقيع غير صالحة');
    var pub=await crypto.subtle.importKey('spki',decode64(PUB),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    if(!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5',pub,signed,payload)))throw Error('رفض التوقيع الرقمي للتحديث');
    var m=JSON.parse(decoder.decode(payload));
    if(!m||m.schema!=='basair-universal-ota-v1'||m.channel!=='owner-qa'||m.applicationId!==APP||!Number.isSafeInteger(m.sequence)||m.sequence<1||m.sequence>9999999||!Number.isInteger(m.minAppVersion)||m.minAppVersion<693||typeof m.id!=='string'||!/^[a-zA-Z0-9-]{1,70}$/.test(m.id)||!Array.isArray(m.modules)||m.modules.length>MODULES.length)throw Error('البيان غير متوافق مع إصدار التطبيق');
    if(typeof m.issuedAt!=='string'||typeof m.expiresAt!=='string'||Date.parse(m.issuedAt)>Date.now()+300000||Date.parse(m.expiresAt)<Date.now()||Date.parse(m.expiresAt)>Date.now()+366*86400000)throw Error('بيان منتهي أو غير صحيح التاريخ');
    // A real update must declare its delivery policy INSIDE the signed RSA payload.
    // Old P121's single no-op bootstrap remains compatible; older APK V693 rejects
    // functional P122 releases because minAppVersion must be 694 or greater.
    if(m.modules.length&&(!['notify','automatic'].includes(m.deliveryMode)||m.minAppVersion<694))throw Error('نوع تسليم التحديث غير موقّع أو لا يناسب الإصدار');
    if(m.deliveryMode!==undefined&&!['notify','automatic'].includes(m.deliveryMode))throw Error('نوع تحديث غير معروف');

    var seenModules={}, seenPaths={}, total=0,count=0;
    for(var mod of m.modules){
      if(!mod||MODULES.indexOf(mod.id)<0||seenModules[mod.id]||!Number.isSafeInteger(mod.version)||mod.version<1||!Array.isArray(mod.assets)||mod.assets.length>MAX_MODULE_FILES)throw Error('وحدة تحديث غير صالحة');
      seenModules[mod.id]=true;
      for(var asset of mod.assets){
        if(!asset||typeof asset.path!=='string'||!new RegExp('^modules/'+mod.id+'/[a-zA-Z0-9][a-zA-Z0-9._/-]{0,160}\\.(js|css|json|html|svg|png|jpg|jpeg|webp|woff2)$').test(asset.path)||asset.path.includes('..')||seenPaths[asset.path]||!['js','css','json','html','svg','png','jpg','jpeg','webp','woff2'].includes(asset.kind)||!asset.path.endsWith('.'+asset.kind)||!/^[0-9a-f]{64}$/.test(asset.sha256||'')||!Number.isInteger(asset.size)||asset.size<0||asset.size>MAX_FILE)throw Error('ملف تحديث غير صالح');
        seenPaths[asset.path]=true;total+=asset.size;count++;
      }
    }
    if(total>MAX_TOTAL||count>MAX_FILES)throw Error('حزمة أكبر من المسموح');
    await verifyProtected(m);
    // The version comes from the validated RSA/owner envelope. Never offer
    // installation of an unverified APK or bypass native compatibility.
    if(m.minAppVersion>APP_VERSION){
      var required=Error('يتطلب هذا التحديث إصدار التطبيق V'+m.minAppVersion+' أو أحدث. حدّث التطبيق من مصدر الإصدار الرسمي أولًا.');
      required.code='requires-app';required.requiredVersion=m.minAppVersion;throw required;
    }
    return m;
  }
  async function verifyProtected(m){
    var locked=m.modules.filter(function(x){return PROTECTED.includes(x.id);});
    if(!locked.length)return;
    var a=m.ownerApproval;
    if(!a||a.schema!==1||a.algorithm!=='Ed25519'||a.sequence!==m.sequence||typeof a.expiresAt!=='string'||!/^[a-f0-9]{64}$/.test(a.modulesSha256||'')||typeof a.signature!=='string')throw Error('هذا التحديث يمس قسمًا محميًا ويحتاج موافقة المالك المستقلة');
    var validUntil=Date.parse(a.expiresAt);
    if(!Number.isFinite(validUntil)||validUntil<Date.now()||validUntil>Date.now()+7*86400000)throw Error('موافقة المالك منتهية');
    var canonical=JSON.stringify(locked);
    if((await shaHex(encoder.encode(canonical)))!==a.modulesSha256)throw Error('موافقة المالك لا تطابق الملفات المحمية');
    var proof='basair-universal-protected-v1\n'+APP+'\n'+m.sequence+'\n'+a.modulesSha256+'\n'+a.expiresAt;
    try{
      var pub=await crypto.subtle.importKey('raw',decode64(OWNER_ED25519),{name:'Ed25519'},false,['verify']);
      if(!(await crypto.subtle.verify('Ed25519',pub,decode64(a.signature),encoder.encode(proof))))throw Error('رفض توقيع المالك');
    }catch(err){throw Error('توقيع موافقة القسم المحمي غير صالح: '+err.message);}
  }
  function fetchSafe(url,limit,timeout){return new Promise(async function(resolve,reject){var ctrl=new AbortController(), t=setTimeout(function(){ctrl.abort();},timeout);try{var res=await fetch(url,{mode:'cors',cache:'no-store',credentials:'omit',redirect:'error',signal:ctrl.signal});if(!res.ok)throw Error('خطأ HTTP '+res.status);var buf=await res.arrayBuffer();if(buf.byteLength>limit)throw Error('حجم الملف أكبر من الحد');resolve(buf);}catch(e){reject(e);}finally{clearTimeout(t);}});}
  async function check(){
    if(checkPromise)return checkPromise;
    checkPromise=(async function(){
      var raw=await fetchSafe(sameOriginLink(MANIFEST_URL,ROOT),MAX_ENVELOPE,15000);
      var env=JSON.parse(decoder.decode(raw));var manifest=await verifyEnvelope(env);
      if(window.__BASAIR_FACTORY_START__) await window.__BASAIR_FACTORY_START__;
      var current=await readState();var changes=manifest.modules.filter(function(x){return !current.active[x.id]||x.version>current.active[x.id].version;});
      return {envelope:env,manifest:manifest,changes:changes,downloadBytes:availableBytes(current,changes),installedSequence:current.highestSequence,newer:manifest.sequence>current.highestSequence&&changes.length>0};
    })();try{return await checkPromise;}finally{checkPromise=null;}
  }
  function notifyProgress(done,total){
    var pct=Math.min(100,Math.floor(100*done/Math.max(1,total)))+'%';
    retainedProgress='تجهيز الملفات: '+pct;
    if(ui.progress)ui.progress.textContent=retainedProgress;
    if(ui.bannerProgress)ui.bannerProgress.textContent=retainedProgress;
  }
  function transferError(message,retry){var e=Error(message);e.retryable=retry===true;return e;}
  async function fetchAsset(url,asset,part,onSave){
    const STEP=128*1024, ctrl=new AbortController();
    let chunks=part?.chunks||[],have=part?.bytes||0, initial=have;
    if(!Array.isArray(chunks)||!Number.isSafeInteger(have)||have<0||have>asset.size||
       chunks.some(x=>!(x instanceof ArrayBuffer))||chunks.reduce((n,x)=>n+x.byteLength,0)!==have){
      chunks=[];have=0;initial=0;
    }
    const save=()=>onSave({chunks:chunks.slice(),bytes:have});
    if(have===asset.size)return new Blob(chunks).arrayBuffer();
    transferController.ctrl=ctrl;
    const add=async data=>{if(!data.byteLength)return;chunks.push(data.slice().buffer);have+=data.byteLength;await save();};
    let pr,buf=new Uint8Array(STEP), used=0;
    const flush=async()=>{if(used){const ready=buf.slice(0,used);used=0;await add(ready);}};
    const consume=async piece=>{
      if(!piece.byteLength)return;
      if(have+used+piece.byteLength>asset.size)throw transferError('حجم ملف غير مطابق',false);
      for(let off=0;off<piece.byteLength;){const n=Math.min(STEP-used,piece.byteLength-off);buf.set(piece.subarray(off,off+n),used);off+=n;used+=n;if(used===STEP)await flush();}
    };
    const arm=()=>{clearTimeout(pr);pr=setTimeout(()=>ctrl.abort(),20000);};
    try{
      if(cancelledByPreference)throw transferError('تم إيقاف التنزيل التلقائي',false);
      arm();
      const res=await fetch(url,{mode:'cors',cache:'no-store',credentials:'omit',redirect:'error',signal:ctrl.signal,headers:initial?{Range:'bytes='+initial+'-'}:{}});
      if(!res.ok)throw transferError('خطأ HTTP '+res.status,res.status===408||res.status===425||res.status===429||res.status>=500);
      let skip=0;
      if(res.status===206){
        const range=res.headers.get('Content-Range');
        const m=range?.match(/^bytes (\d+)-(\d+)\/(\d+)$/);
        // Content-Range is not always CORS-exposed. With a signed final digest
        // an exposed range can be verified early; otherwise the length and hash gate it.
        if(range&&(!m||+m[1]!==initial||+m[2]!==asset.size-1||+m[3]!==asset.size))throw transferError('استجابة استئناف غير مطابقة',false);
      } else if(res.status===200){skip=initial;} else {throw transferError('رد تنزيل غير متوقع',false);}
      if(!res.body)throw transferError('تعذر فتح تدفق التنزيل',true);
      const reader=res.body.getReader();
      try{
        while(true){
          arm();const v=await reader.read();if(v.done)break;
          let data=v.value;if(skip){const n=Math.min(skip,data.byteLength);skip-=n;data=data.subarray(n);}
          await consume(data);
        }
      }finally{reader.releaseLock();}
      await flush();
      if(have!==asset.size)throw transferError('انقطع التنزيل قبل اكتماله',true);
      return new Blob(chunks).arrayBuffer();
    }catch(e){
      if(e.retryable!==false&&!cancelledByPreference)await flush();
      if(cancelledByPreference)throw transferError('توقف التحديث التلقائي؛ التقدم محفوظ',false);
      if(e.retryable!==undefined)throw e;
      if(e.name==='TypeError'||e.name==='AbortError')throw transferError('انقطع الاتصال؛ التقدم محفوظ',true);
      throw e;
    }finally{clearTimeout(pr);ctrl.abort();if(transferController)transferController.ctrl=null;}
  }
  async function install(candidate,permission){
    if(installPromise)return installPromise;
    installPromise=(async function(){
    if(window.__BASAIR_FACTORY_START__)await window.__BASAIR_FACTORY_START__;
    var m=await verifyEnvelope(candidate.envelope),state=await readState();
    if(state.trial)throw transferError('يوجد تحديث بانتظار التفعيل',false);
    if(m.sequence<=state.highestSequence)throw transferError('إصدار مكرر أو أقدم',false);
    var changes=m.modules.filter(function(x){return !state.active[x.id]||x.version>state.active[x.id].version;});
    if(!changes.length)return false;
    var total=changes.reduce(function(n,x){return n+x.assets.reduce(function(a,f){return a+f.size;},0);},0),done=0;
    var id=await shaHex(decode64(candidate.envelope.payload)), prev=await checkpoint('transfer');
    if(prev?.id!==id||prev?.sequence!==m.sequence||prev.total!==total)prev={id,sequence:m.sequence,total,done:0,envelope:candidate.envelope,files:{},part:null,manual:false};
    if(permission==='manual'||permission===undefined)prev.manual=true;
    var automatic=!prev.manual;
    if(automatic&&updateMode()!=='automatic')return false;
    await checkpoint('transfer',prev);
    if(automatic&&updateMode()!=='automatic')return false;
    cancelledByPreference=false;transferController={automatic:automatic,ctrl:null};
    notifyProgress(prev.done,total);
    var next=Object.assign({},state.active);
    try{
      for(var mod of changes){
        var files={}, installed=state.active[mod.id],
          installedAssets=new Map((installed?.assets||[]).map(x=>[x.path,x]));
        for(var asset of mod.assets){
          if(cancelledByPreference)throw transferError('توقف التحديث التلقائي؛ التقدم محفوظ',false);
          var url=sameOriginLink(ORIGIN+ROOT+asset.path,ROOT+'modules/'+mod.id+'/');
          var b=prev.files[asset.path];
          var cached=b instanceof ArrayBuffer&&b.byteLength===asset.size&&await shaHex(b)===asset.sha256;
          // Reuse only the immutable same-path bytes whose size and SHA-256
          // match the signed manifest. This avoids redownloading 82 unchanged
          // files of a 93-file module on a weak connection.
          var reused=false, prior=installedAssets.get(asset.path), existing=installed?.files?.[asset.path];
          if(!cached&&prior?.sha256===asset.sha256&&existing instanceof ArrayBuffer&&
            existing.byteLength===asset.size&&await shaHex(existing)===asset.sha256){
            b=existing;cached=true;reused=true;
          }
          if(!cached){
            var saved=prev.part?.path===asset.path?prev.part:null;
            var commit=async p=>{prev.part={path:asset.path,...p};prev.done=done+p.bytes;await checkpoint('transfer',prev);notifyProgress(prev.done,total);};
            try{b=await fetchAsset(url,asset,saved,commit);}catch(e){
              if(e.retryable===false&&!cancelledByPreference){prev.part=null;prev.done=done;await checkpoint('transfer',prev);}
              throw e;
            }
            if(b.byteLength!==asset.size||await shaHex(b)!==asset.sha256){
              prev.part=null;prev.done=done;await checkpoint('transfer',prev);
              if(saved?.bytes&&!cancelledByPreference){b=await fetchAsset(url,asset,null,commit);}
              if(b.byteLength!==asset.size||await shaHex(b)!==asset.sha256){prev.part=null;await checkpoint('transfer',prev);throw transferError('بصمة الملف غير صحيحة: '+asset.path,false);}
            }
          }
          files[asset.path]=b;
          if(!reused)prev.files[asset.path]=b;
          done+=b.byteLength;
          if(prev.part?.path===asset.path)prev.part=null;
          if(!cached||!prev.part){prev.done=done;await checkpoint('transfer',prev);notifyProgress(done,total);}
        }
        next[mod.id]={version:mod.version,assets:mod.assets,files:files};
      }
      // Recheck just before committing; never apply expired or unverified bytes.
      await verifyEnvelope(candidate.envelope);
      if(cancelledByPreference)throw transferError('توقف التحديث التلقائي؛ التقدم محفوظ',false);
      await writeState({active:next,previous:state.active,trial:{status:'pending',seq:m.sequence},highestSequence:m.sequence});
      await checkpoint('transfer',null).catch(function(){});
      pendingNotice=null;ui.pending=null;if(ui.apply){ui.apply.disabled=false;ui.apply.textContent='تطبيق الآن';}refreshInfo();
      report('اكتمل تنزيل التحديث والتحقق منه.');
      reloadWanted=m.sequence;
      showBanner('التحديث جاهز','تم التحقق من الملفات. يطبّق دون حذف بياناتك.',requestApply,'ready-'+m.sequence,'تطبيق');
      if(updateMode()==='automatic')maybeApply();
      return true;
    }finally{transferController=null;}
    })();
    try{return await installPromise;}finally{installPromise=null;}
  }
  function addModuleAsset(module,asset,buffer){
    if(asset.kind==='css'){
      var style=document.createElement('style');style.dataset.basairP121=module;style.textContent=decoder.decode(buffer);document.head.appendChild(style);cssNodes.push(style);return;
    }
    if(asset.kind==='js'){
      var script=document.createElement('script');script.dataset.basairP121=module;
      script.textContent='try{\n'+decoder.decode(buffer)+'\n}catch(__err){window.dispatchEvent(new CustomEvent("basair-p121-module-error",{detail:{module:'+JSON.stringify(module)+',message:String(__err)}}));}';
      document.body.appendChild(script);return;
    }
    // Other signed assets are made available through readAsset()/resourceUrl().
  }
  /*
   * Factory baseline distributed *inside the APK*, not accepted from the
   * updater or user input. Every payload is identified by the build-time
   * signed/verified manifest and rechecked here. Remote approval/date/rollback
   * logic remains unchanged; factory bytes do not expire with the OTA notice.
   */
  var FACTORY={"sequence":300,"module":{"id":"tilawa","version":412,"assets":[{"path":"modules/tilawa/p398/p398-reading-line.js","kind":"js","size":2564,"sha256":"36a3375aa9503204f665d93ba98607f657a364374585428d131fc15c10121a3c"},{"path":"modules/tilawa/p407/p400-digital-margin.js","kind":"js","size":4328,"sha256":"8da93e3436f186a8ad7d342fdec3ad82c7c27c2e9158c9f58f1186e96f2c093c"},{"path":"modules/tilawa/p400/p400-alafasy-clock.js","kind":"js","size":57465,"sha256":"05079eb7276a39e79baf733e648c88827b3f50718303773b1be43f0de9622407"},{"path":"modules/tilawa/p310-resume.js","kind":"js","size":148653,"sha256":"05eb8c4381bae177553c115bfc3ef938d7efd7b7a262469c637d54ef851f6175"},{"path":"modules/tilawa/p178-salman-selected-follow.css","kind":"css","size":894,"sha256":"010cc08506cb4b67bc5279a01771df0ff3977344e579ad69650f3578bf4ce477"},{"path":"modules/tilawa/p178-salman-selected-follow.js","kind":"js","size":10846,"sha256":"999970c6cd36ca722e36c12bfad038540d0665c9c53a97105f3fb051941a45eb"},{"path":"modules/tilawa/p179-salman-native-card.css","kind":"css","size":1293,"sha256":"6e7d5039b1dfca356954d55a01e9208ad58eeda179a2ac7a427277bbccc7e51d"},{"path":"modules/tilawa/p179-salman-native-card.js","kind":"js","size":5598,"sha256":"a98837d669607e0f67215efc82a165b02948dd1ae6cdb928824b6618d6c0ad62"},{"path":"modules/tilawa/p180-page-index.css","kind":"css","size":3813,"sha256":"5de53be58df22abdf0215f3067ea003237ad2114380a2e612efe1a6e8ef63ae4"},{"path":"modules/tilawa/p430/p262-page-index.js","kind":"js","size":8866,"sha256":"466a15d0f62f977a36986a10051475effe5904678173b9c0b31db089bd241ee1"},{"path":"modules/tilawa/p187-stable-page-size.css","kind":"css","size":1050,"sha256":"29a3fbd48f3254aaf611f6ef21b6d623a54718ebf639d1595819a4f8614dfd27"},{"path":"modules/tilawa/p187-stable-page-size.js","kind":"js","size":1886,"sha256":"8565a6a53d5d18956d7e771f3c846029bec7b052e75d2f36c83b64c2f9afc7e5"},{"path":"modules/tilawa/p188-stable-size-direct-print.css","kind":"css","size":591,"sha256":"717802d142380837224029fce1b763cd462cd9e9de571ce5ce2fa8230e1eedf1"},{"path":"modules/tilawa/p424/p189-size-shortcut-native-tools.js","kind":"js","size":30541,"sha256":"54256ed7c56a6b21bd7cc91aece5c1091b51349e3df1f5920b0e4b7ce6ed5181"},{"path":"modules/tilawa/p402/p205-original-print-parity.js","kind":"js","size":13134,"sha256":"147c2db4a066cdee18f358118f11dc9b64666bf83aca06b8bc66ca1e989bab52"},{"path":"modules/tilawa/p259-stop-guard.js","kind":"js","size":8002,"sha256":"2f06ce99285eab21d1a4d127460f1a6732111c9fe09f75468833c0d8d4dc2f3b"},{"path":"modules/tilawa/p421/p252-tajwid-routes.js","kind":"js","size":23844,"sha256":"5ca2f7ea96e845e9a51efedd4b0f6441e27ec48660de70e385c3f4ebc9b84926"},{"path":"modules/tilawa/p213-unified-follow-core.js","kind":"js","size":5672,"sha256":"eb96bbd00f265ec4251db71b8113b001e3379e1e18fca0432e6edb16ffa2c6bb"},{"path":"modules/tilawa/p252-follow-route-adapters.js","kind":"js","size":11949,"sha256":"b78aa96eb4de7fbb112ca3a8b51c5503ddd527f943a3b90dba945c24ee2c27db"},{"path":"modules/tilawa/p213-owner-control-bridge.js","kind":"js","size":5293,"sha256":"d3e4bfa92044cc97c3662c32146b00316c51e3ba155f776b7ab7416adcd4fd2b"},{"path":"modules/tilawa/p213-signed-ota-bootstrap.js","kind":"js","size":3727,"sha256":"fb31b5e2dc8665f77f53b1da7c0115bd03fc8758a5f5720c7e71198275be4d51"},{"path":"modules/tilawa/p215-digital-follow-shadow.css","kind":"css","size":1277,"sha256":"68be0ff626034a140685af01cdc98881b93b4a7acd278a7e6f7032b9a61c61e0"},{"path":"modules/tilawa/p215-digital-follow-shadow.js","kind":"js","size":6541,"sha256":"6891a4bd7a40c9508e6e0e4b213608d0aa53ec1fa740a56cf69a7d9ccf3d4b72"},{"path":"modules/tilawa/p219-native-single-shadow-owner.js","kind":"js","size":3743,"sha256":"ff9861774d7c963e421a4c493a2d0ca6f7409706c3a4abd719f047fc727cc401"},{"path":"modules/tilawa/p228-exact-native-words.js","kind":"js","size":7196,"sha256":"8d3f2bf8082bb65ce7371f23b69f15b3c8509fd312952cdce156706c65e26023"},{"path":"modules/tilawa/p228-exact-native-ayahs.js","kind":"js","size":3498,"sha256":"d8daa065f7ac96b105fdb6fb3da9e801954266e9f42cbc1e26c2d9650b812891"},{"path":"modules/tilawa/p228-source-native-route.js","kind":"js","size":3890,"sha256":"b8c3a11cc04469337ffb598187233b9e2760778e0a443292f0bbdef41cf6862b"},{"path":"modules/tilawa/p427/p228-native-skin.css","kind":"css","size":5486,"sha256":"02b1d69556a9938f37ff8d7a99ba01026e20a1b7a99f548c61016a77f24fd8eb"},{"path":"modules/tilawa/p252-print-raster-metric.js","kind":"js","size":2473,"sha256":"2b05bf2aa757f625e03afe4be15a0d784cc8cdb0709bf95a919b373971657002"},{"path":"modules/tilawa/p427/p273-native-surface.js","kind":"js","size":23391,"sha256":"a23b055229766fd49fbe78285728f279dfa907608ba729fb2c92442acd4f0c04"},{"path":"modules/tilawa/p442/p442-offline-storage.js","kind":"js","size":49176,"sha256":"9c4cd8c0712b0122ae0dfbba2ae04d8c02c01b1d2636dc2230ceb80da3eca405"},{"path":"modules/tilawa/p427/p273-v4-native-lifecycle.js","kind":"js","size":146383,"sha256":"d5c489269e6b8a69aa28e59b22c2a2fac92affe94c00c711aaa6b611294a7ba5"},{"path":"modules/tilawa/p261-marker-data-01.js","kind":"js","size":447985,"sha256":"4a93f23b5e890c9e040059a2109020cefb897e39096b65ece095fa6ac5028d28"},{"path":"modules/tilawa/p261-marker-data-02.js","kind":"js","size":338124,"sha256":"769e133de2d31aea18d3b4329023adefbe4a49cf2e8db5e039d739713185c2e8"},{"path":"modules/tilawa/p267-marker-data-extension.js","kind":"js","size":396429,"sha256":"0f2421c03360e20ab3ebdde8f759e49b81bad8feccf8d436e618c4fa83cff9d5"},{"path":"modules/tilawa/p272-p228-v4-composer.js","kind":"js","size":656033,"sha256":"da7632ad57ba11d789c18a4879e57e6c53ee76d01106903b41639783b4f29088"},{"path":"modules/tilawa/p228-complete-edition-bootstrap.js","kind":"js","size":2361,"sha256":"fc749078e5278841ba4bb071fe1e2b9c04e8c4d90ea216a36f52d6038804bf2f"},{"path":"modules/tilawa/p442/p442-resource-loader.js","kind":"js","size":43756,"sha256":"6920060950230a6ccbbc304250987820929c14586de3d7a225d17cab7a1779c1"},{"path":"modules/tilawa/p427/p272-delivery-activate.js","kind":"js","size":25484,"sha256":"5836eaccad3ec640b564486fabadce1bc825e4db95e4627e9e4a1ded831de073"},{"path":"modules/tilawa/p229-native-migration.js","kind":"js","size":4135,"sha256":"73f93622d6eb94a338b34fab91f1eadedba239ffe60e6488d11ea6e44aad8601"},{"path":"modules/tilawa/p427/p237-static-fit.js","kind":"js","size":6322,"sha256":"4d0619a9c13753e17da951c680322f663915299990f6673045d66393466c3218"},{"path":"modules/tilawa/p243-frame-palette.js","kind":"js","size":10414,"sha256":"af55392b55a973714d25e31e695545f6693f801844e75a8e10d02cfd58743c3a"},{"path":"modules/tilawa/p262-local-catalog.json","kind":"json","size":3188700,"sha256":"9a8937ec4a25c856906278ab00590a06d0b7cdc2b4eec26e72363b0a8084e59a"},{"path":"modules/tilawa/p262-local-bundle.json","kind":"json","size":858099,"sha256":"c4211f8c21c4c083333a3951c9679a7d6959be2da2e0e826857eddb02b9bd056"},{"path":"modules/tilawa/p262-local-opening-1.json","kind":"json","size":1507711,"sha256":"cda3068880bab7903bab9adde1d0a9fc9422b4e9d908b3221e06d9f858287d02"},{"path":"modules/tilawa/p262-local-opening-2.json","kind":"json","size":1562503,"sha256":"f6751ab5b0b691dfc3aee6507640cc95f4eb51a646b2e121b895e268a1652527"},{"path":"modules/tilawa/p262-local-ordinary.json","kind":"json","size":225316,"sha256":"e7a8d1d4d97ab3184be2855fe86e760a7cd7f90eb558ebf2719f1308a0e9c73a"},{"path":"modules/tilawa/p432/p310-local-page-worker.js","kind":"js","size":26029,"sha256":"7a2398e8f9a0ccadd4ef18e6d7032129080da4ee54c4172ba6c11032d870906b"},{"path":"modules/tilawa/p427/p312-static-print-fit.js","kind":"js","size":5891,"sha256":"a11b516915c641cd9e657df5013f47a4f6b7a5d4c890f8d7cb587943f02561e2"},{"path":"modules/tilawa/p312-local-opening-1-blue.json","kind":"json","size":1494782,"sha256":"e32a1c8a399901e9ee3c135e5d82b929911810e56ae0d4a99e4144b1a4a1def1"},{"path":"modules/tilawa/p312-local-opening-1-brown.json","kind":"json","size":1491631,"sha256":"58c0039a760e396c68256f4b8494866d2a27887fb4bc653f0677aca6f5f9c65b"},{"path":"modules/tilawa/p312-local-opening-2-blue.json","kind":"json","size":1549254,"sha256":"23e628fe98970f06943c016a0f5db3fd80f7ce06c1a0a9402944fd1378fc04cc"},{"path":"modules/tilawa/p312-local-opening-2-brown.json","kind":"json","size":1546127,"sha256":"8fc91eae046ec9520a9a2fa2476d99d925e91297ed305ab5fd8b259b88387a32"},{"path":"modules/tilawa/p313-silent-anchor.js","kind":"js","size":9762,"sha256":"fbf042dcaa5ed1fa18fe871cfa2413d9fd03726dd5389e11412f524abb1def66"},{"path":"modules/tilawa/p314-reader-index.css","kind":"css","size":1058,"sha256":"bc27830e34c04bae993912eb0ab9079d9f8cea887faa4f6cea54fe9c7d7e0770"},{"path":"modules/tilawa/p314-edition.js","kind":"js","size":1751,"sha256":"0c2d6d058154d42ec460d1ef91cba3a83bac562e854709fb62e391b4b599af29"},{"path":"modules/tilawa/p314-edition.css","kind":"css","size":4992,"sha256":"d4f265b7a8ff7010b556d91193e99ac458f302f182b58d84db3c9130395948ed"},{"path":"modules/tilawa/p314-external-index.js","kind":"js","size":5531,"sha256":"1921ddfae9daaf563fc61fdfd49217bd0c27e07dd21d46cbe7c094429bc743a2"},{"path":"modules/tilawa/p315-zoom-follow.js","kind":"js","size":4111,"sha256":"f035346a1198312c548e03370951433b36268fb8197a81e1ae675e83925c4829"},{"path":"modules/tilawa/p408/p316-follow-shade.js","kind":"js","size":19111,"sha256":"19a3193d4d5d64735b00993c54ada2142dab9fae5fb3ab1145748c259a282555"},{"path":"modules/tilawa/p318-colored-ayah.js","kind":"js","size":4230,"sha256":"1eced281d04e4bb47395d7e9babcc411f7ba344c5d69a0be48e05b6ff3de7546"},{"path":"modules/tilawa/p319-ayah-replay.js","kind":"js","size":2136,"sha256":"fe6ffee85b0f85aaede28e0ab6d45d546160540153ad51de496f68d5c59a5e85"},{"path":"modules/tilawa/p319-repeat-guard.js","kind":"js","size":3073,"sha256":"a91e69e09551f7a980e84de1865da6d965cabceae98f375e7557942e16c79f10"},{"path":"modules/tilawa/p320-special-target.js","kind":"js","size":3568,"sha256":"15e9eeea8b650e99409e44f016337bf8d16186a4b9c4ebbf5e2b9aec1c34c590"},{"path":"modules/tilawa/p320-silent-motion.js","kind":"js","size":4118,"sha256":"d12cd232b66397ef2a12f4ddc294767772daf21917b14be9c09e33d78496fef2"},{"path":"modules/tilawa/p429/p321-sheet-handoff.js","kind":"js","size":11367,"sha256":"b4c0aae48c1a62cdf9f851eb3c465665f26f0a4b43cafb8b0bb5a0aa0b9410ec"},{"path":"modules/tilawa/p322-zoom-ayah-tap.js","kind":"js","size":4781,"sha256":"98f0ec2eec6a80e369a838ee8ad5c599e9bb72a49bf51247f523b3308349efba"},{"path":"modules/tilawa/p340-follow-type.js","kind":"js","size":4236,"sha256":"08dd93b93c443ca57bbcb919f907e38cc5e45fce4b94dc1d88f0f1815cb1af2f"},{"path":"modules/tilawa/p406/p350-verified-first-word.js","kind":"js","size":18323,"sha256":"0dcbb1b8e5ffe388a67ccb3a071ea403236a38c6c8dde5befc85be934e71ba98"},{"path":"modules/tilawa/p353-index-follow.js","kind":"js","size":5228,"sha256":"f0677a9e97707fa3f10e9a3e45cb94ad946d00869ca74ca6d5bb4298afcf810c"},{"path":"modules/tilawa/p353-sleep.js","kind":"js","size":7473,"sha256":"311018398df1226d0b75556fbea851a58c806184875fb6be9d3b05c761950849"},{"path":"modules/tilawa/p353-reciter-transaction.js","kind":"js","size":8532,"sha256":"87387f4d97f4473ef4c90d8912635aa0758ff1f176a2831245e043c6001afeb0"},{"path":"modules/tilawa/p354-reader-landscape.css","kind":"css","size":5018,"sha256":"017b8c4c99a1162727fec588931976c838eff7d4700fd9eb2320bd5ba4d2ef32"},{"path":"modules/tilawa/p401/p359-start-face.js","kind":"js","size":13295,"sha256":"b07e28d050d8cf5acc2f04d063384d17c44680841d85187dffc82a82d81130a7"},{"path":"modules/tilawa/p401/p360-new-print-highlight.js","kind":"js","size":11383,"sha256":"954b684815172627f15b05fe6e59a6cf400c1e2164e025f3222577fdf02b5c45"},{"path":"modules/tilawa/p369-print-frame-isolation.js","kind":"js","size":6239,"sha256":"ffe489f7c1af1837511893503c3738656f7979f95ad0f43227936f544d5101fe"},{"path":"modules/tilawa/p408/p370-silent-page-time.js","kind":"js","size":4427,"sha256":"f84747391ae2179ce6513582d66248b6dfa999bbe869a2e7ea9fb7b74f165d5a"},{"path":"modules/tilawa/p398/p398-follow-input.js","kind":"js","size":2414,"sha256":"3c06db308fe5886ece08ac474677ffcb2859acd0b2f9f842f67a4ab55e7a9b70"},{"path":"modules/tilawa/p400/p398-stock-seek-rail.js","kind":"js","size":3695,"sha256":"0336072c74e8d8d1af442f2b33d75c45244bf3e984b9d622aa4ca5c55bf003ce"},{"path":"modules/tilawa/p399/p380-follow-duration.js","kind":"js","size":8479,"sha256":"a966c36cd9716c8ef526a495408fbe7bb87ecc6c4a1e5a071a57960cf85d18ec"},{"path":"modules/tilawa/p423/p399-digital-visible-ink.js","kind":"js","size":13417,"sha256":"fc11c87c3c01615cf3caf02399a4e96b6250a151a202e3528572bf84951bcd29"},{"path":"modules/tilawa/p424/p371-audio-page-time.js","kind":"js","size":10420,"sha256":"046e22348a57dc90ffe5bb1914d2210707d23398d1e48e20a000f9ad8aa49390"},{"path":"modules/tilawa/p431/p371-follow-settings.js","kind":"js","size":21090,"sha256":"3eddb81b10043a1afdf3478f03f08b40d0946ec7fdbd91f6e8f8ae393217c496"},{"path":"modules/tilawa/p410/p402-print-rail.js","kind":"js","size":19357,"sha256":"add321fce6f6dc8f7e959048a1cec24df4cd02163738b9d779c9f5df69c4018d"},{"kind":"js","path":"modules/tilawa/p409/p375-print-start-page.js","size":2533,"sha256":"2ed183df4ab5f690ef30f1e47072edbf88e399d7e707b618a9765c156360d0eb"},{"path":"modules/tilawa/p428/p413-landscape-editions.js","kind":"js","size":4199,"sha256":"b70e6b205029d241045e2074f5592b78240b1f0244cee5a17efe61e8ce1e1705"},{"path":"modules/tilawa/p423/p423-offline-naskh.css","kind":"css","size":88694,"sha256":"079f6fce167473aada501dd7262d58c302199c10b010afa41e9bec3dc670f978"},{"path":"modules/tilawa/p433/p423-page-layout.js","kind":"js","size":37282,"sha256":"be1a38b80dbfef9125cbca39054c06d70f1f667e76d1f438b41b45498e6045c2"},{"path":"modules/tilawa/p433/p423-display-tools.js","kind":"js","size":22033,"sha256":"9a5e43784a2f2f173636edab7231901e3181c46ac9f47f970a7aa3db416f8f44"},{"path":"modules/tilawa/p432/p412-landscape-spread.js","kind":"js","size":62062,"sha256":"605ced779ff437422b6d5b5170b7ab7c4f4b92cb68de70806d805b8d3735841b"},{"path":"modules/tilawa/p428/p414-landscape-fold.js","kind":"js","size":13250,"sha256":"c8014f17a6c4ae77fe498a904b93f6346b35123fc92ffdf7aeb268e1eb8b4c13"},{"path":"modules/tilawa/p417/p416-verified-spread-ink.js","kind":"js","size":6734,"sha256":"5eda0e3c20aada01f4754124b274453fff0a377b4405e39c48e2edfca9675e2b"},{"path":"modules/tilawa/p432/p415-landscape-follow.js","kind":"js","size":19870,"sha256":"c87512194342741e75e8b00c5465ac56ef05cd99b7454399a1aed8b836d815ad"},{"path":"modules/tilawa/p432/p425-orientation.js","kind":"js","size":18223,"sha256":"205696c608c05b9a290c0ee8fe999a4be14ff10d2189ca2c81c28071feb10698"},{"path":"modules/tilawa/p426/p425-landscape-insights.js","kind":"js","size":18192,"sha256":"6bca102a19f61bb79894d15e33126043d5a39c608dbd35c4c8800739660e3a55"},{"path":"modules/tilawa/p439/p439-prep-native-back.js","kind":"js","size":6511,"sha256":"7e30fd170d642cb0373d1c3662806c60926267e66e0c5498174d4d6f1c33cc2d"},{"path":"modules/tilawa/p442/p442-local-ordinary-blue.json","kind":"json","size":225263,"sha256":"fe1c7f6dd7dde2e371e7c8108cfca6faecd64b4b5ed39ba784e355b9f09da708"},{"path":"modules/tilawa/p442/p442-local-ordinary-brown.json","kind":"json","size":224344,"sha256":"0d8dc2dc79157770fb4e951b352fa05b43ae64d754bff2d1c2f6f041a60d91a3"}]},"modules":[{"id":"tilawa","version":412,"assets":[{"path":"modules/tilawa/p398/p398-reading-line.js","kind":"js","size":2564,"sha256":"36a3375aa9503204f665d93ba98607f657a364374585428d131fc15c10121a3c"},{"path":"modules/tilawa/p407/p400-digital-margin.js","kind":"js","size":4328,"sha256":"8da93e3436f186a8ad7d342fdec3ad82c7c27c2e9158c9f58f1186e96f2c093c"},{"path":"modules/tilawa/p400/p400-alafasy-clock.js","kind":"js","size":57465,"sha256":"05079eb7276a39e79baf733e648c88827b3f50718303773b1be43f0de9622407"},{"path":"modules/tilawa/p310-resume.js","kind":"js","size":148653,"sha256":"05eb8c4381bae177553c115bfc3ef938d7efd7b7a262469c637d54ef851f6175"},{"path":"modules/tilawa/p178-salman-selected-follow.css","kind":"css","size":894,"sha256":"010cc08506cb4b67bc5279a01771df0ff3977344e579ad69650f3578bf4ce477"},{"path":"modules/tilawa/p178-salman-selected-follow.js","kind":"js","size":10846,"sha256":"999970c6cd36ca722e36c12bfad038540d0665c9c53a97105f3fb051941a45eb"},{"path":"modules/tilawa/p179-salman-native-card.css","kind":"css","size":1293,"sha256":"6e7d5039b1dfca356954d55a01e9208ad58eeda179a2ac7a427277bbccc7e51d"},{"path":"modules/tilawa/p179-salman-native-card.js","kind":"js","size":5598,"sha256":"a98837d669607e0f67215efc82a165b02948dd1ae6cdb928824b6618d6c0ad62"},{"path":"modules/tilawa/p180-page-index.css","kind":"css","size":3813,"sha256":"5de53be58df22abdf0215f3067ea003237ad2114380a2e612efe1a6e8ef63ae4"},{"path":"modules/tilawa/p430/p262-page-index.js","kind":"js","size":8866,"sha256":"466a15d0f62f977a36986a10051475effe5904678173b9c0b31db089bd241ee1"},{"path":"modules/tilawa/p187-stable-page-size.css","kind":"css","size":1050,"sha256":"29a3fbd48f3254aaf611f6ef21b6d623a54718ebf639d1595819a4f8614dfd27"},{"path":"modules/tilawa/p187-stable-page-size.js","kind":"js","size":1886,"sha256":"8565a6a53d5d18956d7e771f3c846029bec7b052e75d2f36c83b64c2f9afc7e5"},{"path":"modules/tilawa/p188-stable-size-direct-print.css","kind":"css","size":591,"sha256":"717802d142380837224029fce1b763cd462cd9e9de571ce5ce2fa8230e1eedf1"},{"path":"modules/tilawa/p424/p189-size-shortcut-native-tools.js","kind":"js","size":30541,"sha256":"54256ed7c56a6b21bd7cc91aece5c1091b51349e3df1f5920b0e4b7ce6ed5181"},{"path":"modules/tilawa/p402/p205-original-print-parity.js","kind":"js","size":13134,"sha256":"147c2db4a066cdee18f358118f11dc9b64666bf83aca06b8bc66ca1e989bab52"},{"path":"modules/tilawa/p259-stop-guard.js","kind":"js","size":8002,"sha256":"2f06ce99285eab21d1a4d127460f1a6732111c9fe09f75468833c0d8d4dc2f3b"},{"path":"modules/tilawa/p421/p252-tajwid-routes.js","kind":"js","size":23844,"sha256":"5ca2f7ea96e845e9a51efedd4b0f6441e27ec48660de70e385c3f4ebc9b84926"},{"path":"modules/tilawa/p213-unified-follow-core.js","kind":"js","size":5672,"sha256":"eb96bbd00f265ec4251db71b8113b001e3379e1e18fca0432e6edb16ffa2c6bb"},{"path":"modules/tilawa/p252-follow-route-adapters.js","kind":"js","size":11949,"sha256":"b78aa96eb4de7fbb112ca3a8b51c5503ddd527f943a3b90dba945c24ee2c27db"},{"path":"modules/tilawa/p213-owner-control-bridge.js","kind":"js","size":5293,"sha256":"d3e4bfa92044cc97c3662c32146b00316c51e3ba155f776b7ab7416adcd4fd2b"},{"path":"modules/tilawa/p213-signed-ota-bootstrap.js","kind":"js","size":3727,"sha256":"fb31b5e2dc8665f77f53b1da7c0115bd03fc8758a5f5720c7e71198275be4d51"},{"path":"modules/tilawa/p215-digital-follow-shadow.css","kind":"css","size":1277,"sha256":"68be0ff626034a140685af01cdc98881b93b4a7acd278a7e6f7032b9a61c61e0"},{"path":"modules/tilawa/p215-digital-follow-shadow.js","kind":"js","size":6541,"sha256":"6891a4bd7a40c9508e6e0e4b213608d0aa53ec1fa740a56cf69a7d9ccf3d4b72"},{"path":"modules/tilawa/p219-native-single-shadow-owner.js","kind":"js","size":3743,"sha256":"ff9861774d7c963e421a4c493a2d0ca6f7409706c3a4abd719f047fc727cc401"},{"path":"modules/tilawa/p228-exact-native-words.js","kind":"js","size":7196,"sha256":"8d3f2bf8082bb65ce7371f23b69f15b3c8509fd312952cdce156706c65e26023"},{"path":"modules/tilawa/p228-exact-native-ayahs.js","kind":"js","size":3498,"sha256":"d8daa065f7ac96b105fdb6fb3da9e801954266e9f42cbc1e26c2d9650b812891"},{"path":"modules/tilawa/p228-source-native-route.js","kind":"js","size":3890,"sha256":"b8c3a11cc04469337ffb598187233b9e2760778e0a443292f0bbdef41cf6862b"},{"path":"modules/tilawa/p427/p228-native-skin.css","kind":"css","size":5486,"sha256":"02b1d69556a9938f37ff8d7a99ba01026e20a1b7a99f548c61016a77f24fd8eb"},{"path":"modules/tilawa/p252-print-raster-metric.js","kind":"js","size":2473,"sha256":"2b05bf2aa757f625e03afe4be15a0d784cc8cdb0709bf95a919b373971657002"},{"path":"modules/tilawa/p427/p273-native-surface.js","kind":"js","size":23391,"sha256":"a23b055229766fd49fbe78285728f279dfa907608ba729fb2c92442acd4f0c04"},{"path":"modules/tilawa/p442/p442-offline-storage.js","kind":"js","size":49176,"sha256":"9c4cd8c0712b0122ae0dfbba2ae04d8c02c01b1d2636dc2230ceb80da3eca405"},{"path":"modules/tilawa/p427/p273-v4-native-lifecycle.js","kind":"js","size":146383,"sha256":"d5c489269e6b8a69aa28e59b22c2a2fac92affe94c00c711aaa6b611294a7ba5"},{"path":"modules/tilawa/p261-marker-data-01.js","kind":"js","size":447985,"sha256":"4a93f23b5e890c9e040059a2109020cefb897e39096b65ece095fa6ac5028d28"},{"path":"modules/tilawa/p261-marker-data-02.js","kind":"js","size":338124,"sha256":"769e133de2d31aea18d3b4329023adefbe4a49cf2e8db5e039d739713185c2e8"},{"path":"modules/tilawa/p267-marker-data-extension.js","kind":"js","size":396429,"sha256":"0f2421c03360e20ab3ebdde8f759e49b81bad8feccf8d436e618c4fa83cff9d5"},{"path":"modules/tilawa/p272-p228-v4-composer.js","kind":"js","size":656033,"sha256":"da7632ad57ba11d789c18a4879e57e6c53ee76d01106903b41639783b4f29088"},{"path":"modules/tilawa/p228-complete-edition-bootstrap.js","kind":"js","size":2361,"sha256":"fc749078e5278841ba4bb071fe1e2b9c04e8c4d90ea216a36f52d6038804bf2f"},{"path":"modules/tilawa/p442/p442-resource-loader.js","kind":"js","size":43756,"sha256":"6920060950230a6ccbbc304250987820929c14586de3d7a225d17cab7a1779c1"},{"path":"modules/tilawa/p427/p272-delivery-activate.js","kind":"js","size":25484,"sha256":"5836eaccad3ec640b564486fabadce1bc825e4db95e4627e9e4a1ded831de073"},{"path":"modules/tilawa/p229-native-migration.js","kind":"js","size":4135,"sha256":"73f93622d6eb94a338b34fab91f1eadedba239ffe60e6488d11ea6e44aad8601"},{"path":"modules/tilawa/p427/p237-static-fit.js","kind":"js","size":6322,"sha256":"4d0619a9c13753e17da951c680322f663915299990f6673045d66393466c3218"},{"path":"modules/tilawa/p243-frame-palette.js","kind":"js","size":10414,"sha256":"af55392b55a973714d25e31e695545f6693f801844e75a8e10d02cfd58743c3a"},{"path":"modules/tilawa/p262-local-catalog.json","kind":"json","size":3188700,"sha256":"9a8937ec4a25c856906278ab00590a06d0b7cdc2b4eec26e72363b0a8084e59a"},{"path":"modules/tilawa/p262-local-bundle.json","kind":"json","size":858099,"sha256":"c4211f8c21c4c083333a3951c9679a7d6959be2da2e0e826857eddb02b9bd056"},{"path":"modules/tilawa/p262-local-opening-1.json","kind":"json","size":1507711,"sha256":"cda3068880bab7903bab9adde1d0a9fc9422b4e9d908b3221e06d9f858287d02"},{"path":"modules/tilawa/p262-local-opening-2.json","kind":"json","size":1562503,"sha256":"f6751ab5b0b691dfc3aee6507640cc95f4eb51a646b2e121b895e268a1652527"},{"path":"modules/tilawa/p262-local-ordinary.json","kind":"json","size":225316,"sha256":"e7a8d1d4d97ab3184be2855fe86e760a7cd7f90eb558ebf2719f1308a0e9c73a"},{"path":"modules/tilawa/p432/p310-local-page-worker.js","kind":"js","size":26029,"sha256":"7a2398e8f9a0ccadd4ef18e6d7032129080da4ee54c4172ba6c11032d870906b"},{"path":"modules/tilawa/p427/p312-static-print-fit.js","kind":"js","size":5891,"sha256":"a11b516915c641cd9e657df5013f47a4f6b7a5d4c890f8d7cb587943f02561e2"},{"path":"modules/tilawa/p312-local-opening-1-blue.json","kind":"json","size":1494782,"sha256":"e32a1c8a399901e9ee3c135e5d82b929911810e56ae0d4a99e4144b1a4a1def1"},{"path":"modules/tilawa/p312-local-opening-1-brown.json","kind":"json","size":1491631,"sha256":"58c0039a760e396c68256f4b8494866d2a27887fb4bc653f0677aca6f5f9c65b"},{"path":"modules/tilawa/p312-local-opening-2-blue.json","kind":"json","size":1549254,"sha256":"23e628fe98970f06943c016a0f5db3fd80f7ce06c1a0a9402944fd1378fc04cc"},{"path":"modules/tilawa/p312-local-opening-2-brown.json","kind":"json","size":1546127,"sha256":"8fc91eae046ec9520a9a2fa2476d99d925e91297ed305ab5fd8b259b88387a32"},{"path":"modules/tilawa/p313-silent-anchor.js","kind":"js","size":9762,"sha256":"fbf042dcaa5ed1fa18fe871cfa2413d9fd03726dd5389e11412f524abb1def66"},{"path":"modules/tilawa/p314-reader-index.css","kind":"css","size":1058,"sha256":"bc27830e34c04bae993912eb0ab9079d9f8cea887faa4f6cea54fe9c7d7e0770"},{"path":"modules/tilawa/p314-edition.js","kind":"js","size":1751,"sha256":"0c2d6d058154d42ec460d1ef91cba3a83bac562e854709fb62e391b4b599af29"},{"path":"modules/tilawa/p314-edition.css","kind":"css","size":4992,"sha256":"d4f265b7a8ff7010b556d91193e99ac458f302f182b58d84db3c9130395948ed"},{"path":"modules/tilawa/p314-external-index.js","kind":"js","size":5531,"sha256":"1921ddfae9daaf563fc61fdfd49217bd0c27e07dd21d46cbe7c094429bc743a2"},{"path":"modules/tilawa/p315-zoom-follow.js","kind":"js","size":4111,"sha256":"f035346a1198312c548e03370951433b36268fb8197a81e1ae675e83925c4829"},{"path":"modules/tilawa/p408/p316-follow-shade.js","kind":"js","size":19111,"sha256":"19a3193d4d5d64735b00993c54ada2142dab9fae5fb3ab1145748c259a282555"},{"path":"modules/tilawa/p318-colored-ayah.js","kind":"js","size":4230,"sha256":"1eced281d04e4bb47395d7e9babcc411f7ba344c5d69a0be48e05b6ff3de7546"},{"path":"modules/tilawa/p319-ayah-replay.js","kind":"js","size":2136,"sha256":"fe6ffee85b0f85aaede28e0ab6d45d546160540153ad51de496f68d5c59a5e85"},{"path":"modules/tilawa/p319-repeat-guard.js","kind":"js","size":3073,"sha256":"a91e69e09551f7a980e84de1865da6d965cabceae98f375e7557942e16c79f10"},{"path":"modules/tilawa/p320-special-target.js","kind":"js","size":3568,"sha256":"15e9eeea8b650e99409e44f016337bf8d16186a4b9c4ebbf5e2b9aec1c34c590"},{"path":"modules/tilawa/p320-silent-motion.js","kind":"js","size":4118,"sha256":"d12cd232b66397ef2a12f4ddc294767772daf21917b14be9c09e33d78496fef2"},{"path":"modules/tilawa/p429/p321-sheet-handoff.js","kind":"js","size":11367,"sha256":"b4c0aae48c1a62cdf9f851eb3c465665f26f0a4b43cafb8b0bb5a0aa0b9410ec"},{"path":"modules/tilawa/p322-zoom-ayah-tap.js","kind":"js","size":4781,"sha256":"98f0ec2eec6a80e369a838ee8ad5c599e9bb72a49bf51247f523b3308349efba"},{"path":"modules/tilawa/p340-follow-type.js","kind":"js","size":4236,"sha256":"08dd93b93c443ca57bbcb919f907e38cc5e45fce4b94dc1d88f0f1815cb1af2f"},{"path":"modules/tilawa/p406/p350-verified-first-word.js","kind":"js","size":18323,"sha256":"0dcbb1b8e5ffe388a67ccb3a071ea403236a38c6c8dde5befc85be934e71ba98"},{"path":"modules/tilawa/p353-index-follow.js","kind":"js","size":5228,"sha256":"f0677a9e97707fa3f10e9a3e45cb94ad946d00869ca74ca6d5bb4298afcf810c"},{"path":"modules/tilawa/p353-sleep.js","kind":"js","size":7473,"sha256":"311018398df1226d0b75556fbea851a58c806184875fb6be9d3b05c761950849"},{"path":"modules/tilawa/p353-reciter-transaction.js","kind":"js","size":8532,"sha256":"87387f4d97f4473ef4c90d8912635aa0758ff1f176a2831245e043c6001afeb0"},{"path":"modules/tilawa/p354-reader-landscape.css","kind":"css","size":5018,"sha256":"017b8c4c99a1162727fec588931976c838eff7d4700fd9eb2320bd5ba4d2ef32"},{"path":"modules/tilawa/p401/p359-start-face.js","kind":"js","size":13295,"sha256":"b07e28d050d8cf5acc2f04d063384d17c44680841d85187dffc82a82d81130a7"},{"path":"modules/tilawa/p401/p360-new-print-highlight.js","kind":"js","size":11383,"sha256":"954b684815172627f15b05fe6e59a6cf400c1e2164e025f3222577fdf02b5c45"},{"path":"modules/tilawa/p369-print-frame-isolation.js","kind":"js","size":6239,"sha256":"ffe489f7c1af1837511893503c3738656f7979f95ad0f43227936f544d5101fe"},{"path":"modules/tilawa/p408/p370-silent-page-time.js","kind":"js","size":4427,"sha256":"f84747391ae2179ce6513582d66248b6dfa999bbe869a2e7ea9fb7b74f165d5a"},{"path":"modules/tilawa/p398/p398-follow-input.js","kind":"js","size":2414,"sha256":"3c06db308fe5886ece08ac474677ffcb2859acd0b2f9f842f67a4ab55e7a9b70"},{"path":"modules/tilawa/p400/p398-stock-seek-rail.js","kind":"js","size":3695,"sha256":"0336072c74e8d8d1af442f2b33d75c45244bf3e984b9d622aa4ca5c55bf003ce"},{"path":"modules/tilawa/p399/p380-follow-duration.js","kind":"js","size":8479,"sha256":"a966c36cd9716c8ef526a495408fbe7bb87ecc6c4a1e5a071a57960cf85d18ec"},{"path":"modules/tilawa/p423/p399-digital-visible-ink.js","kind":"js","size":13417,"sha256":"fc11c87c3c01615cf3caf02399a4e96b6250a151a202e3528572bf84951bcd29"},{"path":"modules/tilawa/p424/p371-audio-page-time.js","kind":"js","size":10420,"sha256":"046e22348a57dc90ffe5bb1914d2210707d23398d1e48e20a000f9ad8aa49390"},{"path":"modules/tilawa/p431/p371-follow-settings.js","kind":"js","size":21090,"sha256":"3eddb81b10043a1afdf3478f03f08b40d0946ec7fdbd91f6e8f8ae393217c496"},{"path":"modules/tilawa/p410/p402-print-rail.js","kind":"js","size":19357,"sha256":"add321fce6f6dc8f7e959048a1cec24df4cd02163738b9d779c9f5df69c4018d"},{"kind":"js","path":"modules/tilawa/p409/p375-print-start-page.js","size":2533,"sha256":"2ed183df4ab5f690ef30f1e47072edbf88e399d7e707b618a9765c156360d0eb"},{"path":"modules/tilawa/p428/p413-landscape-editions.js","kind":"js","size":4199,"sha256":"b70e6b205029d241045e2074f5592b78240b1f0244cee5a17efe61e8ce1e1705"},{"path":"modules/tilawa/p423/p423-offline-naskh.css","kind":"css","size":88694,"sha256":"079f6fce167473aada501dd7262d58c302199c10b010afa41e9bec3dc670f978"},{"path":"modules/tilawa/p433/p423-page-layout.js","kind":"js","size":37282,"sha256":"be1a38b80dbfef9125cbca39054c06d70f1f667e76d1f438b41b45498e6045c2"},{"path":"modules/tilawa/p433/p423-display-tools.js","kind":"js","size":22033,"sha256":"9a5e43784a2f2f173636edab7231901e3181c46ac9f47f970a7aa3db416f8f44"},{"path":"modules/tilawa/p432/p412-landscape-spread.js","kind":"js","size":62062,"sha256":"605ced779ff437422b6d5b5170b7ab7c4f4b92cb68de70806d805b8d3735841b"},{"path":"modules/tilawa/p428/p414-landscape-fold.js","kind":"js","size":13250,"sha256":"c8014f17a6c4ae77fe498a904b93f6346b35123fc92ffdf7aeb268e1eb8b4c13"},{"path":"modules/tilawa/p417/p416-verified-spread-ink.js","kind":"js","size":6734,"sha256":"5eda0e3c20aada01f4754124b274453fff0a377b4405e39c48e2edfca9675e2b"},{"path":"modules/tilawa/p432/p415-landscape-follow.js","kind":"js","size":19870,"sha256":"c87512194342741e75e8b00c5465ac56ef05cd99b7454399a1aed8b836d815ad"},{"path":"modules/tilawa/p432/p425-orientation.js","kind":"js","size":18223,"sha256":"205696c608c05b9a290c0ee8fe999a4be14ff10d2189ca2c81c28071feb10698"},{"path":"modules/tilawa/p426/p425-landscape-insights.js","kind":"js","size":18192,"sha256":"6bca102a19f61bb79894d15e33126043d5a39c608dbd35c4c8800739660e3a55"},{"path":"modules/tilawa/p439/p439-prep-native-back.js","kind":"js","size":6511,"sha256":"7e30fd170d642cb0373d1c3662806c60926267e66e0c5498174d4d6f1c33cc2d"},{"path":"modules/tilawa/p442/p442-local-ordinary-blue.json","kind":"json","size":225263,"sha256":"fe1c7f6dd7dde2e371e7c8108cfca6faecd64b4b5ed39ba784e355b9f09da708"},{"path":"modules/tilawa/p442/p442-local-ordinary-brown.json","kind":"json","size":224344,"sha256":"0d8dc2dc79157770fb4e951b352fa05b43ae64d754bff2d1c2f6f041a60d91a3"}]},{"id":"tafsir","version":58,"assets":[{"path":"modules/tafsir/p130-verse-tools.css","kind":"css","size":5717,"sha256":"a41e96fb1b9c079e6aa6e4b962b49bbed76162c99fa5fb3fb1101fff5b8dce77"},{"path":"modules/tafsir/p144-natiq.css","kind":"css","size":35547,"sha256":"c23a89096b23172f18614b600e83404abc0f528a1c4de1dda950e7931e2bbf3b"},{"path":"modules/tafsir/p157-native-saved-stability.css","kind":"css","size":2461,"sha256":"4c9bfd8d8e5a67a63b77cad89387e3d0632ac4a9e5a2300f1db83ef27af1cf24"},{"path":"modules/tafsir/p163-tafsir-note-fixed-bottom.css","kind":"css","size":4371,"sha256":"935c4e330c4b05c6bf4a7d7c3af93960efee3f7381383faa1ec3ea48691c47c3"},{"path":"modules/tafsir/p166-tafsir-single-control-owner.css","kind":"css","size":4385,"sha256":"b6596ab75c8ee86afa25106cf58327964f070e1511ba0513233cfeaf10669886"},{"path":"modules/tafsir/p169-tafsir-top-status-notes-back.css","kind":"css","size":3047,"sha256":"41d9015ca8b5c246fbf23db32b8d2c883a215f8172fcabfdf6eb24ccb2f4c6c2"},{"path":"modules/tafsir/p170-tafsir-index-saved-type-stable.css","kind":"css","size":5905,"sha256":"62a868ed7d52d781bd8766d09161bda5d4d9bace3f9056d7abafc2225f08f2cb"},{"path":"modules/tafsir/p435/p435-ayah-reciter-bridge.js","kind":"js","size":5593,"sha256":"79cbe91290760bd3d8063acc746f8a9969b965bcbc3689fbf93382ac2b93a66b"},{"path":"modules/tafsir/p439/p439-narrator-layout.js","kind":"js","size":62067,"sha256":"867d364a4081b506e5a3234364c81e0a0cf32e88710bbc218a952330052192f2"},{"path":"modules/tafsir/p437/p437-manual-feed.js","kind":"js","size":47717,"sha256":"2ab0cae4396a51e96482de3844d88b01342adc848348eb54d330f592f632ca9d"},{"path":"modules/tafsir/p157-native-saved-stability.js","kind":"js","size":4995,"sha256":"4cfc680ce96a58d58e735f22bdd894c812f4b497b44c19699057d58c3e22f91c"},{"path":"modules/tafsir/p163-tafsir-note-fixed-bottom.js","kind":"js","size":5395,"sha256":"3ed85194b16acba2b0df36365b9b2b8fca7093e81666db1535c41448cf04ecb0"},{"path":"modules/tafsir/p168-tafsir-no-duplicate-follow-adapter.js","kind":"js","size":8333,"sha256":"08a8bf0b008ec354acea4e2233b2bc7e1ef5a0b9075fbc684219cde07816e5fb"},{"path":"modules/tafsir/p169-tafsir-top-status-notes-back.js","kind":"js","size":6115,"sha256":"359c1f4fb30aa43453d246e1e8f43ee2907d9e57f753f98a132677b2b89c3a92"},{"path":"modules/tafsir/p170-tafsir-index-saved-type-stable.js","kind":"js","size":3714,"sha256":"fb90948f456293e3c25eabb90e6f62860b2edf00c91fabd026785e6e4f27d18e"},{"path":"modules/tafsir/p171-tafsir-index-native-saved-recovery.css","kind":"css","size":4373,"sha256":"83e679b1e768de7eba604555bf42c055500aff5b95a45e42a7dfc833a6fb22a0"},{"path":"modules/tafsir/p171-tafsir-index-native-saved-recovery.js","kind":"js","size":7649,"sha256":"62b9708b363adc917b2858bcc6f338049ee74048a5b1118815532f64fa373106"},{"path":"modules/tafsir/p173-tafsir-index-rebuild-guard.css","kind":"css","size":4528,"sha256":"9a6eed8ab9d3a3099ef23d77cbbbb1d994c629f9b2e563e893c3dc7514a957aa"},{"path":"modules/tafsir/p173-tafsir-index-rebuild-guard.js","kind":"js","size":8982,"sha256":"5fcbbf6b96c5c47ecc175b3e694c4a438784fb92b83552e0eca9e1435e461bc0"},{"path":"modules/tafsir/p174-tafsir-index-native-final.css","kind":"css","size":7654,"sha256":"0f803def62e87a91644ffab7c4cd3eb7db19fe9d4804e3b52e618931542ebf8f"},{"path":"modules/tafsir/p174-tafsir-index-native-final.js","kind":"js","size":5535,"sha256":"5af20c483e4aec3f4f60f72c42a2fdbbfa033918059af30a9ac6e2ba3f4ad40b"},{"path":"modules/tafsir/p175-tafsir-index-single-owner.css","kind":"css","size":8907,"sha256":"1b3b00a53a5e20544091b068cbaea49cd80ccc6986ad040155accd568ca863ec"},{"path":"modules/tafsir/p175-tafsir-index-single-owner.js","kind":"js","size":14971,"sha256":"ae242dd8680f50c9240824746c2ad1a67ca174707119b982eb5435725504a7f2"},{"path":"modules/tafsir/p176-tafsir-two-row-index.css","kind":"css","size":7225,"sha256":"69c12e4f7856276798ea9a6992a06cc4228fab3039a7d0d49672c8aa8d5da949"},{"path":"modules/tafsir/p176-saved-return-context.js","kind":"js","size":4748,"sha256":"7dee584e3b7fb4661ef00b7c587b02c6e1a989c8e7a9ad8b94ee0eb3e601b982"},{"path":"modules/tafsir/p177-tafsir-reader-final.css","kind":"css","size":4540,"sha256":"a1524bc4763933f2e14adbf4074862fcc5acb2712834ee4f996959e1407a6fad"},{"path":"modules/tafsir/p439/p439-reader-layout.js","kind":"js","size":11456,"sha256":"1a3390536e2d3e1e784f8e11a0852312363858646c92e2009b024260519b1cd6"},{"path":"modules/tafsir/p178/p178-tafsir-reader-compat.css","kind":"css","size":581,"sha256":"85d0b2363210ed4b637aa02a41834c11e1839793b7553b8ee49e7519f5d47435"},{"path":"modules/tafsir/p434/p434-tafsir-seraj-word.js","kind":"js","size":4248,"sha256":"97d424b948719bd31149eea51140d2f2d8f2bc583baacee7a7a52fe9db44ea02"},{"path":"modules/tafsir/p437/p437-tafsir-offline.js","kind":"js","size":40029,"sha256":"1e9650f551e09eff2274a016e71c4779122d9fa5e52a76a60c36be9cac505028"},{"path":"modules/tafsir/p439/p438-source.js","kind":"js","size":21796,"sha256":"56953cb19cc363d38974fa4f5881a04d5179141eebfe8d8d98935f5be09cbb5a"},{"path":"modules/tafsir/p442/p442-source-exact.js","kind":"js","size":17825,"sha256":"2643930d438b4c5ed43cedb9f5197d7bc89ccac005857d154818557e05c1d432"},{"path":"modules/tafsir/p435/p435-narrator.css","kind":"css","size":2400,"sha256":"a52c289af7243fe1bab2f6f5f89209ddc3daa6efd5323d346c5f0891409497b5"},{"path":"modules/tafsir/p435/expanded-catalog.json","kind":"json","size":3874,"sha256":"0bcb5a76cc7476eb1165791b934fb7c6ac3d09b2977fd9813cbf2b69bca5f93f"},{"path":"modules/tafsir/p442/p442-expanded.js","kind":"js","size":24906,"sha256":"82675db2472423c27ab5f7262f6137860e5613831530ec5b1a0e5ce892e10cc1"},{"path":"modules/tafsir/p436/p436-grammar.css","kind":"css","size":5685,"sha256":"71ebad9b6fab7fbeecdd4eaf20c576778a2582c1505bc5cb06c9fba3774e00b8"},{"path":"modules/tafsir/p437/p437-grammar.js","kind":"js","size":16845,"sha256":"5de772c343d2d711429dc16260ee89d95393bbfef6b2d2a4f08a7bcc5ca1e975"},{"path":"modules/tafsir/p439/p439-tafsir-ui.css","kind":"css","size":18707,"sha256":"5d34f8ecd133a888799a783f6119028fc0bf001a832f6a8a5a5ac943fabcc089"},{"path":"modules/tafsir/p439/p439-tafsir-ui.js","kind":"js","size":15461,"sha256":"5cd5298499beaa25c2b30ad11ef1ff7c403792cc5c313e7d18ab704ee14611f8"},{"path":"modules/tafsir/p442/p442-tafsir-packages.css","kind":"css","size":13253,"sha256":"b0962394c6dfd1f2788109bec7bca5086372d80234ae06af8b218b57315375d3"},{"path":"modules/tafsir/p442/p442-concise-content.js","kind":"js","size":10534,"sha256":"530e7a6fc1a4e4c1ab6106e9f5cbe17ba106f7eed7fda46b13c4f6e37bc979a2"},{"path":"modules/tafsir/p442/p442-reference-content.js","kind":"js","size":10415,"sha256":"e518a9f55ab727382f0664b1f0d4a0b7eaee2035e4aa29734f5f4ec62025940c"},{"path":"modules/tafsir/p442/p442-tafsir-packages.js","kind":"js","size":35346,"sha256":"78b2423c3cb7b6359da22d9bbd8d3f9a8c309294d36e2946252aa2413d8f8713"}]},{"id":"shared","version":1,"assets":[{"path":"modules/shared/p439/p439-appearance.css","kind":"css","size":990,"sha256":"786b15746abf8c918839e22b818f0c34ad1daba2cdbaace4abbae0b1b84a03c0"},{"path":"modules/shared/p439/p439-appearance.js","kind":"js","size":7323,"sha256":"7018416d08a324525a63cf9923d8c0bf07f7690d7b83a53c9eeb3120be45fe05"}]},{"id":"navigation","version":1,"assets":[{"path":"modules/navigation/p439/p439-native-back.js","kind":"js","size":6934,"sha256":"8a13b6543d2f3814674a5aeb6e65cb1fea6dfc0a03889bdafa29cbe933f20a4e"}]}]};
  async function installFactory(state){
    if(state.trial) return state;
    var needed=FACTORY.modules.filter(function(mod){return !state.active[mod.id]||state.active[mod.id].version<mod.version;});
    if(!needed.length)return state;
    var raw=await new Promise(function(resolve,reject){
      var script=document.createElement('script');
      var timeout=setTimeout(function(){script.remove();reject(Error('تعذر قراءة حزمة الإصدار المضمّنة'));},8000);
      function finish(error){
        clearTimeout(timeout);script.remove();
        var data=window.__BASAIR_FACTORY_247__;delete window.__BASAIR_FACTORY_247__;
        if(error||!data){reject(Error('حزمة الإصدار المضمّنة غير متاحة'));return;}
        resolve(data);
      }
      script.onload=function(){finish(false);}; script.onerror=function(){finish(true);};
      script.src=new URL('p121/factory-seq238-data.js',document.baseURI).href;
      document.head.appendChild(script);
    });
    var next=Object.assign({},state.active);
    for(var module of needed){
      var assetFiles={};
      for(var asset of module.assets){
        if(!Object.prototype.hasOwnProperty.call(raw,asset.path))throw Error('ملف أساسي غير موجود: '+asset.path);
        var bytes=decode64(raw[asset.path]);delete raw[asset.path];
        if(bytes.byteLength!==asset.size||await shaHex(bytes)!==asset.sha256)throw Error('بصمة المحتوى المضمّن غير صحيحة: '+asset.path);
        assetFiles[asset.path]=bytes.buffer;
      }
      next[module.id]={version:module.version,assets:module.assets,files:assetFiles};
    }
    var prior=Object.assign({},state.active);
    var chosen={active:next,previous:prior,trial:{status:'pending',seq:FACTORY.sequence},highestSequence:Math.max(state.highestSequence||0,FACTORY.sequence)};
    await writeState(chosen);
    return chosen;
  }

  async function start(){
    try{
      requireCrypto();var state=await readState();
      if(state.trial&&state.trial.status==='running'){
        state.active=state.previous||{};state.previous=null;state.trial=null;await writeState(state);report('استُعيد الإصدار السابق بعد توقف غير متوقع');
      }
      try{state=await installFactory(state);}catch(e){report('تعذر تفعيل محتوى الإصدار المضمّن: '+e.message);}
      if(state.trial&&state.trial.status==='pending'){
        state.trial.status='running';await writeState(state);
      }
      var errors=[];
      function onModuleError(ev){errors.push(ev.detail||{});}
      window.addEventListener('basair-p121-module-error',onModuleError);
      var ordered=Object.keys(state.active).sort(function(a,b){var i=MODULES.indexOf(a),j=MODULES.indexOf(b);return i-j;});
      for(var module of ordered){
        var bundle=state.active[module];
        for(var asset of bundle.assets.filter(function(x){return x.kind==='css';}))addModuleAsset(module,asset,bundle.files[asset.path]);
      }
      for(var module2 of ordered){
        var b2=state.active[module2];
        for(var f of b2.assets.filter(function(x){return x.kind==='js';}))addModuleAsset(module2,f,b2.files[f.path]);
      }
      if(errors.length)throw Error('خطأ في تشغيل وحدة: '+errors[0].module);
      if(state.trial){
        setTimeout(async function(){
          try{if(!errors.length){var t=await readState();if(t.trial&&t.trial.seq===state.trial.seq){t.trial=null;await writeState(t);report('تم اعتماد التحديث الشامل بنجاح');refreshInfo();}}}catch(e){report(e.message);}
          window.removeEventListener('basair-p121-module-error',onModuleError);
        },10000);
      }else window.removeEventListener('basair-p121-module-error',onModuleError);
      window.BasairUniversalOTA.activeModules=ordered;
    }catch(err){
      try{var old=await readState();if(old.trial){old.active=old.previous||{};old.previous=null;old.trial=null;await writeState(old);}}catch(_){}
      report('تعذر تشغيل التحديث؛ سيُعاد الإصدار السابق عند فتح التطبيق: '+err.message);
    }
  }
  function rollbackAllowed(state){
    return !!state.previous&&Object.keys(state.previous).length>0&&
      FACTORY.modules.every(function(mod){return (state.previous[mod.id]?.version||0)>=mod.version;});
  }
  async function rollback(module){
    var s=await readState();if(!rollbackAllowed(s))throw Error('لا توجد نسخة تحديث سابقة متوافقة مع إصدار التطبيق المضمّن');
    if(module){if(!MODULES.includes(module))throw Error('قسم غير معروف');if(s.previous[module])s.active[module]=s.previous[module];else delete s.active[module];}
    else s.active=s.previous;
    s.previous=null;s.trial=null;await writeState(s);report('تمت استعادة النسخة السابقة. أعِد فتح التطبيق.');
  }
  async function readAsset(module,path){
    var s=await readState(),entry=s.active[module];if(!entry||!entry.files[path])return null;
    return entry.files[path].slice(0);
  }
  async function resourceUrl(module,path){
    var b=await readAsset(module,path);if(!b)return null;
    var mime={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',html:'text/html',json:'application/json'};
    var ext=path.split('.').pop(),url=URL.createObjectURL(new Blob([b],{type:mime[ext]||'application/octet-stream'}));blobUrls.push(url);return url;
  }
  function clearBanner(){
    ui.bannerProgress=null;
    var banner=document.getElementById('basairUniversalP122Notice');
    if(banner&&banner.parentNode)banner.parentNode.removeChild(banner);
  }
  function showBanner(title,message,onAccept,sequence,actionLabel){
    if(dismissedSequence===sequence)return;
    clearBanner();
    var banner=document.createElement('aside');banner.id='basairUniversalP122Notice';
    banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');banner.dir='rtl';
    var t=document.createElement('b');t.textContent=title;banner.appendChild(t);
    var p=document.createElement('span');p.textContent=message;banner.appendChild(p);
    if(onAccept){
      var accept=document.createElement('button');accept.type='button';accept.textContent=actionLabel||'تحديث الآن';
      accept.onclick=async function(){accept.disabled=true;accept.textContent='جارٍ التنزيل...';try{await onAccept();}catch(e){report('فشل تنزيل التحديث: '+e.message);accept.disabled=false;accept.textContent='إعادة المحاولة';}};
      banner.appendChild(accept);
      var progress=document.createElement('span');progress.setAttribute('aria-live','polite');banner.appendChild(progress);ui.bannerProgress=progress;
    }
    var later=document.createElement('button');later.type='button';later.textContent='إغلاق';
    later.onclick=function(){dismissedSequence=sequence;clearBanner();};banner.appendChild(later);
    document.body.appendChild(banner);
  }
  function announce(candidate,resuming){
    pendingNotice=candidate;
    if(ui.apply){ui.pending=candidate;ui.apply.disabled=false;ui.apply.textContent=resuming?'استئناف التنزيل':'تحديث الآن';}
    var title=candidate.manifest.title||candidate.manifest.id,
      sections=sectionNames(candidate.changes||candidate.manifest.modules);
    var note=sections+(Number.isFinite(candidate.downloadBytes)?' · '+byteLabel(candidate.downloadBytes):'');
    report(resuming?'تنزيل غير مكتمل؛ التقدم محفوظ.':'تحديث متاح: '+title+' — '+note);
    showBanner('تحديث شامل '+candidate.manifest.sequence,note,function(){return beginUpdate(candidate,'manual');},candidate.manifest.sequence);
    if(ui.bannerProgress)ui.bannerProgress.textContent=retainedProgress;
    refreshInfo();
    window.dispatchEvent(new CustomEvent('basair:universal-notice',{detail:{
      id:candidate.manifest.sequence,title:'تحديث شامل '+candidate.manifest.sequence,
      sections:sectionNames(candidate.changes||candidate.manifest.modules)}}));
  }
  function busyToReload(){
    var b=document.body;
    if(document.hidden||!b||b.matches('.reader-active,.h25-hifz,.h90-review,.h100-teacher'))return true;
    if(window.__BASAIR_B345_SEQUENCE__?.state?.running)return true;
    if([...document.querySelectorAll('audio,video')].some(x=>!x.paused&&!x.ended))return true;
    if(document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not(.bu-p121-panel):not([hidden])')&&
       [...document.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"]:not(.bu-p121-panel):not([hidden])')].some(x=>x.getClientRects().length))return true;
    if(document.activeElement?.matches('input:not([type="radio"]):not([type="button"]),textarea,[contenteditable="true"]'))return true;
    return false;
  }
  function requestApply(){
    if(!reloadWanted)return;
    manualApplyWanted=true;
    if(busyToReload())report('التحديث جاهز؛ سيُطبّق بعد الخروج من جلسة القراءة.');
    maybeApply();
  }
  function maybeApply(){
    if(!reloadWanted||(updateMode()!=='automatic'&&!manualApplyWanted))return;
    clearTimeout(reloadTimer);
    reloadTimer=setTimeout(async function(){
      if(!reloadWanted||(updateMode()!=='automatic'&&!manualApplyWanted))return;
      if(busyToReload()){maybeApply();return;}
      var s=await readState().catch(function(){return null;});
      if(s?.trial?.status==='pending'&&s.trial.seq===reloadWanted&&!busyToReload())location.reload();
      else if(s?.trial?.status==='pending'){maybeApply();}
    },1200);
  }
  async function beginUpdate(candidate,choice){
    if(ui.apply){ui.apply.disabled=true;ui.apply.textContent='جارٍ التنزيل';}
    try{
      var r=await install(candidate,choice);updateBackoff=2500;return r;
    }catch(e){
      report(e.retryable?'انقطع التنزيل. التقدم محفوظ وستُعاد المحاولة تلقائيًا.':e.message);
      if(ui.apply){ui.apply.disabled=false;ui.apply.textContent='استئناف التنزيل';}
      if(e.retryable){
        queuePoll(updateBackoff);updateBackoff=Math.min(60000,updateBackoff*2);
      }
      throw e;
    }
  }
  var pollActive=false;
  function queuePoll(ms){
    clearTimeout(updateTimer);
    updateTimer=setTimeout(function(){
      if(document.hidden)return;
      processSignedUpdate().catch(function(){});
    },ms);
  }
  async function processSignedUpdate(interactive){
    if(pollActive||installPromise){if(interactive)report('جارٍ فحص أو تجهيز التحديث بالفعل.');queuePoll(6000);return;}
    pollActive=true;
    try{
      var current=await readState();
      if(current.trial?.status==='pending'){
        reloadWanted=current.trial.seq;refreshInfo();report('التحديث جاهز للتطبيق.');
        showBanner('التحديث جاهز','يمكن تطبيقه بعد الخروج من جلسة القراءة.',requestApply,'ready-'+reloadWanted,'تطبيق');
        maybeApply();return;
      }
      if(current.trial?.status==='running'){if(interactive)report('جارٍ اعتماد الإصدار المضمّن؛ سيتم الفحص بعد لحظات.');refreshInfo();queuePoll(12000);return;}
      var saved=await checkpoint('transfer').catch(function(){return null;}), candidate;
      try{candidate=await check();}
      catch(e){
        if(e.code==='requires-app'){
          pendingNotice=null;ui.pending=null;refreshInfo();report(e.message);
          showBanner('يلزم تحديث التطبيق',e.message,null,'native-'+e.requiredVersion);
          queuePoll(60000);if(interactive)throw e;return;
        }
        if(!saved?.envelope||(!saved.manual&&updateMode()!=='automatic')){
          queuePoll(60000);if(interactive)throw e;return;
        }
        var m=await verifyEnvelope(saved.envelope).catch(function(){return null;});
        if(!m||m.sequence<=current.highestSequence){queuePoll(60000);if(interactive)throw e;return;}
        candidate={manifest:m,envelope:saved.envelope,newer:true};
      }
      if(!candidate.newer){
        pendingNotice=null;ui.pending=null;clearBanner();refreshInfo();
        if(interactive||(ui.status&&document.querySelector('#basairUniversalP121Dialog:not([hidden])')))report('التطبيق محدّث؛ لا توجد تحديثات أحدث.');
        queuePoll(60000);return candidate;
      }
      var id=await shaHex(decode64(candidate.envelope.payload));
      if(saved?.id===id){
        notifyProgress(saved.done,saved.total);
        if(saved.manual||updateMode()==='automatic'){
          report('جارٍ استئناف التنزيل من آخر جزء محفوظ...');
          await beginUpdate(candidate,saved.manual?'resume':'automatic');
        }else announce(candidate,true);
      }else if(updateMode()==='automatic'){
        report('جارٍ تنزيل التحديث الرسمي والتحقق منه...');
        await beginUpdate(candidate,'automatic');
      }else{
        if(pendingNotice?.manifest.sequence!==candidate.manifest.sequence)announce(candidate,false);
      }
      queuePoll(60000);
      return candidate;
    }catch(e){if(!e.retryable)queuePoll(60000);throw e;}
    finally{pollActive=false;}
  }
  function refreshInfo(){
    if(!ui.apply)return;
    var refreshId=ui.refreshId=(ui.refreshId||0)+1;
    readState().then(function(state){
      if(!ui.apply||ui.refreshId!==refreshId)return;
      if(ui.version)ui.version.textContent='V'+APP_VERSION+' · '+(state.highestSequence?'التحديث '+state.highestSequence:'الإصدار المضمّن');
      if(ui.sections){
        ui.sections.replaceChildren();
        var keys=Object.keys(state.active||{});
        if(pendingNotice?.newer){
          var changes=pendingNotice.changes||pendingNotice.manifest.modules;
          var summary=document.createElement('b');summary.textContent='متاح: '+sectionNames(changes);ui.sections.appendChild(summary);
          if(Number.isFinite(pendingNotice.downloadBytes)){
            var amount=document.createElement('small');amount.textContent='حجم التنزيل المتوقع: '+byteLabel(pendingNotice.downloadBytes);ui.sections.appendChild(amount);
          }
        }else{
          var label=document.createElement('small');label.textContent=keys.length?'الأقسام المحدثة: '+sectionNames(keys.map(id=>({id:id}))):'محتوى الإصدار المضمّن جاهز';ui.sections.appendChild(label);
        }
      }
      if(reloadWanted||state.trial?.status==='pending'){ui.apply.textContent='تطبيق الآن';ui.apply.disabled=false;}
      else if(state.trial?.status==='running'){ui.apply.textContent='جارٍ اعتماد التحديث…';ui.apply.disabled=true;}
      else if(installPromise){ui.apply.textContent='جارٍ تجهيز الملفات…';ui.apply.disabled=true;}
      else if(pendingNotice?.newer){ui.apply.textContent='تنزيل التحديث';ui.apply.disabled=false;}
      else{ui.apply.textContent='فحص التحديثات';ui.apply.disabled=false;}
      var rb=document.getElementById('buP121Rollback');if(rb)rb.disabled=!rollbackAllowed(state)||!!installPromise;
    }).catch(function(){});
  }
  function display(){
    var existing=document.getElementById('basairUniversalP121Dialog');if(existing){existing.hidden=false;refreshInfo();return;}
    var el=document.createElement('section');el.id='basairUniversalP121Dialog';el.dir='rtl';
    el.innerHTML='<div class="bu-p121-panel" role="dialog" aria-modal="true" aria-label="التحديثات الشاملة"><div class="bu-p121-head"><div><b>التحديثات الشاملة</b><small id="buP121Version">V'+APP_VERSION+'</small></div><button type="button" id="buP121Close" aria-label="إغلاق">×</button></div><div class="bu-p121-card"><div class="bu-p121-status" id="buP121Status" role="status">افحص تحديثات جميع الأقسام</div><div id="buP121Sections" class="bu-p121-sections"></div><p id="buP121Progress" aria-live="polite"></p><button type="button" id="buP121Apply" class="bu-p121-primary">فحص التحديثات</button></div><label class="bu-p121-mode"><div><b>التحديث التلقائي</b><small>التنزيل عند الاتصال والتطبيق بعد الخروج من القراءة</small></div><input type="checkbox" id="buP121Auto" role="switch" aria-label="التحديث التلقائي"></label><details class="bu-p121-details"><summary>خيارات متقدمة</summary><p>التحديثات موقَّعة؛ لا تحذف بيانات القراءة والحفظ.</p><button type="button" id="buP121Rollback" disabled>استعادة آخر نسخة تحديث</button></details></div>';
    document.body.appendChild(el);ui.status=el.querySelector('#buP121Status');ui.progress=el.querySelector('#buP121Progress');ui.apply=el.querySelector('#buP121Apply');ui.version=el.querySelector('#buP121Version');ui.sections=el.querySelector('#buP121Sections');
    ui.progress.textContent=retainedProgress;
    if(events.length)ui.status.textContent=events[events.length-1].message;
    var auto=el.querySelector('#buP121Auto');auto.checked=updateMode()==='automatic';
    auto.onchange=function(){try{saveMode(auto.checked?'automatic':'manual');}catch(e){report('تعذر حفظ طريقة التحديث');}refreshInfo();};
    var close=function(){el.hidden=true;};
    el.querySelector('#buP121Close').onclick=close;el.onclick=function(e){if(e.target===el)close();};
    el.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
    ui.apply.onclick=async function(){
      if(reloadWanted){requestApply();return;}
      if(pendingNotice?.newer){try{await beginUpdate(pendingNotice,'manual');}catch(e){}refreshInfo();return;}
      ui.apply.disabled=true;report('جارٍ فحص التحديثات الموقّعة...');
      try{var c=await processSignedUpdate(true);if(c&&!c.newer)report('التطبيق محدّث؛ لا توجد تحديثات أحدث.');}
      catch(e){if(!e.retryable)report(e.code==='requires-app'?e.message:'تعذر الفحص: '+e.message);}
      finally{refreshInfo();}
    };
    el.querySelector('#buP121Rollback').onclick=function(){
      if(installPromise){report('انتظر انتهاء التنزيل أولًا.');return;}
      if(!window.confirm('استعادة آخر تحديث سابق؟ تبقى بيانات القراءة والحفظ.'))return;
      rollback().then(function(){reloadWanted=0;refreshInfo();}).catch(function(e){report(e.message);});
    };
    refreshInfo();
  }
  function installButton(){
    // Preserve QA050 boot/runtime, but hide the obsolete owner URL control.
    var legacy=document.getElementById('p92MenuButton');if(legacy)legacy.hidden=true;
    var root=document.getElementById('bqP26Menu');
    if(root&&!root.querySelector('[data-basair-p121-button]')){
      var b=document.createElement('button');b.dataset.basairP121Button='1';b.type='button';b.textContent='التحديثات الشاملة';b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();root.hidden=true;display();});root.appendChild(b);
    }
    // The existing More grid card now opens the same center. Never append
    // a second unstyled button next to the section outside its dialog.
    var extra=document.querySelector('#bqMoreCenter > [data-basair-p121-button]');if(extra)extra.remove();
  }
  function styling(){
    if(document.getElementById('buP424Styles'))return;
    var s=document.createElement('style');s.id='buP424Styles';
    s.textContent='#p92MenuButton[hidden]{display:none!important}#basairUniversalP121Dialog{position:fixed;inset:0;z-index:2147483500;background:#0008;display:flex;align-items:center;justify-content:center;padding:12px}#basairUniversalP121Dialog[hidden]{display:none!important}.bu-p121-panel{box-sizing:border-box;width:min(96vw,460px);max-height:92vh;overflow:auto;background:#fff;color:#233e32;border-radius:20px;padding:16px;font:14px system-ui,sans-serif;box-shadow:0 10px 40px #0003}.bu-p121-head{display:flex;align-items:center;justify-content:space-between;font-size:18px;margin-bottom:14px}.bu-p121-head small,.bu-p121-mode small,.bu-p121-sections small{display:block;color:#62796c;font-size:12px;margin-top:4px}.bu-p121-head button{border:0;border-radius:50%;background:#eef3ef;color:#263c31;font-size:23px;width:40px;height:40px}.bu-p121-card{border:1px solid #cbded2;border-radius:14px;padding:14px;background:#f5faf6}.bu-p121-status{font-size:15px;font-weight:600;line-height:1.5}.bu-p121-sections{margin:8px 0;color:#365849;line-height:1.6}#buP121Progress{margin:6px 0;color:#286f52;font-weight:700}.bu-p121-primary{width:100%;border:0;border-radius:10px;background:#286f52;color:#fff;padding:12px;font-size:15px;font-weight:700;min-height:45px}.bu-p121-primary:disabled,.bu-p121-details button:disabled{opacity:.5}.bu-p121-mode{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:15px 2px;border-bottom:1px solid #dce5dd}.bu-p121-mode input{appearance:none;flex:0 0 44px;width:44px;height:26px;background:#bac8bf;border:1px solid #a8b9ae;border-radius:20px;position:relative;cursor:pointer}.bu-p121-mode input:checked{background:#286f52;border-color:#286f52}.bu-p121-mode input::before{content:"";position:absolute;inset-block-start:3px;inset-inline-start:3px;width:18px;height:18px;border-radius:50%;background:white;box-shadow:0 1px 3px #0003}.bu-p121-mode input:checked::before{inset-inline-start:21px}.bu-p121-mode input:focus-visible{outline:2px solid #456f56;outline-offset:2px}.bu-p121-details{font-size:13px;padding-top:12px;color:#496357}.bu-p121-details button{background:#eaf1ec;color:#29463a;border:1px solid #bfd0c3;border-radius:9px;padding:8px 12px}.bu-p121-details summary{cursor:pointer;font-weight:650}#basairUniversalP122Notice{position:fixed;z-index:2147483490;top:12px;left:12px;right:12px;max-width:540px;margin:auto;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;background:#fffdf6;color:#263c31;border:1px solid #bbab7d;border-radius:12px;box-shadow:0 4px 18px #0002;font:14px system-ui,sans-serif}#basairUniversalP122Notice span{flex:1;min-width:100px}#basairUniversalP122Notice button{background:#286f52;color:#fff;border:0;border-radius:8px;padding:8px}';
    document.head.appendChild(s);
  }
  var api={open:display,check:check,install:install,processSignedUpdate:processSignedUpdate,rollback:rollback,readAsset:readAsset,resourceUrl:resourceUrl,activeModules:[],deliveryModes:['notify','automatic'],baseVersion:APP_VERSION,channel:'owner-qa',ready:!!(window.crypto?.subtle&&window.indexedDB),protectedModules:PROTECTED.slice(),info:async function(){var s=await readState();return {appVersion:APP_VERSION,sequence:s.highestSequence,modules:Object.keys(s.active).map(id=>({id,version:s.active[id].version,label:LABELS[id]})),pending:!!s.trial};},status:function(){return events.slice();}};
  window.BasairUniversalOTA=api;
  function mountUi(){
    styling();installButton();
    var scheduled=false;
    new MutationObserver(function(entries){
      if(scheduled)return;
      var relevant=entries.some(e=>[...e.addedNodes].some(n=>n.nodeType===1&&
        (n.id==='bqP26Menu'||n.id==='p92MenuButton'||n.id==='bqMoreCenter'||
         n.querySelector?.('#bqP26Menu,#p92MenuButton,#bqMoreCenter'))));
      if(relevant){scheduled=true;requestAnimationFrame(()=>{scheduled=false;installButton();});}
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountUi);else mountUi();
  window.__BASAIR_FACTORY_START__=start();
  window.__BASAIR_FACTORY_START__.then(async function(){
    var saved=await checkpoint('transfer').catch(function(){return null});
    if(saved?.total)notifyProgress(saved.done,saved.total);
    queuePoll(1500);
  });
  document.addEventListener('visibilitychange',function(){if(!document.hidden){queuePoll(500);maybeApply();}});
  window.addEventListener('online',function(){updateBackoff=2500;queuePoll(100);});
})();
