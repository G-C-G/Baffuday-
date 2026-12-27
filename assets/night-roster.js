/* Bridal Night roster. The guest list is never stored in the site's code:
   the host opens bridal-night.html#n=Bride&p=A,B,C once and it stays on that device only. */
(function(){var K="gcg-night-roster-v1";
 /* Built in for the night, so nothing has to be typed or loaded. Tests skip it unless the page is opened with ?builtin. */
 var DEF={b:"Sarah",p:["Araba","Wishes","Lovemark","Eugenia","Fidaus","Hinda"]},NODEF=/[?&]test\b/.test(location.search)&&!/[?&]builtin\b/.test(location.search);
 function parse(h){var o={},m=/^#(.+)$/.exec(h||"");if(!m)return null;m[1].split("&").forEach(function(kv){var i=kv.indexOf("=");if(i>0)o[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1).replace(/\+/g," "));});return o;}
 function uniq(a){var s={},out=[];a.forEach(function(x){x=String(x).trim();var k=x.toLowerCase();if(x&&!s[k]){s[k]=1;out.push(x);}});return out;}
 window.GCGR={
  parse:parse,
  save:function(o){var b=(o.n||"").trim().slice(0,40),p=uniq((o.p||"").split(",")).filter(function(x){return x.toLowerCase()!==b.toLowerCase();}).slice(0,20);
    try{if(p.length)localStorage.setItem(K,JSON.stringify({b:b,p:p}));}catch(e){}},
  get:function(){var r=null;try{r=JSON.parse(localStorage.getItem(K));}catch(e){}return r&&r.p&&r.p.length?r:(NODEF?null:DEF);},
  /* opts.all: include the bride, first. opts.bride: also fill the bride field. Fills only empty fields. */
  fill:function(S,opts){var r=this.get();if(!r||!r.p||!r.p.length||!S||!S.cfg)return;opts=opts||{};
   if(!String(S.cfg.names||"").trim())S.cfg.names=((opts.all&&r.b)?[r.b]:[]).concat(r.p).join("\n");
   if(opts.bride&&r.b&&(!S.cfg.bride||S.cfg.bride==="the bride"))S.cfg.bride=r.b;}
 };})();
