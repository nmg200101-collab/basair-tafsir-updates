"""Rebuild private V715 candidate from exact owner-approved V714. No signing or publishing."""
from pathlib import Path
import json,re,hashlib,base64,zipfile,copy,struct
D=Path('p422')
BASE=Path('/workspace/shared/basair-v714-base')
APK=BASE/'Basair-Quran-v714-Audio-QA.apk'
assert hashlib.file_digest(APK.open('rb'),'sha256').hexdigest()=='f20cc3d86eb4d39565c4618939f5f201132686664f79f362b1da7647d623f7c6'
def h(data):return hashlib.sha256(data).hexdigest()
base=BASE/'assets/www';manifest=json.loads((D/'factory281.json').read_text())
assets=manifest['module']['assets'];files={}
for a in assets:
 b=(BASE/'factory'/a['path']).read_bytes()
 assert h(b)==a['sha256'] and len(b)==a['size'];files[a['path']]=b
spec=json.loads((D/'integration.json').read_text())
changed=[]
for a in assets:
 old=a['path']
 if old not in spec['module']:continue
 path,source=spec['module'][old]
 assert path.startswith('modules/tilawa/p422/') and path not in files, path
 b=Path(source).read_bytes();org=files.pop(old);assert b!=org
 files[path]=b;a.update(path=path,size=len(b),sha256=h(b))
 changed.append((old,path,h(b)))
assert len(changed)==len(spec['module'])
manifest['sequence']=282;manifest['module']['version']=399
assert len(assets)==len(files)==90 and len(files)<100 and sum(map(len,files.values()))<32*1024*1024
data='window.__BASAIR_FACTORY_247__='+json.dumps({a['path']:base64.b64encode(files[a['path']]).decode() for a in assets},separators=(',',':'))+';'
def replace_once(s,old,new):
 assert s.count(old)==1,(old,s.count(old))
 return s.replace(old,new)
core={}
for path,source in spec['core'].items():
 assert path in ('index.html','tilawa-r106-controls.js','tilawa-arkani-nav-header-final-lock-b255.js')
 b=Path(source).read_bytes();assert b!=(base/path).read_bytes();core[path]=b
core['p121/factory-seq238-data.js']=data.encode()
s=(base/'p121/universal-updates.js').read_text()
s=replace_once(s,'APP_VERSION = 714;','APP_VERSION = 715;')
s,n=re.subn(r'  var FACTORY=\{[^\n]+\};','  var FACTORY='+json.dumps(manifest,separators=(',',':'))+';',s);assert n==1
core['p121/universal-updates.js']=s.encode()
s=(base/'home-ux-v2.js').read_text()
s=replace_once(s,"VERSION='1.0.0-v714',BUILD=714","VERSION='1.0.0-v715',BUILD=715")
core['home-ux-v2.js']=s.encode()
for path,b in core.items():
 p=D/'web-core'/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
for a in assets:
 if a['path'].startswith('modules/tilawa/p422/'):
  p=D/'candidate'/a['path'];p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(files[a['path']])
(D/'factory282.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
with zipfile.ZipFile(APK) as z:
 b=bytearray(z.read('AndroidManifest.xml'));i=8;ids=();found=0
 while i<len(b):
  t,k,l=struct.unpack_from('<HHI',b,i);assert l>=k>=8
  if t==0x180:ids=struct.unpack_from('<'+'I'*((l-k)//4),b,i+k)
  if t==0x102:
   e=i+k;_,_,start,size,num=struct.unpack_from('<IIHHH',b,e);assert size==20
   for j in range(num):
    pos=e+start+j*size;_,name,_,_,_,typ,value=struct.unpack_from('<IIIHBBI',b,pos)
    if name<len(ids) and ids[name]==0x0101021b:
     assert typ==0x10 and value==714;found+=1;struct.pack_into('<I',b,pos+16,715)
  i+=l
 assert found==1
 for enc in ('utf8','utf-16le'):b=b.replace('1.0.0-v714'.encode(enc),'1.0.0-v715'.encode(enc))
 mods={'assets/www/'+p:b for p,b in core.items()};mods['AndroidManifest.xml']=bytes(b);expected=set(mods)
 out=D/'Basair-v715-unsigned.apk'
 with zipfile.ZipFile(out,'w',allowZip64=False) as o:
  for entry in z.infolist():
   if not re.fullmatch(r'META-INF/(?:MANIFEST.MF|[^/]+\.(?:SF|RSA|EC))',entry.filename,re.I):o.writestr(copy.copy(entry),mods.pop(entry.filename,z.read(entry.filename)))
  assert not mods
 with zipfile.ZipFile(out) as o:
  assert o.testzip() is None
  assert {n for n in o.namelist() if o.read(n)!=z.read(n)}==expected
  assert all(o.read(n)==z.read(n) for n in o.namelist() if n.endswith('.dex') or n=='resources.arsc' or n.startswith('lib/'))
proof={'candidate':str(out),'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'base':'V714','version':715,'modulesChanged':changed,'coreChanged':sorted(expected),'assetCount':len(assets)}
(D/'assembly-receipt.json').write_text(json.dumps(proof,indent=2,ensure_ascii=False));print(json.dumps(proof,indent=2,ensure_ascii=False))
