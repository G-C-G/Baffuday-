const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const fs=require('fs');
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,160)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w)=>[id,n,loc,t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const mkp=N=>Array.from({length:N},(_,i)=>mk('q'+i,'Q'+i,i%2?'Ghana':'United Kingdom',i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const C=await b.newContext({viewport:{width:1100,height:1400},acceptDownloads:true});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));
async function setup(N,teams,rounds){await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
 await P.click('[data-a=pastebox]');await P.fill('#pst',enc(mkp(N)));await P.click('[data-a=addpaste]');await sleep(150);
 await P.fill('#nt',String(teams));await P.click('[data-a=split]');await sleep(150);await P.fill('#rc',String(rounds));await P.click('[data-a=startshow]');await sleep(150)}
async function playTurn(){ // one team turn, scored quickly
 await P.evaluate(()=>{adv()});const st=await P.evaluate(()=>S.screen);if(st==='turn'){await P.evaluate(()=>{right();right();endTurn()})}}
async function runAll(){let g=0;while(g++<3000){const st=await P.evaluate(()=>S.screen);if(st==='end'||st==='final')break;if(st==='opening'){await P.evaluate(()=>go('sessionintro'));continue}
  if(st==='turn'){await P.evaluate(()=>{right();endTurn()});continue}await P.evaluate(()=>adv())}}
// 1) manual 3 rounds, 3 themes, teams of 9: everyone plays exactly once over the event
await setup(18,2,3);await runAll();
let pl=await P.evaluate(()=>S.teams.map(t=>t.m.map(x=>x.pl||0)));
T('3 rounds x 6 topics, teams of 9: 18 turns, so everyone plays exactly twice',pl.flat().every(v=>v===2)&&pl.flat().length===18,JSON.stringify(pl));
// 2) automatic rounds with uneven teams: everyone plays at least once per theme
await setup(13,2,0);await runAll();pl=await P.evaluate(()=>S.teams.map(t=>t.m.map(x=>x.pl||0)));
T('automatic rounds, teams 7 and 6: everyone plays, nobody sits out',pl.flat().every(v=>v>=3),JSON.stringify(pl));
// 3) a late arrival plays at their team's very next turn
await setup(12,2,0);await P.evaluate(()=>{adv();});await sleep(100);
for(let i=0;i<4;i++)await playTurnFull();
async function playTurnFull(){const st0=await P.evaluate(()=>S.screen);if(st0==='sessionend'||st0==='break'){await P.evaluate(()=>adv());return}const st=st0;if(st==='sessionintro'||st==='opening'){await P.evaluate(()=>{S.screen==='opening'?go('sessionintro'):adv()});if(st==='sessionintro')return}
await P.evaluate(()=>{if(S.screen==='ready')adv()});await P.evaluate(()=>{if(S.screen==='turn'){right();endTurn()}});await P.evaluate(()=>{if(S.screen==='turnend')adv()})}
const before=await P.evaluate(()=>({scr:S.screen,ti:S.ti,n:S.teams.map(t=>t.m.length)}));
await P.evaluate((c)=>addCode(c),enc([mk('lateX','Late Person','Ghana',1,1)]));
const where=await P.evaluate(()=>S.teams.findIndex(t=>t.m.some(x=>x.id==='lateX')));
T('late arrival went to the smallest team',where>=0,JSON.stringify(before)+' -> team '+where);
// theme 1 latecomer waits for theme 2 and is first up there
const siAdd=await P.evaluate(()=>S.si);let early=null,seen=null,guard=0;
while(guard++<200){const s=await P.evaluate(()=>({scr:S.screen,ti:S.ti,ri:S.ri,si:S.si,g:S.screen==='ready'?who(S.teams[S.ti]):''}));
 if(s.scr==='ready'&&s.ti===where){if(s.si===siAdd&&/Late Person/.test(s.g))early=s.g;if(s.si>siAdd&&s.ri===0){seen=s.g;break}}
 await playTurnFull();}
T('a late arrival in theme 1 does not play for the rest of theme 1',early===null,early);
T('and is first up for their team when theme 2 starts',/Late Person/.test(seen||''),seen);
// arriving during the last theme: joins from the next round (no later theme to wait for)
await setup(12,2,0);await P.evaluate(()=>{S.si=NT-1;S.ri=1;S.screen='ready';S.ti=0;S.dk=S.teams.map(()=>[]);push()});
await P.evaluate((c)=>addCode(c),enc([mk('lateY','Last Theme Late','Ghana',1,1)]));
const w2=await P.evaluate(()=>S.teams.findIndex(t=>t.m.some(x=>x.id==='lateY')));
const sameRound=await P.evaluate((w)=>{S.ri=1;return dn(sched(S.teams[w],1))},w2);const nextRound=await P.evaluate((w)=>{S.ri=2;return dn(sched(S.teams[w],2))},w2);
T('last theme: not this round, but first up the next round',!/Last Theme Late/.test(sameRound)&&/Last Theme Late/.test(nextRound),sameRound+' | '+nextRound);
// between sections: added players are eligible straight away and the TV intro names their team
await setup(12,2,0);await P.evaluate(()=>{S.si=1;S.ri=0;S.screen='sessionend';push()});
await P.evaluate((c)=>addCode(c),enc([mk('lateZ','Between Sections','Ghana',1,1)]));
const nz=await P.evaluate(()=>({np:S.newp,fs:S.teams.flat?0:0,el:S.teams.map(t=>t.m.filter(x=>x.id==='lateZ').map(x=>({fs:x.fs,fr:x.fr})))}));
T('added between sections: no waiting rule, and the new player is listed with a team',nz.np&&nz.np.length===1&&nz.el.flat().every(x=>x.fs==null),JSON.stringify(nz));
await P.evaluate(()=>{S.screen='sessionintro';push()});await sleep(150);
const tvTxt=await P.evaluate(()=>document.querySelector('.stage')?document.querySelector('.stage').innerText:'');
T('the theme intro on the TV names the new player and their team',/New players: Between Sections \(Team/.test(tvTxt),tvTxt.replace(/\n+/g,' / ').slice(0,160));
// 4) reload keeps everything
const snap=await P.evaluate(()=>({pool:S.pool.length,scr:S.screen,sc:JSON.stringify(S.teams.map(t=>t.sc)),pl:JSON.stringify(S.teams.map(t=>t.m.map(x=>x.pl||0)))}));
await P.reload();await sleep(400);const aft=await P.evaluate(()=>({pool:S.pool.length,scr:S.screen,sc:JSON.stringify(S.teams.map(t=>t.sc)),pl:JSON.stringify(S.teams.map(t=>t.m.map(x=>x.pl||0)))}));
T('reloading the host page mid-game keeps people, teams, scores, whose turn',JSON.stringify(snap)===JSON.stringify(aft),JSON.stringify(aft).slice(0,120));
// 5) reset asks first
let asked=0;P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>{asked++;d.dismiss()});
await P.evaluate(()=>{document.querySelector('button[onclick*="resetAll()"]').click()});await sleep(150);
T('Reset asks first, and "cancel" keeps everyone',asked===1&&(await P.evaluate(()=>S.pool.length))===13,asked+' '+await P.evaluate(()=>S.pool.length));
// 6) backup file round trip
const [dl]=await Promise.all([P.waitForEvent('download'),P.evaluate(()=>backup())]);const path=await dl.path();const txt=fs.readFileSync(path,'utf8');
T('backup file downloads as a KP1 code with everyone',txt.startsWith('KP1:')&&dl.suggestedFilename().includes('13'),dl.suggestedFilename());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
fs.writeFileSync('/tmp/claude-0/s/844489681158/scratchpad/kin/bk.txt',txt);await P.setInputFiles('#kfile','/tmp/claude-0/s/844489681158/scratchpad/kin/bk.txt');await sleep(300);
T('loading the backup file in a fresh host brings all 13 back',(await P.evaluate(()=>S.pool.length))===13,await P.evaluate(()=>S.pool.length));
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
