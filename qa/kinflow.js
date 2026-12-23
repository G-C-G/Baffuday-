const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const D='/tmp/claude-0/s/844489681158/scratchpad/kin/',B='http://localhost:8124/';
async function captain(b,name,people){const ctx=await b.newContext({viewport:{width:390,height:844}});const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto(B+'kin-team.html');await P.fill('#tn',name);for(let i=6;i>people;i--)await P.click('[data-a=dec]');await P.click('[data-a=begin]');
for(let i=0;i<people;i++){console.log('person',i,'of',p);await P.fill('#pn',['Ama','Kofi','Zara','Tunde','Nia','Sam'][i]);await P.click('[data-q="b"][data-v="'+(i%6)+'"]');await P.click('[data-q="t"][data-v="'+(i%9)+'"]');await P.click('[data-q=g][data-v="1"]');await P.click('[data-q="g"][data-v="1"]');await P.click('[data-q="w"][data-v="'+(i%9)+'"]');await P.click('#nx');}
await P.waitForSelector('#qr');await P.screenshot({path:D+'cap_'+name[0]+'.png'});
const r=await P.evaluate(async()=>{const s=document.createElement('script');s.src='assets/jsqr.js';document.head.appendChild(s);await new Promise(r=>s.onload=r);const c=document.getElementById('qr'),im=c.getContext('2d').getImageData(0,0,c.width,c.height),q=jsQR(im.data,im.width,im.height);return{same:q&&q.data===code(),len:code().length}});
await ctx.close();return {code:await P.evaluate(()=>code()).catch(()=>null),r,errs}}
(async()=>{const b=await chromium.launch();
const a=await (async()=>{const ctx=await b.newContext({viewport:{width:390,height:844}});const P=await ctx.newPage();return null})();
const codes=[];const res=[];
for(const [n,p] of [['Jollof Jammers',6],['Kenkey Kings',4]]){const ctx=await b.newContext({viewport:{width:390,height:844}});const P=await ctx.newPage();const errs=[];P.on('pageerror',e=>errs.push(e.message));
await P.goto(B+'kin-team.html');await P.fill('#tn',n);for(let i=6;i>p;i--)await P.click('[data-a=dec]');await P.click('[data-a=begin]');
for(let i=0;i<p;i++){console.log('person',i,'of',p);await P.fill('#pn',['Ama','Kofi','Zara','Tunde','Nia','Sam'][i]);await P.click('[data-q="b"][data-v="'+(i%6)+'"]');await P.click('[data-q="t"][data-v="'+(i%9)+'"]');await P.click('[data-q=g][data-v="1"]');await P.click('[data-q="g"][data-v="1"]');await P.click('[data-q="w"][data-v="'+(i%9)+'"]');await P.click('#nx');}
await P.waitForSelector('#qr');await P.screenshot({path:D+'cap_'+n[0]+'.png'});
const r=await P.evaluate(async()=>{const s=document.createElement('script');s.src='assets/jsqr.js';document.head.appendChild(s);await new Promise(r=>s.onload=r);const c=document.getElementById('qr'),im=c.getContext('2d').getImageData(0,0,c.width,c.height),q=jsQR(im.data,im.width,im.height);return{decodes:!!q&&q.data===code(),len:code().length}});
codes.push(await P.evaluate(()=>code()));res.push([n,r,errs.length]);await ctx.close()}
console.log('captain pages:',JSON.stringify(res));
const ctx=await b.newContext({viewport:{width:1280,height:720}});const H=await ctx.newPage();const errs=[];H.on('pageerror',e=>errs.push(e.message));
await H.goto(B+'kin-host.html');
await H.click('[data-a=pastebox]');await H.fill('#pst',codes.join('\n'));await H.click('[data-a=addpaste]');await sleep(200);
console.log('host teams:',(await H.innerText('#tl')).replace(/\n+/g,' | '));console.log('room:',(await H.innerText('#ctl')).match(/Now: [^\n]*/)[0]);
await H.screenshot({path:D+'host_setup.png'});
await H.click('[data-a=startshow]');await sleep(300);await H.click('text=Skip to theme 1');await H.click('text=Start theme 1');await sleep(200);
await H.screenshot({path:D+'host_ready.png'});
// copy-all roundtrip
const ctx2=await b.newContext({viewport:{width:1280,height:720}});const H2=await ctx2.newPage();await H2.goto(B+'kin-host.html');
const all=await H.evaluate(()=>allCode());await H2.click('[data-a=pastebox]');await H2.fill('#pst',all);await H2.click('[data-a=addpaste]');await sleep(200);
console.log('roundtrip teams:',(await H2.innerText('#tl')).replace(/\n+/g,' | ').slice(0,80),'| errs',JSON.stringify(errs));await b.close()})()
