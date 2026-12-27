"""Assemble isolated QA overlay. Not an APK or a published signed OTA.
Original bytes and candidate hashes are captured for the authorized build
owner. Never modify the stable release or signing material."""
from pathlib import Path
import hashlib,json,shutil,zipfile,subprocess,os
r=Path(__file__).resolve().parents[1];out=r/'p482';src=out/'classic-src'
sha=lambda b:hashlib.sha256(b).hexdigest()
def read(path,pin=None):
 b=(r/path).read_bytes()
 if pin is not None and sha(b)!=pin:raise ValueError(path)
 return b
pins={
'V721.apk':'d03b1bd3ba3409947c7020060ac2936b42e52d541a20aed95bbd0c0985ae647e',
'ota315/release.json':'d3536dec0971476a48597f23bb480a356405207b8e28afd8ed8be2a70b036325',
'corpus604/qa-pins.json':'0cf836b7200c375b5a61cbabfcc9a4e42b6e59288c8866c59b781fedddbd6bc9',
'corpus604/P469-604-ASSETS-LOCAL.zip':'36ec72140b82b93382c36ced7ca0f8fe7cc595aeb49b37d6dfcbb980691f89be',
'p481/vector-full-r10.mjs':'3839fe30d2c5af12a75d7bc42f9e22fbea825f225c7cc08e31e7c1826a51e069',
'p481/vector-default-qa-r3.mjs':'c82f9072a8cdce32e800336bbb367a8861b4dde516f025e93b3666a8b0b1cec6',
'p478/p323-candidate.js':'866b2931e09e3284426a1aa3b761179d7a58dcdd3cdb503cb31b7ab1c44444ac',
'p478/p458-candidate.js':'2d16eaf46afc449ff99446134c3ba27636f9e77ead28332d3047150626f8f616',
'p478/p459-candidate.js':'e5bb6588313a65d640838ad80487668e0ecba158c5d808f0bd980bc5f98261d0',
'p479/audio-import-candidate.js':'3cbd4c386ff2f0a9cc313994849291f95e2861cfa6072048416355aee1e79246',
'p481/p327-candidate.js':'8d3bfce0c30cd483044600bc8840fab4d765f685337cab23a11420ec19f146a2',
'p481/p450-candidate.js':'415d94368145ef9eb2caceadb6841501b906bac968228ecbf3536fe168cce6ee',
'p477/b345-candidate.js':'3915e367cfa20beccc3ac7f16c72a886337ec714171de119fdb23bbfa601b627',
}
for k,v in pins.items():read(k,v)
def write(p,b):
 p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b if isinstance(b,bytes) else b.encode())
def replace(s,a,b):
 if s.count(a)!=1:raise ValueError(a[:100])
 return s.replace(a,b)
for p in ['canonical-bridge.mjs','p470/page-swap.mjs','p471/nav-intent.mjs','p472/fixed-page.mjs','p474/selection-bridge.mjs','p475/default-policy.mjs','p476/tafsir-return.mjs','p477/audio-anchor.mjs','p480/silent-follow.mjs','p481/session-position.mjs','p482/asset-reader.mjs','vendor/package/web/qvp.js']:
 write(src/p,read(p))
