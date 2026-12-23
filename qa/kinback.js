const {chromium}=require('playwright');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,bad=0;const T=(n,c,x)=>{console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?'  ['+String(x).slice(0,200)+']':''));c?ok++:bad++};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:720}});
const H=await ctx.newPage();await H.goto('http://localhost:8124/kin-host.html');await H.evaluate(()=>localStorage.clear());await H.goto('http://localhost:8124/kin-host.html');await sleep(300);
// 1. the TV window: opened from the host page, back link closes it and leaves the host page open
const [V]=await Promise.all([ctx.waitForEvent('page'),H.evaluate(()=>openTV())]);await sleep(500);
T('TV window shows a Back to host page link before the game starts',await V.evaluate(()=>!!document.getElementById('bk')));
T('TV waiting page has no Gold Coast logo',await V.evaluate(()=>![...document.querySelectorAll('.stage img')].some(i=>/Gold Coast/i.test(i.alt))));
await V.screenshot({path:'/tmp/claude-0/s/844489681158/scratchpad/setup.png'});
await V.click('#bk');await sleep(900);
T('clicking it closes the TV window',V.isClosed());T('the host page is still there',/Host screen/.test(await H.evaluate(()=>document.body.innerText)));
// 2. the TV page opened on its own (no opener): the link goes to the host page
const V2=await ctx.newPage();await V2.goto('http://localhost:8124/kin-host.html?tv');await sleep(400);
await V2.click('#bk');await sleep(700);
T('with no host window, the link opens the host page',!/[?&]tv/.test(V2.url())&&/Host screen/.test(await V2.evaluate(()=>document.body.innerText)),V2.url());
console.log('pass',ok,'fail',bad);await b.close()})();
