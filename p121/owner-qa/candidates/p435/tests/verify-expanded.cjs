#!/usr/bin/env node
'use strict';
// Read-only publisher preflight. No signature, credentials, transfer, or publication.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const C=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6], S=['ayah','surah_intro','surah_thread'];
const I=(x,l,h)=>Number.isInteger(x)&&x>=l&&x<=h,T=(x,n=200)=>typeof x==='string'&&x===x.trim()&&x.length>0&&x.length<=n&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/.test(x),K=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(a=>Object.hasOwn(o,a)),V=(s,a)=>I(s,1,114)&&I(a,1,C[s-1]),slug=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$/.test(x);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex'),json=b=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b));
function verify(c,read){
 assert.equal(C.reduce((a,b)=>a+b),6236);
 assert(K(c,['schema','source','revision','packages'])&&c.schema==='basair-expanded-catalog-v1'&&c.source==='basair-expanded'&&I(c.revision,1,1e9)&&Array.isArray(c.packages)&&c.packages.length<=6236,'wrong mode or catalog schema');
 const ids=new Set(),digests=new Set(),slots=new Set(),paths=new Set(),counts=Object.fromEntries(S.map(s=>[s,0]));
 for(const p of c.packages){
  assert(K(p,['id','version','revision','section','surah','from','to','size','sha256','assetPath','editor','review','date'])&&slug(p.id)&&slug(p.version)&&S.includes(p.section)&&I(p.revision,1,c.revision)&&V(p.surah,p.from)&&V(p.surah,p.to)&&p.to>=p.from&&I(p.size,2,8*1024*1024)&&/^[a-f0-9]{64}$/.test(p.sha256)&&T(p.editor)&&T(p.review)&&T(p.date,10)&&/^\d{4}-\d{2}-\d{2}$/.test(p.date)&&!ids.has(p.id)&&!digests.has(p.sha256),'invalid or duplicate descriptor');
  assert(p.section!=='surah_intro'||p.from===1&&p.to===C[p.surah-1],'intro must cover surah');
  assert(p.assetPath===null||(/^modules\/tafsir\/expanded\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+\.json$/.test(p.assetPath)&&!paths.has(p.assetPath)),'invalid or duplicate asset path');
  ids.add(p.id);digests.add(p.sha256);paths.add(p.assetPath);
  for(let a=p.from;a<=p.to;a++){const k=p.section+':'+p.revision+':'+p.surah+':'+a;assert(!slots.has(k),'overlap');slots.add(k)}
  const raw=read(p);assert.equal(raw.length,p.size,'size mismatch');assert.equal(hash(raw),p.sha256,'hash mismatch');
  const j=json(raw);assert(K(j,['schema','source','id','version','revision','section','surah','from','to','editor','review','date','rows'])&&j.schema==='basair-expanded-pack-v1'&&j.source==='basair-expanded'&&['id','version','revision','section','surah','from','to','editor','review','date'].every(k=>j[k]===p[k])&&Array.isArray(j.rows)&&j.rows.length===(p.section==='ayah'?p.to-p.from+1:1),'wrong mode, edition, section or rows');
  j.rows.forEach((r,i)=>{assert(Array.isArray(r?.citations)&&I(r.citations.length,1,32)&&r.citations.every(x=>K(x,['title','edition','locator'])&&T(x.title,300)&&T(x.edition,300)&&T(x.locator,500)),'missing citations');
   if(p.section==='ayah'){const a=p.from+i;assert(K(r,['surah','ayah','key','meaning','bayan','tadabbur','benefits','citations'])&&r.surah===p.surah&&r.ayah===a&&r.key===p.surah+':'+a&&[r.meaning,r.bayan,r.benefits].every(x=>T(x,60000))&&Array.isArray(r.tadabbur)&&I(r.tadabbur.length,1,64)&&r.tadabbur.every(q=>K(q,['question','answer'])&&T(q.question,2000)&&T(q.answer,12000)),'invalid canonical ayah/fields')}
   else assert(K(r,['surah','from','to','key','body','citations'])&&r.surah===p.surah&&r.from===p.from&&r.to===p.to&&r.key===p.surah+':'+p.from+'-'+p.to&&T(r.body,60000),'invalid intro or thread');
  });counts[p.section]++;
 }
 return {approvedPackages:c.packages.length,sections:counts};
}
if(require.main===module){try{const [, , catalogFile, assetRoot, importRoot=assetRoot]=process.argv;if(!catalogFile||!assetRoot)throw Error('usage: node verify-expanded.cjs catalog.json <asset-root> [import-only-package-root]');const b=fs.readFileSync(catalogFile);assert(b.length<=1024*1024,'catalog too large');const c=json(b); const result=verify(c,p=>{const root=path.resolve(p.assetPath?assetRoot:importRoot);const f=path.resolve(root,p.assetPath||p.id+'.json');assert(f.startsWith(root+path.sep),'unsafe file path');return fs.readFileSync(f)});console.log(JSON.stringify({...result,catalogSha256:hash(b),catalogBytes:b.length,review:'Structural preflight only; human scholarly approval and rights verification still required.'},null,2))}catch(e){console.error('REJECT',e.message);process.exitCode=1}}
module.exports={verify};

