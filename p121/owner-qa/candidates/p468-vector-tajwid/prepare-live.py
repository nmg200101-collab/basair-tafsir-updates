"""Local QA input only, recover current official315 exact signed assets not already bundled."""
from pathlib import Path
import concurrent.futures,hashlib,json,base64,re,urllib.request
root=Path(__file__).resolve().parent
sha=lambda b:hashlib.sha256(b).hexdigest()
ref='86e96dc79a42c33a1f8233e982c563fb15f25a39'
url='https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/'+ref+'/p121/owner-qa/'
def fetch(path):return urllib.request.urlopen(url+path,timeout=45).read()
src=(root/'v721/assets/www/p121/factory-seq238-data.js').read_text()
factory=json.JSONDecoder().raw_decode(src[src.index('{'):])[0]
data=root/'ota315';data.mkdir(exist_ok=True)
raw=fetch('release.json');assert sha(raw)=='d3536dec0971476a48597f23bb480a356405207b8e28afd8ed8be2a70b036325'
(data/'release.json').write_bytes(raw);m=json.loads(base64.b64decode(json.loads(raw)['payload']))
missing=[]
for md in m['modules']:
 for a in md['assets']:
  path=a['path'];b=base64.b64decode(factory[path]) if path in factory else None
  if b is None or len(b)!=a['size'] or sha(b)!=a['sha256']:missing.append(a)
print('already factory',158-len(missing),'missing',len(missing),sum(x['size'] for x in missing),flush=True)
def get(a):
 path=a['path'];out=data/path
 if out.exists():b=out.read_bytes()
 else:b=fetch(path)
 assert len(b)==a['size'] and sha(b)==a['sha256'];out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(b);return path
with concurrent.futures.ThreadPoolExecutor(8) as e:
 for path in e.map(get,missing):print(path,flush=True)
print('official 315 assets ready',flush=True)
