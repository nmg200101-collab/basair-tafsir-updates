import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {QvpEngine} from '../vendor/package/web/index.mjs';import {lockPrintedPage,fitPrintedPage} from './fixed-page.mjs';
const pins=JSON.parse(fs.readFileSync(new URL('../corpus604/qa-pins.json',import.meta.url)));
function verified(name){const b=fs.readFileSync(new URL('../'+name,import.meta.url));return b}
function read(n){const b=fs.readFileSync(new URL('../corpus604/data/'+n,import.meta.url));assert.equal(crypto.createHash('sha256').update(b).digest('hex'),pins['data/'+n]);return b}
const wasm=verified('vendor/package/web/qvp_ffi.wasm');assert.equal(crypto.createHash('sha256').update(wasm).digest('hex'),pins['vendor/package/web/qvp_ffi.wasm']);
const engine=await QvpEngine.init(wasm);const scheme=engine.loadTajweed(read('dar-al-maarifa.qtd'));
const screens=[[320,570],[390,720],[760/2-4,300],[1080/2-4,420],[820,1100]];
let pages=0,words=0,markers=0,views=0,errors=[],dimensions={},start=performance.now();const eps=0.03;
for(let n=1;n<=604;n++){let p;try{
 const name=String(n).padStart(3,'0');p=engine.loadPage(read(name+'.qvp'));assert.equal(p.page,n);assert(p.attachLetters(read(name+'.qvl')));p.attachWords(JSON.parse(read(name+'.words.json')));
 const L=lockPrintedPage(p);dimensions[p.width+'×'+p.height]=(dimensions[p.width+'×'+p.height]||0)+1;
 const bounds=p.words.map(w=>{const b=p.wordBoundsView(w.index);for(const k of ['x0','x1','y0','y1'])assert(Math.abs(w[k]-b[k])<eps,`word ${w.index} ${k}`);return b});
 const marks=p.ayahMarks();const markView=p.ayahMarksView();assert.equal(marks.length,markView.length);
 const list=Array.from(p.layoutDrawList()),places=Array.from(p.layoutPlacements()),palette=Array.from(p.colors());
 const pathset=new Set(list.filter((_,i)=>i%2===0));assert(marks.every(x=>pathset.has(x.ornamentPath)&&pathset.has(x.numeralPath)));
 const h=p.styleTajweed(scheme);assert(h);p.tick(performance.now());const colored=Array.from(p.layoutDrawList()),styled=Array.from(p.colors());
 const paths=new Set(colored.filter((_,i)=>i%2===0));assert(marks.every(x=>paths.has(x.ornamentPath)&&paths.has(x.numeralPath)));
 for(const [W,H] of screens){const fit=fitPrintedPage(p,W,H,3);assert(Math.abs(fit.width/fit.height-p.width/p.height)<1e-10);assert(fit.offsetX>=3-eps&&fit.offsetY>=3-eps);
  for(let i=0;i<bounds.length;i++){const b=p.wordBoundsView(i);assert.deepEqual(b,bounds[i]);const left=fit.offsetX+b.x0*fit.scale,right=fit.offsetX+b.x1*fit.scale,top=fit.offsetY+b.y0*fit.scale,bottom=fit.offsetY+b.y1*fit.scale;assert(left>=-eps&&top>=-eps&&right<=W+eps&&bottom<=H+eps,`clipped word ${i}`)}
  assert.deepEqual(p.ayahMarksView(),markView);assert.deepEqual(Array.from(p.layoutDrawList()),colored);assert.deepEqual(Array.from(p.colors()),styled);assert.equal(p.currentLayout,L);views++;
 }
 p.removeStyle(h);p.tick(performance.now());assert.deepEqual(Array.from(p.layoutDrawList()),list);assert.deepEqual(Array.from(p.layoutPlacements()),places);assert.deepEqual(Array.from(p.colors()),palette);pages++;words+=p.nWords;markers+=marks.length;
 }catch(e){errors.push({page:n,error:e.message});if(errors.length<11)console.log('ERROR',n,e.message)}finally{p?.free()}}
engine.free();const report={pages,words,markers,views,dimensions,screens,errors,elapsedMs:Math.round(performance.now()-start),scope:'WASM authored geometry, fixed uniform scaling, every word and ayah marker; no physical WebView or color-science certification'};fs.writeFileSync(new URL('./p472-fixed-page-receipt.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(errors.length||pages!==604||words!==77432||markers!==6236||views!==3020)process.exitCode=1;
