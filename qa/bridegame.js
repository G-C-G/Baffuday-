// Know the bride: sealed form -> live game. Run: node qa/bridegame.js (server on :8124)
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const H='http://localhost:8124/';
const hash=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64');
const RANK=[3,1,0,2,4,5,6,7,8,9],RATE=[9,8,7,6,5,10,2,7,4,3],PICK=[2,0,1,3,1,-1,0,2,1,3,0,2,1,0,3,2,1,0,2,3],PASS='open-sesame';
const pos=o=>{const p=[];o.forEach((it,k)=>p[it]=k);return p};
const rp=(g,t)=>{const a=pos(g),b=pos(t);let s=0;for(let i=0;i<10;i++){const d=Math.abs(a[i]-b[i]);s+=d===0?3:d===1?1:0}return s};
const ORD={Aba:RANK.slice(),Bee:[1,3,0,2,4,5,6,7,8,9],Cee:[9,8,7,6,5,4,2,0,1,3]};
const PK={Aba:PICK.slice(),Bee:[2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],Cee:[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1920,height:1080}});const er=[];
// ===== the bride's private form (phone)
const F=await c.newPage({viewport:{width:390,height:800}});F.on('pageerror',e=>er.push('form:'+e.message));
await F.goto(H+'bride-file.html?test#n=Sarah');await sleep(300);
T('form greets her and says nobody sees her answers',/Nobody sees your answers/.test(await F.evaluate(()=>document.body.innerText)));
await F.click('#nx');await sleep(100);
T('rank: continue is locked until all 10 are ranked',await F.locator('#nx').isDisabled());
for(const i of RANK)await F.locator('[data-i="'+i+'"]').click();
T('rank: continue unlocks when all 10 are ranked',!(await F.locator('#nx').isDisabled()));
await F.click('#nx');await sleep(100);
T('rating: continue is locked until all 10 are rated',await F.locator('#nx').isDisabled());
for(let i=0;i<10;i++)await F.locator('[data-r="'+i+':'+RATE[i]+'"]').click();
T('rating: unlocks once every item has a 0 to 10 rating',!(await F.locator('#nx').isDisabled()));
await F.click('#nx');await sleep(100);
for(let k=0;k<20;k++){T('scenario '+(k+1)+': must pick an option',await F.locator('#nx').isDisabled());await F.locator('[data-j="'+PICK[k]+'"]').click();if(PICK[k]===-1){T('writing your own: continue stays locked until she writes it',await F.locator('#nx').isDisabled());await F.fill('#ow','OWNSOLUTION-ABDUCT-AUNTIE')}if(k===2){await F.locator('[data-d="k"]').click();}await F.fill('#nt','SECRETNOTE-'+k);await F.click('#nx');await sleep(80)}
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
T('her draft answers are cleared from the phone after sealing',await F.evaluate(()=>{const d=JSON.parse(localStorage.getItem('gcg-bf-v1'));return d.rank.length===0&&d.note.every(x=>!x)&&!d.extra}));
// ===== the live game (projector)
const P=await c.newPage();P.on('pageerror',e=>er.push('game:'+e.message));P.on('dialog',d=>d.accept());
await P.goto(H+'bride-game.html?test'+hash({names:'Aba\nBee\nCee',bride:'Sarah'}));await sleep(400);
T('names arrive from the link',(await P.locator('#nm').inputValue()).split('\n').length===3);
await P.click('#go');T('cannot start without the sealed file',/sealed file first/.test(await P.locator('#er').textContent()));
await P.fill('#sl','garbage');await P.click('#go');T('a bad file is refused',/sealed file first/.test(await P.locator('#er').textContent()));
await P.fill('#sl',code);await P.click('#go');await sleep(300);
T('game starts on the ranking, with no answers visible',/most/.test(await P.evaluate(()=>document.getElementById('m').innerText))&&!/\/10|SECRET/.test(await P.evaluate(()=>document.body.innerText)));
async function enterRank(n,order){await P.locator('[data-e="'+n+'"]').click();for(const i of order)await P.locator('[data-l="'+i+'"]').click();await P.click('#lk');await sleep(60)}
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
T('everyone\'s rankings are shown side by side',/ABA/i.test(txt)&&/BEE/i.test(txt)&&/CEE/i.test(txt));
T('hers is still hidden at this point',!/\/10/.test(txt)&&(await P.locator('.c.sa').count())===0);
await P.click('#nx');await sleep(200);
T('reveal asks her to unlock first',await P.locator('#pw').count()===1&&!/\/10/.test(await P.evaluate(()=>document.body.innerText)));
await P.fill('#pw','wrong-pass');await P.click('#ul');await P.waitForFunction(()=>/did not open/.test(document.getElementById('er').textContent),null,{timeout:15000});
T('a wrong passphrase does not open it',true);
await P.fill('#pw',PASS);await P.click('#ul');await P.waitForSelector('.c.sa',{timeout:15000});await sleep(200);
txt=await P.evaluate(()=>document.getElementById('m').innerText);
T('her ranking and 0-10 ratings appear',/\d+\/10/.test(txt)&&/10\/10/.test(txt));
const exp1={};for(const n of Object.keys(ORD))exp1[n]=rp(ORD[n],RANK);
T('ranking points are right: exact=3, one off=1',exp1.Aba===30&&exp1.Bee===26,JSON.stringify(exp1));
T('the points row shows each person\'s ranking score',await P.evaluate(e=>{const t=document.getElementById('m').innerText;return Object.values(e).every(v=>t.includes(String(v)))},exp1));
T('"how strongly she feels" is shown',/rated \d of 10 at 7 or more/.test(txt));
T('items low in her list but rated 7+ are called out',/Low in her list but still 7 or more/.test(txt));
T('blind spots are listed',/Where we are all wrong/.test(txt));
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
T('final splits points into ranking, real life, ideal world',/ranking \+ \d+ real life \+ \d+ ideal world/.test(txt));
await P.click('#nx');await sleep(200);
txt=await P.evaluate(()=>document.body.innerText);
T('playbook shows her own written solution',/OWNSOLUTION-ABDUCT-AUNTIE/.test(await P.evaluate(()=>document.body.innerText)));
T('the result is saved to the night page',await P.evaluate(()=>{const N=JSON.parse(localStorage.getItem('gcg-night-v1'));const g=N.games['know-the-bride'];return !!g&&g.winners.length>0&&g.board.length===3}));
T('playbook shows the suggested role and the day for each situation',/Suggested role: MC liaison/.test(txt)&&/Matters on: The knocking/.test(txt)&&/Suggested role: Guest liaison/.test(txt),txt.slice(0,200));
T('playbook lists her order with ratings and what to do',/day-of playbook/i.test(txt)&&/\/10/.test(txt)&&/SECRETNOTE-2/.test(txt)&&/Do:/.test(txt));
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
