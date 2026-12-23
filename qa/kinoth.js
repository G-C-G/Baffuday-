const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const D='/tmp/claude-0/s/844489681158/scratchpad/kin/',B='http://localhost:8124/';
(async()=>{const b=await chromium.launch();const errs=[];
const T=await (await b.newContext({viewport:{width:820,height:1000}})).newPage();T.on('pageerror',e=>errs.push(e.message));await T.goto(B+'kin-door.html');
await T.fill('#pn','Ama');await T.click('[data-loc=other]');await T.selectOption('#cs','United Kingdom');
await T.click('[data-q="t"][data-v="o"]');await T.fill('#o_t','Karaoke nights with one two three four five');console.log('thing capped to:',await T.inputValue('#o_t'));
await T.click('[data-q=g][data-v="1"]');await T.click('[data-q="w"][data-v="o"]');await T.fill('#o_w','The one who steals snacks');console.log('save enabled:',await T.isEnabled('#sv'));
await T.screenshot({path:D+'door3.png'});await T.click('#sv');await T.fill('#pn','Kofi');await T.click('[data-loc=Ghana]');await T.click('[data-q="t"][data-v="3"]');await T.click('[data-q=g][data-v="1"]');await T.click('[data-q="w"][data-v="0"]');await T.click('#sv');
await T.click('[data-a=codes]');await T.waitForSelector('#qr');const all=await T.evaluate(()=>allCode());
const H=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();H.on('pageerror',e=>errs.push(e.message));await H.goto(B+'kin-host.html');
await H.click('[data-a=pastebox]');await H.fill('#pst',all);await H.click('[data-a=addpaste]');await H.fill('#nt','2');await H.click('[data-a=split]');await H.click('[data-a=startshow]');await sleep(300);await H.click('text=Skip to theme 1');await H.click('text=Start theme 1');await sleep(200);
console.log((await H.innerText('.stage')).replace(/\n+/g,' | '));await H.screenshot({path:D+'intro.png'});console.log('errs',JSON.stringify(errs));await b.close()})()
