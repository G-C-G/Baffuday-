// Synthetic deck only. The real bridal deck is never in the repo.
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const hash=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64');
const DECK=JSON.stringify({cards:Array.from({length:12},(_,i)=>({c:'T',t:'Word'+(i+1),m:'Meaning '+(i+1)}))});
const TABLE='| topic | card | meaning | tier | audience |\n|---|---|---|---|---|\n| Food | Pie One | A pie. | 1 | all |\n| Food | Pie Two | Another pie. | 1 | all |';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080}});const P=await ctx.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/agoo-night.html?test'+hash({names:'Aba\nBee\nCee\nDee'}));await sleep(300);
const S=()=>P.evaluate(()=>window.__ag.S());const txt=()=>P.evaluate(()=>document.getElementById('m').innerText);
const run=async(Pg)=>{ // plays one whole match from the teams screen, everyone getting it first time
 await Pg.click('#bg');await sleep(60);
 for(let ti=0;ti<2;ti++){await Pg.click('#st');await sleep(60);
  while(true){await Pg.click('#gt');await sleep(60);const ph=(await Pg.evaluate(()=>window.__ag.S().run.ph));if(ph==='hand'){await Pg.click('#nr');await sleep(60);continue}break}
  await Pg.click('#nt');await sleep(80)}};
