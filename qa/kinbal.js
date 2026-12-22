const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/',B='http://localhost:8124/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:720}});const H=await ctx.newPage();const errs=[];H.on('pageerror',e=>errs.push(e.message));
await H.goto(B+'kin-host.html');
const mk=(n,k)=>({n,m:Array.from({length:k},(_,i)=>[n[0]+i,i%6,i%9,i%9])});
const all='KINALL1:'+Buffer.from(JSON.stringify([mk('Alpha',12),mk('Beta',10),mk('Gamma',10)])).toString('base64');
await H.click('[data-a=pastebox]');await H.fill('#pst',all);await H.click('[data-a=addpaste]');await sleep(200);
console.log('team QR link:',await H.innerText('#tu'));console.log('balance:',await H.innerText('#bal'));
await H.screenshot({path:D+'bal.png'});
await H.fill('#sc','45');console.log('after 45s:',(await H.innerText('#bal')).slice(-50));
await H.click('[data-a=startshow]');await sleep(300);await H.click('text=Skip to theme 1');await H.click('text=Start theme 1');await sleep(150);
console.log('ready:',(await H.innerText('.stage')).replace(/\n+/g,' | ').slice(0,200));
await H.screenshot({path:D+'bal_ready.png'});
await H.selectOption('#gsel','A3');await H.click('[data-a=setg]');await sleep(100);console.log('sub ->',(await H.innerText('.stage')).replace(/\n+/g,' | ').match(/[A-Z]\d, you are guessing/)?.[0]);
// run whole theme: count turns
let turns=0;for(let g=0;g<60;g++){if(await H.locator('text=Start the clock').count()){turns++;await H.click('text=Start the clock');await H.keyboard.press('Space');await H.click('text=End turn');await sleep(60)}else if(await H.locator('text=Next (N)').count()){await H.click('text=Next (N)');await sleep(60)}else break}
console.log('turns in theme 1:',turns,'(expected 12 rounds x 3 teams = 36)','| screen:',(await H.innerText('.stage')).replace(/\n+/g,' | ').slice(0,60),'| errs',JSON.stringify(errs));await b.close()})()
