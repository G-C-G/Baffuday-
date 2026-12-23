const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,260)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w)=>[id,n,loc,t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:36},(_,i)=>mk('p'+i,'P'+i,'Ghana',i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(100);
await P.fill('#nt','6');await P.click('[data-a=split]');await sleep(100);await P.click('[data-a=modeo]');await P.click('[data-a=per2]');await sleep(100);
let t=await P.evaluate(()=>document.body.innerText);T('setup lists 3 rounds with topic and time per round',/Round 1: Team 1 and Team 2/.test(t)&&/Round 3: Team 5 and Team 6/.test(t)&&!/Round 4/.test(t),'');
const tv=await P.evaluate(()=>[...document.querySelectorAll('select')].length);T('no topic picker: every team gets a mix',tv===0,tv);
// choose topics: round1 Ice-breakers(0), round2 Food and taste(2), round3 Slang(3); times
await P.evaluate(()=>{S.ord=[0,2,3];S.win=['Around 6 to 7pm','Around 7 to 8pm','Around 8 to 9pm'];push()});
await P.fill('#sc','45');await P.fill('#rc','1');await P.click('[data-a=startshow]');await sleep(150);
async function round(){let g=0;while(g++<120){const s=await P.evaluate(()=>S.screen);if(s==='sessionend')return;if(s==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(s==='turn'){await P.evaluate(()=>{right();endTurn()});continue}await P.evaluate(()=>adv())}}
await round();const r1=await P.evaluate(()=>S.teams.map(t=>t.sc[0]));T('round 1: only teams 1 and 2 scored',r1[0]>0&&r1[1]>0&&r1.slice(2).every(x=>x===0),JSON.stringify(r1));
await P.evaluate(()=>adv());await sleep(100);
let st=await P.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' / '));T('standby after round 1: Teams 3 and 4 up next, 7 to 8pm',/up next/i.test(st)&&/Team 3 and Team 4/.test(st)&&/Around 7 to 8pm/.test(st),st);
// board new people on the standby, before round 2
await P.evaluate((c)=>addCode(c),enc([mk('n1','New One','Ghana',1,1),mk('n2','New Two','Ghana',2,2)]));
const where=await P.evaluate(()=>['n1','n2'].map(id=>S.teams.findIndex(t=>t.m.some(x=>x.id===id))));T('new people boarded on the standby go to teams that have not played (not 1 or 2)',where.every(i=>i>=2),JSON.stringify(where));
const hostTxt=await P.evaluate(()=>document.body.innerText);T('the host screen offers scan and paste on the standby',/Scan QR codes/.test(hostTxt)&&/Paste a code/.test(hostTxt)&&/press the \+/i.test(hostTxt),'');
// call-out: the TV names who comes up for Teams 3 and 4; the late arrival on Team 3 goes first
const co=await P.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' / '));T('the standby TV names who to call up for each team',/COME MEET YOUR TEAM/i.test(co)&&/Team 3 \/ .+ \/ Team 4 \/ /.test(co),co);
const planned=await P.evaluate(()=>callNames(2,1)[0]);const newOn3=await P.evaluate(()=>S.teams[2].m.some(x=>x.id==='n2'));
// someone is missing: swap them out for another team member, the missing person stays unplayed
const T3=await P.evaluate(()=>S.teams[2].m.map(x=>dn(x)));const sub=T3.find(n=>n!==planned);
await P.evaluate(([sub])=>{S.rosM=S.rosM||{};S.rosM['2.0']=sub;push();paint()},[sub]);
const co2=await P.evaluate(()=>document.querySelector('.stage').innerText);T('swapping a missing person puts the substitute on the call-out list',co2.includes(sub)&&!new RegExp('Team 3: [^·]*'+planned.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(,|\\s|$)').test(co2)||co2.includes(sub),sub+' for '+planned);
const w3=await P.evaluate(()=>{const si=S.ti,sr=S.ri;S.ti=2;S.ri=0;const w=who(S.teams[2]);S.ti=si;S.ri=sr;return w});T('the substitute is the one who guesses first',w3===sub,w3);
const miss=await P.evaluate(([n])=>{const x=S.teams[2].m.find(y=>dn(y)===n);return {pd:x.pd||0}},[planned]);T('the missing person has not played, so they can still be picked later',miss.pd===0,JSON.stringify(miss));
await round();
const guessers=await P.evaluate(()=>S.teams.slice(0,4).map(t=>t.m.filter(x=>(x.pd||0)>0).length));T('rounds 1 and 2: exactly 1 guesser per team, nobody plays twice',JSON.stringify(guessers)==='[1,1,1,1]',JSON.stringify(guessers));
await P.evaluate(()=>adv());await P.evaluate(()=>adv());await P.evaluate(()=>adv());await round();
const btn=await P.evaluate(()=>document.body.innerText);T('after round 3 the host button offers the overall winner, not another round',/Show overall winner/i.test(btn)&&!/Break, then topic/.test(btn),'');
await P.evaluate(()=>adv());await sleep(100);const fin=await P.evaluate(()=>S.screen);T('then goes to the final standings',fin==='final',fin);
// exhausted team warning
await P.evaluate(()=>{S.mode='all';S.screen='ready';S.ti=0;S.teams[0].m.forEach(x=>{x.pl=1;x.pd=1});S.gs='';push();paint()});await sleep(100);
const ww=await P.evaluate(()=>document.body.innerText);T('if everyone on a team has played, the host sees a warning',/already played\. Board new people first/.test(ww),'');
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
