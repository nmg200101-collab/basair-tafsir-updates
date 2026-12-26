import fs from 'node:fs';import crypto from 'node:crypto';import {performance} from 'node:perf_hooks';
import {QvpEngine} from './vendor/package/web/index.mjs';import {bridge,projectFollow} from './canonical-bridge.mjs';
const DATA=new URL('./corpus604/data/',import.meta.url), read=name=>fs.readFileSync(new URL(name,DATA)); 
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=fs.readFileSync(new URL('./corpus604/qvp.manifest.json',import.meta.url));
if(sha(manifest)!=='35608350a4052375da0fa59557ef35a64b3cc4656f2251069be4864852cef3aa')throw Error('qvp manifest');
const rows=new Map(JSON.parse(manifest).files.map(r=>[r.name,r]));
function verified(name){const b=read(name),r=rows.get(name);if(!r||sha(b)!==r.sha256||b.length!==r.bytes)throw Error('bad upstream '+name);return b}
const engine=await QvpEngine.init(fs.readFileSync(new URL('./vendor/package/web/qvp_ffi.wasm',import.meta.url)));
const qtd=read('dar-al-maarifa.qtd');if(sha(qtd)!=='3ecb55d1075179fcbfac7dca82b768ef4505c038b87ba88fb63187cf82adbebc')throw Error('scheme pin');
const scheme=engine.loadTajweed(qtd);if(!scheme||scheme.header.riwayah!=='hafs-an-asim'||scheme.header.missing.length)throw Error('scheme');
const seen=new Set(),ayahs=new Set(),markers=new Set(),ruleUse={},audit=[],review=[],missing=[],errors=[];let words=0,canonWords=0,marks=0,styledPaths=0,compound=0;const start=performance.now();
for(let n=1;n<=604;n++){const name=String(n).padStart(3,'0');let p=null;try{
 const canonical=JSON.parse(read(name+'.canonical.json')),pbytes=verified(name+'.qvp'),forms=verified(name+'.words.json');
 p=engine.loadPage(pbytes);if(!p||p.page!==n)throw Error('bad page identity');
 p.attachWords(JSON.parse(forms));const m=bridge(p,canonical);
 for(const x of m.reverse.keys()){if(seen.has(x))throw Error('duplicate canonical '+x);seen.add(x)}
 for(const x of m.canonAy)ayahs.add(x);
 for(const [idx,row] of m.map){if(row.canonicalKeys.length>1){compound++;if(row.vectorKey!=='15:7:1')throw Error('unexpected compound');if(projectFollow(m,{ayah:'15:7',word:'15:7:2',mode:'audio',wordTimingVerified:true}).kind!=='ayah')throw Error('unsafe compound audio')}}
 p.layout({viewportW:320,viewportH:600,padTop:8,padBottom:8,padLeft:8,padRight:8,fillHeight:false,lineSpacing:1});
 const list=Array.from(p.layoutDrawList()),paths=new Set(list.filter((x,i)=>i%2===0)), ornaments=p.ayahMarks();
 for(const a of ornaments){const k=a.surah+':'+a.ayah;if(markers.has(k)||!paths.has(a.ornamentPath)||!paths.has(a.numeralPath)||!m.canonAy.has(k))throw Error('ayah mark '+k);markers.add(k)}
 words+=p.nWords;canonWords+=m.reverse.size;marks+=ornaments.length;
 const before={n,words:p.nWords,canon:m.reverse.size,marks:ornaments.length,lines:p.nLines,letterProof:false};
 if(!fs.existsSync(new URL(name+'.qvl',DATA))){missing.push(n);audit.push(before);continue}
 if(!p.attachLetters(verified(name+'.qvl'))||!p.hasLetters())throw Error('missing letter layer');
 p.layout({viewportW:320,viewportH:600,padTop:8,padBottom:8,padLeft:8,padRight:8,fillHeight:false,lineSpacing:1});
 const draw=Array.from(p.layoutDrawList()),letterPaths=new Set(draw.filter((x,i)=>i%2===0)),base=Array.from(p.colors()),boxes=p.words.map(w=>JSON.stringify(p.wordBoundsView(w.index)));
 if(ornaments.some(x=>!letterPaths.has(x.ornamentPath)||!letterPaths.has(x.numeralPath)))throw Error('QVL mark loss');
 const h=p.styleTajweed(scheme);if(!h)throw Error('tajweed style refused');p.tick(performance.now());const styled=p.styledPaths(),colors=Array.from(p.colors());styledPaths+=styled.length;
 const styledDraw=new Set(Array.from(p.layoutDrawList()).filter((x,i)=>i%2===0));
 if(boxes.some((x,i)=>x!==JSON.stringify(p.wordBoundsView(i)))||ornaments.some(x=>!styledDraw.has(x.ornamentPath)||!styledDraw.has(x.numeralPath)))throw Error('color geometry/mark drift');
 // Surface potentially unassigned strokes and Quranic spellings for human specialist review only.
 for(const w of p.words){const txt=p.wordForm(w.index);if(!txt)throw Error('missing word source '+w.index);
  let count=0;for(const l of p.letters(w.index)){const c=p.tajweedClassAt(scheme,w.index,l.at);if(c!==null){ruleUse[scheme.classes[c].id]=(ruleUse[scheme.classes[c].id]||0)+1;count++;if(!l.hasInk)review.push({page:n,key:p.wordKey(w.index),type:'rule-letter-no-ink',offset:l.at,rule:scheme.classes[c].id})}}
  const stripped=txt.normalize('NFKC').replace(/[\p{M}\u0640]/gu,'').replace(/[اأإٱآ]/g,'ا');
  if(/الل[هٰ]/.test(stripped)){review.push({page:n,key:p.wordKey(w.index),type:'Allah-ligature-specialist',ruleLetters:count})}
 }
 p.removeStyle(h);p.tick(performance.now());if(JSON.stringify(base)!==JSON.stringify(Array.from(p.colors()))||JSON.stringify(draw)!==JSON.stringify(Array.from(p.layoutDrawList())))throw Error('color-off restoration');
 before.letterProof=true;before.styled=styled.length;audit.push(before);
 }catch(e){errors.push({page:n,error:String(e)});console.log('ERROR',n,String(e))}finally{p?.free()}}
const report={pages:audit.length,fullLetterPages:audit.filter(x=>x.letterProof).length,wordCount:words,canonicalCount:canonWords,canonicalUnique:seen.size,ayahs:ayahs.size,marks,uniqueMarks:markers.size,compound,styledPaths,ruleUse,reviewCount:review.length,missing,errors,elapsedMs:Math.round(performance.now()-start)};
fs.writeFileSync(new URL('./corpus604/qa604-receipt.json',import.meta.url),JSON.stringify({report,audit,review},null,2));console.log(JSON.stringify(report));engine.free();
if(errors.length||audit.length!==604||canonWords!==77433||words!==77432||ayahs.size!==6236||markers.size!==6236||compound!==1||missing.length)process.exitCode=1;
