const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium,devices}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,230)+']':''));c?ok++:bad++};
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/';
(async()=>{const b=await chromium.launch();const errs=[];
// --- the sign: its QR opens the guest-phone check-in
const S=await (await b.newContext({viewport:{width:900,height:1200}})).newPage();S.on('pageerror',e=>errs.push('sign:'+e.message));await S.goto('http://localhost:8124/kin-sign.html');await S.addScriptTag({url:'http://localhost:8124/assets/jsqr.js'});
const dec=await S.evaluate(()=>{const c=document.getElementById('qr'),g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),q=jsQR(im.data,im.width,im.height);return q&&q.data});
T('the sign draws a QR that scans back to the guest check-in address',dec==='http://localhost:8124/kin-door.html?me=1',dec);
const st=await S.evaluate(()=>document.body.innerText);T('the sign tells guests the 3 steps',/Scan this code/.test(st)&&/Fill in/.test(st)&&/Show the QR code/.test(st),'');
// --- 22 guests on their own phones (each phone is its own browser storage)
const codes=[];
for(let i=0;i<22;i++){const C=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844}});const P=await C.newPage();P.on('pageerror',e=>errs.push('g'+i+':'+e.message));
 await P.goto('http://localhost:8124/kin-door.html?me=1&nointro');
 if(i===0){const t0=await P.evaluate(()=>document.body.innerText);T('phone mode: the form ends with a Show my QR code button, and no "fill this in" line',/Show my QR code/i.test(t0)&&!/fill this in/i.test(t0),'');
   const bt=await P.evaluate(()=>[...document.querySelectorAll('button')].map(x=>x.innerText));T('phone mode: no "welcome the next person" or "see everyone" buttons',!bt.some(x=>/next person|everyone on this device/i.test(x))&&bt.some(x=>/Show my QR code/.test(x)),JSON.stringify(bt).slice(0,160))}
 await P.fill('#pn','Phone Guest '+i);if(i%2)await P.fill('#pk','Nick'+i);await P.fill('#ht',i%3?'':'Pineapple belongs on pizza');await P.click('[data-loc=Ghana]');
 for(const q of ['t','g','w']){await P.click(`[data-q=${q}][data-v="${i%5}"]`)}
 await P.click('#sv');await sleep(60);
 if(i===0){const t1=await P.evaluate(()=>document.body.innerText);T('after saving, the guest immediately sees "Not in the game yet" and a QR to show the host',/Not in the game yet/i.test(t1)&&/Show this code to the host/i.test(t1),'')}
 await P.addScriptTag({url:'http://localhost:8124/assets/jsqr.js'});
 const r=await P.evaluate(()=>{const c=document.getElementById('qr'),g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),q=jsQR(im.data,im.width,im.height);return q&&q.data});
 if(!/^KP1:/.test(r||''))errs.push('guest '+i+' QR did not scan');codes.push(r);await C.close()}
T('all 22 guest phones show a QR that scans',codes.length===22&&codes.every(c=>/^KP1:/.test(c||'')),codes.filter(c=>!c).length);
const ids=new Set();codes.forEach(c=>JSON.parse(Buffer.from(c.slice(4),'base64').toString('utf8')).forEach(x=>ids.add(x[0])));T('22 different phones give 22 different IDs (nothing overwrites anything)',ids.size===22,ids.size);
// --- the host phone scans them one after another (collector), then saves ONE file
const C2=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});const M=await C2.newPage();M.on('pageerror',e=>errs.push('collector:'+e.message));await M.goto('http://localhost:8124/kin-collect.html');await M.evaluate(()=>localStorage.clear());await M.goto('http://localhost:8124/kin-collect.html');
let lastMsg='';for(let i=0;i<22;i++){await M.evaluate((c)=>add(c),codes[i]);if(i===0)lastMsg=await M.textContent('#msg')}
const cnt=await M.textContent('#cnt');T('the collector counts 22 people after 22 scans',cnt==='22 people',cnt);
T('after each scan it shows who was just added',/Added Phone Guest 0/.test(lastMsg),lastMsg);
await M.evaluate((c)=>add(c),codes[5]);const dup=await M.textContent('#msg');const cnt2=await M.textContent('#cnt');T('scanning the same guest again changes nothing',cnt2==='22 people'&&/Already had/.test(dup),dup);
const [dl]=await Promise.all([M.waitForEvent('download'),M.click('#dl')]);const pf=D+'phone.txt';await dl.saveAs(pf);
const txt=fs.readFileSync(pf,'utf8');T('one file holds all 22 guests',(txt.match(/KP1:/g)||[]).length===22&&/22-people|-22\./.test(dl.suggestedFilename()+'x'),dl.suggestedFilename()+' codes '+(txt.match(/KP1:/g)||[]).length);
// --- the 3 files go into the game at once: tablet A (25), tablet B (25), phone (22)
const mkTab=(dev,N)=>({dev,n:N,p:Array.from({length:N},(_,i)=>({id:dev+'-'+(i+1),n:'Tab '+dev+' '+(i+1),k:'',b:'Ghana',t:i%5,w:i%7,h:''}))});
const tabFile=async(dev,N)=>{const Cx=await b.newContext({viewport:{width:820,height:1180},acceptDownloads:true});const P=await Cx.newPage();await P.goto('http://localhost:8124/kin-door.html');await P.evaluate((d)=>localStorage.setItem('kinDoor',JSON.stringify(d)),mkTab(dev,N));await P.goto('http://localhost:8124/kin-door.html');await P.click('[data-a=codes]');const [d]=await Promise.all([P.waitForEvent('download'),P.click('[data-a=file]')]);const f=D+dev+'.txt';await d.saveAs(f);await Cx.close();return f};
const fa=await tabFile('tabA',25),fb=await tabFile('tabB',25);
const H=await (await b.newContext({viewport:{width:1100,height:1600}})).newPage();H.on('pageerror',e=>errs.push('host:'+e.message));H.addInitScript(AUTOASK);H.evaluate(AUTOASK).catch(()=>{});H.on('dialog',d=>d.accept());
await H.goto('http://localhost:8124/kin-host.html');await H.evaluate(()=>localStorage.clear());await H.goto('http://localhost:8124/kin-host.html');
await H.setInputFiles('#kfile',[fa,fb,pf]);await sleep(400);const pool=await H.evaluate(()=>S.pool.length);const msg=await H.evaluate(()=>document.getElementById('msg')&&document.getElementById('msg').textContent);
T('choosing all 3 files at once puts 72 people in the game (25 + 25 + 22)',pool===72,pool+' | '+msg);
T('the host says how many files and people were added',/72 people added from 3 files/.test(msg||''),msg);
const hot=await H.evaluate(()=>S.pool.filter(x=>/Pineapple/.test(x.h||'')).length);T('hot takes from the phones came through',hot>=7,hot);
const lk=await H.evaluate(()=>document.body.innerText);T('the host page links to the guest sign and the phone collector',/Guest sign/.test(lk)&&/Phone QR collector/.test(lk),'');
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
