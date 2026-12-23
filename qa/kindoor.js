const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/',B='http://localhost:8124/';
const NAMES=['Ama','Kofi','Zara','Tunde','Nia','Sam','Efua','Kwame','Lena','Jide','Abena','Yaw','Mia','Ife','Kojo','Ruth','Dan','Esi','Nana','Chloe','Femi','Aya','Ben','Joy','Kay'];
async function tablet(b,off,count){const ctx=await b.newContext({viewport:{width:820,height:1100}});const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));await P.goto(B+'kin-door.html');
for(let i=0;i<count;i++){await P.fill('#pn',NAMES[(i+off)%25]+(i>=25?i:''));{const L=[null,'United Kingdom','United States','Canada','Germany','Nigeria'][(i+off)%6];if(!L)await P.click('[data-loc=Ghana]');else{await P.click('[data-loc=other]');await P.selectOption('#cs',L)}}await P.click('[data-q="t"][data-v="'+(i%9)+'"]');await P.click('[data-q=g][data-v="1"]');await P.click('[data-q="g"][data-v="1"]');await P.click('[data-q="w"][data-v="'+((i*2)%9)+'"]');await P.click('#sv')}
await P.screenshot({path:D+'door_form.png'});await P.click('[data-a=codes]');await P.waitForSelector('#qr');
const out=[];let ok=true;for(let k=0;k<5;k++){const r=await P.evaluate(async()=>{if(!window.jsQR){const s=document.createElement('script');s.src='assets/jsqr.js';document.head.appendChild(s);await new Promise(r=>s.onload=r)}const c=document.getElementById('qr'),im=c.getContext('2d').getImageData(0,0,c.width,c.height),q=jsQR(im.data,im.width,im.height);return q&&q.data});if(!r){ok=false;break}out.push(r);if(!(await P.locator('[data-a=next]').count()))break;const before=await P.innerText('p');await P.click('[data-a=next]');if((await P.innerText('p'))==before)break}
const all=await P.evaluate(()=>allCode());await ctx.close();return{codes:out,all,errs,ok}}
(async()=>{const b=await chromium.launch();
const t1=await tablet(b,0,25),t2=await tablet(b,7,9);
console.log('tablet1: codes',t1.codes.length,'| tablet2:',t2.codes.length,'| errs',t1.errs.length+t2.errs.length);
const ctx=await b.newContext({viewport:{width:1280,height:900}});const H=await ctx.newPage();const errs=[];H.on('pageerror',e=>errs.push(e.message));await H.goto(B+'kin-host.html');
await H.click('[data-a=pastebox]');
for(const c of [...t1.codes,...t2.codes,t1.codes[0]]){await H.fill('#pst',c);await H.click('[data-a=addpaste]');await sleep(80)}
console.log('people after pasting (one repeated):',(await H.innerText('#ctl')).match(/\d+ people/)[0]);
await H.fill('#nt','3');await H.click('[data-a=split]');await sleep(200);
console.log('room:',(await H.innerText('#ctl')).match(/\d+ people\. [^\n]*/)[0]);console.log('teams:',(await H.innerText('#tl')).match(/\d+ people/g).join(', '));console.log('balance:',(await H.innerText('#bal')).slice(0,150));
await H.screenshot({path:D+'host_split.png',fullPage:true});
await H.click('[data-a=startshow]');await sleep(300);await H.click('text=Skip to theme 1');
// late arrivals during the game
const late=await tablet(b,3,2);if(!(await H.locator('#pst').isVisible()))await H.click('[data-a=pastebox]');
await H.fill('#pst',late.codes[0]);await H.click('[data-a=addpaste]');await sleep(150);
console.log('late add msg:',await H.innerText('#msg'));
console.log('rounds shown now:',(await H.innerText('.stage')).match(/\d+ rounds/)[0],'| errs',JSON.stringify(errs));await b.close()})()
