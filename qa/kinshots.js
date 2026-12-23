const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/shots/';const man=[];
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const NM=['Ama','Kofi','Esi','Yaw','Abena','Kojo','Akosua','Kwame','Efua','Nana','Selasi','Mensah','Dede','Kwesi','Adjoa','Fiifi','Araba','Kweku','Maame','Ato','Sena','Kobby','Akua','Yaa','Eli','Naa','Kafui','Dzifa','Edem','Setor','Mawuli','Kwabena','Ewurama','Yawa','Selorm','Nii','Aba','Kekeli','Eyram','Korkor'];
const HT=['Jollof is better with a little burnt bottom','Pineapple belongs on pizza','Wednesday is the best day of the week','Everyone should try karaoke at least once'];
const mk=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(['g'+i,NM[i-1],i%3?'Ghana':'UK',(i*3)%13,(i*5)%12,i%2?'':HT[i%4],'',(i*7)%12]);return r};
let n=0;const pshot=async(P,sec,title,cap)=>{n++;const f=D+String(n).padStart(2,'0')+'.png';await (await P.$('#addm>div')).screenshot({path:f});man.push({sec,title,cap,f})};
const shot=async(P,sec,title,cap,opt)=>{n++;const f=D+String(n).padStart(2,'0')+'.png';await P.screenshot({path:f,...(opt||{})});man.push({sec,title,cap,f})};
(async()=>{const b=await chromium.launch();
const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();P.on('dialog',d=>d.accept());
const U='http://localhost:8124/kin-host.html';await P.goto(U);await P.evaluate(()=>localStorage.clear());await P.goto(U);
await P.click('[data-a=pastebox]');await P.fill('#pst',mk(1,30).map(x=>enc([x])).join('\n'));await P.click('[data-a=addpaste]');await sleep(200);
await P.evaluate(()=>{baseUrl=function(){return 'https://g-c-g.github.io/Baffuday-/'}});
const PRES=async(on)=>P.evaluate(o=>{PRES=o;paint()},on);
// ---------------- projector
await PRES(true);await sleep(500);await shot(P,'P','Waiting screen','Shown before the game starts. Flyer on the left, check-in QR for guests on the right.');await PRES(false);
await P.click('[data-a=night]');await P.fill('#ts','10');await P.click('[data-a=startshow]');await sleep(100);await PRES(true);
await sleep(900);await shot(P,'P','Opening 1 of 3','Gold Coast Games logo.');
await sleep(2600);await shot(P,'P','Opening 2 of 3','Kin Social logo.');
await sleep(2600);await shot(P,'P','Opening 3 of 3','The flyer.');
await P.waitForFunction(()=>S.screen=='sessionintro',null,{timeout:8000});await sleep(300);
await shot(P,'P','Round intro','Round number, topic, team, guessers and seconds per turn.');
await P.keyboard.press('Enter');await sleep(300);
await P.evaluate(()=>{const T=S.teams[S.ti],sg=findP(who(T),T);if(sg){sg.h='Jollof is better with a little burnt bottom';sg.hx=0}paint()});await sleep(500);
await shot(P,'P','Meet your guesser','Name, where they live, what they want to do with a friend, what a friend group needs, who they are, and their hot take under the fire.');
await P.keyboard.press('Enter');await sleep(400);await shot(P,'P','Playing: the word','Only the word. The team explains, the guesser faces away. Clock at the top.');
await P.evaluate(()=>agoo());await sleep(600);await shot(P,'P','Agoo: red with the meaning','Shown for 5 seconds with the meaning of the card. The bar at the bottom drains to the next card.');
await sleep(2500);await shot(P,'P','Agoo: bar draining','Halfway through the 5 seconds.');
await sleep(2500);await P.evaluate(()=>{for(let i=0;i<4;i++)right();endTurn()});await sleep(400);await shot(P,'P','Turn over','How many right and how many skipped.');
await P.evaluate(()=>{let g=0,k=0;nextTeam();while(S.screen!='sessionend'&&g++<300){if(S.screen=='ready')startTurn();else if(S.screen=='turn'){const c=(k%4)+2;for(let i=0;i<c;i++)right();k++;endTurn()}else if(S.screen=='turnend')nextTeam();else break}});await sleep(400);
await shot(P,'P','Round over','Standings after the round.');
// ---------------- onboarding: panel at round end, add a file
await P.setViewportSize({width:1280,height:2100});
await P.keyboard.press('i');await sleep(200);
const f=D+'late.txt';fs.writeFileSync(f,mk(31,36).map(x=>enc([x])).join('\n'));
await pshot(P,'O','Add box: before adding','Press + (under the Gold Coast Games logo) or the I key. The three lists: Played, Not played yet, Late arrivals.');
await P.setInputFiles('#addf',f);await sleep(400);
await pshot(P,'O','Add box: people added','Pick the file and they are added at once. You are told how many were added and that they are ready. They show under Late arrivals.');
await P.keyboard.press('Escape');await sleep(100);await P.setViewportSize({width:1280,height:720});await P.keyboard.press('Enter');await sleep(300);
await shot(P,'P','Break: next round','Topic, team name, the names to come up, standings. The + and the late-arrival QR stay in the corners.');
await P.setViewportSize({width:1280,height:2100});await P.keyboard.press('i');await sleep(200);
await P.fill('#tnm2','The Lions');await P.press('#tnm2','Tab');await sleep(150);
for(let i=0;i<4;i++){await (await P.$$('#addm [data-a=here]'))[i].click();await sleep(50)}
await (await P.$$('#addm [data-a=miss]'))[6].click();await sleep(200);
await pshot(P,'O','Add box: call the team','Name the team, tick Here as people come up, swap anyone who is missing, then Start. The list on the projector changes at once.');
await P.keyboard.press('Escape');await sleep(100);await P.setViewportSize({width:1280,height:720});await sleep(300);
await shot(P,'P','Break: team named','The projector after naming the team and swapping someone.');
await P.keyboard.press('i');await sleep(200);await P.click('#addm [data-a=rollgo]');await sleep(300);
// play rounds 2 and 3 then end
const rounds=async()=>P.evaluate(()=>{if(S.screen=='sessionintro')beginSession();let g=0,k=0;while(S.screen!='sessionend'&&g++<300){if(S.screen=='ready')startTurn();else if(S.screen=='turn'){const c=(k%5)+1+(k==2?6:0);for(let i=0;i<c;i++)right();k++;endTurn()}else if(S.screen=='turnend')nextTeam();else break}});
await rounds();await P.keyboard.press('Enter');await sleep(200);await P.keyboard.press('Enter');await sleep(200);await P.keyboard.press('Enter');await sleep(200);await rounds();
await P.setViewportSize({width:1280,height:2100});await P.keyboard.press('i');await sleep(200);
await pshot(P,'O','Add box: end the game','At any point between rounds. The red button at the bottom of the box announces the winners.');
await P.click('#addm [data-a=endgame]');await sleep(300);await P.setViewportSize({width:1280,height:720});await sleep(300);
await shot(P,'P','Winners','1st, 2nd and 3rd teams (a tie shares a place) and the fastest player.');
await P.keyboard.press('Enter');await sleep(400);await shot(P,'P','Closing screen','Thanks, and the Instagram QR.');
// ---------------- onboarding: tablet + phone
const T=await (await b.newContext({viewport:{width:820,height:1180}})).newPage();
await T.goto('http://localhost:8124/kin-door.html');await T.evaluate(()=>localStorage.clear());await T.goto('http://localhost:8124/kin-door.html');
await shot(T,'O','Tablet check-in: top of the form','Name (unique), nickname, where you live.',{});
await T.screenshot({path:D+'tablet_full.png',fullPage:true});n++;man.push({sec:'O',title:'Tablet check-in: the whole form',cap:'The questions, with the hot take at the end.',f:D+'tablet_full.png'});
await T.fill('#pn','Ama');await T.fill('#pk','D');await T.click('[data-loc=Ghana]');await T.click('[data-q=t][data-v="1"]');await T.click('[data-q=g][data-v="3"]');await T.click('[data-q=w][data-v="4"]');await T.fill('#ht','Jollof is better with a little burnt bottom');await T.click('#sv');await sleep(300);
await T.screenshot({path:D+'tablet_codes.png',fullPage:true});n++;man.push({sec:'O',title:'Tablet: saved, with the file button',cap:'After Save: the count, Save one file with everyone, and the QR codes as a backup.',f:D+'tablet_codes.png'});
const Ph=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();
await Ph.goto('http://localhost:8124/kin-door.html?me=1');await Ph.evaluate(()=>localStorage.clear());await Ph.goto('http://localhost:8124/kin-door.html?me=1');
await sleep(500);await Ph.screenshot({path:D+'ph1.png'});n++;man.push({sec:'O',title:'Guest phone: 1 of 3',cap:'Gold Coast Games logo.',f:D+'ph1.png'});
await sleep(1900);await Ph.screenshot({path:D+'ph2.png'});n++;man.push({sec:'O',title:'Guest phone: 2 of 3',cap:'Kin Social logo.',f:D+'ph2.png'});
await sleep(1900);await Ph.screenshot({path:D+'ph3.png'});n++;man.push({sec:'O',title:'Guest phone: 3 of 3',cap:'The flyer, then Check in.',f:D+'ph3.png'});
await Ph.click('#introgo');await sleep(300);
for(const [i,y,cap] of [[4,0,'Name, nickname, where you live. No people counter on phones.'],[5,820,'The questions about what you would do with a friend and what a friend group needs.'],[6,1700,'Who you are, the optional hot take, and Save and show my QR code.']]){await Ph.evaluate(v=>window.scrollTo(0,v),y);await sleep(200);await Ph.screenshot({path:D+'ph'+i+'.png'});n++;man.push({sec:'O',title:'Guest phone: the form ('+(i-3)+' of 3)',cap,f:D+'ph'+i+'.png'})}
fs.writeFileSync(D+'man.json',JSON.stringify(man,null,1));console.log('shots',man.length);await b.close()})()
