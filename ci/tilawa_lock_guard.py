#!/usr/bin/env python3
"""BASAIR QA050 Tilawa owner lock: read-only change gate, no signing/deployment."""
import argparse
import base64
from datetime import datetime, timezone, timedelta
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path.cwd().resolve() if (Path.cwd()/'.git').exists() else Path(__file__).resolve().parents[1]
LOCK_ID = 'BASAIR-TILAWA-QA050-OWNER-LOCK-20261109'
PROTOCOL = 'basair-tilawa-unlock-v1'
PUBLIC = 'ci/tilawa-owner-approval-public.pem'
BASELINE = 'ci/tilawa_lock_baseline.json'
CLOSURE = 'ci/tilawa_closure_p431.json'
LIVE = 'p121/owner-qa/release.json'
LIVE_ROOT = 'p121/owner-qa/'
PROTECTED_MODULES = frozenset(('tilawa','shared','navigation','reciters','updates'))
ROUTING_FIELDS = ('schema','channel','applicationId','minAppVersion','deliveryMode','restartRequired')
SHARED_PATHS = ('public-assets/tilawa/','public-assets/mushaf/','public-assets/reciters/','public-assets/audio/','public-assets/shared/','public-assets/navigation/','public-assets/updates/','public-assets/meanings-word-api/')

def git(*a, binary=False):
    raw=subprocess.check_output(['git',*a],cwd=ROOT,stderr=subprocess.PIPE)
    return raw if binary else raw.decode('utf8').strip()

def protect(p):
    p=p.replace('\\','/')
    if p in ('app-update-manifest.json','.github/CODEOWNERS','BASAIR-TILAWA-QA050-LOCK-20261109.md'): return True
    if p.startswith('basair-tajweed-') and p.endswith(('.json','.js','.css')): return True
    if any(p.startswith(LIVE_ROOT+'modules/'+m+'/') for m in PROTECTED_MODULES): return True
    if p.startswith(SHARED_PATHS): return True
    if p.startswith('p92/') and p.endswith(('.js','.css','.html','.json')): return True
    if p.startswith('.github/workflows/') and p.endswith(('.yml','.yaml')): return True
    if p == 'ci/test_tilawa_lock_guard.py': return True
    if p.startswith('ci/tilawa-approvals/'): return False
    if p.startswith(('ci/tilawa_', 'ci/tilawa-')): return True
    return False

