const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,200)+']':''));c?ok++:bad++};
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=[];for(let i=0;i<24;i++)people.push(['p'+i,'Guest'+i,'Ghana',i%13,i%12,'']);
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(150);
await P.click('[data-a=night]');await sleep(100);await P.click('[data-a=startshow]');await sleep(300);
await P.evaluate(()=>{go('sessionintro');beginSession()});await sleep(100);
const fresh=async()=>{await P.evaluate(()=>{startTurn()});await sleep(60)};
// 1. reveal length
await fresh();
const r1=await P.evaluate(()=>{const c=S.cur;agoo();return{revFor:S.revUntil-Date.now(),rev:S.rev,missed:c,turnS:S.turnS,screen:S.screen}});
T('1) Agoo shows the meaning for 7 seconds',r1.revFor>6500&&r1.revFor<=7000&&r1.rev===r1.missed,JSON.stringify(r1));
// 2. only correct or Agoo
const r2=await P.evaluate(()=>({right:typeof right,agoo:typeof agoo,pass:typeof pass,skip:typeof skip}));
T('2) only two answers exist: correct and Agoo (no pass or skip)',r2.right==='function'&&r2.agoo==='function'&&r2.pass==='undefined'&&r2.skip==='undefined',JSON.stringify(r2));
// 3. time runs out on a live card
await fresh();
const c3=await P.evaluate(()=>{S.endsAt=Date.now()+250;return S.cur});await sleep(700);
const r3=await P.evaluate(()=>({screen:S.screen,rev:S.rev,turnS:S.turnS,left:S.revUntil-Date.now()}));
T('3) time runs out on a card: it counts as Agoo and the meaning shows 7 seconds',r3.screen==='turn'&&r3.rev===c3&&r3.turnS===1&&r3.left>5500,JSON.stringify(r3)+' card '+c3);
await P.evaluate(()=>{S.revUntil=Date.now()+200});await sleep(700);
T('   after the meaning, the turn ends',(await P.evaluate(()=>S.screen))==='turnend','');
// 4. time runs out during a meaning: no extra miss
await fresh();
await P.evaluate(()=>{agoo();S.endsAt=Date.now()+150});await sleep(600);
const r4=await P.evaluate(()=>({screen:S.screen,turnS:S.turnS}));
T('4) time runs out while a meaning is showing: still one miss, turn waits',r4.screen==='turn'&&r4.turnS===1,JSON.stringify(r4));
await P.evaluate(()=>{S.revUntil=Date.now()+150});await sleep(600);
T('   then the turn ends',(await P.evaluate(()=>S.screen))==='turnend','');
// 5. going back after Agoo: back to the missed card, forward gives a NEW card
await fresh();
const r5=await P.evaluate(()=>{const first=S.cur;agoo();const seenAfter=S.cur;S.rev=null;undo();const back=S.cur;const nowS=S.turnS;S.hist.length;agoo();S.revUntil=0;S.rev=null;draw();const forward=S.cur;return{first,seenAfter,back,nowS,forward}});
T('5) back after Agoo returns to the missed card and un-counts the miss',r5.back===r5.first&&r5.nowS===0,JSON.stringify(r5));
T('   going forward again shows a different card, not the one they already saw',r5.forward!==r5.seenAfter&&r5.forward!==r5.first,JSON.stringify(r5));
// 6. going back after a correct answer
await fresh();
const r6=await P.evaluate(()=>{const first=S.cur;const t0=(S.turns||[]).length;const sc0=S.teams[S.ti].sc[S.si];right();const ended=S.screen;undo();const back=S.cur,sc1=S.teams[S.ti].sc[S.si];return{first,ended,back,sc0,sc1,screen:S.screen,turnC:S.turnC,turns:(S.turns||[]).length-t0}});
T('6) a right answer ends the turn; Undo reopens it on the same card and takes the point away',r6.ended==='turnend'&&r6.screen==='turn'&&r6.back===r6.first&&r6.sc1===r6.sc0&&r6.turnC===0&&r6.turns===0,JSON.stringify(r6));
// 7. no repeats while stepping back and forth through a whole turn
await fresh();
const r7=await P.evaluate(()=>{const seen=[S.cur];let dup=0;for(let i=0;i<20;i++){if(i%3==2){undo()}else{agoo();S.rev=null}if(seen.indexOf(S.cur)>=0&&i%3!=2)dup++;seen.push(S.cur)}return{dup,n:seen.length}});
T('7) stepping back and forth never brings the same new card twice',r7.dup===0,JSON.stringify(r7));
T('no JavaScript errors',errs.length===0,errs.join(' | '));
console.log('pass',ok,'fail',bad);await b.close()})();
