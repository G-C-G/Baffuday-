/* The night's finale: placings across all five games, the podium, and shareable award slides.
   Reads only the results the games already save to the night (gcg-night-v1). Nothing here is stored or uploaded. */
(function(){"use strict";
var GM=[["stop-and-pose","Stop and Pose","Pose Champion","Bravest Freeze"],["agoo","Agoo","Agoo Champion","Almost There"],["who-said-it","Who said it?","Knows Them Best","Fresh Eyes"],["worst-advice","Worst Advice","Worst Advice of the Night","Dangerously Sensible"],["know-the-bride","The Support System","Knows Her Best","Needs More Intel"]];
function key(n){return String(n).trim().toLowerCase();}
function ord(n){var s=["th","st","nd","rd"],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}
function brideName(){var b="";try{b=localStorage.getItem("gcg-night-bride-v1")||"";}catch(e){}if(!b){var r=window.GCGR&&GCGR.get();b=(r&&r.b)||"";}return b;}
function brideKey(){return key(brideName());}
/* The bride plays but is never ranked: her rows are left out of the placings and shown on her own slide. */
function rows(r,mine){var bk=brideKey(),o=[];(r.board||[]).forEach(function(x){if(x.m&&x.m.length)x.m.forEach(function(nm){o.push({name:nm,total:x.total,avg:undefined,tm:x.n,u:x.u});});else o.push({name:x.n,total:x.total,avg:x.avg,u:x.u});});
 return o.filter(function(x){var b=!!bk&&key(x.name)===bk;return mine?b:!b;});}
function expand(r){return rows(r,false);}
function placings(r){var rows=expand(r),map={},place=0,prev=null;rows.forEach(function(x,i){var k=(x.avg===undefined?"":x.avg)+"|"+x.total;if(k!==prev){place=i+1;prev=k;}map[key(x.name)]={name:x.name,place:place,total:x.total};});return {map:map,n:rows.length};}
function join(a){return a.join(" & ");}
function compute(N){var games=(N&&N.games)||{},P={},order=[],done=[];
 GM.forEach(function(g,gi){var r=games[g[0]];if(!r||!r.board||!r.board.length)return;var pl=placings(r);if(!pl.n)return;done.push({id:g[0],title:g[1],win:g[2],last:g[3],pl:pl,i:gi});
  Object.keys(pl.map).forEach(function(k){var e=pl.map[k];if(!P[k]){P[k]={name:e.name,places:{},pts:0};order.push(k);}P[k].places[g[0]]=e.place;P[k].pts+=pl.n-e.place+1;});});
 var players=order.map(function(k){return P[k];}).sort(function(a,b){return b.pts-a.pts||a.name.localeCompare(b.name);});
 var pl=0,pp=null;players.forEach(function(p,i){if(p.pts!==pp){pl=i+1;pp=p.pts;}p.rank=pl;});
 var groups=[];players.forEach(function(p){var g=groups[groups.length-1];if(g&&g.pts===p.pts)g.names.push(p.name);else groups.push({pts:p.pts,names:[p.name]});});
 // awards
 var aw={};players.forEach(function(p){aw[key(p.name)]=[];});
 function give(name,t,g){var a=aw[key(name)];if(a)a.push({t:t,g:g||""});}
 var recaps=done.map(function(g){var rows=Object.keys(g.pl.map).map(function(k){return g.pl.map[k];}),mx=0;rows.forEach(function(e){if(e.place>mx)mx=e.place;});
  var w=rows.filter(function(e){return e.place===1;}).map(function(e){return e.name;}),second=rows.filter(function(e){return e.place>1&&e.place===Math.min.apply(null,rows.filter(function(x){return x.place>1;}).map(function(x){return x.place;}).concat([999]));}).map(function(e){return e.name;}),last=(mx>1&&g.pl.n>=3)?rows.filter(function(e){return e.place===mx;}).map(function(e){return e.name;}):[];
  w.forEach(function(n){give(n,g.win,g.title);});last.forEach(function(n){give(n,g.last,g.title);});
  return {id:g.id,title:g.title,win:g.win,last:g.last,winners:w,second:second,lasts:last};});
 var night=[],bk=brideKey(),honour=null;
 if(bk){var hl=[],hn="";GM.forEach(function(g){var r=games[g[0]];if(!r)return;
   if(r.solo&&key(r.solo.n)===bk){hn=hn||r.solo.n;hl.push(g[1]+": "+r.solo.score+" of "+r.solo.of+" right");return;}
   var m=rows(r,true)[0];if(m){hn=hn||m.name;hl.push(g[1]+": "+m.total+" "+(m.u||"pts")+(m.avg!==undefined?" ("+m.avg.toFixed(1)+" avg)":""));}});
  if(hl.length)honour={name:hn,lines:hl};}
 if(done.length>=2){
  var stats=players.map(function(p){var v=done.filter(function(g){return p.places[g.id]!==undefined;}).map(function(g){return p.places[g.id];});return {p:p,v:v,wins:v.filter(function(x){return x===1;}).length,seconds:v.filter(function(x){return x===2;}).length,range:v.length?Math.max.apply(null,v)-Math.min.apply(null,v):0,imp:v.length>1?v[0]-v[v.length-1]:0};});
  function best(f,min,t,line){var m=-1;stats.forEach(function(s){var x=f(s);if(x!==null&&x>m)m=x;});if(m<min)return;var w=stats.filter(function(s){return f(s)===m;}).map(function(s){return s.p.name;});w.forEach(function(n){give(n,t,"Tonight");});night.push({t:t,names:w,line:line});}
  best(function(s){return s.wins;},1,"Most Games Won","Won "+"the most games tonight");
  best(function(s){return s.seconds;},1,"So Close","Most runner-up finishes");
  best(function(s){return s.v.length>=3?(10-s.range):null;},7,"Steady Hands","The most consistent across the games");
  best(function(s){return s.v.length>=3?s.range:null;},2,"Wild Card","The biggest swing between best and worst game");
  best(function(s){return s.imp;},2,"Biggest Comeback","From the first game to the last, nobody climbed higher");}
 players.forEach(function(p){if(aw[key(p.name)].length)return;var bg=null,bp=1e9;done.forEach(function(g){var v=p.places[g.id];if(v!==undefined&&v<bp){bp=v;bg=g;}});
  if(bg)give(p.name,"Best finish: "+ord(bp),bg.title);else give(p.name,"Played every game","Tonight");});
 return {players:players,groups:groups,done:done,recaps:recaps,night:night,honour:honour,awards:aw,total:GM.length};}
function slides(M){var S=[],pod=M.groups.slice(0,3),lab=["The winner","Runner-up","Second runner-up"];
 if(pod.length)S.push({k:"Final results",t:"The podium",lines:pod.map(function(g,i){return lab[i]+": "+join(g.names)+" ("+g.pts+" pts)";})});
 S.push({k:"Everyone's results",board:M});
 M.recaps.forEach(function(r){var L=[];if(r.second.length)L.push("Runner-up: "+join(r.second));if(r.lasts.length)L.push(r.last+": "+join(r.lasts));S.push({k:r.title,t:r.win,names:join(r.winners)||"No scores",lines:L});});
 M.night.forEach(function(a){S.push({k:"Night awards",t:a.t,names:join(a.names),lines:[a.line]});});
 if(M.honour)S.push({k:"Guest of honour",t:M.honour.name,lines:M.honour.lines});
 M.players.forEach(function(p){var a=M.awards[key(p.name)];S.push({k:"Award winner",t:p.name,lines:a.map(function(x){return x.t+(x.g&&x.t.toLowerCase().indexOf(x.g.toLowerCase())<0?" · "+x.g:"");})});});
 return S;}
function fit(x,txt,font,max,start,min){var s=start;do{x.font=font.replace("{s}",s);s-=4;}while(x.measureText(txt).width>max&&s>=min);return s+4;}
function wrap(x,txt,max){var w=txt.split(" "),l=[],cur="";w.forEach(function(t){var n=cur?cur+" "+t:t;if(x.measureText(n).width>max&&cur){l.push(cur);cur=t;}else cur=n;});if(cur)l.push(cur);return l;}
function draw(s){var c=document.createElement("canvas");c.width=1920;c.height=1080;var x=c.getContext("2d"),SER='600 {s}px "Cormorant Garamond",Georgia,serif',SAN='{s}px "DM Sans",Arial,sans-serif';
 x.fillStyle="#DB3069";x.fillRect(0,0,1920,1080);x.strokeStyle="#F5A6BD";x.lineWidth=6;x.strokeRect(40,40,1840,1000);x.strokeStyle="rgba(255,249,245,.35)";x.lineWidth=2;x.strokeRect(58,58,1804,964);
 x.textAlign="center";x.textBaseline="alphabetic";
 function sp(v){try{x.letterSpacing=v;}catch(e){}}
 x.fillStyle="#F5A6BD";x.font="700 32px "+SAN.replace("{s}px ","");sp("7px");x.fillText(String(s.k).toUpperCase(),960,150);sp("0px");
 if(s.board){var M=s.board,P=M.players.slice(0,11),cols=M.done,X=[150,330],gx=700,gw=Math.min(190,Math.floor(900/Math.max(1,cols.length))),top=250;
  x.fillStyle="#FFF9F5";x.font=fit(x,"Everyone's results",SER,1500,92,50)&&SER.replace("{s}",84);x.fillText("Everyone's results",960,235);
  top=340;var SH={"stop-and-pose":"Pose","agoo":"Agoo","who-said-it":"Who said it","worst-advice":"Advice","know-the-bride":"Support"};x.textAlign="left";x.font="700 26px "+SAN.replace("{s}px ","");x.fillStyle="#F5A6BD";x.fillText("#",150,top);x.fillText("NAME",230,top);
  x.textAlign="center";cols.forEach(function(g,i){x.fillText((SH[g.id]||g.title).toUpperCase(),gx+i*gw+gw/2,top);});x.fillText("PTS",1760,top);
  var rh=Math.min(74,Math.floor(540/Math.max(1,P.length)));P.forEach(function(p,i){var y=top+54+i*rh;if(i%2===0){x.fillStyle="rgba(15,61,46,.9)";x.fillRect(120,y-rh*.68,1680,rh-4);}
   x.fillStyle=p.rank===1?"#FFFFFF":"#FFF9F5";x.textAlign="left";x.font=(p.rank===1?"700 ":"500 ")+"34px "+SAN.replace("{s}px ","");x.fillText(p.rank,150,y);x.fillText(p.name,230,y);
   x.textAlign="center";cols.forEach(function(g,k){var v=p.places[g.id];x.fillStyle=v===1?"#F5A6BD":"#FFF9F5";x.fillText(v===undefined?"–":ord(v),gx+k*gw+gw/2,y);});x.fillStyle="#FFFFFF";x.font="700 36px "+SAN.replace("{s}px ","");x.fillText(p.pts,1760,y);});
  x.fillStyle="rgba(255,246,234,.7)";x.font="400 24px "+SAN.replace("{s}px ","");x.textAlign="center";x.fillText("Placing points: in each game you earn one point for every player you finished ahead of, plus one.",960,946);
 }else{
  var y=s.names?340:300;x.fillStyle="#FFF9F5";var ts=fit(x,s.t,SER,1560,s.names?96:130,48);x.font=SER.replace("{s}",ts);
  if(!s.names&&s.t.length>26){var ls=wrap(x,s.t,1560);ls.forEach(function(l,i){x.fillText(l,960,y+i*ts);});y+=ls.length*ts;}else{x.fillText(s.t,960,y);y+=ts*.6;}
  if(s.names){x.fillStyle="#FFFFFF";var ns=fit(x,s.names,SER,1640,170,64);x.font=SER.replace("{s}",ns);y+=40+ns*.72;x.fillText(s.names,960,y);y+=105;}
  else y+=50;x.fillStyle="#FFF9F5";x.font="500 44px "+SAN.replace("{s}px ","");(s.lines||[]).forEach(function(l){wrap(x,l,1560).forEach(function(t){x.fillText(t,960,y);y+=62;});y+=8;});}
 x.fillStyle="#F5A6BD";x.font="700 24px "+SAN.replace("{s}px ","");sp("6px");x.textAlign="center";x.fillText(((brideName()?brideName()+"'s":"The")+" Bridal Shower").toUpperCase(),960,1002);sp("0px");
 return c;}
window.GCGF={compute:compute,slides:slides,draw:draw,key:key,ord:ord};
})();
