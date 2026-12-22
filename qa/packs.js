const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const txt=P=>P.evaluate(()=>document.body.innerText);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi');await A.click('[data-h=to1]');await A.click('[data-h=split]');await sleep(200);
await A.locator('.htn').nth(0).fill('Lions');await A.locator('.htn').nth(1).fill('Tigers');await A.click('[data-h=to5]');await sleep(150);
T('South Africa is in the country list',/South Africa/.test(await txt(A)));
T('Ghana and Gambia packs loaded, no alcohol cards',await A.evaluate(()=>{const g=window.PACKS["Ghana"],m=window.PACKS["The Gambia"];return g&&g.cards.length===140&&m&&m.cards.length===199&&!m.cards.some(x=>x[0]==="Palm Wine")&&!window.WA_ORDER.some(x=>x[0]==="Pito"||x[0]==="Palm Wine")}));
await A.click('[data-h=ctry][data-v=Ghana]');await A.click('[data-h=ctry][data-v="South Africa"]');await A.click('[data-h=pro]');
for(let i=0;i<2;i++){await A.click('[data-h=age][data-v=a]');await A.click('[data-h=int][data-v=food]');await A.click('[data-h=pnext]');await sleep(100)}
const t=await txt(A);T('theme screen reached',/What do you want to play/.test(t));
T('Ghana pack offered',/Ghana/.test(t)&&/Country packs/.test(t));
T('South Africa has no pack yet and the screen says so',/No pack yet for South Africa/.test(t),(t.match(/No pack yet[^.]*\./)||[''])[0]);
T('Ghana pack is already ticked for a Ghana room',await A.evaluate(()=>!!document.querySelector('.hcat.sel[data-v="pack: Ghana"]')));
await A.click('[data-h=catgo]');await sleep(250);await A.click('[data-h=startteam]');await sleep(600);
const d=await A.evaluate(()=>({o:window.PACKS["Ghana"].cards.map(x=>x[0]).filter(n=>window.PASS_ORDER.some(y=>y[0]===n)),rev:window.PASS_REV&&window.PASS_REV["Waakye"]}));
T('all 140 Ghana pack words are in the deck (ones already in the main library keep their place)',d.o.length===140&&d.o.indexOf("Homowo")>-1&&d.o.indexOf("Shito")>-1,d.o.length);
T('the meaning is attached for the reveal',/sorghum/.test(d.rev||''),d.rev);
console.log('errs',er);await b.close();console.log('pass',ok,'fail',bad)})()
