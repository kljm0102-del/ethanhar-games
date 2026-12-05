
(function(){
 'use strict';
 let state=0x6d2b79f5;
 try {const seed=new Uint32Array(1);window.crypto.getRandomValues(seed);state=seed[0]||state;} catch(_) {}
 window.dttPresentationRandom=function(){state^=state<<13;state^=state>>>17;state^=state<<5;return(state>>>0)/4294967296;};
})();
