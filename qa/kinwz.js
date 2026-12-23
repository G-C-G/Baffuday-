const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,240)+']':''));c?ok++:bad++};
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const N=i=>'Guest'+String(i).padStart(2,'0');
const mk=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(['g'+i,N(i),i%3?'Ghana':'UK',i%13,i%12,i%4?'':'Hot take '+i,'',i%12]);return r};
(async()=>{const b=await chromium.launch();const errs=[];
const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
const U='http://localhost:8124/kin-host.html';await P.goto(U);await P.evaluate(()=>localStorage.clear());await P.goto(U);
const txt=async()=>P.evaluate(()=>{const d=document.getElementById('addm');return d?d.innerText:''});
const team=async()=>P.evaluate(()=>S.teams[S.si].m.map(x=>x.id));
const stat=async()=>P.evaluate(()=>({scr:S.screen,played:S.pool.filter(x=>x.pd>0).length,late:S.pool.filter(x=>x.la&&!(x.pd>0)).length,total:S.pool.length,names:S.teams[S.si]&&S.teams[S.si].m.length}));
const play=async()=>P.evaluate(()=>{if(S.screen=='sessionintro')beginSession();let g=0;while(S.screen!='sessionend'&&g++<300){if(S.screen=='count'||S.screen=='rules'||S.screen=='agoo')adv();else if(S.screen=='ready')startTurn();else if(S.screen=='turn'){right();endTurn()}else if(S.screen=='turnend')nextTeam();else break}return S.screen});
const open=async()=>{await P.click('#plusfab');await sleep(350)};
const step=async()=>P.evaluate(()=>S.wz&&S.wz.step);
const click=async s=>{await P.click('#addm '+s);await sleep(90)};
const addFile=async(a,bb,tag)=>{const f=D+'wz-'+tag+'.txt';fs.writeFileSync(f,mk(a,bb).map(x=>enc([x])).join('\n'));await P.setInputFiles('#addf',f);await sleep(350);return txt()};
// ---- 30 checked in, night mode, round 1 played
await P.click('[data-a=pastebox]');await P.fill('#pst',mk(1,30).map(x=>enc([x])).join('\n'));await P.click('[data-a=addpaste]');await sleep(200);
await P.click('[data-a=night]');await sleep(100);await P.fill('#ts','10');await P.click('[data-a=startshow]');await sleep(200);
await P.evaluate(()=>{go('sessionintro')});await play();
T('round 1 done, 10 played',(await stat()).played===10,JSON.stringify(await stat()));

// ===== ROUND 2: drawer layout
await open();
const lay=await P.evaluate(()=>{const d=document.getElementById('addm'),r=d.getBoundingClientRect();return{w:Math.round(r.width),right:Math.round(r.right),left:Math.round(r.left),cls:d.className,vw:innerWidth,stageVisible:!!document.querySelector('.stage')&&document.querySelector('.stage').getBoundingClientRect().width>600}});
T('drawer: compact right-hand panel (400-460px), not full screen',lay.cls.includes('wz')&&lay.w>=400&&lay.w<=460&&lay.right===lay.vw,JSON.stringify(lay));
T('drawer: the game screen stays visible behind it',lay.left>800&&lay.stageVisible,JSON.stringify(lay));
let t=await txt();
T('header: BETWEEN GAMES and the five steps',/BETWEEN GAMES/.test(t)&&['Arrivals','Players','Attendance','Team name','Start'].every(x=>t.toLowerCase().includes(x.toLowerCase())),t.slice(0,160));
T('step 1 opens first with a Skip: no new arrivals button',(await step())===1&&/Skip: no new arrivals/i.test(t)&&/Anyone new\?/.test(t),t.slice(0,120));
// 1. no new arrivals: skip straight to step 2
const before=await stat();
await click('[data-wz=skip]');t=await txt();
T('1) no new arrivals: Skip goes to step 2 (Select players)',(await step())===2&&/Select players/.test(t),t.slice(0,80));
const after=await stat();
T('skip changes nothing: no statuses changed, no flag set, step 1 marked skipped not done',before.played===after.played&&before.late===after.late&&await P.evaluate(()=>S.wz.st[1])==='skip',JSON.stringify(after));
T('step 2 shows Needed 10, Selected 10, Waiting 10 (20 available)',/Needed\s*10/i.test(t.replace(/\n/g,' '))&&/Selected\s*10/i.test(t.replace(/\n/g,' '))&&/Waiting\s*10/i.test(t.replace(/\n/g,' '))&&/20 available now/.test(t),t.replace(/\n/g,' ').slice(0,200));
const first=await team();
T('step 2: suggestion is 10 players from people who have not played, longest-waiting included',await P.evaluate(()=>{const M=S.teams[S.si].m,u=S.pool.filter(x=>!(x.pd>0));return M.length===10&&M.every(x=>!(x.pd>0)&&!x.la)&&M.some(x=>x.id==u[0].id)}),first.join());

// 7. back to add someone; 2. several arrivals; 3. duplicates
await click('[data-wz=back]');
T('7) Back returns to step 1',(await step())===1);
t=await addFile(31,35,'a');
T('2) several arrivals: 5 added to Late arrivals, shown with names',/5 added to Late arrivals/.test(t)&&/Guest31/.test(t),(t.match(/\d+ added[^\n]*/)||[])[0]);
let st=await stat();
T('new arrivals sit in Late arrivals (not Not played yet): 5 late, none played',st.late===5&&st.total===35,JSON.stringify(st));
t=await addFile(31,35,'a');
T('3) duplicate codes: same file again adds nobody, says already registered',/Nobody new in that file/.test(t)&&/5 already registered/.test(t)&&(await stat()).total===35,(t.match(/Nobody[^\n]*|\d+ already[^\n]*/g)||[]).join(' | '));
await P.fill('#addt',enc([['g31',N(31),'Ghana',1,1,'','',1]]));await click('#addgo');t=await txt();
T('duplicate by ID typed into the paste box is also ignored',(await stat()).total===35,(await stat()).total);
T('Skip is disabled once arrivals were added (Continue is the right action)',await P.evaluate(()=>document.querySelector('#addm [data-wz=skip]').disabled),'');await click('[data-wz=next]');
T('step 1 Continue marks it done and goes to step 2',(await step())===2&&await P.evaluate(()=>S.wz.st[1])==='done');
T('going back and forward kept the same suggested team (nothing silently lost)',JSON.stringify(await team())===JSON.stringify(first));
t=await txt();T('step 2 now counts 15 waiting and 25 available (20 + 5 late)',/Waiting\s*15/i.test(t.replace(/\n/g,' '))&&/25 available now/.test(t),t.replace(/\n/g,' ').slice(0,200));

// 8. change a selection: remove one, add a late arrival
const rm=first[0];await click('[data-wz=rm][data-id="'+rm+'"]');
let n1=(await team()).length;T('8) remove a player: team has 9, selected goes red and says add 1 more',n1===9&&/Add 1 more/.test(await txt()),n1);
await click('[data-wz=add][data-id="g33"]');
const tm=await team();
T('add a late arrival by tapping them: team is 10 again, removed player is not played and back in waiting',tm.length===10&&tm.includes('g33')&&!tm.includes(rm)&&await P.evaluate(id=>!(S.pool.find(x=>x.id==id).pd>0),rm),tm.join());
await click('[data-wz=sug]');const tm2=await team();T('Suggest again re-draws 10 from the eligible pool',tm2.length===10&&await P.evaluate(()=>S.teams[S.si].m.every(x=>!(x.pd>0))));
// re-select Guest33 for later checks
if(!tm2.includes('g33')){await click('[data-wz=rm][data-id="'+tm2[9]+'"]');await click('[data-wz=add][data-id="g33"]')}

// ===== step 3: attendance
await click('[data-wz=next]');t=await txt();
T('step 3 shows the list with HERE / NOT HERE',(await step())===3&&/Call them forward/.test(t)&&/HERE/.test(t)&&/NOT HERE/.test(t)&&/0 of 10 confirmed/.test(t),t.slice(0,150));
const cur=await team();
for(let i=0;i<4;i++)await click('[data-wz=here][data-id="'+cur[i]+'"]');
t=await txt();T('confirmed count updates: 4 of 10',/4 of 10 confirmed/.test(t),(t.match(/\d+ of 10 confirmed/)||[])[0]);
const missing=cur[4];
await click('[data-wz=away][data-id="'+missing+'"]');
T('5) NOT HERE shows a REPLACE button',await P.evaluate(id=>!!document.querySelector('#addm [data-wz=rep][data-id="'+id+'"]'),missing));
await click('[data-wz=rep][data-id="'+missing+'"]');t=await txt();
T('REPLACE lists eligible waiting players (nobody already on the team)',/Replace .* with:/.test(t)&&await P.evaluate(ids=>{const bs=[...document.querySelectorAll('#addm [data-wz=swap]')];return bs.length>0&&bs.every(x=>!ids.includes(x.getAttribute('data-with')))},cur),'');
const rep=await P.evaluate(()=>document.querySelector('#addm [data-wz=swap]').getAttribute('data-with'));
await click('[data-wz=swap][data-with="'+rep+'"]');
const tr=await team();
T('6) missing player replaced in their slot, no duplicates, missing player still counts as not played',tr.length===10&&tr[4]===rep&&!tr.includes(missing)&&new Set(tr).size===10&&await P.evaluate(id=>!(S.pool.find(x=>x.id==id).pd>0),missing),tr.join());
T('replacing did not restart the workflow (still step 3, 4 still confirmed)',(await step())===3&&/4 of 10 confirmed/.test(await txt()));
// back to step 2 and forward again: attendance preserved
await click('[data-wz=back]');const keepT=await team();
await click('[data-wz=next]');
T('back to step 2 and forward: selection and the 4 confirmations are preserved',JSON.stringify(await team())===JSON.stringify(keepT)&&/4 of 10 confirmed/.test(await txt()));
// skip step 3 must not mark anyone
await P.evaluate(()=>{S.here={};S.away={}});await click('[data-wz=skip]');
T('9) Skip on attendance goes to step 4 without marking anyone here',(await step())===4&&await P.evaluate(()=>Object.keys(S.here||{}).length)===0&&/0 confirmed/.test(await txt()));
await click('[data-wz=go][data-s="3"]');await click('[data-wz=all]');t=await txt();
T('All here button confirms all 10',/10 of 10 confirmed/.test(t),(t.match(/\d+ of 10 confirmed/)||[])[0]);
await click('[data-wz=next]');
await P.fill('#wztn','The Lions');await P.press('#wztn','Tab');await sleep(120);
T('step 4: team name saved on the team, final players and confirmation shown',await P.evaluate(()=>S.teams[S.si].name)==='The Lions'&&/10 players . 10 confirmed/.test(await txt()),(await txt()).slice(0,160));
await click('[data-wz=next]');t=await txt();
T('step 5 summary: round, topic, team name, players, everyone confirmed, START ROUND',(await step())===5&&/ROUND 2/.test(t)&&!/CULTURE SHOCK/i.test(t)&&/The Lions/.test(t)&&/Everyone is confirmed/.test(t)&&/START ROUND/.test(t),t.slice(0,200));

// 10. close and reopen
await click('[data-wz=close]');
T('10) close removes the panel but nothing is discarded',!(await P.$('#addm'))&&(await team()).length===10);
await open();t=await txt();
T('reopen: same round, same step 5, same team name and players',(await step())===5&&/The Lions/.test(t)&&/Everyone is confirmed/.test(t),t.slice(0,120));
await P.keyboard.press('Escape');await sleep(80);await P.keyboard.press('i');await sleep(150);
T('keyboard shortcut I still opens the drawer',!!(await P.$('#addm.wz')));
// 11. start
await click('[data-wz=start]');
const s1=await P.evaluate(()=>({scr:S.screen,name:S.teams[S.si].name,panel:!!document.getElementById('addm'),here:Object.keys(S.here||{}).length}));
T('11) START ROUND closes the panel and the game moves on to the round intro for The Lions',!s1.panel&&s1.scr==='sessionintro'&&s1.name==='The Lions',JSON.stringify(s1));
const lions=await team();await play();
const hist=await P.evaluate(ids=>({all:ids.every(id=>S.pool.find(x=>x.id==id).pd>0),missingOk:!(S.pool.find(x=>x.id=='g'+0)||{}).pd,played:S.pool.filter(x=>x.pd>0).length}),lions);
T('after the round: all 10 Lions marked played, total played 20, the replaced person still waiting',hist.all&&hist.played===20&&await P.evaluate(id=>!(S.pool.find(x=>x.id==id).pd>0),missing),JSON.stringify(hist));

// ===== ROUND 3 and 4: repeat the whole workflow, history intact
for(const rd of [3]){
  await open();
  T('round '+rd+': the drawer opens at step 1 again (fresh workflow, same player pool)',(await step())===1&&new RegExp('Round '+rd).test(await txt()),(await txt()).slice(0,80));
  const wasPlayed=(await stat()).played;
  await click('[data-wz=skip]');await click('[data-wz=next]');await click('[data-wz=all]');await click('[data-wz=next]');await click('[data-wz=next]');
  const tt=await P.evaluate(()=>S.teams[S.si].m.map(x=>({id:x.id,pd:x.pd,la:x.la})));
  T('12) round '+rd+': team is only people who have not played yet'+(rd==3?', original check-ins before late arrivals':''),tt.every(x=>!(x.pd>0))&&(rd==3?tt.every(x=>!x.la):true),tt.length+' players, late '+tt.filter(x=>x.la).length);
  await click('[data-wz=start]');await play();
  T('round '+rd+' played: history grew by exactly the team size, nothing reset',(await stat()).played===wasPlayed+tt.length,JSON.stringify(await stat()));
}
// ===== 4. not enough players: round 4 only has the 5 late arrivals left (35 people, 30 played)
await open();await click('[data-wz=skip]');t=await txt();const tl=t.replace(/\n/g,' ');
T('4) not enough players: Needed 10, Selected 5, clear message, Continue still enabled',/Needed\s*10/i.test(tl)&&/Selected\s*5/i.test(tl)&&/Nobody else is waiting/.test(t)&&await P.evaluate(()=>!document.querySelector('#addm [data-wz=next]').disabled),tl.slice(0,300));
T('the five picked are everyone left who has not played (1 from the start, 4 late)',await P.evaluate(()=>S.teams[S.si].m.length===5&&S.teams[S.si].m.every(x=>!(x.pd>0))&&S.teams[S.si].m.filter(x=>x.la).length===4));
const pl=await P.evaluate(()=>S.pool.find(x=>x.pd>0&&!S.teams[S.si].m.some(m=>m.id==x.id)).id);
await P.evaluate(()=>{document.querySelectorAll('#addm details').forEach(d=>d.open=true)});
await click('[data-wz=add][data-id="'+pl+'"]');
const tp=await P.evaluate(id=>S.teams[S.si].m.find(x=>x.id==id),pl);
T('a person who already played can be added by hand and is marked played before',!!tp&&tp.cp===1&&tp.pd===0,JSON.stringify(tp&&{cp:tp.cp,pd:tp.pd}));
// more people arrive: go back, add 5, forward
await click('[data-wz=back]');await addFile(36,40,'b');await click('[data-wz=next]');
const t4=await P.evaluate(()=>S.teams[S.si].m.map(x=>({id:x.id,cp:x.cp,pd:x.pd})));
T('back, add 5 new arrivals, forward: team topped up to 10 from the new arrivals, hand-added person kept',t4.length===10&&t4.some(x=>x.id==pl&&x.cp===1)&&t4.filter(x=>!x.cp).every(x=>!(x.pd>0)),t4.length);
await click('[data-wz=next]');await click('[data-wz=all]');await click('[data-wz=next]');await click('[data-wz=next]');await click('[data-wz=start]');await play();
// ===== round 5: one person left, then round 6: nobody
await open();await click('[data-wz=skip]');t=await txt();
T('round 5: only 1 waiting: Selected 1, Waiting 0',/Selected\s*1\b/i.test(t.replace(/\n/g,' '))&&await P.evaluate(()=>S.teams[S.si].m.length===1),t.replace(/\n/g,' ').slice(0,200));
await click('[data-wz=next]');await click('[data-wz=all]');await click('[data-wz=next]');await click('[data-wz=next]');await click('[data-wz=start]');await play();
await open();t=await txt();
await click('[data-wz=skip]');t=await txt();
T('round 6: nobody left: message explains, Continue and Skip are disabled, Back works',/Nobody else is waiting/.test(t)&&await P.evaluate(()=>document.querySelector('#addm [data-wz=next]').disabled&&document.querySelector('#addm [data-wz=skip]').disabled&&!document.querySelector('#addm [data-wz=back]').disabled),t.replace(/\n/g,' ').slice(0,260));
await click('[data-wz=back]');
await P.fill('#addt',enc([['g99',N(31),'Ghana',1,1,'','',1],['g98','Zed','Ghana',2,2,'','',2]]));await click('#addgo');t=await txt();
T('shared name: added but flagged with a Rename button for each',/Shared names/.test(t)&&await P.evaluate(()=>document.querySelectorAll('#addm [data-wz=ren]').length)>=2,(t.match(/Shared names[^\n]*/)||[])[0]);
await click('[data-wz=next]');await click('[data-wz=next]');t=await txt();
T('after arrivals, step 3 has a team to confirm',/Call them forward/.test(t)&&await P.evaluate(()=>S.teams[S.si].m.length)>=1,'');
await click('[data-wz=go][data-s="5"]');await click('[data-wz=end]');
T('End the game link announces the winners and closes the drawer',!(await P.$('#addm'))&&(await P.evaluate(()=>S.screen))==='final',await P.evaluate(()=>S.screen));
T('no JavaScript errors during the whole night',errs.length===0,errs.join(' | '));
console.log('pass '+ok+' fail '+bad);await P.screenshot({path:D+'wz-final.png'});await b.close()})();
