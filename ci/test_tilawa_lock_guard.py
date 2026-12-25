import pathlib
import base64
import copy
import json
from unittest.mock import patch
import sys
import unittest
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
import tilawa_lock_guard as g

class TilawaLockTests(unittest.TestCase):
    def test_protected(self):
        for x in ('p92/owner-qa-001/release.json',
                  'p92/owner-qa-001/p116-qa050-qa045-with-print-zoom-smart-follow.js',
                  'p92/owner-qa-001/another.css',
                  'app-update-manifest.json',
                  'basair-tajweed-reference-manifest.json',
                  '.github/workflows/other-publisher.yml',
                  'ci/tilawa_lock_baseline.json',
                  '.github/CODEOWNERS'):
            self.assertTrue(g.protect(x),x)
    def test_other_departments_unrestricted(self):
        for x in ('library/assets/icons.svg','basair-surah-002-001.json',
                  'README.md','p92/owner-qa-001/review.md',
                  'ci/tilawa-approvals/signed-change.json'):
            self.assertFalse(g.protect(x),x)
    def test_canonical_order(self):
        self.assertEqual(g.canonical({'b':2,'a':1}),b'{"a":1,"b":2}')

class ClosureTests(unittest.TestCase):
    def setUp(self):
        self.code=b'protected code'
        self.asset={'path':'modules/tilawa/frozen.js','kind':'js','size':len(self.code),'sha256':g.sha(self.code)}
        self.payload={'schema':'basair-universal-ota-v1','applicationId':'app.basair.qurv2',
                      'channel':'owner-qa','minAppVersion':717,'deliveryMode':'notify',
                      'restartRequired':True,'sequence':291,
                      'modules':[{'id':'tilawa','version':408,'assets':[self.asset]}]}
    def envelope(self,p):
        return g.canonical({'payload':base64.b64encode(g.canonical(p)).decode(),'signature':'structural-test-only'})
    def fixture(self,p,code=None,pin=None):
        raws={g.LIVE:self.envelope(p),g.LIVE_ROOT+self.asset['path']:self.code if code is None else code}
        if pin is not None: raws[g.CLOSURE]=g.canonical(pin)
        return raws
    def projection(self,p):
        return g.manifest_projection(self.envelope(p))[1]
    def pin(self,p):
        projection=self.projection(p)
        return {'schema':1,'closure_id':'BASAIR-TILAWA-P431-STABLE',
                'reference_sequence':p['sequence'],'reference_manifest_sha256':g.sha(self.envelope(p)),
                'projection_sha256':g.sha(g.canonical(projection)), 'projection':projection}
    def scope(self,base,head,changed):
        def git(*args,binary=False):
            if args[0]=='rev-parse': return args[1]
            if args[0]=='diff': return ('\0'.join(changed)+'\0').encode()
            raise AssertionError(args)
        with patch.object(g,'git',side_effect=git),patch.object(g,'blob',side_effect=lambda ref,path: {'BASE':base,'HEAD':head}[ref].get(path)):
            return g.scope_for('BASE','HEAD')
    def test_unrelated_manifest_and_module_allowed(self):
        p=copy.deepcopy(self.payload);p['sequence']+=1;p['title']='Tafsir only'
        p['modules'].append({'id':'tafsir','version':2,'assets':[{'path':'modules/tafsir/a.js','kind':'js','size':1,'sha256':'a'*64}]})
        baseline=self.pin(self.payload)
        base=self.fixture(self.payload,pin=baseline);head=self.fixture(p,pin=baseline)
        with patch.object(g,'blob',side_effect=lambda ref,path: {'BASE':base,'HEAD':head}[ref].get(path)):
            self.assertEqual(g.check_closure('BASE'),g.check_closure('HEAD'))
        self.assertEqual(self.scope(base,head,[g.LIVE,'p121/owner-qa/modules/tafsir/a.js'])['protected_files'],[])
    def test_manifest_only_protected_change_requires_exact_approval(self):
        p=copy.deepcopy(self.payload);p['sequence']+=1;p['modules'][0]['version']+=1
        baseline=self.pin(self.payload);base=self.fixture(self.payload,pin=baseline);head=self.fixture(p,pin=baseline)
        with patch.object(g,'blob',side_effect=lambda ref,path: {'BASE':base,'HEAD':head}[ref].get(path)):
            with self.assertRaises(ValueError):g.check_closure('HEAD')
        self.assertEqual(self.scope(base,head,[g.LIVE])['protected_files'],[g.LIVE])
        # Even regenerating the pin cannot bypass the old owner approval:
        # the protected governance file and manifest are included in diff.
        head[g.CLOSURE]=g.canonical(self.pin(p))
        self.assertEqual(self.scope(base,head,[g.LIVE,g.CLOSURE])['protected_files'],sorted([g.CLOSURE,g.LIVE]))
    def test_asset_tamper_even_when_manifest_unchanged_rejected(self):
        baseline=self.pin(self.payload);base=self.fixture(self.payload,pin=baseline);head=self.fixture(self.payload,code=b'other',pin=baseline)
        with patch.object(g,'blob',side_effect=lambda ref,path: {'BASE':base,'HEAD':head}[ref].get(path)):
            with self.assertRaises(ValueError):g.check_closure('HEAD')
        self.assertEqual(self.scope(base,head,[g.LIVE_ROOT+self.asset['path']])['protected_files'],[g.LIVE_ROOT+self.asset['path']])
    def test_same_sequence_envelope_change_rejected(self):
        p=copy.deepcopy(self.payload);p['title']='same-sequence alteration'
        baseline=self.pin(self.payload);head=self.fixture(p,pin=baseline)
        with patch.object(g,'blob',side_effect=lambda ref,path:head.get(path)):
            with self.assertRaises(ValueError):g.check_closure('HEAD')
    def test_shared_or_routing_change_pinned(self):
        p=copy.deepcopy(self.payload);p['sequence']+=1;p['restartRequired']=False
        self.assertNotEqual(self.projection(p),self.projection(self.payload))
        p=copy.deepcopy(self.payload);p['sequence']+=1;p['modules'].append({'id':'shared','version':2,'assets':[]})
        self.assertNotEqual(self.projection(p),self.projection(self.payload))
    def test_removed_tilawa_alias_duplicate_path_rejected(self):
        p=copy.deepcopy(self.payload);p['modules']=[]
        with self.assertRaises(ValueError):self.projection(p)
        p=copy.deepcopy(self.payload);p['modules'].append({'id':'tafsir','version':2,'assets':[self.asset]})
        with self.assertRaises(ValueError):self.projection(p)
    def test_freeze_generator_checks_blob_and_produces_hash(self):
        base=self.fixture(self.payload)
        with patch.object(g,'blob',side_effect=lambda ref,path:base.get(path)):
            self.assertEqual(g.closure_record('BASE'),self.pin(self.payload))
    def test_new_protected_paths(self):
        for path in ('p121/owner-qa/modules/tilawa/new.js','p121/owner-qa/modules/shared/x.css',
                     'public-assets/meanings-word-api/a.json','ci/tilawa_closure_p431.json'):
            self.assertTrue(g.protect(path),path)
        self.assertFalse(g.protect('p121/owner-qa/modules/tafsir/a.js'))
        self.assertFalse(g.protect('public-assets/tafsir-muyassar/a.json'))

if __name__=='__main__': unittest.main()
