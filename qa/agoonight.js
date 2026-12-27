// Synthetic deck only. The real bridal deck is never in the repo.
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const hash=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64');
const DECK=JSON.stringify({cards:Array.from({length:12},(_,i)=>({c:'T',t:'Word'+(i+1),m:'Meaning '+(i+1)}))});
const TABLE='| topic | card | meaning | tier | audience |\n|---|---|---|---|---|\n| Food | Pie One | A pie. | 1 | all |\n| Food | Pie Two | Another pie. | 1 | all |';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080}});const P=await ctx.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/agoo-night.html?test'+hash({names:'Aba\nBee\nCee\nDee'}));await sleep(300);
const S=()=>P.evaluate(()=>window.__ag.S());const txt=()=>P.evaluate(()=>document.getElementById('m').innerText);
await P.click('#go');T('cannot start without cards',/Load the cards file/.test(await P.locator('#er').textContent()));
await P.fill('#cl','nothing useful');T('a bad paste is refused',/did not look right/.test(await P.locator('#er').textContent()));
await P.fill('#cl',TABLE);await sleep(80);T('a ChatGPT table pastes straight in',/2 cards loaded/.test(await P.locator('#sn').textContent()));
await P.fill('#cl',DECK);await sleep(80);T('a JSON file loads',/12 cards loaded/.test(await P.locator('#sn').textContent()));
await P.fill('#nm','Aba\nBee\nCee');await P.click('#go');T('needs at least 4 names for two teams',/at least 4/.test(await P.locator('#er').textContent()));
await P.fill('#nm','Aba\nBee\nCee\nDee');await P.click('#go');await sleep(150);
let s=await S();
T('teams are made on the spot and shown first',s.run.ph==='teams'&&s.run.teams.length===2&&/TONIGHT'S TEAMS/i.test(await txt()));
T('every player is on exactly one team',s.run.teams.flatMap(t=>t.m).sort().join()==='Aba,Bee,Cee,Dee'&&s.run.teams.every(t=>t.m.length===2));
// shuffling really shuffles
const seen=new Set();for(let k=0;k<25;k++){await P.click('#rs');seen.add(JSON.stringify((await S()).run.teams.map(t=>t.m.slice().sort())));}
T('Shuffle again gives different teams',seen.size>1,seen.size);
await P.click('#bg');await sleep(100);
T('next shows who is guessing and the rules',/UP NEXT/i.test(await txt())&&/45 seconds/i.test(await txt())&&/faces away/i.test(await txt()));
// open the TV view
const TV=await ctx.newPage();TV.on('pageerror',e=>er.push('tv:'+e.message));await TV.goto('http://localhost:8124/agoo-night.html?screen&test');await sleep(300);
await P.click('#st');await sleep(150);
s=await S();const first=s.run.deck[0].t;
T('the card shows with a countdown',new RegExp(first).test(await txt())&&(await P.locator('#tm').count())===1);
T('the TV view shows the same card',new RegExp(first).test(await TV.evaluate(()=>document.getElementById('m').innerText)));
T('the TV view has no buttons',(await TV.locator('#m button').count())===0&&(await TV.locator('#dock button').count())===0&&(await TV.locator('button:not(#fsb)').count())===0);
// pause stops the clock
await P.click('#pz');const l1=(await S()).run.left;await sleep(700);T('pause freezes the timer',(await S()).run.paused&&(await S()).run.left===l1);
await P.click('#pz');
// time runs out: meaning shows, next card comes by itself
await P.waitForFunction(()=>window.__ag.S().run.ph==='rev',null,{timeout:6000});
T('when time runs out the meaning shows',/Meaning/.test(await txt()));
T('the TV view shows the meaning too',/Meaning/.test(await TV.evaluate(()=>document.getElementById('m').innerText)));
await P.waitForFunction(()=>window.__ag.S().run.ph==='card',null,{timeout:4000});
s=await S();T('then the next card appears by itself, counting one Agoo',s.run.di===1&&s.run.ag===1);
await P.click('#gt');await sleep(100);s=await S();
T('right after one Agoo scores 2 points for that team',s.run.pts===2&&s.run.teams.reduce((a,t)=>a+t.pts,0)===2);
T('the TV view shows the points',/\+2/.test(await TV.evaluate(()=>document.getElementById('m').innerText)));
await P.click('#bk');await sleep(100);T('Back undoes the score',(await S()).run.teams.reduce((a,t)=>a+t.pts,0)===0&&(await S()).run.ph==='card');
await P.click('#gt');await sleep(80);
// manual Agoo skips early
await P.click('#nt');await sleep(80);await P.click('#st');await sleep(80);
const di0=(await S()).run.di;await P.click('#ag');await sleep(50);
T('"Agoo" moves on early and shows the meaning',(await S()).run.ph==='rev'&&/Meaning/.test(await txt()));
await P.waitForFunction(()=>window.__ag.S().run.ph==='card',null,{timeout:4000});T('and then goes to the next card',(await S()).run.di===di0+1);
await P.click('#gt');await sleep(80);
// turns alternate teams and rotate players
for(let k=0;k<2;k++){await P.click('#nt');await sleep(80);await P.click('#st');await sleep(80);await P.click('#gt');await sleep(80)}
s=await S();T('four turns are played',s.run.turn===3&&s.run.ph==='done');
await P.click('#nt');await sleep(150);
txt1=await txt();T('the result names a winner or a tie, with times as tie-break',/AGOO CHAMPIONS/i.test(txt1)&&/pts ·/.test(txt1)&&/faster wins/i.test(txt1));
T('the result is saved to the night page',await P.evaluate(()=>{const g=JSON.parse(localStorage.getItem('gcg-night-v1')).games.agoo;return !!g&&g.board.length===2}));
await P.click('#rg');await sleep(150);
T('restart reshuffles and clears scores but keeps names and the deck',await P.evaluate(()=>{const S=window.__ag.S();return S.run.ph==='teams'&&S.run.teams.every(t=>t.pts===0)&&S.cards.length===12&&S.cfg.names.split('\n').length===4}));
T('the answer deck is not in the page source',!(await (await ctx.request.get('http://localhost:8124/agoo-night.html')).text()).includes('Meaning 1'));
T('no page errors',er.length===0,JSON.stringify(er));
// built-in deck: plays with no file, bride's name filled in, own file still overrides
{const Q=await b.newPage({viewport:{width:1920,height:1080}});const qe=[];Q.on('pageerror',e=>qe.push(e.message));Q.on('dialog',d=>d.accept());
 await Q.goto('http://localhost:8124/bridal-night.html?test#n=Zed&p=Aba,Bee,Cee,Dee,Host');await sleep(400);
 await Q.goto('http://localhost:8124/agoo-night.html?test&builtin');await sleep(500);
 T('built-in: the deck is ready with no file',/built-in cards ready/.test(await Q.locator('#sn').textContent()));
 const cards=await Q.evaluate(()=>window.__ag.S().cards);
 T('built-in: about 59 cards, none still showing the placeholder',cards.length>=50&&!cards.some(c=>/\{B\}/.test(c.c+c.t+c.m)));
 T('built-in: the bride\'s name from the guest-list link is used in the cards',cards.some(c=>/Zed/.test(c.c+c.t+c.m)));
 T('built-in: no real names are baked into the deck file',!/sarah|hinda|araba|wishes|lovemark|eugenia|fidaus|dennis/i.test(await Q.evaluate(()=>JSON.stringify(window.AGOO_DECK))));
 await Q.click('#go');await sleep(300);T('built-in: a game starts with no file loaded',await Q.evaluate(()=>!!window.__ag.S().run));
 await Q.evaluate(()=>{const S=window.__ag.S();S.run=null;});
 T('no page errors on the built-in deck',qe.length===0,JSON.stringify(qe));}
console.log('pass '+ok+' fail '+bad);await b.close()})();
