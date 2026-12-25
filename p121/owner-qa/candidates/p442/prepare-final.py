from pathlib import Path
import json,base64,hashlib,datetime
R=Path('.');p=R/'p441';out=p/'release-test/final-720'
orig=(p/'base/release.json').read_bytes().rstrip(b'\n');assert hashlib.sha256(orig).hexdigest()=='4b8a163fc8196ede59e04bf4e90c34bf24781f856eb14e8f9c82bba6f62a31fd'
m=json.loads(base64.b64decode(json.loads(orig)['payload']));assert m['sequence']==299
mods={x['id']:x for x in m['modules']}
def asset(mod,f):
 f=Path(f);b=f.read_bytes();r='modules/'+mod+'/p442/'+f.name;q=out/r;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(b);return dict(path=r,kind=f.suffix[1:],size=len(b),sha256=hashlib.sha256(b).hexdigest())
t=mods['tilawa'];old_t={x['path']:x for x in t['assets']};assert t['version']==411
pre=R/'p442-preparation/candidate'
replace={'modules/tilawa/p433/p273-offline-storage.js':pre/'p442-offline-storage.js','modules/tilawa/p265-resource-loader.js':pre/'p442-resource-loader.js'}
assert replace.keys()<=old_t.keys()
t['assets']=[asset('tilawa',replace[a['path']]) if a['path'] in replace else a for a in t['assets']]+[asset('tilawa',pre/'p442-local-ordinary-blue.json'),asset('tilawa',pre/'p442-local-ordinary-brown.json')];t['version']=412
assert len(t['assets'])==98 and sum(a==old_t.get(a['path']) for a in t['assets'])==94
f=mods['tafsir'];old_f={x['path']:x for x in f['assets']};assert f['version']==57
lib=R/'p442-library/candidate';reader=R/'p442-reader/candidate'
replacement={'modules/tafsir/p439/p438-expanded.js':lib/'p442-expanded.js','modules/tafsir/p439/p439-tafsir-packages.js':lib/'p442-tafsir-packages.js','modules/tafsir/p439/p439-tafsir-packages.css':lib/'p442-tafsir-packages.css','modules/tafsir/p434/p434-source-exact.js':reader/'p442-source-exact.js'}
assert replacement.keys()<=old_f.keys()
new=[]
for a in f['assets']:
 if a['path'].startswith('modules/tafsir/expanded/'):continue
 if a['path']=='modules/tafsir/p439/p439-tafsir-packages.js':
  new.append(asset('tafsir',p/'concise/p442-concise-content.js'));new.append(asset('tafsir',p/'reference/p442-reference-content.js'))
 new.append(asset('tafsir',replacement[a['path']]) if a['path'] in replacement else a)
f['assets']=new;f['version']=58
assert len(f['assets'])==43 and sum(a==old_f.get(a['path']) for a in f['assets'])==37
for mod in m['modules']:
 for a in mod['assets']:
  path=out/a['path']
  if not path.exists():path=p/'release-test/ota299'/a['path']
  b=path.read_bytes();assert len(b)==a['size'] and hashlib.sha256(b).hexdigest()==a['sha256'],a['path']
now=datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0)
m.update(minAppVersion=720,sequence=300,id='P442-V720-COMPLETE-TAFSIR-INDEPENDENT-PREPARATION',title='بصائر القرآن V720 — التفسير والتنزيلات المستقلة واستقرار التهيئة',issuedAt=now.isoformat().replace('+00:00','Z'),expiresAt=(now+datetime.timedelta(days=6)).isoformat().replace('+00:00','Z'));m.pop('ownerApproval')
(out/'unsigned-payload.json').write_text(json.dumps(m,ensure_ascii=False,separators=(',',':')))
print('V720 modules',[(x['id'],x['version'],len(x['assets'])) for x in m['modules']])
print('changed assets',[(a['path'],a['size']) for x in m['modules'] for a in x['assets'] if '/p442/' in a['path']])
