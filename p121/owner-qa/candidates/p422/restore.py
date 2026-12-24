"""Restore deterministic P422 sources from owner V714 base and checkpoint files, not from live OTA."""
from pathlib import Path
import base64,zipfile,hashlib,re,json,subprocess,shutil
D=Path('p422');BASE=Path('/workspace/shared/basair-v714-base');APK=BASE/'Basair-Quran-v714-Audio-QA.apk'
def h(p):return hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
assert h(APK)=='f20cc3d86eb4d39565c4618939f5f201132686664f79f362b1da7647d623f7c6'
with zipfile.ZipFile(APK) as z:
 for n in z.namelist():
  if n.startswith('assets/www/') and not n.endswith('/'):z.extract(n,BASE)
b=BASE/'assets/www'
m=json.loads(re.search(r'  var FACTORY=(\{[^\n]+\});',(b/'p121/universal-updates.js').read_text())[1])
assert m['sequence']==281 and m['module']['version']==398
raw=json.loads((b/'p121/factory-seq238-data.js').read_text().split('=',1)[1].strip().rstrip(';'))
for a in m['module']['assets']:
 x=base64.b64decode(raw[a['path']],validate=True)
 assert len(x)==a['size'] and hashlib.sha256(x).hexdigest()==a['sha256']
 p=BASE/'factory'/a['path'];p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(x)
(D/'factory281.json').write_text(json.dumps(m,ensure_ascii=False,indent=2))
s=D/'source';s.mkdir(exist_ok=True)
for n in ('index.html','tilawa-r106-controls.js'):shutil.copyfile(b/n,s/n)
subprocess.run(['patch','--batch','--forward','-p1','-i',str((D/'core-v714-to-v715.patch').resolve())],cwd=s,check=True)
hashes={'index.html':'a125765d8ffd08084653032aca8b6d7960c749596ec76e1e978edf1710449230','tilawa-r106-controls.js':'6cbf05c3d071e5389af3f3987d6ac850d2fa8764ec1005f0dbc6acd115610df2','p371-audio-page-time.js':'b89cfd599de6b83d44dfede3cee365c93f2f8905c2e67df54df713f391e54ee2','p371-follow-settings.js':'18c68b7a38fd4a316ee520dd185a765428a895b1fd3778d0f71c1956fecd23b5','p412-landscape-spread.js':'a2f88c847f49af10f45d7f56c898b1b63fea67da6e38ea30354e704b34d99931'}
for n,digest in hashes.items():assert h(s/n)==digest,n
print('Verified exact restored P422 sources')
