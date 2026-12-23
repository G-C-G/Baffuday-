const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;const i=document.getElementById('askin');if(i&&window.__askVal!=null)i.value=window.__askVal;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,260)+']':''));c?ok++:bad++};
const mk=(id,n,loc,t,w,h,k)=>[id,n,loc,t,w,h||'',k||''];const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const base=Array.from({length:24},(_,i)=>mk('p'+i,'P'+i,'Ghana',i%13,(i*5)%12));
(async()=>{const b=await chromium.launch();const errs=[];const C=await b.newContext({viewport:{width:1100,height:1400},acceptDownloads:true});const P=await C.newPage();P.on('pageerror',e=>errs.push(e.message));P.addInitScript(AUTOASK);P.evaluate(AUTOASK).catch(()=>{});P.on('dialog',d=>d.accept());
// ---- phone collector page
const M=await C.newPage();M.on('pageerror',e=>errs.push('collect:'+e.message));await M.goto('http://localhost:8124/kin-collect.html');await M.evaluate(()=>localStorage.clear());await M.goto('http://localhost:8124/kin-collect.html');
const c1=enc([mk('n1','Ama','Ghana',1,1,'','Sparkle'),mk('n2','Kofi','Ghana',2,2)]),c2=enc([mk('n3','Esi','Ghana',3,3),mk('n1','Ama','Ghana',1,1,'','Sparkle')]);
await M.click('#paste');await M.fill('#pt',c1+'\n'+c2+'\nnot a code');await M.click('#padd');await sleep(100);
let cnt=await M.textContent('#cnt');T('collector counts distinct people across codes (3, Ama is in two codes)',cnt==='3 people',cnt);
const lst=await M.textContent('#lst');T('collector lists the names with nicknames',/Ama “Sparkle”/.test(lst)&&/Kofi/.test(lst)&&/Esi/.test(lst),lst);
await M.fill('#pt',c1);await M.click('#padd');const m2=await M.textContent('#msg');T('scanning the same code twice is ignored',/Already had/.test(m2),m2);
await M.fill('#pt','KP1:@@@@');await M.click('#padd');const m3=await M.textContent('#msg');T('a broken code is reported',/could not be read|not a check-in code/.test(m3),m3);
const [dl]=await Promise.all([M.waitForEvent('download'),M.click('#dl')]);const path='/tmp/claude-0/s/844489681158/scratchpad/kin/people-file.txt';await dl.saveAs(path);
const ftxt=fs.readFileSync(path,'utf8');T('one file holds every code, one per line',(ftxt.match(/KP1:/g)||[]).length===2&&dl.suggestedFilename()==='kin-social-people-3.txt',dl.suggestedFilename()+' '+(ftxt.match(/KP1:/g)||[]).length);
await M.reload();cnt=await M.textContent('#cnt');T('closing and reopening the phone page keeps what was collected',cnt==='3 people',cnt);
// ---- host: + button only between rounds
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');
await P.click('[data-a=pastebox]');await P.fill('#pst',enc(base));await P.click('[data-a=addpaste]');await sleep(100);
await P.fill('#nt','4');await P.click('[data-a=split]');await P.click('[data-a=modeo]');await P.click('[data-a=per2]');await sleep(80);await P.fill('#rc','1');await P.click('[data-a=startshow]');await sleep(150);
T('no + in setup or during play',(await P.locator('#plusfab').count())===0,'');
let g=0;while(g++<80){const s=await P.evaluate(()=>S.screen);if(s==='sessionend')break;if(s==='opening'){await P.evaluate(()=>go('sessionintro'));continue}if(s==='turn'){await P.evaluate(()=>{right();endTurn()});continue}await P.evaluate(()=>adv())}
await P.evaluate(()=>{paint()});await sleep(80);T('the + appears at the top once a round has ended',(await P.locator('#plusfab').count())===1,'');
await P.evaluate(()=>adv());await sleep(80);T('and stays on the standby between rounds',(await P.locator('#plusfab').count())===1,await P.evaluate(()=>S.screen));
await P.click('#plusfab');await P.setInputFiles('#addf',path);await P.click('#addgo');await sleep(250);
let rep=await P.textContent('#addr');T('the file is read and the report says the players are added and ready',/3 players added and ready/.test(rep)&&/Ama/.test(rep)&&/Esi/.test(rep),rep);
T('each new player is shown with the team they joined',/→ Team \d/.test(rep),'');
// second import: same file again + a broken code -> duplicates ignored, problems flagged
fs.writeFileSync('/tmp/claude-0/s/844489681158/scratchpad/kin/f2.txt',ftxt+'\nKP1:%%%\n');
await P.setInputFiles('#addf','/tmp/claude-0/s/844489681158/scratchpad/kin/f2.txt');await P.click('#addgo');await sleep(250);
rep=await P.textContent('#addr');T('importing the same file again: nobody new, duplicates ignored',/Nobody new/.test(rep)&&/already in the game/.test(rep),rep);
await P.click('#addx');await sleep(60);const line=await P.evaluate(()=>document.body.innerText);T('the import line adds up the imports: 3 added, 5 already there (one in two codes plus 4 on the re-import)',/Last import: 3 players added, 5 already in the game/.test(line),(line.match(/Last import[^\n]*/)||[])[0]);
const inpool=await P.evaluate(()=>({pool:S.pool.length,teams:S.teams.reduce((a,t)=>a+t.m.length,0),ids:['n1','n2','n3'].every(id=>S.teams.some(t=>t.m.some(x=>x.id===id)))}));T('all new people are in the pool and on a team',inpool.pool===27&&inpool.teams===27&&inpool.ids,JSON.stringify(inpool));
console.log('errs',JSON.stringify(errs));console.log('pass',ok,'fail',bad);await b.close()})()
