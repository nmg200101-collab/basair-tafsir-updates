/* P228 opening artwork proof only. Never inject into live reader.
 * Uses complete protected windows from P226's pinned original images.
 * Native hit coordinate remapping + visual acceptance are release blockers. */
(function(w){
 'use strict';
 const colors=Object.freeze({green:['#07583c','#c9a050'],blue:['#173f65','#c4ac6c'],brown:['#65442e','#cfa56a']});
 let serial=0;
 const frame=(prefix,ink="#07583c",gold="#c9a050",inside="")=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 843 1140" role="img" aria-label="Opening page artwork proof"><defs><linearGradient id="${prefix}gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff2b8"/><stop offset=".43" stop-color="${gold}"/><stop offset=".7" stop-color="#815918"/><stop offset="1" stop-color="#f6d883"/></linearGradient><pattern id="${prefix}band" width="76" height="52" patternUnits="userSpaceOnUse"><path d="M-8 26 Q12-8 38 26 Q64 60 84 26 M-8 26 Q12 60 38 26 Q64-8 84 26" fill="none" stroke="${gold}" stroke-width="3.3"/><path d="M38 13 48 26 38 39 28 26Z" fill="#faf0d3" stroke="${gold}" stroke-width="2"/><path d="M2 26 Q14 12 20 26 Q14 40 2 26 M74 26 Q62 12 56 26 Q62 40 74 26" fill="${gold}"/></pattern>${rosette(prefix+"star")}<clipPath id="${prefix}title"><path d="${title}"/></clipPath><clipPath id="${prefix}verses"><path d="${verses}"/></clipPath></defs>
<rect width="843" height="1140" fill="${ink}"/>
<rect x="6" y="6" width="831" height="1128" rx="2" fill="none" stroke="url(#${prefix}gold)" stroke-width="9"/>
<rect x="18" y="18" width="807" height="1104" fill="none" stroke="#fcf0c7" stroke-width="3"/>
<rect x="27" y="27" width="789" height="1086" fill="none" stroke="${gold}" stroke-width="4"/>
<rect x="35" y="35" width="773" height="1070" fill="url(#${prefix}band)" stroke="#e9d48d" stroke-width="2"/>
<path d="M94 258 Q94 223 124 209 Q133 174 172 176 Q189 148 224 149 H619 Q654 148 671 176 Q710 174 719 209 Q749 223 749 258 V952 Q749 985 719 995 Q710 1032 671 1026 Q654 1053 619 1050 H224 Q189 1053 172 1026 Q133 1032 124 995 Q94 985 94 952Z" fill="#fffdf3" stroke="#855d20" stroke-width="12"/>
<path d="M94 258 Q94 223 124 209 Q133 174 172 176 Q189 148 224 149 H619 Q654 148 671 176 Q710 174 719 209 Q749 223 749 258 V952 Q749 985 719 995 Q710 1032 671 1026 Q654 1053 619 1050 H224 Q189 1053 172 1026 Q133 1032 124 995 Q94 985 94 952Z" fill="none" stroke="#f5d77d" stroke-width="5"/>
<path d="M167 93 Q205 93 228 65 Q266 74 290 55 H553 Q577 74 615 65 Q638 93 676 93 V161 Q638 161 615 190 Q577 181 553 200 H290 Q266 181 228 190 Q205 161 167 161Z" fill="#fffdf3" stroke="#825b20" stroke-width="9"/>
<path d="M167 93 Q205 93 228 65 Q266 74 290 55 H553 Q577 74 615 65 Q638 93 676 93 V161 Q638 161 615 190 Q577 181 553 200 H290 Q266 181 228 190 Q205 161 167 161Z" fill="none" stroke="#f8d77f" stroke-width="4"/>
${[[77,77],[766,77],[77,1063],[766,1063],[422,39],[422,1019]].map(([x,y])=>`<use xlink:href="#${prefix}star" transform="translate(${x} ${y})"/>`).join("")}
<g fill="none" stroke="#e4c16e" stroke-width="3.5" stroke-linecap="round">${[[85,163,1,1],[758,163,-1,1],[85,977,1,-1],[758,977,-1,-1]].map(([x,y,a,b])=>`<g transform="translate(${x} ${y}) scale(${a} ${b})"><path d="M0 0Q30-8 43-34Q57-55 83-44Q103-33 87-18Q71-7 65-21Q60-34 73-32M0 0Q14 28 3 58Q-6 82 12 95Q29 106 38 88Q40 73 28 72"/><path d="M15 13Q28 1 42 10Q45 28 26 33M37-20Q38-45 53-49Q67-34 52-23" fill="#c9a050"/></g>`).join("")}</g>
<path d="M324 1063 Q342 1042 365 1042 H478 Q501 1042 519 1063 Q501 1088 478 1088 H365 Q342 1088 324 1063Z" fill="#fffdf3" stroke="#825b20" stroke-width="8"/><path d="M324 1063 Q342 1042 365 1042 H478 Q501 1042 519 1063 Q501 1088 478 1088 H365 Q342 1088 324 1063Z" fill="none" stroke="#f8d77f" stroke-width="3"/>
${inside}</svg>`;
 const title="M401 121 L397 125 L393 129 L391 133 L390 137 L389 141 L387 145 L365 149 L359 153 L354 157 L351 161 L349 165 L347 169 L330 173 L322 177 L317 181 L313 185 L310 189 L309 193 L309 197 L309 201 L312 205 L328 209 L337 213 L343 217 L348 221 L353 225 L355 228 L486 228 L489 225 L494 221 L498 217 L505 213 L513 209 L525 205 L531 201 L531 197 L531 193 L531 189 L529 185 L525 181 L520 177 L513 173 L498 169 L493 165 L491 161 L488 157 L484 153 L476 149 L455 145 L454 141 L453 137 L451 133 L449 129 L445 125 L441 121 Z",verses="M410 333 L398 337 L391 341 L384 345 L329 349 L322 353 L317 357 L315 361 L314 365 L313 369 L310 373 L303 377 L302 381 L280 385 L271 389 L269 393 L265 397 L252 401 L249 405 L247 409 L245 413 L245 417 L245 421 L245 425 L245 429 L241 433 L241 437 L241 441 L233 445 L225 449 L219 453 L216 457 L216 461 L215 465 L212 469 L204 473 L203 477 L202 481 L201 485 L201 489 L201 493 L201 497 L201 501 L201 505 L205 509 L206 513 L206 517 L206 521 L205 525 L201 529 L197 533 L195 537 L192 541 L192 545 L192 549 L192 553 L192 557 L188 561 L187 565 L187 569 L187 573 L187 577 L192 581 L192 585 L192 589 L192 593 L192 597 L194 601 L197 605 L200 609 L204 613 L206 617 L206 621 L206 625 L206 629 L202 633 L201 637 L201 641 L201 645 L201 649 L201 653 L202 657 L203 661 L204 665 L210 669 L214 673 L216 677 L216 681 L219 685 L223 689 L231 693 L241 697 L241 701 L241 705 L245 709 L245 713 L245 717 L245 721 L247 725 L247 729 L250 733 L252 737 L264 741 L269 745 L271 749 L276 753 L301 757 L303 761 L308 765 L313 769 L314 773 L315 777 L315 781 L322 785 L327 789 L348 793 L389 797 L395 801 L408 805 L413 807 L430 807 L435 805 L447 801 L455 797 L495 793 L516 789 L521 785 L528 781 L528 777 L529 773 L530 769 L535 765 L541 761 L541 757 L566 753 L572 749 L575 745 L579 741 L591 737 L594 733 L597 729 L598 725 L598 721 L598 717 L598 713 L598 709 L602 705 L602 701 L602 697 L611 693 L619 689 L625 685 L627 681 L627 677 L629 673 L632 669 L639 665 L640 661 L641 657 L642 653 L642 649 L642 645 L642 641 L642 637 L641 633 L637 629 L637 625 L637 621 L637 617 L639 613 L643 609 L646 605 L649 601 L651 597 L651 593 L651 589 L651 585 L651 581 L656 577 L656 573 L656 569 L656 565 L655 561 L651 557 L651 553 L651 549 L651 545 L651 541 L649 537 L646 533 L643 529 L638 525 L637 521 L637 517 L637 513 L638 509 L642 505 L642 501 L642 497 L642 493 L642 489 L642 485 L641 481 L639 477 L639 473 L631 469 L628 465 L627 461 L627 457 L623 453 L617 449 L609 445 L602 441 L602 437 L601 433 L598 429 L598 425 L598 421 L598 417 L598 413 L596 409 L594 405 L591 401 L578 397 L574 393 L572 389 L563 385 L541 381 L540 377 L533 373 L530 369 L528 365 L528 361 L527 357 L521 353 L498 349 L458 345 L453 341 L444 337 L432 333 Z";
 const rosette=(id)=>`<g id="${id}" fill="#f9f0d1" stroke="#ad7c2d" stroke-width="2.4" stroke-linejoin="round"><path d="M0-37 10-15 26-26 22-10 37 0 15 10 26 26 10 22 0 37-10 15-26 26-22 10-37 0-15-10-26-26-10-22Z"/><path d="M0-23 7-8 16-16 11-5 23 0 8 7 16 16 5 11 0 23-7 8-16 16-11 5-23 0-8-7-16-16-5-11Z" fill="#d9ad50"/><circle r="7" fill="#fffdf2"/></g>`;
 const escape=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 async function compose(page,img,palette='green'){
  if(![1,2].includes(page)||!Object.prototype.hasOwnProperty.call(colors,palette))return null;
  const original=w.__BASAIR_P226_OPENING__;
  const src=img?.currentSrc||img?.src;
  if(typeof src!=='string'||!src.startsWith('blob:'))return null;
  if(!original||typeof original.verify!=='function'||!await original.verify(page,img)||(img.currentSrc||img.src)!==src)return null;
  // Embed the exact verified raster bytes. SVG image decoding must not depend on
  // a live blob URL inside the imported document or a revoked native memo.
  let raw;
  try{
   const response=await w.fetch(src);if(!response.ok)return null;
   raw=await response.arrayBuffer();
   const stable=w.__BASAIR_P226_OPENING__;
   const pinned=stable.pins[page];
   if(!pinned||raw.byteLength!==pinned.size||(img.currentSrc||img.src)!==src)return null;
   // Verify again on the exact bytes embedded into the proof.
   const exact=new Blob([raw],{type:'image/jpeg'});
   const uri2=w.URL.createObjectURL(exact);
   try{
    const check=new w.Image();check.src=uri2;await check.decode();
    if(!await stable.verify(page,check))return null;
   }finally{w.URL.revokeObjectURL(uri2)}
  }catch(_){return null}
  const bytes=new Uint8Array(raw);let binary='';
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  const p='p228proof-'+(++serial)+'-',uri='data:image/jpeg;base64,'+w.btoa(binary);
  // Uniform transforms preserve original letter shapes and verse medallions.
  // The title and verse field have different transforms; no native hit mapping yet.
  const layers='<g transform="translate(-70 -69) scale(1.17)"><image x="0" y="0" width="843" height="1140" href="'+uri+'" clip-path="url(#'+p+'title)"/></g>'+
    '<g transform="translate(-164.4 -182.9) scale(1.39)"><image x="0" y="0" width="843" height="1140" href="'+uri+'" clip-path="url(#'+p+'verses)"/></g>'+
    '<text x="421.5" y="1075" font-size="32" text-anchor="middle" fill="#372a1b">'+(page===1?'١':'٢')+'</text>';
  return frame(p,...colors[palette],layers);
 }
 w.__BASAIR_P228_OPENING_PROOF__=Object.freeze({compose});
})(window);
