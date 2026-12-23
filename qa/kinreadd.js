const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,300)+']':''));c?ok++:bad++};
const mk=(id,n,t,w)=>[id,n,'Ghana',t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:30},(_,i)=>mk('p'+i,'P'+i,i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:2600}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(100);
await P.click('[data-a=modeo]');await P.fill('#nt','3');await P.click('[data-a=split]');await sleep(100);await P.fill('#rc','0');await P.click('[data-a=startshow]');await sleep(150);
async function round(){let g=0;while(g++<200){const sc=await P.evaluate(()=>S.screen);if(sc==='sessionend')return;if(sc==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(sc==='turn'){await P.evaluate(()=>{right();endTurn()});continue}await P.evaluate(()=>adv())}}
// 3 teams of 10 -> 3 rounds, then people run out
await round();await P.evaluate(()=>adv());await round();await P.evaluate(()=>adv());await round();
let st=await P.evaluate(()=>({scr:S.screen,si:S.si,last:lastSi(),teams:S.teams.length,played:S.teams.flatMap(t=>t.m).filter(x=>x.pd>0).length}));
T('30 people, 3 teams: after round 3 everyone has played and no round is left',st.scr==='sessionend'&&st.last===2&&st.teams===3&&st.played===30,JSON.stringify(st));
let txt=await P.evaluate(()=>document.body.innerText);T('the host button says show the overall winner (no more rounds yet)',/Show overall winner/i.test(txt),'');
T('the panel explains no team is set and a new one will be made',/Next round: no team is set for it yet/.test(txt),(txt.match(/Next round:[^\n]*/)||[])[0]);
const t1score=await P.evaluate(()=>JSON.stringify(S.teams[0].sc));
// click "+ next round" beside one played person
await P.click('[data-a=addp]');await sleep(100);
let s2=await P.evaluate(()=>({teams:S.teams.length,n:S.teams[3]&&S.teams[3].m.length,nm:S.teams[3]&&S.teams[3].name,pd:S.teams[3]&&S.teams[3].m.map(x=>x.pd),last:lastSi()}));
T('one click on "+ next round" makes a new Team 4 with that person, yet to play',s2.teams===4&&s2.n===1&&s2.nm==='Team 4'&&s2.pd[0]===0&&s2.last===3,JSON.stringify(s2));
// type more names
const first=await P.evaluate(()=>S.teams[3].m[0].n);const others=Array.from({length:12},(_,i)=>'P'+i).filter(n=>n!==first).slice(0,9);await P.fill('#ann',others.join(', ')+', Nobody Here');await P.click('[data-a=addnext]');await sleep(100);
s2=await P.evaluate(()=>({n:S.teams[3].m.length,teams:S.teams.length,msg:document.getElementById('msg')&&document.getElementById('msg').textContent}));
txt=await P.evaluate(()=>document.body.innerText);
T('typed names join the same new team (10 people), and a name that does not exist is reported',s2.n===10&&s2.teams===4,JSON.stringify(s2));
T('the report says who was added and what was not found',/Nobody Here/.test(s2.msg||'')||/Not found: Nobody Here/.test(txt),(s2.msg||'').slice(0,160));
T('the old team keeps its played marks and its score',await P.evaluate(()=>S.teams[0].m.every(x=>x.pd>0))&&await P.evaluate((a)=>JSON.stringify(S.teams[0].sc)===a,t1score),'');
const cnt=await P.evaluate(()=>document.body.innerText.match(/(\d+) yet to play[^\n]*?(\d+) played/));T('totals count each person once (30 people, 10 yet to play again)',cnt&&+cnt[1]===10&&+cnt[2]===20,cnt&&cnt[0]);
txt=await P.evaluate(()=>document.body.innerText);T('the host button now offers another round instead of the final',/Break, then round 4|Round 4/.test(txt)&&!/Show overall winner/.test(txt),(txt.match(/(Break, then round \d|Round \d)/)||[])[0]);
// go on: the new team plays round 4, topic 4, everyone yet to play
await P.evaluate(()=>adv());await sleep(80);let b1=await P.evaluate(()=>({scr:S.screen,tv:document.body.innerText.match(/COME MEET YOUR TEAM[\s\S]*?Want to play/i)}));T('standby calls up Team 4 with the re-added people',b1.scr==='break'&&b1.tv&&/Team 4/.test(await P.evaluate(()=>document.body.innerText)),b1.tv&&b1.tv[0].slice(0,120));
await P.evaluate(()=>adv());await sleep(80);await round();
const r4=await P.evaluate(()=>({si:S.si,t4:S.teams[3].m.map(x=>x.pd),t4sc:S.teams[3].sc}));T('round 4: all 10 people on Team 4 guessed once again',r4.si===3&&r4.t4.every(v=>v===1)&&r4.t4.length===10,JSON.stringify(r4));
// next round: add one more person into a team that already exists is not needed; add to round 5 -> creates Team 5
await P.fill('#ann','P20');await P.click('[data-a=addnext]');await sleep(100);
const r5=await P.evaluate(()=>({teams:S.teams.length,n:S.teams[4]&&S.teams[4].m.length,last:lastSi()}));T('round 5: adding another person makes Team 5',r5.teams===5&&r5.n===1&&r5.last===4,JSON.stringify(r5));
// reload keeps it
await P.reload();await sleep(300);const rl=await P.evaluate(()=>({teams:S.teams.length,cp:S.teams.flatMap(t=>t.m).filter(x=>x.cp).length}));T('after a reload the re-added people and new teams are still there',rl.teams===5&&rl.cp===11,JSON.stringify(rl));
// limit: topic 6 reached
await P.evaluate(()=>{S.screen='sessionend';S.si=5;push();paint()});await sleep(60);
await P.fill('#ann','P3');await P.click('[data-a=addnext]');await sleep(80);const lim=await P.evaluate(()=>document.getElementById('msg').textContent);T('after the last topic it says there are no more rounds',/last topic|no more rounds/i.test(lim),lim);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
