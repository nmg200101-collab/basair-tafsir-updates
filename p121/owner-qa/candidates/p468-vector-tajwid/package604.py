"""Local unsigned stage, independent per-page native APK ZIP entries; never publish."""
import json,zipfile,sys
import prepare604 as p
D,C,ROOT=p.DATA,p.OUT,p.ROOT
PREFIX='assets/www/vector-tajwid/'
def main(qa=False):
 qvp=(C/'qvp.manifest.json').read_bytes();qtd=(C/'qtd.manifest.json').read_bytes()
 assert p.sha(qvp)==p.SHA_QVP and p.sha(qtd)==p.SHA_QTD
 rows={r['name']:r for r in json.loads(qvp)['files']+json.loads(qtd)['files']}
 evidence=json.loads((C/'canonical-map-receipt.json').read_text());assert evidence['canonicalWords']==77433 and evidence['vectorWords']==77432 and evidence['ayahs']==6236
 files={}
 def add(name,b,pin=None):
  assert name not in files and (pin is None or p.sha(b)==pin),name
  files[name]=b
 def upstream(n):
  r=rows[n];b=(D/n).read_bytes();assert len(b)==r['bytes'];add('data/'+n,b,r['sha256'])
 available=[]
 for n in range(1,605):
  name=f'{n:03}'
  if not (D/(name+'.qvl')).is_file():
   if qa:continue
   raise FileNotFoundError(name)
  for ext in ('qvp','qvl','words.json'):upstream(name+'.'+ext)
  canon=(D/(name+'.canonical.json')).read_bytes();assert json.loads(canon)['sourceSha256']==evidence['sourceSha256']
  add('data/'+name+'.canonical.json',canon);available.append(n)
 if not qa:
  assert available==list(range(1,605))
  audit=json.loads((C/'qa604-receipt.json').read_text())['report']
  assert audit['pages']==audit['fullLetterPages']==604 and not audit['errors'] and not audit['missing'] and audit['marks']==6236 and audit['compound']==1 and not evidence['textComparisonDifferences']
 for n in ('NOTICE.txt','dar-al-maarifa.qtd'):upstream(n)
 add('data/ayah-page-index.json',(D/'ayah-page-index.json').read_bytes())
 engine={'qvp.js':'3bdbd4d7eae0acab762e599afe5009dbd27291e4f00b103c41f5d7072df1a4b8','qvp_ffi.wasm':'da4ce0cca23301e97bf56350c62b08df48be60f56bb36c9f5f1e45ac8d26f6f4','index.mjs':'a2801233bf0cc09297cd3f8c284eaf99110a647c18bc00d9bfff6c55651cb1f3'}
 for n,pin in engine.items():path='vendor/package/web/'+n;add(path,(ROOT/path).read_bytes(),pin)
 for n in ('vector-full.mjs','canonical-bridge.mjs','vector-preview.css'):add(n,(ROOT/n).read_bytes())
 for n in ('LICENSE','LICENSES/CC-BY-4.0.txt','LICENSES/MIT.txt','LICENSES/MIT-ste-plain-writing.txt'):
  path='vendor/package/'+n;add(path,(ROOT/path).read_bytes())
 add('PROVENANCE.json',json.dumps({'qvp':p.QVP+'manifest.json','qvpSha256':p.SHA_QVP,'qtd':p.QTD+'manifest.json','qtdSha256':p.SHA_QTD,'engine':p.prepare.ENGINE,'engineSha256':p.prepare.ENGINE_SHA,'canonicalSourceSha256':evidence['sourceSha256'],'credits':'Quran.ws; KFGQPC (Madinah Hafs 1441H); DigitalKhatt; Dar al-Ma\'rifa rules; see NOTICE and licenses','stage':'QA only; scientific color review pending, never default','pages':len(available),'qaSubset':qa},ensure_ascii=False,separators=(',',':')).encode())
 pins={n:p.sha(b) for n,b in files.items()};add('pins.json',json.dumps(pins,sort_keys=True,separators=(',',':')).encode())
 archive=C/('P469-QA-assets.zip' if qa else 'P469-604-ASSETS-LOCAL.zip')
 with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for n,b in sorted(files.items()):
   zi=zipfile.ZipInfo(PREFIX+n,date_time=(2026,12,26,0,0,0));zi.compress_type=zipfile.ZIP_DEFLATED;zi.external_attr=0o644<<16;z.writestr(zi,b)
 with zipfile.ZipFile(archive) as z:
  assert len(z.infolist())==len(files)
  for n in files:assert p.sha(z.read(PREFIX+n))==p.sha(files[n]),n
  sizes={fmt:sum(x.compress_size for x in z.infolist() if x.filename.endswith(fmt)) for fmt in ('.qvp','.qvl','.words.json','.canonical.json','.wasm')}
 (C/'qa-pins.json').write_bytes(files['pins.json'])
 receipt={'pages':len(available),'entries':len(files),'zipBytes':archive.stat().st_size,'zipSha256':p.sha(archive.read_bytes()),'compressedBytes':sizes,'qaSubset':qa}
 (C/'asset-stage-receipt.json').write_text(json.dumps(receipt,indent=2));print(receipt)
if __name__=='__main__':main('--qa-only' in sys.argv)
