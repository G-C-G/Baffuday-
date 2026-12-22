const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,140)+']':''));c?ok++:bad++};
const b64=o=>Buffer.from(unescape(encodeURIComponent(JSON.stringify(o)))).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const A=await c.newPage();const er=[];A.on('pageerror',e=>er.push(e.message));
async function run(players,cy,who,n,generic){
  const cat0=generic?await (async()=>{await A.goto('http://localhost:8124/home.html?test&fresh&x='+Date.now());await sleep(900);return A.evaluate(()=>window.WA_ORDER[0][1])})():null;
  const cfg={cs:(cat0?[cat0]:[]).concat(['pack: Ghana','pack: Nigeria']),co:['Ghana','Nigeria'],ro:{},ag:{},cy,g:'x',t:'Lions',i:1,p:players,n:1,l:45,k:99,all:['Lions']};
  await A.goto('http://localhost:8124/home.html?test&fresh&d='+b64(cfg)+'&x='+Date.now());await sleep(1500);
  return A.evaluate(([who,n])=>{const S=window.__pass.S();const out=window.__pass.draw('Lions',who,{},n);const cat={};window.PASS_ORDER.forEach(x=>cat[x[0]]=x[1]);return {cy:S.cy,roster:S.roster,cats:out.map(x=>cat[x[0]]||'')}},[who,n]);}
const cnt=(r,k)=>r.cats.filter(x=>x==='Pack: '+k).length;
let r=await run(['Ama','Kofi','Ngozi'],{Ama:'Ghana',Kofi:'Ghana',Ngozi:'Nigeria'},'Ngozi',80);
T('config carries per-player country',r.cy&&r.cy.Ngozi==='Nigeria',JSON.stringify(r.cy));
T('Ngozi guessing: Ama and Kofi are Ghanaian, so no Nigeria cards',cnt(r,'Nigeria')===0&&cnt(r,'Ghana')>20,'ghana='+cnt(r,'Ghana')+' nigeria='+cnt(r,'Nigeria'));
r=await run(['Ama','Kofi','Ngozi'],{Ama:'Ghana',Kofi:'Ghana',Ngozi:'Nigeria'},'Ama',80);
T('Ama guessing: Ngozi can explain Nigeria, Kofi Ghana, so both appear',cnt(r,'Nigeria')>5&&cnt(r,'Ghana')>5,'ghana='+cnt(r,'Ghana')+' nigeria='+cnt(r,'Nigeria'));
r=await run(['Ama','Kofi'],{Ama:'Ghana',Kofi:'Ghana'},'Ama',60);
T('all-Ghana team never gets Nigeria cards',cnt(r,'Nigeria')===0&&cnt(r,'Ghana')>20,'ghana='+cnt(r,'Ghana')+' nigeria='+cnt(r,'Nigeria'));
r=await run(['Ama','Kofi'],{Ama:'Ghana'},'Ama',60);
T('a teammate who did not say a country can explain anything',cnt(r,'Nigeria')>5,'nigeria='+cnt(r,'Nigeria'));
r=await run(['Ama','Kofi'],{Ama:'Ghana',Kofi:'-'},'Ama',40,true);
T('"None of these" teammate explains nothing: Ama gets general cards, no country cards',cnt(r,'Nigeria')===0&&cnt(r,'Ghana')===0&&r.cats.length===40,'ghana='+cnt(r,'Ghana')+' nigeria='+cnt(r,'Nigeria')+' total='+r.cats.length);
r=await run(['Ama','Kofi'],{Ama:'Ghana',Kofi:'-'},'Ama',40);
T('only country cards in the deck and nobody can explain: still gives cards (last resort)',r.cats.length===40,'total='+r.cats.length);
r=await run(['Ama','Kofi','Ngozi'],{},'Ngozi',60);
T('no countries given: unchanged, both packs appear',cnt(r,'Nigeria')>5&&cnt(r,'Ghana')>5,'ghana='+cnt(r,'Ghana')+' nigeria='+cnt(r,'Nigeria'));
console.log('pass',ok,'fail',bad,'errs',er);await b.close()})()
