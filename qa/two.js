const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await A.locator('.htn').nth(0).fill('L');await A.locator('.htn').nth(1).fill('T');await A.click('[data-h=to5]');await A.click('[data-h=generic]');await A.click('[data-h=startteam]');await sleep(600);
const ph=()=>A.evaluate(()=>window.__pass.S().phase);
for(let g=0;g<30;g++){const p=await ph();if(p==='first')await A.evaluate(()=>document.querySelector('[data-first]').click());else if(p==='accept'){await sleep(400);await A.click('#accept').catch(()=>{})}else if(p==='word')break;else await sleep(200)}
await sleep(400);
T('no Wrong button',await A.evaluate(()=>!document.getElementById('wrong')&&!/Wrong/.test(document.body.innerText)));
T('Agoo +5s and Correct are there',await A.evaluate(()=>!!document.getElementById('skip')&&!!document.getElementById('ok')&&/AGOO! \+5S/i.test(document.body.innerText)),await A.evaluate(()=>[...document.querySelectorAll('.act')].map(e=>e.innerText.trim()).join(' / ')));
await A.screenshot({path:'hm/two.png'});
const t0=await A.evaluate(()=>window.__pass.S().word);await A.click('#skip');await sleep(500);
const s1=await A.evaluate(()=>{var s=window.__pass.S();return {w:s.word,ph:s.phase}});T('Agoo moves to next card',s1.w!==t0&&s1.ph==='word',JSON.stringify(s1));
await sleep(47000);const ph2=await ph();const tx=await A.evaluate(()=>document.body.innerText);console.log('after 47s phase',ph2,'|',tx.replace(/\n+/g,' | ').slice(0,110));
T('timeout says Time\'s up, never Wrong',/time.?s up/i.test(tx)&&!/wrong/i.test(tx));await A.screenshot({path:'hm/timeup.png'});
console.log('pass',ok,'fail',bad,'errs',er);await b.close()})()
