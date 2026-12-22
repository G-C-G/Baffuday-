const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.addInitScript(()=>{window.webkitSpeechRecognition=window.SpeechRecognition=function(){this.start=function(){this.onstart&&this.onstart()};this.abort=function(){};this.stop=function(){}}});
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await A.locator('.htn').nth(0).fill('L');await A.locator('.htn').nth(1).fill('T');await A.click('[data-h=to5]');await A.click('[data-h=generic]');await A.click('[data-h=startteam]');await sleep(600);
const ph=()=>A.evaluate(()=>window.__pass.S().phase);
for(let g=0;g<30;g++){const p=await ph();if(p==='first')await A.evaluate(()=>document.querySelector('[data-first]').click());else if(p==='accept'){await sleep(400);await A.click('#accept').catch(()=>{})}else if(p==='word')break;else await sleep(200)}
if(!(await A.evaluate(()=>window.__voice.state().on)))await A.evaluate(()=>document.getElementById('vpill').click());await sleep(400);
const snap=()=>A.evaluate(()=>{var s=window.__pass.S();return s.word+'|'+s.skipLeft+'|'+s.phase});
async function says(txt){const a=await snap();await A.evaluate(t=>window.__voice.onResult({results:[[{transcript:t}]]}),txt);await sleep(1800);const z=await snap();if(a!==z)await sleep(5400);return a!==z}
for(const t of ["I'll go","I\u2019ll go","ill go","I'll go.","I will go","Agoo","Ago","a go","I go","Argo","Ahgoo","all go","days ago","dey ago"])T('skips on "'+t+'"',await says(t));
for(const t of ["a week ago","the clue was long ago in time","I go home","good game","let's go to the market"])T('does NOT skip on "'+t+'"',!(await says(t)));
console.log('pass',ok,'fail',bad,'errs',er);await b.close()})()
