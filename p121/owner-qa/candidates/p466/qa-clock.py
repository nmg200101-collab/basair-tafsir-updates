from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import hashlib,json,base64,threading,time,sys
root=Path(__file__).resolve().parent;rt=root.parent/'p465-plan/runtime';www=rt/'assets/www'
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha((rt.parent/'V721.apk').read_bytes())=='d03b1bd3ba3409947c7020060ac2936b42e52d541a20aed95bbd0c0985ae647e'
rel=(root.parent/'p467/release-314.json').read_bytes()
assert sha(rel)=='78bfc194957f58baa02008b9ef6e33734bc0e6d79861ff18f71bbd67ec753833'
m=json.loads(base64.b64decode(json.loads(rel)['payload']))
old={};new={};refs=rt/'remote/bf002904bfbe8ac28970f6c67f464147b4ddd919'
for a in [a for md in m['modules'] for a in md['assets']]:
 path=a['path'];p=refs/path
 if not p.exists():p=rt.parent/'candidate'/Path(path).name
 b=p.read_bytes();assert sha(b)==a['sha256'] and len(b)==a['size'];old[path]=b
 for n in ['p449-source.js','p447-source-exact.js','p457-reference-content.js','p439-tafsir-ui.js']:
  if path.endswith('/'+n):new[n]=[(b.decode()[:100]),(root/n).read_text()]
feed=(root.parent/'r12-signed-feed.json').read_bytes();fc=json.loads(base64.b64decode(json.loads(feed)['payload']))['catalog'];assert fc['revision']==12
expanded=[]
for p in fc['packages']:
 if p['surah']==1:
  b=(root/('expanded-fatiha-'+p['section']+'.json')).read_bytes();assert sha(b)==p['sha256']
  expanded.append([p,b.decode()])
rfeed=(root/'reference-feed.json').read_bytes();rfc=json.loads(base64.b64decode(json.loads(rfeed)['payload']));book=next(x for x in rfc['books'] if x['type']=='ibn_kathir')
rrows=[]
for a in book['surahs'][:2]:
 b=(root/('ibn-kathir-'+str(a['s'])+'.json')).read_bytes();assert sha(b)==a['sha256'];p=json.loads(b)
 rrows.append({'k':'ibn_kathir:'+str(a['s']),'type':'ibn_kathir','s':a['s'],'source':'تفسير ابن كثير','provider':'Quranpedia','sourceKey':'tafsir-book-331','sourceRevision':book['version'],'upstream':book['sourceUrl'],'attribution':book['attribution'],'license':book['license'],'ayahs':p['ayahs'],'p442ReferenceProof':{'sha256':a['sha256'],'textSha256':a['textSha256']}})
