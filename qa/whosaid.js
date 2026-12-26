// Synthetic cards only: no real answers are ever in the repo.
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const hash=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64');
const CARDS=JSON.stringify({v:1,cards:[{c:'Warning label',t:'Card one',w:'Aba',x:[{c:'Karaoke',t:'EXTRA-CLUE-ONE'}]},{c:'Karaoke',t:'Card two',w:'Bee|Cee'},{c:'Wish',t:'Card three',w:'Dee'}]});
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1920,height:1080}})).newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/who-said-it.html?test'+hash({names:'Aba\nBee\nCee\nDee\nEve'}));await sleep(300);
await P.click('#go');T('cannot start without a cards file',/Load the cards file/.test(await P.locator('#er').textContent()));
await P.fill('#cl','not json');T('a bad file is refused',/did not look right/.test(await P.locator('#er').textContent()));
await P.fill('#cl',CARDS);await sleep(100);T('cards load',/3 cards loaded/.test(await P.locator('#sn').textContent()));
await P.fill('#ct','3');await P.click('#go');await sleep(150);
const S=()=>P.evaluate(()=>window.__ws.S());
const cur=async()=>{const s=await S();return s.run.deck[Math.floor(s.run.step/2)]};
const deck=(await S()).run.deck.map(c=>c.t);
T('the extra clue is shown with its card',await (async()=>{for(let k=0;k<3;k++){const c=await cur();if(c.t==='Card one'){const tx=await P.evaluate(()=>document.getElementById('m').innerText);if(!(/THEY ALSO SAID/i.test(tx)&&/EXTRA-CLUE-ONE/.test(tx)))return false;await P.click('#nx');await sleep(80);await P.click('#nx');await sleep(80);}else{await P.click('#nx');await sleep(80);await P.click('#nx');await sleep(80);}}return true})());
await P.click('#rg');await sleep(150);
T('three cards, shuffled from the file',deck.length===3&&new Set(deck).size===3);
const play=async(row)=>{ // returns after next
  const t=await P.evaluate(()=>document.getElementById('m').innerText);
  T('the answer is shown without the author',!/SAID BY/i.test(t));
  await P.click('#nx');await sleep(100);
  const t2=await P.evaluate(()=>document.getElementById('m').innerText);
  T('reveal shows who said it',/SAID BY/i.test(t2));
  for(const n of row)await P.click('[data-g="'+n+'"]');
  await P.click('#nx');await sleep(100)};
// find each card's guessers: authors cannot be tapped
let c=await cur();let r;
for(let k=0;k<3;k++){c=await cur();
  await P.click('#nx');await sleep(100);
  const au=c.w.split('|');
  const disabledOrMissing=await P.evaluate(a=>a.every(n=>!document.querySelector('[data-g="'+n+'"]')),au);
  T('card "'+c.t+'": the author(s) cannot score on their own card',disabledOrMissing);
  const guessers=['Aba','Bee','Cee','Dee','Eve'].filter(n=>!au.includes(n));
  const tap=guessers.slice(0,2);for(const n of tap)await P.click('[data-g="'+n+'"]');
  if(k===0){await P.click('[data-g="'+tap[0]+'"]');T('tapping a name again un-marks it',(await S()).run.ok[0].length===1);await P.click('[data-g="'+tap[0]+'"]');}
  await P.click('#nx');await sleep(100);}
const s=await S();
const total=Object.values(s.run.ok).reduce((a,x)=>a+x.length,0);
T('every card gave two points',total===6,total);
let t=await P.evaluate(()=>document.getElementById('m').innerText);
T('final shows a result and the leaderboard',/KNOWS THEM BEST/i.test(t)&&/right/.test(t));
T('result is saved to the night page',await P.evaluate(()=>{const g=JSON.parse(localStorage.getItem('gcg-night-v1')).games['who-said-it'];return !!g&&g.board.length===5&&g.board.reduce((a,x)=>a+x.total,0)===6}));
await P.reload();await sleep(250);
T('reload keeps the result',/KNOWS THEM BEST/i.test(await P.evaluate(()=>document.getElementById('m').innerText)));
await P.click('#bk');await sleep(100);
T('Back from the end removes it from the night page',await P.evaluate(()=>!JSON.parse(localStorage.getItem('gcg-night-v1')).games['who-said-it']));
await P.click('#rg');await sleep(150);
T('restart clears scores but keeps names and cards',await P.evaluate(()=>{const S=window.__ws.S();return S.run.step===0&&Object.keys(S.run.ok).length===0&&S.cards.length===3&&S.cfg.names.split('\n').length===5}));
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
