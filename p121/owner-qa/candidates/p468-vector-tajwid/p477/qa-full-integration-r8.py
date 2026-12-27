from pathlib import Path
import json,base64,hashlib,threading,time,urllib.parse,os,io,wave,re,subprocess,sys
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];www=root/'v721/assets/www';sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha((root/'V721.apk').read_bytes())=='d03b1bd3ba3409947c7020060ac2936b42e52d541a20aed95bbd0c0985ae647e'
assert sha((www/'p121/universal-updates.js').read_bytes())=='998478619145c6fb96d760200f68671a6855d11c688f60c6843432a3f0f8195b'
raw=(root/'ota315/release.json').read_bytes();assert sha(raw)=='d3536dec0971476a48597f23bb480a356405207b8e28afd8ed8be2a70b036325'
m=json.loads(base64.b64decode(json.loads(raw)['payload']));assert m['sequence']==315
s=(www/'p121/factory-seq238-data.js').read_text();factory=json.JSONDecoder().raw_decode(s[s.index('{'):])[0];assets={}
for md in m['modules']:
 for a in md['assets']:
  n=a['path'];p=root/'ota315'/n;b=p.read_bytes() if p.exists() else base64.b64decode(factory[n]);assert len(b)==a['size'] and sha(b)==a['sha256'];assets[n]=b
assert len(assets)==158
source=www/'tilawa-arkani-nav-header-final-lock-b255.js';candidate=root/'p477/b345-candidate.js'
subprocess.run([sys.executable,str(root/'p477/patch-native-audio.py'),str(source),str(candidate)],check=True)
assert sha(candidate.read_bytes())=='3915e367cfa20beccc3ac7f16c72a886337ec714171de119fdb23bbfa601b627'
class Local(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(www),**kw)
 def log_message(self,*a):pass
 def translate_path(self,url):
  p=urllib.parse.urlsplit(url).path
  if p=='/tilawa-arkani-nav-header-final-lock-b255.js':return str(candidate)
  if p.startswith('/p468/'):
   rel=p[6:];parts=Path(rel).parts
   if '..' in parts or not (rel.startswith(('data/','vendor/package/web/')) or rel in ['p477/vector-full-r8.mjs','p477/audio-anchor.mjs','p476/tafsir-return.mjs','p475/default-policy.mjs','p475/page-anchors.json','p474/selection-bridge.mjs','p472/fixed-page.mjs','p471/nav-intent.mjs','p470/page-swap.mjs','canonical-bridge.mjs','vector-preview.css','pins.json']):return str(root/'404')
   if rel=='pins.json':return str(root/'corpus604/qa-pins.json')
   if rel.startswith('data/'):return str(root/'corpus604'/rel)
   return str(root/rel)
  return super().translate_path(url)
