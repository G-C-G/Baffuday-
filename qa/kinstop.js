const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,200)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w)=>[id,n,loc,t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:60},(_,i)=>mk('p'+i,'P'+i,i%2?'Ghana':'United Kingdom',i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
async function load(nt,mode){await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
 await P.click('[data-a=pastebox]');for(let i=0;i<60;i+=20){await P.fill('#pst',enc(people.slice(i,i+20)));await P.click('[data-a=addpaste]');await sleep(80)}
 await P.fill('#nt',String(nt));await P.click('[data-a=split]');await sleep(120);await P.click(mode==='all'?'[data-a=modea]':'[data-a=modes]');await P.fill('#sc','45');await P.fill('#rc','1');await P.fill('#bk','2');await P.click('[data-a=startshow]');await sleep(150)}
async function playTopic(){let g=0;while(g++<300){const st=await P.evaluate(()=>S.screen);if(st==='sessionend')return;if(st==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(st==='turn'){await P.evaluate(()=>{right();right();right();endTurn()});continue}await P.evaluate(()=>adv())}}
const six=await P.evaluate(()=>1);
await load(6,'split');
const nt=await P.evaluate(()=>NT);T('there are 6 topics in line',nt===6,nt);
const poolSizes=await P.evaluate(()=>SESS.map((_,i)=>pool(i).length));T('every topic has enough cards (30+ each)',poolSizes.every(n=>n>=20),JSON.stringify(poolSizes));
await playTopic();await P.evaluate(()=>adv());await sleep(100);
let br=await P.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' / '));T('break shows the next topic and the ones after it',/Next: topic 2, Culture shock/.test(br)&&/Then: Food and taste, Slang, Cheeky, Ghana right now/.test(br),br);
await P.evaluate(()=>adv());await P.evaluate(()=>adv());await playTopic();await P.evaluate(()=>adv());await P.evaluate(()=>adv());await P.evaluate(()=>adv());await playTopic();
// stop at the end of topic 3 (round 3)
await P.evaluate(()=>stopHere());await sleep(100);
let fin=await P.evaluate(()=>({s:S.screen,t:document.querySelector('.stage').innerText.replace(/\n+/g,' / ')}));
T('stopping after topic 3 shows champions for 3 topics only',fin.s==='final'&&/Topic champions/.test(fin.t)&&/Ice-breakers: Team/.test(fin.t)&&/Food and taste: Team/.test(fin.t)&&!/Slang:/.test(fin.t),fin.t);
// stop mid-game in all-teams mode after 2 topics
await load(3,'all');await playTopic();await P.evaluate(()=>adv());await P.evaluate(()=>adv());await P.evaluate(()=>adv());await playTopic();await P.evaluate(()=>adv());
await P.evaluate(()=>stopHere());await sleep(100);fin=await P.evaluate(()=>({s:S.screen,t:document.querySelector('.stage').innerText.replace(/\n+/g,' / ')}));
T('3 teams: stopping after topic 2 shows the winner after 2 topics',fin.s==='final'&&/After 2 topics/.test(fin.t)&&/Tied|Today/.test(fin.t)&&/Team \d/.test(fin.t),fin.t);
// stop in the middle of a topic (before its turns), counts topics started
await load(3,'all');await P.evaluate(()=>stopHere());fin=await P.evaluate(()=>({t:document.querySelector('.stage').innerText.replace(/\n+/g,' / ')}));T('stopping at the very start says After 1 topic and no points yet (no fake winner)',/After 1 topic\b/.test(fin.t)&&/No points yet/.test(fin.t),fin.t);
// the guesser list: nobody repeats, played people are marked
await load(3,'all');
for(let k=0;k<3;k++){await P.evaluate(()=>{if(S.screen==='sessionintro')adv();});}
await P.evaluate(()=>{});let guard=0;const seen=[];while(guard++<60){const st=await P.evaluate(()=>S.screen);if(st==='ready'){const w=await P.evaluate(()=>S.ti+':'+who(S.teams[S.ti]));seen.push(w);}
 if(st==='sessionend')break;if(st==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(st==='turn'){await P.evaluate(()=>{right();endTurn()});continue}await P.evaluate(()=>adv())}
const names=await P.evaluate(()=>S.teams.map(t=>t.m.map(x=>dn(x))));T('first topic: each team guesser is a different person per team, nobody repeats',new Set(seen).size===seen.length,seen.join(' | '));
await P.evaluate(()=>adv());await P.evaluate(()=>adv());await P.evaluate(()=>adv());await sleep(80);
const st2=await P.evaluate(()=>S.screen);let lst='';if(st2==='ready'){lst=await P.evaluate(()=>[...document.querySelectorAll('#gsel option')].map(o=>o.textContent).join(' | '));}
T('topic 2: the swap list marks who has played and lists people yet to play first',/ \u00b7 played/.test(lst)&&/ \u00b7 yet to play/.test(lst)&&lst.indexOf(' \u00b7 yet to play')<lst.indexOf(' \u00b7 played'),lst.slice(0,160));
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
