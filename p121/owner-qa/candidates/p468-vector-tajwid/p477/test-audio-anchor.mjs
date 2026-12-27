import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {audioAnchor,createAudioIntent,startDecision} from './audio-anchor.mjs';
const j=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const index=j('../p475/page-anchors.json'),ayahs=j('../corpus604/data/ayah-page-index.json');
const ranges=JSON.parse(readFileSync(new URL('../v721/assets/www/assets/mushaf-data.js',import.meta.url),'utf8').split('BASAIR_PAGE_RANGES=')[1].split('];')[0]+']');
const keys=Object.keys(ayahs).sort((x,y)=>{const [a,b]=x.split(':').map(Number),[c,d]=y.split(':').map(Number);return a-c||b-d});
const global=new Map(keys.map((x,i)=>[x,i+1]));
test('604 vector starts map to actual V721 page ranges; 25 need exact ayah source',()=>{
 let exact=0,ordinary=0;
 for(let n=1;n<=604;n++){const t=audioAnchor(index,n);assert.ok(t);const g=global.get(t.s+':'+t.a);assert.ok(g>=ranges[t.page-1][0]&&g<=ranges[t.page-1][1]);if(t.exact){assert.notEqual(g,ranges[t.page-1][0]);exact++}else{assert.equal(g,ranges[t.page-1][0]);ordinary++}}
 assert.deepEqual([ordinary,exact],[579,25])
});
test('matched page number can still be wrong start (121)',()=>{assert.deepEqual(audioAnchor(index,121),{vector:121,page:121,s:5,a:78,exact:true})});
test('mismatched native page (145) maps to 144 before exact sound',()=>{assert.deepEqual(audioAnchor(index,145),{vector:145,page:144,s:6,a:131,exact:true})});
const t=audioAnchor(index,145),defaults={target:t,page:144,ready:true,route:'digital',special:false,repeat:{mode:'page',count:1},hook:true};
test('preflight rejects stale page even with ready view',()=>assert.equal(startDecision({...defaults,page:145}),'prepare'));
test('preflight rejects unsupported special reciter or repeat at non-page-start',()=>{assert.equal(startDecision({...defaults,special:true}),'unsupported-exact');assert.equal(startDecision({...defaults,repeat:{mode:'ayah',count:2}}),'unsupported-exact')});
test('unknown native source hook cannot start',()=>assert.equal(startDecision({...defaults,hook:false}),'hook-unavailable'));
test('ordinary start can retain special reciter and repeats',()=>assert.equal(startDecision({...defaults,target:audioAnchor(index,1),page:1,special:true,repeat:{mode:'page',count:2}}),'start'));
test('verified token consumed once synchronously then cleared',()=>{const i=createAudioIntent();i.arm(t);assert.equal(i.consume('audio').s,6);assert.equal(i.consume('audio'),null);i.arm(t);i.clear();assert.equal(i.consume('audio'),null);i.arm(t);assert.equal(i.consume('silent'),null);assert.equal(i.consume('audio'),null)});
test('missing/corrupt anchor refuses mapping',()=>{const c=structuredClone(index);c.vectorToNative['145'].key='1:1:1';assert.equal(audioAnchor(c,145),null);assert.equal(audioAnchor(index,605),null)});
