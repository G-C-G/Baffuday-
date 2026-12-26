const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const hash=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64');
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1920,height:1080}})).newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/worst-advice.html?test'+hash({names:'Aba\nBee\nCee',bride:'Zed'}));await sleep(300);
T('names and bride arrive from the link',(await P.locator('#nm').inputValue()).split('\n').length===3&&(await P.locator('#br').inputValue())==='Zed');
T('three default situations are loaded',(await P.locator('#sc').inputValue()).split('\n').length===3);
await P.click('#go');await sleep(150);
let t=await P.evaluate(()=>document.getElementById('m').innerText);
T('first situation shows with her name filled in',/Zed's husband says her plantain/.test(t)&&!/\{B\}/.test(t));
const st=()=>P.evaluate(()=>window.__wa.S().run.step);
await P.fill('[data-a="Bee"]','Eat more plantain, at the table, loudly');await P.click('#nx');await sleep(100);
T('then Zed scores',/ZED SCORES THEM/i.test(await P.evaluate(()=>document.getElementById('m').innerText))&&await P.locator('#nx').isDisabled());
T('typed advice shows on the scoring screen',/Eat more plantain/.test(await P.evaluate(()=>document.body.innerText)));
const sc=async(n,v)=>P.click('[data-s="'+n+':'+v+'"]');
await sc('Aba',3);await sc('Bee',9);T('reveal stays locked until everyone has a score',await P.locator('#nx').isDisabled());await sc('Cee',6);
T('reveal unlocks once all are scored',!(await P.locator('#nx').isDisabled()));
await sc('Cee',7);T('a score can be changed',await P.evaluate(()=>window.__wa.S().run.score[0].Cee)===7);
await P.click('#nx');await sleep(100);
let t2=await P.evaluate(()=>document.getElementById('m').innerText);
T('result ranks them best-first with scores',t2.indexOf('Bee')<t2.indexOf('Cee')&&t2.indexOf('Cee')<t2.indexOf('Aba')&&/9 \/ 10/.test(t2));
T('running totals show on the chips',/Bee · 9/.test(t2)&&/Cee · 7/.test(t2)&&/Aba · 3/.test(t2));
await P.click('#bk');await sleep(100);T('Back undoes the reveal',(await st())===4-3);
await P.click('#nx');await P.click('#nx');await sleep(100);
// situation 2 and 3
for(const row of [{Aba:10,Bee:2,Cee:2},{Aba:5,Bee:5,Cee:0}]){await P.click('#nx');await sleep(80);for(const [n,v] of Object.entries(row))await sc(n,v);await P.click('#nx');await sleep(80);await P.click('#nx');await sleep(80)}
// totals: Aba 3+10+5=18, Bee 9+2+5=16, Cee 7+2+0=9
t=await P.evaluate(()=>document.getElementById('m').innerText);
T('final shows the winner and totals',t.indexOf('Aba')<t.indexOf('Bee')&&/18 pts/.test(t)&&/16 pts/.test(t)&&/9 pts/.test(t));
T('result is saved to the night page',await P.evaluate(()=>{const g=JSON.parse(localStorage.getItem('gcg-night-v1')).games['worst-advice'];return !!g&&g.winners.join()==='Aba'&&g.board.length===3&&g.board[0].total===18}));
await P.reload();await sleep(250);
T('reload keeps the result',/18 pts/.test(await P.evaluate(()=>document.getElementById('m').innerText)));
await P.click('#bk');await sleep(100);
T('Back from the end removes it from the night page',await P.evaluate(()=>!JSON.parse(localStorage.getItem('gcg-night-v1')).games['worst-advice']));
await P.click('#rg');await sleep(150);
T('restart clears picks but keeps setup',await P.evaluate(()=>{const S=window.__wa.S();return S.run.step===0&&Object.keys(S.run.score).length===0&&S.cfg.names.split('\n').length===3}));
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
