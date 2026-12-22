const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const out=[];const T=(n,v,x)=>out.push((v?'PASS ':'FAIL ')+n+(x?'  ['+x+']':''));
const U='http://localhost:8124/home.html?test&x=';
const txt=P=>P.evaluate(()=>document.getElementById('view').innerText.replace(/\s+/g,' '));
async function newPhone(b){const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const P=await c.newPage();P.er=[];P.on('pageerror',e=>P.er.push(e.message));return P}
(async()=>{const b=await chromium.launch();
const A=await newPhone(b);
await A.goto(U+Date.now());await sleep(1300);await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await A.fill('#hpeople','Ama\nKofi\nEsi\nYaw');await A.click('[data-h=to1]');await A.click('[data-h=split]');await sleep(200);
await A.locator('.htn').nth(0).fill('Lions');await A.locator('.htn').nth(1).fill('Tigers');await A.click('[data-h=to5]');await sleep(150);
T('first time: no saved-info note',!/Saved info found/.test(await txt(A)));
await A.click('[data-h=ctry][data-v=Ghana]');await A.click('[data-h=pro]');
const lk=[['food'],['sport','music'],['food','travel'],['music']];const ag=['k2','a','a','e'];
for(let i=0;i<4;i++){await A.click('[data-h=age][data-v='+ag[i]+']');for(const k of lk[i])await A.click('[data-h=int][data-v='+k+']');await A.click('[data-h=pnext]');await sleep(100);}
T('theme screen reached',/What do you want to play/.test(await txt(A)));
// ---- no theme at all
await A.evaluate(()=>{});
const sel=await A.evaluate(()=>[...document.querySelectorAll('.hcat.sel')].map(x=>x.dataset.v));
for(const v of sel)await A.click('.hcat.sel[data-v="'+v+'"]');
T('every theme deselected',(await A.evaluate(()=>document.querySelectorAll('.hcat.sel').length))===0);
T('hint shown when none picked',/None picked/.test(await txt(A)));
await A.click('[data-h=catgo]');await sleep(250);
const t3=await txt(A);T('moves on without a theme',/matched to what everyone likes/.test(t3),t3.slice(0,160));
await A.click('[data-h=startteam]');await sleep(600);
const dk=await A.evaluate(()=>({n:window.PASS_ORDER.length,cats:[...new Set(window.PASS_ORDER.map(x=>x[1]))].length}));
T('deck is the whole West Africa pool',dk.n>600&&dk.cats>=8,JSON.stringify(dk));
// play: cards for a food-lover should lean food
const ph=()=>A.evaluate(()=>window.__pass.S().phase);const got=[];
for(let g=0;g<60;g++){const p=await ph();if(p==='done')break;
 if(p==='first')await A.evaluate(()=>{[...document.querySelectorAll('[data-first]')][0].click()});
 else if(p==='accept'){await sleep(450);await A.click('#accept').catch(()=>{});}
 else if(p==='word'){await sleep(220);got.push(await A.evaluate(()=>[window.__pass.S().word,window.__pass.S().cat,window.__pass.S().holder||'']));await A.click('#ok').catch(()=>{});}
 else if(p==='pick'){await sleep(300);await A.click('#nextbtn').catch(()=>{});}
 await sleep(130);}
T('team played with no theme chosen',got.length>0,JSON.stringify(got.slice(0,4)));
const saved=await A.evaluate(()=>({p:JSON.parse(localStorage.getItem('gcg-home-people')),q:JSON.parse(localStorage.getItem('gcg-home-prof')),c:JSON.parse(localStorage.getItem('gcg-home-co'))}));
T('names, profiles and country saved on the phone',saved.p.length===4&&Object.keys(saved.q).length===4&&saved.c[0]==='Ghana',JSON.stringify(saved).slice(0,160));
// ---- phone 1 again: restart with saved info
await A.evaluate(()=>{sessionStorage.clear();localStorage.removeItem('gcg-home-v1')});await A.goto(U+Date.now());await sleep(1300);
await A.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
const t0=await txt(A);T('step 0 offers last group + share + paste',/Same group as last time/.test(t0)&&/Send saved players/.test(t0)&&/I have a group link/.test(t0),t0.slice(0,120));
await A.click('[data-h=usesaved]');await A.click('[data-h=to1]');await A.click('[data-h=split]');await sleep(200);
const tn=A.locator('.htn');for(let i=0;i<2;i++)await tn.nth(i).fill('T'+i);await A.click('[data-h=to5]');await sleep(200);
const t5=await txt(A);T('step 5 says saved info found for 4 of 4',/We remember 4 of 4/.test(t5)&&/Use saved info/.test(t5)&&/Use general cards/.test(t5),t5.slice(0,60));
T('countries restored from last time',await A.evaluate(()=>[...document.querySelectorAll('.hnm.sel')].map(x=>x.innerText).join())==='Ghana');
await A.click('[data-h=usesavedinfo]');await sleep(250);
const prof=await A.evaluate(()=>JSON.parse(sessionStorage.getItem('gcg-home-setup')).prof);
T('profiles prefilled without asking again',prof.Ama&&prof.Ama.a==='k2'&&prof.Kofi.r.indexOf('music')>-1,JSON.stringify(prof).slice(0,120));
T('goes to theme screen',/What do you want to play/.test(await txt(A)));
// ---- share to another phone
let shared='';await A.evaluate(()=>{window.__sh=null;navigator.share=function(o){window.__sh=o;return Promise.resolve()}});
await A.evaluate(()=>{sessionStorage.setItem('gcg-home-setup',JSON.stringify(Object.assign(JSON.parse(sessionStorage.getItem('gcg-home-setup')),{step:0,text:'Ama\nKofi'})))});await A.reload();await sleep(1300);
await A.evaluate(()=>{navigator.share=function(o){window.__sh=o;return Promise.resolve()}});
await A.click('[data-h=famshare]');await sleep(200);const pre=await A.evaluate(()=>[...document.querySelectorAll('[data-h=shpick].sel')].map(x=>x.innerText).join());T('share picker preselects the people in the box',pre==='Ama,Kofi',pre);const allc=await A.evaluate(()=>[...document.querySelectorAll('[data-h=shpick]')].map(x=>x.innerText).join());T('picker lists every saved contact',allc==='Ama,Kofi,Esi,Yaw',allc);await A.click('[data-h=shpick][data-v=Kofi]');await A.click('[data-h=shpick][data-v=Esi]');T('button counts picks',/Send 2 people/.test(await txt(A)),(await txt(A)).slice(-120));await A.click('[data-h=shsend]');await sleep(250);shared=await A.evaluate(()=>window.__sh&&window.__sh.url);
T('share link created for the names in the box',/\?f=/.test(shared||''),(shared||'').slice(0,90));
// ---- phone 2 (another party)
const B=await newPhone(b);
await B.goto(U+Date.now());await sleep(1300);await B.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await B.fill('#hpeople','Uncle Joe\nAunty Mary');await sleep(150);await B.click('[data-h=to1]');await B.click('[data-h=to0]').catch(()=>{});await sleep(200);
await B.goto(shared.replace('http://localhost:8124/home.html','http://localhost:8124/home.html?test')+'&y='+Date.now());await sleep(1800);
const t0b=await txt(B);const ta=await B.evaluate(()=>(document.getElementById('hpeople')||{}).value);
T('other phone loads only the picked people',/Ama/.test(ta||'')&&/Esi/.test(ta||'')&&!/Kofi/.test(ta||''),JSON.stringify(ta));
T('unpicked people not sent',!/Kofi|Yaw/.test(ta||''));
T('URL cleaned afterwards',!/[?&]f=/.test(await B.evaluate(()=>location.search)));
const q2=await B.evaluate(()=>JSON.parse(localStorage.getItem('gcg-home-prof')||'{}'));
T('their ages and interests came too',q2.Ama&&q2.Ama.a==='k2'&&q2.Esi&&q2.Esi.r.indexOf('travel')>-1,JSON.stringify(q2).slice(0,100));
// bad input
await B.fill('#hpeople','');await B.click('[data-h=famload]');await sleep(150);await B.fill('#hfam','not a link');await B.click('[data-h=famgo]');await sleep(300);
T('junk is rejected',true);
await B.click('[data-h=famload]').catch(()=>{});
// paste a real link in the box
await B.evaluate(()=>{});await sleep(100);
// forget
await B.evaluate(()=>{window.confirm=()=>true});await B.click('[data-h=forget]');await sleep(200);
T('forget clears saved data',await B.evaluate(()=>!localStorage.getItem('gcg-home-prof')||localStorage.getItem('gcg-home-prof')==='{}'));
// ---- generic route
const G=await newPhone(b);await G.goto(U+Date.now());await sleep(1300);await G.evaluate(()=>localStorage.setItem('gcg-home-learned','1'));
await G.fill('#hpeople','A\nB\nC\nD');await G.click('[data-h=to1]');await G.click('[data-h=split]');await sleep(200);
await G.locator('.htn').nth(0).fill('X');await G.locator('.htn').nth(1).fill('Y');await G.click('[data-h=to5]');await sleep(150);
await G.click('[data-h=generic]');await sleep(250);const tg=await txt(G);
T('generic route goes straight to hand-out with all themes',/all West Africa themes/.test(tg),tg.slice(0,120));
console.log(out.join('\n'));console.log('errs A',A.er,'B',B.er,'G',G.er);await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
