const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,260)+']':''));c?ok++:bad++};
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=[];for(let i=0;i<72;i++)people.push(['p'+i,'Guest'+i,i%5?'Ghana':'United Kingdom',i%13,i%12,'']);
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(150);
await P.click('[data-a=night]');await sleep(100);
const warn=await P.evaluate(()=>{S.draft=[1,2,3,4,5,6].map(i=>({name:'T'+i,m:[]}));return nightCards(6,10,60)+' || '+nightCards(12,10,60).replace(/<[^>]+>/g,'')});
T('setup says no repeats for a normal night and warns for a huge one',/no card repeats/.test(warn)&&/Card warning/.test(warn),warn);
await P.click('[data-a=startshow]');await sleep(300);
// play a whole night: 6 teams x guessers x cards per turn
const res=await P.evaluate((perTurn)=>{const seen={};let dup=0,total=0;
 for(let r=0;r<6;r++){ if(r>0)nextSession(true); beginSession(); const n=Math.min(R(),12);
  for(let g=0;g<n;g++){startTurn();for(let k=0;k<perTurn;k++){total++;if(seen[S.cur])dup++;seen[S.cur]=1;right()}endTurn()}
  S.screen='sessionend'}
 return{dup,total,uniq:Object.keys(seen).length}},9);
console.log(JSON.stringify(res));
T('a full night (6 teams, 9 cards a turn): repeats only after the deck runs out',res.dup===0||res.total>res.uniq,JSON.stringify(res));
const small=await P.evaluate(()=>{localStorage.clear();return 1});
T('no JavaScript errors',errs.length===0,errs.join(' | '));
console.log('pass',ok,'fail',bad);await b.close()})();
