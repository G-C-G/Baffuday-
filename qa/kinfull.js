const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,150)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w)=>[id,n,loc,t,w,''];
const people=[];const L=[['Ghana',20],['United Kingdom',12],['United States',10],['Canada',2],['Germany',4],['Nigeria',6]];let k=0;
for(const [loc,c] of L)for(let i=0;i<c;i++){people.push(mk('p'+k,'P'+k,loc,k%13,(k*5)%12));k++}
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));
async function runEvent(rounds,cardsPerTurn,late){
 await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
 const chunks=[people.slice(0,20),people.slice(20,40),people.slice(40),people.slice(5,15)];
 await P.click('[data-a=pastebox]');
 for(const ch of chunks){await P.fill('#pst',enc(ch));await P.click('[data-a=addpaste]');await sleep(120)}
 const n0=await P.evaluate(()=>S.pool.length);
 const sug=await P.locator('button[data-a=pick]').first().innerText();
 await P.locator('button[data-a=pick]').first().click();await sleep(200);
 await P.fill('#rc',String(rounds)).catch(()=>{});await P.evaluate(r=>{S.rounds=r},rounds);
 const teams=await P.evaluate(()=>S.draft.map(t=>t.m.length));
 await P.click('[data-a=startshow]');await sleep(200);
 const log={};let turns=0,guard=0,frozen=0,bad2=0;
 while(guard++<4000){
  const st=await P.evaluate(()=>S.screen);
  if(st==='end')break;
  if(st==='opening'){await P.evaluate(()=>go('sessionintro'));continue}
  if(st==='turn'){
    await P.evaluate(({cpt,log})=>{
      var cardsN=cpt;var key=S.si+'|'+S.ti;window.__log=window.__log||{};var L=window.__log[key]=window.__log[key]||[];
      for(var i=0;i<cpt;i++){L.push(S.cur);if(!card(S.cur))window.__bad=(window.__bad||0)+1;if(i<cardsN-1){agoo();S.revUntil=0;S.rev=null;draw()}else right()}
      endTurn()},{cpt:cardsPerTurn,log});turns++;continue}
  if(late&&st==='sessionintro'){const si=await P.evaluate(()=>S.si);if(si===1&&!(await P.evaluate(()=>window.__late))){
     await P.evaluate(()=>{window.__late=1});
     const before=await P.evaluate(()=>S.pool.length);
     await P.evaluate((c)=>addCode(c),enc([mk('late1','Late One','Ghana',2,3),mk('late2','Late Two','United Kingdom',4,6)]));
     const after=await P.evaluate(()=>({pool:S.pool.length,teams:S.teams.reduce((a,t)=>a+t.m.length,0)}));
     T('late arrivals join the people list and a team, not the card deck',after.pool===before+2&&after.teams===n0+2,JSON.stringify({before,n0,after}))}}
  await P.evaluate(()=>adv());await sleep(5);
 }
 const res=await P.evaluate(()=>({scr:S.screen,log:window.__log,bad:window.__bad||0,sc:S.teams.map(t=>t.sc)}));
 return {n0,sug,teams,res,turns}}
let r=await runEvent(3,8,true);
T('54 people loaded, the repeated code ignored',r.n0===54,r.n0);
console.log('suggestion:',r.sug,'| teams',JSON.stringify(r.teams));
T('the event runs to the end screen',r.res.scr==='end',r.res.scr);
let dups=0,short=0,keys=Object.keys(r.res.log||{});for(const k of keys){const a=r.res.log[k];if(new Set(a).size!==a.length)dups++}
T('no team sees a card twice in any theme ('+keys.length+' team-themes, '+r.turns+' turns)',dups===0,dups+' repeated');
T('every card dealt exists in the deck',r.res.bad===0,r.res.bad);
console.log('cards per team per theme:',Math.min(...keys.map(k=>r.res.log[k].length)),'to',Math.max(...keys.map(k=>r.res.log[k].length)));
// stress: far more rounds than the deck can cover
r=await runEvent(14,8,false);
keys=Object.keys(r.res.log||{});let freeze=0,maxrun=0;for(const k of keys){const a=r.res.log[k];let run=1;for(let i=1;i<a.length;i++){if(a[i]===a[i-1]){run++;maxrun=Math.max(maxrun,run)}else run=1}}
T('stress 14 rounds: reaches the end, never freezes on one card',r.res.scr==='end'&&maxrun<=1,'screen '+r.res.scr+' maxrun '+maxrun);
T('stress: every card exists',r.res.bad===0,r.res.bad);
console.log('stress cards per team per theme:',Math.min(...keys.map(k=>r.res.log[k].length)),'to',Math.max(...keys.map(k=>r.res.log[k].length)));
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
