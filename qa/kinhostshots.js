const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/shots/hs/';fs.mkdirSync(D,{recursive:true});
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const NM=['Kofi','Ama','Kwesi','Efua','Yaw','Akua','Kojo','Abena','Kwame','Adwoa','Nana','Esi','Kobby','Maame','Yaa','Selasi','Dede','Mensah','Fiifi','Araba','Kweku','Naa','Ato','Sena','Edem','Setor','Kafui','Dzifa','Eli','Akosua','Mawuli','Kwabena','Ewurama','Yawa','Selorm'];
const HT=['Jollof is overrated','Cassava is better than rice','Pineapple belongs on pizza','','','Waakye is the king of breakfast'];
const mk=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(['g'+i,NM[i-1],i%3?'Ghana':'UK',i%13,i%12,HT[i%6],'',i%12]);return r};
const man=[];let n=0;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:860}});const P=await ctx.newPage();P.on('dialog',d=>d.accept());
const shot=async(sec,title,cap,opt)=>{if(!(opt&&opt.noscroll))await P.evaluate(()=>window.scrollTo(0,0));await sleep(80);n++;const f=D+String(n).padStart(2,'0')+'.png';await P.screenshot(Object.assign({path:f},opt&&opt.full?{fullPage:true}:{}));man.push({sec,title,cap,f})};
const U='http://localhost:8124/kin-host.html';await P.goto(U);await P.evaluate(()=>localStorage.clear());await P.goto(U);await sleep(400);
// ---- A. setup
await shot('A','Setup, top: the screens and the three check-in links','Open the TV screen, then the links: tablet check-in, audience phone check-in, your phone QR collector.');
await P.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await sleep(200);
await shot('A','Setup, bottom: people, teams, turns','1 People (load the files), 2 Teams (choose how the teams are made), 3 Turns and rounds, then Start the show.',{noscroll:true});
await P.evaluate(()=>window.scrollTo(0,0));
await P.click('[data-a=pastebox]');await P.fill('#pst',mk(1,30).map(x=>enc([x])).join('\n'));await P.click('[data-a=addpaste]');await sleep(250);
await P.click('[data-a=night]');await sleep(150);await P.fill('#ts','10');await sleep(100);
await P.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await sleep(200);
await shot('A','Setup after loading 30 people and choosing "The night"','The people list fills in. "The night: 6 rounds, 2 an hour" means no teams yet: each round draws a team from people who have not played.',{noscroll:true});
await P.click('[data-a=startshow]');await sleep(300);
// ---- B. live host
await P.evaluate(()=>window.scrollTo(0,0));await sleep(150);
await shot('B','Live host screen: before round 1','After Start the show. The host page now shows the call-out box, the preview of what the audience sees, the Present / Open TV buttons and the controls.');
{const h=await P.evaluate(()=>document.body.scrollHeight);await shot('B','Live host page, full length ('+h+'px tall)','This is the whole host page scrolled flat. The call-out box is at the top, the people intake in the middle, and the preview of what the audience sees is at the bottom. On a laptop you have to scroll to see the preview.',{full:true})}
await P.evaluate(()=>{go('sessionintro')});await sleep(250);
await shot('B','Live host screen: round 1 intro','The audience sees the round intro. The host presses Enter (or the button) to begin.');
await P.evaluate(()=>{beginSession()});await sleep(250);
await shot('B','Live host screen: a guesser is called up','The guesser\'s profile and hot take show on the projector. When ready, start the turn.');
await P.evaluate(()=>{startTurn()});await sleep(900);
await shot('B','Live host screen: a turn is running','The word is on the screen. Space = correct, A = Agoo (skip), U = undo, P = pause, F = finish.');
await P.evaluate(()=>{right();right();right();endTurn()});await sleep(250);
await shot('B','Live host screen: turn over','Shows the cards got right and skipped. Next turn goes to the next guesser in the team.');
await P.evaluate(()=>{let g=0;while(S.screen!='sessionend'&&g++<300){if(S.screen=='ready')startTurn();else if(S.screen=='turn'){right();endTurn()}else if(S.screen=='turnend')nextTeam();else break}});await sleep(300);
await shot('B','Live host screen: round over, the choice','The round is finished. Two buttons: Continue: next round, or End here and announce results.');
// ---- C. drawer
await P.evaluate(()=>{MENUOPEN=true;syncEnd()});await P.click('#endbar [data-es=go]');await sleep(450);
await shot('C','Between games drawer, step 1: Arrivals','Add late arrivals from saved files or pasted codes. They go to Late arrivals. Nobody new: Skip.');
const L=D+'late.txt';fs.writeFileSync(L,mk(31,34).map(x=>enc([x])).join('\n'));await P.setInputFiles('#addf',L);await sleep(400);
await shot('C','Drawer step 1 after adding 4 arrivals','Reports how many were added, shows them under Late arrivals, and flags shared names.');
await P.click('#addm [data-wz=next]');await sleep(300);
await shot('C','Drawer step 2: Select players','Needed / Selected / Waiting. Suggested team, longest-waiting first, people like them. Remove, tap to add, Suggest again.');
await P.evaluate(()=>document.querySelectorAll('#addm details').forEach(d=>d.open=true));await sleep(150);
const ids=await P.evaluate(()=>S.teams[S.si].m.map(x=>x.id));
await P.click('#addm [data-wz=next]');await sleep(200);
for(let i=0;i<4;i++){await P.click('#addm [data-wz=here][data-id="'+ids[i]+'"]');await sleep(60)}
await P.click('#addm [data-wz=away][data-id="'+ids[4]+'"]');await P.click('#addm [data-wz=rep][data-id="'+ids[4]+'"]');await sleep(250);
await shot('C','Drawer step 3: Attendance, with a replacement open','HERE / NOT HERE for each person. NOT HERE shows REPLACE, which lists who is waiting.');
await P.click('#addm [data-wz=swap]');await P.click('#addm [data-wz=all]');await P.click('#addm [data-wz=next]');await P.fill('#wztn','The Lions');await P.press('#wztn','Tab');await sleep(250);
await shot('C','Drawer step 4: Name the team','Ask the team to choose a name. It shows on the projector as "Playing: The Lions".');
await P.click('#addm [data-wz=next]');await sleep(250);
await shot('C','Drawer step 5: Start','Summary and START ROUND. The panel closes and the round intro appears.');
await P.click('#addm [data-wz=start]');await sleep(300);
await shot('C','After START ROUND: round 2 intro on the host screen','Same flow repeats every round.');
// ---- D. end
await P.evaluate(()=>{beginSession();let g=0;while(S.screen!='sessionend'&&g++<300){if(S.screen=='ready')startTurn();else if(S.screen=='turn'){for(let i=0;i<(g%5)+1;i++)right();endTurn()}else if(S.screen=='turnend')nextTeam();else break}});await sleep(250);
await P.evaluate(()=>{MENUOPEN=true;syncEnd()});await P.click('#endbar [data-es=end]');await sleep(400);
await shot('D','Winners: end of the game, host view','1st / 2nd / 3rd teams from the rounds played, plus the fastest player. Then the closing screen with the Gold Coast Games line and Instagram QR.');
await P.evaluate(()=>{adv()});await sleep(300);
await shot('D','Closing screen, host view','Thanks, plus the Instagram QR to follow Gold Coast Games.');
// ---- E. intake pages
const T=await (await b.newContext({viewport:{width:820,height:1180},deviceScaleFactor:1})).newPage();
await T.goto('http://localhost:8124/kin-door.html');await sleep(500);
n++;let f=D+String(n).padStart(2,'0')+'.png';await T.screenshot({path:f,fullPage:true});man.push({sec:'E',title:'Tablet check-in (whole form)',cap:'On the 2 tablets at the entrance. Unique name, nickname, where you live, three questions, optional hot take. Then Save and show the next person, or Show QR codes for the host / Save one file with everyone.',f});
const PH=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
await PH.goto('http://localhost:8124/kin-door.html?me=1');await sleep(600);
for(let i=0;i<3;i++){n++;f=D+String(n).padStart(2,'0')+'.png';await PH.screenshot({path:f});man.push({sec:'E',title:'Guest phone, opening screen '+(i+1)+' of 3',cap:['Gold Coast Games logo.','Kin Social logo.','The flyer.'][i],f});if(i<2){await PH.waitForTimeout(2300)}}
await PH.evaluate(()=>{const g=document.getElementById('introgo');if(g)g.click()});await sleep(400);
n++;f=D+String(n).padStart(2,'0')+'.png';await PH.screenshot({path:f,fullPage:true});man.push({sec:'E',title:'Guest phone: the form (whole page)',cap:'Same questions as the tablet, no counter. At the end the guest gets a QR code to show the host.',f});
const C=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
await C.goto('http://localhost:8124/kin-collect.html');await sleep(600);
n++;f=D+String(n).padStart(2,'0')+'.png';await C.screenshot({path:f,fullPage:true});man.push({sec:'E',title:'Your phone: the QR collector',cap:'Scan guests\' QR codes one after another, then Save one file with everyone and email it to yourself.',f});
const S2=await (await b.newContext({viewport:{width:900,height:1200},deviceScaleFactor:1})).newPage();
await S2.goto('http://localhost:8124/kin-sign.html');await sleep(600);
n++;f=D+String(n).padStart(2,'0')+'.png';await S2.screenshot({path:f,fullPage:true});man.push({sec:'E',title:'Printable guest sign',cap:'QR code for guests to check in on their own phone. Print it or show it on a screen.',f});
fs.writeFileSync(D+'man.json',JSON.stringify(man,null,1));console.log('shots',n);await b.close()})();
