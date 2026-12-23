const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,260)+']':''));c?ok++:bad++};
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const mk=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(['g'+i,'Guest'+String(i).padStart(2,'0'),'Ghana',i%13,i%12,'','',i%12]);return r};
(async()=>{const b=await chromium.launch();const errs=[];
const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.on('dialog',d=>d.accept());
const U='http://localhost:8124/kin-host.html';await P.goto(U);await P.evaluate(()=>localStorage.clear());await P.goto(U);
await P.click('[data-a=pastebox]');await P.fill('#pst',mk(1,24).map(x=>enc([x])).join('\n'));await P.click('[data-a=addpaste]');await sleep(150);
await P.click('[data-a=night]');await P.fill('#ts','4');await P.click('[data-a=startshow]');await sleep(200);
// ---- from here on we stay in projector mode: nothing but the stage on screen
await P.evaluate(()=>{PRES=true;go('sessionintro')});await sleep(150);
const inPres=async()=>P.evaluate(()=>PRES&&!!document.querySelector('.stage')&&!document.querySelector('.host'));
let k=0;const play=async(boost)=>P.evaluate(b=>{if(S.screen=='sessionintro')beginSession();let g=0,n=0;while(S.screen!='sessionend'&&g++<300){if(S.screen=='ready')startTurn();else if(S.screen=='turn'){const c=(b&&n==1)?9:(n%3)+1;for(let i=0;i<c;i++)right();n++;endTurn()}else if(S.screen=='turnend')nextTeam();else break}return S.screen},boost);
let sc=await play(false);T('round 1 played while in projector mode',sc==='sessionend'&&await inPres(),sc);
// sessionend -> + panel, add late people
await P.keyboard.press('i');await sleep(150);
let pt=await P.evaluate(()=>document.getElementById('addm').innerText);
T('+ opens the control panel on top of the projected screen (still presenting)',/People for the next round/.test(pt)&&await inPres(),'');
fs.writeFileSync(D+'pres-a.txt',mk(25,30).map(x=>enc([x])).join('\n'));await P.setInputFiles('#addf',D+'pres-a.txt');await sleep(300);
pt=await P.evaluate(()=>document.getElementById('addm').innerText);
T('late people added from a file; Played / Not played yet / Late arrivals sections show',/6 players added and ready/.test(pt)&&/Late arrivals \(6\)/.test(pt)&&/Played \(4\)/.test(pt),(pt.match(/Late arrivals \(\d+\)/)||[])[0]);
T('end-game button is in the panel',/End the game here and announce the winners/.test(pt),'');
await P.keyboard.press('Escape');await sleep(100);await P.keyboard.press('Enter');await sleep(200);
let scr=await P.evaluate(()=>S.screen);T('Enter goes to the break, still presenting',scr==='break'&&await inPres(),scr);
// break: panel has the call box
await P.keyboard.press('i');await sleep(150);
pt=await P.evaluate(()=>document.getElementById('addm').innerText);
T('panel at the break has team name, Call these 4 names, Here / Missing swap, and Start round 2',/Team name/.test(pt)&&/Call these 4 names/.test(pt)&&/Missing, swap/.test(pt)&&/Start round 2/.test(pt),(pt.match(/Start round[^\n]*/)||[])[0]);
await P.fill('#tnm2','Red Stars');await P.press('#tnm2','Tab');await sleep(200);
let tv=await P.evaluate(()=>{const a=document.getElementById('st');return a?a.innerText:''});
T('team name appears on the projected screen behind the panel',/Red Stars/.test(tv),(tv.match(/Playing[^\n]*/)||[])[0]);
const before=await P.evaluate(()=>S.teams[S.si].m.map(x=>x.n));
await (await P.$$('#addm [data-a=miss]'))[1].click();await sleep(200);
const after=await P.evaluate(()=>S.teams[S.si].m.map(x=>x.n));
T('Missing, swap inside the panel: one person replaced, team still 4',after.length===4&&after.join()!==before.join()&&before[1]!==after[1],before[1]+' -> '+after[1]);
tv=await P.evaluate(()=>document.getElementById('st').innerText);T('the projected list updates straight away',tv.includes(after[1]),'');
for(let i=0;i<4;i++){await (await P.$$('#addm [data-a=here]'))[i].click();await sleep(60)}
pt=await P.evaluate(()=>document.getElementById('addm').innerText);T('all 4 tapped Here: panel says 4 of 4 here',/4 of 4 here/.test(pt)&&!/not here yet\)/.test(pt),(pt.match(/\d of 4 here/)||[])[0]);
await P.screenshot({path:D+'pres_panel.png'});
await P.click('#addm [data-a=rollgo]');await sleep(200);
scr=await P.evaluate(()=>S.screen+'|'+!!document.getElementById('addm'));T('Start in the panel closes it and starts the round',scr==='sessionintro|false'&&await inPres(),scr);
await P.keyboard.press('Enter');await sleep(100);sc=await play(true);
// round 3 then end the game from the panel
await P.keyboard.press('Enter');await sleep(150);await P.keyboard.press('Enter');await sleep(100);await P.keyboard.press('Enter');await sleep(100);
sc=await play(false);T('round 3 played',sc==='sessionend',sc);
await P.keyboard.press('i');await sleep(150);
await P.click('#addm [data-a=endgame]');await sleep(300);
scr=await P.evaluate(()=>S.screen);T('End the game button in the panel goes to the winners screen',scr==='final'&&await inPres(),scr);
tv=await P.evaluate(()=>document.getElementById('st').innerText);
T('winners screen: 1st and 2nd teams (ties share a place)',/1st/.test(tv)&&/2nd/.test(tv),tv.replace(/\n+/g,' | '));
T('winners screen: fastest player with their team',/Fastest player/.test(tv)&&/9 right in one turn/.test(tv),(tv.match(/Fastest[^\n]*/)||[])[0]);
await P.screenshot({path:D+'pres_final.png'});
await P.keyboard.press('Enter');await sleep(150);scr=await P.evaluate(()=>S.screen);T('Enter then shows the closing screen, still in projector mode',scr==='end'&&await inPres(),scr);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
