// Stop and Pose: rotation, partner groups, voting, bride rules, saved state, private link. Run: node qa/stoppose.js (server on :8124)
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const U='http://localhost:8124/stop-and-pose.html?test&fast';
const cfg=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(Object.assign({shufP:false},o)))).toString('base64');
const NAMES=['Sue','Tina','Una','Vera','Wilma','Xena','Yara'];
async function play(P,{vote=true,skip=false}={}){
  const log=[];
  for(let g=0;g<400;g++){
    const ph=await P.evaluate(()=>{const R=window.__sp.S().run;return R?R.phase:'setup'});
    if(ph==='final')break;
    if(ph==='intro'){const d=await P.evaluate(()=>{const R=window.__sp.S().run,r=R.rounds[R.i];return {i:R.i,ph:r.photog,pose:r.pose.n,pair:r.pose.p,groups:r.groups,bride:R.bride}});log.push(d);await P.click('#main')}
    else if(ph==='dance'){await sleep(300)}
    else if(ph==='freeze'){await P.click('#main')}
    else if(ph==='snap'){await P.click('#main')}
    else if(ph==='rank'){
      if(skip){await P.click('#skipv')}
      else{const n=await P.evaluate(()=>document.querySelectorAll('.jrow').length);
        for(let k=0;k<n;k++){await P.locator('[data-mark="'+k+':4"]').click()}
        await P.click('#main')}}
    await sleep(60)}
  return log}
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:1280,height:720}});const P=await c.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));
// ---- private link carries names, nothing in the page itself
const html=await (await fetch('http://localhost:8124/stop-and-pose.html')).text();
T('no names are written into the public page',!NAMES.concat(['Sarah','Hinda','Araba','Wishes','Lovemark','Eugenia','Fidaus']).some(n=>html.includes(n+'\n')||html.includes('>'+n+'<')));
await P.goto(U);await sleep(300);await P.evaluate(()=>localStorage.clear());
await P.goto(U+'&x=1'+cfg({names:NAMES.join('\n'),bride:'Sue',points:true,auto:true}));await sleep(400);
T('link fills in the names and the bride',await P.evaluate(()=>document.getElementById('nm').value.split('\n').length===7&&document.getElementById('br').value==='Sue'));
T('link is cleared from the address bar',!(await P.evaluate(()=>location.hash)));
T('the cameraman and the royal wave are in the default poses',await P.evaluate(()=>/Dedicated cameraman/.test(document.getElementById('ps').value)&&/Royal balcony wave/.test(document.getElementById('ps').value)));
await P.click('#go');await sleep(300);
const st=await P.evaluate(()=>window.__sp.S().run);
T('6 rounds for 6 non-bride players',st.rounds.length===6,st.rounds.length);
T('the dedicated cameraman always plays',st.rounds.some(r=>/Dedicated cameraman/.test(r.pose.n)),st.rounds.map(r=>r.pose.n).join(' / '));
const hi=await P.evaluate(()=>{const R=window.__sp.S().run,r=R.rounds[0];const big=document.querySelector('.big'),foot=document.querySelector('.foot');return {big:big&&big.textContent,fs:big&&parseFloat(getComputedStyle(big).fontSize),ff:foot&&parseFloat(getComputedStyle(foot).fontSize),foot:foot&&foot.textContent,pose:r.pose.n,ph:r.photog}});
T('pose is the headline, photographer is a smaller footnote and judge',hi.big===hi.pose&&hi.fs>hi.ff*2&&/is the photographer and judge/.test(hi.foot)&&hi.foot.includes(hi.ph),JSON.stringify(hi));
const log=await play(P);
const ph=log.map(x=>x.ph);
const prs=log.filter(x=>x.pair);const seen={};let rep=0;prs.forEach(x=>x.groups.forEach(g=>{for(let a=0;a<g.length;a++)for(let b=a+1;b<g.length;b++){const k=[g[a],g[b]].sort().join('|');if(seen[k])rep++;seen[k]=1}}));
T('partner poses never repeat a pair across the night',prs.length===3&&rep===0,prs.length+' partner rounds, '+rep+' repeats');
const gp=log.find(x=>/group photo/i.test(x.pose));
T('the group photo is last, one group of all 7 on the tripod',!!gp&&gp.groups.length===1&&gp.groups[0].length===7&&gp.groups[0].includes(gp.ph)&&log[log.length-1]===gp,gp&&JSON.stringify(gp.groups));
T('the group photo is always in the night',!!gp);
T('the bride never photographs',!ph.includes('Sue'),ph.join());
T('everyone else photographs exactly once',new Set(ph).size===6&&ph.length===6);
T('the bride poses in every round',log.every(x=>x.groups.some(g=>g.includes('Sue'))));
T('the photographer never poses, except in the tripod group photo',log.every(x=>/group photo/i.test(x.pose)||!x.groups.some(g=>g.includes(x.ph))));
const pr=log.filter(x=>x.pair);
T('partner poses: everyone is in exactly one group, 6 posers = 3 pairs',pr.length>0&&pr.every(x=>x.groups.length===3&&x.groups.every(g=>g.length===2)&&new Set(x.groups.flat()).size===6),pr.length);
const fin=await P.evaluate(()=>{const R=window.__sp.S().run;return {phase:R.phase,sc:R.scores,tot:Object.values(R.scores).reduce((a,b)=>a+b,0)}});
T('game reaches the end',fin.phase==='final');
T('every poser scored 4 in every round: 5 rounds x 6 posers x 4 + group photo 7 x 4 = 148',fin.tot===148,fin.tot);
const body=await P.evaluate(()=>document.body.innerText);
T('everyone is on the board, bride included, with an average out of 5',/winner of stop and pose/i.test(body)&&/Sue[\s\S]*4\.0 avg/.test(body)&&/pick the photo/i.test(body));
const night=await P.evaluate(()=>JSON.parse(localStorage.getItem('gcg-night-v1')));
T('the result is saved for the night with a winner',night&&night.games['stop-and-pose']&&night.games['stop-and-pose'].winners.length>=1&&night.games['stop-and-pose'].board.length===7,night&&JSON.stringify(night.games['stop-and-pose'].winners));

