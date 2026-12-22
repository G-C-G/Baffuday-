const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));const B='http://localhost:8124/';
(async()=>{const b=await chromium.launch();const errs=[];const P=await (await b.newContext({viewport:{width:1100,height:1400}})).newPage();P.on('pageerror',e=>errs.push(e.message));
async function load(N,clusters){await P.goto(B+'kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto(B+'kin-host.html');
 const ppl=[];for(let i=0;i<N;i++){const c=i%clusters;ppl.push(['id'+i,'P'+i,'Ghana',c,c+4,''])}
 for(let i=ppl.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ppl[i],ppl[j]]=[ppl[j],ppl[i]]}
 await P.click('[data-a=pastebox]');await P.fill('#pst','KP1:'+Buffer.from(JSON.stringify(ppl)).toString('base64'));await P.click('[data-a=addpaste]');await sleep(200)}
await load(24,3);console.log('24:',(await P.locator('.hint',{hasText:'people onboarded'}).first().innerText()),'|',(await P.locator('button[data-a=pick]').allInnerTexts()).join(' / '),'| nt=',await P.inputValue('#nt'));
await P.click('[data-a=split]');await sleep(200);
const res=await P.evaluate(()=>S.draft.map(t=>t.m.length+':'+t.m.map(p=>p.t).join('')));console.log('24 split (size:thing idx):',JSON.stringify(res));
await load(25,5);console.log('25:',(await P.locator('button[data-a=pick]').allInnerTexts()).join(' / '));await P.click('button[data-a=pick]>>nth=0');await sleep(200);
console.log('25 best ->',JSON.stringify(await P.evaluate(()=>S.draft.map(t=>t.m.length+':'+[...new Set(t.m.map(p=>p.t))].join(',')))));
await load(23,4);await P.fill('#nt','4');await P.click('[data-a=split]');await sleep(200);console.log('23 into 4 sizes',JSON.stringify(await P.evaluate(()=>S.draft.map(t=>t.m.length))));
await P.click('[data-a=shuffle]');await sleep(200);console.log('shuffle sizes',JSON.stringify(await P.evaluate(()=>S.draft.map(t=>t.m.length))));
for(const N of [30,50,100]){await load(N,6);console.log(N,(await P.locator('button[data-a=pick]').allInnerTexts()).join(' / '))}
await P.screenshot({path:'/tmp/claude-0/s/844489681158/scratchpad/kin/sim.png'});console.log('errs',JSON.stringify(errs));await b.close()})()
