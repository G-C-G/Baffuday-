const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const D='/tmp/claude-0/s/844489681158/scratchpad/kin/',B='http://localhost:8124/';
(async()=>{const b=await chromium.launch();const errs=[];const Hc=await b.newContext({viewport:{width:1280,height:720}});const H=await Hc.newPage();H.on('pageerror',e=>errs.push(e.message));await H.goto(B+'kin-host.html');
await H.click('[data-a=pastebox]');const ppl=Array.from({length:6},(_,i)=>['d-'+i,'Ama'+i,'Ghana',i%9,i%9,'Jollof is better when it is a little burnt']);
await H.fill('#pst','KP1:'+Buffer.from(JSON.stringify(ppl)).toString('base64'));await H.click('[data-a=addpaste]');await H.fill('#nt','2');await H.click('[data-a=split]');await H.click('[data-a=startshow]');await sleep(300);await H.click('text=Skip to theme 1');
const tv=await Hc.newPage();tv.on('pageerror',e=>errs.push(e.message));await tv.setViewportSize({width:1280,height:720});await tv.goto(B+'kin-host.html?tv');await H.click('text=Start theme 1');await sleep(1200);
const shots=[];for(let i=0;i<3;i++){shots.push(await tv.locator('#fireC').screenshot());await sleep(250)}
require('fs').writeFileSync(D+'f1.png',shots[0]);require('fs').writeFileSync(D+'f2.png',shots[1]);require('fs').writeFileSync(D+'f3.png',shots[2]);
console.log('frames differ:',!shots[0].equals(shots[1])&&!shots[1].equals(shots[2]));await tv.screenshot({path:D+'fire_full.png'});console.log('errs',JSON.stringify(errs));await b.close()})()
