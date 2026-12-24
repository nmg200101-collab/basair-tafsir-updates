from pathlib import Path
import json,hashlib,re,base64
base=Path('/workspace/shared/p424-base/extracted/assets/www'); out=Path('/tmp/p424-audio'); web=out/'web'; web.mkdir(exist_ok=True)
for p in base.iterdir():
 if p.name in ['index.html','tilawa-arkani-nav-header-final-lock-b255.js','p121']: continue
 dst=web/p.name
 if not dst.exists(): dst.symlink_to(p,p.is_dir())
for name in ['index.html','tilawa-arkani-nav-header-final-lock-b255.js']:(web/name).write_bytes((out/name).read_bytes())
upd=web/'p121'; upd.mkdir(exist_ok=True)
for p in (base/'p121').iterdir():
 if p.name in ['universal-updates.js','factory-seq238-data.js']: continue
 dst=upd/p.name
 if not dst.exists(): dst.symlink_to(p,p.is_dir())
f=(base/'p121/universal-updates.js').read_text(); m=re.search(r'  var FACTORY=(\{[^\n]+\});',f); assert m
manifest=json.loads(m.group(1)); data=(base/'p121/factory-seq238-data.js').read_text();prefix='window.__BASAIR_FACTORY_247__=';assert data.startswith(prefix);files=json.loads(data[len(prefix):-1]); assert len(files)==len(manifest['module']['assets'])
changes=[]
for a in manifest['module']['assets']:
 old=a['path'];raw=base64.b64decode(files[old]);assert hashlib.sha256(raw).hexdigest()==a['sha256'] and len(raw)==a['size']
 if old.startswith('modules/tilawa/p423/') and 'p371-' in old:
  path=old.replace('/p423/','/p424/');src=(out/Path(old).name).read_bytes();a.update(path=path,size=len(src),sha256=hashlib.sha256(src).hexdigest());del files[old];files[path]=base64.b64encode(src).decode();changes.append(path)
assert len(changes)==2
(upd/'factory-seq238-data.js').write_text(prefix+json.dumps(files,separators=(',',':'))+';')
(upd/'universal-updates.js').write_text(f[:m.start(1)]+json.dumps(manifest,separators=(',',':'))+f[m.end(1):])
print('local V716 factory all hashes verified, replacements:',changes)
