const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,300)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));P.on('dialog',d=>d.accept());
await P.goto('http://localhost:8124/kin-host.html');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-host.html');await sleep(300);
const r=await P.evaluate(()=>{
 const ppl=[];for(let i=0;i<24;i++)ppl.push({id:'p'+i,n:'Guest'+i,b:'Ghana',t:i%13,w:i%12,h:'',k:'',g:i%5,pl:0});
 S.pool=ppl;S.roll=1;S.mode='solo';S.per=1;S.size=10;S.rounds=0;
 for(let i=0;i<12;i++)S.pool[i].pd=1;           // 12 already played (old players)
 const rows=[];
 for(let i=0;i<3;i++)rows.push(['p'+i,'Guest'+i,'Ghana',1,1,'','',1]);            // same ids again
 rows.push(['n1','guest13','Ghana',1,1,'','',1]);rows.push(['n2','GUEST 14','Ghana',1,1,'','',1]); // same people, new ids
 for(let i=0;i<4;i++)rows.push(['f'+i,'Fresh'+i,'Ghana',1,1,'','',1]);             // really new
 const R=importText('KP1:'+b64(JSON.stringify(rows)));
 return{dup:R.dup,added:R.added.length,dbl:S.pool.filter(x=>x.dp).map(x=>x.n),pool:S.pool.length,html:''}});
T('old ids are ignored, not added again',r.dup===3,r.dup);
T('two people who registered again under a new id are tagged as doubles',r.dbl.join()==='guest13,GUEST 14',r.dbl.join());
T('pool is 24 + 4 new + 2 doubles',r.pool===30,r.pool);
const t1=await P.evaluate(()=>{const d=drawTeam();return d.map(x=>x.n+(x.pd>0?'*played':'')+(x.dp?'*dbl':''))});
T('first team is 10 people who have not played and are not doubles',t1.length===10&&!t1.some(n=>/\*/.test(n)),t1.join(','));
const t2=await P.evaluate(()=>{const first=drawTeam();S.teams=[{name:'Team 1',m:first,sc:[0]}];S.si=1;const d2=drawTeam();return{fresh:waiting().length,names:d2.map(x=>x.n+(x.pd>0?'*played':'')+(x.dp?'*dbl':'')+(x.cp?'*cp':''))}});
T('second team: the 6 fresh people are used first, then only people who played before (no doubles while others exist)',t2.names.length===10&&t2.names.filter(n=>/\*played/.test(n)).length===4&&!t2.names.some(n=>/\*dbl/.test(n)),JSON.stringify(t2));
const t3=await P.evaluate(()=>{const used=drawTeam();S.teams.push({name:'Team 2',m:used,sc:[0]});S.si=2;const d3=drawTeam();return d3.map(x=>x.n+(x.pd>0?'*played':'')+(x.dp?'*dbl':''))});
T('third team: played people again before the doubles',t3.length===10&&t3.filter(n=>/\*dbl/.test(n)).length===2&&t3.filter(n=>/\*dbl/.test(n)).length===2&&t3.slice(-2).every(n=>/\*dbl/.test(n)),t3.join(','));
T('the Not played list shows a Doubles column',await P.evaluate(()=>/Doubles/.test(threeHtml())&&/\(double\)/.test(threeHtml())));
T('no JavaScript errors',errs.length===0,errs.join('|'));
console.log('pass',ok,'fail',bad);await b.close()})();
