/* Small host-only pill on every night game: a way back to the night, and the next game once this one is finished. */
(function(){"use strict";
if(/[?&]screen\b/.test(location.search))return;
var ORDER=[["stop-and-pose","stop-and-pose.html","Stop and Pose"],["agoo","agoo-night.html","Agoo"],["who-said-it","who-said-it.html","Who said it?"],["worst-advice","worst-advice.html","Worst Advice"],["know-the-bride","bride-game.html","The Support System"]];
var me=-1,f=location.pathname.split("/").pop();ORDER.forEach(function(g,i){if(g[1]===f)me=i;});if(me<0)return;
var a=document.createElement("a");a.id="nnav";a.setAttribute("style","position:fixed;bottom:14px;left:10px;z-index:60;font:700 12px/1 'DM Sans',system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#0A2C22;background:#FFE8C2;border-radius:999px;padding:.7em 1.1em;text-decoration:none;opacity:.92;box-shadow:0 1px 6px rgba(0,0,0,.35)");
function done(){try{var N=JSON.parse(localStorage.getItem("gcg-night-v1"));return !!(N&&N.games&&N.games[ORDER[me][0]]);}catch(e){return false;}}
function paint(){var d=done(),last=me===ORDER.length-1;
 if(d&&!last){a.href="bridal-night.html?next="+ORDER[me+1][0];a.textContent="Next: "+ORDER[me+1][2]+" \u25B8";}
 else if(d){a.href="bridal-night.html?final";a.textContent="Final results \u25B8";}
 else{a.href="bridal-night.html";a.textContent="\u25C2 The night \u00B7 game "+(me+1)+" of "+ORDER.length;}}
paint();setInterval(paint,700);window.__nnavPaint=paint;
(document.body||document.documentElement).appendChild(a);})();
