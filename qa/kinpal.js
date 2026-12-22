const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const D='/tmp/claude-0/s/844489681158/scratchpad/kin/',B='http://localhost:8124/';
(async()=>{const b=await chromium.launch();const errs=[];const Hc=await b.newContext({viewport:{width:1280,height:720}});const H=await Hc.newPage();H.on('pageerror',e=>errs.push(e.message));await H.goto(B+'kin-host.html');
const ppl=Array.from({length:6},(_,i)=>['d-'+i,'Ama'+i,'Ghana',i%9,i%9,'Jollof is better when it is a little burnt']);
await H.click('[data-a=pastebox]');await H.fill('#pst','KP1:'+Buffer.from(JSON.stringify(ppl)).toString('base64'));await H.click('[data-a=addpaste]');await H.fill('#nt','2');await H.click('[data-a=split]');
const tv=await Hc.newPage();tv.on('pageerror',e=>errs.push(e.message));await tv.setViewportSize({width:1280,height:720});await tv.goto(B+'kin-host.html?tv');
await H.click('[data-a=startshow]');
await sleep(1100);await tv.screenshot({path:D+'p_a.png'});await sleep(2200);await tv.screenshot({path:D+'p_b.png'});await sleep(2200);await tv.screenshot({path:D+'p_c.png'});await sleep(2800);
console.log('screen after opening:',await H.evaluate(()=>S.screen));
await H.click('text=Skip to theme 1').catch(()=>{});await H.click('text=Start theme 1');await sleep(500);await tv.screenshot({path:D+'p_ready.png'});
await H.click('text=Start the turn').catch(async()=>{await H.keyboard.press('Enter')});await sleep(500);await tv.screenshot({path:D+'p_turn.png'});
await H.keyboard.press('a');await sleep(400);await tv.screenshot({path:D+'p_red.png'});
console.log('errs',JSON.stringify(errs));await b.close()})()
