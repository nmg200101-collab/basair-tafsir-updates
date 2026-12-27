// A vector edition is a distinct reader route, not a TTF alias. Keep legacy
// preferences untouched; a verified release policy is required for real default.
export const COLORED='uthmani-colored-vector',LEGACY='native-font';
export function releaseReady(g){return g?.assetManifestVerified===true&&g?.deviceAcceptance===true&&g?.tajwidSpecialistAccepted===true&&g?.signedReleaseVerified===true}
export function decideEdition({release,assets,choice,legacyExplicit=false,qaTrial=false}={}){
 const available=assets===true&&(qaTrial===true||releaseReady(release));
 if(!available)return {first:LEGACY,selected:LEGACY,available:false,reason:'release-or-assets-not-ready'};
 if(choice===LEGACY||(!choice&&legacyExplicit))return {first:COLORED,selected:LEGACY,available:true,reason:'preserved-user-choice'};
 return {first:COLORED,selected:COLORED,available:true,reason:choice===COLORED?'explicit-colored':'default-colored'};
}
export function entryAnchor(index,page,direction='nativeToVector'){
 if(index?.schema!=='basair-vector-page-anchors-v1'||!['nativeToVector','vectorToNative'].includes(direction)||!Number.isInteger(page)||page<1||page>604)return null;
 const a=index[direction]?.[String(page)];if(!a||!Number.isInteger(a.page)||a.page<1||a.page>604||!/^\d{1,3}:\d{1,3}(:\d{1,3})?$/.test(a.key)||!['word','ayah'].includes(a.precision)||a.key.split(':').length!==(a.precision==='word'?3:2))return null;
 return Object.freeze({...a});
}
export function createEntryTransaction({open,close,visible,route,report}){let serial=0;return {cancel(){serial++},async enter(page){const token=++serial,a=route(page);if(!a){report('no verified anchor');return false}try{if(!visible())return false;const ok=await open(a.page);if(token!==serial)return false;if(!ok||!visible()){close();report('fallback to native reader');return false}return true}catch(e){if(token===serial){close();report('fallback to native reader')}return false}}}}
