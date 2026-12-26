#!/usr/bin/env python3
"""Local QA only; never publishes or uses production signing keys.
Requires original V721.apk in working folder and Python cryptography/playwright.
Fetches official release + exact descriptors via raw GitHub at immutable refs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from cryptography.hazmat.primitives.asymmetric import rsa,ed25519,padding
from cryptography.hazmat.primitives import hashes,serialization
from datetime import datetime,timezone,timedelta
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,base64,time,re,copy,urllib.request,zipfile,subprocess,io,wave,sys
root=Path(__file__).resolve().parent; apk=root.parent/'V721.apk'; sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(apk.read_bytes())=='d03b1bd3ba3409947c7020060ac2936b42e52d541a20aed95bbd0c0985ae647e'
www=root/'assets/www'
if not www.exists():
 with zipfile.ZipFile(apk) as z:
  for n in z.namelist():
   if n.startswith('assets/www/'):z.extract(n,root)
loaderRaw=(www/'p121/universal-updates.js').read_bytes()
assert sha(loaderRaw)=='998478619145c6fb96d760200f68671a6855d11c688f60c6843432a3f0f8195b'
baseURL='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/'
baseRef='bf002904bfbe8ac28970f6c67f464147b4ddd919';candRef='44faa6e22c6c71ae404f4de4718b0dc56a2f9958'
def get(ref,path):
 p=root/'remote'/ref/path
 if not p.exists():
  p.parent.mkdir(parents=True,exist_ok=True)
  for k in range(3):
   try:
    with urllib.request.urlopen(baseURL+ref+'/p121/owner-qa/'+path,timeout=40) as f: b=f.read()
    p.write_bytes(b);break
   except Exception:
    if k==2:raise
    time.sleep(1)
 return p.read_bytes()
official=get(baseRef,'release.json');assert sha(official)=='fb21344ec43c4cd9b7e267279b9f3d218c2f2eb6a90ff0cb8cd924431dd01e48'
m=json.loads(base64.b64decode(json.loads(official)['payload']));assert m['sequence']==313
def fetch(a):
 b=get(baseRef,a['path']);assert len(b)==a['size'] and sha(b)==a['sha256'];return a['path'],b
with ThreadPoolExecutor(24) as ex:old=dict(ex.map(fetch,[a for mod in m['modules'] for a in mod['assets']]))
print('official assets verified',len(old),flush=True)
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading
class Quiet(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(www),**k)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',8601),Quiet);threading.Thread(target=srv.serve_forever,daemon=True).start()
assets={f'modules/tilawa/p465/{n}':(root.parent/'candidate'/n).read_bytes() for n in ('p465-offline-storage.js','p465-font-registry.css','p465-font-registry.js')}
assert list(map(sha,assets.values()))==['272d34ad2e42185dc4f92e987c082f1cb9dbe70baec057a456334983c3bce8a5','c595a37dcab4627850b901d37debd8def858d24e63182ffbca795b27c28b32bb','59c6ed68864f790b2c2f801ca35e6014f05a9a004db17dea982cd99eb05d92a7']
candidate=copy.deepcopy(m);candidate['sequence']=314;candidate['id']='P465-LOCAL-QA-ONLY';candidate['title']='LOCAL QA ONLY';now=datetime.now(timezone.utc);exp=(now+timedelta(days=1)).isoformat().replace('+00:00','Z');candidate['issuedAt']=now.isoformat().replace('+00:00','Z');candidate['expiresAt']=exp
til=next(x for x in candidate['modules'] if x['id']=='tilawa');til['version']=416
def desc(n):
 path='modules/tilawa/p465/'+n;b=assets[path];return {'path':path,'kind':n.rsplit('.',1)[1],'size':len(b),'sha256':sha(b)}
new=[]
for a in til['assets']:
 if a['path'].endswith('/p454-offline-storage.js'):new.append(desc('p465-offline-storage.js'))
 else:new.append(a)
 if a['path'].endswith('/p423-offline-naskh.css'):new.extend([desc('p465-font-registry.css'),desc('p465-font-registry.js')])
til['assets']=new
# TEST ONLY: ephemeral keys; original APK and real loader source untouched.
print('candidate bytes intact; generating ephemeral key',flush=True)
rk=rsa.generate_private_key(public_exponent=65537,key_size=3072);ok=ed25519.Ed25519PrivateKey.generate()
b64=lambda b:base64.b64encode(b).decode();compact=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).encode()
def proof(rows):
 digest=sha(compact(rows));msg=f'basair-universal-protected-v1\napp.basair.qurv2\n314\n{digest}\n{exp}'.encode()
 return {'schema':1,'algorithm':'Ed25519','sequence':314,'expiresAt':exp,'modulesSha256':digest,'signature':b64(ok.sign(msg))}
legacy={'tilawa','shared','navigation','reciters','updates'};protected={'tilawa','tafsir','shared','navigation','reciters','updates'}
candidate['ownerApproval']=proof([x for x in candidate['modules'] if x['id'] in legacy]);candidate['ownerApproval']['scopeProof']=proof([x for x in candidate['modules'] if x['id'] in protected or any(a['kind'] in ('js','css','html','svg') for a in x['assets'])])
def envelope(doc):
 raw=compact(doc);return compact({'payload':b64(raw),'signature':b64(rk.sign(raw,padding.PKCS1v15(),hashes.SHA256()))})
valid=envelope(candidate);bad=copy.deepcopy(candidate);bad['ownerApproval']['scopeProof']=proof([x for x in candidate['modules'] if x['id']!='tilawa' and (x['id'] in protected or any(a['kind'] in ('js','css','html','svg') for a in x['assets']))]);invalid=envelope(bad)
loader=loaderRaw.decode();loader=re.sub(r"var PUB = '[^']+';",f"var PUB = '{b64(rk.public_key().public_bytes(serialization.Encoding.DER,serialization.PublicFormat.SubjectPublicKeyInfo))}';",loader,count=1);loader=re.sub(r"var OWNER_ED25519 = '[^']+';",f"var OWNER_ED25519 = '{b64(ok.public_key().public_bytes(serialization.Encoding.Raw,serialization.PublicFormat.Raw))}';",loader,count=1)
print('signed test envelope ready',flush=True)
buf=io.BytesIO()
with wave.open(buf,'wb') as a:a.setnchannels(1);a.setsampwidth(2);a.setframerate(8000);a.writeframes(bytes(8000*2))
clip=buf.getvalue();allow_media=True;media_requests=[];errs=[];downloads=[];feed=official;testkeys=False
import mimetypes,urllib.parse,os
try:
 print('local route server ready',flush=True)
 with sync_playwright() as w:
  print('Playwright driver connected',flush=True)
  c=w.chromium.launch_persistent_context(user_data_dir=str(root/'p465-profile'),executable_path=os.environ.get('CHROMIUM',str(root/'chromium')),args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':360,'height':673},device_scale_factor=1,timeout=30000)
  p=c.pages[0] if c.pages else c.new_page()
  print('page created',flush=True);p.set_viewport_size({'width':360,'height':673})
  c.new_cdp_session(p).send('Network.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (Linux; Android 14; SM-A536E; wv) AppleWebKit/537.36 Chrome/120.0.6099.43 Mobile Safari/537.36'})
  print('viewport set',flush=True);p.on('pageerror',lambda e:errs.append(str(e)))
  def route(r):
   u=r.request.url.replace('/refs/heads/main/','/main/')
   if testkeys and u=='http://127.0.0.1:8601/p121/universal-updates.js':r.fulfill(status=200,body=loader,content_type='application/javascript');return
   prefix='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/'
   if u.startswith(prefix):
    rel=u[len(prefix):].split('?')[0]
    if rel=='release.json':r.fulfill(status=200,body=feed,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json'});return
    if rel in assets or rel in old:downloads.append(rel);r.fulfill(status=200,body=(assets if rel in assets else old)[rel],headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'});return
   if '/data/' in u and u.endswith('.mp3') and 'everyayah.com' in u:
    if allow_media:media_requests.append(u);r.fulfill(status=200,body=clip,headers={'Content-Type':'audio/wav','Access-Control-Allow-Origin':'*'});return
    r.abort();return
   if u.startswith('http://127.0.0.1:8601/'):r.continue_()
   elif u.startswith('https://'):r.abort()
   else:r.continue_()
  print('binding routing',flush=True);p.route('**/*',route);print('routing bound',flush=True)
  def boot():
   p.goto('http://127.0.0.1:8601/index.html',wait_until='domcontentloaded',timeout=90000)
   print('DOM loaded',flush=True);p.wait_for_function('window.BasairUniversalOTA?.ready',timeout=60000);p.evaluate('async()=>{await window.__BASAIR_FACTORY_START__}')
  def waitseq(n):
   end=time.monotonic()+120
   while time.monotonic()<end:
    i=p.evaluate('window.BasairUniversalOTA?.info?.()')
    if i and i.get('activeSequence')==n and not i.get('pending'):return i
    p.wait_for_timeout(500)
   raise RuntimeError(('trial timeout',i))
  print('navigating',flush=True);boot();print('factory booted',flush=True)
  if p.evaluate('BasairUniversalOTA.info()')['pending']:waitseq(307)
  if p.evaluate('BasairUniversalOTA.info()')['activeSequence']!=313:
   assert p.evaluate('async()=>await BasairUniversalOTA.install(await BasairUniversalOTA.check(),"manual")')
   p.reload(wait_until='domcontentloaded',timeout=90000);print('official activated',waitseq(313),flush=True)
  testkeys=True;feed=invalid;p.reload(wait_until='domcontentloaded',timeout=90000);waitseq(313)
  fail=p.evaluate("async()=>{try{await BasairUniversalOTA.check();return ''}catch(e){return e.message}}");assert 'موافقة المالك' in fail
  feed=valid;downloads.clear();offer=p.evaluate('async()=>{const c=await BasairUniversalOTA.check();return {seq:c.manifest.sequence,changes:c.changes.map(x=>x.id),bytes:c.downloadBytes}}');print('candidate offer',offer,flush=True);assert offer=={'seq':314,'changes':['tilawa'],'bytes':452425}
  assert p.evaluate('async()=>await BasairUniversalOTA.install(await BasairUniversalOTA.check(),"manual")');p.reload(wait_until='domcontentloaded',timeout=90000);print('candidate active',waitseq(314),flush=True);assert set(downloads)==set(assets)
  assert all(mod==next(x for x in m['modules'] if x['id']==mod['id']) for mod in candidate['modules'] if mod['id']!='tilawa')
  print('candidate accepts and only 3 changed assets fetched',flush=True)
  p.wait_for_function("window.__BASAIR_P429_PREP__?.version===465&&window.__BASAIR_P465_FONTS__?.status().ready===4",timeout=60000)
  print('local font load proof',p.evaluate("window.__BASAIR_P465_FONTS__.status()"),flush=True)
  # Verify counts before and after installing actual raster source sample into app's source storage.
  print('initial prep',p.evaluate("window.__BASAIR_P429_PREP__.status()"),flush=True)
  print('install actual sample source',flush=True)
  bundleRaw=old['modules/tilawa/p262-local-bundle.json'].decode();bundle=json.loads(bundleRaw[bundleRaw.index('=')+1:-len('; })(window);')]) if False else json.loads(bundleRaw[bundleRaw.index('=')+1:bundleRaw.rfind(';})(window);')])
  nums=[1,2,3,4,5,6,7,8,300,604]
  def sample(n):
   path=root/'samples'/str(n);path.parent.mkdir(exist_ok=True)
   if path.exists():b=path.read_bytes()
   else:
    try:
     with urllib.request.urlopen('https://raw.githubusercontent.com/QuranHub/quran-pages-images/main/kfgqpc/hafs-wasat/'+str(n)+'.jpg',timeout=35) as f:b=f.read()
     path.write_bytes(b)
    except Exception:return n,None
   return n,b if sha(b)==bundle['pages'][n-1]['sourceHash'] else None
  with ThreadPoolExecutor(10) as ex:pages=dict(ex.map(sample,nums))
  pages={n:base64.b64encode(b).decode() for n,b in pages.items() if b}
  print('authenticated source page sample',list(pages),flush=True);assert len(pages)>=3
  p.evaluate("""async rows=>{const db=await new Promise((ok,err)=>{const q=indexedDB.open('basair-mushaf-pack-v2-original',1);q.onupgradeneeded=()=>q.result.createObjectStore('pages');q.onsuccess=()=>ok(q.result);q.onerror=()=>err(q.error)});await new Promise((ok,err)=>{const t=db.transaction('pages','readwrite'),s=t.objectStore('pages');for(const [n,b] of Object.entries(rows))s.put(new Blob([Uint8Array.from(atob(b),x=>x.charCodeAt(0))],{type:'image/jpeg'}),+n);t.oncomplete=ok;t.onerror=()=>err(t.error)});db.close();window.dispatchEvent(new Event('basair-package-import-committed'))}""",pages)
  p.wait_for_function("n=>{const s=window.__BASAIR_P429_PREP__.status();return s.editions[0].prepared>=n&&s.editions[1].prepared>=n}",arg=len(pages),timeout=90000)
  print('source/recipe actual counts',p.evaluate("window.__BASAIR_P429_PREP__.status()"),flush=True)

  p.evaluate("window.__BASAIR_P429_PREP__.show()");p.wait_for_selector('#p429PreparePanel',state='visible');print('prep panel',p.locator('#p429PreparePanel').inner_text(),flush=True)
  p.evaluate('window.bqNativeBack()');p.wait_for_selector('#p429PreparePanel',state='hidden')
  # Existing hub and ordinary sessions remain unchanged.
  p.evaluate("if(document.querySelector('.view.active')?.id!=='home')window.openHome?.()")
  p.locator('#bqStandaloneHome .bq-card-target[data-bq=hifz]').click();p.wait_for_selector('#p460Hub',state='visible',timeout=40000)
  p.locator('#p460Memorize').click();p.wait_for_function("window.__BASAIR_P450_TILAWA_SESSIONS__?.status().ordinary&&window.__BASAIR_P450_TILAWA_SESSIONS__?.status().mode==='memorize'",timeout=70000);p.evaluate('window.bqNativeBack()');p.wait_for_selector('#p460Hub',state='visible',timeout=30000)
  print('Hifz memorize/Back unchanged',flush=True)
  print('P465 smoke errors',errs,flush=True);c.close()
finally:
 pass

