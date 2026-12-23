const {chromium,devices}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,200)+']':''));c?ok++:bad++};
const SH='/tmp/claude-0/s/844489681158/scratchpad/kin/';
(async()=>{const b=await chromium.launch();const errs=[];
const C=await b.newContext({...devices['iPhone 13']});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));
const bad404=[];P.on('response',r=>{if(r.status()>=400)bad404.push(r.url())});
await P.goto('http://localhost:8124/kin-door.html?me=1');
const srcs=async()=>P.evaluate(()=>{const d=document.getElementById('intro');return d?[...d.querySelectorAll('img')].map(i=>i.getAttribute('src')+'|'+i.complete+'|'+i.naturalWidth):[]});
let a=await srcs();T('1st: the Gold Coast Games logo, and it loads',a.length===1&&/gcg-logo/.test(a[0])&&/true\|[1-9]/.test(a[0]),a[0]);await P.screenshot({path:SH+'in1.png'});
await sleep(1900);a=await srcs();T('2nd: the Kin Social logo',a.length===1&&/logo\.png/.test(a[0])&&/true\|[1-9]/.test(a[0]),a[0]);await P.screenshot({path:SH+'in2.png'});
await sleep(1900);a=await srcs();T('3rd: the flyer, with a Check in button',a.length===1&&/poster/.test(a[0])&&/true\|[1-9]/.test(a[0])&&!!(await P.$('#introgo')),a[0]);await P.screenshot({path:SH+'in3.png'});
await P.click('#introgo');await sleep(100);T('pressing Check in removes the intro and shows the form',!(await P.$('#intro'))&&!!(await P.$('#pn')),'');await P.screenshot({path:SH+'in4.png'});
T('no image failed to load',bad404.length===0,bad404.join(' '));
// tapping skips ahead
const C2=await b.newContext({...devices['iPhone 13']});const Q=await C2.newPage();await Q.goto('http://localhost:8124/kin-door.html?me=1');await Q.mouse.click(180,400);await Q.mouse.click(180,400);await sleep(200);T('tapping skips to the flyer',!!(await Q.$('#introgo')),'');
// someone who already saved does not see it again (goes straight to their QR / form)
await Q.click('#introgo');await Q.fill('#pn','Back Again');await Q.click('[data-loc=Ghana]');await Q.click('[data-q=t][data-v="1"]');await Q.click('[data-q=g][data-v="1"]');await Q.click('[data-q=w][data-v="2"]');await Q.click('#sv');await sleep(80);
await Q.goto('http://localhost:8124/kin-door.html?me=1');await sleep(300);T('a guest who already checked in is not shown the intro again',!(await Q.$('#intro')),'');
// tablets (no ?me) go straight to the form
const C3=await b.newContext({viewport:{width:820,height:1180}});const R=await C3.newPage();await R.goto('http://localhost:8124/kin-door.html');await sleep(200);T('the tablet kiosk has no intro, straight to the form',!(await R.$('#intro'))&&!!(await R.$('#pn')),'');
// sign page: GCG logo first, Kin second
const S=await (await b.newContext({viewport:{width:900,height:1300}})).newPage();const bad2=[];S.on('response',r=>{if(r.status()>=400)bad2.push(r.url())});await S.goto('http://localhost:8124/kin-sign.html');await sleep(300);
const order=await S.evaluate(()=>[...document.querySelectorAll('.logos img')].map(i=>i.getAttribute('src')+'|'+i.naturalWidth));
T('sign: Gold Coast Games logo first, then Kin Social, both loaded',order.length===2&&/gcg-logo/.test(order[0])&&/logo\.png/.test(order[1])&&order.every(o=>/\|[1-9]/.test(o)),order.join(' , '));
T('sign: no broken images',bad2.length===0,bad2.join(' '));await S.screenshot({path:SH+'sign.png'});
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
