const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:720}});
const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto('file:///home/user/Baffuday-/clients/kin-social/tv-artifact.html');
await P.click('text=Fill 6 demo teams');await P.click('text=Start the show');await sleep(300);
await P.click('text=Present');await sleep(300);const hostGone=await P.locator('text=Open TV screen').count();
await P.keyboard.press('Enter');await P.keyboard.press('Enter');await P.keyboard.press('Enter');await sleep(200);
await P.keyboard.press('Space');await P.keyboard.press('a');await sleep(700);await P.screenshot({path:D+'p_red.png'});
const red=await P.evaluate(()=>document.querySelector('.stage').classList.contains('red'));
await sleep(5000);await P.keyboard.press('Space');const t=(await P.innerText('.stage')).replace(/\n+/g,' | ').slice(0,60);
await P.keyboard.press('Escape');await sleep(300);const back=await P.locator('text=Open TV screen').count();
console.log('host controls hidden in present:',hostGone==0,'| red on Agoo:',red,'| stage:',t,'| back to host on Esc:',back>0,'| errs',JSON.stringify(errs));await b.close()})()
