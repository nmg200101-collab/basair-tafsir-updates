"""Build-only authenticated licensed corpus. No runtime network, no publishing."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor,as_completed
import hashlib,json,re,tarfile,io,subprocess,time,urllib.request,zipfile
import prepare
ROOT=Path(__file__).resolve().parent
QVP=prepare.QVP; QTD=prepare.QTD
OUT=ROOT/'corpus604'; DATA=OUT/'data'
SHA_QVP='35608350a4052375da0fa59557ef35a64b3cc4656f2251069be4864852cef3aa'
SHA_QTD='a4403e8a9e7c4cdb8c60e1ee7bec0b445f97ba49a142bbeb09c081e79e579749'
SHA_BUNDLE='2c707523c30fe6a981ac295fd90918b1baaf9bc768c6d2bc4df07fcc7915cc0d'
SHA_TAR='6ab81a05f3cc20cf2812b3ae72c4b924a458e2ace7d8548be103e5dd9eac973a'
sha=lambda b:hashlib.sha256(b).hexdigest()
def exact(path,url,pin,n=None):
 if path.exists():
  b=path.read_bytes()
  if sha(b)==pin and (n is None or len(b)==n):return b
 for count in range(3):
  try:
   b=urllib.request.urlopen(url,timeout=90).read()
   if sha(b)!=pin or (n is not None and len(b)!=n):raise ValueError('integrity '+url)
   path.parent.mkdir(parents=True,exist_ok=True);tmp=path.with_suffix(path.suffix+'.part');tmp.write_bytes(b);tmp.replace(path);return b
  except Exception:
   if count==2:raise
   time.sleep(2+count)
def main():
 DATA.mkdir(parents=True,exist_ok=True)
 m=json.loads(exact(OUT/'qvp.manifest.json',QVP+'manifest.json',SHA_QVP));t=json.loads(exact(OUT/'qtd.manifest.json',QTD+'manifest.json',SHA_QTD))
 files={r['name']:r for r in m['files']};rules={r['name']:r for r in t['files']}
 required={f'{n:03}.{ext}' for n in range(1,605) for ext in ['qvp','qvl','words.json']}
 assert required<=files.keys()
 # Preserve byte-exact provenance and licensing notices only, no arbitrary archive extraction.
 def materialize(name,b,meta):
  assert sha(b)==meta['sha256'] and len(b)==meta['bytes'],name
  path=DATA/name;path.parent.mkdir(exist_ok=True,parents=True)
  if not path.exists() or sha(path.read_bytes())!=meta['sha256']:path.write_bytes(b)
  return name
 def download(name):
  r=files[name];exact(DATA/name,QVP+name,r['sha256'],r['bytes']);return name
 def aggregate():
  b=exact(OUT/'hafs-kfgqpc.tar.br',QVP+'hafs-kfgqpc.tar.br',SHA_BUNDLE,28714229)
  raw=subprocess.run(['node','-e',"process.stdin.on('data',()=>{});const z=require('zlib');process.stdin.pipe(z.createBrotliDecompress()).pipe(process.stdout)"],input=b,stdout=subprocess.PIPE,check=True).stdout
  assert len(raw)==101365760 and sha(raw)==SHA_TAR
  got=set()
  with tarfile.open(fileobj=io.BytesIO(raw)) as arc:
   for member in arc:
    name=member.name.removeprefix('./')
    if member.isfile() and name in required|{'NOTICE.txt'}:
     assert name not in got;materialize(name,arc.extractfile(member).read(),files[name]);got.add(name)
  print('aggregate verified',len(got),'pages files',flush=True)
  return got
 # Fetch separate QVL concurrently with bundle; only verify/retain exact official bytes.
 with ThreadPoolExecutor(max_workers=6) as pool:
  jobs={pool.submit(download,n):n for n in sorted(required) if n.endswith('.qvl')}
  ag=pool.submit(aggregate)
  for i,f in enumerate(as_completed(jobs),1):
   try:f.result()
   except Exception as ex: print('QVL pending',jobs[f],str(ex),flush=True)
   if i%25==0: print('QVL completed attempts',i,flush=True)
  got=ag.result()
  missing=required-got
  checks={pool.submit(download,n):n for n in sorted(missing) if not (DATA/n).exists() or sha((DATA/n).read_bytes())!=files[n]['sha256']}
  for f in as_completed(checks):f.result()
 notice=files['NOTICE.txt'];exact(DATA/'NOTICE.txt',QVP+'NOTICE.txt',notice['sha256'],notice['bytes'])
 r=rules['dar-al-maarifa.qtd'];exact(DATA/r['name'],QTD+r['name'],r['sha256'],r['bytes'])
 # V721 is the immutable canonical identity; one local sidecar per page, not an all-page runtime blob.
 canonical={};apk=ROOT/'V721.apk';assert sha(apk.read_bytes())==prepare.APK_SHA
 with zipfile.ZipFile(apk) as z:
  for n in range(1,605):
   raw=z.read(f'assets/www/exact-layout-604/pages/page-{n:03}.js');q=json.loads(raw[raw.index(b'{'):raw.rindex(b'}')+1])
   words={}
   for l in q['lines']:
    for w in l.get('words',[]):words[w['location']]=re.sub(r'\\s+[٠-٩]+$','',w['word'])
   assert words
   b=json.dumps({'sourceSha256':sha(raw),'words':words},ensure_ascii=False,separators=(',',':')).encode()
   name=f'{n:03}.canonical.json';(DATA/name).write_bytes(b);canonical[name]=sha(b)
 pins={n:files[n]['sha256'] for n in required|{'NOTICE.txt'}}|canonical|{r['name']:r['sha256']}
 for name,pin in pins.items():assert sha((DATA/name).read_bytes())==pin,name
 (OUT/'pins.json').write_text(json.dumps(pins,sort_keys=True,separators=(',',':')))
 print('COMPLETE',len(pins),sum((DATA/n).stat().st_size for n in pins),'all verified',flush=True)
if __name__=='__main__':main()
