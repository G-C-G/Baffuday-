const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
async function run(denied){const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.addInitScript((den)=>{window.__gum=0;window.webkitSpeechRecognition=window.SpeechRecognition=function(){this.start=function(){this.onstart&&this.onstart()};this.abort=function(){};this.stop=function(){}};
 navigator.mediaDevices.getUserMedia=function(){window.__gum++;return den?Promise.reject(new Error('denied')):Promise.resolve({getTracks:function(){return[{stop:function(){window.__stopped=1}}]}})}},denied);
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await A.locator('.htn').nth(0).fill('L');await A.locator('.htn').nth(1).fill('T');await A.click('[data-h=to5]');await A.click('[data-h=generic]');
const g0=await A.evaluate(()=>window.__gum);await A.click('[data-h=startteam]');await sleep(700);
const r={asked:(await A.evaluate(()=>window.__gum))-g0,released:await A.evaluate(()=>!!window.__stopped),pill:await A.evaluate(()=>(document.getElementById('vpill')||{}).textContent),state:await A.evaluate(()=>window.__voice.state()),er};await b.close();return r}
(async()=>{const g=await run(false);T('allowed: microphone asked once on Start',g.asked===1,JSON.stringify(g));T('allowed: mic released, voice on',g.released&&g.state.on);
const d=await run(true);T('denied: asked, and the pill says how to fix it',d.asked===1&&/blocked/i.test(d.pill||''),d.pill);
console.log('pass',ok,'fail',bad);})()
