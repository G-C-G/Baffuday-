const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,200)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();
for(const [name,vw,vh] of [['tablet upright',768,1024],['tablet sideways',1024,768]]){
 const P=await (await b.newContext({viewport:{width:vw,height:vh}})).newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
 await P.goto('http://localhost:8124/kin-door.html?nointro');await P.evaluate(()=>localStorage.clear());await P.goto('http://localhost:8124/kin-door.html?nointro');await sleep(250);
 await P.fill('#pn','Orient '+vw);await P.click('[data-loc=Ghana]');for(const q of ['t','g','w'])await P.click('[data-q='+q+'][data-v="1"]');
 const m=await P.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,sv:!document.getElementById('sv').disabled}));
 T(name+': no sideways scrolling and Save is available',m.sw<=m.cw+1&&m.sv,JSON.stringify(m));
 await P.click('#sv');await sleep(250);const n=await P.evaluate(()=>JSON.parse(localStorage.getItem('kinDoor')).p.length);
 T(name+': saves the guest',n===1,n);T(name+': no JavaScript errors',errs.length===0,errs.join(' | '));
 await P.screenshot({path:'/tmp/claude-0/s/844489681158/scratchpad/orient_'+vw+'.png'})}
console.log('pass',ok,'fail',bad);await b.close()})();
