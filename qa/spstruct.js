// Stop and Pose structure: back/forward, restart one game, restart everything, other games untouched.
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const U='http://localhost:8124/stop-and-pose.html?test&fast';
const cfg=o=>'#c='+Buffer.from(encodeURIComponent(JSON.stringify(Object.assign({shufP:false},o)))).toString('base64');
const C={names:'Sue\nTina\nUna\nVera\nWilma\nXena\nYara',bride:'Sue',points:true,auto:true};
const R=P=>P.evaluate(()=>{const r=window.__sp.S().run;return r&&{i:r.i,ph:r.phase,tot:Object.values(r.scores).reduce((a,b)=>a+b,0),h:(r.hist||[]).length,marks:r.marks.slice()}});
async function toRank(P){await P.click('#main');for(let g=0;g<60&&(await R(P)).ph!=='freeze';g++)await sleep(100);await P.click('#main')}
async function mark(P,v){const n=await P.evaluate(()=>document.querySelectorAll('.jrow').length);for(let k=0;k<n;k++)await P.locator('[data-mark="'+k+':'+v+'"]').click()}
async function finishAll(P){for(let g=0;g<600;g++){const s=await R(P);if(s.ph==='final')return;if(s.ph==='intro')await P.click('#main');else if(s.ph==='freeze'||s.ph==='snap')await P.click('#main');else if(s.ph==='rank'){await mark(P,3);await P.click('#main')}else await sleep(100);await sleep(40)}}
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:720}});const P=await c.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));
P.on('dialog',d=>d.accept());
await P.goto(U);await P.evaluate(()=>localStorage.clear());
await P.goto(U+'&x=1'+cfg(C));await sleep(300);await P.click('#go');await sleep(200);
T('Back is greyed out at the very start',await P.locator('#bk').isDisabled());
await P.click('#main');await sleep(100);
T('after one step Back is available',!(await P.locator('#bk').isDisabled()));
await P.click('#bk');await sleep(150);let s=await R(P);
T('Back returns to the intro and stops the music timer',s.ph==='intro'&&s.h===0);
await sleep(600);T('still on intro a moment later (no stray timer)',(await R(P)).ph==='intro');
// score round 1 and step back and forth
await toRank(P);await mark(P,3);await P.click('#main');await sleep(200);s=await R(P);
T('round 2 is reached with points recorded',s.i===1&&s.tot===18,JSON.stringify(s));
await P.click('#bk');await sleep(150);s=await R(P);
T('Back from round 2 returns to round 1 scoring with the points undone',s.i===0&&s.ph==='rank'&&s.tot===0&&s.marks.every(v=>v===3),JSON.stringify(s));
await P.click('#bk');await sleep(100);s=await R(P);
T('Back again undoes the last score tap',s.ph==='rank'&&s.marks.filter(v=>v===3).length===5,JSON.stringify(s.marks));
await P.locator('[data-mark="5:3"]').click();await P.click('#main');await sleep(200);s=await R(P);
T('going forward again gives the same result',s.i===1&&s.tot===18,JSON.stringify(s));
// finish the game, then back out of the final, then forward
await finishAll(P);await sleep(200);
let night=await P.evaluate(()=>JSON.parse(localStorage.getItem('gcg-night-v1')));
T('finished game is saved to the night',!!(night&&night.games['stop-and-pose']));
await P.evaluate(()=>{const N=JSON.parse(localStorage.getItem('gcg-night-v1'));N.games.agoo={title:'Agoo',winners:['Una'],board:[{n:'Una',total:9,rounds:3,avg:3}]};localStorage.setItem('gcg-night-v1',JSON.stringify(N))});
await P.click('#bk');await sleep(200);s=await R(P);night=await P.evaluate(()=>JSON.parse(localStorage.getItem('gcg-night-v1')));
T('Back out of the final removes only this game\'s saved result',s.ph==='rank'&&!night.games['stop-and-pose']&&!!night.games.agoo);
await P.click('#main');await sleep(200);night=await P.evaluate(()=>JSON.parse(localStorage.getItem('gcg-night-v1')));
T('going forward saves the result again',(await R(P)).ph==='final'&&!!night.games['stop-and-pose']&&!!night.games.agoo);
// restart this game
await P.click('#rg');await sleep(300);s=await R(P);night=await P.evaluate(()=>JSON.parse(localStorage.getItem('gcg-night-v1')));
T('Restart this game goes back to round 1 with zero points and no history',s.i===0&&s.ph==='intro'&&s.tot===0&&s.h===0,JSON.stringify(s));
T('Restart this game keeps the other game\'s result',!night.games['stop-and-pose']&&night.games.agoo.winners[0]==='Una');
T('the names and settings survive a restart',await P.evaluate(()=>window.__sp.S().cfg.names.split('\n').length===7));
// hub: restart one game, then the whole night
await finishAll(P);await sleep(200);
const H=await c.newPage();H.on('dialog',d=>d.accept());H.on('pageerror',e=>er.push(e.message));
await H.goto('http://localhost:8124/bridal-night.html');await sleep(300);
T('night page shows the winner and Restart this game',/Winner/i.test(await H.evaluate(()=>document.body.innerText))&&(await H.locator('[data-rs="stop-and-pose"]').count())===1);
await H.locator('[data-rs="stop-and-pose"]').click();await sleep(200);
let st=await H.evaluate(()=>({n:JSON.parse(localStorage.getItem('gcg-night-v1')),sp:JSON.parse(localStorage.getItem('gcg-sp-v1'))}));
T('restarting one game from the night page leaves the others alone',!st.n.games['stop-and-pose']&&!!st.n.games.agoo&&st.sp.run===null&&!!st.sp.cfg.names);
await H.click('#rs');await sleep(200);
st=await H.evaluate(()=>JSON.parse(localStorage.getItem('gcg-night-v1')));
T('Restart the whole night clears every game',!st||Object.keys(st.games||{}).length===0);
// ---- no countdown, and the music is inside the game
await P.evaluate(()=>localStorage.clear());
require('child_process').execSync("python3 -c \"import wave,struct,math;w=wave.open('/tmp/claude-0/s/844489681158/scratchpad/t1.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(8000);w.writeframes(b''.join(struct.pack('<h',int(8000*math.sin(i/9))) for i in range(8000*60)));w.close()\"");
await P.goto('http://localhost:8124/stop-and-pose.html?test&x=9'+cfg(Object.assign({},C,{dmin:3,dmax:3})));await sleep(400);
await P.setInputFiles('#mf','/tmp/claude-0/s/844489681158/scratchpad/t1.wav');await sleep(600);
T('the songs are listed on the setup screen',/1 song ready/.test(await P.evaluate(()=>document.getElementById('ml').textContent)));
await P.click('#go');await sleep(200);await P.click('#main');await sleep(900);
const pl=await P.evaluate(()=>{const a=window.__sp.music().a;return a&&{paused:a.paused,t:a.currentTime}});
T('music is playing inside the game during the dance',pl&&!pl.paused,JSON.stringify(pl));
T('the dance screen says the music stops by itself',/stop by itself/.test(await P.evaluate(()=>document.body.innerText)));
for(let g=0;g<80&&(await R(P)).ph!=='freeze';g++)await sleep(100);
const fr=await P.evaluate(()=>({paused:window.__sp.music().a.paused,txt:document.getElementById('m').innerText}));
T('the music stops by itself when the pose is called',fr.paused===true&&(await R(P)).ph==='freeze');
T('no countdown digits on the freeze screen',!/(^|\n)\s*[0-9]\s*(\n|$)/.test(fr.txt),JSON.stringify(fr.txt.slice(0,120)));
await P.reload();await sleep(700);
T('the songs are still there after a reload',(await P.evaluate(()=>window.__sp.music().list.length))===1);
// ---- projector view: same game, no controls, follows the host live
await P.evaluate(()=>localStorage.clear());
await P.goto('http://localhost:8124/stop-and-pose.html?test&x=11'+cfg(Object.assign({},C,{dmin:20,dmax:20})));await sleep(300);await P.click('#go');await sleep(200);
const A=await c.newPage();A.on('pageerror',e=>er.push(e.message));await A.goto('http://localhost:8124/stop-and-pose.html?screen&test');await sleep(400);
const vis=async(pg,sel)=>pg.evaluate(s=>{const e=document.querySelector(s);return !!e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none'},sel);
const poseH=await P.evaluate(()=>window.__sp.S().run.rounds[0].pose.n);
T('projector view shows the pose headline',(await A.evaluate(()=>document.querySelector('.pose.big').textContent))===poseH);
T('projector view has no buttons or host dock',!(await vis(A,'#main'))&&!(await vis(A,'#dock'))&&!(await vis(A,'#go')));
await P.click('#main');await sleep(500);
T('projector follows the host into the dance',/DANCE/.test(await A.evaluate(()=>document.getElementById('m').innerText)));
const hd=await P.evaluate(()=>{const f=e=>e?parseFloat(getComputedStyle(e).fontSize):0;return {pose:f(document.querySelector('.pose')),state:f(document.querySelector('.state'))}});
T('the pose is louder than the DANCE label',hd.pose>hd.state*2,JSON.stringify(hd));
await P.evaluate(()=>window.__sp.enter('freeze'));await sleep(400);
const hf=await P.evaluate(()=>{const f=e=>e?parseFloat(getComputedStyle(e).fontSize):0;return {pose:f(document.querySelector('.pose')),state:f(document.querySelector('.state'))}});
T('the pose is louder than the FREEZE label',hf.pose>hf.state*2,JSON.stringify(hf));
T('projector shows FREEZE',/FREEZE/.test(await A.evaluate(()=>document.getElementById('m').innerText)));
await P.click('#main');await sleep(300);const nn=await P.evaluate(()=>document.querySelectorAll('.jrow').length);
await P.locator('[data-mark="0:5"]').click();await sleep(400);
T('projector shows the judge and the score as it is given',/is judging/.test(await A.evaluate(()=>document.getElementById('m').innerText))&&(await A.evaluate(()=>document.querySelector('.badge').textContent))==='5');
T('projector view never shows score buttons',(await A.evaluate(()=>document.querySelectorAll('button.sc').length))===0);
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
