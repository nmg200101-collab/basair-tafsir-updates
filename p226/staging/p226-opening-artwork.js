/* P226 experimental opening artwork. Only exact, pinned original JPEGs.
 * Default off. No alteration of underlying Quran bytes; no generated Quran text.
 * Requires visual acceptance of the two protected regions before release. */
(function(w,d){
 'use strict';
 if(w.__BASAIR_P226_OPENING__)return;
 const NS='http://www.w3.org/2000/svg';
 const pins=Object.freeze({1:Object.freeze({size:426798,sha:'d74878bf53a618d70bb770730df87acdde24025d'}),2:Object.freeze({size:432348,sha:'7f1fabab86348840d7c813714891d846b0f7109e'})});
 // Coordinates on both 843x1140 original images; intentionally generous
 // protected windows encompassing title and entire verse/medallion field.
 // Shared contours derived from decoded pinned JPEG background components.
 const title="M401 121 L397 125 L393 129 L391 133 L390 137 L389 141 L387 145 L365 149 L359 153 L354 157 L351 161 L349 165 L347 169 L330 173 L322 177 L317 181 L313 185 L310 189 L309 193 L309 197 L309 201 L312 205 L328 209 L337 213 L343 217 L348 221 L353 225 L355 228 L486 228 L489 225 L494 221 L498 217 L505 213 L513 209 L525 205 L531 201 L531 197 L531 193 L531 189 L529 185 L525 181 L520 177 L513 173 L498 169 L493 165 L491 161 L488 157 L484 153 L476 149 L455 145 L454 141 L453 137 L451 133 L449 129 L445 125 L441 121 Z";
 const verses="M410 333 L398 337 L391 341 L384 345 L329 349 L322 353 L317 357 L315 361 L314 365 L313 369 L310 373 L303 377 L302 381 L280 385 L271 389 L269 393 L265 397 L252 401 L249 405 L247 409 L245 413 L245 417 L245 421 L245 425 L245 429 L241 433 L241 437 L241 441 L233 445 L225 449 L219 453 L216 457 L216 461 L215 465 L212 469 L204 473 L203 477 L202 481 L201 485 L201 489 L201 493 L201 497 L201 501 L201 505 L205 509 L206 513 L206 517 L206 521 L205 525 L201 529 L197 533 L195 537 L192 541 L192 545 L192 549 L192 553 L192 557 L188 561 L187 565 L187 569 L187 573 L187 577 L192 581 L192 585 L192 589 L192 593 L192 597 L194 601 L197 605 L200 609 L204 613 L206 617 L206 621 L206 625 L206 629 L202 633 L201 637 L201 641 L201 645 L201 649 L201 653 L202 657 L203 661 L204 665 L210 669 L214 673 L216 677 L216 681 L219 685 L223 689 L231 693 L241 697 L241 701 L241 705 L245 709 L245 713 L245 717 L245 721 L247 725 L247 729 L250 733 L252 737 L264 741 L269 745 L271 749 L276 753 L301 757 L303 761 L308 765 L313 769 L314 773 L315 777 L315 781 L322 785 L327 789 L348 793 L389 797 L395 801 L408 805 L413 807 L430 807 L435 805 L447 801 L455 797 L495 793 L516 789 L521 785 L528 781 L528 777 L529 773 L530 769 L535 765 L541 761 L541 757 L566 753 L572 749 L575 745 L579 741 L591 737 L594 733 L597 729 L598 725 L598 721 L598 717 L598 713 L598 709 L602 705 L602 701 L602 697 L611 693 L619 689 L625 685 L627 681 L627 677 L629 673 L632 669 L639 665 L640 661 L641 657 L642 653 L642 649 L642 645 L642 641 L642 637 L641 633 L637 629 L637 625 L637 621 L637 617 L639 613 L643 609 L646 605 L649 601 L651 597 L651 593 L651 589 L651 585 L651 581 L656 577 L656 573 L656 569 L656 565 L655 561 L651 557 L651 553 L651 549 L651 545 L651 541 L649 537 L646 533 L643 529 L638 525 L637 521 L637 517 L637 513 L638 509 L642 505 L642 501 L642 497 L642 493 L642 489 L642 485 L641 481 L639 477 L639 473 L631 469 L628 465 L627 461 L627 457 L623 453 L617 449 L609 445 L602 441 L602 437 L601 433 L598 429 L598 425 L598 421 L598 417 L598 413 L596 409 L594 405 L591 401 L578 397 L574 393 L572 389 L563 385 L541 381 L540 377 L533 373 L530 369 L528 365 L528 361 L527 357 L521 353 L498 349 L458 345 L453 341 L444 337 L432 333 Z";
 const titleRing="M396 116 L392 120 L388 124 L386 128 L385 132 L384 136 L382 140 L360 144 L354 148 L349 152 L346 156 L344 160 L342 164 L325 168 L317 172 L312 176 L308 180 L305 184 L304 188 L304 192 L304 196 L304 200 L304 204 L304 208 L320 212 L328 216 L335 220 L341 224 L346 228 L350 232 L350 233 L491 233 L492 232 L496 228 L500 224 L504 220 L513 216 L520 212 L536 208 L536 204 L536 200 L536 196 L536 192 L536 188 L536 184 L534 180 L530 176 L525 172 L518 168 L503 164 L498 160 L496 156 L493 152 L489 148 L481 144 L460 140 L459 136 L458 132 L456 128 L454 124 L450 120 L446 116 Z";
 const versesRing="M405 328 L393 332 L386 336 L379 340 L324 344 L317 348 L312 352 L310 356 L309 360 L308 364 L305 368 L298 372 L297 376 L275 380 L266 384 L264 388 L260 392 L247 396 L244 400 L242 404 L240 408 L240 412 L240 416 L240 420 L240 424 L236 428 L236 432 L236 436 L228 440 L220 444 L214 448 L211 452 L211 456 L210 460 L207 464 L199 468 L198 472 L197 476 L196 480 L196 484 L196 488 L196 492 L196 496 L196 500 L196 504 L196 508 L199 512 L201 516 L200 520 L196 524 L192 528 L190 532 L187 536 L187 540 L187 544 L187 548 L187 552 L183 556 L182 560 L182 564 L182 568 L182 572 L182 576 L182 580 L185 584 L187 588 L187 592 L187 596 L187 600 L188 604 L190 608 L193 612 L198 616 L201 620 L201 624 L197 628 L196 632 L196 636 L196 640 L196 644 L196 648 L196 652 L196 656 L196 660 L197 664 L199 668 L200 672 L208 676 L210 680 L211 684 L211 688 L215 692 L222 696 L234 700 L236 704 L236 708 L239 712 L240 716 L240 720 L240 724 L240 728 L242 732 L245 736 L246 740 L248 744 L264 748 L265 752 L266 756 L296 760 L297 764 L298 768 L306 772 L309 776 L310 780 L310 784 L313 788 L319 792 L341 796 L380 800 L386 804 L398 808 L408 812 L435 812 L446 808 L456 804 L462 800 L501 796 L524 792 L529 788 L533 784 L533 780 L534 776 L537 772 L545 768 L546 764 L547 760 L577 756 L578 752 L581 748 L594 744 L597 740 L601 736 L602 732 L603 728 L603 724 L603 720 L603 716 L605 712 L607 708 L607 704 L608 700 L620 696 L626 692 L632 688 L632 684 L633 680 L635 676 L643 672 L644 668 L646 664 L646 660 L647 656 L647 652 L647 648 L647 644 L647 640 L647 636 L647 632 L646 628 L642 624 L642 620 L645 616 L650 612 L653 608 L655 604 L656 600 L656 596 L656 592 L656 588 L657 584 L661 580 L661 576 L661 572 L661 568 L661 564 L661 560 L660 556 L656 552 L656 548 L656 544 L656 540 L656 536 L654 532 L651 528 L648 524 L643 520 L642 516 L645 512 L647 508 L647 504 L647 500 L647 496 L647 492 L647 488 L647 484 L647 480 L646 476 L644 472 L644 468 L636 464 L633 460 L632 456 L632 452 L628 448 L622 444 L614 440 L607 436 L607 432 L606 428 L603 424 L603 420 L603 416 L603 412 L603 408 L601 404 L599 400 L596 396 L583 392 L579 388 L577 384 L568 380 L546 376 L545 372 L538 368 L535 364 L533 360 L533 356 L532 352 L526 348 L503 344 L463 340 L458 336 L449 332 L437 328 Z";
 const outer='M0 0 H843 V1140 H0 Z';
 let enabled=false;
 function node(tag,attrs={}){
  const n=d.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n
 }
 function star(x,y,outer,inner){
  const points=Array.from({length:16},(_,i)=>{const a=i*Math.PI/8-Math.PI/2,r=i%2?inner:outer;return (x+Math.cos(a)*r).toFixed(2)+','+(y+Math.sin(a)*r).toFixed(2)}).join(' ');
  return node('polygon',{points,fill:'var(--p226-dark)',stroke:'#d8b96e','stroke-width':2});
 }
 function overlay(){
  const svg=node('svg',{viewBox:'0 0 843 1140',preserveAspectRatio:'none',class:'p226-opening-overlay','aria-hidden':'true',focusable:'false'});
  // All solid artwork is outside the two explicit protected windows.
  svg.appendChild(node('path',{d:outer+' '+title+' '+verses,fill:'var(--p226-dark)','fill-rule':'evenodd'}));
  for(const [x,y,width,height,sw] of [[10,10,823,1120,4],[21,21,801,1098,2],[35,35,773,1070,3]]){
   svg.appendChild(node('rect',{x,y,width,height,fill:'none',stroke:'#d8b96e','stroke-width':sw}));
  }
  // Minimal geometric medallions instead of flowers; never in text windows.
  for(const [x,y] of [[72,72],[771,72],[72,1068],[771,1068],[421.5,80],[421.5,1000],[100,325],[743,325],[100,815],[743,815]]){
   svg.appendChild(star(x,y,27,16));svg.appendChild(star(x,y,15,8));
  }
  // Thin surrounding lines stay outside the protected content.
  svg.appendChild(node('path',{d:'M130 310 H713 M130 830 H713 M421.5 256 V310 M421.5 830 V926',fill:'none',stroke:'#c5a04d','stroke-width':3}));
  // Gold rings lie outside the original windows, never paint inside them.
  for(const [outerPath,innerPath] of [[titleRing,title],[versesRing,verses]])svg.appendChild(node('path',{d:outerPath+' '+innerPath,fill:'#d8b96e','fill-rule':'evenodd'}));
  return svg;
 }
 // Git blob identity check; the fallback permits file:// Android WebViews
 // that do not expose SubtleCrypto. Not used for signing or authentication.
 function gitBlobSha1(raw){
  const prefix='blob '+raw.byteLength+'\0',n=prefix.length+raw.byteLength,total=Math.ceil((n+9)/64)*64,bytes=new Uint8Array(total);
  for(let i=0;i<prefix.length;i++)bytes[i]=prefix.charCodeAt(i);
  bytes.set(new Uint8Array(raw),prefix.length);bytes[n]=128;
  const dv=new DataView(bytes.buffer);dv.setUint32(total-8,Math.floor(n*8/4294967296));dv.setUint32(total-4,(n*8)>>>0);
  const h=[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0],words=new Int32Array(80),rol=(v,b)=>(v<<b)|(v>>>(32-b));
  for(let off=0;off<total;off+=64){
   for(let i=0;i<16;i++)words[i]=dv.getInt32(off+i*4);
   for(let i=16;i<80;i++)words[i]=rol(words[i-3]^words[i-8]^words[i-14]^words[i-16],1);
   let [a,b,c,d,e]=h;
   for(let i=0;i<80;i++){
    const f=i<20?(b&c)|(~b&d):i<40?b^c^d:i<60?(b&c)|(b&d)|(c&d):b^c^d,k=i<20?0x5a827999:i<40?0x6ed9eba1:i<60?0x8f1bbcdc:0xca62c1d6,t=(rol(a,5)+f+e+k+words[i])|0;
    e=d;d=c;c=rol(b,30);b=a;a=t;
   }
   [a,b,c,d,e].forEach((v,i)=>h[i]=(h[i]+v)|0);
  }
  return h.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');
 }
 async function verifyPinned(pin,img,source=src=>w.fetch(src)){
  if(!pin||!img||img.naturalWidth!==pin.width||img.naturalHeight!==pin.height)return false;
  const src=img.currentSrc||img.src;
  if(typeof src!=='string'||!src.startsWith('blob:'))return false;
  try{
   const response=await source(src);if(!response.ok)return false;
   const raw=await response.arrayBuffer();if(raw.byteLength!==pin.size)return false;
   return gitBlobSha1(raw)===pin.sha&&(img.currentSrc||img.src)===src
  }catch(_){return false}
 }
 async function verify(page,img,source){const pin=pins[page];return !!pin&&verifyPinned({...pin,width:843,height:1140},img,source)}
 async function decorate(page,artwork,img){
  if(!enabled||!artwork||!await verify(page,img)||!enabled||!artwork.isConnected||!artwork.contains(img))return false;
  if(artwork.querySelector('.p226-opening-overlay'))return true;
  artwork.appendChild(overlay());artwork.dataset.openingArtwork='verified-preview';return true
 }
 function setTrial(on){
  if(typeof on!=='boolean')return false;
  enabled=on;
  if(!on){for(const n of d.querySelectorAll('.p226-opening-overlay'))n.remove();for(const n of d.querySelectorAll('[data-opening-artwork]'))delete n.dataset.openingArtwork}
  return true
 }
 w.__BASAIR_P226_OPENING__=Object.freeze({version:226,decorate,setTrial,status:()=>({enabled}),pins,verify,verifyPinned});
})(window,document);
