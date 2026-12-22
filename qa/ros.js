const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const out=[];const T=(n,v,x)=>out.push((v?'PASS ':'FAIL ')+n+(x?'  ['+x+']':''));
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const P=await c.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));
const U='http://localhost:8124/home.html?test&fresh&x=';const U2='http://localhost:8124/home.html?test&x='; // fresh wipes saved players, so only the first load uses it
const chips=()=>P.evaluate(()=>[...document.querySelectorAll('[data-h=pick]')].map(x=>x.innerText+(x.classList.contains('sel')?'*':'')).join(','));
const box=()=>P.evaluate(()=>document.getElementById('hpeople').value.split('\n').filter(Boolean).join(','));
await P.goto(U+Date.now());await sleep(1300);
T('first run: no chips',(await chips())==='');
await P.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await P.click('[data-h=to1]');
// second game, different group
await P.evaluate(()=>{sessionStorage.clear();localStorage.removeItem('gcg-home-v1')});await P.goto(U2+Date.now());await sleep(1300);
T('saved players appear as chips, none selected',(await chips())==='Ama,Kofi,Esi,Yaw',await chips());
await P.click('[data-h=pick][data-v=Kofi]');await P.click('[data-h=pick][data-v=Yaw]');
T('tap adds them to the game',(await box())==='Kofi,Yaw'&&(await chips())==='Ama,Kofi*,Esi,Yaw*',await box()+' | '+await chips());
await P.click('[data-h=pick][data-v=Kofi]');T('tap again takes them out',(await box())==='Yaw');
await P.click('[data-h=pick][data-v=Ama]');
await P.fill('#hpeople',(await box()).split(',').join('\n')+'\nNew Cousin');await sleep(100);
await P.click('[data-h=pick][data-v=Esi]');T('typing and tapping mix',(await box())==='Yaw,Ama,New Cousin,Esi',await box());
T('count matches',/4 people/.test(await P.evaluate(()=>document.getElementById('hcount').innerText)));
await P.click('[data-h=to1]');await sleep(150);
await P.evaluate(()=>{sessionStorage.clear();localStorage.removeItem('gcg-home-v1')});await P.goto(U2+Date.now());await sleep(1300);
T('new person joins the saved list',(await chips())==='Ama,Kofi,Esi,Yaw,New Cousin',await chips());
await P.click('[data-h=manage]');await sleep(100);
T('edit mode shows remove buttons',(await P.evaluate(()=>document.querySelectorAll('[data-h=rmsaved]').length))===5);
await P.click('[data-h=rmsaved][data-v=Kofi]');await P.click('[data-h=manage]');
T('removed from saved for good',(await chips())==='Ama,Esi,Yaw,New Cousin',await chips());
const st=await P.evaluate(()=>({r:JSON.parse(localStorage.getItem('gcg-home-roster')),q:Object.keys(JSON.parse(localStorage.getItem('gcg-home-prof')||'{}'))}));
T('gone from roster',st.r.indexOf('Kofi')<0,JSON.stringify(st.r));
await P.screenshot({path:'hm/ro.png'});
console.log(out.join('\n'));console.log('errs',er);await b.close()})()
