const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const H='http://localhost:8124/bridal-night.html';
const NIGHT={games:{
 'stop-and-pose':{title:'Stop and Pose',at:1,winners:['B'],board:[{n:'B',total:12,avg:4},{n:'A',total:9,avg:3},{n:'C',total:9,avg:3},{n:'D',total:3,avg:1}]},
 'agoo':{title:'Agoo',at:2,winners:['A','D'],board:[{n:'Team Gold (A, D)',total:10,m:['A','D']},{n:'Team Green (B, C)',total:6,m:['B','C']}]},
 'who-said-it':{title:'Who said it?',at:3,winners:['A'],board:[{n:'A',total:5},{n:'  b ',total:4},{n:'C',total:2},{n:'D',total:0}]}}};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080},acceptDownloads:true});const P=await ctx.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.on('dialog',d=>d.accept());
await P.goto(H+'?test');await P.evaluate(()=>localStorage.clear());await P.reload();await sleep(300);
T('no final button before any game is finished',(await P.locator('#fr').count())===0);
await P.evaluate(n=>{localStorage.setItem('gcg-night-v1',JSON.stringify(n));localStorage.setItem('gcg-night-intro-v1','1')},NIGHT);await P.reload();await sleep(300);
T('the night page offers the final results',(await P.locator('#fr').count())===1);
const M=await P.evaluate(()=>{const m=GCGF.compute(JSON.parse(localStorage.getItem('gcg-night-v1')));return {p:m.players.map(x=>[x.name,x.pts,x.rank]),g:m.groups.map(g=>g.names.join('+')+':'+g.pts),n:m.night.map(a=>a.t+'='+a.names.join('+')),aw:Object.fromEntries(Object.entries(m.awards).map(([k,v])=>[k,v.map(a=>a.t)]))}});
T('placing points add up across games (A 11, B 9, C 7, D 6)',JSON.stringify(M.p)===JSON.stringify([['A',11,1],['B',9,2],['C',7,3],['D',6,4]]),JSON.stringify(M.p));
T('names match across games ignoring case and spaces',M.p.length===4);
T('agoo team members are placed as individuals',M.p.find(x=>x[0]==='D')[1]===6);
T('ties share a place (A and C both 2nd in Stop and Pose)',await P.evaluate(()=>{const m=GCGF.compute(JSON.parse(localStorage.getItem('gcg-night-v1')));const pl=m.players;return pl.find(x=>x.name==='A').places['stop-and-pose']===2&&pl.find(x=>x.name==='C').places['stop-and-pose']===2&&pl.find(x=>x.name==='D').places['stop-and-pose']===4}));
T('night awards are worked out',['Most Games Won=A','So Close=A+B+C','Steady Hands=A+C','Wild Card=D'].every(x=>M.n.includes(x)),JSON.stringify(M.n));
T('everybody has at least one award',Object.values(M.aw).every(a=>a.length>=1),JSON.stringify(M.aw));
// the sequence
await P.goto(H+'?test&final');await sleep(300);
const txt=()=>P.evaluate(()=>document.getElementById('ln').innerText);
T('?final opens on the intro',/final results/i.test(await txt())&&/countdown/i.test(await txt()));
await P.click('#fn');await sleep(100);let t=await txt();
T('first comes the second runner-up, and only them',/second runner-up/i.test(t)&&/\bC\b/.test(t)&&!/\bA\b/.test(t.replace(/Second runner-up/i,'')),t.replace(/\n/g,'|'));
await P.click('#fn');await sleep(100);t=await txt();
T('then the runner-up',/runner-up/i.test(t)&&!/second/i.test(t)&&/\bB\b/.test(t));
const r0=await P.evaluate(()=>window.GCGS.runs);
await P.click('#fn');await sleep(700);t=await txt();
T('a drumroll plays before the winner',await P.evaluate(()=>window.GCGS.runs)===r0+1);
T('then the winner is shown',/the winner/i.test(t)&&/\bA\b/.test(t)&&/11 points/.test(t));
await P.click('#fb');await sleep(100);T('Back from the winner goes to the runner-up without another drumroll',/runner-up/i.test(await txt())&&await P.evaluate(()=>window.GCGS.runs)===r0+1);
await P.click('#fn');await sleep(700);await P.click('#fn');await sleep(150);t=await txt();
const rows=await P.locator('#ln .bd tr').allInnerTexts();T('the board lists everyone, one row each, best first',rows.length===5&&['A','B','C','D'].every((n,i)=>rows[i+1].split('\t')[1]===n),JSON.stringify(rows));
T('the board has a column per game',/points/i.test(t)&&/stop and pose/i.test(t)&&/agoo/i.test(t)&&/who said it/i.test(t));
T('the board shows places per game',/1st/.test(t)&&/2nd/.test(t)&&/4th/.test(t));
await P.click('#fn');await sleep(500);
T('the awards deck shows a slide and a count',(await P.locator('#cv canvas').count())===1&&/1 of 13/.test(await P.locator('#cn').innerText()),await P.locator('#cn').innerText());
await P.click('#nx2');await P.click('#nx2');await sleep(300);T('next slide moves on',/3 of 13/.test(await P.locator('#cn').innerText()));
const [dl]=await Promise.all([P.waitForEvent('download'),P.click('#sv')]);
T('Save this image downloads a PNG',/^bridal-night-3-.*\.png$/.test(dl.suggestedFilename()),dl.suggestedFilename());
let n=0;P.on('download',()=>n++);await P.click('#sa');await sleep(13*450+600);
T('Save all images downloads one file per slide',n===13,n);
await P.evaluate(()=>{window.print=function(){window.__printed=true}});await P.click('#pf');await sleep(700);
T('Print or PDF fills one page per slide',await P.evaluate(()=>window.__printed===true&&document.querySelectorAll('#pr img').length===13));
T('every player has a card with their awards',await P.evaluate(()=>{const m=GCGF.compute(JSON.parse(localStorage.getItem('gcg-night-v1')));const s=GCGF.slides(m);return m.players.every(p=>s.some(x=>x.k==='Award winner'&&x.t===p.name&&x.lines.length>=1))}));
await P.click('#fd');await sleep(200);T('Back to the night closes it',await P.evaluate(()=>getComputedStyle(document.getElementById('ln')).display==='none'));
await P.evaluate(()=>{window.__bn.finale(4)});await sleep(200);await P.screenshot({path:'/tmp/claude-0/s/844489681158/scratchpad/fin_board.png'});
// no results at all
await P.evaluate(()=>localStorage.removeItem('gcg-night-v1'));await P.goto(H+'?test&final');await sleep(300);T('with no results it says so instead of breaking',/no results/i.test(await txt()));
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
