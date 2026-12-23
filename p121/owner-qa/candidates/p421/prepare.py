from pathlib import Path
import json,base64,hashlib,re,shutil
D=Path('p421');src=D/'base/assets/www';out=D/'web';out.mkdir(exist_ok=True)
def replace(s,a,b):
 assert s.count(a)==1,(s.count(a),a[:150]);return s.replace(a,b)
for p in src.iterdir():
 if p.name in ('index.html','tilawa-arkani-nav-header-final-lock-b255.js','p121','home-ux-v2.js'):continue
 q=out/p.name
 if not q.exists():q.symlink_to(p.resolve(),target_is_directory=p.is_dir())
(out/'p121').mkdir(exist_ok=True)
for p in (src/'p121').iterdir():
 if p.name in ('factory-seq238-data.js','universal-updates.js'):continue
 q=out/'p121'/p.name
 if not q.exists():q.symlink_to(p.resolve(),target_is_directory=p.is_dir())
env=json.loads((D/'manifest280.json').read_text());assert env['sequence']==280
module=env['modules'][0];assert module['version']==397
assets=module['assets'];candidates={}
basePath='modules/tilawa/p420/p371-audio-page-time.js'
s=(D/'serve'/basePath).read_text()
s=replace(s,"/* Page-time target for ordinary reciters; only the audible media clock drives follow.\n * Keep each transport and its verified clock; adjust playback rate only. */","/* P421: one page-time authority integrated into the original reader.\n * No overriding native media accessors, no play() wrapper, no synthetic page-clock. */")
s=replace(s,"let mode='target',lease=null,busy=false,last='',timer=0,pageClock=null,probe=null,attempt=null,plan=null;","let mode='target',busy=false,last='',timer=0,pageClock=null,probe=null,attempt=null,plan=null;")
s=replace(s,"const wholePageDurations=new Map(); let clock=null,observedRate=null,mismatch=0,rateWrites=0;","const wholePageDurations=new Map(); let clock=null,observedRate=null,mismatch=0,rateWrites=0,lastRepair=0;")
# no special synthetic speed: retain the earlier transport's explicit rate
s=replace(s,"  const k=planKey();if(!k){plan=null;return null}","  const {s}=transport(),k=planKey();if(!k||s?.specialReciter){plan=null;return null}")
# inner block previously declares s again, scoped inside if
start=s.index(' function applyRate(');end=s.index(' function observeClock(',start)
s=s[:start]+''' // The sole rate selector shared by the original native reader and colored route.
 function targetFor(a){
  const {s,el}=transport();
  if(mode!=='target'||!s||a!==el||s.specialReciter)return null;
  return pace(a);
 }
 function applyRate(a,fallback,force=false){
  if(!a)return null;
  const target=targetFor(a),rate=target??Number(fallback);
  if(!Number.isFinite(rate)||rate<=0)return null;
  try{if('preservesPitch' in a)a.preservesPitch=true;if('webkitPreservesPitch' in a)a.webkitPreservesPitch=true}catch(_){}
  try{if(force||Math.abs(Number(a.defaultPlaybackRate)-rate)>.0001)a.defaultPlaybackRate=rate}catch(_){}
  try{if(force||Math.abs(Number(a.playbackRate)-rate)>.0001){a.playbackRate=rate;rateWrites++}}catch(_){}
  return Number(a.playbackRate)||rate;
 }
 function effectiveTargetMs(a){
  const target=targetFor(a);return target>0&&plan?.natural>0?plan.natural*1000/target:null;
 }
'''+s[end:]
s=replace(s,"   applyRate(a,desired,lease?.el===a?lease.base:null,lease?.el===a?lease.defaultBase:null,true);","   if(now-lastRepair>4000){lastRepair=now;applyRate(a,desired,true)}")
# view special clock returns reason special-reciter (consistent with old audio route, untouched)
a=s.index("  if(s.specialReciter){",s.index(" function view("));b=s.index("  const exact=",a)
s=s[:a]+"  if(s.specialReciter)return {requestedMs,reason:'special-reciter',natural:0};\n"+s[b:]
# Delete entire lease / accessor / play monkey patches; native controller actually owns playback now.
a=s.index(' function drop(){');b=s.index(' function reconcile(){',a);s=s[:a]+s[b:]
s=replace(s,"  attach();resolvePageDuration();","  resolvePageDuration();")
s=replace(s,"   if(desired!==null)try{const q=lease?.el===el?lease:null;applyRate(el,desired,q?.base,q?.defaultBase);observeClock(el,desired)}catch(_){}","   if(desired!==null)try{applyRate(el,desired);observeClock(el,desired)}catch(_){}")
s=replace(s,"  attach();\n  if(next==='target')","  if(next==='target')")
s=replace(s,"   try{a.defaultPlaybackRate=voice();a.playbackRate=voice()}catch(_){}","   try{applyRate(a,voice())}catch(_){}")
# no attach or drop on pagehide
s=replace(s,"stopProbe();cancelPreflight();drop()","stopProbe();cancelPreflight()")
s=replace(s,"{status,setMode,primePageDuration,minRate:MIN,maxRate:MAX}","{status,setMode,primePageDuration,targetFor,applyRate,effectiveTargetMs,minRate:MIN,maxRate:MAX}")
assert 'Object.defineProperty' not in s and 'lease?' not in s and 'originalPlay' not in s