await P.locator('[data-fav="2"]').click();T('bride can pick the photo of the night',/Photo of the night:/.test(await P.evaluate(()=>document.body.innerText)));
// ---- reload mid game keeps state
await P.click('#again');await sleep(200);await P.click('#main');await sleep(100);
const before=await P.evaluate(()=>window.__sp.S().run.i);await P.reload();await sleep(400);
T('reload keeps the game',await P.evaluate(()=>!!window.__sp.S().run)&&before===await P.evaluate(()=>window.__sp.S().run.i));
// ---- odd numbers: bride + 4 = 4 posers per round (3 non-photographers + bride = even) ; use bride + 5 => 5 posers
await P.evaluate(()=>{localStorage.clear()});
await P.goto(U+'&x=2'+cfg({names:'Sue\nTina\nUna\nVera\nWilma\nXena',bride:'Sue',points:false,auto:true}));await sleep(400);
await P.click('#go');await sleep(300);const log2=await play(P);
const od=log2.filter(x=>x.pair);
T('odd numbers: one group of three, nobody left out',od.length>0&&od.every(x=>x.groups.some(g=>g.length===3)&&new Set(x.groups.flat()).size===5),JSON.stringify(od[0]&&od[0].groups));
T('voting off: no points handed out',await P.evaluate(()=>Object.values(window.__sp.S().run.scores).every(v=>v===0)));
// ---- skip voting
await P.evaluate(()=>{localStorage.clear()});
await P.goto(U+'&x=3'+cfg({names:NAMES.join('\n'),bride:'Sue',points:true,auto:true}));await sleep(300);await P.click('#go');await sleep(200);await play(P,{skip:true});
T('skipping every vote leaves all scores at zero',await P.evaluate(()=>Object.values(window.__sp.S().run.scores).every(v=>v===0)));
// ---- no bride: everyone photographs
await P.evaluate(()=>{localStorage.clear()});
await P.goto(U+'&x=4'+cfg({names:'A1\nB2\nC3\nD4',bride:'',points:true,auto:true}));await sleep(300);await P.click('#go');await sleep(200);const log3=await play(P);
T('no bride: everyone takes a turn behind the camera',new Set(log3.map(x=>x.ph)).size===4);
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
