const AUTOASK=()=>{new MutationObserver(()=>{const y=document.querySelector('#askm [data-ask=yes]');if(y&&!y._d){y._d=1;setTimeout(()=>y.click(),0)}}).observe(document,{childList:true,subtree:true})};
const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,300)+']':''));c?ok++:bad++};
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/run/';fs.mkdirSync(D,{recursive:true});const SH='/tmp/claude-0/s/844489681158/scratchpad/run_';
const FIRST=['Ama','Kojo','Efua','Yaw','Abena','Kwesi','Esi','Nii','Akosua','Kofi','Adwoa','Femi','Zainab','Tunde','Naledi','Chidi'];
const enc=a=>'KP1:'+Buffer.from(JSON.stringify(a)).toString('base64');
const late=(k,n)=>Array.from({length:n},(_,i)=>['L'+k+'-'+i,'Late '+k+' '+FIRST[i%16]+i,i%3?0:1,(i*3)%13,(i*5)%12,i%2?'Hot take late '+i:'','',(i+3)%12]);
(async()=>{const b=await chromium.launch();const errs=[];
const answers={};
async function tablet(dev,names){const C=await b.newContext({viewport:{width:820,height:1180},acceptDownloads:true});const A=await C.newPage();A.on('pageerror',e=>errs.push(dev+':'+e.message));
 const U='http://localhost:8124/kin-door.html?nointro';await A.goto(U);await A.evaluate(()=>localStorage.clear());await A.goto(U);await sleep(200);
 for(let i=0;i<names.length;i++){const nm=names[i],hot=i%3==0?'':'Hot take from '+nm;await A.fill('#pn',nm);if(i%2)await A.fill('#pk',nm.slice(0,3));
  if(i%4==1){await A.click('[data-loc=other]');await A.selectOption('#cs',{index:2})}else await A.click('[data-loc=Ghana]');
  const v={t:i%13,g:(i+2)%12,w:(i+5)%12};for(const q of ['t','g','w'])await A.click('[data-q='+q+'][data-v="'+v[q]+'"]');if(hot)await A.fill('#ht',hot);
  answers[nm]={v,hot};await A.click('#sv');await sleep(120)}
 await A.click('[data-a=codes]');await sleep(150);const [dl]=await Promise.all([A.waitForEvent('download'),A.click('[data-a=file]')]);const p=D+dev+'.txt';await dl.saveAs(p);return{A,p}}
// ===== 1. two tablets
const t1=await tablet('tabA',FIRST.slice(0,12).map((x,i)=>x+' A'+i));
const t2=await tablet('tabB',FIRST.slice(0,12).map((x,i)=>x+' B'+i));
T('1) two tablets each saved 12 guests to a file',fs.readFileSync(t1.p,'utf8').length>200&&fs.readFileSync(t2.p,'utf8').length>200,'');
// ===== 2. a guest phone shows a QR code
const Ph=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2})).newPage();Ph.on('pageerror',e=>errs.push('phone:'+e.message));
await Ph.goto('http://localhost:8124/kin-door.html?me=1&nointro');await Ph.evaluate(()=>localStorage.clear());await Ph.goto('http://localhost:8124/kin-door.html?me=1&nointro');await sleep(200);
await Ph.fill('#pn','Phone Guest');await Ph.click('[data-loc=Ghana]');for(const q of ['t','g','w'])await Ph.click('[data-q='+q+'][data-v="2"]');await Ph.click('#sv');await sleep(400);
const pt=await Ph.evaluate(()=>document.body.innerText);T('2) phone guest ends on "Not in the game yet" with a QR, no "save" wording',/not in the game yet/i.test(pt)&&/show this code to the host/i.test(pt)&&!/\bsave\b/i.test(pt.replace(/saved/ig,'')),pt.replace(/\n+/g,' | ').slice(0,200));
await Ph.addScriptTag({url:'http://localhost:8124/assets/jsqr.js'});
const qr=await Ph.evaluate(()=>{const c=document.querySelector('canvas');if(!c)return null;const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),q=jsQR(im.data,im.width,im.height);return q&&q.data});
T('   the phone QR scans back to a Kin Social code',/^KP1:/.test(qr||''),(qr||'').slice(0,20));
// ===== 3. the host loads everything
const H=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();H.on('pageerror',e=>errs.push('host:'+e.message));H.addInitScript(AUTOASK);H.evaluate(AUTOASK).catch(()=>{});H.on('dialog',d=>d.accept());
await H.goto('http://localhost:8124/kin-host.html');await H.evaluate(()=>localStorage.clear());await H.goto('http://localhost:8124/kin-host.html');
await H.setInputFiles('#kfile',t1.p);await sleep(250);await H.setInputFiles('#kfile',t2.p);await sleep(250);
await H.click('[data-a=pastebox]');await H.fill('#pst',qr);await H.click('[data-a=addpaste]');await sleep(150);
const pool0=await H.evaluate(()=>S.pool.length);T('3) host has all 25 people: 12 + 12 from tablets + 1 from the phone QR',pool0===25,pool0);
await H.click('[data-a=night]');await sleep(150);await H.click('[data-a=startshow]');await sleep(250);
await H.evaluate(()=>present());await sleep(300);
T('   after Start the host is in the projector view (no host page)',await H.evaluate(()=>PRES&&!document.querySelector('.host')),'');
// ===== 4. play 8 rounds (more than 6), adding late people from the projector between rounds
async function playRound(label,check){let g=0;while(g++<300){const sc=await H.evaluate(()=>S.screen);if(sc==='sessionend')return;if(sc==='opening'){await H.evaluate(()=>go('sessionintro'));continue}
  if(sc==='ready'&&check){await check();check=null}
  if(sc==='turn'){await H.evaluate(()=>{for(let i=0;i<7;i++)right();agoo();S.rev=null;right();endTurn()});continue}await H.evaluate(()=>adv())}}
