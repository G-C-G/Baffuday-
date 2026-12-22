const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});
const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('file:///home/user/Baffuday-/clients/kin-social/tv.html');
const T=await ctx.newPage();T.on('pageerror',e=>errs.push(e.message));await T.setViewportSize({width:1280,height:720});await T.goto('file:///home/user/Baffuday-/clients/kin-social/tv.html?tv');
await P.click('text=Fill 6 demo teams');await P.fill('#cUS','4');await P.screenshot({path:D+'k1.png'});
await P.click('text=Start the show');await sleep(1200);await T.screenshot({path:D+'t_open1.png'});await sleep(2200);await T.screenshot({path:D+'t_open2.png'});
await sleep(1500);await P.click('text=Start theme 1');await P.click('text=Start the clock');
await P.keyboard.press('Space');await P.keyboard.press('Space');await P.keyboard.press('a');await sleep(400);
await T.screenshot({path:D+'t_turn.png'});await P.screenshot({path:D+'k_host.png'});
await P.click('text=End turn');await sleep(300);await T.screenshot({path:D+'t_end.png'});
console.log('turn txt:',(await T.innerText('body')).replace(/\n/g,' | ').slice(0,120));
// run all turns of session 1 quickly
for(let i=0;i<6;i++){ if(await P.locator('text=Next (N)').count()) await P.click('text=Next (N)'); await sleep(150);
 if(await P.locator('text=Start the clock').count()){await P.click('text=Start the clock');await P.keyboard.press('Space');await P.click('text=End turn');await sleep(150)}}
await sleep(300);await T.screenshot({path:D+'t_sess.png'});
console.log('errs',JSON.stringify(errs));await b.close()})()
