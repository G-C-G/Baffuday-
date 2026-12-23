const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,220)+']':''));c?ok++:bad++};
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
(async()=>{const b=await chromium.launch();const errs=[];
const C=await b.newContext({viewport:{width:820,height:1180}});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));
for(const url of ['http://localhost:8124/kin-door.html','http://localhost:8124/kin-door.html?me=1&nointro']){
 const tag=/me=1/.test(url)?'phone':'tablet';await P.goto(url);await P.evaluate(()=>localStorage.clear());await P.goto(url);
 const t=await P.evaluate(()=>document.body.innerText);T(tag+': the form says the name must be unique',/add your unique name/i.test(t)&&/add an A or D/i.test(t),'');
 const ph=await P.getAttribute('#pk','placeholder');T(tag+': the nickname box says it helps keep you unique',/nickname/i.test(ph),ph);
 const fill=async(n,k)=>{await P.fill('#pn',n);await P.fill('#pk',k||'');await P.click('[data-loc=Ghana]');await P.click('[data-q=t][data-v="1"]');await P.click('[data-q=g][data-v="1"]');await P.click('[data-q=w][data-v="2"]')};
 await fill('Ama');await P.click('#sv');await sleep(80);
 if(tag==='phone')await P.click('[data-a=form]');await sleep(60);
 await fill('ama');await P.click('#sv');await sleep(80);const n1=await P.evaluate(()=>JSON.parse(localStorage.getItem('kinDoor')).p.length);const tt=await P.evaluate(()=>document.body.innerText);
 T(tag+': the same name again (any capitals) is not saved, and the guest is told to add a nickname',n1===1&&/already used that name/i.test(tt),n1+' '+(tt.match(/Someone here[^\n]*/)||[])[0]);
 await P.fill('#pk','DJ');await P.click('#sv');await sleep(80);const n2=await P.evaluate(()=>JSON.parse(localStorage.getItem('kinDoor')).p.length);T(tag+': with a nickname it saves',n2===2,n2)}
// host: two phones both typed "Ama"
const H=await (await b.newContext({viewport:{width:1100,height:1600}})).newPage();H.on('pageerror',e=>errs.push('host:'+e.message));
H.addInitScript(()=>{window.__askVal='Ama B'});H.evaluate(()=>{window.__askVal='Ama B'}).catch(()=>{});H.addInitScript(AUTOASK);H.evaluate(AUTOASK).catch(()=>{});H.on('dialog',async d=>{if(d.type()==='prompt')await d.accept('Ama B');else await d.accept()});
await H.goto('http://localhost:8124/kin-host.html');await H.evaluate(()=>localStorage.clear());await H.goto('http://localhost:8124/kin-host.html');
await H.click('[data-a=pastebox]');await H.fill('#pst',enc([['a1','Ama','Ghana',1,1,''],['b2','Kofi','Ghana',2,2,''],['c3','Ama','Ghana',3,3,'Pineapple on pizza']])+'\n');await H.click('[data-a=addpaste]');await sleep(150);
let tx=await H.evaluate(()=>document.body.innerText);T('host: two people called Ama triggers a red warning',/1 name is shared by more than one person/.test(tx)&&/Ama/.test(tx),(tx.match(/\d+ names? (is|are) shared[^\n]*/)||[])[0]);
const btns=await H.$$('[data-a=ren]');T('host: a Rename button for each of them',btns.length===2,btns.length);
await btns[1].click();await sleep(150);
const names=await H.evaluate(()=>S.pool.map(x=>x.n+'|'+x.k));tx=await H.evaluate(()=>document.body.innerText);
T('host: renaming one makes both unique and the warning goes away',names.includes('Ama B|')&&!/shared by more than one person/.test(tx),JSON.stringify(names));

// ---- separate 'friend group needs' vs 'who I am'
const G=await (await b.newContext({viewport:{width:820,height:1500}})).newPage();G.on('pageerror',e=>errs.push('G:'+e.message));
await G.goto('http://localhost:8124/kin-door.html?me=1&nointro');await G.evaluate(()=>localStorage.clear());await G.goto('http://localhost:8124/kin-door.html?me=1&nointro');
const gt=await G.evaluate(()=>document.body.innerText);
T('form has two separate questions: what a friend group needs, and who I am',/Every friend group needs someone who/i.test(gt)&&/I am usually the one who/i.test(gt),'');
await G.fill('#pn','Zed');await G.click('[data-loc=Ghana]');await G.click('[data-q=t][data-v="1"]');await G.click('[data-q=w][data-v="2"]');
let dis=await G.evaluate(()=>document.getElementById('sv').disabled);T('save stays disabled until BOTH are picked',dis===true,dis);
await G.click('[data-q=g][data-v="5"]');dis=await G.evaluate(()=>document.getElementById('sv').disabled);T('save enables once both are picked',dis===false,dis);
await G.click('#sv');await sleep(100);
const pp=await G.evaluate(()=>JSON.parse(localStorage.getItem('kinDoor')).p[0]);T('both answers are saved separately (needs 5, am 2)',pp.g===5&&pp.w===2,JSON.stringify(pp));
const code=await G.evaluate(()=>code(D.p));
const Hh=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();Hh.on('pageerror',e=>errs.push('Hh:'+e.message));
const HU='http://localhost:8124/kin-host.html';await Hh.goto(HU);await Hh.evaluate(()=>localStorage.clear());await Hh.goto(HU);
await Hh.evaluate(c=>{importText(c)},code);await sleep(100);
const hp=await Hh.evaluate(()=>S.pool[0]);T('host imports both answers',hp&&hp.g===5&&hp.w===2,JSON.stringify(hp));
const html=await Hh.evaluate(()=>{S.teams=[{name:'Team 1',m:[S.pool[0]],sc:[0,0,0,0,0,0]}];S.si=0;S.ti=0;S.roll=0;S.mode='all';S.screen='ready';S.rosM={};push();paint();return document.body.innerText});
const it=await Hh.evaluate(()=>{PRES=true;S.rosM={};paint();return document.body.innerText});
T('intro screen shows both lines, separately',/A friend group needs someone who/i.test(it)&&/Usually the one who/i.test(it),(it.match(/A friend group[^\n]*/i)||[])[0]);

// counter hidden for the audience, shown on tablets
const Cp=await (await b.newContext({viewport:{width:600,height:900}})).newPage();
for(const [u,exp] of [['http://localhost:8124/kin-door.html?me=1&nointro',false],['http://localhost:8124/kin-door.html',true]]){await Cp.goto(u);await Cp.evaluate(()=>localStorage.clear());await Cp.goto(u);const v=await Cp.evaluate(()=>getComputedStyle(document.getElementById('cnt')).display!=='none');T((exp?'tablet':'audience phone')+': the people counter is '+(exp?'shown':'hidden'),v===exp,v)}
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
