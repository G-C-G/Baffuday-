const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const D='/tmp/claude-0/s/844489681158/scratchpad/kin/',B='http://localhost:8124/';
(async()=>{const b=await chromium.launch();const errs=[];
const T=await (await b.newContext({viewport:{width:820,height:1000}})).newPage();T.on('pageerror',e=>errs.push(e.message));await T.goto(B+'kin-door.html');
await T.fill('#pn','Abena');await T.fill('#pk','Sparkle');await T.click('[data-loc=Ghana]');await T.click('[data-q="t"][data-v="3"]');await T.click('[data-q=g][data-v="1"]');await T.click('[data-q="w"][data-v="0"]');await T.click('#sv');
await T.fill('#pn','Kofi');await T.click('[data-loc=Ghana]');await T.click('[data-q="t"][data-v="1"]');await T.click('[data-q=g][data-v="1"]');await T.click('[data-q="w"][data-v="2"]');await T.click('#sv');
await T.screenshot({path:D+'nick_door.png'});await T.click('[data-a=codes]');await T.waitForSelector('#qr');const all=await T.evaluate(()=>allCode());
const H=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();H.on('pageerror',e=>errs.push(e.message));await H.goto(B+'kin-host.html');
await H.click('[data-a=pastebox]');await H.fill('#pst',all);await H.click('[data-a=addpaste]');await H.fill('#nt','2');await H.click('[data-a=split]');await H.click('[data-a=startshow]');await sleep(300);await H.click('text=Skip to theme 1');await H.click('text=Start theme 1');await sleep(200);
console.log((await H.innerText('.stage')).replace(/\n+/g,' | ').slice(0,160));console.log('errs',JSON.stringify(errs));await b.close()})()
