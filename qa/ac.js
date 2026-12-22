const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const out=[];const T=(n,v,x)=>out.push((v?'PASS ':'FAIL ')+n+(x?'  ['+x+']':''));
const SALT='agoo.2026.lb';
function H(t){let h1=0xdeadbeef|0,h2=0x41c6ce57|0;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
const sign=r=>H(JSON.stringify([r.g,r.t,r.ms,r.l,r.w,r.n,r.c,r.pp])+SALT);
const mk=(g,t,pp,ms)=>{const r={g,t,ms:ms||60000,l:0,w:0,n:pp.length,c:pp.reduce((a,p)=>a+p[3],0),pp};r.k=sign(r);return r};
const enc=o=>Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:900},hasTouch:true,isMobile:true});const P=await c.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));
const U='http://localhost:8124/home.html?test&x=';
const view=()=>P.evaluate(()=>document.getElementById('view').innerText.replace(/\s+/g,' '));
await P.goto(U+Date.now());await sleep(1200);
await P.evaluate(()=>sessionStorage.setItem('gcg-home-setup',JSON.stringify({step:4,names:[],teams:2,split:[],tn:[],prof:{},cats:[],gid:'G1',countries:[]})));
const load=async(r)=>{await P.goto(U+Date.now()+'&r='+enc(r));await sleep(1000)};
// each game: gid changes, same player Zed with a decent time; Ana plays 5 too
for(let i=1;i<=4;i++){await P.evaluate(g=>{var s=JSON.parse(sessionStorage.getItem('gcg-home-setup'));s.gid=g;s.step=4;sessionStorage.setItem('gcg-home-setup',JSON.stringify(s))},'G'+i);await load(mk('G'+i,'Lions',[['Zed',1500+i*10,9000,4],['Ana',2000,9000,4]]))}
let v=await view();
T('after 4 games: nobody on the board yet, progress shown',/Play 5 games to get on the board/.test(v)&&/Zed 4\/5/.test(v),v.slice(v.indexOf('Fastest players'),v.indexOf('Fastest players')+160));
// same result twice must not count twice
await load(mk('G4','Lions',[['Zed',1500+40,9000,4],['Ana',2000,9000,4]]));v=await view();
T('same result opened twice counts once',/Zed 4\/5/.test(v),v.slice(v.indexOf('Fastest players'),v.indexOf('Fastest players')+120));
// 5th game qualifies
await P.evaluate(()=>{var s=JSON.parse(sessionStorage.getItem('gcg-home-setup'));s.gid='G5';s.step=4;sessionStorage.setItem('gcg-home-setup',JSON.stringify(s))});
await load(mk('G5','Lions',[['Zed',1400,9000,4],['Ana',2000,9000,4]]));v=await view();
T('5th game puts them on the board, fastest first',/1\. Zed Lions 1\.4s 2\. Ana Lions 2\.0s/.test(v),v.slice(v.indexOf('Fastest players'),v.indexOf('Fastest players')+170));
// cheats
const before=await P.evaluate(()=>localStorage.getItem('gcg-home-fast'));
const cheats=[
 ['edited after signing',(()=>{const r=mk('G6','Cheats',[['Zed',1000,9000,4]]);r.ms=1000;return r})(),/Link was edited/],
 ['no check code',(()=>{const r=mk('G7','NoCode',[['Zed',1000,9000,4]]);delete r.k;return r})(),/No check code/],
 ['signed but impossibly fast card',mk('G8','Robot',[['Zed',200,4000,4]]),/Time is impossible/],
 ['signed but too fast on average',mk('G9','Speedy',[['Zed',500,2400,4]]),/Too fast to be real/],
 ['signed but numbers do not add up',mk('G10','Maths',[['Zed',3000,5000,4]]),/Numbers are off/],
 ['more cards than the team played',(()=>{const r={g:'G11',t:'Extra',ms:60000,l:0,w:0,n:1,c:2,pp:[['Zed',1500,9000,4]]};r.k=sign(r);return r})(),/Numbers are off/]];
for(const [n,r,re] of cheats){await P.evaluate(g=>{var s=JSON.parse(sessionStorage.getItem('gcg-home-setup'));s.gid=g;s.step=4;sessionStorage.setItem('gcg-home-setup',JSON.stringify(s))},r.g);await load(r);v=await view();
 console.log('V',n,v.slice(0,200));T('cheat refused: '+n,re.test(v)&&/Not counted/.test(v),(v.match(/Not counted: [^.]{0,30}/)||[''])[0]);}
const after=await P.evaluate(()=>localStorage.getItem('gcg-home-fast'));
T('cheating results never touched the all-time board',before===after);
// ranking: a cheating team never shows as winner
await P.evaluate(()=>{var s=JSON.parse(sessionStorage.getItem('gcg-home-setup'));s.gid='G6';s.step=4;sessionStorage.setItem('gcg-home-setup',JSON.stringify(s))});
await load(mk('G6','Honest',[['Zed',1700,9000,4]],70000));v=await view();
T('honest team is first even though the edited team claimed a faster time',/1\. Honest 01:10/.test(v),v.slice(0,160));
// tampering with the stored board
await P.evaluate(()=>{var f=JSON.parse(localStorage.getItem('gcg-home-fast'));f.Zed.b=100;localStorage.setItem('gcg-home-fast',JSON.stringify(f))});
await P.goto(U+Date.now());await sleep(1200);await P.evaluate(()=>{var s=JSON.parse(sessionStorage.getItem('gcg-home-setup')||'{}');s.step=4;sessionStorage.setItem('gcg-home-setup',JSON.stringify(s))});await P.reload();await sleep(1200);v=await view();
T('hand-edited stored score is dropped',!/Zed/.test(v.slice(v.indexOf('Fastest players'),v.indexOf('Add pasted'))),v.slice(v.indexOf('Fastest players'),v.indexOf('Add pasted')).slice(0,200));
console.log(out.join('\n'));console.log('errs',er);await b.close()})().catch(e=>{console.log('ERR',e.message.slice(0,300));process.exit(1)});
