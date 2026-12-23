const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,170)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w)=>[id,n,loc,t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:60},(_,i)=>mk('p'+i,'P'+i,i%2?'Ghana':'United Kingdom',i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');for(let i=0;i<60;i+=20){await P.fill('#pst',enc(people.slice(i,i+20)));await P.click('[data-a=addpaste]');await sleep(100)}
await P.fill('#nt','6');await P.click('[data-a=split]');await sleep(150);
const sz=await P.evaluate(()=>S.draft.map(t=>t.m.length));T('60 people into 6 teams of 10',JSON.stringify(sz)==='[10,10,10,10,10,10]',JSON.stringify(sz));
await P.fill('#sc','45');await P.fill('#rc','1');await P.fill('#bk','2');await P.click('[data-a=startshow]');await sleep(200);
P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());const mode=await P.evaluate(()=>({m:S.mode,brk:S.brk}));T('6 teams default to one topic each, break set to 2 min',mode.m==='split'&&mode.brk===2,JSON.stringify(mode));
async function playTheme(){let g=0;while(g++<200){const st=await P.evaluate(()=>S.screen);if(st==='sessionend')return;if(st==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(st==='turn'){await P.evaluate(()=>{right();right();endTurn()});continue}await P.evaluate(()=>adv())}}
await playTheme();await P.evaluate(()=>adv());await sleep(150);
let bs=await P.evaluate(()=>({scr:S.screen,tv:(document.querySelector('.stage')||{innerText:''}).innerText.replace(/\n+/g,' / ')}));
T('after theme 1 a break screen shows a countdown',bs.scr==='break'&&/Short break \/ 1?\d:\d\d/.test(bs.tv)&&/2:00|1:5\d/.test(bs.tv),JSON.stringify(bs));
await P.evaluate((c)=>addCode(c),enc([mk('brk1','Break Joiner','Ghana',1,1)]));
const bt=await P.evaluate(()=>S.teams.findIndex(t=>t.m.some(x=>x.id==='brk1')));T('someone added in the break is placed in a team',bt>=0,bt);
await P.evaluate(()=>adv());await sleep(120);
const intro=await P.evaluate(()=>({scr:S.screen,t:document.querySelector('.stage').innerText.replace(/\n+/g,' / ')}));
T('ending the break goes to the theme 2 intro, naming the new player',intro.scr==='sessionintro'&&/Culture shock/.test(intro.t)&&/Break Joiner/.test(intro.t),intro.t);
await P.evaluate(()=>adv());await playTheme();await P.evaluate(()=>adv());await P.evaluate(()=>adv());await playTheme();await P.evaluate(()=>stopHere());await sleep(150);
const fin=await P.evaluate(()=>({scr:S.screen,t:document.querySelector('.stage').innerText.replace(/\n+/g,' / ')}));
T('stopping after topic 3 shows a champion for each of those 3 topics, not one overall winner',fin.scr==='final'&&/Topic champions/.test(fin.t)&&/Ice-breakers: Team/.test(fin.t)&&/Food and taste: Team/.test(fin.t),fin.t);
// no break when set to 0
await P.evaluate(()=>{S.brk=0;S.si=0;S.screen='sessionend';push()});await P.evaluate(()=>adv());const nb=await P.evaluate(()=>S.screen);T('a break of 0 minutes skips straight to the intro',nb==='sessionintro',nb);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
