const {chromium,devices}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,200)+']':''));c?ok++:bad++};
const stub=()=>{window.__plays=[];window.Audio=function(src){this.src=src;this.muted=false;this.currentTime=0;this.preload='';this.play=function(){window.__plays.push({src:this.src,muted:this.muted});return Promise.resolve()};this.pause=function(){}}};
(async()=>{const b=await chromium.launch();const errs=[];
// the file is served as audio
const r=await (await b.newContext()).request.get('http://localhost:8124/assets/hot-take.mp3');T('the sound file is on the site',r.status()===200&&(+r.headers()['content-length']||0)>50000,r.status()+' '+r.headers()['content-type']);
async function run(label,ctxOpt,url){const C=await b.newContext(ctxOpt);const P=await C.newPage();P.on('pageerror',e=>errs.push(label+':'+e.message));await P.addInitScript(stub);await P.goto(url);if(/me=1/.test(url)&&!/nointro/.test(url)){await P.waitForSelector('#introgo',{timeout:8000});await P.click('#introgo')}
 await P.fill('#pn','Sound Test');let n0=await P.evaluate(()=>window.__plays.length);
 await P.click('#ht');await P.keyboard.type('Pi');await sleep(80);let pl=await P.evaluate(()=>window.__plays.filter(x=>!x.muted));
 T(label+': typing the name or tapping around does not play it; typing the hot take plays it once',pl.length===1&&/hot-take\.mp3/.test(pl[0].src),JSON.stringify(pl));
 await P.keyboard.type('neapple belongs on pizza');await sleep(60);pl=await P.evaluate(()=>window.__plays.filter(x=>!x.muted));T(label+': more typing does not restart it',pl.length===1,pl.length);
 await P.fill('#ht','');await P.keyboard.type('Second');await sleep(60);pl=await P.evaluate(()=>window.__plays.filter(x=>!x.muted));T(label+': clearing and writing a new hot take plays it again',pl.length===2,pl.length);
 const un=await P.evaluate(()=>window.__plays.filter(x=>x.muted).length);T(label+': the first tap prepared the sound silently (needed on iPhone)',un>=1,un);
 await C.close()}
await run('tablet',{viewport:{width:820,height:1180}},'http://localhost:8124/kin-door.html');
await run('phone',{...devices['iPhone 13']},'http://localhost:8124/kin-door.html?me=1');
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