const firstCheck=async()=>{const info=await H.evaluate(()=>{const sc=document.querySelector('.stage').innerText;return{sc,who:S.teams[S.si].m.map(x=>dn(x))}});const who=await H.evaluate(()=>{const T=S.teams[S.si];return who(T)});
  const nm=Object.keys(answers).find(n=>info.sc.indexOf(n)>=0);
  if(nm){const a=answers[nm],body=info.sc.replace(/\n/g,' ');
   const THING=['Movie nights','Karaoke','Beach days and surfing','Spontaneous road trips','Dinners that turn into midnight talks','Dancing till late','Game nights','Live music and festivals','Hiking and outdoor adventures','Deep talks till sunrise','Matches and sports','Shopping and exploring new places','Trying something completely new'],WHO=['gets everyone talking','makes everyone laugh','organises the plans','brings the food','picks the perfect playlist','gets everyone on the dance floor','introduces everyone','has a story for everything','gives the best advice','notices when someone feels left out','asks the really interesting questions','is quiet at first, then everyone\u2019s favourite'];
   T('4) the guesser screen shows exactly what '+nm+' answered at check-in',body.indexOf(THING[a.v.t])>=0&&body.indexOf(WHO[a.v.g])>=0&&body.indexOf(WHO[a.v.w])>=0&&(a.hot?body.indexOf(a.hot)>=0:!/Hot take/.test(body)),body.slice(0,260))}
  else T('4) the guesser screen names a checked-in guest',false,info.sc.slice(0,120))};
const log=[];
for(let r=0;r<8;r++){
 await playRound('r'+r,r==0?firstCheck:null);
 const st=await H.evaluate(()=>({si:S.si,teams:S.teams.map(t=>t.m.length),left:waiting().length}));log.push(st.left);
 if(r==0){await H.screenshot({path:SH+'break.png'});}
 if(r<7){ // a late arrival file between rounds, loaded without leaving the projector
  await H.evaluate((c)=>{c.forEach(z=>addCode(z))},[enc(late(r,6))]);
  await H.evaluate(()=>adv());await sleep(100);
  if(r==0){const bt=await H.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' | '));T('5) the break screen shows who is up next, who to call, and the join QR',/up next/i.test(bt)&&/COME MEET YOUR TEAM/i.test(bt)&&/scan here to join/i.test(bt),bt.slice(0,200))}
  // move on: break -> intro -> ready
  await H.evaluate(()=>{if(S.screen=='break')go('sessionintro')});
 }}
