import {entryAnchor} from '../p475/default-policy.mjs';
// Route by canonical ayah, not numeric equality of page numbers.
export function audioAnchor(index,page){
 const a=entryAnchor(index,page,'vectorToNative'),key=index?.vectorFirst?.[page],nativeFirst=a&&index.legacyFirst?.[a.page];
 if(!a||!key||!nativeFirst||key.split(':')[2]!=='1')return null;
 const [s,v]=key.split(':').map(Number),canon=s+':'+v;
 if(a.key.split(':').slice(0,2).join(':')!==canon)return null;
 return Object.freeze({vector:page,page:a.page,s,a:v,exact:nativeFirst.split(':').slice(0,2).join(':')!==canon});
}
export function createAudioIntent(){
 let pending=null,serial=0;
 return {
  arm(target){if(!target||![target.page,target.s,target.a].every(Number.isSafeInteger)||target.page<1||target.page>604||target.s<1||target.s>114||target.a<1||typeof target.exact!=='boolean')throw Error('invalid audio anchor');const id=++serial;pending=Object.freeze({...target,id});return id},
  consume(mode){const x=pending;pending=null;return mode==='audio'?x:null},
  clear(){pending=null;serial++},status:()=>({armed:!!pending})
 };
}
export function startDecision({target,page,ready,route,special,repeat,hook}){
 if(!target)return 'unmapped';
 if(!hook)return 'hook-unavailable';
 if(!['digital','printed'].includes(route))return 'route-unavailable';
 if(target.exact&&(special||repeat?.mode!=='page'||repeat?.count!==1||repeat?.infinite))return 'unsupported-exact';
 if(page!==target.page||!ready)return 'prepare';
 return 'start';
}
