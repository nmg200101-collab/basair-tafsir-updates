/* P228 V4 native metadata adapter. No layout changes or automatic mounting.
 * Consumes verified native page metadata, never guesses from selected verse.
 * Multi-surah page retains all original internal headings; header explicitly
 * indicates multiple surahs, not a misleading single-surah verse range. */
(function(w){
 'use strict';
 const integer=Number.isInteger,arabic=n=>String(n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[Number(c)]);
 function validate(m){
  if(!m||!integer(m.page)||m.page<1||m.page>604||!Array.isArray(m.surahs)||!m.surahs.length||!Array.isArray(m.ayahs)||!m.ayahs.length||!Array.isArray(m.range)||m.range.length!==2||typeof m.juzLabel!=='string'||!m.juzLabel.trim())return false;
  let last=0;
  for(const v of m.ayahs){
   if(!integer(v.s)||v.s<1||v.s>114||!integer(v.a)||v.a<1||!integer(v.g)||v.g<=last||v.g>6236||!integer(v.words)||v.words<1)return false;
   last=v.g;
  }
  if(m.range[0]!==m.ayahs[0].g||m.range[1]!==last)return false;
  const order=[...new Set(m.ayahs.map(v=>v.s))];
  if(order.length!==m.surahs.length)return false;
  return m.surahs.every((s,i)=>{
   const vs=m.ayahs.filter(v=>v.s===s.number);
   return s.number===order[i]&&typeof s.name==='string'&&s.name.trim()&&vs.length&&s.first===vs[0].a&&s.last===vs.at(-1).a
  });
 }
 function header(m){
  if(!validate(m))return null;
  const single=m.surahs.length===1,s=m.surahs[0],name=s.name.trim().replace(/^سورة\s+/,'');
  return Object.freeze({
   page:arabic(m.page),title:'سورة '+name+(single?'':' + '+arabic(m.surahs.length-1)),
   juz:m.juzLabel.trim(),verseLabel:single?'الآيات':'السور',
   verseValue:single?(s.first===s.last?arabic(s.first):arabic(s.first)+'–'+arabic(s.last)):arabic(m.surahs.length),
   detail:m.surahs.map(s=>({title:'سورة '+s.name.trim().replace(/^سورة\s+/,''),first:s.first,last:s.last})),
   preserveInternalHeadings:true
  });
 }
 function inventory(rows){
  if(!Array.isArray(rows)||rows.length!==604)return null;
  const byPage=new Map(),ayahs=new Set();
  for(const [i,m] of rows.entries()){
   if(m?.page!==i+1||!validate(m))return null;
   byPage.set(m.page,header(m));m.ayahs.forEach(v=>ayahs.add(v.g));
  }
  if(ayahs.size!==6236)return null;
  return byPage;
 }
 w.__BASAIR_P228_V4_METADATA__=Object.freeze({validate,header,inventory});
})(window);
