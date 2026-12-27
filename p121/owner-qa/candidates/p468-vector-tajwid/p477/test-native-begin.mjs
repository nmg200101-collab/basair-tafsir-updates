import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const text=fs.readFileSync(new URL('./b345-candidate.js',import.meta.url),'utf8');
const begin=text.slice(text.indexOf('function begin(mode)'),text.indexOf('function stop(reason, internalRestart)'));
function harness({intent={page:144,s:6,a:131,exact:true},page=144,expectedPage=144,special=false,repeat={mode:'page',count:1},exactOk=true,sourceAvailable=true}={}){
 let target=intent,events=[],state={generation:0,staleRestoreToken:0,starts:0,printStaticHeld:false};
 const noop=()=>{}, ev=(x,...a)=>events.push([x,...a]);
 const ctx={state,w:{__BASAIR_P477_NATIVE_INTENT__:{consume:()=>{const n=target;target=null;return n}},__BASAIR_P377_START__:{clear:noop,peek:()=>null},globalFor:()=>1330,BASAIR_PAGE_RANGES:Array.from({length:604},()=>[1330,1340]),__BASAIR_PRINT_FOLLOW_100__:{active:()=>false}},
 p342StaticPadding:()=>0,b107Preference:()=>repeat,b107CanExact:()=>!special,b107ExactTarget:()=>({s:6,a:131,page}),b107PageFor:()=>expectedPage,exactAyahUrls:()=>sourceAvailable?['mock']:[],
 toastx:m=>ev('notice',m),resolveVisiblePage:()=>page,detectScaleMode:()=> 'normal',specialReciterKey:()=>special?'arkani':'',printZoomFollowActive:()=>false,
 releaseStaticPrint:noop,stop:r=>{ev('stop',r);state.running=false},legacyQuiesce:noop,closeSequenceSheet:noop,p34AttachNativeBack:noop,resetSpecialAudio:noop,clearPrintFollowAnchor:noop,clearDigitalFollowAnchor:noop,selectedDurationMs:()=>60000,effectiveAudioTargetMs:()=>60000,E:()=>null,setStatus:noop,b107Reset:noop,attachAudioHandlers:()=>true,
 startExactAyahAudio:(s,a,p)=>{ev('exact',s,a,p);state.exactAyahAudio=exactOk;return exactOk},b107StartExact:()=>{ev('repeat');return true},startRasterTimedAudio:()=>{ev('raster');return true},primeNormalAudioFromGesture:p=>{ev('page',p);return Promise.resolve(true)},prepareSurface:()=>Promise.resolve(true),preloadNormalAhead:noop,now:()=>0,loadAudioForPage:p=>ev('fallback',p),raf:()=>1,heartbeat:noop};
 vm.createContext(ctx);vm.runInContext(begin+'\nthis.run=begin;',ctx);
 return {events,state,run:ctx.run}
}
const done=()=>new Promise(r=>setImmediate(r));
test('actual patched begin invokes exact source before full-page playback',async()=>{const x=harness();x.run('audio');await done();assert.deepEqual(x.events.filter(e=>['exact','page','fallback'].includes(e[0])),[['exact',6,131,144]]);assert.equal(x.state.running,true)});
test('actual patched begin rejects mismatched canonical page without starting any sound',async()=>{const x=harness({expectedPage:145});x.run('audio');await done();assert.equal(x.events.filter(e=>['exact','page','fallback'].includes(e[0])).length,0)});
test('actual patched begin rejects unavailable exact source without fallback',async()=>{const x=harness({exactOk:false});x.run('audio');await done();assert.equal(x.state.running,false);assert.deepEqual(x.events.filter(e=>['exact','page','fallback'].includes(e[0])),[['exact',6,131,144]])});
test('actual patched begin rejects special reciter before stop or audio',async()=>{const x=harness({special:true});x.run('audio');await done();assert.equal(x.events.filter(e=>['stop','exact','page','fallback'].includes(e[0])).length,0)});
test('ordinary matching route reuses normal native page audio',async()=>{const x=harness({intent:{page:144,s:6,a:125,exact:false}});x.run('audio');await done();assert.deepEqual(x.events.filter(e=>['exact','page','fallback'].includes(e[0])),[['page',144]])});
test('existing native start without vector token remains on original path',async()=>{const x=harness({intent:null});x.run('audio');await done();assert.deepEqual(x.events.filter(e=>['exact','page','fallback'].includes(e[0])),[['page',144]])});
