/* Independent QTD1 binary decoder per pinned upstream FORMAT.md, compare exact
   source record/offset/color and QVL-member output, no scientific judgment. */
import fs from 'node:fs';import crypto from 'node:crypto';
import {QvpEngine} from './vendor/package/web/index.mjs';
const ROOT=new URL('./corpus604/',import.meta.url),read=n=>fs.readFileSync(new URL(n,ROOT)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=read('qvp.manifest.json');if(sha(manifest)!=='35608350a4052375da0fa59557ef35a64b3cc4656f2251069be4864852cef3aa')throw Error('manifest');
const pins=new Map(JSON.parse(manifest).files.map(r=>[r.name,r]));function exact(n){const b=read('data/'+n),r=pins.get(n);if(b.length!==r.bytes||sha(b)!==r.sha256)throw Error('pin '+n);return b}
const b=read('data/dar-al-maarifa.qtd');if(sha(b)!=='3ecb55d1075179fcbfac7dca82b768ef4505c038b87ba88fb63187cf82adbebc'||b.toString('ascii',0,4)!=='QTD1'||b[4]!==1)throw Error('QTD pin');
const cc=b[5],ns=b.readUInt16LE(6),nr=b.readUInt32LE(8),hl=b.readUInt32LE(12);if(ns!==114||!cc||cc>127||hl%4)throw Error('QTD header');
const header=JSON.parse(b.toString('utf8',16,16+hl)),colors=[];let at=16+hl;
for(let i=0;i<cc;i++,at+=4)colors.push(b.readUInt32LE(at));let surahStart=[0];
for(let i=0;i<ns;i++,at+=2)surahStart.push(surahStart.at(-1)+b.readUInt16LE(at));at=(at+3)&~3;
const total=surahStart.at(-1),starts=[];if(total!==6236)throw Error('ayah count');
for(let i=0;i<=total;i++,at+=4)starts.push(b.readUInt32LE(at));if(starts[0]!==0||starts.at(-1)!==nr||starts.some((x,i)=>i&&x<starts[i-1])||at+nr*4!==b.length)throw Error('QTD shape');
const allRecords=new Map();for(let s=1;s<=ns;s++)for(let a=1;a<=surahStart[s]-surahStart[s-1];a++){
 const ai=surahStart[s-1]+a-1;for(let i=starts[ai];i<starts[ai+1];i++){const p=at+i*4,w=b[p],first=b[p+1],last=b[p+2],c=b[p+3]&127,markOnly=!!(b[p+3]&128);if(!w||first>last||c>=cc)throw Error('invalid QTD record');
 const k=s+':'+a+':'+w;if(!allRecords.has(k))allRecords.set(k,[]);allRecords.get(k).push({first,last,c,markOnly});}
}
const wasm=fs.readFileSync(new URL('./vendor/package/web/qvp_ffi.wasm',import.meta.url));if(sha(wasm)!=='da4ce0cca23301e97bf56350c62b08df48be60f56bb36c9f5f1e45ac8d26f6f4')throw Error('engine pin');
const engine=await QvpEngine.init(wasm),scheme=engine.loadTajweed(b);if(!scheme||scheme.classCount!==cc||colors.some((x,i)=>x!==scheme.classColor(i)))throw Error('class palette mismatch');
// Optional unexecuted QVL group-table proof, awaiting authorized runtime after reset.
const inspectParentGroups=process.argv.includes('--qvl-groups');
function qvlGroups(layer){if(layer.toString('ascii',0,4)!=='QVL1'||layer.readUInt16LE(4)!==1)throw Error('QVL table');
 const np=layer.readUInt32LE(12),end=72+layer.readUInt32LE(32);let i=72;
 function v(){let n=0,m=1;for(let j=0;j<5;j++,m*=128){if(i>=end)throw Error('QVL varint EOF');const b=layer[i++];n+=(b&127)*m;if(!(b&128))return n}throw Error('QVL varint length')}
 const letters=v(),members=v(),marks=v(),pieces=v(),alphabet=v();for(let k=0;k<alphabet;k++)v();
 for(let k=0;k<letters;k++){const h=layer[i++];if(h&128)v();if((h&7)===7)v();if(((h>>5)&3)===3)v();if(h&16){const n=v();for(let x=0;x<n;x++)v()}v()}
 const flags=layer.subarray(i,i+members);i+=members;for(let k=0;k<members;k++)v();for(const f of flags)if(((f>>2)&7)===7)v();
 for(let k=0;k<marks;k++){v();v();v()}
 const groups=v(),result=new Map();let prev=-1,count=0;for(let k=0;k<groups;k++){const delta=v(),source=k===0?delta:prev+1+delta,n=v()+1;if(source>=np||result.has(source)||count+n>pieces)throw Error('QVL group');result.set(source,Array.from({length:n},(_,x)=>np+count+x));prev=source;count+=n}
 for(let k=0;k<pieces;k++)v();if(count!==pieces||i!==end)throw Error('QVL group count');return result;
}
const review=JSON.parse(read('qa604-receipt.json')).review.filter(r=>r.type==='Allah-ligature-specialist');
if(review.length!==2557)throw Error('review population');
const all=true;let sourceMissingKeys=[];
const found=new Set(),selected=new Set(review.map(x=>x.key));for(let n=1;n<=604;n++){const forms=JSON.parse(exact(String(n).padStart(3,'0')+'.words.json'));for(const key of Object.keys(forms))if(allRecords.has(key)){if(found.has(key))throw Error('duplicate source key '+key);found.add(key);if(!selected.has(key))review.push({page:n,key,type:'QTD-source-record'});}}sourceMissingKeys=[...allRecords.keys()].filter(k=>!found.has(k));
const byPage=new Map();for(const r of review){if(!byPage.has(r.page))byPage.set(r.page,[]);byPage.get(r.page).push(r)}
let records=0,recordWords=0,rawNoRecord=0,offsetChecks=0,rawClassMismatch=0,rawOffsetOutOfRange=0,memberChecks=0,memberMismatch=0,uncoloredWords=0,noRecordChanged=0,extraAmbiguity=0,recordsWithoutMembers=0,cutMembers=0,actualColoredWords=0,markOnlyRecords=0,unknownBodyRecord=0,verifiedWholeCut=0;const details=[],errors=[];
for(const [n,rows] of byPage){let page;try{const id=String(n).padStart(3,'0');page=engine.loadPage(exact(id+'.qvp'));page.attachWords(JSON.parse(exact(id+'.words.json')));const qvl=exact(id+'.qvl'),groups=inspectParentGroups?qvlGroups(qvl):new Map();if(!page.attachLetters(qvl))throw Error('QVL');
 page.layout({viewportW:320,viewportH:600,padTop:8,padBottom:8,padLeft:8,padRight:8,fillHeight:false,lineSpacing:1});
 const base=Array.from(page.colors());const h=page.styleTajweed(scheme);page.tick(performance.now());const actual=Array.from(page.colors()),drawn=new Set(Array.from(page.layoutDrawList()).filter((x,i)=>i%2===0));
 for(const item of rows){const [s,a,w]=item.key.split(':').map(Number),wi=page.findWord(s,a,w);if(wi<0)throw Error('word '+item.key);
  const qpc=page.wordForm(wi,'qpc'),chars=Array.from(qpc),rs=allRecords.get(item.key)||[];
  if(!qpc)throw Error('qpc '+item.key);
  records+=rs.length;markOnlyRecords+=rs.filter(r=>r.markOnly).length;rs.length?recordWords++:rawNoRecord++;
  const wordIssues=[],counts=rs.map(()=>0),members=new Map(),unknown=[];
  for(let i=0;i<chars.length;i++){const r=rs.find(r=>r.first<=i&&i<=r.last);const c=page.tajweedClassAt(scheme,wi,i);offsetChecks++;if((r?.c??null)!==c){rawClassMismatch++;wordIssues.push({type:'raw-class',offset:i,expected:r?.c??null,actual:c})}}
  for(const r of rs)if(r.last>=chars.length){rawOffsetOutOfRange++;wordIssues.push({type:'raw-offset',record:r,textLength:chars.length})}
  for(const l of page.letters(wi)){for(const m of l.members){members.set(m.path,{...m,letter:l.index,moreAt:l.moreAt,nMoreAt:l.nMoreAt});}}
  const word=page.words[wi];for(let k=word.firstPath;k<word.firstPath+word.nPaths;k++){if(!members.has(k)){const role=page.pathLetter(k);if(role&&role.letter===-1)members.set(k,{path:k,at:role.at,isBody:false,isCut:false,letter:-1,moreAt:-1,nMoreAt:0});else if(!role&&drawn.has(k))unknown.push(k)}}
  const changed=new Set();for(const [path,m] of members){
   if(m.isCut)cutMembers++;
   const possible=[];for(let i=0;i<rs.length;i++){const r=rs[i],inside=x=>x>=0&&r.first<=x&&x<=r.last;
    if(r.markOnly&&m.isCut)continue;
    if(inside(m.at)||(!r.markOnly&&m.isBody&&inside(m.moreAt))){possible.push(i);counts[i]++}
   }
   if(m.isBody&&m.nMoreAt>1){extraAmbiguity++;continue}
   const expected=possible.length?colors[rs[possible.at(-1)].c]:base[path];const got=actual[path];memberChecks++;
   if(got!==base[path])changed.add(path);
   if(got!==expected){memberMismatch++;wordIssues.push({type:'member-color',path,offset:m.at,expected,actual:got,cut:m.isCut})}
  }
  for(let i=0;i<counts.length;i++)if(!counts[i]){recordsWithoutMembers++;wordIssues.push({type:'record-no-assigned-member',record:rs[i]})}
  const unknowChanged=unknown.filter(k=>{if(actual[k]===base[k])return false;const ps=groups.get(k);if(ps?.length&&ps.every(x=>members.has(x)&&actual[x]===actual[k])){verifiedWholeCut++;changed.add(k);return false}return true});if(unknowChanged.length){unknownBodyRecord+=unknowChanged.length;wordIssues.push({type:'unclassified-visible-path-change',paths:unknowChanged})}
  if(changed.size||unknowChanged.length)actualColoredWords++;else uncoloredWords++;
  if(!rs.length&&(changed.size||unknowChanged.length)){noRecordChanged++;wordIssues.push({type:'no-source-record-but-changed'})}
  if(wordIssues.length)details.push({page:n,key:item.key,issues:wordIssues});
 }
 page.removeStyle(h);page.tick(performance.now());
 }catch(e){errors.push({page:n,error:String(e)})}finally{page?.free()}}
engine.free();
const report={allRecords:all,sourceMissingKeys,population:review.length,pages:byPage.size,allQTDRecords:nr,scheme:header.scheme,sourceRecordWords:recordWords,sourceNoRecordWords:rawNoRecord,sourceRecords:records,markOnlyRecords,offsetChecks,rawClassMismatch,rawOffsetOutOfRange,memberChecks,memberMismatch,cutMembers,extraAmbiguity,recordsWithoutMembers,actualColoredWords,uncoloredWords,noRecordChanged,unknownBodyRecord,verifiedWholeCut,detailWords:details.length,errors};
fs.writeFileSync(new URL('all-qtd-source-audit.json',ROOT),JSON.stringify({report,details},null,2));console.log(JSON.stringify(report));if(errors.length||rawClassMismatch||rawOffsetOutOfRange||memberMismatch||recordsWithoutMembers||noRecordChanged||unknownBodyRecord||extraAmbiguity||sourceMissingKeys.length)process.exitCode=1;