class Quiet(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(www),**kw)
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',8603),Quiet);threading.Thread(target=srv.serve_forever,daemon=True).start()
mode=sys.argv[1];errors=[];requests=[];replaced=[]
with sync_playwright() as pw:
 c=pw.chromium.launch_persistent_context(str(root/'profile'),executable_path=str(rt/'chromium'),args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':360,'height':673},device_scale_factor=1,timeout=30000)
 p=c.pages[0] if c.pages else c.new_page()
 c.new_cdp_session(p).send('Network.setUserAgentOverride',{'userAgent':'Mozilla/5.0 (Linux; Android 14; SM-A536E; wv) AppleWebKit/537.36 Chrome/120.0.6099.43 Mobile Safari/537.36'})
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda e: replaced.append(e.text) if e.text.startswith('TEST-REPLACE') else None)
 if mode=='candidate':
  # Test-only substitution AFTER original signed store read/loader validation. No manifest/signing changes.
  p.add_init_script('''(()=>{const patches='''+json.dumps(new)+''';const prior=Node.prototype.appendChild;Node.prototype.appendChild=function(el){if(el?.dataset?.basairP121==='tafsir'&&el.tagName==='SCRIPT'){for(const [n,[mark,js]] of Object.entries(patches)){if(el.textContent.includes(mark)){el.textContent='try{\\n'+js+'\\n}catch(__err){window.dispatchEvent(new CustomEvent("basair-p121-module-error",{detail:{module:"tafsir",message:String(__err)}}));}';console.log('TEST-REPLACE '+n);break}}}return prior.call(this,el)}})()''')
 # Instrument read/hash count only; data integrity remains enforced.
 p.add_init_script('''(()=>{window.traceQA={rowReads:0,hashBytes:0,hashCalls:0};const get=IDBObjectStore.prototype.get;IDBObjectStore.prototype.get=function(k){if(this.name==='surahs'&&String(k).startsWith('ibn_kathir:'))traceQA.rowReads++;return get.call(this,k)};const digest=SubtleCrypto.prototype.digest;SubtleCrypto.prototype.digest=function(a,b){traceQA.hashCalls++;traceQA.hashBytes+=b.byteLength;return digest.call(this,a,b)}})()''')
 def route(r):
  u=r.request.url.replace('/refs/heads/main/','/main/');prefix='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/main/p121/owner-qa/'
  if u.startswith(prefix):
   path=u[len(prefix):].split('?')[0];requests.append(path)
   if path=='release.json':b=rel
   elif path=='content/tafsir-references/feed.json':b=rfeed
   elif path=='content/basair-expanded/feed.json':b=feed
   elif path in old:b=old[path]
   else:r.abort();return
   # Delay reference feed intentionally to test local-first source picker.
   if path=='content/tafsir-references/feed.json':time.sleep(1.2)
   r.fulfill(status=200,body=b,headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'});return
  if u.startswith('https://'):r.abort()
  else:r.continue_()
 p.route('**/*',route)
 def wait(expr,**kw):return p.wait_for_function(expr,polling=100,**kw)
 def boot():
  p.goto('http://127.0.0.1:8603/index.html',wait_until='domcontentloaded',timeout=90000)
  wait('window.BasairUniversalOTA?.ready && window.__BASAIR_P436_SOURCE__ && window.__BASAIR_REFERENCE_CONTENT__',timeout=90000)
  p.evaluate('async()=>{await window.__BASAIR_FACTORY_START__}')
  info=p.evaluate('BasairUniversalOTA.info()');print('boot info',info,flush=True)
  if info.get('pending'):
   wait('!BasairUniversalOTA.info().pending',timeout=90000);info=p.evaluate('BasairUniversalOTA.info()')
  if info['activeSequence']<314:
   offer=p.evaluate('async()=>{const q=await BasairUniversalOTA.check();return {s:q.manifest.sequence,b:q.downloadBytes}}');print('offer',offer,flush=True)
   assert offer['s']==314 and p.evaluate('async()=>await BasairUniversalOTA.install(await BasairUniversalOTA.check(),"manual")')
   p.reload(wait_until='domcontentloaded',timeout=90000)
  for _ in range(100):
   info=p.evaluate('BasairUniversalOTA.info()')
   if info['activeSequence']==314 and not info['pending']:break
   p.wait_for_timeout(200)
  else:raise RuntimeError(info)
 boot();print('actual signed 314 active, substitutions:',replaced,flush=True)
 if mode=='candidate':assert len(set(replaced))==4
 # Previous local QA profile contains signed rev12 feed and exact signed source samples.
 out=p.evaluate("""async()=>{const st=await window.__BASAIR_P435_EXPANDED__.status();return [st.catalogRevision,st.installedAyahs]}""")
 assert out[0]==12 and out[1]>=7;print('signed expanded',out,flush=True)
 # Index: measure genuine new-source selection availability under same simulated slow link.
 clock=p.evaluate("""async()=>{const t=performance.now();window.__BASAIR_TAFSIR_STEP104__.index();const sync=performance.now()-t;for(let i=0;i<500;i++){const x=document.querySelector('#p436IndexType option[value="nasafi"]');if(x&&!x.disabled)return {sync,ready:performance.now()-t};await new Promise(r=>setTimeout(r,10))}throw Error('index option unavailable')}""")
 print('index local-ready ms',clock,flush=True)
 p.evaluate("window.__BASAIR_TAFSIR_STEP2__.open(2,2,'basair')")
 wait("document.querySelector('#tafsirReader.active #p436ReaderType')",timeout=20000)
 # JS clocks directly around real change event and verified text in DOM.
 js="""async({type,expect})=>{const x=document.querySelector('#p436ReaderType'),h=document.querySelector('#tafsirAyahs'),src=window.__BASAIR_P436_SOURCE__,t=performance.now();let identity=null,wrong=0;const snapshots=[];function read(){const rows=[...h.querySelectorAll('.v194T2Ayah')],selected=src.status().selected;if(selected===type){if(identity===null)identity=performance.now()-t;if(rows.some(r=>r.dataset.t5Type&&r.dataset.t5Type!==type&&r.querySelector('.v194T2Body .external,.v194T2Body .meaning,.v194T2Body .tadabbur')))wrong++}const row=rows.find(r=>r.dataset.t5Type===type);if(row&&selected===type){let ready=type==='basair'?!!row.querySelector('.v194T2Body')?.textContent.trim():row.dataset.p434SourceStatus===(type==='zubda'?'unavailable':'verified-source');return ready?row:null}return null}x.value=type;x.dispatchEvent(new Event('change',{bubbles:true}));const sync=performance.now()-t;for(let i=0;i<1000;i++){const row=read();if(row){const body=row.querySelector('.v194T2Body');const p=body?.querySelector('.external p');if(expect&&p?.textContent!==expect)throw Error('source body differs');return {type,sync,identity,ready:performance.now()-t,wrong,sections:row.querySelectorAll('.v194T2Field').length,source:row.dataset.t5Type}}await new Promise(r=>setTimeout(r,10))}throw Error('source readiness timeout '+type)}"""
 times=[]
 for t in ['ibn_kathir','zubda','ibn_kathir','basair','ibn_kathir']:
  q=p.evaluate(js,{'type':t,'expect':rrows[1]['ayahs'][1] if t=='ibn_kathir' else None});print('RAW',q,flush=True);assert q['wrong']==0;q['ready']=round(q['ready'],1);times.append(q);print('JS switch',q,flush=True)
 # Actual Fatiha expanded / concise and reference, all sections exact.
 p.evaluate("window.__BASAIR_TAFSIR_STEP2__.open(1,2,'basair')")
 wait("document.querySelector('#tafsirReader.active #p436ReaderType')",timeout=20000)
 for t in ['basair-expanded','ibn_kathir','basair-expanded','basair']:
  q=p.evaluate(js,{'type':t,'expect':rrows[0]['ayahs'][1] if t=='ibn_kathir' else None});print('RAW',q,flush=True);assert q['wrong']==0;q['ready']=round(q['ready'],1);times.append(q);print('JS switch',q,flush=True)
 # rapid source switches, retain final exact content and selected source.
 q=p.evaluate("""async()=>{const s=window.__BASAIR_P436_SOURCE__,h=document.querySelector('#tafsirAyahs');for(const t of ['ibn_kathir','zubda','basair-expanded']){const x=document.querySelector('#p436ReaderType');x.value=t;x.dispatchEvent(new Event('change',{bubbles:true}))}for(let i=0;i<300;i++){const z=h.querySelector('.v194T2Ayah[data-t5-type="basair-expanded"][data-p434-source-status="verified-source"]');if(s.status().selected==='basair-expanded'&&z){await new Promise(r=>setTimeout(r,100));return [s.status().selected,[...h.querySelectorAll('.v194T2Ayah')].map(r=>r.dataset.t5Type)]}await new Promise(r=>setTimeout(r,20))}throw Error('stale switch')}""")
 assert q[0]=='basair-expanded' and all(x=='basair-expanded' for x in q[1]);print('rapid source intent',q,flush=True)
 p.evaluate("window.__BASAIR_TAFSIR_P130__.manualNext()");p.wait_for_timeout(650)
 q=p.evaluate("[...document.querySelectorAll('#tafsirAyahs .v194T2Ayah')].map(x=>[x.dataset.t5S,x.dataset.t5A,x.dataset.t5Type,x.dataset.p434SourceStatus])");assert any(x[1]=='3' and x[2]=='basair-expanded' for x in q);print('next verified',q,flush=True)
 p.evaluate("window.__BASAIR_NAV_P79__.back('android-hardware')");wait("document.querySelector('#tafsirIndex.active')",timeout=15000);print('back passed',flush=True)
 print('requests',requests,'errors',errors,flush=True);assert not errors
 c.close()
