// Know the bride: sealed form -> live game. Run: node qa/bridegame.js (server on :8124)
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const H='http://localhost:8124/';
const hash=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64');
const SCITEM=[4,5,0,1,3,2,6,7,8,9],RATE=[9,8,7,6,5,10,2,7,4,3],PICK=[2,0,1,3,1,-1,0,2,1,3,0,2,1,0,3,2,1,0,2,3],PASS='open-sesame';
const rp=(g,t)=>{let s=0;for(let i=0;i<10;i++){const d=Math.abs(g[i]-t[i]);s+=d===0?3:d===1?1:0}return s};
const ORD={Aba:RATE.slice(),Bee:RATE.map((v,i)=>i<2?Math.min(10,v+1):i===2?Math.max(0,v-4):v),Cee:[5,5,5,5,5,5,5,5,5,5]};
const PK={Aba:PICK.slice(),Bee:[2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],Cee:[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1920,height:1080}});const er=[];
// ===== the bride's private form (phone)
const F=await c.newPage({viewport:{width:390,height:800}});F.on('pageerror',e=>er.push('form:'+e.message));
await F.goto(H+'bride-file.html?test#n=Sarah');await sleep(300);
T('form greets her and says nobody sees her answers',/Nobody sees your answers/.test(await F.evaluate(()=>document.body.innerText)));
await F.click('#nx');await sleep(100);
{const t=await F.evaluate(()=>document.body.innerText);T('no ranking step: the first page is situation 1, with a rating and two colour blocks',/Situation 1 of 10/i.test(t)&&!/Tap a situation to place/.test(t)&&(await F.locator('.bk.real').count())===1&&(await F.locator('.bk.ideal').count())===1&&/REAL LIFE/i.test(t)&&/IN AN IDEAL WORLD/i.test(t));}
for(let si=0;si<10;si++){const k0=2*si,k1=2*si+1;
  T('situation '+(si+1)+': continue is locked at first',await F.locator('#nx').isDisabled());
  await F.locator('[data-r="'+RATE[SCITEM[si]]+'"]').click();
  T('situation '+(si+1)+': a rating alone is not enough',await F.locator('#nx').isDisabled());
  await F.locator('[data-q="'+k0+'"][data-j="'+PICK[k0]+'"]').click();
  T('situation '+(si+1)+': both blocks need an answer',await F.locator('#nx').isDisabled());
  await F.locator('[data-q="'+k1+'"][data-j="'+PICK[k1]+'"]').click();
  if(PICK[k1]===-1){T('writing your own: continue stays locked until she writes it',await F.locator('#nx').isDisabled());await F.fill('#ow1','OWNSOLUTION-ABDUCT-AUNTIE')}
  if(PICK[k0]===-1){await F.fill('#ow0','OWNSOLUTION-REAL')}
  T('situation '+(si+1)+': unlocks once rated and both answered',!(await F.locator('#nx').isDisabled()));
  if(si===1)await F.locator('[data-d="k"]').click();
  await F.fill('#nt0','SECRETNOTE-'+k0);await F.fill('#nt1','SECRETNOTE-'+k1);await F.click('#nx');await sleep(80)}
