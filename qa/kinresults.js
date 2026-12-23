const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,300)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const C=await b.newContext({viewport:{width:1280,height:720},acceptDownloads:true});const P=await C.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');await sleep(300);
await P.evaluate(()=>{const ppl=[];for(let i=0;i<24;i++)ppl.push({id:'p'+i,n:'Guest'+i,b:'Ghana',t:i%13,w:i%12,h:'',k:'',g:i%5,pl:0});S.pool=ppl;S.roll=1;S.mode='solo';S.per=1;S.size=10;S.rounds=0;push();start()});await sleep(500);
await P.evaluate(()=>{let g=0;while(S.screen!='ready'&&g++<10){if(S.screen=='count')S.cdEnd=Date.now();adv()}startTurn();right()});await sleep(200);
await P.reload();await sleep(500);
const n=await P.evaluate(()=>(S.turns||[]).length);T('after a page refresh the recorded turn is still there',n===1,n);
await P.evaluate(()=>{hostUI&&0;document.body.insertAdjacentHTML('beforeend','<button id=tr data-a=results>x</button>')});
const [dl]=await Promise.all([P.waitForEvent('download',{timeout:5000}).catch(()=>null),P.evaluate(()=>saveResults())]);
T('Save results file downloads a csv',!!dl&&/\.csv$/.test(dl.suggestedFilename()),dl&&dl.suggestedFilename());
if(dl){const fs=require('fs');const f=await dl.path();const s=fs.readFileSync(f,'utf8');T('file lists round, team, guesser, result and the round winner',/Round,Team,Guesser/.test(s)&&/Got it/.test(s)&&/Round winners/.test(s)&&/Round 1,/.test(s),s.replace(/\n/g,' | '))}
T('no JavaScript errors',errs.length===0,errs.join('|'));
console.log('pass',ok,'fail',bad);await b.close()})();
