import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {QvpEngine} from '../vendor/package/web/index.mjs';
import {bridge,projectFollow} from '../canonical-bridge.mjs';
import {createPageSwap} from '../p470/page-swap.mjs';
import {createNavigationIntent} from './nav-intent.mjs';
const read=n=>fs.readFileSync(new URL('../corpus604/data/'+n,import.meta.url));
const pins=JSON.parse(fs.readFileSync(new URL('../corpus604/qa-pins.json',import.meta.url)));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function verified(n){let b=read(n);assert.equal(sha(b),pins['data/'+n]);return b}
const engine=await QvpEngine.init(fs.readFileSync(new URL('../vendor/package/web/qvp_ffi.wasm',import.meta.url)));
const scheme=engine.loadTajweed(verified('dar-al-maarifa.qtd'));
let current=[],failPage=null,failPrep=false,delay=null,events=[],created=0,disposed=0,reports=0,allocated=new Set(),highwater=0;
const make=async n=>{
 if(delay?.n===n)await delay.promise;
 if(n===failPage)throw Error('test missing asset');
 const name=String(n).padStart(3,'0'),p=engine.loadPage(verified(name+'.qvp'));
 assert.equal(p.page,n);
 try{
  assert(p.attachLetters(verified(name+'.qvl')));
  p.attachWords(JSON.parse(verified(name+'.words.json')));
  const map=bridge(p,JSON.parse(verified(name+'.canonical.json')));
  const row={n,p,map,free:false};allocated.add(row);created++;highwater=Math.max(highwater,allocated.size);return row;
 }catch(e){p.free();throw e}
};
function dispose(row){assert(!row.free);row.free=true;row.p.free();assert(allocated.delete(row));disposed++}
const swap=createPageSwap({
 make,
 prepare:async rows=>{
  for(const row of rows){
   row.p.layout({viewportW:rows.length===2?360:390,viewportH:rows.length===2?350:740,padTop:8,padBottom:8,padLeft:8,padRight:8,fillHeight:false,lineSpacing:1});
   const original=Array.from(row.p.layoutDrawList());const palette=Array.from(row.p.colors());row.h=row.p.styleTajweed(scheme);assert(row.h);
   row.p.tick(performance.now());const set=new Set(Array.from(row.p.layoutDrawList()).filter((_,i)=>i%2===0));assert(row.p.ayahMarks().every(x=>set.has(x.ornamentPath)&&set.has(x.numeralPath)));
   row.p.removeStyle(row.h);row.p.tick(performance.now());assert.deepEqual(Array.from(row.p.layoutDrawList()),original);assert.deepEqual(Array.from(row.p.colors()),palette);
   row.h=row.p.styleTajweed(scheme);row.p.tick(performance.now());
   const ayah=[...row.map.canonAy][0],word=[...row.map.reverse.keys()].find(k=>k.startsWith(ayah+':'));
   assert.deepEqual(projectFollow(row.map,{ayah,word,mode:'audio',wordTimingVerified:false}),{kind:'ayah',target:ayah});
  }
  if(failPrep)throw Error('test layout failure');
  return {cleanup(){events.push('cleanup')}};
 },
 commit(rows){let old=current;current=rows;events.push('commit '+rows.map(x=>x.n));old.forEach(dispose)},
 dispose,report(e){reports++;events.push('error '+e.message)}
});
function gate(n){let release;const promise=new Promise(r=>release=r);delay={n,promise};return ()=>{delay=null;release()}}
const nums=()=>current.map(x=>x.n);
const tests=[];
async function test(name,fn){await fn();tests.push(name);console.log('PASS',name)}
let landscape=false;
const nav=createNavigationIntent({committed:()=>current[0]?.n||0,render:n=>swap.show(landscape&&n<604?[n,n+1]:[n])});
const shut=()=>{nav.reset();swap.cancel();current.forEach(dispose);current=[]};
swap.begin();
await test('rotation during first load preserves requested page',async()=>{const release=gate(120);const a=nav.request(120);landscape=true;const b=nav.reorient();release();assert(await b);assert.equal(await a,false);assert.deepEqual(nums(),[120,121]);assert.equal(nav.target,120)});
await test('rapid forward taps do not lose increments',async()=>{landscape=false;assert(await nav.reorient());const release=gate(121);const a=nav.step(1),b=nav.step(1),c=nav.step(1);assert(await c);release();assert.equal(await a,false);assert.equal(await b,false);assert.deepEqual(nums(),[123]);assert.equal(nav.target,123)});
await test('back tap reverses pending intent rather than committed page',async()=>{const release=gate(124);const a=nav.step(1);assert(await nav.step(-1));release();assert.equal(await a,false);assert.deepEqual(nums(),[123]);assert.equal(nav.target,123)});
await test('rotation during pending jump stays on jump target',async()=>{const release=gate(262);const a=nav.request(262);landscape=true;const b=nav.reorient();release();assert(await b);assert.equal(await a,false);assert.deepEqual(nums(),[262,263]);assert.equal(nav.target,262)});
await test('failed page resets intent to last verified page',async()=>{failPage=271;assert.equal(await nav.request(270),false);assert.deepEqual(nums(),[262,263]);assert.equal(nav.target,262);failPage=null;assert(await nav.step(1));assert.deepEqual(nums(),[263,264])});
await test('last page and first page boundaries are safe',async()=>{assert(await nav.request(604));assert.deepEqual(nums(),[604]);assert.equal(await nav.step(1),false);assert(await nav.request(1));assert.deepEqual(nums(),[1,2]);assert.equal(await nav.step(-1),false)});
await test('close and reopen cannot revive stale intent',async()=>{const release=gate(27);const a=nav.request(27);shut();swap.begin();landscape=false;assert(await nav.request(145));release();assert.equal(await a,false);assert.equal(nav.target,145);assert.deepEqual(nums(),[145])});
shut();assert.equal(allocated.size,0);assert.equal(created,disposed);assert.equal(reports,1);engine.free();
const receipt={tests,passed:tests.length,created,disposed,highwater,reports,scope:'actual pinned QVP/QVL pages, navigation intent + lifecycle; no WebView or phone UI'};
fs.writeFileSync(new URL('./p471-intent-receipt.json',import.meta.url),JSON.stringify(receipt,null,2));console.log(JSON.stringify(receipt));
