import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {IDBFactory,IDBKeyRange} from '../p478/qa-deps/node_modules/fake-indexeddb/build/esm/index.js';
const source=fs.readFileSync(new URL('./audio-import-candidate.js',import.meta.url),'utf8');
const full=fs.readFileSync(new URL('../p478/p458-candidate.js',import.meta.url),'utf8');
const combined=new Blob([fs.readFileSync(new URL('./Basair-Audio-Aaqib-001-112-114-QA.basair',import.meta.url))]);
const first=new Blob([fs.readFileSync(new URL('./Basair-Audio-Aaqib-001-QA.basair',import.meta.url))]);
function boot(idb){const w={indexedDB:idb,Blob,crypto:globalThis.crypto,setTimeout,document:{visibilityState:'visible',addEventListener(){}},addEventListener(){},dispatchEvent(){}};const d={};const ctx={window:w,document:d,Blob,ArrayBuffer,Uint8Array,TextEncoder,TextDecoder,DataView,IDBKeyRange,CustomEvent:class{},Event:class{},setTimeout};vm.createContext(ctx);vm.runInContext(source,ctx);return {w,ctx,a:w.__BASAIR_P479_AUDIO__}}
test('real CC0 compression packages, all four recorded chapters, hash/readback and durable reboot',async()=>{const idb=new IDBFactory(),x=boot(idb);const p=await x.a.install(combined);assert.equal(p.chapters,4);assert.equal(await x.a.audit(p),true);const t=await x.a.status();assert.equal(t.available,4);assert.equal(t.bytes,1386123);assert.equal((await x.a.blobFor(1)).size,470665);assert.equal(await x.a.blobFor(2),null);
 const y=boot(idb);assert.equal((await y.a.status()).available,4);assert.equal(await y.a.audit(p),true);assert.equal((await y.a.install(first)).already,true);assert.equal((await y.a.status()).available,4)});
test('tampered MP3, mislabeled surah/reciter and extra bytes all refused before storing',async()=>{const idb=new IDBFactory(),x=boot(idb);await x.a.install(first);const raw=new Uint8Array(await combined.arrayBuffer());raw[raw.length-3]^=127;await assert.rejects(x.a.install(new Blob([raw])),/بصمة/);assert.equal((await x.a.status()).available,1);
 const b=new Uint8Array(await first.arrayBuffer());const len=new DataView(b.buffer).getUint32(8,true);const h=new TextDecoder().decode(b.slice(12,12+len));const changed=h.replace('aaqib-azeez','husary-----');const bad=new TextEncoder().encode(changed);assert.equal(bad.length,len);b.set(bad,12);await assert.rejects(x.a.install(new Blob([b])),/هوية/);await assert.rejects(x.a.install(new Blob([first,'bad'])),/زائدة/);assert.equal((await x.a.status()).available,1)});
test('actual P453/P478 durable queue and actual P479 audio dispatch commit after audit',async()=>{const idb=new IDBFactory(),{w,ctx,a}=boot(idb);vm.runInContext(full.split('/* P449:')[0],ctx);
 // Extract authenticated actual dispatcher; only audio branch executes.
 const i=full.indexOf('async function durableImportOne('),j=full.indexOf('async function importLocal(',i);
 vm.runInContext('const w=window;'+full.slice(i,j)+';this.dispatch=durableImportOne;this.audit=auditDurableItem;',ctx);
 const q=w.__BASAIR_TAFSIR_IMPORT_QUEUE__;q.configure(ctx.dispatch,ctx.audit);await q.stage([combined]);
 for(let i=0;i<150&&q.status().phase!=='complete';i++)await new Promise(r=>setTimeout(r,10));
 assert.equal(q.status().phase,'complete',JSON.stringify(q.status()));assert.equal(q.status().verifiedUnits,1);assert.equal((await a.status()).available,4);
 const y=boot(idb);assert.equal((await y.a.status()).available,4);assert.equal((await y.a.blobFor(114)).size,401074)});
