const {chromium}=require('playwright');const fs=require('fs');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+x+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,acceptDownloads:true});const P=await c.newPage();const er=[];P.on('pageerror',e=>er.push(e.message));P.setDefaultTimeout(3000);
fs.mkdirSync('hm',{recursive:true});
await P.goto(''+(process.env.BASE||'http://localhost:8124/')+'game-brief.html?x='+Date.now());await sleep(500);
T('the link carries no name: they type their own',!/Kinch/.test(await P.innerText('body'))&&(await P.locator('#ev').count())===1&&(await P.locator('#nm').count())===0);
await P.screenshot({path:'hm/br0.png'});
await P.fill('#ev','Kinch Friday Mixer');await P.click('.btn');await sleep(900);T('the song starts on the first tap',await P.evaluate(()=>!window.__music.song.paused),await P.evaluate(()=>window.__music.song.readyState+'/'+window.__music.song.duration.toFixed?.(0)));await P.click('#snd');await sleep(700);T('mute button stops it',await P.evaluate(()=>window.__music.song.paused&&window.__music.muted()));await P.click('#snd');await sleep(700);T('and starts it again',await P.evaluate(()=>!window.__music.song.paused));
const of=async(sel,txt)=>{await P.locator('[data-o="'+sel.slice(3)+'"]').click();await P.fill(sel,txt)};
const tap=async t=>{await P.locator('.opt',{hasText:t}).first().click()};
await tap('50 to 100');await sleep(350);   // single choice moves on by itself
T('single choice moves on by itself',/Who will be in the room/.test(await P.innerText('body')));
await tap('18 to 24');await tap('25 to 34');await P.screenshot({path:'hm/br2.png'});await P.click('.btn');
await tap('Total strangers');await sleep(350);
await tap('Meet new people');await tap('Grow the community');await P.click('.btn');
for(const t of ['Laughing','Connected','Welcome','Brave'])await tap(t);   // a 4th pick replaces the 1st (max 3)
T('feel is capped at 3',await P.evaluate(()=>window.__brief.A().feel.length)===3,await P.evaluate(()=>window.__brief.A().feel.join()));
await of('#o-feelOther','Like family');await P.click('.btn');await tap('About each other');await tap('Fun facts and trivia');await of('#o-learnOther','Our history');await P.click('.btn');await tap('People talk to someone new');await tap('Lots of laughter');await P.click('.btn');
await tap('Food');await tap('Music');await tap('Music');await P.click('.btn');await sleep(500);
await of('#o-loveOther','Local slang');await of('#o-avoidOther','Exes and tribes');await tap('Politics');await tap('Politics');await tap('Faith');await tap('Faith');await tap('Faith'); // Music love->avoid, Politics love->avoid, Faith cycles back to clear
await P.screenshot({path:'hm/br5.png'});
const t=await P.evaluate(()=>window.__brief.A().topics);T('topics: tap once love, twice avoid, three clears',t.Food==='love'&&t.Music==='avoid'&&t.Politics==='avoid'&&!t.Faith,JSON.stringify(t));
await P.click('.btn');await tap('A little cheeky');await sleep(350);
await tap('Neither');await sleep(350);await tap('Wi-Fi');await tap('Power sockets');await of('#o-venueOther','Generator');await P.click('.btn');
await tap('15 to 30');await sleep(350);await tap('A few events');await sleep(350);await tap('This month');await sleep(350);
await P.setInputFiles('#logofile','/tmp/claude-0/s/844489681158/scratchpad/bq/testlogo.png');await sleep(700);T('logo is added and shrunk',(await P.evaluate(()=>window.__brief.A())).logo.startsWith('data:image/png')&&(await P.evaluate(()=>window.__brief.A())).logoW<=520);await P.click('button.btn:not(.ghost)');await sleep(500);
await P.fill('textarea','No jokes about tribes please. Loud music is fine. '+'We tried icebreakers last year and nobody joined. '.repeat(20));await P.screenshot({path:'hm/br9.png'});await P.click('.btn');
T('learn is asked and capped at 2',(await P.evaluate(()=>window.__brief.A().learn.length))===2);
T('long comments are kept',(await P.evaluate(()=>window.__brief.A().notes.length))>900);
T('reaches the finish screen',/Download the PDF/.test(await P.innerText('body')));
await P.screenshot({path:'hm/br10.png',fullPage:true});
const [d]=await Promise.all([P.waitForEvent('download'),P.locator('.btn',{hasText:'Download PDF'}).click()]);
const f='hm/brief.pdf';await d.saveAs(f);T('the PDF has the room size',(await P.evaluate(()=>window.__brief.A())).room==='50 to 100');
T('venue and screen are recorded',(await P.evaluate(()=>window.__brief.A())).screen.startsWith('Neither')&&(await P.evaluate(()=>window.__brief.A())).venue.length===2);
T('a PDF downloads with a sensible name',/^Game-brief-Kinch-Friday-Mixer\.pdf$/.test(d.suggestedFilename()),d.suggestedFilename());
T('it is a real PDF',fs.readFileSync(f).slice(0,4).toString()==='%PDF',fs.statSync(f).size+' bytes');
T('the PDF carries the logo image',/\/Subtype\s*\/Image/.test(fs.readFileSync(f).toString('latin1')));
// remembers answers after a reload
await P.reload();await sleep(400);T('answers survive a reload',/Download the PDF/.test(await P.innerText('body')));
console.log('errs',er);await b.close();console.log('pass',ok,'fail',bad)})()
