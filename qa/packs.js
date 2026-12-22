const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const txt=P=>P.evaluate(()=>document.body.innerText);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi');await A.click('[data-h=to1]');await A.click('[data-h=split]');await sleep(200);
await A.locator('.htn').nth(0).fill('Lions');await A.locator('.htn').nth(1).fill('Tigers');await A.click('[data-h=to5]');await sleep(150);
T('South Africa is in the country list',/South Africa/.test(await txt(A)));
T('packs loaded: Ghana, Gambia, Nigeria; no alcohol cards',await A.evaluate(()=>{const g=window.PACKS["Ghana"],m=window.PACKS["The Gambia"],n=window.PACKS["Nigeria"];return g&&g.cards.length>=240&&m&&m.cards.length===199&&n&&n.cards.length>=50&&!m.cards.some(x=>x[0]==="Palm Wine")&&!window.WA_ORDER.some(x=>x[0]==="Pito"||x[0]==="Palm Wine")}));
await A.click('[data-h=ctry][data-v=Ghana]');await A.click('[data-h=ctry][data-v="South Africa"]');await A.click('[data-h=pro]');
for(let i=0;i<2;i++){await A.click('[data-h=age][data-v=a]');await A.click('[data-h=int][data-v=food]');await A.click('[data-h=pnext]');await sleep(100)}
const t=await txt(A);T('theme screen reached',/What do you want to play/.test(t));
T('Ghana pack offered',/Ghana/.test(t)&&/Country packs/.test(t));
T('South Africa has no pack yet and the screen says so',/No pack yet for South Africa/.test(t),(t.match(/No pack yet[^.]*\./)||[''])[0]);
T('Ghana pack is already ticked for a Ghana room',await A.evaluate(()=>!!document.querySelector('.hcat.sel[data-v="pack: Ghana"]')));
await A.click('[data-h=catgo]');await sleep(250);await A.click('[data-h=startteam]');await sleep(600);
const d=await A.evaluate(()=>{const f=x=>String(x).toLowerCase().replace(/\(.*?\)/g,"").replace(/[\u2019']/g,"").replace(/[^a-z0-9\u025b\u0254]/g,"").replace(/\u025b/g,"e").replace(/\u0254/g,"o");const have={},cnt={};window.PASS_ORDER.forEach(x=>{have[f(x[0])]=1;cnt[f(x[0])]=(cnt[f(x[0])]||0)+1});const P=window.PACKS["Ghana"].cards;return{n:P.length,present:P.filter(c=>have[f(c[0])]).length,doubles:Object.keys(cnt).filter(k=>cnt[k]>1).length,deck:window.PASS_ORDER.length,rev:window.PASS_REV&&window.PASS_REV["Waakye"]}});
T('every Ghana pack word is in the deck (spelling and case ignored)',d.present===d.n,d.present+'/'+d.n);
T('no card appears twice in the deck',d.doubles===0,d.doubles+' doubles in '+d.deck+' cards');
T('the meaning is attached for the reveal',/sorghum/.test(d.rev||''),d.rev);
console.log('errs',er);await b.close();console.log('pass',ok,'fail',bad)})()
