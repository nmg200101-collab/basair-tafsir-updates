/* P226 isolated printed reader foundation. Opt-in only. No native reader mutations. */
(function(root){
 'use strict';
 if(root.__BASAIR_P226_PRINT_CORE__)return;
 // One original edition, independent visual palette catalog.
 const DEFAULT_THEME='green';
 const PALETTES=Object.freeze([
  {id:'green',label:'الأخضر الإسلامي',main:'#087b38',dark:'#064c2b',light:'#30a35f',gold:'#c5a04d',hue:85,tint:true},
  {id:'blue',label:'الأزرق الملكي',main:'#185b9c',dark:'#103b71',light:'#438bc4',gold:'#c5a04d',hue:190,tint:true},
  {id:'brown',label:'البني التراثي',main:'#81512e',dark:'#51301a',light:'#b38655',gold:'#c5a04d',hue:0,tint:false}
 ].map(Object.freeze));
 const THEMES=Object.freeze(PALETTES.map(p=>p.id));
 const palette=id=>PALETTES.find(p=>p.id===id)||null;
 const normalizeTheme=id=>palette(id)?.id||DEFAULT_THEME;
 const MULTI=new Set([106,221,235,255,267,293,312,359,385,396,404,434,440,458,467,489,502,515,520,523,528,531,534,537,545,551,554,564,566,568,570,575,577,578,580,583,587,589,591,592,594,595,596,597,598,599,600,601,602,603,604]);
 const valid=p=>Number.isInteger(p)&&p>=1&&p<=604;
 const kind=p=>{if(!valid(p))throw Error('invalid page');return p<=2?'opening':MULTI.has(p)?'multi':'standard'};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function create({resolvePage,loadPage,view,initialTheme=DEFAULT_THEME,now=()=>performance.now(),schedule=f=>setTimeout(f,50),cancel=clearTimeout,onChange=()=>{}}){
  if(typeof resolvePage!=='function'||typeof loadPage!=='function'||!view)throw Error('reader ports required');
  let generation=0,timer=null,alive=false,state={page:1,theme:normalizeTheme(initialTheme),zoom:100,phase:'closed',mode:'manual',progress:0,error:''};
  let last=0,ppm=0.5,nextPromise=null,nextData=null,manualUntil=0,manualPending=false;
  const snapshot=()=>({...state});
  function emit(){onChange(snapshot())}
  function clearTimer(){if(timer!==null)cancel(timer);timer=null}
  async function get(page,token){
   const src=await resolvePage(page);
   if(token!==generation||!alive)return null;
   if(typeof src!=='string'||!src)throw Error('page source unavailable');
   const data=await loadPage(src,page);
   if(token!==generation||!alive)return null;
   if(!data)throw Error('image not decoded');
   return {page,kind:kind(page),data};
  }
  function preload(token){
   nextPromise=null;nextData=null;
   if(state.page===604||!alive)return;
   const p=state.page+1;
   nextPromise=get(p,token).then(item=>{
    if(item&&alive&&generation===token&&state.page===p-1){nextData=item;view.append(item)}
    return item;
   }).catch(()=>null);
  }
  async function open(page){
   if(!valid(page))return false;
   const token=++generation;alive=true;clearTimer();nextData=nextPromise=null;manualUntil=0;manualPending=false;
   state={...state,page,phase:'loading',mode:'manual',progress:0,error:''};view.clear();emit();
   try{
    const item=await get(page,token);if(!item)return false;
    view.replace(item);view.setTheme(state.theme);view.setZoom(state.zoom);view.scroll(0);
    state.phase='ready';emit();preload(token);return true;
   }catch(e){if(token===generation&&alive){state.phase='error';state.error=String(e);emit()}return false}
  }
  async function advance(){
   if(!alive||state.mode==='audio'||state.page>=604||!['ready','running','paused'].includes(state.phase))return false;
   const token=generation,p=state.page+1,wasRunning=state.phase==='running',wasPaused=state.phase==='paused';
   clearTimer();
   if(!nextData&&nextPromise)await nextPromise;
   if(!alive||token!==generation||state.page!==p-1)return false;
   if(wasRunning&&state.phase!=='running')return false;
   if(!nextData){
    const ok=await open(p);
    if(ok&&wasRunning)startSilent(ppm);
    if(ok&&wasPaused){state.mode='silent';state.phase='paused';emit()}
    return ok;
   }
   const item=nextData;
   ++generation;nextData=nextPromise=null;
   view.replace(item);view.scroll(0);
   state.page=p;state.progress=0;state.phase=wasRunning?'running':wasPaused?'paused':'ready';state.error='';last=now();emit();preload(generation);
   if(wasRunning)queue();return true;
  }
  function queue(){clearTimer();if(alive&&state.phase==='running')timer=schedule(tick)}
  function tick(){
   timer=null;if(!alive||state.phase!=='running')return;
   const t=now(),delta=clamp(t-last,0,250);last=t;
   if(t<manualUntil){queue();return}
   state.progress=clamp(state.progress+delta*ppm/60000,0,1);
   view.scroll(state.progress);emit();
   if(state.progress>=1){
    if(state.page===604){state.phase='ready';state.mode='manual';emit();return}
    advance().catch(e=>{state.phase='error';state.error=String(e);emit()});return
   }
   queue();
  }
  function startSilent(speed=0.5){
   if(!alive||state.mode==='audio'||!['ready','paused'].includes(state.phase)||!Number.isFinite(speed)||speed<.25||speed>3)return false;
   ppm=speed;state.mode='silent';state.phase='running';last=now();emit();queue();return true
  }
  // External recording clock owns audio progress; no silent timer may run.
  function beginAudio(){
   if(!alive||state.phase!=='ready')return false;
   clearTimer();state.mode='audio';state.phase='running';state.progress=0;state.error='';manualUntil=0;view.scroll(0);emit();return true
  }
  function audioProgress(page,value,scroll=true){
   if(!alive||state.mode!=='audio'||state.phase!=='running'||state.page!==page||!Number.isFinite(value))return false;
   state.progress=clamp(value,0,1);
   if(scroll&&now()>=manualUntil)view.scroll(state.progress);
   emit();return true
  }
  function audioFocus(target){if(!alive||state.mode!=='audio'||state.page!==target?.page||typeof view.focus!=='function')return false;return view.focus(target)!==false}
  function audioPause(){if(state.mode!=='audio'||state.phase!=='running')return false;state.phase='paused';emit();return true}
  function audioResume(){if(state.mode!=='audio'||state.phase!=='paused')return false;state.phase='running';emit();return true}
  function audioEnd(error=''){
   if(!alive||state.mode!=='audio')return false;
   clearTimer();state.mode='manual';state.phase=error?'error':'ready';state.error=String(error||'');emit();return true
  }
  function pause(){if(state.mode==='audio'||state.phase!=='running')return false;clearTimer();state.phase='paused';emit();return true}
  function resume(){return state.mode==='silent'&&state.phase==='paused'&&startSilent(ppm)}
  function stop(){if(!alive||state.mode==='audio'||!['running','paused'].includes(state.phase))return false;clearTimer();state.phase='ready';state.mode='manual';emit();return true}
  function setTheme(theme){if(!THEMES.includes(theme))return false;state.theme=theme;view.setTheme(theme);emit();return true}
  function setZoom(zoom){if(!Number.isFinite(zoom)||zoom<100||zoom>200)return false;state.zoom=zoom;view.setZoom(zoom);emit();return true}
  function manual(progress){if(!alive||!Number.isFinite(progress))return false;state.progress=clamp(progress,0,1);manualUntil=now()+600;emit();return true}
  // A user swipe into an already decoded next page promotes it to the current
  // page without a new fetch, keeping its page number and follow state in sync.
  async function manualCross(){
   if(manualPending||!alive||state.mode==='audio'||state.page>=604||!nextData||!['ready','running','paused'].includes(state.phase))return false;
   const token=generation;manualPending=true;
   try{return await advance()}finally{if(token===generation||token+1===generation)manualPending=false}
  }
  function close(){++generation;manualPending=false;alive=false;clearTimer();nextData=nextPromise=null;view.clear();state.phase='closed';state.mode='manual';emit();return true}
  return Object.freeze({open,advance,startSilent,beginAudio,audioProgress,audioFocus,audioPause,audioResume,audioEnd,pause,resume,stop,setTheme,setZoom,manual,manualCross,close,status:snapshot})
 }
 root.__BASAIR_P226_PRINT_CORE__=Object.freeze({version:226,create,kind,valid,themes:THEMES,palettes:PALETTES,palette,normalizeTheme,defaultTheme:DEFAULT_THEME,multiPages:Object.freeze([...MULTI])});
})(typeof window!=='undefined'?window:globalThis);
