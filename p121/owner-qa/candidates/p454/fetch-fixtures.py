import pathlib,json,hashlib,urllib.request,concurrent.futures,time
root=pathlib.Path(__file__).parent/'fixtures';root.mkdir(exist_ok=True)
src=pathlib.Path('p452-fixture/overlay305/modules/tilawa/p262-local-bundle.json').read_text()
m=json.loads(src.split('=',1)[1].split(';})(window)',1)[0])
def get(row):
 p=row['page'];f=root/f'{p}.jpg';sha=row['sourceHash']
 if f.exists() and hashlib.sha256(f.read_bytes()).hexdigest()==sha:return p,True
 for url in [f'https://raw.githubusercontent.com/QuranHub/quran-pages-images/9661ebcedfbac858f1e3b33e9b66be235b200014/kfgqpc/hafs-wasat/{p}.jpg', f'https://cdn.jsdelivr.net/gh/QuranHub/quran-pages-images@9661ebcedfbac858f1e3b33e9b66be235b200014/kfgqpc/hafs-wasat/{p}.jpg']:
  try:
   with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Basair QA'}),timeout=15) as r:b=r.read()
   if hashlib.sha256(b).hexdigest()!=sha:continue
   f.write_bytes(b);return p,True
  except Exception:continue
 return p,False
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
 ok=0;bad=[]
 for i,(p,b) in enumerate(ex.map(get,m['pages']),1):
  if b:ok+=1
  else:bad.append(p)
  if i%40==0 or i==604:print(i,ok,'verified',len(bad),'missing',flush=True)
 print('RESULT',ok,'of 604',bad,flush=True)
