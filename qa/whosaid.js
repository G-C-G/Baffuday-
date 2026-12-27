// Synthetic cards only: no real answers are ever in the repo.
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const hash=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64');
const CARDS=JSON.stringify({v:1,cards:[{c:'Warning label',t:'Card one',w:'Aba',x:[{c:'Karaoke',t:'EXTRA-CLUE-ONE'}]},{c:'Karaoke',t:'Card two',w:'Bee|Cee'},{c:'Wish',t:'Card three',w:'Dee'}]});
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1920,height:1080}})).newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/who-said-it.html?test'+hash({names:'Aba\nBee\nCee\nDee',bride:'Zed'}));await sleep(300);
T('the bride name from the link fills the setup',(await P.inputValue('#br'))==='Zed');
await P.click('#go');T('cannot start without a cards file',/Load the cards file/.test(await P.locator('#er').textContent()));
await P.fill('#cl','not json');T('a bad file is refused',/did not look right/.test(await P.locator('#er').textContent()));
await P.fill('#cl',CARDS);await sleep(100);T('cards load',/3 cards loaded/.test(await P.locator('#sn').textContent()));
await P.fill('#br','');await P.click('#go');T('cannot start without the bride name',/name of the bride/i.test(await P.locator('#er').textContent()));
await P.fill('#br','Zed');await P.fill('#ct','3');await P.click('#go');await sleep(150);
const S=()=>P.evaluate(()=>window.__ws.S());
const cur=async()=>{const s=await S();return s.run.deck[Math.floor(s.run.step/2)]};
const txt=()=>P.evaluate(()=>document.getElementById('m').innerText);
T('only the bride guesses, said on the card screen',/Zed.*guesses/i.test(await txt())&&/keep quiet/i.test(await txt()));
let seenExtra=false;
for(let k=0;k<3;k++){const c=await cur();
  const t=await txt();if(c.t==='Card one'){seenExtra=/THEY ALSO SAID/i.test(t)&&/EXTRA-CLUE-ONE/.test(t);}
  T('card '+(k+1)+': the answer is shown without the author',!/SAID BY/i.test(t));
  await P.click('#nx');await sleep(100);
  const t2=await txt();
  T('reveal shows who said it',/SAID BY/i.test(t2));
  T('reveal asks if the bride got it, with two buttons and no name buttons',/Did Zed get it/i.test(t2)&&(await P.locator('[data-g]').count())===2);
  if(k===0){await P.click('[data-g="1"]');await P.click('[data-g="1"]');T('tapping the same answer again un-marks it',(await S()).run.ok[0]===undefined);await P.click('[data-g="0"]');await P.click('[data-g="1"]');T('she can change her mind',(await S()).run.ok[0]===true);}
  else if(k===1){await P.click('[data-g="0"]');}
  else{await P.click('[data-g="1"]');}
  await P.click('#nx');await sleep(100);}
T('the extra clue was shown with its card',seenExtra);
let t=await txt();
T('final shows the bride\'s score out of the cards',/2 of 3/.test(t),t.replace(/\n+/g,' | ').slice(0,120));
T('result is saved to the night page as a solo game with no leaderboard',await P.evaluate(()=>{const g=JSON.parse(localStorage.getItem('gcg-night-v1')).games['who-said-it'];return !!g&&g.board.length===0&&g.winners.length===0&&g.solo.n==='Zed'&&g.solo.score===2&&g.solo.of===3}));
await P.reload();await sleep(250);
T('reload keeps the result',/2 of 3/.test(await txt()));
await P.click('#bk');await sleep(100);
T('Back from the end removes it from the night page',await P.evaluate(()=>!JSON.parse(localStorage.getItem('gcg-night-v1')).games['who-said-it']));
await P.click('#rg');await sleep(150);
T('restart clears scores but keeps names, bride and cards',await P.evaluate(()=>{const S=window.__ws.S();return S.run.step===0&&Object.keys(S.run.ok).length===0&&S.cards.length===3&&S.cfg.bride==='Zed'}));
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
