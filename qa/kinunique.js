const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,220)+']':''));c?ok++:bad++};
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
(async()=>{const b=await chromium.launch();const errs=[];
const C=await b.newContext({viewport:{width:820,height:1180}});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));
for(const url of ['http://localhost:8124/kin-door.html','http://localhost:8124/kin-door.html?me=1&nointro']){
 const tag=/me=1/.test(url)?'phone':'tablet';await P.goto(url);await P.evaluate(()=>localStorage.clear());await P.goto(url);
 const t=await P.evaluate(()=>document.body.innerText);T(tag+': the form says the name must be unique',/make it unique/i.test(t)&&/pick one nobody else here will have/i.test(t)&&/nickname or your initial/i.test(t),'');
 const ph=await P.getAttribute('#pk','placeholder');T(tag+': the nickname box says it helps keep you unique',/unique/i.test(ph),ph);
 const fill=async(n,k)=>{await P.fill('#pn',n);await P.fill('#pk',k||'');await P.click('[data-loc=Ghana]');await P.click('[data-q=t][data-v="1"]');await P.click('[data-q=w][data-v="2"]')};
 await fill('Ama');await P.click('#sv');await sleep(80);
 if(tag==='phone')await P.click('[data-a=form]');await sleep(60);
 await fill('ama');await P.click('#sv');await sleep(80);const n1=await P.evaluate(()=>JSON.parse(localStorage.getItem('kinDoor')).p.length);const tt=await P.evaluate(()=>document.body.innerText);
 T(tag+': the same name again (any capitals) is not saved, and the guest is told to add a nickname',n1===1&&/already used that name/i.test(tt),n1+' '+(tt.match(/Someone here[^\n]*/)||[])[0]);
 await P.fill('#pk','DJ');await P.click('#sv');await sleep(80);const n2=await P.evaluate(()=>JSON.parse(localStorage.getItem('kinDoor')).p.length);T(tag+': with a nickname it saves',n2===2,n2)}
// host: two phones both typed "Ama"
const H=await (await b.newContext({viewport:{width:1100,height:1600}})).newPage();H.on('pageerror',e=>errs.push('host:'+e.message));
H.on('dialog',async d=>{if(d.type()==='prompt')await d.accept('Ama B');else await d.accept()});
await H.goto('http://localhost:8124/kin-host.html');await H.evaluate(()=>localStorage.clear());await H.goto('http://localhost:8124/kin-host.html');
await H.click('[data-a=pastebox]');await H.fill('#pst',enc([['a1','Ama','Ghana',1,1,''],['b2','Kofi','Ghana',2,2,''],['c3','Ama','Ghana',3,3,'Pineapple on pizza']])+'\n');await H.click('[data-a=addpaste]');await sleep(150);
let tx=await H.evaluate(()=>document.body.innerText);T('host: two people called Ama triggers a red warning',/1 name is shared by more than one person/.test(tx)&&/Ama/.test(tx),(tx.match(/\d+ names? (is|are) shared[^\n]*/)||[])[0]);
const btns=await H.$$('[data-a=ren]');T('host: a Rename button for each of them',btns.length===2,btns.length);
await btns[1].click();await sleep(150);
const names=await H.evaluate(()=>S.pool.map(x=>x.n+'|'+x.k));tx=await H.evaluate(()=>document.body.innerText);
T('host: renaming one makes both unique and the warning goes away',names.includes('Ama B|')&&!/shared by more than one person/.test(tx),JSON.stringify(names));
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
