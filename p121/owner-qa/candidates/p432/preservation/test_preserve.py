import copy,json,unittest
import preserve as g
class PreservationTests(unittest.TestCase):
    def setUp(self):
        self.b=b'approved byte'
        self.asset={'path':'modules/tilawa/stable.js','kind':'js','size':len(self.b),'sha256':g.sha(self.b)}
        self.baseline={'schema':'basair-universal-ota-v1','channel':'owner-qa','applicationId':'app.basair.qurv2','minAppVersion':717,'deliveryMode':'notify','restartRequired':True,'sequence':292,'id':'P432','modules':[{'id':'tilawa','version':409,'assets':[self.asset]}]}
        self.raw=g.canonical(self.baseline)
        projection=g.project(self.baseline)
        self.pin={'schema':1,'closure_id':'BASAIR-TILAWA-P432-STABLE','reference_sequence':292,'reference_manifest_sha256':g.sha(self.raw),'projection_sha256':g.sha(g.canonical(projection)),'projection':projection}
        self.new=g.assemble(self.baseline,[{'id':'tafsir','version':1,'assets':[{'path':'modules/tafsir/independent.js','kind':'js','size':1,'sha256':'a'*64}]}],{'sequence':293,'id':'INDEPENDENT','title':'Tafsir release'})
    def check(self,m):return g.check(g.canonical(m),self.pin,lambda _:self.b)
    def test_unrelated_positive(self):
        self.assertEqual(self.check(self.new),self.new)
        self.assertEqual(self.new['modules'][0],self.baseline['modules'][0])
    def test_drop(self):
        p=copy.deepcopy(self.new);p['modules'].pop(0)
        with self.assertRaises(ValueError):self.check(p)
    def test_version_change(self):
        p=copy.deepcopy(self.new);p['modules'][0]['version']+=1
        with self.assertRaises(ValueError):self.check(p)
    def test_asset_mutation(self):
        with self.assertRaises(ValueError):g.check(g.canonical(self.new),self.pin,lambda _:self.b+b'!')
    def test_shared_addition(self):
        p=copy.deepcopy(self.new);p['modules'].append({'id':'shared','version':1,'assets':[]})
        with self.assertRaises(ValueError):self.check(p)
    def test_cross_module_overlap(self):
        p=copy.deepcopy(self.new);p['modules'][1]['assets']=[self.asset]
        with self.assertRaises(ValueError):self.check(p)
    def test_reorder(self):
        p=copy.deepcopy(self.baseline);a=copy.deepcopy(self.asset);a['path']='modules/tilawa/stable2.js';p['modules'][0]['assets'].append(a)
        projection=g.project(p);pin=copy.deepcopy(self.pin);pin.update(projection=projection,projection_sha256=g.sha(g.canonical(projection)))
        p['sequence']=292;p['modules'][0]['assets'].reverse()
        with self.assertRaises(ValueError):g.check(g.canonical(p),pin,lambda _:self.b)
    def test_scope_policy(self):
        p=copy.deepcopy(self.new);p['restartRequired']=False
        with self.assertRaises(ValueError):self.check(p)
        with self.assertRaises(ValueError):g.assemble(self.baseline,[self.baseline['modules'][0]],{'sequence':292})
    def test_same_sequence_mutation(self):
        p=copy.deepcopy(self.baseline);p['title']='changed'
        with self.assertRaises(ValueError):self.check(p)
if __name__=='__main__':unittest.main()