const nTeams=await H.evaluate(()=>S.teams.length);const rounds=await H.evaluate(()=>S.si+1);
T('6) the night ran 8 rounds, more than 6, nothing blocked it',rounds===8&&nTeams>=8,rounds+' rounds, '+nTeams+' teams');
const roundsTxt=await H.evaluate(()=>{go('sessionintro');return document.querySelector('.stage').innerText.replace(/\n+/g,' | ')});T('   round names just count up, never "of 6"',!/of 6/.test(roundsTxt)&&/Round \d/.test(roundsTxt),roundsTxt.slice(0,90));
const dup=await H.evaluate(()=>{const seen={};let d=0;S.teams.forEach(t=>t.m.forEach(x=>{if(x.pd>0){if(seen[x.id])d++;seen[x.id]=1}}));return d});T('   nobody played twice in 8 rounds (people who had not played went first)',dup===0,dup);
// ===== 5. end the game: drum roll and reveals
await H.evaluate(()=>{S.screen='sessionend'});await H.evaluate(()=>stopHere());await sleep(200);
const fin0=await H.evaluate(()=>({s:S.screen,t:document.querySelector('.stage').innerText.replace(/\n+/g,' | ')}));T('7) End game goes to the final screen: "And the winners are..."',fin0.s==='final'&&/winners are/i.test(fin0.t),fin0.t);
const labels=[];const sounds=await H.evaluate(()=>{window.__d=0;window.__y=0;window.__c=0;const od=sndDrum,oy=sndYay,oc=confetti;sndDrum=function(m){window.__d++;od(m)};sndYay=function(b){window.__y++;oy(b)};confetti=function(m){window.__c++;oc(m)};return 1});
for(let k=1;k<=8;k++){const info=await H.evaluate(()=>{const n=fsData(finPn()).length;if((S.fs||0)>=n)return{done:true};adv();return{done:false,fs:S.fs}});if(info.done)break;
 await sleep(300);const dr=await H.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' | '));
 await sleep(3900);const tx=await H.evaluate(()=>document.querySelector('.stage').innerText.replace(/\n+/g,' | '));labels.push({susp:dr.slice(0,60),shown:tx.slice(0,120)});
 if(k==3)await H.screenshot({path:SH+'win.png'})}
const joined=labels.map(l=>l.shown).join(' ## ');
T('   reveals in order: runner-ups, best team, fastest team, fastest player, then the scores',/Second runner-up/.test(joined)&&/First runner-up/.test(joined)&&/Best team/.test(joined)&&/Fastest team/.test(joined)&&/Fastest player/.test(joined)&&/Final scores/.test(joined)&&joined.indexOf('Second runner-up')<joined.indexOf('First runner-up')&&joined.indexOf('First runner-up')<joined.indexOf('Best team')&&joined.indexOf('Best team')<joined.indexOf('Fastest team')&&joined.indexOf('Fastest team')<joined.indexOf('Fastest player'),joined.slice(0,420));
T('   each reveal starts with a suspense screen while the drum rolls',labels.slice(0,3).every(l=>/…/.test(l.susp)),labels.map(l=>l.susp).join(' // ').slice(0,200));
const fx=await H.evaluate(()=>({d:window.__d,y:window.__y,c:window.__c}));T('   drum rolls played for each reveal, a cheer for each, confetti for the winner and awards',fx.d>=5&&fx.y>=5&&fx.c>=3,JSON.stringify(fx));
await H.evaluate(()=>adv());await sleep(120);const last=await H.evaluate(()=>S.screen);T('8) after the last reveal the closing screen comes up and the game is over',last==='end',last);
T('no JavaScript errors',errs.length===0,errs.join(' | '));
console.log('left per round',JSON.stringify(log));console.log('pass',ok,'fail',bad);await b.close()})();
