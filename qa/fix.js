const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await A.locator('.htn').nth(0).fill('L');await A.locator('.htn').nth(1).fill('T');await A.click('[data-h=to5]');await A.click('[data-h=generic]');await A.click('[data-h=startteam]');await sleep(600);
const S=()=>A.evaluate(()=>{var s=window.__pass.S();return {ph:s.phase,w:s.word,t0:s.t0,sk:s.skipLeft,n:s.played.length,log:s.log.map(l=>l.word),skips:JSON.stringify(s.skips),fix:!!s.fixW,lost:s.lost||0}});
for(let g=0;g<30;g++){const p=(await S()).ph;if(p==='first')await A.evaluate(()=>document.querySelector('[data-first]').click());else if(p==='accept'){await sleep(400);await A.click('#accept').catch(()=>{})}else if(p==='word')break;else await sleep(200)}
await sleep(900);
const txt=()=>A.evaluate(()=>document.body.innerText);
T('no fix link on a clean first card',!/Actually/.test(await txt()));
// A: Agoo, then "actually I got it right"
const a0=await S();await A.click('#skip');await sleep(400);const a1=await S();
T('Agoo: +5s and new card',a1.w!==a0.w&&a1.t0===a0.t0-5000,JSON.stringify([a0.w,a1.w,a1.t0-a0.t0]));
T('link offered',/go back/i.test(await txt()));
await A.click('#fixr');await sleep(500);const a2=await S();
T('fixed: counted correct, the Agoo card is the one logged',a2.ph==='pick'&&a2.log[a2.log.length-1]===a0.w&&a2.n===a0.n+1,JSON.stringify(a2));
T('fixed: 5s given back and skip returned',a2.t0===a0.t0&&a2.sk===a0.sk,JSON.stringify([a2.t0-a0.t0,a2.sk,a0.sk]));
await A.evaluate(()=>{window.__seenA=window.__pass.S().seen.slice()});
T('the card that appeared after the Agoo is marked seen',await A.evaluate((w)=>window.__seenA.indexOf(w)>-1,a1.w),a1.w);
// B: now on the pick screen: "actually I got it wrong"
T('pick screen offers Actually, I got it wrong',/Actually, I got it wrong/.test(await txt()));
await A.click('#undo');await sleep(400);const b1=await S();
T('undo: back on the same card, not counted',b1.ph==='word'&&b1.w===a0.w&&b1.n===a0.n,JSON.stringify(b1));
// C: time's up then fix
await sleep(47000);const c1=await S();T('time\'s up reached',c1.ph==='miss'||c1.lost>0,JSON.stringify([c1.ph,c1.lost]));
T('miss screen offers fix',/Actually, I got it right/.test(await txt()));
const missWord=c1.w;await A.click('#fixr');await sleep(500);const c2=await S();
T('time\'s up fixed: counted correct, lost count back',c2.ph==='pick'&&c2.n===a0.n+1&&c2.lost===0,JSON.stringify(c2));
await A.screenshot({path:'hm/fix.png'});
console.log('pass',ok,'fail',bad,'errs',er);await b.close()})()
