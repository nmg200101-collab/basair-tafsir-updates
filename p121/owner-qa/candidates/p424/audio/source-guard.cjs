/* P424 deterministic compatibility/ownership and read-only observer guard. */
const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=process.argv[2]||path.join(__dirname,'p371-audio-page-time.js');
const A='https://example.invalid/Page005.mp3',B='https://example.invalid/Page006.mp3',D='https://example.invalid/002028.mp3';
let now=0,scheduled=null,colored=null,legacy=null,flags={},storage=new Map([['basair:tilawa:audio-page-pacing:v1','target'],['v174AudioRate','1.25']]),writes=0,speed=.5;
let audio={id:'tilawaAudio',src:A,currentSrc:A,readyState:4,duration:120,currentTime:0,get playbackRate(){return speed},set playbackRate(v){speed=v;writes++},defaultPlaybackRate:1,paused:false,seeking:false,ended:false,preservesPitch:true};
let coloredAudio={...audio,id:'p212DedicatedPageAudio',src:A,currentSrc:A};
let state={running:true,mode:'audio',page:5,audioPage:5,audioEnding:true,audioSources:[A],audioSourceIndex:1,generation:1};
const voice={value:'1.25',options:[{value:'1'},{value:'1.25'}]},els={tilawaAudio:audio,p212DedicatedPageAudio:coloredAudio,sequenceAudioRateV174:voice,sequenceReciterV17:{value:'maher'},readerPageInput:{value:'5'}};
const doc={baseURI:'https://example.invalid/',getElementById:id=>els[id],body:{getAttribute:k=>flags[k],classList:{contains:()=>true},matches:()=>false},dispatchEvent(){},addEventListener(){},createElement(){throw Error('No probing permitted')}};
const w={document:doc,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},performance:{now:()=>now},setTimeout:f=>{scheduled=f;return 1},clearTimeout(){},addEventListener(){},__BASAIR_B345_SEQUENCE__:{state},__BASAIR_P212_TAJWID_STATIC_FOLLOW__:{status:()=>colored},__BASAIR_R106_AUDIO_QA__:{state:()=>legacy},__BASAIR_P401_SILENT_RATE__:{status:()=>{throw Error('Audio must not read silent page time')}}};
vm.runInNewContext(fs.readFileSync(source,'utf8'),{window:w,document:doc,CustomEvent:class{},URL,WeakSet,Date},{filename:source});
const api=w.__BASAIR_P371_AUDIO_PAGE_TIME__;
assert.equal(voice.value,'1');assert.equal(storage.get('v174AudioRate'),'1');assert.equal(api.selectedVoiceRate(),1);
assert.equal(api.targetFor(audio),null);assert.equal(api.effectiveTargetMs(audio),null);assert.equal(api.owns(audio),false);assert.equal(api.setMode('target'),false);assert.equal(api.primePageDuration(),false);
assert.ok(api.hasClockSource(audio));api.applyRate(audio,.5);assert.equal(speed,1);assert.equal(writes,1);
for(let i=0;i<3;i++)api.applyRate(audio,1.75,true);assert.equal(writes,1);
voice.value='1.25';api.applyRate(audio,1);assert.equal(speed,1.25);assert.equal(writes,2);
for(let i=0;i<5;i++){now+=1600;audio.currentTime+=1.6;scheduled()}
assert.equal(writes,2,'media-clock observer never adapts speed');
state.page=6;state.audioPage=6;state.audioSources=[B];assert.equal(api.hasClockSource(audio),false,'stale prior source');
audio.src=B;audio.currentSrc=B;assert.ok(api.hasClockSource(audio));
state.exactAyahAudio=true;state.exactAudioSources=[D];state.exactAudioSourceIndex=1;state.exactPlaybackToken=2;state.exactAyahSurah=2;state.exactAyah=28;audio.src=D;audio.currentSrc=D;assert.ok(api.hasClockSource(audio));
audio.src='blob:https://example.invalid/verified';audio.currentSrc=audio.src;assert.equal(api.hasClockSource(audio),false,'unverified blob rejected');state.p424ClockSource={generation:state.generation,page:state.page,audioPage:state.audioPage,exact:true,index:1,requested:D,actual:audio.src,token:2,surah:2,ayah:28};assert.ok(api.hasClockSource(audio),'exact verified substitution');state.exactPlaybackToken=3;assert.equal(api.hasClockSource(audio),false,'stale blob token rejected');
state.running=false;flags['data-p212-tajwid-running']='1';colored={running:true,mode:'audio',page:5,sources:[A],sourceIndex:1,pending:false};assert.ok(api.hasClockSource(coloredAudio));
flags['data-p212-tajwid-running']='0';colored.running=false;legacy={running:true,engine:'audioPage',audioPage:5,source:A,audioSession:5};audio.src=A;audio.currentSrc=A;assert.ok(api.hasClockSource(audio));
legacy.running=false;assert.equal(api.isFollowMedia(audio),false);api.applyRate(audio,.75);assert.equal(writes,2,'unrelated audio untouched');
assert.equal(api.status().pageDurationLinked,false);
console.log('PASS migration / explicit voice / no silent clock reads / no adaptive observer writes / owned sources / unrelated audio');
