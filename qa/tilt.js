const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
async function toWord(url){const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.addInitScript(()=>{navigator.mediaDevices.getUserMedia=function(){return Promise.resolve({getTracks:function(){return[{stop:function(){}}]}})};window.webkitSpeechRecognition=window.SpeechRecognition=function(){this.start=function(){this.onstart&&this.onstart()};this.abort=function(){};this.stop=function(){}};});
await A.goto(url);await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await A.locator('.htn').nth(0).fill('L');await A.locator('.htn').nth(1).fill('T');await A.click('[data-h=to5]');await A.click('[data-h=generic]');await A.click('[data-h=startteam]');await sleep(600);
const ph=()=>A.evaluate(()=>window.__pass.S().phase);
for(let g=0;g<30;g++){const p=await ph();if(p==='first')await A.evaluate(()=>document.querySelector('[data-first]').click());else if(p==='accept'){await sleep(400);await A.click('#accept').catch(()=>{})}else if(p==='word')break;else await sleep(200)}
await sleep(500);return {b,A,ph,er}}
const ori=(A,beta)=>A.evaluate(b=>window.dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta:b,gamma:0})),beta);
const hold=async(A,beta,ms)=>{const t=Date.now();while(Date.now()-t<ms){await ori(A,beta);await sleep(50)}};
(async()=>{
 let {b,A,ph,er}=await toWord('http://localhost:8124/home.html?test&fresh&x='+Date.now());
 T('tilt is on by default',await A.evaluate(()=>window.__pass.S().tilt)===1);
 await hold(A,90,900);await hold(A,40,700);T('tilt UP does nothing',(await ph())==='word');
 await hold(A,90,900);await hold(A,140,700);await sleep(300);T('tilt DOWN scores Correct',(await ph())==='pick',await ph());
 // back to the same card, say something unmatched, then tilt down: that tilt is the lesson
 await A.click('#undo');await sleep(600);const W=await A.evaluate(()=>window.__pass.S().word);
 await A.evaluate(()=>window.__voice.onResult({results:[[{transcript:'wokiya'}]]}));await sleep(400);
 await hold(A,90,900);await hold(A,140,700);await sleep(300);
 const L=await A.evaluate(()=>JSON.parse(localStorage.getItem('gcg-home-learnsp')||'{}'));
 T('a tilt-down Correct teaches the voice what was just said',L[W]&&L[W].wokiya>=1,JSON.stringify(L[W]));
 T('no Wrong button, no tilt-up message in the page',await A.evaluate(()=>!document.querySelector('#wrong')));
 console.log('errs',er);await b.close();
 ({b,A,ph,er}=await toWord('http://localhost:8124/home.html?test&fresh&notilt&x='+Date.now()));
 T('?notilt switches tilt off',await A.evaluate(()=>window.__pass.S().tilt)===0);
 await hold(A,90,900);await hold(A,140,700);await sleep(300);T('?notilt: tilting does nothing',(await ph())==='word');
 console.log('errs',er);await b.close();
 console.log('pass',ok,'fail',bad);
})()