srv=ThreadingHTTPServer(('127.0.0.1',8609),Local);threading.Thread(target=srv.serve_forever,daemon=True).start()
buf=io.BytesIO()
with wave.open(buf,'wb') as wf:wf.setnchannels(1);wf.setsampwidth(2);wf.setframerate(8000);wf.writeframes(b'\0'*8000*2*8)
silence=buf.getvalue();media=[];errs=[];blocked=[];fetches=[];warnings=[]
os.environ['LD_LIBRARY_PATH']=str(root/'chromium-package/extract/usr/lib/x86_64-linux-gnu')
with sync_playwright() as pw:
 c=pw.chromium.launch_persistent_context(str(root/'qa-profile-477'),executable_path=str(root/'chromium-package/extract/usr/lib/chromium/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':390,'height':760},device_scale_factor=1,timeout=30000)
 p=c.pages[0] if c.pages else c.new_page();c.new_cdp_session(p).send('Network.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (Linux; Android 14; SM-A536E; wv) AppleWebKit/537.36 Chrome/120.0.6099.43 Mobile Safari/537.36'})
 p.on('pageerror',lambda e:errs.append(str(e)))
 p.add_init_script("""(()=>{window.P469_MEDIA=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const target=this;target.addEventListener('playing',()=>window.P469_MEDIA.push({event:'playing',rate:target.playbackRate,time:target.currentTime}),{once:true});return play.apply(this,arguments)}})()""")
 # Candidate one-line nav registration only in this QA runtime, AFTER original signed
 # loader asset verification. No production or signature/key modification.
 patched=[]
 p.on('console',lambda e:patched.append(e.text) if e.text=='P468_NAV_QA_ONE_LAYER' else None)
 p.add_init_script(r"""(()=>{const old=Node.prototype.appendChild;Node.prototype.appendChild=function(el){
  if(el?.dataset?.basairP121==='navigation'&&el.tagName==='SCRIPT'&&el.textContent.includes('P439 one stable Android Back bridge')){
   const mark="L('basairUniversalP121Dialog'";if(el.textContent.includes(mark)){el.textContent=el.textContent.replace(mark,"L('p474Context','hidden',fn('__BASAIR_P468_VIEW__','closeContext'));\nL('p468VectorPreview','hidden',fn('__BASAIR_P468_VIEW__','close'));\n"+mark);console.log('P468_NAV_QA_ONE_LAYER')}
  }return old.call(this,el)}})()""")
 def route(r):
  u=r.request.url.replace('/refs/heads/main/','/main/');prefix='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/'
  if u.startswith(prefix):
   rel=u[len(prefix):].split('?')[0];b=raw if rel=='release.json' else assets.get(rel)
   if b is not None:fetches.append(rel);r.fulfill(status=200,body=b,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'});return
  if u.startswith('https://') and re.search(r'\.mp3(?:\?|$)',u):
   media.append(u.split('?')[0]);r.fulfill(status=200,body=silence,headers={'Access-Control-Allow-Origin':'*','Content-Type':'audio/wav'});return
  if u.startswith(('https://','http://')) and not u.startswith('http://127.0.0.1:8609/'):blocked.append(u.split('?')[0]);r.abort()
  else:r.continue_()
 p.route('**/*',route)
 p.goto('http://127.0.0.1:8609/index.html',wait_until='domcontentloaded',timeout=90000);p.wait_for_function("window.BasairUniversalOTA?.ready && window.__BASAIR_FACTORY_START__",timeout=60000);p.evaluate('async()=>{await window.__BASAIR_FACTORY_START__}')
 def waitseq(n):
  end=time.monotonic()+180
  while time.monotonic()<end:
   i=p.evaluate('BasairUniversalOTA.info()')
   if i['activeSequence']==n and not i['pending']:return i
   p.wait_for_timeout(500)
  raise RuntimeError(i)
 info=p.evaluate('BasairUniversalOTA.info()');print('factory',info,'errors',errs,flush=True)
 if info.get('pending') and info.get('trialSequence')==307:info=waitseq(307)
 if not info.get('activeSequence'):raise RuntimeError(('factory unavailable',info,errs))
 if info['activeSequence']<315:
  q=p.evaluate('async()=>{const x=await BasairUniversalOTA.check();return {sequence:x.manifest.sequence,bytes:x.downloadBytes}}');print('verified local OTA offer',q,flush=True);assert q['sequence']==315
  assert p.evaluate('async()=>await BasairUniversalOTA.install(await BasairUniversalOTA.check(),"manual")');p.reload(wait_until='domcontentloaded',timeout=90000)
 print('official V721 OTA315',waitseq(315),flush=True);assert patched;print('QA candidate nav one-layer insertion',patched,flush=True)
 p.wait_for_function("window.__BASAIR_P465_FONTS__?.status().ready===4",timeout=60000)
 p.evaluate("window.openHome?.()");p.wait_for_selector('#bqStandaloneHome .bq-medallion[data-bq=tilawa]',timeout=30000)
 p.locator('#bqStandaloneHome .bq-medallion[data-bq=tilawa]').click();p.wait_for_timeout(500);print('tilawa entry',p.evaluate("document.querySelector('.view.active')?.id"),flush=True)
 # User's usual reader path: open page from Tilawa. The QA profile alone selects
 # the existing default digital reader; P468 never changes saved font/edition.
 p.evaluate("window.stableSetFont('uthmani',false);window.openPage(1)");p.wait_for_selector('#mushafReader.active',timeout=40000)
 p.wait_for_function("document.querySelector('#stableDigitalHost .quranWord[data-s]')",timeout=40000)
 prefs=p.evaluate("[localStorage.getItem('stableFont'),localStorage.getItem('v129PrintMode')]");print('before prefs',prefs,flush=True)
 before=len(fetches);p.evaluate("""async()=>{window.__BASAIR_P469_LOCAL_QA__=true;const l=document.createElement('link');l.rel='stylesheet';l.href='/p468/vector-preview.css';document.head.append(l);await import('/p468/p477/vector-full-r8.mjs')}""")
 p.wait_for_selector('#p468Entry',timeout=20000);p.locator('#p468Entry').click();p.wait_for_function("window.__BASAIR_P468_VIEW__.status().leaves.length===1",timeout=30000)
 def state():return p.evaluate('window.__BASAIR_P468_VIEW__.status()')
 def await_shadow():p.wait_for_function("window.__BASAIR_P468_VIEW__.status().leaves.some(x=>x.highlightBoxes>0)",timeout=25000)
 assert state()['current']==1
 def assert_fixed_sheet():
  for l in p.evaluate('window.__BASAIR_P468_VIEW__.state().leaves'):
   assert l['fixedPage']=={'width':345,'height':550,'scale':1,'reflowed':False}
  for box in p.evaluate("Array.from(document.querySelectorAll('#p468VectorPreview .p472Sheet'),s=>({w:s.clientWidth,h:s.clientHeight}))"):
   assert abs(box['w']/box['h']-345/550)<0.01
 assert_fixed_sheet()
 # Real first-word target on the canonical page, native B227 context and
 # sequential Android Back are hard acceptance gates (not mock results).
 p.evaluate("""()=>{const api=window.__BASAIR_P468_VIEW__,l=api.state().leaves[0],b=l.geometry.bounds[0],v=l.view;api.select(l.n,v.offsetX+(b[0]+b[2])/2*v.scale,v.offsetY+(b[1]+b[3])/2*v.scale)}""")
 p.wait_for_function("window.__BASAIR_P468_VIEW__.status().selection?.surah===1 && window.__BASAIR_WORD_MEANING_B227__?.state()?.pos===1",timeout=25000)
 assert p.evaluate("window.__BASAIR_P439_BACK__.status().target==='p474Context'")
 p.evaluate('window.bqNativeBack()');assert not state()['contextOpen'];assert state()['open'];p.wait_for_timeout(400)
 # Integration acceptance: real selected Tafsir owner, exact canonical ayah, native Back, vector restore.
 p.evaluate("""()=>{const api=window.__BASAIR_P468_VIEW__,l=api.state().leaves[0],b=l.geometry.bounds[0],v=l.view;api.select(l.n,v.offsetX+(b[0]+b[2])/2*v.scale,v.offsetY+(b[1]+b[3])/2*v.scale)}""")
 p.locator('#p474Context button',has_text='التفسير').first.click()
 p.locator('#p474Context button',has_text='فتح التفسير المختار للآية').click()
 p.wait_for_selector('#tafsirReader.active',timeout=30000)
 p.wait_for_function("window.__BASAIR_P476_RETURN__?.status().stage==='reading'",timeout=30000)
 assert p.evaluate("window.__BASAIR_P476_RETURN__.status().reference.s===1")
 p.evaluate('window.bqNativeBack()')
 p.wait_for_function("window.__BASAIR_P468_VIEW__.status().open && window.__BASAIR_P468_VIEW__.status().current===1 && window.__BASAIR_P476_RETURN__.status().stage==='idle'",timeout=30000)
 print('P476 exact native Tafsir round trip',state()['current'],flush=True)
 p.wait_for_function("window.__BASAIR_P477_NATIVE_READY__===true")
 p.wait_for_function("window.__BASAIR_P468_VIEW__.status().open && document.getElementById('stableDigitalHost')?.dataset.b327Page==='1'")
 p.locator('#p468VectorPreview button',has_text='متابعة بالصوت').click();p.wait_for_timeout(800)
 core=p.evaluate('window.__BASAIR_P213_FOLLOW__?.status()');print('native audio core',core,flush=True);assert core and core.get('mode')=='audio'
 try:
  p.wait_for_function("window.P469_MEDIA.some(x=>x.event==='playing'&&x.rate===1)",timeout=20000)
  await_shadow();print('audio playing controlled media',p.evaluate('window.P469_MEDIA'),state()['leaves'][0]['highlightBoxes'],flush=True)
 except Exception as e:raise AssertionError('audio playback and/or shadow not observed') from e
 print('controlled audio requested',media,flush=True)
 p.locator('#p468VectorPreview button',has_text='إيقاف').click();p.wait_for_timeout(500)
 # Different native page and exact ayah boundary: do not substitute the first ayah of native page 144.
 assert p.evaluate("window.__BASAIR_P468_VIEW__.show(145)")
 p.locator('#p468VectorPreview button',has_text='متابعة بالصوت').click()
 p.wait_for_function("document.getElementById('stableDigitalHost')?.dataset.b327Page==='144' && document.querySelector('#stableDigitalHost .quranWord[data-s=\"6\"][data-selectayah=\"131\"]')",timeout=30000)
 mark=len(media)
 p.locator('#p468VectorPreview button',has_text='متابعة بالصوت').click()
 p.wait_for_function("window.__BASAIR_B345_SEQUENCE__?.state?.exactAyahSurah===6 && window.__BASAIR_B345_SEQUENCE__.state.exactAyah===131",timeout=30000)
 assert p.evaluate("window.__BASAIR_B345_SEQUENCE__.state.page===144")
 p.wait_for_function("window.__BASAIR_B345_SEQUENCE__.state.exactAyahAudio && document.getElementById('tilawaAudio')?.readyState>=2")
 await_shadow()
 assert any('006131.mp3' in u for u in media[mark:]),media[mark:]
 assert not any('006125.mp3' in u for u in media[mark:]),media[mark:]
 p.locator('#p468VectorPreview button',has_text='إيقاف').click()
 p.evaluate("window.openPage(1)")
 p.wait_for_function("document.getElementById('stableDigitalHost')?.dataset.b327Page==='1'")
 assert p.evaluate("window.__BASAIR_P468_VIEW__.show(1)")
 p.locator('#p468VectorPreview button',has_text='متابعة صامتة').click();await_shadow();print('silent shadow',state()['leaves'][0]['highlightBoxes'],flush=True)
 p.locator('#p468VectorPreview button',has_text='إيقاف').click();p.wait_for_timeout(400)
 for n in (27,120,121,145,262,604):
  assert p.evaluate("n=>window.__BASAIR_P468_VIEW__.show(n)",n)
  print('local page',n,state()['leaves'][0]['drawStats'],flush=True)
 p.evaluate("window.__BASAIR_P468_VIEW__.show(120)");p.wait_for_function("window.__BASAIR_P468_VIEW__.status().current===120")
 p.evaluate("""()=>{const b=[...document.querySelectorAll('#p468VectorPreview button')].find(x=>x.textContent==='التالي');if(!b)throw Error('next button missing');b.click();b.click();b.click()}""")
 p.wait_for_function("window.__BASAIR_P468_VIEW__.status().current===123",timeout=30000)
 assert state()['requested']==123
 p.evaluate("window.__BASAIR_P468_VIEW__.show(120)");p.set_viewport_size({'width':760,'height':390})
 p.wait_for_function("window.__BASAIR_P468_VIEW__.status().leaves.length===2",timeout=30000)
 print('pair',[(l['n'],l['zoom']) for l in state()['leaves']],'cache',state()['perf'],flush=True);assert [l['n'] for l in state()['leaves']]==[120,121];assert_fixed_sheet()
 p.set_viewport_size({'width':390,'height':760});p.wait_for_function("window.__BASAIR_P468_VIEW__.status().leaves.length===1",timeout=30000)
 assert p.evaluate("window.__BASAIR_P439_BACK__.status().target==='p468VectorPreview'")
 p.evaluate('window.bqNativeBack()');assert not state()['open'];assert p.locator('#mushafReader.active').count()==1
 p.wait_for_timeout(450);p.evaluate('window.bqNativeBack()');p.wait_for_timeout(500)
 p.evaluate("window.openHome?.()");p.wait_for_selector('#bqStandaloneHome .bq-medallion[data-bq=hifz]',timeout=20000)
 p.locator('#bqStandaloneHome .bq-medallion[data-bq=hifz]').click();p.wait_for_selector('#p460Memorize',timeout=25000)
 p.locator('#p460Memorize').click();p.wait_for_selector('#mushafReader.active',timeout=30000)
 p.wait_for_selector('#p468Entry',timeout=15000);p.locator('#p468Entry').click()
 p.wait_for_function("window.__BASAIR_P468_VIEW__.status().leaves.length===1",timeout=25000)
 print('Hifz entry',state()['current'],flush=True);p.evaluate('window.bqNativeBack()');assert not state()['open'];assert p.locator('#mushafReader.active').count()==1
 p.wait_for_timeout(500);p.evaluate('window.bqNativeBack()');p.wait_for_timeout(500);print('Hifz back destination',p.evaluate("document.querySelector('.view.active')?.id"),flush=True)
 print('P477 local integration final',len(fetches),len(media),len(blocked),'errors',errs,flush=True)
 c.close()
