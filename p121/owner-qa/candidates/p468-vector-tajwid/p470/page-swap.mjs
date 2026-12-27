// Atomic preparation/commit: the existing view stays usable while a candidate
// is prepared. Cancellation is cooperative and every uncommitted resource
// is disposed once. Only the newest request may report errors or commit.
export function createPageSwap({make,prepare,commit,dispose,report}){
 let epoch=0,active=false;
 const disposeAll=rows=>{for(const row of rows)dispose(row)};
 return Object.freeze({
  begin(){active=true;return ++epoch},
  cancel(){active=false;return ++epoch},
  async show(pages){
   if(!active)return false;
   const mine=++epoch,rows=[],live=()=>active&&epoch===mine;
   let prepared=null,committed=false;
   try{
    // Sequential allocation preserves bounded WASM memory; avoid making the
    // second page if the user has already navigated away.
    for(const n of pages){
     const row=await make(n);rows.push(row);
     if(!live())return false;
    }
    prepared=await prepare(rows);
    if(!live())return false;
    // commit is synchronous and must only adopt a completely prepared batch.
    commit(rows,prepared);committed=true;return true;
   }catch(e){
    if(live())report(e);
    return false;
   }finally{
    if(!committed)disposeAll(rows);
    prepared?.cleanup?.();
   }
  },
  get active(){return active},
  get epoch(){return epoch}
 });
}
