const assert=require('assert'),fs=require('fs'),vm=require('vm'),{webcrypto}=require('crypto');
const src=fs.readFileSync(__dirname+'/p465-offline-storage.js','utf8').split('/* P465:')[1];
if(!src)throw Error('missing P465 coord');
const code=('/* P465:'+src).replace(/function render\(\)\{[\s\S]*?(?=w\.__BASAIR_P429_PREP__=)/,'function render(){}\n').replace('if(d.body)start();','w.__P465_TEST_RUN__=run;if(d.body)start();');
const N=604,H='a'.repeat(64),PH='b'.repeat(64),hash=n=>(n.toString(16).padStart(4,'0')+'0'.repeat(60));let timings=[];
async function trial({installed=N,prev=new Map(),palette='green',invalid=-1,active='original'}={}){
 let timerId=0,tm=new Map(),time=100000,read=0,rasters=0,checks=0,page=5,events={},sources=new Set(Array.from({length:installed},(_,i)=>i+1));
 const timers={setTimeout(fn,ms=0){const id=++timerId;tm.set(id,{fn,at:time+ms});return id},clearTimeout(id){tm.delete(id)},setInterval(){return ++timerId}};
 const ls={getItem:k=>prev.get(k)??null,setItem:(k,v)=>prev.set(k,String(v)),removeItem:k=>prev.delete(k)};ls.setItem('basair.p228.palette',palette);if(active==='new-original')ls.setItem('basair.p228.skin','on');else ls.removeItem('basair.p228.skin');
 const assets=Object.fromEntries(['green','blue','brown'].map(x=>[x,{path:'ordinary-'+x,sha256:PH}]));
 const pages=Array.from({length:N},(_,i)=>({page:i+1,sourceHash:hash(i+1),compose:i>=2,assets:i>=2?assets:Object.fromEntries(['green','blue','brown'].map(x=>[x,{path:'opening-'+(i+1)+'-'+x,sha256:PH}]))}));
 const W={...timers,crypto:webcrypto,performance:{now:()=>time},navigator:{onLine:false},localStorage:ls,addEventListener:(n,f)=>{(events[n]||=[]).push(f)},__BASAIR_P230_RESOURCES__:{restartProof:n=>({sourceHash:hash(n),width:800,height:1200}),prepare:async()=>({pages}),prepareBundle:async()=>({pages}),image:async()=>{checks++;return new Blob(['verified-frame'])}},__BASAIR_P244_OFFLINE__:{preparedInventory:async()=>({source:[...sources],render:[],renderReceipts:[],native:{available:false}}),readVerifiedSource:async n=>{read++;return n===invalid?{blob:null,reason:'invalid'}:sources.has(n)?{blob:new Blob(['verified-page'])}:{blob:null,reason:'missing'}},digest:async()=>PH,cacheKey:(p,pal,h,asset)=>[p,pal,h,asset].join(':'),selectPreparationKeys(){},get:async()=>null,maintain:async()=>{},preparationCapacity:async()=>({ok:true}),saveRendered:async()=>{rasters++;return true},coalesceRender:async(k,f)=>f(),status:()=>({cache:{storageBlocked:false}}),resetPreparationStorage(){}},__BASAIR_B327_LAYOUT_BRIDGE__:{version:'B327LayoutBridge/1.1.0',load:async n=>({page:n,lines:[]})},__BASAIR_P228_V4_COMPOSER__:{compose:async()=>new Blob(['raster'])}};
 const D={body:{classList:{contains:()=>false}},hidden:false,getElementById:n=>n==='readerPageInput'?{value:page}:null,addEventListener(){}};
 const manifest={pages:N,manifest:Array.from({length:N},(_,i)=>({page:i+1,sha256:H}))};const text=new TextEncoder().encode(JSON.stringify(manifest));
 const ctx={window:W,document:D,localStorage:ls,performance:W.performance,navigator:W.navigator,crypto:webcrypto,TextEncoder,TextDecoder,Blob,Date,fetch:async()=>({ok:true,arrayBuffer:async()=>text.buffer}),...timers,console};
 vm.runInNewContext(code,ctx);const api=W.__BASAIR_P429_PREP__;
 for(let i=0;i<1500;i++){
  // The actual coordinator is run directly after prior iteration resolved.
  await W.__P465_TEST_RUN__();const q=api.status();
  if(q.editions.every(e=>e.prepared>=e.available||e.state==='missing')&&q.editions[2].prepared===604)break
 }
 const actual=api.status();for(const t of [...tm.values()])if(t.at<=time+1000)t.fn();
 return {actual,read,rasters,checks,prev,api,events,sources}
}
(async()=>{
 let a=await trial();console.log('full',a.actual.editions,a.read,a.rasters,a.checks);assert.deepEqual(a.actual.editions.map(x=>x.prepared),[604,604,604]);assert.equal(a.read,604);assert.equal(a.rasters,0);assert.equal(a.checks,3);
 let r=await trial({prev:a.prev});console.log('restart',r.actual.editions,r.read,r.rasters,r.checks);assert.equal(r.read,0);assert.equal(r.rasters,0);assert.deepEqual(r.actual.editions.map(x=>x.prepared),[604,604,604]);
 let partial=await trial({installed:10});console.log('partial',partial.actual.editions,partial.read,partial.rasters);assert.deepEqual(partial.actual.editions.map(x=>x.prepared),[10,10,604]);assert.equal(partial.read,10);
 let bad=await trial({installed:10,invalid:7});console.log('bad',bad.actual.editions);assert.deepEqual(bad.actual.editions.map(x=>x.prepared),[9,9,604]);assert.equal(bad.actual.editions[0].failed,1);
 for(const pal of ['blue','brown']){const b=await trial({prev:a.prev,palette:pal});assert.deepEqual(b.actual.editions.map(x=>x.prepared),[604,604,604]);assert.equal(b.read,0);assert.equal(b.rasters,0);assert.equal(b.checks,3);console.log('palette',pal,'PASS: source reused, frame proofs',b.checks)}
 console.log('P465 coordinator mock PASS: full, resume, partial, invalid, all palettes, zero forced raster');
})().catch(e=>{console.error(e);process.exitCode=1});
