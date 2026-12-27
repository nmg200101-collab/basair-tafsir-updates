// Keep the requested page independent of the last visible (committed) page.
// Rotation reissues the latest intent, even during the very first open.
export function createNavigationIntent({render,committed,min=1,max=604}){
 let wanted=0,serial=0;
 const valid=n=>Number.isInteger(n)&&n>=min&&n<=max;
 async function request(n){
  if(!valid(n))throw new RangeError('page out of range');
  const token=++serial;wanted=n;
  try{return !!await render(n)}finally{
   if(token===serial){const page=committed();wanted=valid(page)?page:0}
  }
 }
 return Object.freeze({request,
  step(delta){const n=wanted||committed();if(!valid(n)||!Number.isInteger(delta)||!valid(n+delta))return Promise.resolve(false);return request(n+delta)},
  reorient(){const n=wanted||committed();return valid(n)?request(n):Promise.resolve(false)},
  reset(){++serial;wanted=0},get target(){return wanted||committed()}});
}
