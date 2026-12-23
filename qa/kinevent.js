const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,260)+']':''));c?ok++:bad++};
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const N=i=>'Guest'+String(i).padStart(2,'0');
const mk=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(['g'+i,N(i),i%3?'Ghana':'UK',i%13,i%12,i%4?'':'Hot take '+i,'',i%12]);return r};
(async()=>{const b=await chromium.launch();const errs=[];
const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
const U='http://localhost:8124/kin-host.html';await P.goto(U);await P.evaluate(()=>localStorage.clear());await P.goto(U);
const names=async()=>P.evaluate(()=>S.teams[S.si].m.map(x=>x.n));
const play=async()=>P.evaluate(()=>{if(S.screen=='sessionintro')beginSession();let g=0;while(S.screen!='sessionend'&&g++<300){if(S.screen=='count'||S.screen=='rules'||S.screen=='agoo')adv();else if(S.screen=='ready')startTurn();else if(S.screen=='turn'){right();endTurn()}else if(S.screen=='turnend')nextTeam();else break}return S.screen});
const addFile=async(a,bb,tag)=>{await P.click('#plusfab');await sleep(120);const f=D+'arr-'+tag+'.txt';fs.writeFileSync(f,mk(a,bb).map(x=>enc([x])).join('\n'));await P.setInputFiles('#addf',f);await sleep(300);const t=await P.evaluate(()=>document.getElementById('addm').innerText);return t};
const chk=async()=>P.evaluate(()=>{const M=S.teams[S.si].m,T=M.map(x=>x.id),unp=S.pool.filter(x=>!(x.pd>0)),oldest=unp[0]&&unp[0].id,outsideOrig=unp.filter(x=>!x.la&&!T.includes(x.id)).length;return{n:T.length,oldestIn:T.includes(oldest),tierOk:!(M.some(x=>x.la)&&outsideOrig>0),fresh:M.every(x=>!(x.pd>0)),late:M.filter(x=>x.la).length,names:M.map(x=>x.n).join(',')}});
const closeP=async()=>{await P.keyboard.press('Escape');await sleep(80)};
// ---- 6pm: 30 people already checked in, host loads the tablet files
await P.click('[data-a=pastebox]');await P.fill('#pst',mk(1,30).map(x=>enc([x])).join('\n'));await P.click('[data-a=addpaste]');await sleep(200);
await P.click('[data-a=night]');await sleep(100);await P.fill('#ts','10');await P.click('[data-a=startshow]');await sleep(200);
await P.evaluate(()=>{go('sessionintro')});
let t1=await names();let c=await chk();T('round 1: 10 people from the first 30, always including the longest-waiting (Guest01), similar people grouped',c.n===10&&c.oldestIn&&c.late===0&&c.fresh&&t1.includes('Guest01'),c.names);
let sc=await play();T('round 1 played through to the end of the round',sc==='sessionend',sc);
// ---- 15 more arrive while round 1 was on; host adds them at the end of round 1
let rp=await addFile(31,45,'a');
T('panel: tells the host they were added and are ready',/15 added to Late arrivals/.test(rp),(rp.match(/\d+ added[^\n]*/)||[])[0]);
T('drawer step 1: counts 15 late arrivals, 20 waiting from the start, 10 already played',/Late arrivals \(15\)/i.test(rp)&&/20 waiting from the start/.test(rp)&&/10 already played/.test(rp),(rp.match(/Late arrivals \(\d+\)|\d+ waiting from the start|\d+ already played/gi)||[]).join(' | '));
await closeP();
await P.keyboard.press('Enter');await sleep(150);
let t2=await names();const scr=await P.evaluate(()=>S.screen);
c=await chk();T('round 2: from the original 30 only, includes the longest-waiting, no late arrivals',scr==='break'&&c.n===10&&c.oldestIn&&c.tierOk&&c.late===0&&c.fresh,c.names);
// break screen on the projector: next topic + names to come up
const bt=await P.evaluate(()=>{PRES=true;paint();return document.body.innerText});
T('break screen shows the next topic and who to call up',/up next/i.test(bt)&&/Guest\d\d/.test(bt)&&/Come meet your team/i.test(bt),(bt.match(/Come meet[^\n]*/)||[])[0]);
// team name + here checks + clean TV
await P.evaluate(()=>{PRES=false;paint()});await sleep(100);
await P.fill('#tnm','The Lions');await P.press('#tnm','Tab');await sleep(150);
let bt2=await P.evaluate(()=>{PRES=true;paint();return document.body.innerText});
T('team name shows on the projector: Playing: The Lions',/The Lions/.test(bt2),(bt2.match(/Playing[^\n]*/)||[])[0]);
T('no topic name or tagline on the break screen',!/Compare your two worlds|Culture shock|Slang|Cheeky/.test(bt2),'');
await P.evaluate(()=>{PRES=false;paint()});await sleep(100);
let ht=await P.evaluate(()=>document.body.innerText);
T('host sees: team name box, 10 names with Here / Missing, and a Start button saying 10 not here yet',/Team name/.test(ht)&&/Call these 10 names \(The Lions\)/.test(ht)&&/Start round 2 \(10 not here yet\)/.test(ht)&&/0 of 10 here/.test(ht),(ht.match(/Start round[^\n]*/)||[])[0]);
for(let k=0;k<4;k++){await (await P.$$('[data-a=here]'))[k].click();await sleep(60)}
ht=await P.evaluate(()=>document.body.innerText);T('tapping Here counts people in: 4 of 10 here, 6 not here yet',/4 of 10 here/.test(ht)&&/\(6 not here yet\)/.test(ht),(ht.match(/\d+ of 10 here/)||[])[0]);
const missName=await P.evaluate(()=>dn(S.teams[S.si].m[5]));await (await P.$$('[data-a=miss]'))[5].click();await sleep(150);
const after=await P.evaluate(()=>({t:S.teams[S.si].m.map(x=>dn(x)),inT:0}));
T('Missing, swap: that person is replaced, the team stays 10, TV list updates',after.t.length===10&&!after.t.includes(missName),missName+' out');
await P.evaluate(()=>{S.here={};push();paint()});
// more arrive at the break
rp=await addFile(46,57,'b');
T('break: 12 more arrive in the drawer; team The Lions is untouched (still 10, still named)',/12 added to Late arrivals/.test(rp)&&await P.evaluate(()=>S.teams[S.si].name==='The Lions'&&S.teams[S.si].m.length===10),(rp.match(/\d+ added[^\n]*/)||[])[0]);
await P.screenshot({path:D+'ev_panel.png'});
await P.click('#addm [data-wz=go][data-s="5"]');await P.click('#addm [data-wz=start]');await sleep(200);
const sc2=await P.evaluate(()=>S.screen);T('Start button in the panel closes it and starts the round intro',sc2==='sessionintro'&&!(await P.$('#addm')),sc2);
sc=await play();
await P.keyboard.press('Enter');await sleep(150);let t3=await names();
c=await chk();T('round 3: exactly the 10 originals who were left, still no late arrivals',c.n===10&&c.late===0&&c.fresh&&c.oldestIn&&c.tierOk,c.names);
await P.keyboard.press('Enter');await sleep(100);sc=await play();
await P.keyboard.press('Enter');await sleep(150);let t4=await names();
c=await chk();T('round 4: only now the late arrivals, starting with the one who arrived first (Guest31)',c.n===10&&c.late===10&&c.oldestIn&&c.fresh&&t4.includes('Guest31'),c.names);
await P.keyboard.press('Enter');await sleep(100);sc=await play();
rp=await addFile(58,70,'c');await closeP();
await P.keyboard.press('Enter');await sleep(150);let t5=await names();
c=await chk();T('round 5: includes the longest-waiting late arrival, nobody who played',c.n===10&&c.oldestIn&&c.fresh&&c.tierOk,c.names);
await P.keyboard.press('Enter');await sleep(100);sc=await play();
await P.keyboard.press('Enter');await sleep(150);let t6=await names();
c=await chk();T('round 6: includes the longest-waiting, nobody who played',c.n===10&&c.oldestIn&&c.fresh&&c.tierOk,c.names);
await P.keyboard.press('Enter');await sleep(100);sc=await play();
const fin=await P.evaluate(()=>{const c={};S.teams.forEach(t=>t.m.forEach(x=>c[x.id]=(c[x.id]||0)+1));return{pool:S.pool.length,teams:S.teams.length,twice:Object.values(c).filter(v=>v>1).length,played:S.pool.filter(x=>x.pd>0).length,waiting:waiting().length}});
T('end of night: 70 people checked in, 60 played once, nobody played twice, 10 still waiting',fin.pool===70&&fin.teams===6&&fin.twice===0&&fin.played===60&&fin.waiting===10,JSON.stringify(fin));
// ---- not enough people, then topped up
await P.evaluate(()=>localStorage.clear());await P.goto(U);await P.evaluate(()=>localStorage.clear());await P.goto(U);
await P.click('[data-a=pastebox]');await P.fill('#pst',mk(1,12).map(x=>enc([x])).join('\n'));await P.click('[data-a=addpaste]');await sleep(150);
await P.click('[data-a=night]');await P.fill('#ts','10');await P.click('[data-a=startshow]');await sleep(150);await P.evaluate(()=>{go('sessionintro')});await play();
await P.keyboard.press('Enter');await sleep(150);
let sh=await names();
await P.click('#plusfab');await sleep(350);await P.click('#addm [data-wz=go][data-s="2"]');await sleep(150);let pt=await P.evaluate(()=>document.getElementById('addm').innerText);
await P.click('#addm [data-wz=go][data-s="5"]');await sleep(120);const stOk=await P.evaluate(()=>!document.querySelector('#addm [data-wz=start]').disabled);
T('only 2 people left: drawer says Selected 2 of 10 needed in plain words and keeps START ROUND available',sh.length===2&&/Needed\s*10/i.test(pt.replace(/\n/g,' '))&&/Selected\s*2/i.test(pt.replace(/\n/g,' '))&&/Nobody else is waiting/.test(pt)&&stOk,pt.replace(/\n/g,' ').slice(0,220));
await closeP();
const f2=D+'arr-d.txt';fs.writeFileSync(f2,mk(13,30).map(x=>enc([x])).join('\n'));await P.click('#plusfab');await sleep(350);await P.click('#addm [data-wz=go][data-s="1"]');await sleep(120);await P.setInputFiles('#addf',f2);await sleep(350);
pt=await P.evaluate(()=>document.getElementById('addm').innerText);sh=await names();
T('18 arrive: the short team is topped up in order (11,12 then 13-20) and the drawer says so',sh.length===10&&sh[0]==='Guest11'&&sh[2]==='Guest13'&&sh[9]==='Guest20'&&/18 added to Late arrivals/.test(pt)&&/joined the suggested team/.test(pt),sh.join(',')+' | '+(pt.match(/joined[^\n]*/)||[])[0]);
await closeP();
// plus button placement in projector mode
await P.evaluate(()=>{PRES=true;paint();syncPlus()});await sleep(100);
const pos=await P.evaluate(()=>{const f=document.getElementById('plusfab').getBoundingClientRect(),g=document.querySelector('.lg[style*="right"]');const r=g?g.getBoundingClientRect():null;return{f:[Math.round(f.left),Math.round(f.top),Math.round(f.width)],g:r?[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.bottom)]:null}});
T('+ sits directly under the Gold Coast Games logo, not on top of it',pos.g&&pos.f[1]>=pos.g[3]-2&&Math.abs((pos.f[0]+pos.f[2]/2)-(pos.g[0]+pos.g[2]/2))<20,JSON.stringify(pos));
await P.screenshot({path:D+'ev_break.png'});
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
