#!/usr/bin/env python3
"""P436 frozen Tilawa + Tafsir preservation: release-preparation check ONLY. No keys, signing or deployment."""
import argparse,base64,copy,hashlib,json,re,sys
from pathlib import Path
PINS=('tafsir','tilawa','shared','navigation','reciters','updates')
MODULES=('home','tafsir','tilawa','hifz','library','reciters','downloads','settings','navigation','shared','updates','search','memorization','design')
TRANSIENT=('sequence','id','title','issuedAt','expiresAt','ownerApproval','modules')
KINDS=('js','css','json','html','svg','png','jpg','jpeg','webp','woff2')
POLICY_FIELDS=('schema','channel','applicationId','minAppVersion','deliveryMode','restartRequired')
def sha(b):return hashlib.sha256(b).hexdigest()
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
def unique(pairs):
    x={}
    for k,v in pairs:
        if k in x:raise ValueError('duplicate JSON field: '+k)
        x[k]=v
    return x
def parse(raw):
    x=json.loads(raw,object_pairs_hook=unique)
    if 'payload' in x:
        x=json.loads(base64.b64decode(x['payload'],validate=True),object_pairs_hook=unique)
    return x
def project(m):
    if m.get('schema')!='basair-universal-ota-v1' or m.get('channel')!='owner-qa' or m.get('applicationId')!='app.basair.qurv2':raise ValueError('invalid feed identity')
    if any(k not in m for k in POLICY_FIELDS):raise ValueError('missing delivery policy')
    if type(m.get('sequence')) is not int or not 1<=m['sequence']<=9999999:raise ValueError('invalid sequence')
    modules=m['modules']
    if not isinstance(modules,list):raise ValueError('invalid modules')
    seen=set();paths=set();locked=[];size=0;count=0
    for mod in modules:
        mid=mod['id']
        if mid not in MODULES or mid in seen or type(mod['version']) is not int or not 1<=mod['version'] or not isinstance(mod['assets'],list) or len(mod['assets'])>128:
            raise ValueError('invalid or duplicate module')
        seen.add(mid)
        for a in mod['assets']:
            p=a['path'];k=a['kind'];d=a['sha256'];n=a['size']
            if not isinstance(p,str) or not re.fullmatch(r'modules/'+mid+r'/[a-zA-Z0-9][a-zA-Z0-9._/-]{0,160}\.(js|css|json|html|svg|png|jpg|jpeg|webp|woff2)',p) or '..' in p or p in paths or k not in KINDS or not p.endswith('.'+k) or not isinstance(d,str) or not re.fullmatch('[a-f0-9]{64}',d) or type(n) is not int or not 0<=n<=8*1024*1024:
                raise ValueError('invalid, overlapping or cross-module asset: '+str(p))
            paths.add(p);size+=n;count+=1
        if mid in PINS:locked.append(mod)
    if count>256 or size>64*1024*1024:raise ValueError('updater aggregate limits exceeded')
    if not {'tilawa','tafsir'}.issubset(seen):raise ValueError('Tilawa or Tafsir missing from cumulative manifest')
    return {'routing':{k:v for k,v in m.items() if k not in TRANSIENT},'modules':locked}
def read_asset(root,p):
    root=Path(root).resolve();candidate=(root/p).resolve()
    if root not in candidate.parents:raise ValueError('unsafe asset path')
    return candidate.read_bytes()
def check(raw,pin,read):
    m=parse(raw);current=project(m)
    if pin['schema']!=1 or pin['closure_id']!='BASAIR-TILAWA-TAFSIR-P436-STABLE' or sha(canonical(pin['projection']))!=pin['projection_sha256']:
        raise ValueError('invalid closure receipt')
    if current!=pin['projection']:raise ValueError('protected Tilawa/Tafsir/shared descriptors changed; separate approved section work required')
    if m['sequence']<pin['reference_sequence']:raise ValueError('candidate predates P436')
    if m['sequence']==pin['reference_sequence'] and sha(raw)!=pin['reference_manifest_sha256']:
        raise ValueError('same-sequence baseline changed')
    for mod in current['modules']:
        for a in mod['assets']:
            b=read(a['path'])
            if len(b)!=a['size'] or sha(b)!=a['sha256']:raise ValueError('frozen artifact mismatch: '+a['path'])
    return m

def assemble(current,changes,metadata):
    """Merge only independently scoped modules; retain every protected and previously shipped descriptor."""
    result=copy.deepcopy(current); mods=result['modules']
    candidates=set()
    for mod in changes:
        mid=mod['id']
        if mid in PINS or mid in candidates:raise ValueError('protected or duplicate candidate module')
        candidates.add(mid)
        prior=next((i for i,m in enumerate(mods) if m['id']==mid),None)
        if prior is None:mods.append(copy.deepcopy(mod))
        else:
            if mod['version']<=mods[prior]['version']:raise ValueError('module version must increase')
            mods[prior]=copy.deepcopy(mod)
    if type(metadata.get('sequence')) is not int or metadata['sequence']<=current['sequence']:raise ValueError('sequence must increase')
    if any(k not in ('sequence','id','title','issuedAt','expiresAt') for k in metadata):raise ValueError('unapproved shared policy change')
    result.update(metadata);result.pop('ownerApproval',None)
    if project(result)!=project(current):raise ValueError('protected projection changed during assembly')
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--pin',default=str(Path(__file__).with_name('tilawa-tafsir-296-pin.json')))
    p.add_argument('--asset-root',required=True,help='P121 owner-qa directory with all frozen assets')
    p.add_argument('--check',required=True,help='candidate manifest or unsigned payload JSON')
    p.add_argument('--changes',help='optional JSON: {modules:[...],metadata:{sequence,id,title,issuedAt,expiresAt}}; writes unsigned candidate to stdout')
    a=p.parse_args()
    try:
        raw=Path(a.check).read_bytes();pin=json.loads(Path(a.pin).read_text());read=lambda path:read_asset(a.asset_root,path)
        current=check(raw,pin,read)
        if a.changes:
            c=json.loads(Path(a.changes).read_text());candidate=assemble(current,c['modules'],c['metadata']);check(canonical(candidate),pin,read);print(json.dumps(candidate,ensure_ascii=False,indent=2))
        else: print('PASS: frozen Tilawa/Tafsir/shared projection and all asset hashes unchanged; no signing or release performed.')
        return 0
    except (OSError,ValueError,KeyError,TypeError,AttributeError) as e:
        print('BLOCKED: '+str(e),file=sys.stderr);return 1
if __name__=='__main__':sys.exit(main())


