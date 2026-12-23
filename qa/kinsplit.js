const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,170)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w)=>[id,n,loc,t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:54},(_,i)=>mk('p'+i,'P'+i,i%2?'Ghana':'United Kingdom',i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');for(let i=0;i<54;i+=20){await P.fill('#pst',enc(people.slice(i,i+20)));await P.click('[data-a=addpaste]');await sleep(100)}
await P.fill('#nt','3');await P.click('[data-a=split]');await sleep(150);
await P.click('[data-a=modes]');await sleep(150);
const bal=await P.evaluate(()=>document.getElementById('bal').innerText);T('setup says one theme per team and a time estimate',/played by 2 team/.test(bal),bal);
await P.fill('#sc','45');await P.fill('#mb','15');await P.click('[data-a=fit]');await sleep(150);
const r=await P.evaluate(()=>S.rounds);T('15 minutes total with 45 s turns fits 1 round a theme',r===1,r);
await P.click('[data-a=startshow]');await sleep(200);
const played={};let guard=0,turns=0;
while(guard++<500){const st=await P.evaluate(()=>S.screen);if(st==='end')break;
 if(st==='opening'){await P.evaluate(()=>go('sessionintro'));continue}
 if(st==='sessionintro'){const t=await P.evaluate(()=>document.querySelector('.stage').innerText);if(!played['intro'+(await P.evaluate(()=>S.si))])played['intro'+(await P.evaluate(()=>S.si))]=t.replace(/\n+/g,' / ');await P.evaluate(()=>adv());continue}
 if(st==='turn'){await P.evaluate(()=>{right();right();right();endTurn()});turns++;continue}
 if(st==='ready'){const k=await P.evaluate(()=>S.si+':'+S.ti);played[k]=(played[k]||0)+1}
 await P.evaluate(()=>adv());}
const keys=Object.keys(played).filter(k=>/^\d:\d$/.test(k)).sort();
T('2 of the 3 teams play each topic (12 turns in the 6-topic game)',keys.length===12&&turns===12,keys.join(' ')+' turns '+turns);
const ti=[0,1,2,3,4,5].map(si=>keys.filter(k=>k[0]==si).map(k=>+k[2]));T('themes use teams {0,1}, {1,2}, {0,2}: each team plays two',JSON.stringify(ti.slice(0,3))==='[[0,1],[1,2],[0,2]]',JSON.stringify(ti));
T('the theme intro lists who is playing',/Playing this round: Team 1, Team 2/.test(played.intro0||''),played.intro0);
const fin=await P.evaluate(()=>({end:S.screen,ig:document.querySelector('.stage img[src^="data:image/jpeg"]')?1:0}));T('closing screen shows the Instagram QR',fin.end==='end'&&fin.ig===1,JSON.stringify(fin));
// theme-1 result only ranks the 2 teams that played
await P.evaluate(()=>{S.si=0;go('sessionend')});await sleep(100);const rows=await P.evaluate(()=>document.querySelectorAll('.stage table tr').length);T('theme 1 result lists only the 2 teams that played',rows===2,rows);
// late arrival during theme 1 goes to a team that plays theme 2 or 3
await P.evaluate(()=>{S.si=0;S.screen='ready';S.ti=0;push()});
await P.evaluate((c)=>addCode(c),enc([mk('late1','Late One','Ghana',1,1),mk('late2','Late Two','Ghana',2,2),mk('late3','Late Three','Ghana',3,3)]));
const lt=await P.evaluate(()=>['late1','late2','late3'].map(id=>S.teams.findIndex(t=>t.m.some(x=>x.id===id))));T('late arrivals in theme 1 are put on teams that still have a theme to play',lt.every(i=>i>=0),JSON.stringify(lt));
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
