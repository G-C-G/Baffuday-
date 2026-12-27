// The bride's form: one page per situation (rating + Real life + In an ideal world), changing her mind, never a blank page.
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const er=[];P.on('pageerror',e=>er.push(e.message));
await P.goto('http://localhost:8124/bride-file.html?test#n=Sarah');await sleep(400);
const D=()=>P.evaluate(()=>window.__bf.D());const txt=()=>P.evaluate(()=>document.body.innerText);
T('welcome page says there is no ranking',/No ranking/.test(await txt()));
await P.click('#nx');await sleep(100);
T('page 2 is situation 1 of 10',/Situation 1 of 10/i.test(await txt()));
T('the page counter counts the real pages (2 / 13)',/2 \/ 13/.test(await txt()));
T('one page holds the rating, a Real life block and an In an ideal world block',(await P.locator('.nm').count())===11&&(await P.locator('.bk.real').count())===1&&(await P.locator('.bk.ideal').count())===1);
const col=async s=>P.evaluate(s=>getComputedStyle(document.querySelector(s)).backgroundColor,s);
T('the two blocks are clearly different colours',(await col('.bk.real'))!==(await col('.bk.ideal')));
T('both blocks have the same number of options plus the write-your-own',(await P.locator('.bk.real .opt').count())===(await P.locator('.bk.ideal .opt').count()));
// rating can be changed
await P.locator('[data-r="3"]').click();await P.locator('[data-r="8"]').click();
T('she can change her rating',(await D()).rate[4]===8);
// pick, then change her mind
await P.locator('[data-q="0"][data-j="1"]').click();await P.locator('[data-q="0"][data-j="2"]').click();
T('she can change her real-life answer',(await D()).pick[0]===2);
T('and the other block is not affected',(await D()).pick[1]===null);
await P.locator('[data-q="1"][data-j="0"]').click();
T('continue unlocks when rated and both blocks are answered',!(await P.locator('#nx').isDisabled()));
await P.locator('[data-q="1"][data-j="-1"]').click();
T('choosing "write my own" locks continue until she writes it',await P.locator('#nx').isDisabled());
await P.fill('#ow1','my own idea');T('writing it unlocks continue',!(await P.locator('#nx').isDisabled()));
await P.locator('[data-q="1"][data-j="3"]').click();
T('switching back to a listed option works and keeps her earlier text safe',(await D()).pick[1]===3&&(await D()).own[1]==='my own idea');
await P.fill('#nt0','a note');await P.locator('[data-r="2"]').click();
T('a typed note survives tapping other buttons',(await D()).note[0]==='a note');
T('there is no where-does-this-matter question',(await P.locator('[data-d]').count())===0&&!/where does this matter/i.test(await txt()));
await P.click('#nx');await sleep(100);
T('next page is situation 2',/Situation 2 of 10/i.test(await txt()));
await P.click('#bk');await sleep(100);
T('Back returns with everything she chose still there',(await D()).rate[4]===2&&(await P.locator('.bk.real .opt.on').count())===1&&(await P.inputValue('#nt0'))==='a note');
await P.reload();await sleep(400);
T('a reload keeps her place and answers',/Situation 1 of 10/i.test(await txt())&&(await D()).pick[0]===2);
// stale or broken saved progress must never give a blank page
for(const [nm,st] of [['old saved progress (older version)',{step:1,rank:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],rate:[],pick:[],own:[],note:[],extra:'',name:'',code:''}],['saved step past the end',{v:3,step:40,rate:[],pick:[],own:[],note:[],day:[],extra:'',name:'',code:''}],['saved ratings that are nonsense',{v:3,step:1,rate:[99,-4,'x',null,3.5],pick:[],own:[],note:[],day:[],extra:'',name:'',code:''}],['saved data that is not an object','"x"']]){
  await P.evaluate(s=>localStorage.setItem('gcg-bf-v1',typeof s==='string'?s:JSON.stringify(s)),st);await P.reload();await sleep(400);
  T('not blank with '+nm,(await P.evaluate(()=>document.getElementById('m').innerText)).length>20);}
await P.evaluate(()=>localStorage.clear());await P.reload();await sleep(300);
T('no page errors',er.length===0,JSON.stringify(er));
console.log('pass '+ok+' fail '+bad);await b.close()})();
