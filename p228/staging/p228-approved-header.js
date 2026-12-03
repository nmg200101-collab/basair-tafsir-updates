/* P228 approved green/gold header, three palette variants.
 * Counts: verified Basair Muyassar package manifest blob 7dc490fc41b3ec0f922fdea1df1af1c33cbce1ce.
 * Decoration-only candidate: preserves page geometry, text pixels and native UI.
 * Ordinary page profile is approved for exact source page 3 only, not all 604.
 * No automatic activation until image/source and interaction acceptance. */
(function(w){
 'use strict';
 const counts=Object.freeze([7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6]);
 const colors=Object.freeze({green:['#07563b','#0b754d'],blue:['#173d62','#265a83'],brown:['#62422d','#88613e']});
 const digits=n=>String(n).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[Number(c)]);
 const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 function info(n,title){if(!Number.isInteger(n)||n<1||n>114||typeof title!=='string'||!title.trim()||title.length>70||!/^[\u0600-\u06ff\s]+$/.test(title))return null;
  const clean=title.trim().replace(/^سورة\s+/,'');return {number:n,title:'سورة '+clean,verses:counts[n-1]};}
 function header(n,title,palette='green',id='p228head'){
  const m=info(n,title);if(!m||!Object.prototype.hasOwnProperty.call(colors,palette)||!/^[a-zA-Z][\w-]*$/.test(id))return null;
  const [ink,accent]=colors[palette];
  const badge=(x,label,value)=>'<g transform="translate('+x+' 40)"><circle r="33" fill="#fff9e7" stroke="#8c5b19" stroke-width="3"/><circle r="28.5" fill="'+accent+'" stroke="#e4bd5d" stroke-width="2"/><text y="-4" text-anchor="middle" fill="#fffdf5" font-size="15" font-family="serif">'+label+'</text><text y="17" text-anchor="middle" fill="#fffdf5" font-size="20" font-family="serif">'+digits(value)+'</text></g>';
  const star=(x,y)=>'<g transform="translate('+x+' '+y+')"><path d="M0 -20 5 -9 14 -14 9 -5 20 0 9 5 14 14 5 9 0 20 -5 9 -14 14 -9 5 -20 0 -9 -5 -14 -14 -5 -9Z" fill="#fff6dc" stroke="#cf9a34" stroke-width="2"/><path d="M0 -9 3 -3 9 0 3 3 0 9 -3 3 -9 0 -3 -3Z" fill="#d9aa4d"/></g>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 807 80" role="img" aria-label="'+esc(m.title+'، ترتيبها '+digits(n)+'، آياتها '+digits(m.verses))+'"><defs><pattern id="'+id+'vine" width="94" height="80" patternUnits="userSpaceOnUse"><path d="M-10 40 Q20 6 47 40 Q74 74 104 40 M-10 40 Q20 74 47 40 Q74 6 104 40" fill="none" stroke="#d7af51" stroke-width="2.8"/><path d="M20 19Q30 5 40 19Q25 28 20 19M74 61Q64 75 54 61Q69 52 74 61" fill="#d7af51"/></pattern></defs><rect x="1" y="1" width="805" height="78" rx="2" fill="'+ink+'" stroke="#c79b43" stroke-width="2"/><rect x="6" y="6" width="795" height="68" fill="url(#'+id+'vine)" stroke="#f6e4a9" stroke-width="1.4"/>'+star(48,40)+star(759,40)+'<path d="M226 9 H581 Q603 9 615 23 L642 40 615 57 Q603 71 581 71 H226 Q204 71 192 57 L165 40 192 23 Q204 9 226 9Z" fill="#fffdf2" stroke="#805719" stroke-width="5"/><path d="M226 9 H581 Q603 9 615 23 L642 40 615 57 Q603 71 581 71 H226 Q204 71 192 57 L165 40 192 23 Q204 9 226 9Z" fill="none" stroke="#e4b957" stroke-width="2.4"/><text x="403.5" y="49" text-anchor="middle" direction="rtl" fill="#211b14" font-family="serif" font-size="'+(m.title.length>23?24:32)+'">'+esc(m.title)+'</text>'+badge(119,'آياتها',m.verses)+badge(688,'ترتيبها',m.number)+'</svg>';
 }
 // Only a verified exact raster may use this ordinary-page border. No crop,
 // scaling, alteration of central image pixels or change of native hit areas.
 const page3=Object.freeze({page:3,width:807,height:1205,gitBlob:'8382eee9e997d5d8b2b097812907fb302fae652c',size:307100,protected:{x:60,y:62,width:687,height:1082}});
 function ordinaryFrame(palette='green',id='p228frame'){
  if(!Object.prototype.hasOwnProperty.call(colors,palette)||!/^[a-zA-Z][\w-]*$/.test(id))return null;
  const [ink]=colors[palette];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 807 1205"><defs><mask id="'+id+'hole"><rect width="807" height="1205" fill="white"/><rect x="60" y="62" width="687" height="1082" fill="black"/></mask></defs><g mask="url(#'+id+'hole)"><rect width="807" height="1205" fill="'+ink+'"/><rect x="4" y="4" width="799" height="1197" fill="none" stroke="#d6ac55" stroke-width="3"/><rect x="11" y="11" width="785" height="1183" fill="none" stroke="#fff4cb" stroke-width="2"/><rect x="19" y="19" width="769" height="1167" fill="none" stroke="#d6ac55" stroke-width="3"/><rect x="57" y="59" width="693" height="1088" fill="none" stroke="#d6ac55" stroke-width="3"/></g></svg>';
 }
 w.__BASAIR_P228_APPROVED_HEADER__=Object.freeze({info,header,ordinaryFrame,page3,counts});
})(window);
