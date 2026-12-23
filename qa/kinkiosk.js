const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,200)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const errs=[];const C=await b.newContext({viewport:{width:820,height:1180}});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));
await P.clock.install();await P.goto('http://localhost:8124/kin-door.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-door.html');
await P.fill('#pn','Half Done');await P.fill('#ht','a secret hot take');await P.click('[data-loc=Ghana]');
let v=await P.inputValue('#pn');T('a guest starts typing (name shows)',v==='Half Done',v);
await P.clock.fastForward(60000);v=await P.inputValue('#pn');T('after 1 minute of nothing the form is still there',v==='Half Done',v);
await P.clock.fastForward(75000);await sleep(100);v=await P.inputValue('#pn');const ht=await P.inputValue('#ht');const toast=await P.evaluate(()=>document.body.innerText);
T('after 2 minutes idle the half-filled form is wiped (name and hot take)',v===''&&ht==='',JSON.stringify([v,ht]));
T('the tablet tells the next guest the form was cleared',/cleared after 2 minutes/i.test(toast),'');
const n=await P.evaluate(()=>JSON.parse(localStorage.getItem('kinDoor')||'{"p":[]}').p.length);T('nothing half-filled was saved as a person',n===0,n);
// activity resets the timer
await P.fill('#pn','Still Typing');await P.clock.fastForward(100000);await P.fill('#pk','Nick');await P.clock.fastForward(100000);await sleep(80);v=await P.inputValue('#pn');T('a guest who keeps typing is not wiped',v==='Still Typing',v);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
