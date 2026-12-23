const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,220)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');await sleep(300);
await P.evaluate(()=>{const ppl=[];for(let i=0;i<24;i++)ppl.push(['p'+i,'Name'+i,i%2?'Ghana':'United Kingdom',i%13,i%12,'',i%9,i%5]);S.pool=ppl.map(r=>({id:r[0],n:r[1],b:r[2],t:r[3],w:r[4],h:r[5],k:'',g:r[7]||0,pl:0}));push()});
await P.evaluate(()=>{S.roll=1;S.mode='solo';S.per=1;S.size=10;S.rounds=0;push();start()});await sleep(500);
const st=()=>P.evaluate(()=>({sc:S.screen,c:S.turnC,s:S.turnS,n:(S.turns||[]).length,last:(S.turns||[]).slice(-1)[0]||null,pts:S.teams[S.ti]?S.teams[S.ti].sc.reduce((a,x)=>a+(x||0),0):0}));
await P.evaluate(()=>{go('sessionintro');beginSession()});
await P.evaluate(()=>{let g=0;while(S.screen!='ready'&&g++<10)adv()});await sleep(100);
await P.evaluate(()=>startTurn());await sleep(150);
let a=await st();T('turn starts on the turn screen',a.sc==='turn',a.sc);
// Agoo twice: the card changes and the turn stays open
await P.evaluate(()=>{agoo();S.revUntil=0;S.rev=null;draw();agoo();S.revUntil=0;S.rev=null;draw()});a=await st();
T('saying Agoo keeps the same guesser on the turn and scores nothing',a.sc==='turn'&&a.c===0&&a.s===2&&a.n===0,JSON.stringify(a));
// one right answer ends the turn at once
await P.evaluate(()=>right());await sleep(100);a=await st();
T('the first right answer ends the turn straight away with one point',a.sc==='turnend'&&a.c===1&&a.n===1&&a.last&&a.last.c===1&&a.pts===1,JSON.stringify(a));
const txt=await P.evaluate(()=>document.querySelector('.stage')?document.querySelector('.stage').innerText:'');T('the TV says Got it and thanks the guesser, no points shown',/Got it/.test(txt)&&/Thank you/.test(txt)&&!/\b1 point\b/.test(txt),txt.replace(/\n+/g,' / '));
// right again on turnend does nothing
await P.evaluate(()=>right());a=await st();T('a second right on the end screen changes nothing',a.c===1&&a.pts===1,JSON.stringify(a));
// next guesser: time runs out with no right answer: 0 points
await P.evaluate(()=>{nextTeam&&0;});
await P.evaluate(()=>{adv()});await sleep(100);await P.evaluate(()=>{if(S.screen=='ready')startTurn()});await sleep(100);
await P.evaluate(()=>{S.endsAt=Date.now()-1});await sleep(400);await P.evaluate(()=>{S.revUntil=0;S.rev=null});await sleep(400);a=await st();
T('running out of time ends the turn with no point',a.sc==='turnend'&&a.last&&a.last.c===0&&a.pts===1,JSON.stringify(a));
// fastest player/team by time to get it right
const fs=await P.evaluate(()=>{S.turns=[{n:'Ama',t:'Team 1',c:1,r:1,ms:12000},{n:'Kofi',t:'Team 1',c:1,r:1,ms:7000},{n:'Esi',t:'Team 2',c:1,r:1,ms:5000},{n:'Yaw',t:'Team 2',c:0,r:1,ms:0}];S.teams=[{name:'Team 1',m:[],sc:[2]},{name:'Team 2',m:[],sc:[1]}];return fsData(2)});
const fp=fs.find(x=>x.k==='fastplayer'),ft=fs.find(x=>x.k==='fastteam');
T('fastest player is the shortest time to get it right',fp&&/Esi/.test(fp.n)&&/5 seconds/.test(fp.x),JSON.stringify(fp));
T('fastest team is the lowest average time (Team 2: 5s vs Team 1: 9.5s)',ft&&/Team 2/.test(ft.n)&&/5 seconds/.test(ft.x),JSON.stringify(ft));
T('no JavaScript errors',errs.length===0,errs.join('|'));
console.log('pass',ok,'fail',bad);await b.close()})();
