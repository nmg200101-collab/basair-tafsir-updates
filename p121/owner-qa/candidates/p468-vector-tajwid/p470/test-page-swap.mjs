import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {QvpEngine} from '../vendor/package/web/index.mjs';
import {bridge,projectFollow} from '../canonical-bridge.mjs';
import {createPageSwap} from './page-swap.mjs';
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
swap.begin();
await test('فتح الفاتحة',async()=>{assert(await swap.show([1]));assert.deepEqual(nums(),[1])});
await test('دوران من صفحة إلى صفحتين',async()=>{assert(await swap.show([2,3]));assert.deepEqual(nums(),[2,3])});
await test('ملف ناقص لا يمس الصفحة السابقة',async()=>{failPage=121;assert.equal(await swap.show([120,121]),false);assert.deepEqual(nums(),[2,3]);assert.equal(allocated.size,2);failPage=null});
await test('فشل التهيئة لا يمس الصفحة السابقة',async()=>{failPrep=true;assert.equal(await swap.show([262]),false);assert.deepEqual(nums(),[2,3]);assert.equal(allocated.size,2);failPrep=false});
await test('طلب متأخر لا يتغلب على الطلب الأحدث',async()=>{let release=gate(27);const old=swap.show([27,28]);assert(await swap.show([145]));release();assert.equal(await old,false);assert.deepEqual(nums(),[145]);assert.equal(allocated.size,1)});
await test('إغلاق أثناء التهيئة يعزل النتائج',async()=>{let release=gate(26);const req=swap.show([26]);swap.cancel();current.forEach(dispose);current=[];release();assert.equal(await req,false);assert.equal(allocated.size,0);assert.equal(await swap.show([3]),false)});
await test('إعادة فتح أثناء وجود طلب ملغى',async()=>{swap.begin();let release=gate(4);const req=swap.show([4]);swap.cancel();swap.begin();assert(await swap.show([604]));release();assert.equal(await req,false);assert.deepEqual(nums(),[604]);assert.equal(allocated.size,1)});
await test('إعادة فتح وتكرار تنقل أفقي ورأسي',async()=>{for(const pages of [[1,2],[3],[120,121],[262],[603,604],[604]]){assert(await swap.show(pages));assert.deepEqual(nums(),pages);assert.equal(allocated.size,pages.length)}});
swap.cancel();current.forEach(dispose);current=[];assert.equal(allocated.size,0);assert.equal(created,disposed);assert.equal(reports,2);engine.free();
const receipt={tests,passed:tests.length,created,disposed,highwater,reports,unhandled:0,scope:'WASM actual pages and atomic lifecycle unit tests; no WebView or phone UI'};
fs.writeFileSync(new URL('./p470-lifecycle-receipt.json',import.meta.url),JSON.stringify(receipt,null,2));console.log(JSON.stringify(receipt));
