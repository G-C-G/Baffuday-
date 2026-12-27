const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const NIGHT={games:{
 'stop-and-pose':{title:'Stop and Pose',at:1,winners:['Zed'],board:[{n:'Zed',total:15,avg:5},{n:'Aba',total:12,avg:4},{n:'Bee',total:9,avg:3},{n:'Cee',total:3,avg:1}]},
 'agoo':{title:'Agoo',at:2,winners:['Zed','Aba','Bee'],board:[{n:'Team Gold (Zed, Aba, Bee)',total:10,m:['Zed','Aba','Bee']},{n:'Team Green (Cee, Dee, Eve)',total:6,m:['Cee','Dee','Eve']}]},
 'who-said-it':{title:'Who said it?',at:3,winners:[],board:[],solo:{n:'Zed',score:7,of:10}}}};
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1920,height:1080}})).newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/bridal-night.html?test');
const run=async(bride)=>{await P.evaluate(([n,br])=>{localStorage.clear();localStorage.setItem('gcg-night-v1',JSON.stringify(n));localStorage.setItem('gcg-night-intro-v1','1');if(br)localStorage.setItem('gcg-night-bride-v1',br)},[NIGHT,bride]);await P.reload();await sleep(300);
 return P.evaluate(()=>{const m=GCGF.compute(JSON.parse(localStorage.getItem('gcg-night-v1')));return {p:m.players.map(x=>x.name),g:m.done.map(d=>d.id),rec:m.recaps.map(r=>r.id+':'+r.winners.join('+')),h:m.honour,sl:GCGF.slides(m).map(s=>s.k)}})};
let M=await run('Zed');
T('the bride is not among the ranked players',!M.p.includes('Zed')&&M.p.length===5,JSON.stringify(M.p));
T('a game she plays alone is not counted at all',!M.g.includes('who-said-it'),JSON.stringify(M.g));
T('she is not named a game winner',M.rec.join('|')==='stop-and-pose:Aba|agoo:Aba+Bee',M.rec.join('|'));
T('she gets her own slide with all three results',M.h&&M.h.name==='Zed'&&M.h.lines.length===3&&/15 pts/.test(M.h.lines[0])&&/7 of 10/.test(M.h.lines[2]),JSON.stringify(M.h));
T('the slide list has the Guest of honour slide',M.sl.includes('Guest of honour'));
M=await run('');
T('with no bride set nothing is filtered',M.p.includes('Zed')&&!M.h&&!M.sl.includes('Guest of honour'));
await run('zed');
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
