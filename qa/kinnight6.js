const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,260)+']':''));c?ok++:bad++};
const mk=(id,n,t,w)=>[id,n,'Ghana',t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:63},(_,i)=>mk('p'+i,'P'+i,i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:2400}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
let t=await P.evaluate(()=>document.body.innerText);
T('host page: TV button, and separate blocks for tablet check-in, audience check-in and your phone collector',/Open the TV \/ projector screen/.test(t)&&/FOR THE 2 TABLETS/i.test(t)&&/Tablet check-in/.test(t)&&/FOR THE AUDIENCE/i.test(t)&&/Audience check-in/.test(t)&&/Phone QR collector/.test(t),'');
const hrefs=await P.evaluate(()=>[...document.querySelectorAll('a[target=_blank]')].map(a=>a.getAttribute('href')));T('the links point to kin-door, kin-collect and kin-plan',['kin-door.html','kin-collect.html','kin-plan.html'].every(h=>hrefs.includes(h)),hrefs.join(','));
T('links: tablets kin-door, audience kin-door?me=1, sign, collector, plan',['kin-door.html','kin-door.html?me=1','kin-sign.html','kin-collect.html','kin-plan.html'].every(h=>hrefs.includes(h)),hrefs.join(','));
for(const h of ['kin-door.html','kin-collect.html','kin-plan.html']){const r=await P.request.get('http://localhost:8124/'+h);T('link target loads: '+h,r.status()===200,r.status())}
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(100);
await P.click('[data-a=night]');await sleep(200);
let s=await P.evaluate(()=>({m:S.mode,per:S.per,rounds:S.rounds,roll:S.roll,size:S.size,teams:S.draft.map(t=>t.m.length)}));
T('"The night" uses the waiting pool: no teams made in advance, one team of up to 10 per round',s.m==='solo'&&s.per===1&&s.roll===1&&s.size===10&&s.teams.length===0,JSON.stringify(s));
t=await P.evaluate(()=>document.body.innerText);T('setup says 6 rounds, 2 an hour, 20 to 22 people each hour',/6 rounds, 2 an hour/.test(t)&&/20 to 22 people/.test(t),(t.match(/6 rounds, 2 an hour[^\n]*/)||[])[0]);
const wins=await P.evaluate(()=>[...document.querySelectorAll('input[placeholder^="Time window"]')].map(i=>i.value));
T('time windows: rounds 1-2 6 to 7pm, 3-4 7 to 8pm, 5-6 8 to 9pm',JSON.stringify(wins)===JSON.stringify(['Around 6 to 7pm','Around 6 to 7pm','Around 7 to 8pm','Around 7 to 8pm','Around 8 to 9pm','Around 8 to 9pm']),JSON.stringify(wins));
await P.click('[data-a=startshow]');await sleep(150);
async function round(){let g=0;while(g++<200){const sc=await P.evaluate(()=>S.screen);if(sc==='sessionend')return;if(sc==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(sc==='turn'){await P.evaluate(()=>{right();endTurn()});continue}await P.evaluate(()=>adv())}}
await round();await sleep(100);
const r1=await P.evaluate(()=>S.teams.map(t=>t.m.filter(x=>x.pd>0).length));T('round 1: all 10 or 11 people of Team 1 played, nobody else',r1[0]>=10&&r1.slice(1).every(n=>n===0),JSON.stringify(r1));
await P.evaluate(()=>{MENUOPEN=true;syncEnd()});T('when the round ends, the Gold Coast logo menu offers Announce the winners',!!(await P.$('#endbar [data-es=end]')),'');await P.evaluate(()=>{MENUOPEN=false;syncEnd()});
await P.evaluate(()=>adv());await sleep(80);
await P.evaluate(()=>stopHere());await sleep(120);
let fin=await P.evaluate(()=>({s:S.screen,t:document.body.innerText}));T('ending after round 1 goes to the winners screen',fin.s==='final',fin.s);
for(let k=0;k<12;k++){await P.evaluate(()=>{adv()});await sleep(60)}const e=await P.evaluate(()=>S.screen);T('then the game ends completely on the closing screen',e==='end',e);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