def canonical(obj):
    return json.dumps(obj,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode('utf8')

def sha(data): return hashlib.sha256(data).hexdigest()

def blob(ref,path):
    try: return git('show',f'{ref}:{path}',binary=True)
    except subprocess.CalledProcessError: return None


def manifest_projection(raw):
    if raw is None: raise ValueError('live universal manifest missing')
    # Strict base64 and JSON decoding. Refuse ambiguous duplicated JSON keys.
    def unique(pairs):
        result={}
        for k,v in pairs:
            if k in result: raise ValueError('duplicate JSON field: '+k)
            result[k]=v
        return result
    envelope=json.loads(raw,object_pairs_hook=unique)
    if not isinstance(envelope,dict) or not isinstance(envelope.get('signature'),str):
        raise ValueError('not a signed OTA envelope')
    payload=json.loads(base64.b64decode(envelope['payload'],validate=True),object_pairs_hook=unique)
    if payload.get('schema')!='basair-universal-ota-v1' or payload.get('applicationId')!='app.basair.qurv2':
        raise ValueError('unexpected universal manifest schema/application')
    modules=payload['modules']
    if not isinstance(modules,list): raise ValueError('invalid module list')
    ids=set(); paths=set(); protected=[]
    for module in modules:
        mid=module['id']
        if not isinstance(mid,str) or mid in ids: raise ValueError('duplicate/invalid module ID')
        ids.add(mid)
        if not isinstance(module['assets'],list) or not isinstance(module.get('version'),int):
            raise ValueError('invalid module descriptor')
        for asset in module['assets']:
            path=asset['path']; kind=asset['kind']; size=asset['size']; digest=asset['sha256']
            if not isinstance(path,str) or not path.startswith('modules/') or any(x in path for x in ('\\','?','#','%')) or any(x in ('','.','..') for x in path.split('/')) or path in paths:
                raise ValueError('unsafe or duplicated asset path')
            if kind not in ('js','css','json') or type(size) is not int or size<0 or not isinstance(digest,str) or len(digest)!=64 or any(c not in '0123456789abcdef' for c in digest):
                raise ValueError('invalid asset descriptor: '+path)
            paths.add(path)
            # A separate module cannot silently claim a protected namespace.
            # Existing protected modules may reference common paths, pinned below.
            ns=path.split('/')[1]
            if ns in PROTECTED_MODULES and mid not in PROTECTED_MODULES:
                raise ValueError('unrelated module references protected asset: '+path)
        if mid in PROTECTED_MODULES: protected.append(module)
    if 'tilawa' not in ids: raise ValueError('Tilawa module was removed')
    if any(k not in payload for k in ROUTING_FIELDS): raise ValueError('protected delivery policy missing')
    if type(payload.get('sequence')) is not int or payload['sequence']<0: raise ValueError('invalid release sequence')
    transient=('sequence','id','title','issuedAt','expiresAt','ownerApproval','modules')
    # Pin unknown/new top-level policy fields too, rather than silently ignore them.
    return payload, {'routing':{k:v for k,v in payload.items() if k not in transient},'modules':protected}

def projection_at(ref):
    return manifest_projection(blob(ref,LIVE))[1]

def pinned_assets(projection):
    return {LIVE_ROOT+a['path']:{'size':a['size'],'sha256':a['sha256']}
            for m in projection['modules'] for a in m['assets']}

def verified_projection(ref):
    raw=blob(ref,LIVE); payload,projection=manifest_projection(raw)
    for path,entry in pinned_assets(projection).items():
        data=blob(ref,path)
        if data is None or len(data)!=entry['size'] or sha(data)!=entry['sha256']:
            raise ValueError('frozen live artifact hash/size mismatch: '+path)
    return raw,payload,projection

def closure_record(ref):
    raw,payload,projection=verified_projection(ref)
    return {'schema':1,'closure_id':'BASAIR-TILAWA-P431-STABLE',
            'reference_sequence':payload['sequence'],'reference_manifest_sha256':sha(raw),
            'projection_sha256':sha(canonical(projection)), 'projection':projection}

def check_closure(ref):
    raw=blob(ref,CLOSURE)
    if raw is None: raise ValueError('P431 closure record missing')
    baseline=json.loads(raw)
    if baseline.get('schema')!=1 or baseline.get('closure_id')!='BASAIR-TILAWA-P431-STABLE':
        raise ValueError('invalid closure baseline')
    manifest_raw,payload,projection=verified_projection(ref)
    if baseline['projection_sha256']!=sha(canonical(baseline['projection'])):
        raise ValueError('closure baseline internally inconsistent')
    if baseline['projection']!=projection:
        raise ValueError('protected manifest no longer matches frozen projection; refresh only under exact owner-signed exception')
    if type(baseline['reference_sequence']) is not int or payload['sequence']<baseline['reference_sequence']:
        raise ValueError('universal manifest sequence precedes closure')
    frozen_sha=baseline['reference_manifest_sha256']
    if not isinstance(frozen_sha,str) or len(frozen_sha)!=64 or any(c not in '0123456789abcdef' for c in frozen_sha):
        raise ValueError('invalid frozen manifest SHA256')
    if payload['sequence']==baseline['reference_sequence'] and sha(manifest_raw)!=frozen_sha:
        raise ValueError('closure reference manifest changed without a new sequence')
    return projection

def closure_paths(base,head):
    # A manifest-only replacement of a protected module, ordering, path,
    # digest, size, version or shared delivery policy requires owner approval.
    old_raw=blob(base,LIVE); new_raw=blob(head,LIVE)
    old_payload,before=manifest_projection(old_raw); new_payload,after=manifest_projection(new_raw)
    if old_raw!=new_raw and new_payload['sequence']<=old_payload['sequence']:
        raise ValueError('changed universal manifest requires increasing sequence')
    paths=set(pinned_assets(before))|set(pinned_assets(after))
    return paths,before!=after

def scope_for(base,head):
    base_sha=git('rev-parse',base)
    head_sha=git('rev-parse',head)
    output=git('diff','--no-renames','--name-only','-z','--diff-filter=ACDMRT',
               base_sha+'...'+head_sha,binary=True)
    dynamic, changed_projection=closure_paths(base_sha,head_sha)
    paths=sorted({p.decode('utf8') for p in output.split(b'\0') if p and (protect(p.decode('utf8')) or p.decode('utf8') in dynamic)})
    if changed_projection and LIVE not in paths: paths.append(LIVE); paths.sort()
    records=[]
    for path in paths:
        before=blob(base_sha,path)
        after=blob(head_sha,path)
        records.append({'path':path,
                        'before':sha(before) if before is not None else None,
                        'after':sha(after) if after is not None else None})
    return {'protocol':PROTOCOL,'lock_id':LOCK_ID,'base_commit':base_sha,
            'protected_diff_sha256':sha(canonical(records)),'protected_files':paths}

def verify_signature(public,content,signature):
    try:
        raw=base64.b64decode(signature,validate=True)
        if len(raw)!=64: return False
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            (root/'pub.pem').write_bytes(public)
            (root/'message').write_bytes(content)
            (root/'signature').write_bytes(raw)
            result=subprocess.run(['openssl','pkeyutl','-verify','-pubin',
                '-inkey',str(root/'pub.pem'),'-rawin','-in',str(root/'message'),
                '-sigfile',str(root/'signature')],capture_output=True)
            return result.returncode==0
    except (ValueError,TypeError,OSError): return False

def approved(scope,base,head):
    # Read public verifier from the *trusted base*, never from an unreviewed PR.
    pub=blob(base,PUBLIC)
    if not pub: return None
    names=git('ls-tree','-r','--name-only',head).splitlines()
    for name in names:
        if not (name.startswith('ci/tilawa-approvals/') and name.endswith('.json')): continue
        try:
            item=json.loads(blob(head,name))
            if item['scope']!=scope: continue
            req=item['request']
            if req['protocol']!=PROTOCOL or not req['reason'].strip(): continue
            issued=datetime.fromisoformat(req['issued_at'].replace('Z','+00:00'))
            expires=datetime.fromisoformat(req['expires_at'].replace('Z','+00:00'))
            now=datetime.now(timezone.utc)
            if not(issued.tzinfo and expires.tzinfo and issued<=now<=expires and
                   expires-issued<=timedelta(days=14)): continue
            signed=canonical({'scope':scope,'request':req})
            if verify_signature(pub,signed,item['signature']): return name
        except (ValueError,KeyError,TypeError,AttributeError): continue
    return None

def check_stable():
    data=json.loads((ROOT/BASELINE).read_text(encoding='utf8'))
    if data['lock_id']!=LOCK_ID: raise ValueError('different lock baseline')
    manifest=ROOT/data['active_release']
    if git('hash-object',str(manifest))!=data['qa050_manifest_git_blob_sha1']:
        raise ValueError('QA050 signed release changed')
    for entry in data['active_assets']:
        p=ROOT/'p92/owner-qa-001'/entry['path']
        raw=p.read_bytes()
        if len(raw)!=entry['size'] or sha(raw)!=entry['sha256']:
            raise ValueError('QA050 frozen file changed: '+entry['path'])
    print('PASS: QA050 signed manifest + all 8 active assets unchanged')

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--base')
    p.add_argument('--head',default='HEAD')
    p.add_argument('--baseline-only',action='store_true')
    p.add_argument('--freeze-manifest',metavar='REF',help='print a new verified closure record; no signing or writes')
    arg=p.parse_args()
    try:
        if arg.freeze_manifest:
            print(json.dumps(closure_record(arg.freeze_manifest),ensure_ascii=False,sort_keys=True,indent=2))
            return 0
        if arg.baseline_only:
            check_stable()
            check_closure(arg.head)
            print('PASS: P431 protected projection and every referenced asset match closure')
            return 0
        if not arg.base: p.error('--base is mandatory')
        check_closure(arg.base)
        check_closure(arg.head)
        scope=scope_for(arg.base,arg.head)
        if not scope['protected_files']:
            print('PASS: non-Tilawa update did not change any protected paths')
            return 0
        file=approved(scope,arg.base,arg.head)
        if file:
            print('PASS: scoped owner signature verified:',file)
            return 0
        for name in scope['protected_files']:
            print('OWNER LOCK BLOCKED:',name,file=sys.stderr)
        print('FAIL: owner-signed approval required for exact protected diff',file=sys.stderr)
        return 1
    except (OSError,subprocess.CalledProcessError,ValueError,KeyError,TypeError,AttributeError) as e:
        print('FAIL: owner lock:',e,file=sys.stderr)
        return 2

if __name__=='__main__': sys.exit(main())
