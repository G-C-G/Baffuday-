const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(3000);
await A.addInitScript(()=>{navigator.mediaDevices.getUserMedia=function(){return Promise.resolve({getTracks:function(){return[{stop:function(){}}]}})};window.__recs=[];window.webkitSpeechRecognition=window.SpeechRecognition=function(){window.__recs.push(this);this.start=function(){window.__starts=(window.__starts||0)+1;this.onstart&&this.onstart()};this.abort=function(){};this.stop=function(){}};});
await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await A.locator('.htn').nth(0).fill('L');await A.locator('.htn').nth(1).fill('T');await A.click('[data-h=to5]');await A.click('[data-h=generic]');await A.click('[data-h=startteam]');await sleep(600);
const ph=()=>A.evaluate(()=>window.__pass.S().phase);
for(let g=0;g<30;g++){const p=await ph();if(p==='first')await A.evaluate(()=>document.querySelector('[data-first]').click());else if(p==='accept'){await sleep(400);await A.click('#accept').catch(()=>{})}else if(p==='word')break;else await sleep(200)}
await sleep(500);
// sound-based matching on a local word
const tryW=async(word,said)=>{await A.evaluate(w=>{var s=window.__pass.S();s.phase='word';s.word=w;},word);await sleep(1200);const before=await A.evaluate(()=>window.__pass.S().played.length);await A.evaluate(t=>window.__voice.onResult({results:[[{transcript:t}]]}),said);await sleep(500);const p=await ph();const after=await A.evaluate(()=>window.__pass.S().played.length);
 if(p!=='word'){await A.evaluate(()=>{window.__pass.S().played.pop();window.__pass.S().log.pop();window.__pass.S().fixW=null})}return p!=='word'||after>before};
for(const t of["waache","watchy","wakey","waakye","wachi","waaky"]) T('Waakye heard as "'+t+'"',await tryW('Waakye',t));
for(const t of["watch","walk","what","water"]) T('Waakye NOT matched by "'+t+'"',!(await tryW('Waakye',t)));
T('Kenkey heard as "kenky"',await tryW('Kenkey','kenky'));T('Fufu heard as "foo foo"',await tryW('Fufu','foo foo'));

// log of what the phone heard
const hl=await A.evaluate(()=>JSON.parse(localStorage.getItem('gcg-home-heard')||'{}'));T('heard log keeps the spellings',(hl['Waakye']||[]).indexOf('waache')>-1,JSON.stringify(hl['Waakye']).slice(0,80));
// network error: voice stays on and retries
await A.evaluate(()=>{var s=window.__pass.S();s.phase='word';s.word='Fufu'});await sleep(500);
const st0=await A.evaluate(()=>window.__starts||0);
await A.evaluate(()=>{var r=window.__recs[window.__recs.length-1];r.onerror&&r.onerror({error:'network'});r.onend&&r.onend()});await sleep(400);
const mid=await A.evaluate(()=>({on:window.__voice.state().on,pill:(document.getElementById('vpill')||{}).textContent}));T('after a network error voice stays on and says retrying',mid.on&&/Retrying/.test(mid.pill),JSON.stringify(mid));
await sleep(3500);const st1=await A.evaluate(()=>window.__starts||0);T('it starts listening again by itself',st1>st0,st0+'->'+st1);
await A.goto('http://localhost:8124/home.html?test&fresh&heard&x='+Date.now());await sleep(1800);T('?heard viewer opens',await A.evaluate(()=>!!document.getElementById('vheard')));
console.log('pass',ok,'fail',bad,'errs',er);await b.close()})()
