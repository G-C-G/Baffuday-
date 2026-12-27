// Everything is built in: guest list, bride name, Agoo deck, Who Said It cards. Nothing to type or load.
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const H='http://localhost:8124/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080}});const er=[];
const open=async(u)=>{const P=await ctx.newPage();P.on('pageerror',e=>er.push(u+': '+e.message));P.on('dialog',d=>d.accept());await P.goto(H+u+(u.includes('?')?'&':'?')+'test&builtin');await sleep(500);return P};
let P=await open('bridal-night.html');
T('hub: a clean device already says Sarah\'s Bridal Shower',/Sarah's\s+Bridal Shower/i.test(await P.evaluate(()=>document.body.innerText)));
P=await open('who-said-it.html');
T('Who Said It: bride and bridesmaids are filled in, host last',(await P.inputValue('#br'))==='Sarah'&&(await P.inputValue('#nm')).split('\n').join(',')==='Araba,Wishes,Lovemark,Eugenia,Fidaus,Hinda');
T('Who Said It: the cards are built in',/built-in cards ready/.test(await P.locator('#sn').textContent())&&(await P.evaluate(()=>window.__ws.S().cards.length))===18);
await P.click('#go');await sleep(200);T('Who Said It: starts straight away',await P.evaluate(()=>!!window.__ws.S().run));
P=await open('agoo-night.html');
const cards=await P.evaluate(()=>window.__ag.S().cards);
T('Agoo: built-in deck of 59, with Sarah\'s name filled in and no placeholder left',cards.length===59&&cards.some(c=>/Sarah/.test(c.c+c.t+c.m))&&!cards.some(c=>/\{B\}/.test(c.c+c.t+c.m)));
T('Agoo: bride first, everyone after, host last',(await P.inputValue('#nm')).split('\n').join(',')==='Sarah,Araba,Wishes,Lovemark,Eugenia,Fidaus,Hinda');
await P.click('#go');await sleep(300);T('Agoo: starts straight away',await P.evaluate(()=>!!window.__ag.S().run));
for(const [u,sel] of [['stop-and-pose.html','#nm'],['worst-advice.html','#nm'],['bride-game.html','#nm']]){
  P=await open(u);const v=(await P.inputValue(sel)).split('\n').join(',');T(u+': names are filled in',/Araba,Wishes,Lovemark,Eugenia,Fidaus,Hinda$/.test(v),v);}
P=await open('bride-game.html');T('Support System: the bride name is filled in',(await P.inputValue('#bri'))==='Sarah');
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
