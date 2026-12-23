const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,240)+']':''));c?ok++:bad++};
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
const mkTab=(dev,N,worst)=>({dev,n:N,p:Array.from({length:N},(_,i)=>({id:dev+'-'+(i+1),n:'Guest '+dev+' '+(i+1),k:i%2?'Nick'+i:'',b:i%3?'Ghana':'United Kingdom',t:worst?'Deep talks and long dinners with friends':4,w:worst?'The one who starts the group chat':7,h:worst?('hot take number '+i+' '+'x'.repeat(80)).slice(0,100):''}))});
(async()=>{const b=await chromium.launch();const errs=[];
async function tablet(dev,N,worst){const C=await b.newContext({viewport:{width:820,height:1180},acceptDownloads:true});const P=await C.newPage();P.on('pageerror',e=>errs.push(dev+':'+e.message));await P.goto('http://localhost:8124/kin-door.html');await P.evaluate((d)=>localStorage.setItem('kinDoor',JSON.stringify(d)),mkTab(dev,N,worst));await P.goto('http://localhost:8124/kin-door.html');return P}
// ---- tablet A: 25 people, worst case answers + hot takes
const A=await tablet('tabA',25,true);
await A.click('[data-a=codes]');await sleep(150);
let txt=await A.evaluate(()=>document.body.innerText);
T('codes screen shows how many are on the tablet and a one-file button first',/EVERYONE ON THIS TABLET: 25/i.test(txt)&&/Save one file with everyone \(25\)/.test(txt),(txt.match(/QR \d+ of \d+/)||[])[0]);
const n=+(txt.match(/QR \d+ of (\d+)/)||[0,0])[1];T('QR codes are split by size, not by head count (several codes for 25 heavy people)',n>=4&&n<=12,n);
// every QR: small enough, drawn, and decodes back to exactly the same text
await A.addScriptTag({url:'http://localhost:8124/assets/jsqr.js'});
let allPeople=0,maxLen=0,roundtrip=true;
for(let k=0;k<n;k++){const r=await A.evaluate(()=>{const c=document.getElementById('qr'),g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),q=jsQR(im.data,im.width,im.height);return{w:c.width,txt:q&&q.data}});
 if(!r.w||!r.txt||!/^KP1:/.test(r.txt)){roundtrip=false}else{maxLen=Math.max(maxLen,r.txt.length);allPeople+=JSON.parse(Buffer.from(r.txt.slice(4),'base64').toString('utf8')).length}
 if(k<n-1)await A.click('[data-a=next]')}
T('every QR is drawn and scans back to its own text',roundtrip,roundtrip?'':'a QR failed');
T('no QR is bigger than 1.1 KB (reliable to scan)',maxLen>0&&maxLen<=1250,maxLen);
T('the QR codes together hold all 25 people',allPeople===25,allPeople);
// one file with everyone
const [dl]=await Promise.all([A.waitForEvent('download'),A.click('[data-a=file]')]);const pa=D+'tabA.txt';await dl.saveAs(pa);const ta=fs.readFileSync(pa,'utf8');
const tok=ta.match(/KP1:[A-Za-z0-9+\/=]+/g)||[];const cnt=tok.length?JSON.parse(Buffer.from(tok[0].slice(4),'base64').toString('utf8')).length:0;
T('"Save one file" gives ONE file with ONE code holding all 25 people',tok.length===1&&cnt===25&&/tabA/.test(dl.suggestedFilename())&&/25-people/.test(dl.suggestedFilename()),dl.suggestedFilename()+' tokens '+tok.length+' people '+cnt);
// ---- tablet B: 25 more, plain answers
const B=await tablet('tabB',25,false);await B.click('[data-a=codes]');await sleep(100);const [dl2]=await Promise.all([B.waitForEvent('download'),B.click('[data-a=file]')]);const pb=D+'tabB.txt';await dl2.saveAs(pb);
// ---- host: load both files, 50 people, nothing lost or doubled
const H=await (await b.newContext({viewport:{width:1100,height:1600}})).newPage();H.on('pageerror',e=>errs.push('host:'+e.message));H.addInitScript(AUTOASK);H.evaluate(AUTOASK).catch(()=>{});H.on('dialog',d=>d.accept());
await H.goto('http://localhost:8124/kin-host.html');await H.evaluate(()=>localStorage.clear());await H.goto('http://localhost:8124/kin-host.html');
await H.setInputFiles('#kfile',pa);await sleep(250);let pool=await H.evaluate(()=>S.pool.length);T('host loads tablet A file: 25 people',pool===25,pool);
await H.setInputFiles('#kfile',pb);await sleep(250);pool=await H.evaluate(()=>S.pool.length);T('host loads tablet B file: 50 people in total, none lost',pool===50,pool);
await H.setInputFiles('#kfile',pa);await sleep(250);pool=await H.evaluate(()=>S.pool.length);T('loading tablet A again adds nobody (no doubles)',pool===50,pool);
const hot=await H.evaluate(()=>S.pool.filter(x=>x.h&&x.h.length>50).length);T('hot takes and typed answers survive the file',hot===25,hot);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
