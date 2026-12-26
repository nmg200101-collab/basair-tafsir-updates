from pathlib import Path
import json,base64,hashlib,threading,time,urllib.parse
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent;www=root/'v721/assets/www';sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha((root/'V721.apk').read_bytes())=='d03b1bd3ba3409947c7020060ac2936b42e52d541a20aed95bbd0c0985ae647e'
assert sha((www/'p121/universal-updates.js').read_bytes())=='998478619145c6fb96d760200f68671a6855d11c688f60c6843432a3f0f8195b'
raw=(root/'ota315/release.json').read_bytes();assert sha(raw)=='d3536dec0971476a48597f23bb480a356405207b8e28afd8ed8be2a70b036325'
m=json.loads(base64.b64decode(json.loads(raw)['payload']));assert m['sequence']==315
s=(www/'p121/factory-seq238-data.js').read_text();factory=json.JSONDecoder().raw_decode(s[s.index('{'):])[0];assets={}
for md in m['modules']:
 for a in md['assets']:
  n=a['path'];p=root/'ota315'/n;b=p.read_bytes() if p.exists() else base64.b64decode(factory[n]);assert len(b)==a['size'] and sha(b)==a['sha256'];assets[n]=b
assert len(assets)==158
class Local(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(www),**kw)
 def log_message(self,*a):pass
 def translate_path(self,url):
  p=urllib.parse.urlsplit(url).path
  if p.startswith('/p468/'):
   rel=p[6:];parts=Path(rel).parts
   if '..' in parts or not (rel.startswith(('data/','vendor/package/web/')) or rel in ['vector-preview.mjs','vector-preview.css','pins.json']):return str(root/'404')
   return str(root/rel)
  return super().translate_path(url)
