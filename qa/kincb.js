const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const D='/tmp/claude-0/s/844489681158/scratchpad/kin/',B='http://localhost:8124/';
(async()=>{const b=await chromium.launch();const errs=[];
const T=await (await b.newContext({viewport:{width:820,height:900}})).newPage();T.on('pageerror',e=>errs.push(e.message));await T.goto(B+'kin-door.html');await T.fill('#pn','Ama');await T.screenshot({path:D+'cb_door.png'});
const Hc=await b.newContext({viewport:{width:1280,height:720}});const H=await Hc.newPage();H.on('pageerror',e=>errs.push(e.message));await H.goto(B+'kin-host.html');
const mk=(n,k)=>({n,m:Array.from({length:k},(_,i)=>[n[0]+i,i%6?'United Kingdom':'Ghana',i%9,i%9])});
await H.click('[data-a=pastebox]');const ppl=Array.from({length:12},(_,i)=>['d-'+i,'Ama'+i,i%3?'United Kingdom':'Ghana',i%9,(i*2)%9,'Jollof is better when it is a little burnt']);
await H.fill('#pst','KP1:'+Buffer.from(JSON.stringify(ppl)).toString('base64'));await H.click('[data-a=addpaste]');await H.fill('#nt','2');await H.click('[data-a=split]');await H.screenshot({path:D+'cb_host.png'});
await H.click('[data-a=startshow]');await sleep(300);await H.click('text=Skip to theme 1');const tv=await Hc.newPage();tv.on('pageerror',e=>errs.push(e.message));await tv.setViewportSize({width:1280,height:720});await tv.goto(B+'kin-host.html?tv');await sleep(300);await tv.screenshot({path:D+'cb_intro.png'});
await H.click('text=Start theme 1');await sleep(300);await tv.screenshot({path:D+'cb_ready.png'});await H.click('text=Start the clock');await sleep(300);await tv.screenshot({path:D+'cb_turn.png'});await H.keyboard.press('a');await sleep(700);await tv.screenshot({path:D+'cb_red.png'});
await H.click('text=End turn');await sleep(300);await tv.screenshot({path:D+'cb_end.png'});console.log('errs',JSON.stringify(errs));await b.close()})()
