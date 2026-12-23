const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,230)+']':''));c?ok++:bad++};
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const names=['Ama','Kofi','Esi','Yaw','Abena','Kojo','Akosua','Kwame','Efua','Nana','Selasi','Mensah','Dede','Kwesi','Adjoa','Fiifi','Araba','Kweku','Maame','Ato','Sena','Kobby','Akua','Yaa','Eli','Naa','Kafui','Dzifa','Edem','Setor'];
const mk=(a,b)=>names.slice(a,b).map((n,i)=>['id'+(a+i),n,'Ghana',(a+i)%5+1,(a+i)%4+1,'']);
(async()=>{const b=await chromium.launch();const errs=[];
const P=await (await b.newContext({viewport:{width:1100,height:1800}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
const U='http://localhost:8124/kin-host.html';await P.goto(U);await P.evaluate(()=>localStorage.clear());await P.goto(U);
const add=async(a)=>{await P.click('[data-a=pastebox]').catch(()=>{});await P.fill('#pst',enc(a)+'\n');await P.click('[data-a=addpaste]');await sleep(150)};
await add(mk(0,24));
await P.click('[data-a=night]');await sleep(150);
let tx=await P.evaluate(()=>document.body.innerText);
T('night mode: setup asks only people per team, no group buttons',/people in each team/.test(tx)&&!/Group similar people/.test(tx),'');
await P.fill('#ts','10');await P.click('[data-a=startshow]');await sleep(300);await P.evaluate(()=>unpresent());await sleep(150);
let st=await P.evaluate(()=>({teams:S.teams.length,t0:S.teams[0].m.map(x=>x.n),pool:S.pool.length,scr:S.screen,roll:S.roll}));
T('start: only ONE team exists (10 people from the pool), the rest wait',st.teams===1&&st.t0.length===10&&st.pool===24,JSON.stringify(st));
await P.evaluate(()=>go('sessionintro'));await sleep(100);
await P.evaluate(()=>beginSession());await sleep(100);
// play team 1 quickly: every guesser
await P.evaluate(()=>{S.screen='sessionend';push();paint()});await sleep(100);
const t1=await P.evaluate(()=>S.teams[0].m.map(x=>x.id));
await P.evaluate(()=>{S.teams[0].m.forEach(x=>{x.pd=1;x.pl=1});push()});
// late arrivals while team 1 is "playing"/finished
await P.evaluate(()=>{});
await P.evaluate(t=>importText(t),enc(mk(24,27)));await sleep(150);
st=await P.evaluate(()=>({teams:S.teams.length,pool:S.pool.length,inT:S.teams[0].m.length}));
T('late people join the pool, not team 1',st.teams===1&&st.pool===27&&st.inT===10,JSON.stringify(st));
const w=await P.evaluate(()=>waiting().map(x=>x.n));T('waiting pool = everyone not in a team (17)',w.length===17,w.length);
await P.evaluate(()=>nextSession());await sleep(150);
st=await P.evaluate(()=>({scr:S.screen,si:S.si,t:S.teams[S.si].m.map(x=>x.n),ids:S.teams[S.si].m.map(x=>x.id)}));
T('break: team 2 is picked from the pool, nobody from team 1',st.scr==='break'&&st.si===1&&st.t.length===10&&st.ids.every(id=>!t1.includes(id)),JSON.stringify(st.t));
tx=await P.evaluate(()=>document.body.innerText);
console.log((tx.match(/[^\n]*call these names[^\n]*|[^\n]*Waiting pool[^\n]*/gi)||[]).join(' || '));T('host sees the names to call, a Missing button each, and the waiting pool',/call these 10 names/i.test(tx)&&/Missing, swap/.test(tx)&&/not played yet \(14\)/i.test(tx)&&/late arrivals \(3\)/i.test(tx),(tx.match(/[^\n]*not played yet[^\n]*/gi)||[]).join(' || '));
// someone missing
const first=await P.evaluate(()=>dn(S.teams[S.si].m[0]));
const btn=await P.$('[data-a=miss]');await btn.click();await sleep(150);
st=await P.evaluate(()=>({t:S.teams[S.si].m.map(x=>dn(x)),n:waiting().map(x=>dn(x))}));
T('Missing: that person leaves the team and goes back to the waiting pool, someone else takes their slot',st.t.length===10&&!st.t.includes(first)&&st.n.includes(first),first+' -> '+st.t[0]);
// add someone who already played (in team 1)
const pl=await P.evaluate(()=>dn(S.teams[0].m[0]));
await P.fill('input[list=allp2]',pl);await P.click('[data-a=addnext]');await sleep(150);
const ln=await P.evaluate(p=>S.teams[S.si].m.filter(x=>dn(x)===p).length,pl);
T('a person who already played can be added by name to the next team',ln===1,pl+' x'+ln);
// the pool never loses anyone
await P.evaluate(()=>{startNext()});await sleep(150);
const sum=await P.evaluate(()=>{const inT={};S.teams.forEach(t=>t.m.forEach(x=>inT[x.id]=1));return S.pool.every(x=>inT[x.id]||waiting().some(w=>w.id==x.id))&&S.pool.length});
T('nobody is lost: everyone is either in a team or waiting',sum===27,sum);
// run out of people
await P.evaluate(()=>{S.screen='sessionend';push();paint()});
await P.evaluate(()=>{S.teams.forEach(t=>t.m.forEach(x=>{x.pd=1}));S.teams.push({name:'x',m:waiting(),sc:[0,0,0,0,0,0]});S.si=S.teams.length-1;S.screen='sessionend';push()});
await P.evaluate(()=>nextSession());await sleep(120);
tx=await P.evaluate(()=>document.body.innerText);const sc=await P.evaluate(()=>S.screen);
T('pool empty: it does not start an empty round, it asks to add people or end the game',sc==='sessionend'&&/Nobody is left to play/.test(tx),sc);

// ---- turns per team vs team size
const Q=await (await b.newContext({viewport:{width:1100,height:1800}})).newPage();Q.on('pageerror',e=>errs.push('Q:'+e.message));Q.addInitScript(AUTOASK);Q.evaluate(AUTOASK).catch(()=>{});Q.on('dialog',d=>d.accept());
await Q.goto(U);await Q.evaluate(()=>localStorage.clear());await Q.goto(U);
await Q.click('[data-a=pastebox]');await Q.fill('#pst',enc(mk(0,6))+'\n');await Q.click('[data-a=addpaste]');await sleep(150);
await Q.click('[data-a=night]');await sleep(100);
let t2=await Q.evaluate(()=>document.body.innerText);T('setup shows both numbers: people per team and turns per team (max 12)',/people in each team \(max 12\)/.test(t2)&&await Q.evaluate(()=>document.getElementById('rc').max==='12'),'');
await Q.fill('#ts','12');await Q.evaluate(()=>{document.querySelector('details').open=true});await Q.fill('#rc','40');await Q.click('[data-a=startshow]');await sleep(250);
let g=await Q.evaluate(()=>({size:S.size,rounds:S.rounds,team:S.teams[0].m.length}));
T('team size and turns are both capped at 12; a team smaller than 12 still gets 12 turns',g.size===12&&g.rounds===12&&g.team===6,JSON.stringify(g));
await Q.evaluate(()=>{go('sessionintro');beginSession()});await sleep(100);
const plays=await Q.evaluate(()=>{const c={};for(let i=0;i<12;i++){const T0=S.teams[0],m=sched(T0,i);m.pl=(m.pl||0)+1;m.pd=1;c[m.n]=(c[m.n]||0)+1}return Object.values(c).sort()});
T('12 turns over 6 people: everyone plays exactly twice',plays.length===6&&plays.every(x=>x===2),JSON.stringify(plays));
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
