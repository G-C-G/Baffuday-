const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,120)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(4000);
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.click('[data-h=to1]');await sleep(500);
T('empty names: field flagged',await A.evaluate(()=>document.getElementById('hpeople').classList.contains('need')));
T('message with !',await A.evaluate(()=>/^!\s*Type your names first/.test((document.querySelector('.hneed')||{}).innerText||'')),await A.evaluate(()=>(document.querySelector('.hneed')||{}).innerText));
const ph=await A.evaluate(()=>{var s=getComputedStyle(document.getElementById('hpeople'),'::placeholder');return s.color+' w'+s.fontWeight});console.log('placeholder',ph);
await A.screenshot({path:'hm/need1.png'});
await A.fill('#hpeople','Solo');await A.dispatchEvent('#hpeople','input');
T('typing clears warning',await A.evaluate(()=>!document.querySelector('.hneed')&&!document.getElementById('hpeople').classList.contains('need')));
await A.click('[data-h=to1]');await sleep(300);T('one name still flagged',await A.evaluate(()=>/at least 2/.test((document.querySelector('.hneed')||{}).innerText||'')));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await sleep(200);
await A.locator('.htn').nth(0).fill('');await A.locator('.htn').nth(1).fill('');await A.click('[data-h=to5]');await sleep(500);
T('blank team flagged',await A.evaluate(()=>document.querySelectorAll('.htn.need').length===1&&/Name this team/.test((document.querySelector('.hneed')||{}).innerText||'')));
await A.screenshot({path:'hm/need2.png'});
await A.locator('.htn').nth(0).fill('Lions');T('typed clears',await A.evaluate(()=>!document.querySelector('.hneed')));
console.log('pass',ok,'fail',bad,'errs',er);await b.close()})()
