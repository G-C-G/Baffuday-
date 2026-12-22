const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1100,height:900}});
const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('file:///home/user/Baffuday-/clients/kin-social/tv.html');
const T=await ctx.newPage();T.on('pageerror',e=>errs.push(e.message));await T.setViewportSize({width:1280,height:720});await T.goto('file:///home/user/Baffuday-/clients/kin-social/tv.html?tv');
await P.click('text=Fill 6 demo teams');await P.click('text=Start the show');await P.click('text=Skip to theme 1');await P.click('text=Start theme 1');await P.click('text=Start the clock');
await P.keyboard.press('a');const w=[];
for(let i=0;i<4;i++){await sleep(1100);w.push(await T.evaluate(()=>Math.round(parseFloat(document.querySelector('.lev b')?.style.width||'-1'))))}
await T.screenshot({path:D+'t_lev.png'});await sleep(1500);
console.log('bar width % over time:',JSON.stringify(w),'| red after:',await T.evaluate(()=>document.querySelector('.stage').classList.contains('red')),'| errs',JSON.stringify(errs));await b.close()})()
