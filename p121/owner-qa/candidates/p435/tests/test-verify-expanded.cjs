const {verify}=require('./verify-expanded.cjs'),assert=require('assert/strict'),crypto=require('crypto');
const body='TEST FIXTURE — NOT RELIGIOUS CONTENT',cite=[{title:body,edition:'test',locator:'test'}],source='basair-expanded';
const vals=[['ayah',1,1,1],['surah_intro',1,1,7],['surah_thread',1,2,4]];
const assets=new Map();
function mk([section,surah,from,to],i){const p={id:'test-'+i,version:'test-v1',revision:1,section,surah,from,to,editor:'test only',review:'test only',date:'2026-12-25'};const rows=section==='ayah'?[{surah,ayah:from,key:'1:1',meaning:body,bayan:body,tadabbur:[{question:'test',answer:body}],benefits:body,citations:cite}]:[{surah,from,to,key:surah+':'+from+'-'+to,body,citations:cite}];const raw=Buffer.from(JSON.stringify({schema:'basair-expanded-pack-v1',source,...p,rows}));assets.set(p.id,raw);return {...p,size:raw.length,sha256:crypto.createHash('sha256').update(raw).digest('hex'),assetPath:null}}
const catalog={schema:'basair-expanded-catalog-v1',source,revision:1,packages:vals.map(mk)},read=p=>assets.get(p.id);
assert.deepEqual(verify(catalog,read),{approvedPackages:3,sections:{ayah:1,surah_intro:1,surah_thread:1}});
assert.throws(()=>verify({...catalog,source:'basair'},read));assert.throws(()=>verify({...catalog,packages:[{...catalog.packages[0],section:'wrong'}]},read));assert.throws(()=>verify({...catalog,packages:[{...catalog.packages[0],sha256:'a'.repeat(64)}]},read));assert.throws(()=>verify({...catalog,packages:[{...catalog.packages[0],from:8}]},read));console.log('PASS all 3 sections, wrong mode/section/hash/verse rejected; TEST ONLY');