srv=ThreadingHTTPServer(('127.0.0.1',8609),Local);threading.Thread(target=srv.serve_forever,daemon=True).start()
errs=[];blocked=[];fetches=[];warnings=[]
with sync_playwright() as pw:
 c=pw.chromium.launch_persistent_context(str(root/'qa-profile-r3'),executable_path=str(root/'chromium143/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':390,'height':760},device_scale_factor=1,timeout=30000)
 p=c.pages[0] if c.pages else c.new_page();c.new_cdp_session(p).send('Network.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (Linux; Android 14; SM-A536E; wv) AppleWebKit/537.36 Chrome/120.0.6099.43 Mobile Safari/537.36'})
 p.on('pageerror',lambda e:errs.append(str(e)))
 # Candidate one-line nav registration only in this QA runtime, AFTER original signed
 # loader asset verification. No production or signature/key modification.
 patched=[]
 p.on('console',lambda e:patched.append(e.text) if e.text=='P468_NAV_QA_ONE_LAYER' else None)
 p.add_init_script(r"""(()=>{const old=Node.prototype.appendChild;Node.prototype.appendChild=function(el){
  if(el?.dataset?.basairP121==='navigation'&&el.tagName==='SCRIPT'&&el.textContent.includes('P439 one stable Android Back bridge')){
   const mark="L('basairUniversalP121Dialog'";if(el.textContent.includes(mark)){el.textContent=el.textContent.replace(mark,"L('p468VectorPreview','hidden',fn('__BASAIR_P468_VIEW__','close'));\n"+mark);console.log('P468_NAV_QA_ONE_LAYER')}
  }return old.call(this,el)}})()""")
 def route(r):
  u=r.request.url.replace('/refs/heads/main/','/main/');prefix='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/'
  if u.startswith(prefix):
   rel=u[len(prefix):].split('?')[0];b=raw if rel=='release.json' else assets.get(rel)
   if b is not None:fetches.append(rel);r.fulfill(status=200,body=b,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'});return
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
 before=len(fetches);p.evaluate("""async()=>{window.__BASAIR_P468_LOCAL_QA__=true;const l=document.createElement('link');l.rel='stylesheet';l.href='/p468/vector-preview.css';document.head.append(l);await import('/p468/vector-preview.mjs')}""")
 p.wait_for_selector('#p468Entry',timeout=20000);p.locator('#p468Entry').click();p.wait_for_function("window.__BASAIR_P468_VIEW__.state().leaves.length===1",timeout=30000)
 def state():
  return p.evaluate("window.__BASAIR_P468_VIEW__.state()")
 def assertpage(n):
  x=state();l=next(y for y in x['leaves'] if y['n']==n);g=l['geometry']
  small={**g,'bounds':len(g['bounds'])};print('CANVAS',n,small,'restored',l['restored'],'marks',l['marks'],flush=True)
  assert g['marksPresent'] and l['restored'] and all(z['visible'] and z['ink']>0 for z in l['marks']) and not x['lastError'];return l
 x=assertpage(1)
 # Real native silent follow, no new clock or audio, then stop only owned session.
 p.locator('#p468VectorPreview button',has_text='متابعة صامتة').click()
 p.wait_for_function("window.__BASAIR_P468_VIEW__.state().leaves[0].highlightBoxes>0",timeout=20000)
 print('native silent bridge',p.evaluate("({native:window.__BASAIR_P213_FOLLOW__.status(),owner:window.__BASAIR_P316_SHADE__.status(),boxes:window.__BASAIR_P468_VIEW__.state().leaves[0].highlightBoxes})"),flush=True)
 p.locator('#p468VectorPreview button',has_text='إيقاف').click();assert p.evaluate('!window.__BASAIR_P213_FOLLOW__.status()')
 for n in [2,3,262,604]:
  assert p.evaluate("n=>window.__BASAIR_P468_VIEW__.show(n)",n);l=assertpage(n)
  if n==3:
   p.screenshot(path=str(root/'page03-color.png'))
   b=l['geometry']['bounds'][0];z=l['view'];px=(b[0]+b[2])/2*z['scale']+z['offsetX'];py=(b[1]+b[3])/2*z['scale']+z['offsetY']
   p.locator('#p468VectorPreview canvas').click(position={'x':px,'y':py});print('real tap',p.locator('.p468Meta').inner_text(),flush=True);assert '2:6:1' in p.locator('.p468Meta').inner_text()
   beforeBox=l['geometry']['bounds'];p.locator('#p468VectorPreview button',has_text='الألوان: تشغيل').click();p.screenshot(path=str(root/'page03-mono.png'));assert state()['leaves'][0]['geometry']['bounds']==beforeBox and state()['leaves'][0]['restored']
   p.locator('#p468VectorPreview button',has_text='الألوان: إيقاف').click();p.locator('#p468VectorPreview button',has_text='تكبير +').click();assert state()['leaves'][0]['zoom']>1;p.screenshot(path=str(root/'page03-zoom.png'))
   p.locator('#p468VectorPreview button',has_text='تصغير').click();assert state()['leaves'][0]['zoom']==1
   cd=c.new_cdp_session(p);b=p.locator('#p468VectorPreview canvas').bounding_box();cx=b['x']+b['width']/2;cy=b['y']+b['height']/2
   a=lambda r:[{'x':cx-r,'y':cy,'id':1},{'x':cx+r,'y':cy,'id':2}]
   cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':a(30)});cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':a(60)});cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});p.wait_for_timeout(250)
   print('native two touch zoom',state()['leaves'][0]['zoom'],flush=True);assert state()['leaves'][0]['zoom']>1
   p.locator('#p468VectorPreview button',has_text='تصغير').click()

 # Real landscape pair sample1/2; no stretched geometry.
 assert p.evaluate("window.__BASAIR_P468_VIEW__.show(1)");p.set_viewport_size({'width':760,'height':390})
 p.wait_for_function("window.__BASAIR_P468_VIEW__.state().leaves.length===2",timeout=30000)
 x=state();print('landscape pair',[(y['n'],y['geometry']['fit'],y['geometry']['marks']) for y in x['leaves']],flush=True);assert [y['n'] for y in x['leaves']]==[1,2]
 p.screenshot(path=str(root/'pair12-landscape.png'));p.set_viewport_size({'width':390,'height':760});p.wait_for_function("window.__BASAIR_P468_VIEW__.state().leaves.length===1",timeout=30000)
 print('perf local',state()['perf'],flush=True);assert len(state()['perf']['cachedPages'])<=3 and state()['perf']['hits']>0
 print('back target',p.evaluate('window.__BASAIR_P439_BACK__.status()'),flush=True);assert p.evaluate("window.__BASAIR_P439_BACK__.status().target==='p468VectorPreview'&&window.__BASAIR_P439_BACK__.status().native")
 p.evaluate('window.bqNativeBack()');assert not p.evaluate('window.__BASAIR_P468_VIEW__.state().open');assert p.locator('#mushafReader.active').count()==1
 print('first back closed only candidate layer',p.evaluate('window.__BASAIR_P439_BACK__.status().trace.slice(-1)'),flush=True)
 assert prefs==p.evaluate("[localStorage.getItem('stableFont'),localStorage.getItem('v129PrintMode')]")
 p.wait_for_timeout(400);p.evaluate('window.bqNativeBack()');assert not p.locator('#mushafReader.active').count();print('second back native section',p.evaluate("document.querySelector('.view.active')?.id"),flush=True)
 assert len(fetches)==before,('unexpected simulated update feed during sample',len(fetches),before)
 print('P468 actual V721 POC PASS: native back keeps reader, settings intact, external network denied, errors',errs,flush=True)
 c.close()
