const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('assert/strict');
const scratch='/workspace/scratch/86497fd55a7f',D=scratch+'/p425-fonts',base=scratch+'/p425/base/assets/www';
(async()=>{
const c=await chromium.launch({executablePath:scratch+'/p425/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files','--allow-universal-access-from-files','--disable-dev-shm-usage']});
const ctx=await c.newContext({viewport:{width:369,height:730},isMobile:true,hasTouch:true});
await ctx.route('https://**/*',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));
const index=fs.readFileSync(scratch+'/p425/base/assets/www/index.html','utf8'),funcs=['parseLoc','exactLineText','isDivineWord','splitAyahNumber','renderUnicodeWord','b327RenderExactPage'].map(name=>index.split('\n').find(x=>x.startsWith('function '+name+'('))).join('\n');
const css=fs.readFileSync(scratch+'/p425/source/modules/tilawa/p423/p423-offline-naskh.css','utf8'),source=fs.readFileSync(D+'/p423-page-layout.js','utf8');
await p.goto(pathToFileURL(D+'/blank.html').href,{waitUntil:'commit'}).catch(()=>{});await p.setContent('<html><head><style data-basair-p121="tilawa">'+css+'</style></head><body></body></html>');
await p.evaluate(({funcs,source})=>{window.esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));window.globalFor=()=>0;const a=document.createElement('script');a.textContent=funcs+'\nwindow.__BASAIR_B327_LAYOUT_BRIDGE__={render:b327RenderExactPage};';document.head.append(a);const b=document.createElement('script');b.textContent=source;document.head.append(b)},{funcs,source});
await p.waitForFunction(()=>__BASAIR_P423_PAGE_LAYOUT__?.verifiedFont().ready,null,{timeout:15000});console.log('OFFLINE_ALIAS',await p.evaluate(()=>__BASAIR_P423_PAGE_LAYOUT__.verifiedFont()));
const maps=[];for(let n=1;n<=604;n++){let f=base+'/exact-layout-604/pages/page-'+String(n).padStart(3,'0')+'.js',t=fs.readFileSync(f,'utf8');const raw=fs.readFileSync(scratch+'/p425/base/assets/www/exact-layout-604/pages/page-'+String(n).padStart(3,'0')+'.js');assert.deepEqual(Buffer.from(t),raw);maps.push(JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)));}
const result=[];const sample=process.env.SAMPLE==='1',subset=sample?[1,2,9,10,11,12,15,16,130,377,460,519,552,566,567,569,570,576,577,578,579,585,591,597,604]:null;
const keys=sample?['digital','uthmani','amiri','ruqaa','kufi']:['digital'];
for(const [surface,w,h] of (sample?[['portrait',361,643],['landscape',201,343],['sidebar',172,294]]:[['portrait',361,643],['landscape',201,343]]))for(const key of keys){
 const ms=subset?maps.filter(x=>subset.includes(x.page)):maps;
 for(let at=0;at<ms.length;at+=30){
  const out=await p.evaluate(({chunk,surface,w,h,key})=>{
   localStorage.setItem('stableFont',key);const api=__BASAIR_B327_LAYOUT_BRIDGE__,layout=__BASAIR_P423_PAGE_LAYOUT__,host=document.createElement('div');Object.assign(host.style,{position:'fixed',left:'-10000px',top:'0',display:'grid',gridTemplateColumns:'minmax(0,1fr)',width:w+'px',height:h+'px',boxSizing:'border-box',direction:'rtl',visibility:'hidden'});document.body.append(host);const out=[];
   try{for(const map of chunk){
    host.dataset.b327Page=String(map.page);host.innerHTML=api.render(map,map.page);const f=document.createElement('div');f.className='stableFrame';Object.assign(f.style,{position:'absolute',border:'7px solid transparent',boxSizing:'border-box',pointerEvents:'none'});host.append(f);
    const ok=layout.fit(host,{lh:1.17,minGap:.14,maxGap:.62},{surface:surface==='sidebar'?'landscape':surface}),q=layout.proof(host),expected=map.lines.reduce((n,l)=>n+(l.words?.length||0),0),badges=map.lines.flatMap(l=>l.words||[]).filter(x=>/\s+[٠-٩]+$/.test(x.word.trim())).length;
    out.push({page:map.page,font:key,surface,ok:ok&&q.ok&&q.words===expected&&q.badges===badges&&+host.dataset.b327FontSize>=2,proof:q,px:+host.dataset.b327FontSize,target:+host.dataset.p423FontTarget,gutter:+host.dataset.p425Gutter});
   }}finally{host.remove()}return out;
  },{chunk:ms.slice(at,at+30),surface,w,h,key});result.push(...out);console.log(surface,key,at,out.filter(x=>!x.ok).map(x=>[x.page,x.proof.reason,x.px]));fs.writeFileSync(D+'/corpus'+(sample?'-sample':'')+'.json',JSON.stringify(result));
 }
}
const fail=result.filter(x=>!x.ok),summary={};for(const x of result){const k=x.surface+':'+x.font,a=summary[k]||{n:0,fail:0,min:Infinity,max:0,sizes:new Map()};summary[k]=a;a.n++;a.fail+=!x.ok;a.min=Math.min(a.min,x.px);a.max=Math.max(a.max,x.px);a.sizes.set(x.px,(a.sizes.get(x.px)||0)+1)}
console.log('FINAL_CORPUS',JSON.stringify({n:result.length,failures:fail,summary:Object.fromEntries(Object.entries(summary).map(([k,a])=>[k,{...a,sizes:[...a.sizes.entries()].sort((x,y)=>y[1]-x[1]).slice(0,3)}]))}));await c.close();
})().catch(e=>{console.error(e);process.exit(1)});

