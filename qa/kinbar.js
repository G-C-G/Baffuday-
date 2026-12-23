const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,220)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');await sleep(300);
await P.evaluate(()=>{const ppl=[];for(let i=0;i<24;i++)ppl.push({id:'p'+i,n:'Guest'+i,b:'Ghana',t:i%13,w:i%12,h:'',k:'',g:i%5,pl:0});S.pool=ppl;S.roll=1;S.mode='solo';S.per=1;S.size=10;S.rounds=0;push()});await sleep(300);
T('no control bar on the setup page',!(await P.$('#hbar')));await P.evaluate(()=>{start()});await sleep(500);
await sleep(200);
const st=()=>P.evaluate(()=>({sc:S.screen,c:S.turnC,s:S.turnS,paused:!!S.paused}));
const btn=a=>P.locator('#hbar [data-hb='+a+']');
// slides before the turn: no bar at all
let g=0;while((await st()).sc!=='ready'&&g++<8){const s0=await st();if(s0.sc==='count'){await P.evaluate(()=>{S.cdEnd=Date.now()})}T('no bar on the '+s0.sc+' slide',!(await P.$('#hbar')),s0.sc);await P.evaluate(()=>adv());await sleep(250)}
T('no bar on the first-player introduction',(await st()).sc==='ready'&&!(await P.$('#hbar')));
await P.evaluate(()=>adv());await sleep(300);let a=await st();T('turn starts',a.sc==='turn',a.sc);
T('bar appears for the turn with Correct, Agoo, Undo, Pause',!!(await P.$('#hbar [data-hb=right]'))&&!!(await P.$('#hbar [data-hb=agoo]'))&&!!(await P.$('#hbar [data-hb=undo]'))&&!!(await P.$('#hbar [data-hb=pause]'))&&!(await P.$('#hbar [data-hb=next]')));
await P.screenshot({path:'/tmp/claude-0/s/844489681158/scratchpad/bar_turn.png'});await btn('agoo').click();await sleep(200);a=await st();T('Agoo button skips (one miss, turn stays open)',a.sc==='turn'&&a.s===1&&a.c===0,JSON.stringify(a));
await P.evaluate(()=>{S.revUntil=0;S.rev=null;draw();push()});await sleep(200);
await btn('pause').click();await sleep(150);a=await st();T('Pause button pauses',a.paused===true,JSON.stringify(a));
T('and the button now says Resume',/Resume/.test(await btn('pause').innerText()));
await btn('pause').click();await sleep(150);a=await st();T('Resume continues',a.paused===false,JSON.stringify(a));
await btn('right').click();await sleep(250);a=await st();T('Correct button scores and ends the turn',a.sc==='turnend'&&a.c===1,JSON.stringify(a));
await btn('undo').click();await sleep(250);a=await st();T('Undo button reopens the turn and removes the point',a.sc==='turn'&&a.c===0,JSON.stringify(a));
await btn('right').click();await sleep(250);T('after a correct answer the bar offers Undo and Next',!!(await P.$('#hbar [data-hb=undo]'))&&!!(await P.$('#hbar [data-hb=next]'))&&!(await P.$('#hbar [data-hb=right]')));await btn('next').click();await sleep(300);a=await st();T('Next after a turn goes to the next guesser and the bar goes away',a.sc==='ready'&&!(await P.$('#hbar')),JSON.stringify(a));await P.evaluate(()=>adv());await sleep(300);
await btn('hide').click();await sleep(200);T('Hide collapses the bar to a small Controls button',!!(await P.$('#hbar [data-hb=show]'))&&!(await P.$('#hbar [data-hb=right]')));
await btn('show').click();await sleep(200);T('Controls brings it back',!!(await P.$('#hbar [data-hb=right]')));
const f=await P.evaluate(()=>document.activeElement&&document.activeElement.tagName);T('clicking a button does not steal the keyboard (Space still works)',f!=='BUTTON',f);
T('no JavaScript errors',errs.length===0,errs.join('|'));
console.log('pass',ok,'fail',bad);await b.close()})();
