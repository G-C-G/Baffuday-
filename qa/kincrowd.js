const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,240)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w,h)=>[id,n,loc,t,w,h||''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:12},(_,i)=>mk('p'+i,'Guest'+i,['Ghana','Accra','Lagos'][i%3]||'Ghana',i%13,(i*5)%12,i%4==0?'take'+i:''));
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(100);
await P.fill('#nt','2');await P.click('[data-a=split]');await sleep(100);await P.click('[data-a=modea]');await P.fill('#sc','45');await P.fill('#rc','2');await P.click('[data-a=startshow]');await sleep(150);
await P.evaluate(()=>go('sessionintro'));await P.evaluate(()=>adv());await sleep(80);
let s=await P.evaluate(()=>({scr:S.screen,sched:who(S.teams[S.ti])}));T('first guesser is called up',s.scr==='ready'&&!!s.sched,JSON.stringify(s));
const missing=s.sched;
// team member swap: intro still shows the full details
const mate=await P.evaluate(()=>{const T=S.teams[S.ti];return T.m.map(dn).find(n=>n!==who(T))});
await P.evaluate((n)=>{S.gs=n;push();paint()},mate);await sleep(60);
let tv=await P.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' / '));T('a swapped-in teammate is introduced with full details',/Lives in/.test(tv)&&/If we became friends/.test(tv)&&tv.includes(mate),tv);
// someone from the crowd (other team)
const crowd=await P.evaluate(()=>{const o=S.teams[1-S.ti];return dn(o.m[0])});
await P.evaluate((n)=>{S.gs=n;push();paint()},crowd);await sleep(60);
tv=await P.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' / '));T('a person from the crowd (another team) is introduced with full details',/Lives in/.test(tv)&&tv.includes(crowd),tv);
await P.evaluate(()=>startTurn());await sleep(50);
const f=await P.evaluate(([c,m])=>({c:S.teams.flatMap(t=>t.m).filter(x=>dn(x)===c).map(x=>x.pd||0),m:S.teams.flatMap(t=>t.m).filter(x=>dn(x)===m).map(x=>x.pd||0)}),[crowd,missing]);
T('the crowd substitute now counts as played, the missing person does not',f.c.every(v=>v===1)&&f.m.every(v=>v===0),JSON.stringify(f));
await P.evaluate(()=>{right();endTurn()});
// next turn for the same team (round 2): the missing person is still eligible and is not a repeat
await P.evaluate(()=>{S.gs=''});
const pool=await P.evaluate((m)=>{const T=S.teams[0];const un=T.m.filter(x=>!(x.pd>0)).map(dn);return un.includes(m)||S.teams[1].m.filter(x=>!(x.pd>0)).map(dn).includes(m)},missing);T('the missing person is back in the unplayed pool',pool===true,missing);
const dup=await P.evaluate(()=>{const g=[];let guard=0;return 1});
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