await F.fill('#ex','SECRETEXTRA');await F.click('#nx');await sleep(80);
await F.fill('#p1','short');await F.fill('#p2','short');await F.click('#nx');
T('passphrase: too short is refused',/at least 6/.test(await F.locator('#er').textContent()));
await F.fill('#p1',PASS);await F.fill('#p2','different');await F.click('#nx');
T('passphrase: mismatch is refused',/do not match/.test(await F.locator('#er').textContent()));
await F.fill('#p2',PASS);await F.click('#nx');await F.waitForSelector('#cd',{timeout:15000});
const code=await F.locator('#cd').inputValue();
T('sealed code looks right',/^KS1\./.test(code),code.slice(0,20));
T('plain text of her answers is not in the sealed file',!/SECRETNOTE|SECRETEXTRA|Sarah/.test(code));
await F.reload();await sleep(400);
T('reloading the form still shows the sealed file (nothing lost)',(await F.locator('#cd').inputValue())===code);
T('her draft answers are cleared from the phone after sealing',await F.evaluate(()=>{const d=JSON.parse(localStorage.getItem('gcg-bf-v1'));return d.rate.every(x=>x===null)&&d.note.every(x=>!x)&&!d.extra}));
// ===== the live game (projector)
const P=await c.newPage();P.on('pageerror',e=>er.push('game:'+e.message));P.on('dialog',d=>d.accept());
await P.goto(H+'bride-game.html?test'+hash({names:'Aba\nBee\nCee',bride:'Sarah'}));await sleep(400);
T('names arrive from the link',(await P.locator('#nm').inputValue()).split('\n').length===3);
await P.click('#go');T('cannot start without the sealed file',/sealed file first/.test(await P.locator('#er').textContent()));
await P.fill('#sl','garbage');await P.click('#go');T('a bad file is refused',/sealed file first/.test(await P.locator('#er').textContent()));
await P.fill('#sl',code);await P.click('#go');await sleep(300);
T('game starts on the rating guess, with no answers visible',/How much would each one upset/.test(await P.evaluate(()=>document.getElementById('m').innerText))&&!/\/10|SECRET/.test(await P.evaluate(()=>document.body.innerText)));
async function enterRank(n,g){await P.locator('[data-e="'+n+'"]').click();for(let i=0;i<10;i++)await P.locator('[data-g="'+i+'"]').fill(String(g[i]));await P.click('#lk');await sleep(60)}
await enterRank('Aba',ORD.Aba);
T('continue stays locked until every paper is in',await P.locator('#nx').isDisabled());
await enterRank('Bee',ORD.Bee);
// back undoes a lock
await P.click('#bk');await sleep(100);
T('Back un-locks the last paper and reopens it for correcting',(await P.locator('#lk').count())===1&&(await P.evaluate(()=>window.__kg.S().run.rank.Bee))===undefined&&(await P.evaluate(()=>window.__kg.S().run.cur))==='Bee');
await P.click('#lk');await sleep(60);await enterRank('Cee',ORD.Cee);
T('continue unlocks with all papers in',!(await P.locator('#nx').isDisabled()));
await P.click('#nx');await sleep(200);
let txt=await P.evaluate(()=>document.getElementById('m').innerText);
T('everyone\'s guesses are shown side by side',/ABA/i.test(txt)&&/BEE/i.test(txt)&&/CEE/i.test(txt));
T('hers is still hidden at this point',!/\/10/.test(txt)&&(await P.locator('.c.sa').count())===0);
await P.click('#nx');await sleep(200);
T('reveal asks her to unlock first',await P.locator('#pw').count()===1&&!/\/10/.test(await P.evaluate(()=>document.body.innerText)));
await P.fill('#pw','wrong-pass');await P.click('#ul');await P.waitForFunction(()=>/did not open/.test(document.getElementById('er').textContent),null,{timeout:15000});
T('a wrong passphrase does not open it',true);
await P.fill('#pw',PASS);await P.click('#ul');await P.waitForSelector('.c.sa',{timeout:15000});await sleep(200);
txt=await P.evaluate(()=>document.getElementById('m').innerText);
T('her real 0-10 ratings appear',/\d+\s*\/10/.test(txt)&&/10\s*\/10/.test(txt));
const exp1={};for(const n of Object.keys(ORD))exp1[n]=rp(ORD[n],RATE);
T('guess points are right: exact=3, one off=1',exp1.Aba===30&&exp1.Bee===23,JSON.stringify(exp1));
T('the points row shows each person\'s ranking score',await P.evaluate(e=>{const t=document.getElementById('m').innerText;return Object.values(e).every(v=>t.includes(String(v)))},exp1));
T('"how strongly she feels" is shown',/rated \d of 10 at 7 or more/.test(txt));
T('blind spots are listed',/Where we are all wrong/.test(txt));
T('the round names the most accurate guesser',/Most accurate[\s\S]{0,40}Aba[\s\S]{0,12}30 pts/i.test(txt));
T('the reveal is sorted highest rating first',await P.evaluate(()=>{const v=[...document.querySelectorAll('.c.sa')].map(e=>parseInt(e.innerText)).filter(x=>!isNaN(x));return v.length===10&&v.every((x,i)=>i===0||v[i-1]>=x)}));
await P.click('#nx');await sleep(150);
// ===== scenarios
for(let k=0;k<20;k++){
  txt=await P.evaluate(()=>document.body.innerText);
  T('scenario '+(k+1)+': her note is hidden while we choose',!new RegExp('SECRETNOTE-'+k).test(txt));
  for(const n of Object.keys(PK))await P.locator('[data-p="'+n+':'+PK[n][k]+'"]').click();
  await P.click('#nx');await sleep(100);
  T('scenario '+(k+1)+': choices shown before her answer',!new RegExp('SECRETNOTE-'+k).test(await P.evaluate(()=>document.body.innerText)));
  await P.click('#nx');await sleep(150);
  txt=await P.evaluate(()=>document.body.innerText);
  T('scenario '+(k+1)+': her answer and her words appear on reveal',new RegExp('SECRETNOTE-'+k).test(txt)&&(k===5?/OWNSOLUTION-ABDUCT-AUNTIE/.test(txt):/CHOICE/i.test(txt)));
  if(k===2)T('real life: the day she chose (knocking) is shown',/Where this matters:\s*The knocking/.test(txt));
  if(k===0)T('real life: default day is both days',/Where this matters:\s*Both days/.test(txt));
  if(k===1)T('ideal world: no day line',!/Where this matters/.test(txt));
  await P.click('#nx');await sleep(150);
}
// ===== final
const sc={};for(const n of Object.keys(ORD)){let m=0;for(let k=0;k<20;k++)if(PK[n][k]===PICK[k]&&PICK[k]>=0)m++;sc[n]=exp1[n]+3*m}
txt=await P.evaluate(()=>document.getElementById('m').innerText);
T('final shows the winner',/ABA/i.test(txt.split('\n').slice(0,6).join(' '))||/Aba/.test(txt),JSON.stringify(sc));
T('final totals match the hand-worked scores',Object.entries(sc).every(([n,v])=>new RegExp(n+'[\\s\\S]{0,12}'+v+' pts','i').test(txt)),JSON.stringify(sc));
T('her "wish someone had" note is revealed at the end',/SECRETEXTRA/.test(txt));
T('final names a real life winner and an ideal world winner',/Real life winner[\s\S]*Ideal world winner/.test(txt));
T('final splits points into ratings, real life, ideal world',/ratings \+ \d+ real life \+ \d+ ideal world/.test(txt));
await P.click('#nx');await sleep(200);
txt=await P.evaluate(()=>document.body.innerText);
T('playbook shows her own written solution',/OWNSOLUTION-ABDUCT-AUNTIE/.test(await P.evaluate(()=>document.body.innerText)));
T('the result is saved to the night page',await P.evaluate(()=>{const N=JSON.parse(localStorage.getItem('gcg-night-v1'));const g=N.games['know-the-bride'];return !!g&&g.winners.length>0&&g.board.length===3}));
T('playbook shows the suggested role and the day for each situation',/Suggested role: MC liaison/.test(txt)&&/Matters on: The knocking/.test(txt)&&/Suggested role: Guest liaison/.test(txt),txt.slice(0,200));
T('playbook lists her ratings, highest first, and what to do',/day-of playbook/i.test(txt)&&/\/10/.test(txt)&&/SECRETNOTE-2/.test(txt)&&/Do:/.test(txt));
await P.selectOption('#ow0','Bee');await sleep(100);
T('an owner can be assigned per scenario',(await P.evaluate(()=>window.__kg.S().run.owners[0]))==='Bee');
// reload: entries stay, the file closes again
await P.reload();await sleep(400);
T('reload keeps the entered papers',await P.evaluate(()=>Object.keys(window.__kg.S().run.rank).length===3));
T('reload closes her answers again until she unlocks',await P.locator('#pw').count()===1&&!/SECRETNOTE/.test(await P.evaluate(()=>document.body.innerText)));
T('the passphrase is never stored',!(await P.evaluate(()=>JSON.stringify(localStorage)+JSON.stringify(sessionStorage))).includes(PASS));
// restart keeps setup and file, clears papers
await P.fill('#pw',PASS);await P.click('#ul');await sleep(1500);
await P.click('#rg');await sleep(200);
T('restart clears the papers but keeps the sealed file and names',await P.evaluate(()=>{const S=window.__kg.S();return S.run.step===0&&Object.keys(S.run.rank).length===0&&S.sealed.startsWith('KS1.')&&S.cfg.names.split('\n').length===3}));
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
