/* Deterministic orientation recovery state-machine guard; not app/browser QA. */
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
let time=0,enabled=true,orientation=true,fitCalls=0,renderCalls=0,fitWorks=true,tm=new Map(),nextTimer=0,af=[],events={},nodes=new Map();
function element(tag='div'){
 let cls=new Set();return {tag,id:'',dataset:{},hidden:false,isConnected:true,style:{},children:[],classList:{contains:k=>cls.has(k),add:(...ks)=>ks.forEach(k=>cls.add(k)),remove:(...ks)=>ks.forEach(k=>cls.delete(k))},setAttribute(){},removeAttribute(){},append(...xs){this.children.push(...xs);for(const x of xs)if(x.id)nodes.set(x.id,x)},replaceChildren(...xs){this.children=xs},addEventListener(){},querySelector(){return null},matches(){return false},getBoundingClientRect(){return {width:320,height:600}},textContent:''}
}
const reader=element(),host=element(),word=element(),body=element('body'),head=element('head'),input={value:'5'};
reader.id='mushafReader';reader.classList.add('active');body.classList.add('stableDigital');
host.id='stableDigitalHost';host.classList.add('b327ExactDigital','b327Preparing','b328Commit');host.dataset={b327Page:'5',b328TargetPage:'5',b327ExactLoad:'success',b328State:'fit-failed',p423Layout:'fail'};
host.querySelector=s=>s==='.quranWord'||s==='.b327UnicodeLine'?word:null;
for(const [k,v] of [['mushafReader',reader],['stableDigitalHost',host],['readerPageInput',input]])nodes.set(k,v);
const d={head,body,fonts:{status:'loaded'},getElementById:k=>nodes.get(k),createElement:element,addEventListener:(k,f)=>events[k]=f};
const media={get matches(){return orientation},addEventListener(){}};
const w={document:d,innerWidth:698,innerHeight:348,localStorage:{getItem:k=>k==='stableFont'?'amiri':null},matchMedia:()=>media,getComputedStyle:n=>({visibility:n===word&&host.classList.contains('b327Preparing')?'hidden':'visible',display:'block'}),performance:{now:()=>time},requestAnimationFrame:f=>{af.push(f);return af.length},cancelAnimationFrame(){},setTimeout(f,delay){let id=++nextTimer;tm.set(id,{f,delay});return id},clearTimeout(id){tm.delete(id)},addEventListener(){},
 __BASAIR_P412_SPREAD__:{status:()=>({enabled,visible:false})},__BASAIR_P423_PAGE_LAYOUT__:{fit:h=>{assert.equal(h,host);fitCalls++;if(fitWorks)host.dataset.p423Layout='pass';return fitWorks},proof:h=>({ok:h.dataset.p423Layout==='pass'})},__BASAIR_B327_LAYOUT_BRIDGE__:{cached:()=>({})},__BASAIR_B345_SEQUENCE__:{state:{running:false,page:5}},
 b327Is100:()=>true,b327Reveal:(h,ok)=>{assert.equal(ok,true);h.classList.remove('b327Preparing');h.classList.add('b327Ready')},b327RenderDigital:()=>{renderCalls++;return Promise.resolve(false)}};
vm.runInNewContext(fs.readFileSync(process.argv[2]||path.join(__dirname,'p425-orientation.js'),'utf8'),{window:w,document:d,Intl,Date,Math,Number,Promise,MutationObserver:class{observe(){} disconnect(){}}});
events.click({target:{closest:()=>({id:'p412Close'})}});enabled=false;orientation=false;w.innerWidth=369;w.innerHeight=730;
const api=w.__BASAIR_P425_ORIENTATION__;assert.equal(api.status().visible,true);
for(let n=0;n<24&&af.length;n++){let a=af.splice(0);time+=20;for(const f of a)f()}
assert.equal(fitCalls,1);assert.equal(renderCalls,0);assert.equal(host.dataset.b328State,'ready');assert.ok(host.classList.contains('b327Ready'));assert.ok(!host.classList.contains('b328Commit'));assert.equal(api.status().visible,false);assert.equal(api.status().completed,1);assert.equal(api.status().repairs,1);
console.log('PASS deterministic fit-failed -> verified reveal without page rebuild');

// Unrecoverable fit must not restore a blank border-only screen after 12s.
fitWorks=false;host.classList.remove('b327Ready');host.classList.add('b327Preparing','b328Commit');host.dataset.b328State='fit-failed';host.dataset.p423Layout='fail';
enabled=true;orientation=true;w.innerWidth=698;w.innerHeight=348;
events.click({target:{closest:()=>({id:'p412Close'})}});enabled=false;orientation=false;w.innerWidth=369;w.innerHeight=730;
const start=time,fits=fitCalls,rendersBefore=renderCalls;
while(time-start<15000){if(af.length){const a=af.splice(0);time+=20;for(const f of a)f()}else if(tm.size){const [id,t]=tm.entries().next().value;tm.delete(id);time+=t.delay;t.f()}else throw Error('lost ownership check')}
assert.equal(api.status().visible,true);assert.equal(api.status().active,true);assert.equal(api.status().failed,1);assert.equal(fitCalls-fits,2);assert.equal(renderCalls-rendersBefore,1);assert.ok([...tm.values()].some(x=>x.delay===1000)||af.length,'low-rate pending check');
reader.classList.remove('active');
if(!af.length&&tm.size){const [id,t]=tm.entries().next().value;tm.delete(id);time+=t.delay;t.f()}
for(const f of af.splice(0))f();
assert.equal(api.status().visible,false);assert.equal(api.status().lastReason,'left-reader');assert.equal(tm.size,0);
console.log('PASS timeout holds explicit recovery, bounded attempts, cancels when leaving reader');
