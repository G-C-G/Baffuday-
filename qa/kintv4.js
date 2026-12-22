const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});
const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('file:///home/user/Baffuday-/clients/kin-social/tv.html');
const T=await ctx.newPage();T.on('pageerror',e=>errs.push(e.message));await T.setViewportSize({width:1280,height:720});await T.goto('file:///home/user/Baffuday-/clients/kin-social/tv.html?tv');
await P.click('text=Fill 6 demo teams');await P.click('text=Start the show');await P.click('text=Skip to theme 1');await sleep(200);await T.screenshot({path:D+'v_si.png'});
await P.click('text=Start theme 1');await T.screenshot({path:D+'v_rd.png'});await P.click('text=Start the clock');await sleep(200);await T.screenshot({path:D+'v_turn.png'});
await P.keyboard.press('a');await sleep(900);await T.screenshot({path:D+'v_red.png'});
console.log('errs',JSON.stringify(errs));await b.close()})()
