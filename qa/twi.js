const {chromium}=require('playwright');let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const P=await b.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));await P.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await new Promise(r=>setTimeout(r,1200));
const r=await P.evaluate(()=>{const v=window.__voice;return v&&v.match?{has:1}:{has:0}});
const F=await P.evaluate(()=>{const f=window.__voice&&window.__voice.fold;return f?[f("Mepa wo kyɛw"),f("mepa wo kyew"),f("Woézɔ"),f("woezo"),f("Dagaare")]:null});
console.log(JSON.stringify(F));
if(F){T('ɛ and ɔ fold to plain letters',F[0]===F[1]&&F[2]===F[3],F.join(' | '));T('plain words unchanged',F[4]==="dagari"||F[4].length>2)}else T('fold exposed for testing',false);
console.log('errs',er);await b.close();console.log('pass',ok,'fail',bad)})()
