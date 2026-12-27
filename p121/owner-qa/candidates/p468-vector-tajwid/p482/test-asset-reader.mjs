import test from 'node:test';import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {assetURL,verifiedAsset} from './asset-reader.mjs';
const bytes=new TextEncoder().encode('asset sample'),pin=createHash('sha256').update(bytes).digest('hex');
test('file asset stays under exact Android asset root; traversal and external refs refused',()=>{
 const r='file:///android_asset/www/p468/';
 assert.equal(assetURL(r,'data/001.qvp').href,r+'data/001.qvp');
 for(const p of ['../a','/a','https://bad.test/a','data/%2e%2e/x','data/a?x=1','data/a\\b'])assert.throws(()=>assetURL(r,p))
});
test('file XHR uses local-only URL and checks exact byte digest; no HTTP fallback',async()=>{
 let called=0,requested;const xhrFactory=()=>({open(_m,u){requested=u},send(){this.response=bytes.buffer;this.status=0;this.onload()}});
 const b=await verifiedAsset('file:///android_asset/www/p468/','data/001.qvp',pin,{xhrFactory,cryptoAPI:webcrypto,fetcher:()=>{called++;throw Error('network')}});
 assert.equal(requested,'file:///android_asset/www/p468/data/001.qvp');assert.equal(called,0);assert.deepEqual(new Uint8Array(b),bytes);
 await assert.rejects(verifiedAsset('file:///android_asset/www/p468/','data/001.qvp','0'.repeat(64),{xhrFactory,cryptoAPI:webcrypto}),/hash mismatch/);
});
test('same origin http asset exact checksum and failure closed',async()=>{
 let requested;const fetcher=async url=>{requested=url.href;return {ok:true,arrayBuffer:async()=>bytes.buffer}};
 const b=await verifiedAsset('http://localhost:8000/p468/','data/001.qvp',pin,{fetcher,cryptoAPI:webcrypto});
 assert.equal(requested,'http://localhost:8000/p468/data/001.qvp');assert.deepEqual(new Uint8Array(b),bytes);
 await assert.rejects(verifiedAsset('http://localhost:8000/p468/','data/001.qvp',pin,{fetcher:async()=>({ok:false}),cryptoAPI:webcrypto}),/missing/);
});
