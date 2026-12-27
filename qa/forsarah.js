const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
const H='http://localhost:8124/bridal-night.html';
const NIGHT={games:{'stop-and-pose':{title:'Stop and Pose',at:1,winners:['B'],board:[{n:'B',total:12,avg:4},{n:'A',total:9,avg:3}]},'agoo':{title:'Agoo',at:2,winners:['A'],board:[{n:'Team Gold (A)',total:10,m:['A']},{n:'Team Green (B)',total:6,m:['B']}]}}};
(async()=>{const b=await chromium.launch();const P=await (await b.newContext({viewport:{width:1920,height:1080}})).newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.on('dialog',d=>d.accept());
await P.goto(H+'?test');await P.evaluate(n=>{localStorage.clear();localStorage.setItem('gcg-night-v1',JSON.stringify(n));localStorage.setItem('gcg-night-intro-v1','1')},NIGHT);await P.reload();await sleep(300);
const txt=()=>P.evaluate(()=>document.getElementById('ln').innerText);
await P.goto(H+'?test&final');await sleep(300);
for(let i=0;i<8&&!(await P.locator('#fl').count());i++){const b=P.locator('#fn');if(await b.count()){await b.click();await sleep(300);}else break;}
T('the awards screen offers "For Sarah"',(await P.locator('#fl').count())===1&&/For Sarah/i.test(await P.locator('#fl').textContent()));
await P.click('#fl');await sleep(300);
T('it opens with a "For Sarah" title',/For\s+Sarah/i.test(await txt()));
const seen=[];const bad2=[];
await sleep(1300);
for(let i=0;i<30;i++){
 const st=await P.evaluate(()=>{const l=document.getElementById('ln'),im=[...l.querySelectorAll('.clg img.pl')],de=document.documentElement,c=l.querySelector('.lcard').getBoundingClientRect();return {t:l.innerText.replace(/\n+/g,' | ').slice(0,200),n:im.length,loaded:im.every(x=>x.complete&&x.naturalWidth>0),inside:im.every(x=>{const r=x.getBoundingClientRect();const m=.025*innerWidth;return r.left>=-m&&r.top>=-m&&r.right<=innerWidth+m&&r.bottom<=innerHeight+m}),card:c.left>=0&&c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight,hit:(()=>{const R=im.map(x=>x.getBoundingClientRect()),A=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)),ar=a=>(a.right-a.left)*(a.bottom-a.top);let n=0;for(let i=0;i<R.length;i++){for(let j=i+1;j<R.length;j++)if(A(R[i],R[j])>.2*Math.min(ar(R[i]),ar(R[j])))n++;if(A(R[i],c)>.6*ar(R[i]))n++;}return n})(),sc:l.scrollHeight,ih:l.clientHeight,last:!!document.getElementById('lx')}});
 seen.push(st);if(st.sc>st.ih+1)bad2.push('scroll@'+i);if(!st.loaded||(st.n!==4&&st.n!==3))bad2.push('photos@'+i);if(!st.inside)bad2.push('photo-off@'+i);if(!st.card)bad2.push('card-off@'+i);if(st.hit)bad2.push('overlap@'+i);
 if(st.last)break;await P.click('#ln2');await sleep(120);}
const notes=seen.filter(s=>/A note for/i.test(s.t));
T('photos show on every slide and all load',seen.every(s=>s.n>=3&&s.loaded),seen.length+' slides');
T('all 9 photos appear somewhere in the sequence',seen.length===10,seen.length+' slides');
T('five notes show, in order, Hinda last',notes.length===5&&/Araba/i.test(notes[0].t)&&/Hinda/i.test(notes[4].t),notes.map(n=>n.t.slice(-12)).join(' / '));
T("Hinda's message is exact",/Wishing you the best success in marriage, a long beautiful life full of peace together in this life and the next!!/.test(notes[4].t));
T('it ends on a congratulations, with a way back to the night',/Congratulations,\s+Sarah & Dennis/.test(seen[seen.length-1].t)&&seen[seen.length-1].last);
T('photos and the message card stay on screen, nothing scrolls',bad2.length===0,bad2.join(','));
T('Wishes is not in it',!seen.some(s=>/Wishes/i.test(s.t)));
T('it ends on a congratulations, with a way back to the night',/Congratulations,\s+Sarah & Dennis/.test(seen[seen.length-1].t)&&seen[seen.length-1].last);
await P.keyboard.press('ArrowLeft');await sleep(150);T('left arrow goes back a slide',!(await P.locator('#lx').count()));
await P.keyboard.press('ArrowRight');await sleep(150);T('right arrow goes forward',(await P.locator('#lx').count())===1);
await P.click('#lx');await sleep(300);T('"Back to the night" returns to the night page',/The night so far/i.test(await P.evaluate(()=>document.getElementById('m').innerText)));
T('no page errors',er.length===0,er.join('|'));
console.log('pass',ok,'fail',bad);await b.close()})();
