from pathlib import Path
import base64,json,hashlib,re
p=Path('p441/release-test');out=p/'factory-final';out.mkdir(exist_ok=True)
m=json.loads(base64.b64decode(json.loads((p/'final-720/release.json').read_text())['payload']))
assert m['sequence']==300 and len(m['modules'])==4
payload={}
for mod in m['modules']:
 for a in mod['assets']:
  f=p/'final-720'/a['path']
  if not f.exists():f=p/'ota299'/a['path']
  b=f.read_bytes();assert len(b)==a['size'] and hashlib.sha256(b).hexdigest()==a['sha256']
  payload[a['path']]=base64.b64encode(b).decode()
(out/'factory-seq238-data.js').write_text('window.__BASAIR_FACTORY_247__='+json.dumps(payload,separators=(',',':'))+';\n')
s=(p/'p441-universal-updates-reconnect.js').read_text()
# Existing exact trusted factory descriptor replaced with validated multi-module baseline.
start=s.index('  var FACTORY=');end=s.index(';',start)
factory={'sequence':300,'module':next(x for x in m['modules'] if x['id']=='tilawa'),'modules':m['modules']}
s=s[:start]+'  var FACTORY='+json.dumps(factory,separators=(',',':'))+s[end:]
s=s.replace("APP_VERSION = 719","APP_VERSION = 720")
s=s.replace("if(state.trial || (state.active.tilawa && state.active.tilawa.version>=FACTORY.module.version)) return state;","if(state.trial) return state;\n    var needed=FACTORY.modules.filter(function(mod){return !state.active[mod.id]||state.active[mod.id].version<mod.version;});\n    if(!needed.length)return state;")
i=s.index('    var assetFiles={};',s.index('async function installFactory'));j=s.index('    var prior=',i)
s=s[:i]+"""    var next=Object.assign({},state.active);
    for(var module of needed){
      var assetFiles={};
      for(var asset of module.assets){
        if(!Object.prototype.hasOwnProperty.call(raw,asset.path))throw Error('ملف أساسي غير موجود: '+asset.path);
        var bytes=decode64(raw[asset.path]);delete raw[asset.path];
        if(bytes.byteLength!==asset.size||await shaHex(bytes)!==asset.sha256)throw Error('بصمة المحتوى المضمّن غير صحيحة: '+asset.path);
        assetFiles[asset.path]=bytes.buffer;
      }
      next[module.id]={version:module.version,assets:module.assets,files:assetFiles};
    }
""" +s[j:]
s=s.replace("(state.previous[FACTORY.module.id]?.version||0)>=FACTORY.module.version;","FACTORY.modules.every(function(mod){return (state.previous[mod.id]?.version||0)>=mod.version;});")
(out/'universal-updates.js').write_text(s)
print('Factory final candidate V720: four verified modules',[(x['id'],x['version'],len(x['assets'])) for x in m['modules']],'No expanded content payload files; signed separate feed.')
