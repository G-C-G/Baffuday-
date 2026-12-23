const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,260)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w)=>[id,n,loc,t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:12},(_,i)=>mk('p'+i,'Guest'+i,'Ghana',i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const C=await b.newContext({viewport:{width:1100,height:1600},acceptDownloads:true});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(100);
await P.fill('#nt','2');await P.click('[data-a=split]');await P.click('[data-a=modea]');await P.fill('#sc','45');await P.fill('#rc','2');await P.click('[data-a=startshow]');await sleep(150);
async function round(){let g=0;while(g++<150){const s=await P.evaluate(()=>S.screen);if(s==='sessionend')return;if(s==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(s==='turn'){await P.evaluate(()=>{right();endTurn()});continue}await P.evaluate(()=>adv())}}
await round();await P.evaluate(()=>{paint()});await sleep(100);
let txt=await P.evaluate(()=>document.body.innerText);
T('after round 1 the host sees a Players list with yet to play and played counts',/PLAYERS/i.test(txt)&&/4 played/.test(txt)&&/8 yet to play/.test(txt),(txt.match(/\d+ yet to play[^\n]*/)||[])[0]);
T('each played person is marked played with the round number',/played \(round 1\)/.test(txt),'');
const nPlayed=await P.evaluate(()=>S.teams.flatMap(t=>t.m).filter(x=>x.pd>0).length);T('4 people are saved as played (2 teams x 2 guessers)',nPlayed===4,nPlayed);
// backup file keeps statuses
await P.reload();await sleep(300);
const [dl]=await Promise.all([P.waitForEvent('download'),P.evaluate(()=>backup())]);const path='/tmp/claude-0/s/844489681158/scratchpad/kin/backup-played.txt';await dl.saveAs(path);
const bt=fs.readFileSync(path,'utf8');T('the backup file includes who has played',/KPS1:/.test(bt)&&/KP1:/.test(bt),bt.slice(0,40));
const after=await P.evaluate(()=>S.teams.flatMap(t=>t.m).filter(x=>x.pd>0).length);T('played status survives a page reload',after===4,after);
// priority: next call-out never includes a played person while unplayed remain
await P.evaluate(()=>adv());await sleep(80);
const co=await P.evaluate(()=>S.teams.map((t,i)=>callNames(i,2)));const played=await P.evaluate(()=>S.teams.flatMap(t=>t.m).filter(x=>x.pd>0).map(dn));
T('the next call-out only lists people yet to play',co.flat().every(n=>!played.includes(n)),JSON.stringify(co));
// manually bring a played person back
const back=played[0];await P.evaluate((n)=>{const ti=S.teams.findIndex(t=>t.m.some(x=>dn(x)===n));S.rosM=S.rosM||{};S.rosM[ti+'.0']=n;push();paint()},back);
const co2=await P.evaluate((n)=>{const ti=S.teams.findIndex(t=>t.m.some(x=>dn(x)===n));return callNames(ti,2)},back);T('the host can still put a played person back on the list by hand',co2.includes(back),back+' '+JSON.stringify(co2));
// toggle a played person back to yet to play
await P.evaluate(()=>paint());await sleep(60);
await P.evaluate((n)=>{const id=S.teams.flatMap(t=>t.m).find(x=>dn(x)===n).id;pdToggle(id)},back);
const st2=await P.evaluate((n)=>S.teams.flatMap(t=>t.m).find(x=>dn(x)===n).pd||0,back);T('tapping a played name makes them yet to play again',st2===0,st2);
// fresh host: load the backup file; statuses and people come back, and are still there after teams are formed
const Q=await C.newPage();Q.on('pageerror',e=>errs.push('q:'+e.message));Q.addInitScript(AUTOASK);Q.evaluate(AUTOASK).catch(()=>{});Q.on('dialog',d=>d.accept());await Q.goto('http://localhost:8124/kin-host.html');await Q.evaluate(()=>localStorage.clear());await Q.goto('http://localhost:8124/kin-host.html');
await Q.setInputFiles('#kfile',path);await sleep(300);
const pl2=await Q.evaluate(()=>({n:S.pool.length,played:S.pool.filter(x=>x.pd>0).length}));T('loading the backup in a fresh host restores 12 people and 4 played',pl2.n===12&&pl2.played===4,JSON.stringify(pl2));
await Q.fill('#nt','2');await Q.click('[data-a=split]');await sleep(120);const inTeams=await Q.evaluate(()=>S.draft.flatMap(t=>t.m).filter(x=>x.pd>0).length);T('the played marks carry into the new teams',inTeams===4,inTeams);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
