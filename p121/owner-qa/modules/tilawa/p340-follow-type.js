/* P340: Digital 100% typography only. Never replace text, audio, the scroller, or app code. */
(function(w,d){
  'use strict';
  const bridge=w.__BASAIR_B327_LAYOUT_BRIDGE__;
  if(!bridge||typeof bridge.fit!=='function'||typeof bridge.bind!=='function'||w.__BASAIR_P340_FOLLOW_TYPE__)return;
  const eligible=card=>card?.matches('#b345NormalStack > .b345ExactPage:not(.r33PrintShell)') &&
    d.body?.matches('.reader-active.stableDigital[data-b345-sequence-surface="normal"]:not(.h25-hifz,.h90-review,.h100-teacher)');
  const imp=(n,k,v)=>n.style.setProperty(k,v,'important');
  const run=card=>{
    if(!eligible(card))return false;
    const lines=Array.from(card.querySelectorAll('.b327TextLine>.b327UnicodeLine'));
    const old=lines.map(n=>n.getAttribute('style'));
    let ok=false;
    try{ok=fitExactFollow(card)}catch(_){}
    if(!ok)lines.forEach((n,i)=>{if(old[i]===null)n.removeAttribute('style');else n.setAttribute('style',old[i])});
    return ok;
  };
  function fitExactFollow(card){
    if(!card || !card.isConnected)return false;
    var staticHost=d.getElementById('stableDigitalHost');
    var anchor=staticHost?.querySelector('.b327TextLine>.b327UnicodeLine');
    if(!anchor)return false;
    var computed=w.getComputedStyle(anchor);
    var font=Number(staticHost.getAttribute('data-b327-font-size'))||parseFloat(computed.fontSize)||0;
    if(!(font>=11.5&&font<=36))return false;
    var lines=Array.prototype.slice.call(card.querySelectorAll('.b327TextLine>.b327UnicodeLine'));
    if(!lines.length)return false;
    var lh=Math.max(1.02,Math.min(1.35,parseFloat(computed.lineHeight)/font||1.13));
    // Current static page sets a single type size for this playback session.
    // Give short lines room and fit long lines horizontally, not via font-size.
    lines.forEach(function(x){
      imp(x,'font-size',font.toFixed(3)+'px'); imp(x,'line-height',String(lh));
      imp(x,'width','max-content'); imp(x,'flex','0 0 auto'); imp(x,'max-width','none');
      imp(x,'column-gap','0px'); imp(x,'padding-inline','0'); imp(x,'transform','none');
      imp(x,'justify-content','center'); imp(x,'transform-origin','center center');
    });
    var plan=[];
    for(var i=0;i<lines.length;i++){
      var x=lines[i],row=x.parentElement,usable=row.clientWidth-6;
      if(usable<24||row.clientHeight<12)return false;
      var tokens=x.children,n=tokens.length,natural=x.getBoundingClientRect().width;
      if(n<1||!(natural>0))return false;
      var gap=n>1?Math.max(font*.09,Math.min(font*.60,(usable-natural)/(n-1))):0;
      var scale=Math.min(1,usable/(natural+(n-1)*gap));
      if(scale<.74){
        // An unusually long line can use slightly smaller gaps before the
        // ordinary guarded fitter is allowed to take over for this page.
        gap=n>1?font*.055:0;
        scale=Math.min(1,usable/(natural+(n-1)*gap));
      }
      if(scale<.70)return false;
      plan.push([x,gap,scale]);
    }
    plan.forEach(function(m){
      imp(m[0],'column-gap',m[1].toFixed(3)+'px');
      imp(m[0],'transform',m[2]<.999?'scaleX('+m[2].toFixed(6)+')':'none');
    });
    for(var j=0;j<lines.length;j++){
      var line=lines[j],rr=line.parentElement.getBoundingClientRect();
      var text=line.querySelectorAll('.quranWord,.ayahMedallion');
      for(var k=0;k<text.length;k++){
        var r=text[k].getBoundingClientRect();
        if(r.left<rr.left+.5||r.right>rr.right-.5||r.top<rr.top-1||r.bottom>rr.bottom+1)return false;
      }
    }
    card.setAttribute('data-b327-font-size',font.toFixed(3));
    card.setAttribute('data-p340-session-font',font.toFixed(3));
    return true;
  }

  const nativeFit=bridge.fit,nativeBind=bridge.bind;
  bridge.fit=function(card){return run(card)||nativeFit.apply(this,arguments)};
  bridge.bind=function(card){
    // Original entry calls bind synchronously after inserting a static clone.
    // New cards are hidden until their native fit path invokes bridge.fit().
    if(eligible(card)&&!card.hasAttribute('data-b345-ready')&&
        Number(card.dataset.b345Page)===Number(d.getElementById('stableDigitalHost')?.dataset.b327Page))run(card);
    return nativeBind.apply(this,arguments);
  };
  w.__BASAIR_P340_FOLLOW_TYPE__=true;
})(window,document);
