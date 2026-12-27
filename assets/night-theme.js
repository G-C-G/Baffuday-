/* Bridal Night: (1) H hides the host controls. (2) Every screen fits the display with no scrolling. */
(function(){
 document.addEventListener("keydown",function(e){var t=e.target&&e.target.tagName;if(t==="INPUT"||t==="TEXTAREA"||t==="SELECT"||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==="h"||e.key==="H"){document.body.classList.toggle("hc");fit();}});
 /* Shrink the game area just enough that nothing runs below the screen. Content stays centred and readable. */
 var raf=0;
 function fit(){var m=document.getElementById("m");if(!m||!document.scrollingElement)return;
  var se=document.scrollingElement,vh=window.innerHeight,pb0="",z=1;
  m.style.zoom="";m.style.paddingBottom="";
  for(var k=0;k<4;k++){var over=se.scrollHeight-vh;if(over<=1)break;
   var h=m.getBoundingClientRect().height,nz=Math.max(.5,z*(h-over-2)/h);if(nz>=z-.002)break;z=nz;m.style.zoom=z;m.style.paddingBottom=(7/z)+"rem";}
 }
 function sched(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;fit();});}
 function fitOv(){var L=document.getElementById("ln");if(!L||!L.classList.contains("on"))return;var w=L.firstElementChild;if(!w||!w.classList.contains("ovw"))return;
  w.style.zoom="";var cs=getComputedStyle(L),avail=L.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),z=1;
  for(var k=0;k<4;k++){var h=w.getBoundingClientRect().height;if(h<=avail+1)break;var nz=Math.max(.5,z*avail/h*.995);if(nz>=z-.002)break;z=nz;w.style.zoom=z;}}
 var raf2=0;function sched2(){if(raf2)return;raf2=requestAnimationFrame(function(){raf2=0;fitOv();});}
 window.GCGFIT={fit:fit,fitOv:fitOv};
 function start(){var m=document.getElementById("m");if(m)new MutationObserver(sched).observe(m,{childList:true});
  var L=document.getElementById("ln");if(L)new MutationObserver(sched2).observe(L,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
  window.addEventListener("resize",function(){sched();sched2();});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){sched();sched2();});sched();sched2();}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
