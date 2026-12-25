#!/usr/bin/env python3
"""Build unsigned P436 payload from explicitly reviewed exact local bytes. No keys here."""
import pathlib,json,base64,hashlib,datetime,argparse
ap=argparse.ArgumentParser();ap.add_argument('--source',nargs='+',required=True);ap.add_argument('--ui',nargs='+',required=True);ap.add_argument('--narrator',required=True);args=ap.parse_args()
r=pathlib.Path(__file__).resolve().parents[1];base=r/'ota295';dest=r/'ota296';env=json.loads((base/'release.json').read_bytes());old=json.loads(base64.b64decode(env['payload']));assert old['sequence']==295
p=json.loads(json.dumps(old));tf=next(m for m in p['modules'] if m['id']=='tafsir');ti=next(m for m in p['modules'] if m['id']=='tilawa');assert ti['version']==410 and len(ti['assets'])==96
remove={'modules/tafsir/p435/p435-tafsir-polish.css','modules/tafsir/p435/p435-tafsir-polish.js','modules/tafsir/p178/p178-tafsir-native-back.js','modules/tafsir/p435/p435-narrator.js'}
def asset(source):
 f=pathlib.Path(source);b=f.read_bytes();assert f.suffix in ('.css','.js');rel='modules/tafsir/p436/'+f.name;d=dest/rel;d.parent.mkdir(parents=True,exist_ok=True);d.write_bytes(b);return {'path':rel,'kind':f.suffix[1:],'size':len(b),'sha256':hashlib.sha256(b).hexdigest()}
s=[asset(x) for x in args.source];u=[asset(x) for x in args.ui];n=asset(args.narrator);assert len({x['path'] for x in s+u+[n]})==len(s+u)+1
a=[]
for x in tf['assets']:
 if x['path']=='modules/tafsir/p435/p435-narrator.js':a.append(n);continue
 if x['path'] in remove:continue
 if x['path']=='modules/tafsir/p434/p434-source-exact.js':a+=s
 a.append(x)
a+=u;tf['assets']=a;tf['version']=54
assert ti==old['modules'][0];assert len(a)==37-4+len(s)+len(u)+1
assert [x for x in a if '/p436/' not in x['path']]==[x for x in old['modules'][1]['assets'] if x['path'] not in remove]
for m in p['modules']:
 for x in m['assets']:
  f=(dest if '/p436/' in x['path'] else base)/x['path'];b=f.read_bytes();assert len(b)==x['size'] and hashlib.sha256(b).hexdigest()==x['sha256']
p['sequence']=296;p['id']='P436-TAFSIR-ORDERED-BACK';p['title']='بصائر القرآن — التفسير المختصر والموسّع والإعراب المتصل والرجوع المتسلسل';p.pop('ownerApproval',None)
now=datetime.datetime.now(datetime.timezone.utc);fmt=lambda d:d.strftime('%Y-%m-%dT%H:%M:%SZ');p['issuedAt']=fmt(now);p['expiresAt']=fmt(now+datetime.timedelta(days=6));(dest/'unsigned-payload.json').write_text(json.dumps(p,ensure_ascii=False,separators=(',',':')),encoding='utf8');print('UNSIGNED',p['sequence'],[(m['id'],m['version'],len(m['assets'])) for m in p['modules']],len(s+u+[n]),sum(x['size'] for x in s+u+[n]));print('all original Tilawa exact, other Tafsir paths exact except explicit UI/Back/narrator-layout replacements')
