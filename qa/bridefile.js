// The bride's form: changing her mind while ranking (remove, undo, arrows, drag).
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:1500},hasTouch:false});const P=await c.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));
const rank=()=>P.evaluate(()=>window.__bf.D().rank.slice());
await P.goto('http://localhost:8124/bride-file.html?test');await P.evaluate(()=>localStorage.clear());await P.reload();await sleep(300);
await P.click('#nx');await sleep(100);
for(const i of [3,1,0,2])await P.locator('[data-i="'+i+'"]').click();
T('tapping places items in order',JSON.stringify(await rank())==='[3,1,0,2]');
await P.locator('[data-rm="1"]').click();
T('the cross takes one out of the middle and closes the gap',JSON.stringify(await rank())==='[3,0,2]'&&(await P.locator('[data-i="1"]').count())===1);
await P.locator('[data-i="1"]').click();
T('a removed item can be placed again',JSON.stringify(await rank())==='[3,0,2,1]');
await P.locator('[data-up="3"]').click();
T('the up arrow moves one place up',JSON.stringify(await rank())==='[3,0,1,2]');
await P.locator('[data-dn="0"]').click();
T('the down arrow moves one place down',JSON.stringify(await rank())==='[0,3,1,2]');
T('the first row cannot move up and the last cannot move down',await P.locator('[data-up="0"]').isDisabled()&&await P.locator('[data-dn="3"]').isDisabled());
await P.click('#ud');T('undo last still works',JSON.stringify(await rank())==='[0,3,1]');
await P.locator('[data-i="2"]').click();await P.locator('[data-i="4"]').click();
// drag the last row to the top
const h=P.locator('[data-h="4"]');const hb=await h.boundingBox();const tb=await P.locator('[data-h="0"]').boundingBox();
await P.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await P.mouse.down();await P.mouse.move(hb.x+hb.width/2,(hb.y+tb.y)/2,{steps:5});await P.mouse.move(tb.x+tb.width/2,tb.y-10,{steps:8});await P.mouse.up();await sleep(150);
T('dragging a row to the top works',JSON.stringify(await rank())==='[4,0,3,1,2]',JSON.stringify(await rank()));
// drag the top row to the bottom
const h0=await P.locator('[data-h="0"]').boundingBox(),h4=await P.locator('[data-h="4"]').boundingBox();
await P.mouse.move(h0.x+h0.width/2,h0.y+h0.height/2);await P.mouse.down();await P.mouse.move(h0.x+h0.width/2,(h0.y+h4.y)/2,{steps:6});await P.mouse.move(h4.x+h4.width/2,h4.y+h4.height+10,{steps:8});await P.mouse.up();await sleep(150);
T('dragging a row to the bottom works',JSON.stringify(await rank())==='[0,3,1,2,4]',JSON.stringify(await rank()));
T('continue stays locked until all 10 are placed',await P.locator('#nx').isDisabled());
for(const i of [5,6,7,8,9])await P.locator('[data-i="'+i+'"]').click();
T('continue unlocks with all 10',!(await P.locator('#nx').isDisabled()));
await P.reload();await sleep(300);
T('her order survives a reload',JSON.stringify(await rank())==='[0,3,1,2,4,5,6,7,8,9]');
T('no page errors',er.length===0,JSON.stringify(er));
// stale or broken saved progress on her phone must never give a blank page
for(const [nm,st] of [['old saved progress with out-of-range answers',{step:1,rank:[0,1,2,3,4,5,6,7,8,9,10,11,12,13],rate:[],pick:[],own:[],note:[],extra:'',name:'',code:''}],['saved step past the end',{v:2,step:40,rank:[],rate:[],pick:[],own:[],note:[],day:[],extra:'',name:'',code:''}],['saved data that is not an object','"x"']]){
  await P.evaluate(s=>localStorage.setItem('gcg-bf-v1',typeof s==='string'?s:JSON.stringify(s)),st);await P.reload();await sleep(400);
  T('not blank with '+nm,(await P.evaluate(()=>document.getElementById('m').innerText)).length>20);}
await P.evaluate(()=>localStorage.clear());await P.reload();await sleep(300);
console.log('pass '+ok+' fail '+bad);await b.close()})();
