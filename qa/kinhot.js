const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,200)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w,h)=>[id,n,loc,t,w,h||''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=[mk('a','Ama','Ghana',1,1,'Jollof is overrated'),mk('b','Ben','Ghana',2,2,'SECRET BAD TAKE'),mk('c','Cleo','Ghana',3,3,''),mk('d','Dan','Ghana',4,4,'Pineapple on pizza wins'),mk('e','Eli','Ghana',5,5,''),mk('f','Fay','Ghana',6,6,'')];
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(people));await P.click('[data-a=addpaste]');await sleep(150);
let t=await P.evaluate(()=>document.body.innerText);T('hot takes list shows the 3 takes',/hot takes: check them before the show/i.test(t)&&/3 hot takes/.test(t)&&/SECRET BAD TAKE/.test(t),(t.match(/\d hot takes?[^\n]*/)||[])[0]);
await P.click('[data-id="b"]');await sleep(100);
t=await P.evaluate(()=>document.body.innerText);T('after hiding it says 1 hidden',/1 hidden/.test(t),(t.match(/\d hot takes?[^\n]*/)||[])[0]);
await P.fill('#nt','2');await P.click('[data-a=split]');await sleep(120);await P.click('[data-a=modea]');await P.fill('#rc','3');await P.click('[data-a=startshow]');await sleep(150);
let seen=[];let g=0;while(g++<80){const s=await P.evaluate(()=>S.screen);if(s==='sessionend')break;if(s==='opening'){await P.evaluate(()=>go('sessionintro'));continue}
 if(s==='ready'){const txt=await P.evaluate(()=>document.querySelector('.stage').innerText);seen.push(txt)}
 if(s==='turn'){await P.evaluate(()=>{right();endTurn()});continue}await P.evaluate(()=>adv())}
const all=seen.join(' ');T('the hidden take never appears on any introduction',!/SECRET BAD TAKE/.test(all)&&seen.length>=6,seen.length+' intros');
T('other hot takes still show',/Jollof is overrated|Pineapple on pizza wins/.test(all),'');
await P.click('[data-a=none]').catch(()=>{});
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
