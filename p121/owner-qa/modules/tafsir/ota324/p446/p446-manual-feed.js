/* BASAIR P129 — deterministic manual Tafsir verse cursor after Follow stop: local follow stop/settings, note and copy/image.
   Signed modular OTA: module "tafsir" only; no Quran text, Tilawa, audio or native code changes.
   Runs after the existing B231/P120 reader. Keep P120's seamless DOM and no-flash transition. */
(function () {
  'use strict';
  if (window.__BASAIR_TAFSIR_P130__) return;
  var VERSION = 'P445-BIDIRECTIONAL-ANCHOR-PREFETCH';
  var KEY = 'basair:tafsir:p124:resume';
  var held = null, holdTimer = 0, blockClickUntil = 0, intended = false;
  var followHold = null, followHoldTimer = 0, followLongUntil = 0, manualStopAt = 0;
  var resumeAttempts = 0, lastObserved = '';
  var observer = null, scheduled = false, exportBusy = false;
  var exportURL = null;
  var lastLiveRunning = null, manualScrollAt = 0, feedBusy = false, feedKey = '', feedScheduled = false;
  var feedWaitTimer = 0, feedRetryAt = 0, prefillCount = 0, manualPointer = null;
  var feedObserver = null, readerLifecycleObserver = null;
  var followOwnsReader = false, lastMode = '', cleanupCount = 0;
  var autoStartToken = 0, resetInFlight = false;
  var manualEpoch = 0, manualPending = null, manualGateAt = 0;
  var manualGateReason = '', manualLastGestureAt = 0, manualGestures = 0, manualDirection=0, anchorUntil=0, wasFollowing=false, topY=null, topDelta=0;
  var manualLastRequested = '', manualCompleted = new Set(), manualFaulted = new Set();
  var manualSource = '', manualChanging = false, lastManualReaderState = '', manualBaseArticle=null;
  // P167: a failed asynchronous STEP5 attempt may be retried once after a NEW real touch gesture.
  var manualFailures=new Map(), documentSwipe=null;
  var pendingMutationObserver = null, p168Initialized=false, p168InitRetries=0;
  var E = function (id) { return document.getElementById(id); };
  function inTafsir() { var r = E('tafsirReader'); return !!(r && r.classList.contains('active')); }
  function api() { return window.__BASAIR_TAFSIR_R114__; }
  function step() { return window.__BASAIR_TAFSIR_STEP2__; }
  function toast(s) { try { var c = window.__BASAIR_TAFSIR_CORE__; if (c && c.toast) {c.toast(s); return;} if (typeof window.toast === 'function') window.toast(s); } catch (_) {} }
  function state() { try { return step() && step().state && step().state(); } catch (_) { return null; } }
  function art() {
    var host = E('tafsirAyahs'); if (!host) return null;
    var rows = host.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)');
    if (!rows.length) return null;
    // Manual reading can append verses without Step2.open. The article around
    // the reading line is the current verse, not the oldest mounted article.
    var top = Math.max(130, Math.min(window.innerHeight*.56,window.innerHeight-145)), best = null, dist = Infinity;
    for (var i=0;i<rows.length;i++) {
      var r=rows[i].getBoundingClientRect();
      if (r.height<1) continue;
      var d=r.top<=top&&r.bottom>=top ? 0 : Math.min(Math.abs(r.top-top),Math.abs(r.bottom-top));
      if(d<dist){best=rows[i];dist=d;}
    }
    return best||rows[0];
  }
  function clean(x) { return String(x || '').replace(/\s+/g, ' ').trim(); }
  function verseRecord(node) {
    var st = state() || {}, row = node && node.closest && node.closest('.v194T2Ayah'),
      bar = row && row.querySelector('.basairB231AyahActions');
    var a = Number(row && (row.getAttribute('data-t2ayah') || row.getAttribute('data-t5-a'))) || Number(bar && bar.getAttribute('data-a')) || Number(st.a) || 1;
    var s = Number(row && row.getAttribute('data-t5-s')) || Number(bar && bar.getAttribute('data-s')) || Number(st.s) || 1;
    var type = String(row && row.getAttribute('data-t5-type') || bar && bar.getAttribute('data-type') || st.type || 'basair');
    return {s:s, a:a, type:type};
  }
  function valid(r) { return r && r.s>=1 && r.s<=114 && r.a>=1 && r.a<=286; }
  function same(a,b) { return a && b && Number(a.s)===Number(b.s) && Number(a.a)===Number(b.a) && String(a.type)===String(b.type); }
  function remember(r, scroll) {
    if (!valid(r)) return;
    try {localStorage.setItem(KEY,JSON.stringify({s:r.s,a:r.a,type:r.type,at:Date.now(),scroll:Number(scroll)||0}));} catch (_) {}
    lastObserved = r.s+':'+r.a+':'+r.type;
  }
  function saved() { try { var o = JSON.parse(localStorage.getItem(KEY)||'null'); return valid(o)?o:null; } catch (_) {return null;} }
  function position() {
    var host = E('tafsirAyahs'); if (!host) return 0;
    var el = host; while(el && el!==document.body) {
      try { if (/(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight>el.clientHeight+4) return el.scrollTop||0; } catch (_) {}
      el = el.parentElement;
    }
    return (document.scrollingElement||document.documentElement).scrollTop||0;
  }
  function currentRecord() {
    var active = art();
    if (active) return verseRecord(active);
    var st = state(); return st?{s:Number(st.s),a:Number(st.a),type:String(st.type||'basair')}:saved();
  }
  function stopFromUser() {
    // Always invoke the original reader's stop, including during handoff.
    // The former P124 retry watchdog could restart a deliberate stop.
    intended=false;resumeAttempts=0;manualStopAt=Date.now();++autoStartToken;resetInFlight=false;
    var p=currentRecord();if(valid(p))remember(p,position());
    // A prior transient fetch error must not permanently lock this verse after Follow stops.
    manualFaulted.clear();manualFailures.clear();
    if(manualPending)cancelPendingManual('follow-stop');
    var f=api();if(f&&typeof f.stop==='function')f.stop();
    synchronizeReaderMode();renderButtons();
    return true;
  }
  function startFrom(r) {
    if (!inTafsir()) return false;
    var f=api(),t=step(),current=currentRecord();
    if(!f||!f.start) {toast('متابعة التفسير غير جاهزة');return false;}
    r=valid(r)?r:current||saved();
    if(!valid(r)) {toast('اختر آية أولًا');return false;}
    intended=true;manualStopAt=0;
    var status=f.status&&f.status();
    if(status&&status.running){remember(current||r,position());renderButtons();return true;}
    // Preserve verse and scroll coordinates on resume; avoid re-opening it.
    if(same(current,r)&&art()){
      remember(r,position());f.start();renderButtons();return true;
    }
    if(!t||!t.open){intended=false;toast('تعذر تحديد الآية المطلوبة');return false;}
    try{t.open(r.s,r.a,r.type);}catch(_){intended=false;toast('تعذر فتح الآية');return false;}
    var trials=0;
    (function wait(){
      if(!intended||manualStopAt||!inTafsir())return;
      var now=currentRecord();
      if(same(now,r)&&art()){remember(r,position());f.start();renderButtons();return;}
      if(++trials<100)setTimeout(wait,80);
      else {intended=false;toast('لم يكتمل تحميل الآية؛ أعد المحاولة');renderButtons();}
    })();
    return true;
  }
  function toggleFrom(button) {
    var f=api(),st=f&&f.status&&f.status();
    if((st&&st.running)||intended){stopFromUser();return;}
    var row=button&&button.closest('.v194T2Ayah'),target=row?verseRecord(row):currentRecord();
    if(!row){var s=saved(),cur=currentRecord();if(s&&cur&&same(s,cur))target=s;}
    startFromVisible(row);
  }
  function settings(){
    var f=api();
    if(f&&typeof f.settings==='function'){f.settings();return true;}
    toast('إعدادات سرعة المتابعة غير متاحة');return false;
  }
  function renderButtons(force){
    var f=api(),on=!!(f&&f.status&&f.status().running);
    if(!force && lastLiveRunning===on) return;
    lastLiveRunning=on;
    document.querySelectorAll('#tafsirAyahs .basairB231AyahActions [data-p125-follow]').forEach(function(b){
      b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('p125-on',on);
      var label=b.querySelector('b'),labelText=on?'إيقاف':'متابعة';
      if(label&&label.textContent!==labelText)label.textContent=labelText;
      var icon=b.querySelector('span'),iconText=on?'Ⅱ':'▶';
      if(icon&&icon.textContent!==iconText)icon.textContent=iconText;
      b.title=on?'إيقاف المتابعة — اضغط مطولًا لضبط السرعة':'متابعة من هذه الآية — اضغط مطولًا لضبط السرعة';
    });
  }
  function restoreTopNote(row){
    // P124 formerly transformed this small note chip into a follow button.
    // Restore the original small note and its original R3 click handler.
    row.querySelectorAll('.p124FollowAboveTools').forEach(function(w){w.remove();});
    row.querySelectorAll('button[data-p124-follow]').forEach(function(b){
      if(b.closest('.basairB231AyahActions'))return;
      b.removeAttribute('data-p124-follow');b.classList.remove('p124Follow','p124-on');
      if(b.hasAttribute('data-r3-note-pos')||b.classList.contains('b263r3NoteChip')){
        b.classList.add('b263r3NoteChip');
        b.innerHTML='<span>✎</span><b>ملاحظة</b>';
        b.setAttribute('aria-label','ملاحظة الآية');
      }else if(b.hasAttribute('data-r2-action')){
        b.setAttribute('data-r2-action','note');b.innerHTML='<span>✎</span><b>ملاحظة</b>';
      }
    });
  }
  function decorate(){
    if(!inTafsir())return;
    var items=E('tafsirAyahs');if(!items)return;
    items.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)').forEach(function(row){
      var tool=row.querySelector('.basairB231AyahActions');if(!tool)return;
      restoreTopNote(row);
      // P168: the original B231 renderer can reinsert its native Note after a
      // P166-created Follow. Never allow FIVE direct actions or two Follow
      // owners. P130 is the single authority for the visible Follow control.
      var followButtons=Array.prototype.slice.call(tool.querySelectorAll(':scope > button[data-p125-follow]'));
      var nativeNote=tool.querySelector(':scope > button[data-r2-action="note"]');
      var b=followButtons.find(function(btn){return !btn.classList.contains('bq166Follow')})||followButtons[0]||nativeNote;
      if(!b){ // Some Android builds rebuild a toolbar without a native Note.
        b=document.createElement('button');b.type='button';b.className='p125Follow';
        tool.insertBefore(b,tool.firstChild);
      }
      if(!b.hasAttribute('data-p125-follow')){
        ['data-r2-action','data-b231-action','data-t107-tool','data-t4-action','data-p124-follow'].forEach(function(a){b.removeAttribute(a);});
        b.classList.add('p125Follow');b.setAttribute('data-p125-follow','1');
        b.innerHTML='<span aria-hidden="true">▶</span><b>متابعة</b>';
        b.setAttribute('aria-label','متابعة الآيات — اضغط مطولًا لتحديد السرعة');
      }
      // Native R2/R3 notes are preserved in the DOM; P163 owns the one visible
      // Note below the verse. Never remove stored note data or its click owner.
      if(nativeNote&&nativeNote!==b){
        nativeNote.hidden=true;
        nativeNote.setAttribute('data-bq168-hidden-tool','1');
      }
      followButtons.forEach(function(extra){if(extra!==b)extra.remove()});
      if(tool.firstElementChild!==b)tool.insertBefore(b,tool.firstChild);
      tool.setAttribute('data-bq168-sole-follow','1');
      var copy=tool.querySelector('[data-b231-action="copy"]');
      if(copy){
        copy.setAttribute('data-p125-copy','1');copy.removeAttribute('data-p124-copy');
        copy.classList.add('p125Copy');
        copy.setAttribute('aria-label','ضغطة قصيرة لنسخ نص الآية، ضغطة مطولة لتصدير صورة الآية');
        copy.title='نسخ نص الآية • اضغط مطولًا لتصدير صورتها';
        if(!copy.querySelector('.p125CopyHint')){
          copy.innerHTML='<span aria-hidden="true" class="p125CopyIcon">⧉</span><b>نسخ نص</b><small class="p125CopyHint">مطولًا: صورة</small>';
        }
      }
      tool.setAttribute('data-p126-ready','1');
    });
    renderButtons(true);syncManualSentinel();
  }
  function scheduleDecorate(){if(scheduled)return;scheduled=true;setTimeout(function(){scheduled=false;decorate();},65);}
  function onClick(ev){
    var b=ev.target&&ev.target.closest&&ev.target.closest('button');
    if(!b||!inTafsir())return;
    // STOP via either control cancels any pending per-ayah start attempts.
    if(b.id==='b114Stop'||(b.id==='basairTafsirR114Follow'&&api()&&api().status&&api().status().running)){
      intended=false;manualStopAt=Date.now();resumeAttempts=0;requestAnimationFrame(maintainReadingStrip);return;
    }
    if(b.id==='basairTafsirR114Follow'&&!api().status().running){
      var host=E('tafsirAyahs');
      if(host&&host.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)').length>1){
        ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
        startFromVisible(art());return;
      }
    }
    if(!b.hasAttribute('data-p125-follow')&&!b.hasAttribute('data-p125-copy'))return;
    ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
    if(b.hasAttribute('data-p125-follow')){
      if(Date.now()<followLongUntil)return;
      toggleFrom(b);return;
    }
    if(Date.now()<blockClickUntil)return;
    var row=b.closest('.v194T2Ayah');if(row)copyVerse(row);
  }
  function followDown(ev){
    var b=ev.target&&ev.target.closest&&ev.target.closest('[data-p125-follow]');
    if(!b||!inTafsir())return;
    clearTimeout(followHoldTimer);
    followHold={id:ev.pointerId,x:ev.clientX,y:ev.clientY};
    followHoldTimer=setTimeout(function(){
      if(!followHold)return;
      followHold=null;followLongUntil=Date.now()+1100;settings();
    },580);
  }
  function followEnd(ev){
    if(!followHold)return;
    if(ev.pointerId!==undefined&&followHold.id!==undefined&&ev.pointerId!==followHold.id)return;
    followHold=null;clearTimeout(followHoldTimer);
  }
  function followMove(ev){
    if(followHold&&(Math.abs((ev.clientX||0)-followHold.x)>12||Math.abs((ev.clientY||0)-followHold.y)>12))followEnd(ev);
  }
  function fallbackCopy(text){
    var input=document.createElement('textarea');input.value=text;input.setAttribute('readonly','');
    input.style.cssText='position:fixed;top:-5000px;opacity:0;pointer-events:none';
    document.body.appendChild(input);input.focus();input.select();
    var ok=false;try{ok=document.execCommand('copy');}catch(_){}input.remove();
    toast(ok?'تم نسخ الآية':'تعذر النسخ');
  }
  function copyVerse(row){
    var q=row.querySelector('.v194T2Qrow .qtext,.qtext'),p=verseRecord(row);
    if(!q||!clean(q.textContent)){toast('نص الآية غير متاح');return;}
    var s=clean(q.textContent),Q=window.__BASAIR_TAFSIR_CORE__&&window.__BASAIR_TAFSIR_CORE__.q||[],su=Q[p.s-1];
    var text='﴿'+s+'﴾\nسورة '+String(su&&su.name||p.s)+'، الآية '+p.a;
    if(navigator.clipboard && navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(function(){toast('تم نسخ الآية')},function(){fallbackCopy(text)});}else fallbackCopy(text);
  }
  function gestureStart(ev){
    var b=ev.target&&ev.target.closest&&ev.target.closest('[data-p125-copy]');
    if(!b||!inTafsir())return;
    clearTimeout(holdTimer);held={button:b,row:b.closest('.v194T2Ayah'),startX:ev.clientX,startY:ev.clientY,id:ev.pointerId};
    holdTimer=setTimeout(function(){
      var h=held;if(!h||!h.row||!inTafsir())return;
      held=null;blockClickUntil=Date.now()+1250;
      exportVerseImage(h.row);
    },620);
  }
  function gestureEnd(ev){
    if(!held)return;
    if(ev.pointerId!==undefined&&held.id!==undefined&&ev.pointerId!==held.id)return;
    held=null;clearTimeout(holdTimer);
  }
  function gestureMove(ev){if(!held)return;if(Math.abs((ev.clientX||0)-held.startX)>12||Math.abs((ev.clientY||0)-held.startY)>12)gestureEnd(ev);}
  function canvasSize(row){
    var b=row.querySelector('.v194T2Qrow');return b?b.getBoundingClientRect():null;
  }
  function styleCopy(source,dest){
    var st=getComputedStyle(source),style=dest.style;
    var used=['font','font-family','font-size','font-weight','line-height','color','background','background-color','background-image','border','border-color','border-width','border-style','border-radius','padding','margin','direction','text-align','letter-spacing','word-spacing','text-shadow','display','white-space','box-shadow','min-height','height','width','box-sizing','justify-content','align-items','gap','flex','vertical-align'];
    for(var i=0;i<used.length;i++){var name=used[i];try{style.setProperty(name,st.getPropertyValue(name))}catch(_){}}
    for(var x=0;x<source.children.length&&x<dest.children.length;x++)styleCopy(source.children[x],dest.children[x]);
  }
  function foreignObjectBlob(row){
    return new Promise(function(resolve,reject){
      var original=row.querySelector('.v194T2Qrow');if(!original)return reject(new Error('verse-not-found'));
      var computed=original.getBoundingClientRect(),width=Math.max(280,Math.ceil(computed.width)),height=Math.max(80,Math.ceil(computed.height));
      var clone=original.cloneNode(true);styleCopy(original,clone);
      clone.style.boxSizing='border-box';clone.style.width=width+'px';clone.style.height='auto';clone.style.minHeight=height+'px';clone.style.margin='0';
      clone.setAttribute('xmlns','http://www.w3.org/1999/xhtml');
      var safe=new XMLSerializer().serializeToString(clone);
      var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'"><foreignObject width="100%" height="100%">'+safe+'</foreignObject></svg>';
      var blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),uri=URL.createObjectURL(blob),image=new Image();
      var timeout=setTimeout(function(){URL.revokeObjectURL(uri);reject(new Error('snapshot-timeout'));},3000);
      image.onload=function(){clearTimeout(timeout);URL.revokeObjectURL(uri);try{
        var ratio=Math.min(3,Math.max(2,devicePixelRatio||2)),canvas=document.createElement('canvas');
        canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
        var ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);ctx.drawImage(image,0,0,width,height);
        canvas.toBlob(function(res){res?resolve(res):reject(new Error('snapshot-empty'))},'image/png');
      }catch(e){reject(e)}};
      image.onerror=function(){clearTimeout(timeout);URL.revokeObjectURL(uri);reject(new Error('snapshot-unsupported'))};
      image.src=uri;
    });
  }
  // Fallback when Android WebView prohibits SVG foreignObject rasterization.
  // Reproduce ONLY the Quran verse card; never capture adjacent verses or controls.
  function canvasFallback(row){return new Promise(function(resolve,reject){
    try{
      var q=row.querySelector('.v194T2Qrow .qtext,.qtext');if(!q||!clean(q.textContent))throw Error('missing-text');
      var verse=clean(q.textContent),num=row.querySelector('.v194T2Qrow .anum'),box=row.querySelector('.v194T2Qrow');
      var font=getComputedStyle(q),padding=32,W=980,ratio=2,canvas=document.createElement('canvas');
      var measure=document.createElement('canvas').getContext('2d');
      var fontPx=Math.max(30,Math.min(57,(parseFloat(font.fontSize)||24)*W/Math.max(350,(box&&box.getBoundingClientRect().width)||380)));
      var fam=font.fontFamily||'serif';measure.font=fontPx+'px '+fam;
      var tokens=verse.split(/\s+/),lines=[],line='';
      tokens.forEach(function(word){var cand=line?line+' '+word:word;if(line && measure.measureText(cand).width>W-2*padding){lines.push(line);line=word}else line=cand});if(line)lines.push(line);
      var lh=Math.max(fontPx*2.05,65),H=Math.ceil(padding*2+lines.length*lh+52);canvas.width=W*ratio;canvas.height=H*ratio;
      var ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);
      ctx.fillStyle='#f8f5e8';ctx.fillRect(0,0,W,H);ctx.strokeStyle='#d5c7a6';ctx.lineWidth=3;ctx.strokeRect(3,3,W-6,H-6);
      ctx.direction='rtl';ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillStyle='#57401c';ctx.font=fontPx+'px '+fam;
      lines.forEach(function(l,i){ctx.fillText(l,W-padding,padding+lh*i+lh/2,W-2*padding)});
      ctx.fillStyle='#937b4a';ctx.font='26px '+fam;ctx.textAlign='left';
      ctx.fillText('﴿'+clean(num&&num.textContent||'')+'﴾',padding,H-26);
      canvas.toBlob(function(b){b?resolve(b):reject(new Error('png-empty'))},'image/png');
    }catch(e){reject(e)}
  });}
  function sharePreview(blob,row){
    if(exportURL)try{URL.revokeObjectURL(exportURL)}catch(_){};
    exportURL=URL.createObjectURL(blob);
    var p=verseRecord(row),name='Basair-Ayah-'+p.s+'-'+p.a+'.png';
    var dlg=E('basairP124ExportDialog');
    if(!dlg){dlg=document.createElement('section');dlg.id='basairP124ExportDialog';dlg.className='p124ExportDialog';
      dlg.innerHTML='<div class="p124Shade"></div><div class="p124ExportPanel" dir="rtl" role="dialog" aria-modal="true" aria-label="صورة الآية"><header><b>صورة الآية</b><button type="button" data-p124-close aria-label="إغلاق">×</button></header><img id="p124Image" alt="صورة الآية المحددة"><p>صورة الآية فقط دون الأدوات أو الآيات الأخرى.</p><footer><button type="button" data-p124-save>حفظ الصورة</button><button type="button" data-p124-share>مشاركة الصورة</button></footer></div>';
      document.body.appendChild(dlg);
      dlg.addEventListener('click',function(e){
        if(e.target.closest('[data-p124-close],.p124Shade')){dlg.classList.remove('open');return;}
        if(e.target.closest('[data-p124-save]')){
          var a=document.createElement('a');a.href=exportURL;a.download=dlg.__p126Name;document.body.appendChild(a);a.click();a.remove();return;
        }
        if(e.target.closest('[data-p124-share]')){
          if(navigator.share&&navigator.canShare){try{var f=new File([dlg.__p126Blob],dlg.__p126Name,{type:'image/png'});if(navigator.canShare({files:[f]})){
            navigator.share({files:[f],title:'بصائر القرآن — صورة الآية'}).catch(function(){});return;
          }}catch(_){}}
          toast('احفظ الصورة ثم شاركها من معرض الصور');
        }
      });
    }
    dlg.__p126Blob=blob;dlg.__p126Name=name;E('p124Image').src=exportURL;dlg.classList.add('open');
  }
  function exportVerseImage(row){
    if(exportBusy||!row||!row.isConnected)return;
    exportBusy=true;toast('جارٍ تجهيز صورة الآية…');
    var progress=E('p126ExportProgress');
    if(!progress){progress=document.createElement('div');progress.id='p126ExportProgress';progress.setAttribute('role','status');progress.textContent='◌ جارٍ تجهيز الصورة…';document.body.appendChild(progress);}
    progress.hidden=false;
    // Yield one frame for the busy indicator to paint before costly
    // SVG/Canvas rasterization; never rasterize whole Tafsir page.
    requestAnimationFrame(function(){setTimeout(function(){
      foreignObjectBlob(row).catch(function(){return canvasFallback(row)}).then(function(blob){sharePreview(blob,row)},function(){toast('تعذر إنشاء صورة الآية على هذا الهاتف')}).finally(function(){exportBusy=false;progress.hidden=true});
    },18)});
  }
  // Deliberate Stop must stay stopped. No automatic restart watchdog:
  // on a transient stop the user can tap Follow on the current verse.
  function monitor(){
    synchronizeReaderMode();
    if(!inTafsir()){intended=false;return;}
    var f=api(),st=f&&f.status&&f.status();
    if(st&&st.running){var now=currentRecord();
      if(valid(now)){var key=now.s+':'+now.a+':'+now.type;
        if(key!==lastObserved)remember(now,position());}
    }else if(intended){
      // The original reader stopped (timer, content end or temporary failure).
      intended=false;renderButtons();
    }
  }
  // The native STEP5 window.scroll listener sees only main-tab="tafsir".
  // P129 explicitly owns the manual feed, so neither the native listener nor
  // R114 can race P129 to append a second copy of the same verse.
  // User-visible tab buttons and body selection are left as they are.
  function synchronizeReaderMode(){
    var reader=E('tafsirReader'),f=api();
    if(!reader||!inTafsir()){followOwnsReader=false;wasFollowing=false;return;}
    var status=f&&f.status&&f.status(),running=!!(status&&status.running);
    var tab=reader.getAttribute('data-basair-main-tab')||'tafsir';
    var normal=(tab==='tafsir'||tab==='p128-follow'||tab==='p129-manual');
    if(!normal){followOwnsReader=false;return;}
    var mode=running?'p128-follow':'p129-manual';
    if(tab!==mode) reader.setAttribute('data-basair-main-tab',mode);
    followOwnsReader=running;
    const stopped=wasFollowing&&!running;wasFollowing=running;
    if(stopped){manualDirection=0;manualGateAt=manualGestures;const at=manualGestures;requestAnimationFrame(function(){if(!manualDisabled()&&at===manualGestures)requestManualPrev(true);updateTopTools(0,true)})}
    if(running){
      cancelPendingManual('follow-start');
      var host=E('tafsirAyahs');
      if(host)Array.prototype.forEach.call(host.querySelectorAll('.v194T5Generated'),function(node){
        if(node.classList.contains('b118CarryArticle'))return;
        if(node.getAttribute('data-p128-manual-preexisting')==='1')return;
        node.remove();cleanupCount++;
      });
    }
    lastMode=running?'auto':'manual';
  }
  function markExistingManualArticles(){
    var host=E('tafsirAyahs');if(!host)return;
    host.querySelectorAll('.v194T5Generated').forEach(function(el){el.setAttribute('data-p128-manual-preexisting','1');});
  }
  function startFromVisible(row,record){
    var f=api(),t=step(),r=valid(record)?record:row?verseRecord(row):currentRecord(),host=E('tafsirAyahs');
    if(!f||!valid(r))return false;
    var rows=host&&host.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)');
    if(rows&&rows.length>1&&t&&typeof t.open==='function'){
      // R114 assumes one STEP2 verse at a time. Collapsing an old manual feed
      // on a deliberate Follow tap prevents the first verse being played twice.
      resetInFlight=true;intended=true;manualStopAt=0;var token=++autoStartToken;
      try{t.open(r.s,r.a,r.type)}catch(_){resetInFlight=false;intended=false;return false;}
      var tries=0;
      (function ready(){
        if(token!==autoStartToken||manualStopAt||!intended||!inTafsir()){resetInFlight=false;return;}
        var st=state(),current=host&&host.querySelector('.v194T2Ayah[data-t2ayah]:not(.b118CarryArticle)');
        if(st&&same(st,r)&&current){
          resetInFlight=false;markExistingManualArticles();f.start();synchronizeReaderMode();renderButtons(true);return;
        }
        if(++tries<100)setTimeout(ready,60);else{resetInFlight=false;intended=false;toast('تعذر استئناف الآية المطلوبة');}
      })();return true;
    }
    var ok=startFrom(r);synchronizeReaderMode();return ok;
  }
  // Manual cursor is derived exclusively from validated, non-carry DOM
  // articles. Do NOT use element count as proof of a new verse: that was the
  // repeated-ayah bug in P126/P128 after stopping auto Follow.
  function manualDisabled(){
    if(!inTafsir())return true;
    var reader=E('tafsirReader'),host=E('tafsirAyahs');
    if(!reader||!host||window.__BASAIR_P436_GRAMMAR__?.isOpen?.())return true;
    var tab=reader.getAttribute('data-basair-main-tab')||'tafsir';
    if(tab!=='tafsir'&&tab!=='p129-manual')return true;
    var f=api();return !!(f&&f.status&&f.status().running)||resetInFlight||getComputedStyle(host).display==='none';
  }
  function manualRows(){
    if(!inTafsir())return [];
    var host=E('tafsirAyahs');if(!host)return [];
    var base=host.querySelector('.v194T2Ayah:not(.v194T5Generated):not(.b118CarryArticle)');
    if(base && manualBaseArticle!==base){
      // STEP2 opened a new reader/surah/verse. Old successful transitions
      // must NOT prevent re-reading the same verse in the new DOM chain.
      if(manualBaseArticle){manualCompleted.clear();manualFaulted.clear();manualFailures.clear();cancelPendingManual('reader-replaced');prefetched.clear();if(!api()?.status?.().running){manualDirection=0;manualGateAt=manualGestures;manualLastGestureAt=0}}
      manualBaseArticle=base;if(!api()?.status?.().running)updateTopTools(0,true);
    }
    return Array.prototype.filter.call(host.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)'),function(r){
      return r.getBoundingClientRect().height>0&&r.getAttribute('aria-hidden')!=='true';
    });
  }
  function manualLocation(row){
    if(!row)return null;
    var v=verseRecord(row),q=window.__BASAIR_TAFSIR_CORE__&&window.__BASAIR_TAFSIR_CORE__.q||[];
    var s=Number(v.s),a=Number(v.a),su=q[s-1];
    if(!su||!Number.isInteger(a)||a<1||a>Number(su.count||su.ayahs&&su.ayahs.length||0))return null;
    return {s:s,a:a,type:String(v.type||'basair')};
  }
  function locKey(p){return p?String(p.s)+':'+String(p.a)+':'+p.type:'';}
  function nextLocation(p){
    if(!p)return null;
    var Q=window.__BASAIR_TAFSIR_CORE__&&window.__BASAIR_TAFSIR_CORE__.q||[],su=Q[p.s-1];
    if(!su)return null;
    var count=Number(su.count||su.ayahs&&su.ayahs.length||0);
    if(p.a<count)return {s:p.s,a:p.a+1,type:p.type};
    if(p.s<Q.length)return {s:p.s+1,a:1,type:p.type};
    return null;
  }
  function prevLocation(p){
    if(!p)return null;var Q=window.__BASAIR_TAFSIR_CORE__?.q||[];
    if(p.a>1)return {s:p.s,a:p.a-1,type:p.type};
    if(p.s<=1)return null;var q=Q[p.s-2],count=Number(q?.count||q?.ayahs?.length||0);return count?{s:p.s-1,a:count,type:p.type}:null
  }
  function validatedHead(rows=manualRows()){
    var row=rows[0],p=manualLocation(row);return p?{node:row,location:p,index:0}:null
  }
  // Anchor the actually readable row through prepend and async body growth.
  function scrollRoot(){
    var x=E('tafsirAyahs');while(x&&x!==document.body){try{if(/(auto|scroll)/.test(getComputedStyle(x).overflowY)&&x.scrollHeight>x.clientHeight+4)return x}catch(_){}x=x.parentElement}
    return document.scrollingElement||document.documentElement
  }
  function preserveAnchor(anchor,action,replacement){
    var root=scrollRoot(),before=anchor?.isConnected?anchor.getBoundingClientRect().top:null;
    if(before===null){action();return}
    var style=root.style,prior=['scroll-behavior','overflow-anchor'].map(k=>[k,style.getPropertyValue(k),style.getPropertyPriority(k)]);
    // Native R114 uses this same instantaneous scroll ownership. Disable smooth
    // CSS & delayed browser anchoring only across the synchronous DOM mutation.
    style.setProperty('scroll-behavior','auto','important');style.setProperty('overflow-anchor','none','important');
    try{
      anchorUntil=performance.now()+250;action();if(!anchor.isConnected)anchor=typeof replacement==='function'?replacement():null;if(!anchor?.isConnected)return;
      var delta=anchor.getBoundingClientRect().top-before;
      if(Math.abs(delta)>.8){for(var n=0;n<2&&Math.abs(delta)>.8;n++){root.scrollTop=Math.max(0,Math.min(root.scrollHeight-root.clientHeight,root.scrollTop+delta));delta=anchor.getBoundingClientRect().top-before}manualStat.anchorCorrections++;manualStat.maxAnchorResidual=Math.max(manualStat.maxAnchorResidual,Math.abs(delta));}
      topY=root.scrollTop||0;
    }finally{for(const [k,v,priority] of prior){if(v)style.setProperty(k,v,priority);else style.removeProperty(k)}}
  }
  function preserveBeforeRow(row,action){
    var anchor=art(),rect=row?.getBoundingClientRect(),reader=E('tafsirReader');
    if(reader&&anchor&&anchor!==row&&rect&&rect.bottom<=Math.max(topOffset()+4,Math.min(window.innerHeight*.56,window.innerHeight-145))&&(row.compareDocumentPosition(anchor)&Node.DOCUMENT_POSITION_FOLLOWING))preserveAnchor(anchor,action);else action()
  }
  function validatedTail(rows=manualRows()){
    var seen=new Set(),tail=null;
    for(var i=0;i<rows.length;i++){
      var p=manualLocation(rows[i]),k=locKey(p);
      if(!p||seen.has(k))continue;
      if(tail){
        var expect=nextLocation(tail.location);
        if(!expect||locKey(expect)!==k)break;
      }
      seen.add(k);tail={node:rows[i],location:p,index:i};
    }
    return tail;
  }
  // P437: authoritative manual cursor and one-ayah lookahead. STEP5's
  // legacy getPack reads the selected ayah instead of the requested next one,
  // and its private LOADING flag can hang through navigation. Do not use it.
  var prefetched=new Map(),manualStat={prefetches:0,appends:0,prepends:0,retries:0,stale:0,unavailable:0,anchorCorrections:0,maxAnchorResidual:0};
  function sourceApi(){return window.__BASAIR_TAFSIR_B258__;}
  function el(tag,cls,txt){var x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x}
  function recordName(type){return sourceApi()?.sourceMeta?.(type)?.name||'التفسير المحدد'}
  function canonicalField(title,kind,text,source){
    var f=el('section','v194T2Field '+kind),h=el('div','v194T2FieldTitle');
    h.append(el('b','',title));if(source)h.append(el('small','',source));f.append(h,el('p','',text));return f
  }
  function addSource(body,p,record){
    var markup=sourceApi()?.sourceLine?.(p.type,p.s,p.a,record||null);
    if(markup)body.insertAdjacentHTML('beforeend',markup);
  }
  function pendingField(p,kind){
    var label=recordName(p.type);
    if(kind==='official')return canonicalField(label,'pending','تُفتح مادة هذا التفسير من المصدر الرسمي؛ لا يوجد نص محلي مثبت داخل التطبيق.','المصدر الرسمي');
    if(kind==='wait'){var x=canonicalField(label,'pending','جارٍ تحميل تفسير الآية المحددة…','تحميل الآية');x.classList.add('p437NextLoading');return x}
    var f=canonicalField(label,'pending','لم تتوفر مادة هذه الآية من المصدر المحدد الآن. يمكنك متابعة القراءة أو إعادة المحاولة.','تعذر التحميل');
    var b=el('button','b258Retry','إعادة المحاولة');b.type='button';b.dataset.p437Retry='1';f.append(b);return f
  }
  function exactRecord(p,x){
    var r=x?.record||x;
    return r&&r.type===p.type&&Number(r.s)===p.s&&Array.isArray(r.ayahs)&&r.fallback!==true&&typeof r.ayahs[p.a-1]==='string'&&r.ayahs[p.a-1].trim()?r:null
  }
  function prefetch(p,retry){
    if(p?.type==='basair-expanded'){return {expanded:true,promise:window.__BASAIR_P436_SOURCE__?.exactAyah?.(p.s,p.a,null)}}
    if(window.__BASAIR_P436_SOURCE__?.isReferenceActive?.(p?.type))return {reference:true,promise:window.__BASAIR_P436_SOURCE__.referenceAyah(p.type,p.s,p.a)};
    if(!p||p.type==='basair'||p.type==='muharrar')return null;
    var key=locKey(p),entry=prefetched.get(key);
    if(entry&&!retry)return entry;
    if(entry&&entry.pending)return entry;
    var api=sourceApi();if(!api?.ensureAyah)return null;
    entry={pending:true,failedAt:0,result:null,promise:null};prefetched.set(key,entry);
    // Cache is only a small lookahead; the existing authenticated B258 store
    // remains the source of truth. Never write a new cache or change sources.
    for(var k of prefetched.keys()){if(prefetched.size<=8)break;if(k!==key&&!prefetched.get(k).pending)prefetched.delete(k)}
    manualStat.prefetches++;
    var prior=[...prefetched.entries()].find(([k,v])=>k!==key&&v.pending&&k.startsWith(p.s+':')&&k.endsWith(':'+p.type));
    entry.promise=Promise.resolve(prior?.[1]?.promise).then(()=>api.ensureAyah(p.type,p.s,p.a)).then(x=>{
      var r=exactRecord(p,x);if(!r)throw Error('source-identity-mismatch');
      entry.result={record:r,cached:!!x?.cached};return entry.result
    }).catch(()=>{entry.failedAt=Date.now();return null}).finally(()=>{entry.pending=false});
    return entry
  }
  function rowStillHere(row,p){return row.isConnected&&inTafsir()&&E('tafsirReader')?.dataset.p436Expanded!=='1'&&locKey(manualLocation(row))===locKey(p)&&String(state()?.type||p.type)===p.type}
  function renderLater(row,p,retry){
    if(p.type==='basair-expanded'){window.__BASAIR_P436_SOURCE__?.renderRow?.(row,p,null,prefetch(p,retry)?.promise);return}
    if(window.__BASAIR_P436_SOURCE__?.isReferenceActive?.(p.type)){window.__BASAIR_P436_SOURCE__.renderReferenceRow(row,p,null,prefetch(p,retry)?.promise);return}
    var body=row.querySelector('.v194T2Body');if(!body)return;
    var seq=Number(row.dataset.p437Read||0)+1;row.dataset.p437Read=String(seq);
    var entry=prefetch(p,retry);body.replaceChildren(pendingField(p,'wait'));addSource(body,p);
    function paint(result){
      if(!rowStillHere(row,p)||Number(row.dataset.p437Read)!==seq){manualStat.stale++;return}
      preserveBeforeRow(row,function(){
      body.replaceChildren();
      var r=exactRecord(p,result);
      if(r){
        var t=new DOMParser().parseFromString(r.ayahs[p.a-1],'text/html').body.textContent||'';
        body.append(canonicalField(recordName(p.type),'external',t.trim(),result.cached?'محفوظ محليًا':'تم تحميل الآية المحددة'));addSource(body,p,r);
      }else{body.append(pendingField(p,'error'));addSource(body,p);manualStat.unavailable++}
      });scheduleDecorate()
    }
    // A slow network must not prevent the next canonical verse from
    // appearing. Show a bounded pending state; late valid content may still
    // replace it while the same row/source is current, never after retry.
    if(!entry){paint(null);return}
    if(entry.result){paint(entry.result);return}
    if(entry.failedAt&&!entry.pending){paint(null);return}
    var timed=setTimeout(()=>paint(null),8000);
    entry.promise.then(x=>{clearTimeout(timed);if(x||!row.querySelector('[data-p437-retry]'))paint(x)});
  }
  function buildManualArticle(p){
    var q=window.__BASAIR_TAFSIR_CORE__?.q||[],verse=q[p.s-1]?.ayahs?.[p.a-1];if(!verse?.t)return null;
    var row=el('article','ayah v194T2Ayah v194T5Ayah v194T5Generated');row.id='ta-'+p.s+'-'+p.a;
    row.dataset.t5S=String(p.s);row.dataset.t5A=String(p.a);row.dataset.t5Type=p.type;
    var meta=el('div','v194T5AyahMeta');meta.append(el('span','','سورة '+q[p.s-1].name),el('span','','الآية '+p.a));row.append(meta);
    var qrow=el('div','qrow v194T2Qrow'),qt=el('div','qtext');
    for(var w of String(verse.t).split(/(\s+)/)){if(/^\s+$/.test(w)){qt.append(document.createTextNode(w));continue}if(!w)continue;var n=el('span','v194T5Word',w);n.dataset.t5Word=w;n.dataset.s=String(p.s);n.dataset.a=String(p.a);qt.append(n)}
    qrow.append(el('span','anum',String(p.a)),qt);row.append(qrow);
    var body=el('div','v194T2Body');row.append(body);
    if(p.type==='basair'){
      var sections=window.__BASAIR_B248_TAFSIR_TOUCH__?.sections?.(p.s,p.a)||[];
      for(var f of sections){if(f?.text)body.append(canonicalField(f.title,f.key,f.text,f.source))}
      if(!body.children.length)body.append(canonicalField(recordName(p.type),'pending','لا توجد مادة بصائر محلية لهذه الآية بعد.','مادة المشروع'));
      addSource(body,p)
    }else if(p.type==='muharrar'){body.append(pendingField(p,'official'));addSource(body,p)}
    else body.append(pendingField(p,'wait'));
    return row
  }
  function syncManualSentinel(){
    if(!inTafsir())return;
    var sentinel=E('v194T5Sentinel');if(!sentinel||window.__BASAIR_P436_GRAMMAR__?.isOpen?.())return; // Preserve the covered reader's layout and scroll range.
    var disabled=manualDisabled(),rows=manualRows(),last=validatedTail(rows),p=last&&nextLocation(last.location);
    sentinel.classList.toggle('p129-manual-sentinel',!disabled);
    var btn=sentinel.querySelector('[data-p126-next]');
    if(!btn){btn=el('button','','');btn.type='button';btn.dataset.p126Next='1';sentinel.append(btn)}
    var txt=manualPending?'جارٍ تجهيز الآية التالية…':p?'عرض الآية التالية ↓':'تم الوصول إلى آخر القرآن الكريم';
    if(btn.textContent!==txt)btn.textContent=txt;
    btn.disabled=disabled||!!manualPending||!p;
    var aria=p?'تحميل الآية '+p.a+' من سورة '+p.s:'نهاية القرآن الكريم';if(btn.getAttribute('aria-label')!==aria)btn.setAttribute('aria-label',aria);
    if(!disabled&&p&&!E('tafsirAyahs')?.querySelector('.v194T2Ayah:not(.v194T5Generated) .b258AyahLoading')&&!last.node.querySelector('.p437NextLoading'))prefetch(p,false);
    var head=validatedHead(rows),prior=head&&prevLocation(head.location);if(!disabled&&prior)prefetch(prior,false)
  }
  function manualNearEnd(){
    var last=validatedTail();if(!last)return false;
    return last.node.getBoundingClientRect().bottom<=(window.innerHeight||720)+Math.max(250,(window.innerHeight||720)*.45);
  }
  function cancelPendingManual(reason){manualPending=null;feedBusy=false;manualGateReason=reason||'';manualEpoch++}
  function requestManualNext(force){
    synchronizeReaderMode();
    if(manualDisabled()||manualPending||(!force&&(manualDirection!==1||!manualNearEnd()||Date.now()-manualLastGestureAt>3500||manualGestures<=manualGateAt)))return false;
    var tail=validatedTail(),p=tail&&nextLocation(tail.location),host=E('tafsirAyahs'),sentinel=E('v194T5Sentinel');
    if(!tail||!p||!host||!sentinel||sentinel.parentNode!==host||(!force&&manualDirection!==1))return false;
    // A pending B258 initial navigation still owns its root; its eventual
    // replacement would discard every appended verse. Resume on mutation.
    if(host.querySelector('.v194T2Ayah:not(.v194T5Generated) .b258AyahLoading'))return false;
    var key=locKey(p),transition=locKey(tail.location)+'>'+key;
    if(manualRows().some(n=>locKey(manualLocation(n))===key))return false;
    var row=buildManualArticle(p);if(!row)return false;
    manualPending={target:key};feedBusy=true;manualGateAt=manualGestures;
    try{
      host.insertBefore(row,sentinel);manualCompleted.add(transition);manualStat.appends++;
      if(p.type!=='basair'&&p.type!=='muharrar')renderLater(row,p,false)
    }finally{manualPending=null;feedBusy=false}
    syncManualSentinel();scheduleDecorate();return true
  }
  function manualNearStart(){var head=validatedHead();if(!head)return false;return head.node.getBoundingClientRect().top>=topOffset()-Math.max(230,(window.innerHeight||720)*.45)}
  function requestManualPrev(force){
    synchronizeReaderMode();
    if(manualDisabled()||manualPending||(!force&&(manualDirection!==-1||!manualNearStart()||Date.now()-manualLastGestureAt>3500||manualGestures<=manualGateAt)))return false;
    var head=validatedHead(),prior=head&&prevLocation(head.location),host=E('tafsirAyahs');
    if(!head||!prior||!host||head.node.parentNode!==host||(!force&&manualDirection!==-1))return false;
    if(host.querySelector('.v194T2Ayah:not(.v194T5Generated) .b258AyahLoading'))return false;
    var key=locKey(prior);if(manualRows().some(n=>locKey(manualLocation(n))===key))return false;
    var row=buildManualArticle(prior);if(!row)return false;row.dataset.p445Prepended='1';
    manualPending={target:key};feedBusy=true;manualGateAt=manualGestures;
    try{
      // When Stop leaves an outgoing R114 verse actually on screen, preserve
      // the visible paragraph of that same verse, not a later offscreen row.
      const carries=[...host.querySelectorAll('.b118CarryArticle')].filter(old=>locKey(manualLocation(old))===key),carry=carries[0];
      const line=Math.max(topOffset()+20,Math.min(window.innerHeight*.56,window.innerHeight-145)),cr=carry?.getBoundingClientRect();
      const visibleCarry=!!(cr&&cr.top<=line&&cr.bottom>=line),paras=visibleCarry?[...carry.querySelectorAll('.v194T2Body .v194T2Field p')]:[];
      const pi=paras.findIndex(n=>{const r=n.getBoundingClientRect();return r.top<=line&&r.bottom>=line}),anchor=visibleCarry?(paras[pi]||carry):head.node;
      preserveAnchor(anchor,function(){
        // R114 owns the old inert carries; never re-use a node it may delete.
        for(const old of carries)old.remove();
        host.insertBefore(row,head.node);
        if(prior.type!=='basair'&&prior.type!=='muharrar')renderLater(row,prior,false);
        window.__BASAIR_TAFSIR_NATIQ_P132__?.refreshRowsNow?.([row]);window.__BASAIR_TAFSIR_P177_FINAL__?.refreshRowsNow?.([row]);
      },()=>pi>=0?row.querySelectorAll('.v194T2Body .v194T2Field p')[pi]||row:row);
      manualCompleted.add(key+'>'+locKey(head.location));manualStat.prepends++;
    }finally{manualPending=null;feedBusy=false}
    syncManualSentinel();scheduleDecorate();return true
  }
  function maybeLoadNext(force){return requestManualNext(!!force)}
  // P130: retire only fully off-screen P120 carries; keep visible text still.
  // Browser scroll anchoring may already compensate; correct only residual delta.
  function maintainReadingStrip(){
    var host=E('tafsirAyahs'),f=api(),st=f&&f.status&&f.status();
    if(!host||!inTafsir()||window.__BASAIR_P436_GRAMMAR__?.isOpen?.()||(st&&st.running))return;
    var anchor=art(),edge=topOffset();
    function preserve(action){preserveAnchor(anchor,action)}
    host.querySelectorAll('.b118CarryArticle').forEach(function(old){
      if(old.isConnected&&old.getBoundingClientRect().bottom<edge-8)
        preserve(function(){old.remove()});
    });
    var sentinel=E('v194T5Sentinel'),articles=host.querySelectorAll('.v194T2Ayah:not(.b118CarryArticle)');
    var last=articles[articles.length-1];
    if(sentinel&&last&&sentinel.parentElement===host&&last.parentElement===host&&
       (sentinel.compareDocumentPosition(last)&Node.DOCUMENT_POSITION_FOLLOWING)){
      preserve(function(){host.insertBefore(sentinel,last.nextSibling)});
    }
    var now=art(),p=now&&verseRecord(now);
    if(valid(p)&&lastObserved!==p.s+':'+p.a+':'+p.type){remember(p,position());if(p.type==='basair-expanded'||window.__BASAIR_P436_SOURCE__?.isReferenceActive?.(p.type))window.__BASAIR_P436_SOURCE__?.visible?.(p)}
  }
  function topOffset(){var h=document.querySelector('.top.v191Top');if(!h)return 0;var box=h.getBoundingClientRect();return Math.max(0,Math.min(110,box.bottom))}
  function updateTopTools(dir,force){
    var reader=E('tafsirReader'),wrap=E('basairTafsirToolsWrap');if(!inTafsir()||!reader||!wrap)return;
    var root=scrollRoot(),y=root.scrollTop||0,top=topOffset(),r=wrap.getBoundingClientRect();
    if(reader.style.getPropertyValue('--p445-tool-top')!==top+'px')reader.style.setProperty('--p445-tool-top',top+'px');
    // One in-flow element; returning from the top of the viewport reveals it
    // without changing the scroll range, layout, or verse selection.
    if(force||y<90||r.top>top+6){reader.dataset.p445TopTools='show';topDelta=0}
    else if(dir){if(Math.sign(topDelta)!==dir)topDelta=0;topDelta+=dir*12;if(Math.abs(topDelta)>=12)reader.dataset.p445TopTools=dir<0?'show':'hide'}
    var hidden=reader.dataset.p445TopTools==='hide'&&r.top<=top+6;
    if(wrap.inert!==hidden)wrap.inert=hidden;if(hidden){if(wrap.getAttribute('aria-hidden')!=='true')wrap.setAttribute('aria-hidden','true')}else if(wrap.hasAttribute('aria-hidden'))wrap.removeAttribute('aria-hidden');
    topY=y;
  }
  function handleScroll(){
    if(!inTafsir())return;var y=scrollRoot().scrollTop||0,dy=topY===null?0:y-topY;
    if(performance.now()<anchorUntil){topY=y;scheduleFeed();return}
    if(Math.abs(dy)>3){const intent=Date.now()-manualLastGestureAt<1200&&manualDirection?manualDirection:Math.sign(dy);updateTopTools(intent,false)}
    else if(topY===null)updateTopTools(0,true);
    scheduleFeed()
  }
  function scheduleFeed(){
    if(feedScheduled||window.__BASAIR_P436_GRAMMAR__?.isOpen?.())return;
    feedScheduled=true;
    requestAnimationFrame(function(){feedScheduled=false;maintainReadingStrip();syncManualSentinel();if(manualDirection===-1)requestManualPrev(false);else if(manualDirection===1)requestManualNext(false)});
  }
  function markManualGesture(dir){manualDirection=dir<0?-1:1;manualLastGestureAt=Date.now();manualScrollAt=manualLastGestureAt;++manualGestures;updateTopTools(manualDirection,false)}
  function setupManualFeed(){
    var reader=E('tafsirReader');if(!reader)return;
    // Native R114 handles its buttons on document capture. Observe on window
    // only; after native Stop, restore the previous verse in that next frame.
    window.addEventListener('click',function(ev){const b=ev.target?.closest?.('#b114Stop,#basairTafsirR114Follow');if(!b||!inTafsir()||!api()?.status?.().running)return;requestAnimationFrame(function(){if(!api()?.status?.().running)synchronizeReaderMode()})},true);
    // P167 Android/WebView: touchend is delivered even when the scroll surface is
    // already at its bottom and no scroll event fires. Capture the actual swipe;
    // never synthesize scroll gestures or request an ayah while Follow is running.
    document.addEventListener('touchstart',function(ev){
      documentSwipe=null;
      if(!inTafsir()||!ev.target.closest||!ev.target.closest('#tafsirReader,#tafsirAyahs'))return;
      if(ev.target.closest('button,input,select,textarea,[role="button"],.p124ExportDialog'))return;
      var t=ev.touches&&ev.touches[0];if(t)documentSwipe={id:t.identifier,x:t.clientX,y:t.clientY,at:Date.now(),marked:0};
    },{capture:true,passive:true});
    function touchDirection(ev,end){
      var sw=documentSwipe;if(!sw||!inTafsir())return;
      var t=(end?ev.changedTouches:ev.touches)?.[0];if(!t||t.identifier!==sw.id)return;
      var dy=sw.y-t.clientY,dx=sw.x-t.clientX;if(Math.abs(dy)<(end?26:18)||Math.abs(dx)>Math.abs(dy)*.9)return;
      var dir=Math.sign(dy);if(sw.marked!==dir){sw.marked=dir;sw.x=t.clientX;sw.y=t.clientY;markManualGesture(dir)}
      if(!manualDisabled())scheduleFeed()
    }
    document.addEventListener('touchmove',ev=>touchDirection(ev,false),{capture:true,passive:true});
    document.addEventListener('touchend',function(ev){touchDirection(ev,true);documentSwipe=null;if(!manualDisabled())scheduleFeed()},{capture:true,passive:true});
    document.addEventListener('touchcancel',function(){documentSwipe=null},{capture:true,passive:true});
    reader.addEventListener('wheel',function(ev){if(Math.abs(ev.deltaY)>Math.abs(ev.deltaX)&&ev.deltaY)markManualGesture(Math.sign(ev.deltaY));synchronizeReaderMode();scheduleFeed()},{passive:true});
    document.addEventListener('keydown',function(ev){if(!manualDisabled()&&['PageDown','ArrowDown','End','PageUp','ArrowUp','Home'].includes(ev.key)&&!ev.target?.closest?.('input,select,textarea,button')){markManualGesture(['PageUp','ArrowUp','Home'].includes(ev.key)?-1:1);scheduleFeed()}},true);
    reader.addEventListener('scroll',handleScroll,{passive:true});
    window.addEventListener('basair:p436-grammar-change',function(){if(inTafsir()&&!window.__BASAIR_P436_GRAMMAR__?.isOpen?.()){syncManualSentinel();scheduleDecorate()}});
    window.addEventListener('scroll',function(){if(inTafsir())handleScroll()},{passive:true});
    reader.addEventListener('click',function(ev){
      var retry=ev.target?.closest?.('[data-p437-retry]');if(retry){var row=retry.closest('.v194T2Ayah'),p=manualLocation(row);if(row&&p&&!manualDisabled()){ev.preventDefault();ev.stopImmediatePropagation();manualStat.retries++;renderLater(row,p,true)}return}
      var btn=ev.target&&ev.target.closest&&ev.target.closest('[data-p126-next]');
      if(!btn)return;
      ev.preventDefault();ev.stopPropagation();markManualGesture(1);requestManualNext(true);
    },true);
    var host=E('tafsirAyahs');
    if(host&&window.MutationObserver){
      feedObserver=new MutationObserver(function(ms){
        if(ms.some(function(m){return m.type==='childList'&&m.target===host;})){
          // Decoration and sentinel refresh only. NEVER recursively request
          // another ayah after native DOM mutations; require fresh gesture.
          syncManualSentinel();
        }
      });feedObserver.observe(host,{childList:true});
    }
    setTimeout(function(){synchronizeReaderMode();syncManualSentinel()},220);
  }
  function init(){
    if(!E('p445DirectionalToolsStyle')&&document.head){var css=el('style');css.id='p445DirectionalToolsStyle';css.textContent='html body #tafsirReader.active #basairTafsirToolsWrap{position:sticky!important;top:var(--p445-tool-top,72px)!important;z-index:105!important;background:var(--paper,#fffdf7)!important;isolation:isolate!important;transition:opacity 90ms linear!important}html body #tafsirReader.active[data-p445-top-tools="hide"] #basairTafsirToolsWrap[aria-hidden="true"]{opacity:0!important;pointer-events:none!important}html body #tafsirReader.active[data-p445-top-tools="hide"] #basairTafsirToolsWrap[aria-hidden="true"] *{pointer-events:none!important}';document.head.append(css)}
    // P168: OTA can execute before the SPA creates #tafsirReader. Previously
    // init() returned permanently and the Follow button had NO click handler.
    if(p168Initialized)return true;
    if(!E('tafsirReader'))return false;
    p168Initialized=true;
    decorate();
    var host=E('tafsirAyahs');if(host&&!observer&&window.MutationObserver){
      observer=new MutationObserver(function(mutations){
        // Text/labels do not need a rebuild. Only newly inserted/removed tools
        // or articles should be decorated, once per frame.
        for(var i=0;i<mutations.length;i++){
          var m=mutations[i];if(m.type!=='childList')continue;
          if(m.target&&m.target.closest&&m.target.closest('.basairB231AyahActions')&&!m.target.matches('.basairB231AyahActions'))continue;
          if(m.addedNodes.length||m.removedNodes.length){scheduleDecorate();return;}
        }
      });observer.observe(host,{childList:true,subtree:true});
    }
    document.addEventListener('click',onClick,true);
    document.addEventListener('pointerdown',gestureStart,true);
    document.addEventListener('pointerdown',followDown,true);
    document.addEventListener('pointerup',followEnd,true);
    document.addEventListener('pointercancel',followEnd,true);
    document.addEventListener('pointermove',followMove,true);
    document.addEventListener('contextmenu',function(e){if(e.target&&e.target.closest&&e.target.closest('[data-p125-follow],[data-p125-copy]'))e.preventDefault();},true);
    document.addEventListener('pointerup',gestureEnd,true);
    document.addEventListener('pointercancel',gestureEnd,true);
    document.addEventListener('pointermove',gestureMove,true);
    window.addEventListener('pagehide',function(){intended=false;++autoStartToken;});
    // Update play state without re-painting toolbar HTML.
    setInterval(function(){monitor();renderButtons(false);},250);
    if(window.MutationObserver){
      var rdr=E('tafsirReader');
      readerLifecycleObserver=new MutationObserver(function(){if(inTafsir()){scheduleDecorate();syncManualSentinel();updateTopTools(0,true)}else{topY=null;wasFollowing=false;manualDirection=0}});
      readerLifecycleObserver.observe(rdr,{attributes:true,attributeFilter:['class']});
    }
    markExistingManualArticles();setupManualFeed();synchronizeReaderMode();requestAnimationFrame(maintainReadingStrip);
    return true;
  }
  function ensureInitialized(){
    if(init())return;
    // Retry until the actual SPA reader exists, without registering handlers
    // twice. The wait is only for the reader node, not for any external data.
    if(++p168InitRetries<240)setTimeout(ensureInitialized,170);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ensureInitialized,{once:true});else ensureInitialized();
  window.__BASAIR_TAFSIR_P130__={version:VERSION,init:decorate,start:function(r){return startFromVisible(null,r)},stop:stopFromUser,settings:settings,exportVerse:exportVerseImage,
    buildArticle:buildManualArticle,refreshSentinel:syncManualSentinel,manualNext:function(){markManualGesture(1);return requestManualNext(true)},manualPrev:function(){markManualGesture(-1);return requestManualPrev(true)},preserveBeforeRow:preserveBeforeRow,sync:synchronizeReaderMode,status:function(){var rows=inTafsir()?manualRows():[],tail=validatedTail(rows),head=validatedHead(rows);return {intended:intended,tries:resumeAttempts,saved:saved(),lastObserved:lastObserved,manualStopAt:manualStopAt,exportBusy:exportBusy,feedBusy:feedBusy,manualScrollAt:manualScrollAt,mode:lastMode,cleanupCount:cleanupCount,cursor:tail&&locKey(tail.location),head:head&&locKey(head.location),pending:!!manualPending,gestures:manualGestures,completed:manualCompleted.size,faulted:manualFaulted.size,manualStat:{...manualStat}}}};
})();
