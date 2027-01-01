'use strict';
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto'), vm=require('node:vm');
const src=path.resolve(__dirname,'..'), here=__dirname;

function convert(docs,maps,canonical) {
 const fail=m=>{throw Error(m)};
 if(docs.length!==8||canonical.sha!=="b90da5812ea1060d9c5e14be170e5fe37f9a1be0da571c3de97162ec3ab54e2e")fail("source");
 const all=docs.join("\n\n");
 const plain=t=>t.replace(/^#{1,4} +/gm,"").replace(/\\([:.*])/g,"$1").replace(/\*\*([^*]+)\*\*/g,"$1").replace(/\*([^*]+)\*/g,"$1").replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\n]+)\)/g,"$1 ($2)").trim();
 const cut=t=>t.replace(/\s*---\s*$/,"").trim();
 const cite=(title,edition,locator)=>({title,edition,locator});
 const qcite=(nums)=> {const grouped=new Map();for(const [s,a] of nums){if(!grouped.has(s))grouped.set(s,new Set());grouped.get(s).add(a)}return cite("القرآن الكريم","رواية حفص — النص العثماني المعتمد في بصائر",[...grouped].map(([s,a])=>canonical.names[s-1]+":"+[...a].sort((x,y)=>x-y).join(",")).join("؛ "))};
 function sources(t){
   const r=[...t.matchAll(/^\*\*المراجع(?: الأساسية للمقدمة)?\\?:\*\* (.*)$/gm)];
   if(r.length!==1)fail("reference block "+r.length);
   const line=r[0][1], links=[...line.matchAll(/\[([^\]\n]+)\]\((https?:\/\/[^)\n]+)\)/g)];
   const refs=line.split(/\s+\[مرجع رقمي/)[0].split("؛").map(x=>plain(x).replace(/\.$/,"").trim()).filter(Boolean);
   return [...refs.map(v=>{let p=v.split("،").map(x=>x.trim());return cite(p[0],p.length>2?p[1]:"مرجع من سجل المراجعة الرقمية",v)}),...links.map(m=>cite(m[1],"رابط المصدر المثبت في المراجعة الرقمية",m[2]))];
 }
 const head=[...all.matchAll(/^# الآية \((\d+)\)\s*\n\n## ﴿([^﴿﴾]+)﴾\s*\n/gm)];
 if(head.length!==60)fail("heads");
 const split=idx=>all.slice(head[idx].index+head[idx][0].length,idx===59?all.length:head[idx+1].index);
 const mapped=maps.flatMap(x=>x.rows);
 const ayah=head.map((h,i)=>{
   let a=i+1;
   if(+h[1]!==a||h[2]!==canonical.verses[i])fail("canonical head "+a);
   let block=cut(split(i));
   let parts=block.split(/^### [1-4]\\\. (?:المعنى والتفسير|اللمسات البيانية|التدبر والمعرفة|الفوائد والتطبيقات)\s*$/gm);
   if(parts.length!==5||parts[0].trim()!=="")fail("sections "+a);
   const [meaning,bayan,answer,benefits]=parts.slice(1).map(plain);
   const actual=mapped.filter(x=>x.ayah===a).flatMap(x=>x.canonical);
   const got=[h[2]]; for(const g of block.matchAll(/﴿([^﴿﴾]+)﴾/g)) got.push(g[1]);
   if(JSON.stringify(got)!==JSON.stringify(actual.map(x=>x[2])))fail("quoted sequence "+a);
   const citations=[qcite(actual.map(x=>x.slice(0,2))),...sources(block)];
   if(!meaning||!bayan||!answer||!benefits)fail("empty");
   return {surah:51,ayah:a,key:"51:"+a,meaning,bayan,tadabbur:[{question:"",answer}],benefits,citations};
 });
 const prefix=all.slice(0,head[0].index);
 const introMatch=prefix.match(/^# أولًا: مقدمة سورة الذاريات\s*\n([\s\S]*?)^# ثانيًا: الخيط الموضوعي لسورة الذاريات\s*\n([\s\S]*)/m);
 if(!introMatch) fail("intro/thread");
 const introRaw=cut(introMatch[1]), threadRaw=cut(introMatch[2]);
 const intro=plain(introRaw), thread=plain(threadRaw);
 const whole=Array.from({length:60},(_,i)=>[51,i+1]);
 const introCites=[qcite(whole),...sources(introRaw),...Array.from(introRaw.matchAll(/\[([^\]\n]+)\]\((https?:\/\/[^)\n]+)\)/g),m=>cite(m[1],"رابط المصدر المثبت في المراجعة الرقمية",m[2]))];
 if([...threadRaw.matchAll(/^\*\*الآيات (\d+)–(\d+)\*\*$/gm)].map(m=>m[1]+"–"+m[2]).join(",")!=="1–6,7–14,15–19,20–23,24–37,38–46,47–51,52–58,59–60")fail("ranges");
 const common={schema:"basair-expanded-pack-v1",source:"basair-expanded",version:"expanded-dhariyat-v1",revision:90,surah:51,from:1,to:60,editor:"مشروع بصائر القرآن — التأليف بمساعدة الذكاء الاصطناعي",review:"تأليف كامل ومراجعة تحريرية رقمية للشواهد والمصحف ومراجعة مصدرية مركزة؛ لم يخضع لاعتماد شرعي بشري شامل، وليس فتوى.",date:"2027-01-01"};
 return {ayah:{...common,id:"basair-expanded-s051-ayah-r90",section:"ayah",rows:ayah},surah_intro:{...common,id:"basair-expanded-s051-surah_intro-r90",section:"surah_intro",rows:[{surah:51,from:1,to:60,key:"51:1-60",body:intro,citations:introCites}]},surah_thread:{...common,id:"basair-expanded-s051-surah_thread-r90",section:"surah_thread",rows:[{surah:51,from:1,to:60,key:"51:1-60",body:thread,citations:[qcite(whole)]}]}};
}

async function main() {
 const [qpath,p445path,feedpath]=process.argv.slice(2);
 if(!qpath||!p445path||!feedpath) throw Error('Usage: node verify-and-reproduce.cjs LOCAL_QURAN.json actual-P445.js actual-R89-feed.json');
 const rd=p=>fs.readFileSync(p,'utf8');
 const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
 const audit=JSON.parse(rd(path.join(src,'DIGITAL-REVIEW-COMPLETE.json')));
 const docs=audit.files.map(x=>{const b=fs.readFileSync(path.join(src,path.basename(x.path)));const git=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(git!==x.sha)throw Error('review blob changed');return b.toString('utf8')});
 const maps=audit.files.map(x=>JSON.parse(rd(path.join(src,x.from===1?'REVIEW-CHECKPOINT-01-08.json':'REVIEW-STAGE2-AYAH-'+String(x.from).padStart(2,'0')+'-'+String(x.to).padStart(2,'0')+'.json'))));
 const raw=fs.readFileSync(qpath),q=JSON.parse(raw),canonical={sha:hash(raw),names:q.map(x=>x.name||x.n),verses:q[50].ayahs.map(x=>x.t)};
 for(const row of maps.flatMap(x=>x.rows))for(const [s,a,t] of row.canonical)if(!q[s-1].ayahs[a-1].t.includes(t))throw Error('literal witness mismatch');
 const packs=convert(docs,maps,canonical);
 const descriptors=JSON.parse(rd(path.join(here,'descriptors.json')));
 const core=rd(p445path); const gate=vm.runInNewContext(core.slice(core.indexOf("'use strict';"),core.indexOf('function openDB()'))+'\n;({validate,verifyCatalog,compareCatalog,verifyFeed});',{w:{crypto:crypto.webcrypto},crypto:crypto.webcrypto,d:{},TextDecoder,ArrayBuffer,Uint8Array,atob});
 const feed=JSON.parse(rd(feedpath));const old=JSON.parse(Buffer.from(feed.payload,'base64')).catalog; if(old.revision!==89||old.packages.length!==216)throw Error('R89');
 const next={...old,revision:90,packages:[...old.packages,...descriptors]};
 gate.compareCatalog(gate.verifyCatalog(next),gate.verifyCatalog(old));
 let spans=0;
 for(const desc of descriptors){
  const p=packs[desc.section],bytes=Buffer.from(JSON.stringify(p)+'\n');
  if(!bytes.equals(fs.readFileSync(path.join(here,p.id+'.json')))||bytes.length!==desc.size||hash(bytes)!==desc.sha256)throw Error('package bytes '+desc.section);
  const v=await gate.validate(bytes,desc);if(desc.section==='ayah')for(const row of v.rows){const words=[row.meaning,row.bayan,row.tadabbur[0].answer,row.benefits].join('\n\n');const expected=maps.flatMap(x=>x.rows).filter(x=>x.ayah===row.ayah).flatMap(x=>x.canonical.map(y=>y[2])).slice(1);const found=Array.from(words.matchAll(/﴿([^﴿﴾]+)﴾/g),m=>m[1]);if(JSON.stringify(found)!==JSON.stringify(expected))throw Error('package quote ordering');spans+=found.length;}
  console.log('PASS',desc.section,v.rows.length,desc.size,desc.sha256);
 }
 if(spans!==350)throw Error('quote total');
 console.log('PASS 60/240, 60 headings, 350 literal body spans, intro+thread; unsigned only');
}
main().catch(e=>{console.error(e);process.exitCode=1});