# Preserve the last verified rate during adjacent same-reciter page handoff,
# until the new page's true duration is known. Prepare only the immediate
# successor once, never invent a duration or falsely mark it ready.
s=replace(s,"rateWrites=0,lastRepair=0;","rateWrites=0,lastRepair=0,continuity=null,nextWarm='';")
s=replace(s," function primePageDuration(){\n  if(mode!=='target')return;\n  const p=selectedPage(),k=readerKey();"," function primePageDuration(pageOverride){\n  if(mode!=='target')return;\n  const p=isPage(pageOverride)?pageOverride:selectedPage(),k=readerKey();")
s=replace(s,"  return limit(plan.natural*1000/t.requestedMs,MIN,MAX);","  const chosen=limit(plan.natural*1000/t.requestedMs,MIN,MAX),page=Number(s?.page);\n  if(isPage(page))continuity={page,reciter:readerKey(),requestedMs:t.requestedMs,rate:chosen};\n  return chosen;")
s=replace(s,"  return pace(a);","  const verified=pace(a);if(verified!==null)return verified;\n  const q=continuity,p=Number(s.page);return q&&q.reciter===readerKey()&&q.requestedMs===wantedMs()&&(p===q.page||p===q.page+1)?q.rate:null;")
s=replace(s,"   if(desired!==null)try{applyRate(el,desired);observeClock(el,desired)}catch(_){}","   const chosen=targetFor(el);\n   if(chosen!==null)try{applyRate(el,chosen);if(desired!==null)observeClock(el,desired)}catch(_){}\n   const session=transport().s,next=Number(session?.page)+1;\n   if(desired!==null&&session&&!session.paused&&Number(session.progress)>=.45&&isPage(next)&&!session.specialReciter&&!wholePageDurations.has(cacheKey(next,readerKey()))&&nextWarm!==cacheKey(next,readerKey())){nextWarm=cacheKey(next,readerKey());primePageDuration(next)}")
s=replace(s,"if(!transport().s){plan=null;clock=null;observedRate=null;mismatch=0}","if(!transport().s){plan=null;continuity=null;nextWarm='';clock=null;observedRate=null;mismatch=0}")
s=replace(s,"if(next==='voice'){plan=null;clock=null;","if(next==='voice'){plan=null;continuity=null;clock=null;")
candidates[basePath]=s
# Configure original reader: direct choice, never change user manual preference. Own actual write once.
f=src/'tilawa-arkani-nav-header-final-lock-b255.js';r=f.read_text()
r=replace(r,"  function selectedAudioMultiplier() {\n    var x = E('sequenceAudioRateV174'), v = Number(x && x.value);","  function selectedAudioMultiplier() {\n    var target = w.__BASAIR_P371_AUDIO_PAGE_TIME__?.targetFor?.(audioEl());\n    if (Number.isFinite(target)&&target>0) return target;\n    var x = E('sequenceAudioRateV174'), v = Number(x && x.value);")
r=replace(r,"  function effectiveAudioTargetMs() { return selectedDurationMs() / selectedAudioMultiplier(); }","  function effectiveAudioTargetMs() { var target=w.__BASAIR_P371_AUDIO_PAGE_TIME__?.effectiveTargetMs?.(audioEl()); return target>0?target:selectedDurationMs()/selectedAudioMultiplier(); }")
r=replace(r,"    try { a.playbackRate = rate; } catch (e) {}\n    state.audioPlaybackRate", "    try { var timing=w.__BASAIR_P371_AUDIO_PAGE_TIME__; if(timing?.applyRate) timing.applyRate(a,rate); else if(Math.abs(a.playbackRate-rate)>.0001) a.playbackRate=rate; } catch (e) {}\n    state.audioPlaybackRate")
(out/f.name).write_text(r)
# Old v174 metadata/canplay callback must select exactly same target, not reset clip speed.
h=(src/'index.html').read_text()
h=replace(h,"function v174AudioRate(){\n var x=el('sequenceAudioRateV174')","function v174AudioRate(){\n var target=window.__BASAIR_P371_AUDIO_PAGE_TIME__?.targetFor?.(el('tilawaAudio'));if(Number.isFinite(target)&&target>0)return target;\n var x=el('sequenceAudioRateV174')")
h=replace(h,"el('tilawaAudio').playbackRate=playbackRate;syncOverlaySpeed();","var audio=el('tilawaAudio'),timing=window.__BASAIR_P371_AUDIO_PAGE_TIME__;if(timing?.targetFor?.(audio)>0)timing.applyRate(audio,playbackRate);else audio.playbackRate=playbackRate;syncOverlaySpeed();")
h=replace(h,"if(typeof window.v174AudioRate==='function')a.playbackRate=window.v174AudioRate()","if(typeof window.v174AudioRate==='function'){var rate=window.v174AudioRate(),timing=window.__BASAIR_P371_AUDIO_PAGE_TIME__;if(timing?.targetFor?.(a)>0)timing.applyRate(a,rate);else if(Math.abs(a.playbackRate-rate)>.0001)a.playbackRate=rate}")
(out/'index.html').write_text(h)
# colored dedicated player owner starts/resumes via direct shared rate; not redefine media properties
color='modules/tilawa/p252-tajwid-routes.js';c=(D/'serve'/color).read_text()
c=replace(c,"      a.playbackRate=clamp(rate,.75,1.75);result=a.play();","      var timing=w.__BASAIR_P371_AUDIO_PAGE_TIME__;if(timing?.applyRate)timing.applyRate(a,clamp(rate,.75,1.75));else a.playbackRate=clamp(rate,.75,1.75);result=a.play();")
c=replace(c,"if(a){var p;try{p=a.play()}catch(e){p=Promise.reject(e)}","if(a){var p;try{var timing=w.__BASAIR_P371_AUDIO_PAGE_TIME__;if(timing?.applyRate)timing.applyRate(a,Number(E('sequenceAudioRateV174')?.value)||1);p=a.play()}catch(e){p=Promise.reject(e)}")
candidates[color]=c
def digest(b):return hashlib.sha256(b).hexdigest()
data={};changed=[]
for a in assets:
 f=D/'serve'/a['path'];b=f.read_bytes();assert len(b)==a['size'] and digest(b)==a['sha256']
 if a['path'] in candidates:
  b=candidates.pop(a['path']).encode();old=a['path'];a.update(path='modules/tilawa/p421/'+f.name,size=len(b),sha256=digest(b))
  nf=D/'candidate'/a['path'];nf.parent.mkdir(parents=True,exist_ok=True);nf.write_bytes(b)
  changed.append((old,a['path']))
 data[a['path']]=base64.b64encode(b).decode()
