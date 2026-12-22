const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,120)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));A.setDefaultTimeout(4000);
await A.addInitScript(()=>{window.__q=['zorg','zorg','zorgu'];window.webkitSpeechRecognition=window.SpeechRecognition=function(){var s=this;s.start=function(){s.onstart&&s.onstart();s.iv=setInterval(function(){var t=window.__q.shift();if(t&&s.onresult){s.onresult({results:[[{transcript:t}]]});}else if(!t){clearInterval(s.iv)}},300)};s.abort=function(){clearInterval(s.iv)};s.stop=s.abort;};});
await A.goto('http://localhost:8124/home.html?test&fresh&voicesetup&x='+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await sleep(200);
await A.locator('.htn').nth(0).fill('Lions');await A.locator('.htn').nth(1).fill('Tigers');await A.click('[data-h=to5]');await sleep(200);
await A.click('[data-h=pro]');await sleep(250);
let tx=await A.evaluate(()=>document.body.innerText);T('profile step offers Say Agoo',/Say Agoo/.test(tx)&&/Ama, your turn/.test(tx));
await A.click('[data-h=vsay]');await sleep(2500);
tx=await A.evaluate(()=>(document.getElementById('vteach')||{}).innerText||'');T('overlay names the person and counts takes',/Ama, say Agoo/.test(tx)||/This is what it heard/.test(tx),tx);
tx=await A.evaluate(()=>(document.getElementById('vteach')||{}).innerText||'');T('shows what it heard, for Ama',/for Ama/.test(tx)&&/zorg/i.test(tx),tx);
await A.click('#vt-s');await sleep(300);
const st=await A.evaluate(()=>JSON.parse(localStorage.getItem('gcg-home-voice')||'{}'));T('saved under ama only',Object.keys(st).join()==='ama'&&st.ama.indexOf('zorg')>-1,JSON.stringify(st));
tx=await A.evaluate(()=>document.body.innerText);T('step now says saved',/Your Agoo is saved/.test(tx)&&/Say it again/.test(tx));
// finish profiles quickly, start the game
for(let i=0;i<4;i++){await A.click('[data-h=age]').catch(()=>{});await A.click('[data-h=pnext]').catch(()=>{});await sleep(120);}
await A.click('[data-h=catgo]').catch(()=>{});await sleep(250);
await A.click('[data-h=startteam]');await sleep(600);
const ph=()=>A.evaluate(()=>window.__pass.S().phase);
for(let g=0;g<40;g++){const p=await ph();if(p==='first')await A.evaluate(()=>{[...document.querySelectorAll('[data-first]')].find(e=>/Ama/.test(e.textContent))?.click()||document.querySelector('[data-first]')?.click()});else if(p==='accept'){await sleep(400);await A.click('#accept').catch(()=>{})}else if(p==='word')break;else await sleep(200);}
await sleep(500);

await A.evaluate(()=>{window.__pass.S().current='Ama'});console.log('voice before',JSON.stringify(await A.evaluate(()=>window.__voice.state())));if(!(await A.evaluate(()=>window.__voice.state().on)))await A.evaluate(()=>{var p=document.getElementById('vpill');p&&p.click()});await sleep(500);
const cur='Ama';const vs=await A.evaluate(()=>window.__voice.state());T('voice is on',vs.on,JSON.stringify(vs));
const before=await A.evaluate(()=>({w:window.__pass.S().word,sk:window.__pass.S().skipLeft}));
const pa=await A.evaluate(()=>window.__agooPA());T('guessing player looked up',cur==='Ama'?pa.indexOf('zorg')>-1:true,JSON.stringify(pa));
await A.evaluate(()=>window.__voice.onResult({results:[[{transcript:'zorg'}]]}));await sleep(900);
let after=await A.evaluate(()=>({w:window.__pass.S().word,sk:window.__pass.S().skipLeft,ph:window.__pass.S().phase}));
if(cur==='Ama')T('Ama saying her own spelling skips the card',after.w!==before.w||after.sk!==before.sk||after.ph!=='word',JSON.stringify(before)+JSON.stringify(after));
// someone else: zorg must not count
await A.evaluate(()=>{window.__pass.S().current='Kofi'});
const pk=await A.evaluate(()=>window.__agooPA());T('other player has no such spelling',pk.indexOf('zorg')<0,JSON.stringify(pk));
await sleep(5600);const b2=await A.evaluate(()=>({w:window.__pass.S().word,sk:window.__pass.S().skipLeft,ph:window.__pass.S().phase}));
await sleep(6000);await A.evaluate(()=>window.__voice.onResult({results:[[{transcript:'zorg'}]]}));await sleep(900);
const a2=await A.evaluate(()=>({w:window.__pass.S().word,sk:window.__pass.S().skipLeft,ph:window.__pass.S().phase}));
T('Kofi saying zorg does not skip',JSON.stringify(b2)===JSON.stringify(a2),JSON.stringify(b2)+JSON.stringify(a2));
// normal Agoo still works for everyone
await sleep(6000);await A.evaluate(()=>window.__voice.onResult({results:[[{transcript:'Agoo'}]]}));await sleep(900);
const a3=await A.evaluate(()=>({w:window.__pass.S().word,sk:window.__pass.S().skipLeft,ph:window.__pass.S().phase}));
T('plain Agoo still skips for anyone',JSON.stringify(a3)!==JSON.stringify(a2),JSON.stringify(a2)+JSON.stringify(a3));
console.log('pass',ok,'fail',bad,'errs',er);await b.close()})()
