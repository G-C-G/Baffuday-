const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,230)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w,h)=>[id,n,loc,t,w,h||''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:60},(_,i)=>mk('p'+i,'P'+i,i%2?'Ghana':'United Kingdom',i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const C=await b.newContext({viewport:{width:1100,height:1400}});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');for(let i=0;i<60;i+=20){await P.fill('#pst',enc(people.slice(i,i+20)));await P.click('[data-a=addpaste]');await sleep(70)}
await P.fill('#nt','6');await P.click('[data-a=split]');await sleep(120);await P.click('[data-a=modeo]');await sleep(120);
const bal=await P.evaluate(()=>document.getElementById('bal').innerText);T('setup explains one team per round',/One team plays each round, 3 guessers each/.test(bal),bal.slice(0,150));
await P.fill('#sc','45');await P.fill('#mb','4');await P.click('[data-a=fit]');await sleep(100);const rs=await P.evaluate(()=>S.rounds);T('fit: 4 minutes a round with 45 s turns gives 2 guessers',rs===2,rs);
await P.click('[data-a=startshow]');await sleep(150);
async function playRound(){let g=0,turns=0;while(g++<120){const s=await P.evaluate(()=>S.screen);if(s==='sessionend')return turns;if(s==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(s==='turn'){await P.evaluate(()=>{right();right();endTurn()});turns++;continue}await P.evaluate(()=>adv())}return turns}
const t1=await playRound();T('round 1: only Team 1 plays, 2 guessers',t1===2&&await P.evaluate(()=>S.teams[0].sc[0]>0&&S.teams.slice(1).every(t=>t.sc[0]===0)),t1);
await P.evaluate(()=>adv());await sleep(100);
let tv=await P.evaluate(()=>({s:S.screen,t:document.querySelector('.stage').innerText.replace(/\n+/g,' / ')}));
T('between rounds the TV shows standings and the next team, no countdown',tv.s==='break'&&/Standings/.test(tv.t)&&/Next round \/ Culture shock/.test(tv.t)&&/Playing: Team 2/.test(tv.t)&&!/\d:\d\d/.test(tv.t.replace(/Team \d.\d+/g,'')),tv.t);
// an hour passes: reload the host page (state kept), add a late arrival, set a note
await P.reload();await sleep(400);
const kept=await P.evaluate(()=>({s:S.screen,p:S.pool.length,mode:S.mode,sc:S.teams[0].sc[0]}));T('after a reload (an hour later) everything is still there',kept.s==='break'&&kept.p===60&&kept.mode==='solo'&&kept.sc>0,JSON.stringify(kept));
await P.evaluate((c)=>addCode(c),enc([mk('late','Late Guest','Ghana',1,1)]));
const lt=await P.evaluate(()=>S.teams.findIndex(t=>t.m.some(x=>x.id==='late')));T('a late guest goes to a team that has not played yet (not Team 1)',lt>=1,lt);
await P.evaluate(()=>{S.nextAt='Next round around 9pm';push();paint()});tv=await P.evaluate(()=>document.querySelector('.stage').innerText);T('host note shows on the standby screen',/Next round around 9pm/.test(tv),'');
await P.evaluate(()=>adv());await sleep(100);const intro=await P.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' / '));T('round 2 intro says Team 2 plays this round',/Playing this round: Team 2/.test(intro),intro);
const t2=await (async()=>{await P.evaluate(()=>adv());let g=0,turns=0;while(g++<120){const s=await P.evaluate(()=>S.screen);if(s==='sessionend')return turns;if(s==='turn'){await P.evaluate(()=>{right();endTurn()});turns++;continue}await P.evaluate(()=>adv())}return turns})();
T('round 2: only Team 2 played',await P.evaluate(()=>S.teams[1].sc[1]>0&&S.teams[2].sc[1]===0&&S.teams[0].sc[1]===0),t2);
await P.evaluate(()=>stopHere());await sleep(100);const fin=await P.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' / '));
T('stopping now shows standings after 2 rounds',/After 2 rounds/.test(fin)&&/Team 1/.test(fin),fin);
await P.evaluate(()=>{S.per=2;push()});const pl2=await P.evaluate(()=>[0,1,2].map(si=>S.teams.map((_,i)=>plays(i,si)?i+1:0).filter(x=>x).join('+')));
T('2 teams per round: rounds are Teams 1+2, 3+4, 5+6',JSON.stringify(pl2)==='["1+2","3+4","5+6"]',JSON.stringify(pl2));
const bal2=await P.evaluate(()=>{S.screen='setup';return balance()});T('setup text says two teams play each round',/Two teams play each round/.test(bal2)&&/3 rounds cover every team/.test(bal2),bal2.slice(0,170));
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
