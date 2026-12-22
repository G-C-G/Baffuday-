// Walks every screen at several phone sizes, in the worst case (max picks, Other boxes open, long text),
// and fails if anything needs scrolling or is cut off.
const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let bad=0,screens=0;
(async()=>{const b=await chromium.launch();
for(const [w,h] of [[390,844],[390,690],[375,667],[360,600]]){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const P=await c.newPage();P.setDefaultTimeout(3000);
 await P.goto(''+(process.env.BASE||'http://localhost:8124/')+'game-brief.html?x='+Date.now());await sleep(500);
 const chk=async(tag)=>{await sleep(520);screens++;
  const r=await P.evaluate(()=>{const a=document.getElementById('app');const kids=[...a.querySelectorAll('*')].filter(e=>e.offsetParent!==null||e.tagName==='BODY');const ab=a.getBoundingClientRect();
   let cut=0;kids.forEach(e=>{const b=e.getBoundingClientRect();if(b.height&&(b.bottom>ab.bottom+1||b.right>ab.right+1))cut++});
   return {appOver:a.scrollHeight-a.clientHeight,pageOver:document.documentElement.scrollHeight-innerHeight,cut,ta:!!a.querySelector('textarea')}});
  if(r.appOver>1||r.pageOver>1||r.cut){bad++;console.log('FAIL',w+'x'+h,tag,JSON.stringify(r))}};
 await chk('intro');await P.fill('#ev','Kinch Friday Mixer Night Out');await P.click('.btn');
 for(let i=1;i<=17;i++){
  await sleep(450);
  // worst case: open every Other box and fill it, pick the first options up to the cap
  while(await P.locator('.more').count()){await P.locator('.more').first().click()}
  for(const inp of await P.locator('.oth input').all()){await inp.fill('A fairly long answer typed by someone')}
  const opts=P.locator('.opt');const n=await opts.count();const isOne=await P.locator('.btn.ghost').count();
  if(!isOne)for(let k=0;k<Math.min(3,n);k++)await opts.nth(k).click();
  const ta=P.locator('textarea');if(await ta.count())await ta.fill('Long note. '.repeat(120));
  await chk('step'+i);
  if(isOne&&n){await opts.first().click()}else{await P.locator('.btn',{hasText:/Next|Skip|Finish/}).first().click()}
 }
 await chk('done');await c.close();
}
console.log('screens checked',screens,'fail',bad);await b.close()})()
