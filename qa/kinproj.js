const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium,devices}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,240)+']':''));c?ok++:bad++};
const SH='/tmp/claude-0/s/844489681158/scratchpad/kin/';const mk=(id,n,t,w)=>[id,n,'Ghana',t,w,''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const people=Array.from({length:30},(_,i)=>mk('p'+i,'P'+i,i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];
const dec=async(P,sel)=>{await P.addScriptTag({url:'http://localhost:8124/assets/jsqr.js'});return P.evaluate((s)=>{const c=document.querySelector(s),g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),q=jsQR(im.data,im.width,im.height);return q&&q.data},sel)};
// ---- 1. the TV page when it first loads
const V=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();V.on('pageerror',e=>errs.push('tv:'+e.message));
await V.goto('http://localhost:8124/kin-host.html?tv');await V.evaluate(()=>localStorage.clear());await V.goto('http://localhost:8124/kin-host.html?tv');await sleep(400);
let t=await V.evaluate(()=>document.body.innerText);T('TV waiting page: says scan this code and show the host',/scanned in/.test(t)&&/Scan this code/.test(t)&&/Show the result to the host/.test(t),t.replace(/\n+/g,' / '));
T('TV waiting page: the QR scans to the audience check-in link',(await dec(V,'#idleqr'))==='http://localhost:8124/kin-door.html?me=1','');
const bg=await V.evaluate(()=>{const im=document.querySelector('.stage img');return{img:im&&im.complete&&im.naturalWidth,bg:getComputedStyle(im.parentElement.parentElement).backgroundColor}});T('TV waiting page: flyer shown and the page is the flyer colour',bg.img>0&&bg.bg==='rgb(238, 231, 215)',JSON.stringify(bg));await V.screenshot({path:SH+'tvidle.png'});
// ---- 2. phone intro: flyer step
const C=await b.newContext({...devices['iPhone 13']});const P=await C.newPage();P.on('pageerror',e=>errs.push('ph:'+e.message));await P.goto('http://localhost:8124/kin-door.html?me=1');await P.waitForSelector('#introgo',{timeout:9000});await sleep(150);
const g=await P.evaluate(()=>{const d=document.getElementById('intro'),im=d.querySelector('img').getBoundingClientRect(),bt=document.getElementById('introgo').getBoundingClientRect(),H=innerHeight;return{bg:getComputedStyle(d).backgroundColor,top:im.top,bot:bt.bottom,H,mid:(im.top+bt.bottom)/2,imgW:im.width,vw:innerWidth}});
T('phone flyer step: the whole page is the flyer colour',g.bg==='rgb(238, 231, 215)',g.bg);
T('phone flyer step: flyer and Check in are centred on the screen, nothing cut off',Math.abs(g.mid-g.H/2)<40&&g.top>=20&&g.bot<=g.H-20,JSON.stringify(g));
await P.screenshot({path:SH+'phoneflyer.png'});
// ---- 3. projector (Present) mode: add people and choose next round without leaving
const H=await (await b.newContext({viewport:{width:1280,height:720},acceptDownloads:true})).newPage();H.on('pageerror',e=>errs.push('host:'+e.message));H.addInitScript(AUTOASK);H.evaluate(AUTOASK).catch(()=>{});H.on('dialog',d=>d.accept());
await H.goto('http://localhost:8124/kin-host.html');await H.evaluate(()=>localStorage.clear());await H.goto('http://localhost:8124/kin-host.html');
await H.click('[data-a=pastebox]');await H.fill('#pst',enc(people));await H.click('[data-a=addpaste]');await sleep(100);await H.click('[data-a=night]');await sleep(200);await H.click('[data-a=startshow]');await sleep(150);
let g2=0;while(g2++<200){const sc=await H.evaluate(()=>S.screen);if(sc==='sessionend')break;if(sc==='opening'){await H.evaluate(()=>go('sessionintro'));continue}if(sc==='turn'){await H.evaluate(()=>{right();endTurn()});continue}await H.evaluate(()=>adv())}
await H.evaluate(()=>adv());await sleep(80);
await H.evaluate(()=>present());await sleep(300);
let st=await H.evaluate(()=>({pres:PRES,scr:S.screen,hostUI:!!document.querySelector('.host'),fab:!!document.getElementById('plusfab'),late:!!document.getElementById('idleqr')}));
T('projector mode on the standby: only the stage is showing (no host page), with the + button and a late-arrival QR',st.pres&&st.scr==='break'&&!st.hostUI&&st.fab&&st.late,JSON.stringify(st));
T('standby QR scans to the audience check-in link',(await dec(H,'#idleqr'))==='http://localhost:8124/kin-door.html?me=1','');await H.screenshot({path:SH+'standby.png'});
await H.keyboard.press('i');await sleep(350);T('pressing I opens the Between Games drawer over the projector view',!!(await H.$('#addm.wz'))&&st.pres,'');
const f=SH+'late.txt';fs.writeFileSync(f,enc([mk('n1','Late One',1,2),mk('n2','Late Two',3,4),mk('n3','Late Three',5,6)])+'\n');
await H.setInputFiles('#addf',f);await sleep(350);let rep=await H.evaluate(()=>document.getElementById('addm').innerText);T('inside the drawer: a file adds new people to Late arrivals and reports them',/3 added to Late arrivals/.test(rep)&&/Late One/.test(rep),rep.slice(0,300));
await H.keyboard.press('Enter');await sleep(100);
let s2=await H.evaluate(()=>({scr:S.screen,pres:PRES,nxt:nextDesc()}));T('pressing Enter in the drawer does NOT advance the game',s2.scr==='break'&&s2.pres,JSON.stringify(s2));
await H.click('#addm [data-wz=next]');await sleep(150);await H.evaluate(()=>document.querySelectorAll('#addm details').forEach(d=>d.open=true));
const pid=await H.evaluate(()=>{const p=S.pool.find(x=>x.pd>0&&!S.teams[S.si].m.some(m=>m.id==x.id));return p&&p.id});await H.click('#addm [data-wz=add][data-id="'+pid+'"]');await sleep(120);
T('inside the drawer: a player who already played can be added to the next round',await H.evaluate(id=>S.teams[S.si].m.some(m=>m.id==id&&m.cp),pid),pid);
const lv=await H.evaluate(()=>document.getElementById('addm').innerText);
T('step 2 lists Not played yet, Late arrivals and Played',/Not played yet \(\d+\)/i.test(lv)&&/Late arrivals \(\d+\)/i.test(lv)&&/Played \(\d+\)/i.test(lv),lv.slice(0,160));await H.screenshot({path:SH+'panel.png'});
await H.keyboard.press('Escape');await sleep(100);s2=await H.evaluate(()=>({pres:PRES,modal:!!document.getElementById('addm'),scr:S.screen}));T('Esc closes the panel but stays in projector mode',!s2.modal&&s2.pres&&s2.scr==='break',JSON.stringify(s2));
await H.keyboard.press('Enter');await sleep(150);const nx=await H.evaluate(()=>S.screen);T('then Enter starts the next round as normal, still in projector mode',nx==='sessionintro'&&(await H.evaluate(()=>PRES)),nx);
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
