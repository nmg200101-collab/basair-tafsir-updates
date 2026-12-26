"""Local-only P468 prototype. Fetch 5 exact pinned pages, never full dataset or publish."""
from pathlib import Path
import concurrent.futures, hashlib, json, re, tarfile, urllib.request, zipfile
ROOT=Path(__file__).resolve().parent
PAGES=(1,2,3,262,604)
QVP='https://cdn.quran.ws/qvp/v0.9.0/'
QTD='https://cdn.quran.ws/tajweed/v0.3.0/'
ENGINE='https://registry.npmjs.org/@quran.ws/engine/-/engine-0.15.0.tgz'
ENGINE_SHA='e91c4f4fc7c309dc6787dd2039c3d11a4f135c710d689329c2ea9b84364a3986'
APK_SHA='d03b1bd3ba3409947c7020060ac2936b42e52d541a20aed95bbd0c0985ae647e'
PIN={
'001.qvp':'2792ceab5f3cfaa0d86d09a8ca11c80e49b2692de384705b57225c9e3899940a','001.qvl':'718c66b8d883070c5313ccd198fdf3b0c750d591a081f9c70ad9d6e365131f4c','001.words.json':'7245c9aa63556ed323388f685c7c715b7466acc8706c20ec6e7e3ba80e7a5544',
'002.qvp':'6da1553c73b27e59c4889078e96e24d5c190ff9821ca28cb897ae7f0a1f9e242','002.qvl':'d4a59af0936e1134467738b602f7313222619d571f247fe7bccf4c5622497a21','002.words.json':'63e38a225d4e9e3931d17746ad83ca32db928411c67d65d21d815e8b981aeba2',
'003.qvp':'e5be1a17b663be1ad6f3a052b1d4b5926b8566bbebef68656433c0eab5e73a7a','003.qvl':'655992363f93f2ded7ac58dd7401cbc7489073e0d5f3ea15d4b5a68011abf973','003.words.json':'9713819884862a27fd69005621e462a3165b710db82c255eb440c66fb745b5ea',
'262.qvp':'5d67884a2b04f8ae7696ad5fa8849297d997928762573f6b72061b34e32c5132','262.qvl':'4444b584335c7685c907242b17f812075ad25131fcd0741d0cbe5f52e268dc1e','262.words.json':'edc623c9a0318434c53af0d1b277109b690043d9e29c30aba2683322b8cd2cfa',
'604.qvp':'3c4cab0889bd6a850a403b1e41a58f0e2546f0da41376880f6a35229cd053ec3','604.qvl':'cb66fe889d82633ea343423282f59dd56b500df2ce38721bbb498d9dc0b3d5bc','604.words.json':'605dc43e3c8e59ac8042c0dca35a7e2761b46b92b9e1c21f376168d557c3c247',
'dar-al-maarifa.qtd':'3ecb55d1075179fcbfac7dca82b768ef4505c038b87ba88fb63187cf82adbebc'}
sha=lambda b:hashlib.sha256(b).hexdigest()
def read(url):return urllib.request.urlopen(url,timeout=45).read()
def exact(path,url,pin):
 if path.exists() and sha(path.read_bytes())==pin:return
 b=read(url);assert sha(b)==pin,(url,sha(b));path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(b)
def main():
 data=ROOT/'data';data.mkdir(exist_ok=True)
 m=json.loads(read(QVP+'manifest.json'));t=json.loads(read(QTD+'manifest.json'))
 rows={x['name']:x['sha256'] for x in m['files']}|{x['name']:x['sha256'] for x in t['files']}
 assert all(rows[n]==h for n,h in PIN.items())
 with concurrent.futures.ThreadPoolExecutor(6) as e:
  list(e.map(lambda x:exact(data/x[0],(QTD if x[0].endswith('.qtd') else QVP)+x[0],x[1]),PIN.items()))
 tgz=ROOT/'vendor/engine.tgz';exact(tgz,ENGINE,ENGINE_SHA)
 with tarfile.open(tgz) as t:t.extractall(ROOT/'vendor',filter='data')
 pack=ROOT/'vendor/package/web'
 pins={f'data/{n}':h for n,h in PIN.items()}
 for f in ('qvp.js','qvp_ffi.wasm','index.mjs'):pins[f'vendor/package/web/{f}']=sha((pack/f).read_bytes())
 apk=ROOT/'V721.apk';assert sha(apk.read_bytes())==APK_SHA
 canonical={}
 with zipfile.ZipFile(apk) as z:
  for n in PAGES:
   raw=z.read(f'assets/www/exact-layout-604/pages/page-{n:03}.js');q=json.loads(raw[raw.index(b'{'):raw.rindex(b'}')+1])
   words={}
   for l in q['lines']:
    for w in l.get('words',[]):
     words[w['location']]=re.sub(r'\s+[٠-٩]+$','',w['word'])
   canonical[n]={'sourceSha256':sha(raw),'words':words}
 b=json.dumps(canonical,ensure_ascii=False,separators=(',',':')).encode();(data/'canonical-v721.json').write_bytes(b);pins['data/canonical-v721.json']=sha(b)
 (ROOT/'pins.json').write_text(json.dumps(pins,indent=2)+'\n');print('verified local sample',PAGES,len(pins))
if __name__=='__main__':main()
