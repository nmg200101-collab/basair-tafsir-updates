from pathlib import Path
import re,json,hashlib,base64,os
root=Path('/workspace/shared/basair-v714-base/assets/www')
out=Path('/workspace/shared/basair-audio-422')
web=out/'web'
web.mkdir(exist_ok=True)
for f in root.iterdir():
 if f.name in ('index.html','tilawa-r106-controls.js','p121'):continue
 dst=web/f.name
 if not dst.exists():dst.symlink_to(f)
for n in ['index.html','tilawa-r106-controls.js']:(web/n).write_bytes((out/n).read_bytes())
p=web/'p121';p.mkdir(exist_ok=True)
for f in (root/'p121').iterdir():
 if f.name in ('factory-seq238-data.js','universal-updates.js'):continue
 dst=p/f.name
 if not dst.exists():dst.symlink_to(f)
u=(root/'p121/universal-updates.js').read_text()
m=re.search(r'var FACTORY=(\{[^\n]*\});',u)
factory=json.loads(m.group(1))
raw=(root/'p121/factory-seq238-data.js').read_text()
data=json.loads(raw[raw.index('=')+1:].strip().rstrip(';'))
changes={
 'modules/tilawa/p421/p371-audio-page-time.js':out/'p371-audio-page-time.js',
 'modules/tilawa/p420/p371-follow-settings.js':out/'p371-follow-settings.js'
}
for a in factory['module']['assets']:
 old=a['path'];b=base64.b64decode(data[old]);assert len(b)==a['size'] and hashlib.sha256(b).hexdigest()==a['sha256']
 if old in changes:
  f=changes.pop(old);b=f.read_bytes();new='modules/tilawa/p422/'+f.name;del data[old];data[new]=base64.b64encode(b).decode()
  a.update(path=new,size=len(b),sha256=hashlib.sha256(b).hexdigest())
assert not changes
factory['sequence']=282;factory['module']['version']=399
(p/'factory-seq238-data.js').write_text('window.__BASAIR_FACTORY_247__='+json.dumps(data,separators=(',',':'))+';')
(p/'universal-updates.js').write_text(u[:m.start(1)]+json.dumps(factory,separators=(',',':'))+u[m.end(1):])
print('Local V714 shell with two candidate module assets, same 88/90 factory assets; no signature/publication.')