s=read('vendor/package/web/index.mjs').decode()
s=replace(s,"new URL('./qvp_ffi.wasm', import.meta.url)","new URL('vendor/package/web/qvp_ffi.wasm', globalThis.__BASAIR_P482_ROOT__)")
write(src/'vendor/package/web/index.mjs',s)
s=read('p481/vector-full-r10.mjs',pins['p481/vector-full-r10.mjs']).decode()
s=replace(s,"import {createSessionPosition} from './session-position.mjs';","import {createSessionPosition} from './session-position.mjs';\nimport {verifiedAsset} from '../p482/asset-reader.mjs';")
a=s.index('async function local(path){');b=s.index('async function startEngine(){',a)
s=s[:a]+"""async function local(path){
 const pin=path==='pins.json'?'0cf836b7200c375b5a61cbabfcc9a4e42b6e59288c8866c59b781fedddbd6bc9':pins?.[path];
 return verifiedAsset(globalThis.__BASAIR_P482_ROOT__,path,pin);
}
"""+s[b:]
a=s.index(" const u=new URL('../p475/page-anchors.json'");b=s.index(' returnAnchors=JSON.parse',a)
s=s[:a]+" const b=await verifiedAsset(globalThis.__BASAIR_P482_ROOT__,'p475/page-anchors.json','ebf463b62305d99ca47cd8e2bec000ecf45ebe289724a6140c727f857413d646');\n"+s[b:]
s=replace(s,"const sameOrigin=path=>new URL('../'+path,import.meta.url);","")
write(src/'p481/vector-full-r10.mjs',s)
s=read('p481/vector-default-qa-r3.mjs',pins['p481/vector-default-qa-r3.mjs']).decode()
s=replace(s,"import {COLORED,LEGACY,decideEdition,entryAnchor,createEntryTransaction} from '../p475/default-policy.mjs';","import {COLORED,LEGACY,decideEdition,entryAnchor,createEntryTransaction} from '../p475/default-policy.mjs';\nimport {verifiedAsset} from '../p482/asset-reader.mjs';")
a=s.index(' async function load(){');b=s.index(' async function enter(){',a)
s=s[:a]+" async function load(){const b=await verifiedAsset(globalThis.__BASAIR_P482_ROOT__,'p475/page-anchors.json',PIN);index=JSON.parse(new TextDecoder().decode(b))}\n"+s[b:]
write(src/'p481/vector-default-qa-r3.mjs',s)
write(src/'entry.mjs',"import './p481/vector-full-r10.mjs';\nimport './p481/vector-default-qa-r3.mjs';\n")
banner="if(!globalThis.__BASAIR_P469_LOCAL_QA__||!document.currentScript)throw Error('isolated QA only');globalThis.__BASAIR_P482_ROOT__=new URL('../',document.currentScript.src).href;"
subprocess.run([str(out/'npm/node_modules/@esbuild/linux-x64/bin/esbuild'),str(src/'entry.mjs'),'--bundle','--format=iife','--target=chrome110','--legal-comments=inline','--banner:js='+banner,'--outfile='+str(out/'vector-classic-qa.js')],check=True,cwd=r)
# The signed original loader remains untouched. QA module patches are an
# explicit, separate overlay ledger, not a replacement for its signed feed.
assets=json.loads(read('corpus604/qa-pins.json'))
overlays={
 'native/p323/offline-import.js':('v721/assets/www/p323/offline-import.js','p478/p323-candidate.js'),
 'native/p327-resume.js':('v721/assets/www/p327-resume.js','p481/p327-candidate.js'),
 'native/tilawa-arkani-nav-header-final-lock-b255.js':('v721/assets/www/tilawa-arkani-nav-header-final-lock-b255.js','p477/b345-candidate.js'),
 'ota/modules/tafsir/p458/p458-tafsir-packages.js':('p474/active/modules/tafsir/p458/p458-tafsir-packages.js','p478/p458-candidate.js'),
 'ota/modules/updates/p459/p459-general-downloads.js':('p474/active/modules/updates/p459/p459-general-downloads.js','p478/p459-candidate.js'),
 'ota/modules/tilawa/p450/p450-session.js':('p474/active/modules/tilawa/p450/p450-session.js','p481/p450-candidate.js')
}
back='p474/active/modules/navigation/p439/p439-native-back.js'
original=read(back,'8a13b6543d2f3814674a5aeb6e65cb1fea6dfc0a03889bdafa29cbe933f20a4e').decode()
mark="L('basairUniversalP121Dialog'"
nav=replace(original,mark,"L('p474Context','hidden',fn('__BASAIR_P468_VIEW__','closeContext'));\nL('p468VectorPreview','hidden',fn('__BASAIR_P468_VIEW__','close'));\n"+mark)
write(out/'p439-qa-candidate.js',nav)
overlays['ota/modules/navigation/p439/p439-native-back.js']=(back,'p482/p439-qa-candidate.js')
pins['p482/p439-qa-candidate.js']=sha(nav.encode())
manifest={'schema':'basair-qa-overlay-v1','publishable':False,'originalAPK':pins['V721.apk'],'officialOTA315':pins['ota315/release.json'],'overlays':{},'files':{},'gates':['Android actual UI/import/restart/audio','specialist Tajwid review','official signer and signed release verification']}
files={}
for target,(old,new) in overlays.items():
 b=read(new,pins[new]);files[target]=b
 manifest['overlays'][target]={'originalSha256':sha(read(old)),'candidateSha256':sha(b)}
with zipfile.ZipFile(r/'corpus604/P469-604-ASSETS-LOCAL.zip') as original:
 for path,pin in assets.items():
  if 'assets/www/vector-tajwid/'+path in original.namelist():b=original.read('assets/www/vector-tajwid/'+path)
  else:b=read(('corpus604/'+path) if path.startswith('data/') else path)
  if sha(b)!=pin:raise ValueError('corpus asset '+path)
  files['www/p468/'+path]=b
files['www/p468/pins.json']=read('corpus604/qa-pins.json')
files['www/p468/p475/page-anchors.json']=read('p475/page-anchors.json','ebf463b62305d99ca47cd8e2bec000ecf45ebe289724a6140c727f857413d646')
files['www/p468/vector-preview.css']=read('vector-preview.css')
files['www/p468/p482/vector-classic-qa.js']=read('p482/vector-classic-qa.js')
files['www/p468/p482/audio-import-qa.js']=read('p479/audio-import-candidate.js')
files['licensed-audio/Basair-Audio-Aaqib-001-112-114-QA.basair']=read('p479/Basair-Audio-Aaqib-001-112-114-QA.basair','3d28e98a92bd0018f5ebffff4ce6bbd4e5c68e86e44c2a0c6143727fec6b6828')
files['licensed-audio/source-provenance.json']=read('p479/source-provenance.json')
for p in ['vendor/package/LICENSE','vendor/package/LICENSES','corpus604/data/NOTICE.txt']:
 q=r/p
 if q.is_file():files['notices/'+q.name]=q.read_bytes()
manifest['files']={p:{'size':len(b),'sha256':sha(b)} for p,b in sorted(files.items())}
write(out/'qa-overlay-manifest.json',json.dumps(manifest,ensure_ascii=False,indent=2))
dest=out/'Basair-P482-Integrated-QA-Overlay.zip'
with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def add(p,b):
  q=zipfile.ZipInfo(p,(2026,12,27,0,0,0));q.compress_type=zipfile.ZIP_DEFLATED;q.external_attr=0o100644<<16
  z.writestr(q,b,compresslevel=5)
 for p,b in sorted(files.items()):add(p,b)
 add('qa-overlay-manifest.json',(out/'qa-overlay-manifest.json').read_bytes())
with zipfile.ZipFile(dest) as z:
 assert set(z.namelist())==set(files)|{'qa-overlay-manifest.json'}
 for p,proof in manifest['files'].items():
  b=z.read(p);assert len(b)==proof['size'] and sha(b)==proof['sha256']
print('QA overlay only',len(files),'files',dest.stat().st_size,sha(dest.read_bytes()))