await P.click('#go');T('cannot start without cards',/Load the cards file/.test(await P.locator('#er').textContent()));
await P.fill('#cl','nothing useful');T('a bad paste is refused',/did not look right/.test(await P.locator('#er').textContent()));
await P.fill('#cl',TABLE);await sleep(80);T('a ChatGPT table pastes straight in',/2 cards loaded/.test(await P.locator('#sn').textContent()));
await P.fill('#cl',DECK);await sleep(80);T('a JSON file loads',/12 cards loaded/.test(await P.locator('#sn').textContent()));
T('setup has no rounds setting any more',(await P.locator('#rd').count())===0);
await P.fill('#nm','Aba\nBee\nCee');await P.click('#go');T('needs at least 4 names for two teams',/at least 4/.test(await P.locator('#er').textContent()));
await P.fill('#nm','Aba\nBee\nCee\nDee');await P.click('#go');await sleep(150);
let s=await S();
T('teams are made on the spot and shown first',s.run.ph==='teams'&&s.run.teams.length===2&&/MATCH 1/i.test(await txt()));
T('the two teams are Pink and White',s.run.teams.map(t=>t.n).join()==='Pink,White'&&/TEAM PINK/i.test(await txt())&&/TEAM WHITE/i.test(await txt()));
T('every player is on exactly one team',s.run.teams.flatMap(t=>t.m).sort().join()==='Aba,Bee,Cee,Dee'&&s.run.teams.every(t=>t.m.length===2));
T('each team draws from its own cards, so nobody has seen the other team\'s',s.run.piles[0].length+s.run.piles[1].length===12&&!s.run.piles[0].some(c=>s.run.piles[1].some(d=>d.t===c.t)));
const seen=new Set();for(let k=0;k<25;k++){await P.click('#rs');seen.add(JSON.stringify((await S()).run.teams.map(t=>t.m.slice().sort())));}
T('Shuffle again gives different teams',seen.size>1,seen.size);
await P.click('#bg');await sleep(100);
let t1=await txt();
T('the first team is told the relay rules',/TEAM PINK/i.test(t1)&&/up first/i.test(t1)&&/faces away/i.test(t1)&&/Keep guessing until you get it right/i.test(t1)&&/lose 5 seconds/i.test(t1)&&/fastest team/i.test(t1)&&/1 for getting it right/i.test(t1));
const TV=await ctx.newPage();TV.on('pageerror',e=>er.push('tv:'+e.message));await TV.goto('http://localhost:8124/agoo-night.html?screen&test');await sleep(300);
await P.click('#st');await sleep(150);
s=await S();const first=s.run.piles[0][0].t;
T('the first card shows with a running stopwatch',new RegExp(first).test(await txt())&&(await P.locator('#tm').count())===1);
const c0=await P.locator('#tm').textContent();await sleep(1200);const c1=await P.locator('#tm').textContent();
T('the stopwatch counts up',c0!==c1&&parseFloat(c1.split(':')[1])>parseFloat(c0.split(':')[1])||c1.startsWith('0:0')&&c1>c0,c0+' -> '+c1);
T('there is no 45 second card timer any more',!/45/.test(await txt())&&s.run.endsAt===undefined);
T('the TV view shows the same card and clock',new RegExp(first).test(await TV.evaluate(()=>document.getElementById('m').innerText))&&(await TV.locator('#tm').count())===1);
T('the TV view has no buttons',(await TV.locator('#m button').count())===0&&(await TV.locator('#dock button').count())===0&&(await TV.locator('button:not(#fsb)').count())===0);
await P.click('#pz');const a1=(await S()).run.acc;await sleep(700);T('pause freezes the stopwatch',(await S()).run.paused&&(await S()).run.acc===a1&&(await S()).run.t0===0);
T('while paused Got it and Agoo do nothing',await (async()=>{await P.click('#gt',{force:true});await P.click('#ag',{force:true});return (await S()).run.ph==='card'})());
await P.click('#pz');
// Agoo: answer shows, clock keeps running, penalty before the next card, same runner
const who0=s.run.teams[0].m[0],acc0=(await S()).run.acc;const tA=Date.now();await P.click('#ag');await sleep(60);
T('"Agoo" shows the answer and the meaning',(await S()).run.ph==='rev'&&/Meaning/.test(await txt())&&new RegExp(first).test(await txt()));
T('the TV view shows the answer too',/Meaning/.test(await TV.evaluate(()=>document.getElementById('m').innerText)));
T('there is no button to skip the penalty',(await P.locator('#sk').count())===0&&/clock is still running/i.test(await txt()));
const clk=await P.evaluate(()=>{const R=window.__ag.S().run;return R.acc+(R.t0?Date.now()-R.t0:0)});
await P.waitForFunction(()=>window.__ag.S().run.ph==='card',null,{timeout:4000});const tB=Date.now();
s=await S();const clk2=s.run.acc+(s.run.t0?Date.now()-s.run.t0:0);
T('the penalty is the clock running for the whole wait, not skipped',clk2-clk>=250&&tB-tA>=300,(clk2-clk)+'ms');
T('then the next card appears for the same runner, counting one Agoo',s.run.di[0]===1&&s.run.ag===1&&s.run.leg===0&&new RegExp(s.run.piles[0][1].t).test(await txt()));
T('the page source says the penalty is 5 seconds',(await (await ctx.request.get('http://localhost:8124/agoo-night.html')).text()).includes('PENMS=TEST?300:5000'));
// got it: baton passes, clock stops between runners
await P.click('#gt');await sleep(80);s=await S();
T('a right answer passes the baton to the next runner',s.run.ph==='hand'&&s.run.leg===1&&/next runner/i.test(await txt())&&new RegExp(s.run.teams[0].m[1]).test(await txt()));
const h1=s.run.acc;await sleep(500);T('the clock is stopped while the next runner gets ready',(await S()).run.acc===h1&&(await S()).run.t0===0);
T('the TV view shows who is next',/next runner/i.test(await TV.evaluate(()=>document.getElementById('m').innerText)));
await P.click('#nr');await sleep(80);s=await S();
T('the next runner starts with the clock running',s.run.ph==='card'&&s.run.t0>0&&s.run.leg===1&&new RegExp(s.run.teams[0].m[1]+' is guessing','i').test(await txt()));
await P.click('#gt');await sleep(80);s=await S();
T('when the last runner gets it the team finishes with a time',s.run.ph==='tdone'&&s.run.teams[0].ms>0&&s.run.teams[0].ag===1&&/relay finished/i.test(await txt()),s.run.teams[0].ms);
T('the TV view shows the finishing time',/relay finished/i.test(await TV.evaluate(()=>document.getElementById('m').innerText)));
await P.click('#bk');await sleep(80);T('Back undoes the finish',(await S()).run.ph==='card'&&(await S()).run.teams[0].ms===0);
await P.click('#gt');await sleep(80);
T('the button now says Team White\'s turn',/White's turn/i.test(await txt()));
await P.click('#nt');await sleep(80);t1=await txt();
T('Team White runs second',/TEAM WHITE/i.test(t1)&&/up next/i.test(t1));
await P.click('#st');await sleep(80);await P.click('#gt');await sleep(60);await P.click('#nr');await sleep(60);await P.click('#gt');await sleep(80);
T('after both relays the button says See the result',(await S()).run.ph==='tdone'&&/See the result/i.test(await txt()));
await P.click('#nt');await sleep(150);t1=await txt();s=await S();
const m1=s.matches[0],wantW=m1.t[0].ms<m1.t[1].ms?0:1;
T('the result names the faster team as champions',/AGOO CHAMPIONS/i.test(t1)&&m1.w===wantW&&new RegExp('TEAM '+m1.t[wantW].n.toUpperCase(),'i').test(t1),t1.slice(0,120).replace(/\n/g,'|'));
T('both times are shown, fastest first',/\d:\d\d\.\d/.test(t1)&&(t1.match(/\d:\d\d\.\d/g)||[]).length>=2);
T('Play another match, Next game and Back to the night are offered',(await P.locator('#pa').count())===1&&(await P.locator('#ng').count())===1&&(await P.locator('#rn').count())===1);
T('the result shows points for everyone: 1 for getting it right, 2 more for the fastest team, 1 for the fastest runner',/\+3|\+4/.test(t1)&&/\+1|\+2/.test(t1)&&/Fastest runner:/.test(t1)&&/2 more for the fastest team/.test(t1),t1.replace(/\n/g,'|').slice(0,300));
T('the points add up as promised',await P.evaluate((w)=>{const mt=window.__ag.S().matches[0],legs=mt.t.map(t=>t.l);const all=[].concat(...legs);const fast=Math.min(...all);const g=JSON.parse(localStorage.getItem('gcg-night-v1')).games.agoo;const tot=Object.fromEntries(g.board.map(x=>[x.n,x.total]));let ok=g.board.length===4;mt.t.forEach((t,ti)=>t.r.forEach((n,i)=>{const want=1+(ti===w?2:0)+(t.l[i]===fast?1:0);if(tot[n]!==want)ok=false;}));return ok},wantW));
T('the winners on the night page are whoever finished top on points',await P.evaluate(()=>{const g=JSON.parse(localStorage.getItem('gcg-night-v1')).games.agoo,mx=Math.max(...g.board.map(x=>x.total));return g.winners.sort().join()===g.board.filter(x=>x.total===mx).map(x=>x.n).sort().join()&&g.board[0].total===mx}));
await P.click('#bk');await sleep(80);T('Back from the result removes that match from the record',(await S()).matches.length===0&&(await P.evaluate(()=>!JSON.parse(localStorage.getItem('gcg-night-v1')).games.agoo)));
await P.click('#nt');await sleep(100);
// another match with new teams
await P.click('#pa');await sleep(100);s=await S();
T('Play another match goes back to freshly shuffled teams, keeping the first match',s.run.ph==='teams'&&s.matches.length===1&&/MATCH 2/i.test(await txt()));
T('the first match stays on the night page while the next is played',await P.evaluate(()=>!!JSON.parse(localStorage.getItem('gcg-night-v1')).games.agoo));
await run(P);s=await S();t1=await txt();
T('two matches are on record and the result lists both',s.matches.length===2&&/Match 1:/.test(t1)&&/Match 2:/.test(t1),t1.replace(/\n/g,'|').slice(-160));
T('the night page adds each player\'s points across both matches, and the result shows running totals',await P.evaluate(()=>{const g=JSON.parse(localStorage.getItem('gcg-night-v1')).games.agoo;const sum=g.board.reduce((a,x)=>a+x.total,0);return sum>=16&&sum<=20&&g.board.length>=4&&!g.board.some(x=>x.u)})&&/total/.test(t1));
await P.click('#ng');await P.waitForURL(/bridal-night\.html\?next=who-said-it/,{timeout:4000});T('Next game moves on to Who Said It',/who-said-it/.test(P.url()));
await P.goto('http://localhost:8124/agoo-night.html?test');await sleep(300);
T('reloading mid-game does not lose the matches',(await S()).matches.length===2);
await P.click('#rg');await sleep(150);
T('restart reshuffles, clears every match and the night entry, keeps names and the deck',await P.evaluate(()=>{const S=window.__ag.S();return S.run.ph==='teams'&&S.matches.length===0&&S.cards.length===12&&S.cfg.names.split('\n').length===4&&!JSON.parse(localStorage.getItem('gcg-night-v1')||'{"games":{}}').games.agoo}));
// uneven teams: relay is as long as the smaller team, the extra person sits out
await P.click('#es');await sleep(100);await P.fill('#nm','Aba\nBee\nCee\nDee\nEve');await P.click('#go');await sleep(150);s=await S();
T('five players make teams of three and two',s.run.teams.map(t=>t.m.length).sort().join()==='2,3');
T('the screen says who sits out so both relays are the same length',/sits? this match out/i.test(await txt()));
await run(P);s=await S();T('an uneven match still finishes, with two runners per team',s.matches.length===1&&s.matches[0].t.every(t=>t.r.length===2));
// an old saved game from the points version does not break the page
await P.evaluate(()=>{const k='gcg-ag-v1';const o=JSON.parse(localStorage.getItem(k));o.run={teams:[{n:'Gold',m:['A','B'],pts:3,ms:100}],turn:0,ph:'card',deck:[],di:0,hist:[]};delete o.matches;localStorage.setItem(k,JSON.stringify(o))});
await P.reload();await sleep(300);T('an older saved game is dropped cleanly, no crash',(await S()).run===null&&Array.isArray((await S()).matches)&&/Set up the game/.test(await P.evaluate(()=>document.getElementById('m').innerText)));
await P.fill('#nm','Aba\nBee\nCee\nDee');await P.click('#go');await sleep(100);await P.click('#bg');await sleep(60);await P.click('#st');await sleep(150);await P.reload();await sleep(300);
T('reloading while the clock runs pauses it instead of counting the lost time',(await S()).run.paused===true&&(await S()).run.t0===0&&/PAUSED/.test(await txt()));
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
