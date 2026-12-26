/* Drumroll before the final award. Watches #m; when a game's final screen appears it covers it with a short
   "And the winner is..." beat (synthesised drumroll, no audio files), then fades out with a gold burst. */
(function(){"use strict";
var TEST=/[?&]test\b/.test(location.search),TV=/[?&]screen\b/.test(location.search),MUTE=TV||/[?&]mute\b/.test(location.search);
var DUR=TEST?250:4200;
var FINALS=[[/winner of stop and pose/i,"And the best pose goes to"],[/agoo champions/i,"And the champions are"],[/knows them best/i,"And who knows them best is"],[/worst advice of the night/i,"And the worst advice of the night is"],[/who knows .{1,40} best/i,"And who knows her best is"]];
var G=window.GCGS={active:false,runs:0},was=null,m=null;
function match(t){for(var i=0;i<FINALS.length;i++)if(FINALS[i][0].test(t))return FINALS[i][1];return null;}
function drum(ac,d){var sr=ac.sampleRate,len=Math.floor(sr*.12),buf=ac.createBuffer(1,len,sr),ch=buf.getChannelData(0);for(var i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);
 var t=ac.currentTime+.05,end=t+d/1000,gap=.17,k=0;
 while(t<end-.05){var s=ac.createBufferSource();s.buffer=buf;var f=ac.createBiquadFilter();f.type="bandpass";f.frequency.value=220;f.Q.value=.9;var g=ac.createGain();var p=(t-(end-d/1000))/(d/1000);g.gain.value=.25+.75*p;s.connect(f);f.connect(g);g.connect(ac.destination);s.start(t);t+=gap*(1-.8*p)+.025;k++;}
 var n=Math.floor(sr*1.6),cb=ac.createBuffer(1,n,sr),c=cb.getChannelData(0);for(var j=0;j<n;j++)c[j]=(Math.random()*2-1)*Math.pow(1-j/n,3);
 var cs=ac.createBufferSource();cs.buffer=cb;var hp=ac.createBiquadFilter();hp.type="highpass";hp.frequency.value=3000;var cg=ac.createGain();cg.gain.value=.7;cs.connect(hp);hp.connect(cg);cg.connect(ac.destination);cs.start(end);}
function burst(){var c=document.createElement("canvas");c.setAttribute("style","position:fixed;inset:0;width:100%;height:100%;z-index:99;pointer-events:none");c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
 var x=c.getContext("2d"),cols=["#C9A46A","#E8D9B5","#FFE8C2","#F7F3E8"],P=[],n=TEST?10:140;for(var i=0;i<n;i++)P.push({x:c.width/2+(Math.random()-.5)*c.width*.3,y:c.height*.45,vx:(Math.random()-.5)*16,vy:-Math.random()*17-4,w:6+Math.random()*8,h:10+Math.random()*10,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%4]});
 var t0=Date.now(),life=TEST?200:3200;(function fr(){var a=Date.now()-t0;x.clearRect(0,0,c.width,c.height);if(a>life){c.remove();return;}P.forEach(function(p){p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.globalAlpha=Math.max(0,1-a/life);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore();});requestAnimationFrame(fr);})();}
function run(line,cb){if(G.active){if(cb)cb();return;}G.active=true;G.runs++;
 var o=document.createElement("div");o.id="gcgs";o.setAttribute("role","status");o.setAttribute("style","position:fixed;inset:0;z-index:100;background:#0A2C22;color:#F7F3E8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vh;text-align:center;font-family:'Cormorant Garamond',Georgia,serif;transition:opacity .5s");
 o.innerHTML='<div style="font:700 clamp(14px,1.4vw,24px)/1 \'DM Sans\',system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#C9A46A">Drumroll</div><div style="font-weight:600;font-style:italic;font-size:clamp(40px,6.5vw,128px);line-height:1.05;max-width:16em">'+line+'<span id="gcgsd"></span></div>'+(TV?'':'<button id="gcgsk" style="position:fixed;right:18px;bottom:16px;font:700 12px \'DM Sans\',system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#E8D9B5;background:transparent;border:1px solid #E8D9B5;border-radius:4px;padding:.8em 1.2em;cursor:pointer;opacity:.7">Skip</button>');
 document.body.appendChild(o);var d=document.getElementById("gcgsd"),k=0,iv=setInterval(function(){k=(k+1)%4;d.textContent=new Array(k+1).join(".");},320);
 var ac=null;if(!MUTE&&!TEST){try{var AC=window.AudioContext||window.webkitAudioContext;ac=new AC();drum(ac,DUR);}catch(e){ac=null;}}
 var done=false;function fin(){if(done)return;done=true;clearInterval(iv);try{if(ac)ac.close();}catch(e){}if(cb)cb();
  if(TEST){o.remove();G.active=false;burst();return;}
  o.style.opacity="0";setTimeout(function(){o.remove();G.active=false;},520);burst();}
 var tm=setTimeout(fin,DUR);var sk=document.getElementById("gcgsk");if(sk)sk.onclick=function(){clearTimeout(tm);fin();};}
function check(){var t=m.textContent||"",l=match(t),isF=!!l;if(was===null){was=isF;return;}if(isF&&!was)run(l);was=isF;}
G.drum=function(line,cb){run(line,cb);};G.burst=burst;
function init(){if(/bridal-night/.test(location.pathname))return;m=document.getElementById("m");if(!m)return;check();new MutationObserver(check).observe(m,{childList:true,subtree:true,characterData:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
