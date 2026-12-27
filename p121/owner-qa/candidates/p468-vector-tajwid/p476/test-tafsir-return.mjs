import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createTafsirReturn} from './tafsir-return.mjs';import {entryAnchor} from '../p475/default-policy.mjs';
const index=JSON.parse(readFileSync(new URL('../p475/page-anchors.json',import.meta.url)));
function h(){let v='mushafReader',opened=[],restored=[],messages=[],closed=0;const set=x=>v=x;
 const owner={open(q){set('tafsirReader');return true}};
 const tx=createTafsirReturn({view:()=>v,close:()=>closed++,open:async n=>{opened.push(n);return true},launch:(o,q)=>o.open(q),restoreNative:async(n,q)=>{if(v!=='mushafReader'){restored.push([n,q]);set('mushafReader')}},report:m=>messages.push(m)});
 const vector=145,a=entryAnchor(index,vector,'vectorToNative'),[surah,ayah]=a.key.split(':').map(Number);
 const arg={q:{surah:6,ayah:132},vector,native:a.page,nativeFocus:{surah,ayah},owner};
 return {tx,set,opened,restored,messages,arg,closed:()=>closed}}
const wait=()=>new Promise(r=>setImmediate(r));
test('real mismatched page 145 returns via mapped native 144 then vector 145',async()=>{const x=h();assert.equal(x.arg.native,144);assert.equal(await x.tx.enter(x.arg),true);x.set('tafsirIndex');assert.equal(x.tx.afterBack('tafsirReader'),true);await wait();assert.deepEqual(x.opened,[145]);assert.deepEqual(x.restored,[[144,{surah:6,ayah:131}]]);assert.equal(x.tx.status().stage,'idle')});
test('nested dialog back does not close Tafsir or start another reader',async()=>{const x=h();await x.tx.enter(x.arg);assert.equal(x.tx.afterBack('tafsirReader'),false);assert.equal(x.tx.status().stage,'reading');assert.deepEqual(x.opened,[])});
test('native in-reader Back button restores exactly once even if observed twice',async()=>{const x=h();await x.tx.enter(x.arg);x.set('tafsirIndex');x.tx.observe();x.tx.observe();x.tx.afterBack('tafsirReader');await wait();assert.deepEqual(x.opened,[145]);assert.equal(x.restored.length,1)});
test('unavailable exact source restores existing view, no replacement interpretation',async()=>{const x=h();x.arg.owner={open:()=>false};assert.equal(await x.tx.enter(x.arg),false);assert.deepEqual(x.opened,[145]);assert.equal(x.messages.length,1)});
test('wrong navigation target cancels without hijacking Home',async()=>{const x=h();await x.tx.enter(x.arg);x.set('home');x.tx.observe();assert.equal(x.tx.status().stage,'idle');x.set('tafsirIndex');x.tx.observe();await wait();assert.deepEqual(x.opened,[])});
test('double tap while source opening does not create duplicate reader',async()=>{const x=h();let done;const p=new Promise(r=>done=r);x.arg.owner={open:()=>p};const a=x.tx.enter(x.arg);assert.equal(await x.tx.enter(x.arg),false);x.set('tafsirReader');done(true);assert.equal(await a,true);assert.equal(x.closed(),1)});
test('invalid verse never changes native view',async()=>{const x=h();x.arg.q.surah=0;assert.equal(await x.tx.enter(x.arg),false);assert.equal(x.closed(),0)});
test('cancellation during async launch discards stale completion',async()=>{const x=h();let done;const p=new Promise(r=>done=r);x.arg.owner={open:()=>p};const a=x.tx.enter(x.arg);x.tx.cancel();done(true);assert.equal(await a,false);assert.deepEqual(x.opened,[])});
