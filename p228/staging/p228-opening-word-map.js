/* P228 manually traced candidate word boxes. Source: exact 843x1140 pinned
 * opening JPEGs, inspected at 2x crop (180,375,663,760). Not yet visually
 * validated per-word on actual WebView. Never replaces text or verse IDs.
 * Reject rather than guess if native word metadata/count/order differs. */
(function(w){
 'use strict';
 const lines={"1":[[1,14,132,[711,595,530,442,315],"بسم الله الرحمن الرحيم"],[2,132,234,[790,632,571,445,236],"الحمد لله رب العالمين"],[3,234,334,[879,736,576],"الرحمن الرحيم"],[4,234,334,[510,353,280,149],"مالك يوم الدين"],[5,334,440,[879,770,638,514,298],"إياك نعبد وإياك نستعين"],[6,334,440,[236,78],"اهدنا"],[6,440,546,[860,718,520],"الصراط المستقيم"],[7,440,546,[455,337,237,100],"صراط الذين أنعمت"],[7,546,658,[783,665,575,330,182],"عليهم غير المغضوب عليهم"],[7,658,764,[655,589,370],"ولا الضالين"]],"2":[[1,132,234,[795,733],"الم"],[2,132,234,[672,584,432,389,330,269,175],"ذلك الكتاب لا ريب فيه هدى"],[2,234,334,[872,739],"للمتقين"],[3,234,334,[671,584,470,355,215,92],"الذين يؤمنون بالغيب ويقيمون الصلاة"],[3,334,440,[886,790,659,524],"ومما رزقناهم ينفقون"],[4,334,440,[456,347,224,146,77],"والذين يؤمنون بما أنزل"],[4,440,546,[864,776,714,646,575,479,334,274,150],"إليك وما أنزل من قبلك وبالآخرة هم يوقنون"],[5,546,658,[785,665,610,505,443,329,181],"أولئك على هدى من ربهم وأولئك"],[5,658,764,[661,600,365],"هم المفلحون"]]};
 const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s/g,'');
 function records(page,profile='reference'){
  const f=w.__BASAIR_P228_HIT_MAP__?.profiles?.[profile];if(!f||!Object.prototype.hasOwnProperty.call(lines,page))return null;
  const out=[],count={};
  for(const [a,y0,y1,xs,words] of lines[page]){
   const ws=words.split(' ');if(xs.length!==ws.length+1)return null;
   for(let i=0;i<ws.length;i++){const x=180+xs[i+1]/2,r=180+xs[i]/2,y=375+y0/2,b=375+y1/2;count[a]=(count[a]||0)+1;
    out.push({s:Number(page),a,position:count[a],expected:ws[i],left:(x*f.sx+f.tx)/843*100,top:(y*f.sy+f.ty)/1140*100,width:(r-x)*f.sx/843*100,height:(b-y)*f.sy/1140*100})
   }
  }return out;
 }
 function match(page,profile,layer){
  const r=records(page,profile);if(!r||!layer?.querySelectorAll)return null;
  const native=Array.from(layer.querySelectorAll('.quranWord[data-word][data-s][data-selectayah][data-wordpos]')),keys=new Map();
  for(const n of native){const k=[n.dataset.s,n.dataset.selectayah,n.dataset.wordpos].join(':');if(keys.has(k))return null;keys.set(k,n)}
  if(keys.size!==r.length)return null;
  const out=[];
  for(const m of r){const n=keys.get([m.s,m.a,m.position].join(':'));if(!n||norm(n.dataset.word)!==norm(m.expected))return null;out.push({node:n,rect:m})}
  return out;
 }
 w.__BASAIR_P228_WORD_MAP__=Object.freeze({records,match});
})(window);
