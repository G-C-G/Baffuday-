const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.addInitScript(()=>{navigator.mediaDevices.getUserMedia=function(){return Promise.resolve({getTracks:function(){return[{stop:function(){}}]}})};window.webkitSpeechRecognition=window.SpeechRecognition=function(){this.start=function(){this.onstart&&this.onstart()};this.abort=function(){};this.stop=function(){}};});
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await A.locator('.htn').nth(0).fill('L');await A.locator('.htn').nth(1).fill('T');await A.click('[data-h=to5]');await A.click('[data-h=generic]');await A.click('[data-h=startteam]');await sleep(600);
const ph=()=>A.evaluate(()=>window.__pass.S().phase);
for(let g=0;g<30;g++){const p=await ph();if(p==='first')await A.evaluate(()=>document.querySelector('[data-first]').click());else if(p==='accept'){await sleep(400);await A.click('#accept').catch(()=>{})}else if(p==='word')break;else await sleep(200)}
await sleep(500);
const L=()=>A.evaluate(()=>JSON.parse(localStorage.getItem('gcg-home-learnsp')||'{}'));const W=await A.evaluate(()=>window.__pass.S().word);console.log('card',W);
const hear=async t=>{await A.evaluate(t=>window.__voice.onResult({results:[[{transcript:t}]]}),t);await sleep(400)};
const tap=async()=>{await A.click('#ok');await sleep(500)};const back=async()=>{await A.click('#undo');await sleep(500)};
await hear('wokiya');T('unmatched spelling does not score by itself',(await ph())==='word');
await tap();let l=await L();T('first manual Correct: noted, not active yet',l[W]&&l[W].wokiya===1,JSON.stringify(l));await back();
await sleep(1100);await hear('wokiya');T('after one lesson it still does not auto-score',(await ph())==='word');
await tap();l=await L();T('second manual Correct: now active',l[W].wokiya===2,JSON.stringify(l));await back();
await sleep(1100);await hear('wokiya');await sleep(300);T('third time the voice scores it',(await ph())==='pick');await back();
await sleep(1100);await hear('hello everybody');await tap();l=await L();T('chatter is only noted for this card, never active',!(l[W].helloeverybody>=2),JSON.stringify(l[W]));await back();
await sleep(1100);await hear('foofy a');await sleep(1100);await hear('foofy a');await tap();l=await L();T('same text heard twice in one go is active at once',l[W].foofya>=2,JSON.stringify(l[W]));await back();
await sleep(1100);await hear('ill go');await sleep(900);await A.evaluate(()=>{});l=await L();T('Agoo-like speech is never learned as a card word',!(l[W]&&l[W].illgo),JSON.stringify(l[W]));
// 7: viewer shows it and Forget clears it
await A.goto('http://localhost:8124/home.html?test&heard&x='+Date.now());await sleep(1800);
T('?heard shows what was learned',await A.evaluate(()=>/Learned on this phone/.test((document.querySelector('#vheard textarea')||{}).value||'')&&/wokiya x\d/.test((document.querySelector('#vheard textarea')||{}).value||'')));
console.log('pass',ok,'fail',bad,'errs',er);await b.close()})()
