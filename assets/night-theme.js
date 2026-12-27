/* Bridal Night: (1) H hides the host controls. (2) Every screen fits the display with no scrolling. */
(function(){
 document.addEventListener("keydown",function(e){var t=e.target&&e.target.tagName;if(t==="INPUT"||t==="TEXTAREA"||t==="SELECT"||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==="h"||e.key==="H"){document.body.classList.toggle("hc");fit();}});
 /* Shrink the game area just enough that nothing runs below the screen. The room kept clear is the real height of the host bar. */
 var raf=0;
 function reserve(){var d=document.getElementById("dock");if(!d||document.body.classList.contains("hc")||getComputedStyle(d).display==="none")return 12;return Math.ceil(d.getBoundingClientRect().height)+10;}
 function fit(){var m=document.getElementById("m");if(!m||!document.scrollingElement)return;
  var se=document.scrollingElement,vh=window.innerHeight,res=reserve(),z=1;
  m.style.zoom="";m.style.paddingBottom=res+"px";
  for(var k=0;k<10;k++){var over=se.scrollHeight-vh;if(over<=0)break;
   var h=m.getBoundingClientRect().height,c=h-res;if(c<=40)break;var nz=Math.max(.35,z*(c-over-1)/c);if(nz>=z-.001)break;z=nz;m.style.zoom=z;m.style.paddingBottom=(res/z)+"px";}
 }
 function sched(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;fit();setTimeout(fit,450);});}
 function fitOv(){var L=document.getElementById("ln");if(!L||!L.classList.contains("on"))return;var w=L.firstElementChild;if(!w||!w.classList.contains("ovw"))return;
  w.style.zoom="";var cs=getComputedStyle(L),avail=L.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),z=1;
  for(var k=0;k<4;k++){var h=w.getBoundingClientRect().height;if(h<=avail+1)break;var nz=Math.max(.5,z*avail/h*.995);if(nz>=z-.002)break;z=nz;w.style.zoom=z;}}
 var raf2=0;function sched2(){if(raf2)return;raf2=requestAnimationFrame(function(){raf2=0;fitOv();});}
 /* Full screen: F key and a host-bar button. Moving to the next game page leaves full screen, so the first click or key press on the next page goes back in. */
 var FSK="gcg-night-fs",leaving=false;window.addEventListener("pagehide",function(){leaving=true;});window.addEventListener("beforeunload",function(){leaving=true;});
 function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement;}
 function fsOk(){var d=document.documentElement;return !!(d.requestFullscreen||d.webkitRequestFullscreen);}
 function fsToggle(){var d=document.documentElement;try{if(fsEl()){sessionStorage.removeItem(FSK);(document.exitFullscreen||document.webkitExitFullscreen).call(document);}else{sessionStorage.setItem(FSK,"1");(d.requestFullscreen||d.webkitRequestFullscreen).call(d);}}catch(e){}}
 function fsLabel(){var b=document.getElementById("fsb");if(!b)return;var on=!!fsEl(),tx=on?"Exit full screen (F)":"Full screen (F)";b.setAttribute("aria-label",tx);b.title=tx;b.innerHTML=on?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';}
 function fsButton(){if(!fsOk()||document.getElementById("fsb"))return;var b=document.createElement("button");b.id="fsb";b.type="button";b.className="fsfloat";document.body.appendChild(b);b.onclick=fsToggle;fsLabel();}
 document.addEventListener("keydown",function(e){var t=e.target&&e.target.tagName;if(t==="INPUT"||t==="TEXTAREA"||t==="SELECT"||e.ctrlKey||e.metaKey||e.altKey)return;if((e.key==="f"||e.key==="F")&&fsOk()){e.preventDefault();fsToggle();}});
 ["fullscreenchange","webkitfullscreenchange"].forEach(function(ev){document.addEventListener(ev,function(){fsLabel();if(!fsEl()&&!leaving){try{sessionStorage.removeItem(FSK);}catch(e){}}setTimeout(function(){sched();sched2();},120);});});
 function reenter(){try{if(sessionStorage.getItem(FSK)!=="1"||fsEl()||!fsOk())return;}catch(e){return;}
  var go=function(){document.removeEventListener("pointerdown",go,true);document.removeEventListener("keydown",go,true);try{var d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen).call(d);}catch(e){}};
  document.addEventListener("pointerdown",go,true);document.addEventListener("keydown",go,true);}
 new MutationObserver(function(){fsButton();}).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener("DOMContentLoaded",function(){fsButton();reenter();});if(document.readyState!=="loading"){fsButton();reenter();}
 window.GCGFIT={fit:fit,fitOv:fitOv};
 function start(){var m=document.getElementById("m");if(m)new MutationObserver(sched).observe(m,{childList:true});
  var L=document.getElementById("ln");if(L)new MutationObserver(sched2).observe(L,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
  window.addEventListener("resize",function(){sched();sched2();});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){sched();sched2();});sched();sched2();}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
