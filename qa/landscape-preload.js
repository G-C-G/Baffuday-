// Preload for the existing suites: node -r ./landscape-preload.js stoppose.js  (env VW, VH)
// Forces the viewport and records any text that would be cut off (or any page that scrolls) on projected game screens.
const pw=require('playwright');const VW=+process.env.VW||1920,VH=+process.env.VH||1080;const seen=new Map();
const INIT=`(()=>{const ok=el=>{const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity>0.05};
 function audit(){const b=document.body;if(!b)return;const scr=b.getAttribute('data-scr');if(!scr||scr==='setup'||b.hasAttribute('data-doc'))return;
  const W=innerWidth,H=innerHeight,out=[];const de=document.documentElement;
  if(de.scrollHeight>H+2)out.push('PAGE SCROLLS '+de.scrollHeight+'>'+H);
  document.querySelectorAll('#m *, #dock *, header *').forEach(el=>{if(!ok(el))return;let own='';el.childNodes.forEach(n=>{if(n.nodeType===3)own+=n.textContent});own=own.trim();if(!own&&el.tagName!=='BUTTON')return;const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return;
   if(r.bottom>H+2||r.right>W+2||r.left<-2||r.top<-2)out.push('CUT '+(own||el.tagName).slice(0,40)+' ['+Math.round(r.left)+','+Math.round(r.top)+','+Math.round(r.right)+','+Math.round(r.bottom)+']')});
  if(out.length)console.log('AUD '+JSON.stringify({u:location.pathname.split('/').pop(),scr,key:(document.getElementById('m')||{}).innerText?document.getElementById('m').innerText.slice(0,40):'',out:out.slice(0,4)}));}
 let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(audit,450)}).observe(document,{subtree:true,childList:true,attributes:true,characterData:true});})();`;
const wrap=b=>{const nc=b.newContext.bind(b),np=b.newPage.bind(b);
 const hook=p=>{p.on('console',m=>{const t=m.text();if(t.startsWith('AUD ')){try{const o=JSON.parse(t.slice(4));const k=o.u+'|'+o.key+'|'+o.out.join(',');if(!seen.has(k))seen.set(k,o)}catch(e){}}})};
 b.newContext=async(o={})=>{const c=await nc({...o,viewport:{width:VW,height:VH}});await c.addInitScript(INIT);const np2=c.newPage.bind(c);c.newPage=async(...a)=>{const p=await np2(...a);hook(p);return p};return c};
 b.newPage=async(o={})=>{const c=await b.newContext(o);const p=await c.newPage();return p};return b};
const L=pw.chromium.launch.bind(pw.chromium);pw.chromium.launch=async(...a)=>wrap(await L(...a));
process.on('exit',()=>{console.log('AUDIT '+VW+'x'+VH+': '+seen.size+' problem screen(s)');[...seen.values()].slice(0,40).forEach(o=>console.log('  '+o.u+' ['+o.scr+'] "'+o.key.replace(/\n/g,' ')+'" -> '+o.out.join(' ; ')))});
