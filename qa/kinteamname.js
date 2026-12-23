const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,220)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');await sleep(300);
await P.evaluate(()=>{const ppl=[];for(let i=0;i<24;i++)ppl.push({id:'p'+i,n:'Guest'+i,b:'Ghana',t:i%13,w:i%12,h:'',k:'',g:i%5,pl:0});S.pool=ppl;S.roll=1;S.mode='solo';S.per=1;S.size=10;S.rounds=0;push();start()});await sleep(500);
await P.evaluate(()=>{let g=0;while(S.screen!='sessionintro'&&g++<6)adv()});await sleep(300);
T('on the team intro slide the host sees a Team name box',!!(await P.$('#tnbar #tni')),await P.evaluate(()=>S.screen));
await P.fill('#tni','The Jollof Squad');await P.keyboard.press('Enter');await sleep(250);
let r=await P.evaluate(()=>({name:S.teams[S.ti].name,sc:S.screen,txt:document.querySelector('.stage').innerText.replace(/\n+/g,' / ')}));
T('Enter saves the name, shows it on the TV, and does not skip the slide',r.name==='The Jollof Squad'&&r.sc==='sessionintro'&&/The Jollof Squad/.test(r.txt),JSON.stringify(r));
T('the box says Saved',/Saved/.test(await P.locator('#tnm').innerText()));
// play a turn: the name carries into the record
await P.evaluate(()=>{let g=0;while(S.screen!='ready'&&g++<10){if(S.screen=='count')S.cdEnd=Date.now();adv()}startTurn();right()});await sleep(200);
T('the turn is recorded under the team name',await P.evaluate(()=>S.turns.slice(-1)[0].t)==='The Jollof Squad');
// second team cannot reuse the name
await P.evaluate(()=>{adv();let g=0;while(S.screen!='sessionend'&&S.screen!='break'&&g++<80){if(S.screen=='ready')startTurn();else if(S.screen=='turn')right();else if(S.screen=='turnend')nextTeam();else if(S.screen=='count'||S.screen=='rules'||S.screen=='agoo')adv();else break}});await sleep(200);
await P.evaluate(()=>{let g=0;while(S.screen!='sessionintro'&&g++<8)adv()});await sleep(300);
const s2=await P.evaluate(()=>({sc:S.screen,idx:actv(S.si)[0],name:S.teams[actv(S.si)[0]].name}));
if(s2.sc==='sessionintro'){await P.fill('#tni','the jollof squad');await P.keyboard.press('Enter');await sleep(200);
 T('a name another team already has is refused',/Taken/.test(await P.locator('#tnm').innerText())&&await P.evaluate(()=>S.teams[actv(S.si)[0]].name)!=='the jollof squad',JSON.stringify(s2));
 await P.fill('#tni','Accra Kings');await P.keyboard.press('Enter');await sleep(200);T('a different name is accepted',await P.evaluate(()=>S.teams[actv(S.si)[0]].name)==='Accra Kings')}
else T('reached the second team intro',false,JSON.stringify(s2));
const fin=await P.evaluate(()=>{go('ready');return !document.getElementById('tnbar')});T('the name box is gone once the round moves on',fin);
T('no JavaScript errors',errs.length===0,errs.join('|'));
console.log('pass',ok,'fail',bad);await b.close()})();
