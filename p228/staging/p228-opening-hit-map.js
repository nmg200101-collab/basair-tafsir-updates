/* P228 — image-space ayah mapping candidate, manually traced against exact
 * pinned original opening JPEGs. Not a word map; not automatically mounted.
 * Coordinates [ayah,left,top,right,bottom] are source pixels, not digital rows.
 * The reference-PNG composition transform must match its actual crop/resize. */
(function(w){
 'use strict';
 const W=843,H=1140,rows={"1":[[1,309,389,539,441],[2,263,441,580,492],[3,438,492,625,542],[4,221,492,438,542],[5,300,542,625,595],[6,216,542,300,595],[6,410,595,620,648],[7,230,595,410,648],[7,257,648,585,704],[7,330,704,523,757]],"2":[[1,518,441,582,492],[2,263,441,518,492],[2,520,492,621,542],[3,223,492,520,542],[3,410,542,626,595],[4,216,542,410,595],[4,224,595,622,648],[5,262,648,584,704],[5,328,704,523,757]]};
 const pins={1:'d74878bf53a618d70bb770730df87acdde24025d',2:'7f1fabab86348840d7c813714891d846b0f7109e'};
 const profiles=Object.freeze({
  original:{sx:1,sy:1,tx:0,ty:0},
  reference:{sx:724/483,sy:724/483,tx:59-180*724/483,ty:220-330*724/483},
  svgProof:{sx:1.39,sy:1.39,tx:-164.4,ty:-182.9}
 });
 function map(page,profile){
  if(!Object.prototype.hasOwnProperty.call(rows,page)||!Object.prototype.hasOwnProperty.call(profiles,profile))return null;
  const f=profiles[profile];
  return rows[page].map(([a,x,y,r,b])=>({s:Number(page),a,left:(x*f.sx+f.tx)/W*100,top:(y*f.sy+f.ty)/H*100,width:(r-x)*f.sx/W*100,height:(b-y)*f.sy/H*100}));
 }
 function prepare(page,profile,layer){
  if(!layer||!layer.querySelectorAll)return null;
  const mapped=map(page,profile);if(!mapped)return null;
  const native=Array.from(layer.querySelectorAll('.ayahHit[data-s][data-selectayah][data-g]'));
  const identity=new Map();
  for(const n of native){const s=Number(n.dataset.s),a=Number(n.dataset.selectayah),g=Number(n.dataset.g);if(s!==Number(page)||!Number.isInteger(a)||!Number.isInteger(g)||g<1)return null;if(identity.has(a)&&Number(identity.get(a).dataset.g)!==g)return null;identity.set(a,n)}
  const expected=Number(page)===1?7:5;if(identity.size!==expected||Array.from({length:expected},(_,i)=>i+1).some(a=>!identity.has(a)))return null;
  // Build a detached candidate. Native delegate selects data-s/a/g.
  // Never modify live nodes until image geometry, words and interactions pass.
  const clone=layer.cloneNode(false);
  for(const rect of mapped){const n=identity.get(rect.a).cloneNode(false);n.style.left=rect.left.toFixed(5)+'%';n.style.top=rect.top.toFixed(5)+'%';n.style.width=rect.width.toFixed(5)+'%';n.style.height=rect.height.toFixed(5)+'%';clone.appendChild(n)}
  return clone;
 }
 w.__BASAIR_P228_HIT_MAP__=Object.freeze({map,prepare,pins:Object.freeze(pins),profiles});
})(window);