assert not candidates and len(changed)==2;module['version']=398
factory={'sequence':281,'module':module}
(out/'p121/factory-seq238-data.js').write_text('window.__BASAIR_FACTORY_247__='+json.dumps(data,separators=(',',':'))+';')
u=(src/'p121/universal-updates.js').read_text();u,n=re.subn(r'var FACTORY=\{[^\n]*\};','var FACTORY='+json.dumps(factory,separators=(',',':'))+';',u);assert n==1
u=replace(u,'APP_VERSION = 713;','APP_VERSION = 714;');(out/'p121/universal-updates.js').write_text(u)
# home only version identity; preserve all V713 native files.
home=(src/'home-ux-v2.js').read_text()
assert "VERSION='1.0.0-v713',BUILD=713" in home
(out/'home-ux-v2.js').write_text(replace(home,"VERSION='1.0.0-v713',BUILD=713","VERSION='1.0.0-v714',BUILD=714"))
env.update(sequence=281,id='P421-SINGLE-AUDIO-RATE-OWNER',minAppVersion=714,title='محرك سرعة التلاوة الموحد',changeSummary='إصلاح سرعة الصوت في محرك التلاوة الأصلي دون تغيير التمرير أو العرض الأفقي')
for k in ('ownerApproval','issuedAt','expiresAt'):env.pop(k,None)
(D/'unsigned-manifest.json').write_text(json.dumps(env,ensure_ascii=False,indent=2)+'\n')
print('Candidate V714 from original signed V713; unchanged 88/90 signed OTA280 module assets, two direct integration JS modules plus original reader and legacy control hooks.')
for x in changed:print(x)
