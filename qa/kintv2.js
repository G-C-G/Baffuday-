const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});
const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('file:///home/user/Baffuday-/clients/kin-social/tv.html');
const T=await ctx.newPage();T.on('pageerror',e=>errs.push(e.message));await T.setViewportSize({width:1280,height:720});await T.goto('file:///home/user/Baffuday-/clients/kin-social/tv.html?tv');
await P.click('text=Fill 6 demo teams');await P.click('text=Start the show');await P.click('text=Skip to theme 1');await P.click('text=Start theme 1');await P.click('text=Start the clock');
const c1=await T.innerText('.stage');await P.keyboard.press('Space');const c2=await T.innerText('.stage');
await P.keyboard.press('a');await sleep(300);
const red=await T.evaluate(()=>document.querySelector('.stage').classList.contains('red'));const rt=(await T.innerText('.stage')).replace(/\n+/g,' | ');
await T.screenshot({path:D+'t_red.png'});
await P.keyboard.press('Space');const blocked=(await T.innerText('.stage')).replace(/\n+/g,' | ')==rt;
await sleep(5200);const red2=await T.evaluate(()=>document.querySelector('.stage').classList.contains('red'));const nxt=(await T.innerText('.stage')).replace(/\n+/g,' | ');
const clk1=await T.innerText('.clock');await sleep(1300);const clk2=await T.innerText('.clock');
console.log('card1:',c1.split('\n')[2],'| after correct:',c2.split('\n')[2]);
console.log('red during skip:',red,'| text:',rt);console.log('correct blocked during red:',blocked,'| red after 5s:',red2,'| next:',nxt.slice(0,70));
console.log('TV clock ticks by itself:',clk1,'->',clk2);console.log('errs',JSON.stringify(errs));await b.close()})()
