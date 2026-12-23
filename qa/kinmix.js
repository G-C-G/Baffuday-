const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const fs=require('fs');
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,230)+']':''));c?ok++:bad++};
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=[];for(let i=0;i<60;i++)people.push(['p'+i,'Guest'+i,i%5?'Ghana':'United Kingdom',i%13,i%12,'']);
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(150);
await P.click('[data-a=night]');await sleep(100);
const setup=await P.evaluate(()=>document.body.innerText);
T('1) setup has no topic picker any more',!(await P.$('select[onchange*="S.ord"]'))&&!/Choose the topic/i.test(setup),'');
await P.click('[data-a=startshow]');await sleep(300);
// each team's whole deck: count topics
const mixes=[];const seenAll=[];
for(let r=0;r<3;r++){
 await P.evaluate((r)=>{if(r>0)nextSession(true);beginSession()},r);await sleep(80);
 const m=await P.evaluate(()=>{const t=S.dk[S.ti].slice(0,80);const by={};t.forEach(c=>{const d=DECK.find(x=>x.card==c);by[d.session]=(by[d.session]||0)+1});return{by,cards:t}});
 mixes.push(m);seenAll.push(...m.cards);
 // play the team: use 40 cards via draw/right to mark used
 await P.evaluate(()=>{startTurn();for(let i=0;i<40;i++){if(i%4==3){agoo();S.rev=null}else right()}endTurn();S.screen='sessionend'});await sleep(60);
}
const tops=Object.keys(mixes[0].by).length;
T('2) the first team gets cards from all six kinds, not one topic',tops===6,JSON.stringify(mixes[0].by));
const share=Object.values(mixes[0].by);T('   a healthy mix: no kind is more than twice another',Math.max(...share)<=2*Math.min(...share),JSON.stringify(share));
// first 12 cards of a deck: order varies, not a fixed cycle
const first12=await P.evaluate(()=>{nextSession(true);beginSession();return S.dk[S.ti].slice(0,12).map(c=>DECK.find(x=>x.card==c).session.slice(0,1))});
T('3) the cards switch between kinds all the time',new Set(first12).size>=4,first12.join(''));
// two rounds: fresh cards first
const used0=await P.evaluate(()=>Object.keys(S.usedC||{}).length);
const overlap=await P.evaluate(()=>{const next=S.dk[S.ti].slice(0,60);const u=S.usedC||{};return next.filter(c=>u[c]).length});
T('4) later teams get cards the room has not seen first ('+used0+' used so far)',overlap===0,overlap);
// same round, two teams: no shared cards
const two=await P.evaluate(()=>{S.mode='split';S.per=2;nextSession(true);const a=actv(S.si);beginSession();const d0=S.dk[a[0]].slice(0,50),d1=a.length>1?S.dk[a[1]].slice(0,50):[];return{n:a.length,shared:d0.filter(c=>d1.indexOf(c)>=0).length}});
T('5) two teams in the same round never get the same card ('+two.n+' teams)',two.n<2||two.shared===0,JSON.stringify(two));
// break screen
await P.evaluate(()=>{S.mode='solo';S.per=1;S.si=Math.min(S.si,3);S.brk=2;S.brkEnd=Date.now()+120000;go('break')});await sleep(150);
await P.evaluate(()=>{present()});await sleep(300);
const br=await P.evaluate(()=>({txt:document.querySelector('.stage').innerText,qr:!!document.getElementById('idleqr'),w:document.getElementById('idleqr')&&document.getElementById('idleqr').width}));
T('6) the break screen says who is up next',/up next/i.test(br.txt)&&/Team|Round/i.test(br.txt),br.txt.replace(/\n+/g,' | '));
T('   it invites people to scan and join',/Scan here to join the next game/i.test(br.txt)&&/next team is up soon/i.test(br.txt),'');
T('   and shows a QR code that is drawn',br.qr&&br.w>50,br.w);
const dec=await P.evaluate(()=>{const c=document.getElementById('idleqr');return c.toDataURL()});
fs.writeFileSync('/tmp/claude-0/s/844489681158/scratchpad/jq.png',Buffer.from(dec.split(',')[1],'base64'));
T('no JavaScript errors',errs.length===0,errs.join(' | '));
console.log('pass',ok,'fail',bad);await b.close()})();
