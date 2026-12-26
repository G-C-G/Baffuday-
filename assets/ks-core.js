/* Know the bride: shared content and sealing. No names in here on purpose: names come from the link. */
(function(){
"use strict";
var KS={cv:1,
 items:[
  {s:"Photographer late",t:"The photographer is late or missing"},
  {s:"Timeline slips",t:"My own timeline slips behind"},
  {s:"Bridesmaid missing",t:"A bridesmaid is late or can't be found"},
  {s:"Food or drinks short",t:"Food or drinks run short"},
  {s:"Programme overruns",t:"The programme runs over"},
  {s:"Relative takes over",t:"A relative takes over or changes the plan"},
  {s:"Hair, makeup, outfit",t:"My hair, makeup or outfit has a problem"},
  {s:"No time to breathe",t:"I get no time to eat, sit or breathe"}],
 scenarios:[
  {t:"The photographer is late",d:"Portraits are due to start and the photographer has not arrived.",
   o:["Call them, sort it, and only tell her once there is a plan.","Tell her straight away so she decides.","A bridesmaid starts taking photos on a phone until they arrive.","Re-order the programme so nothing important happens before they arrive."]},
  {t:"The programme is an hour behind",d:"Everything is running late and guests are getting restless.",
   o:["Cut something from the programme without asking her.","Ask her what to cut.","Keep everything and let it run late.","Quietly speak to the MC and keep her out of it."]},
  {t:"A relative changes the plan in public",d:"An aunty or relative wants something different, in front of the guests.",
   o:["Smile, step in and redirect them.","Pull her aside and let her decide.","Say yes now and sort it out later.","Send the family spokesman or the MC to deal with it."]},
  {t:"The food runs short",d:"Guests are still arriving and the caterer says there may not be enough.",
   o:["Fix it quietly. Nobody tells her.","Tell her and let her decide.","Order more food immediately, whatever it costs.","Make sure she and the wedding party eat first."]},
  {t:"She is overwhelmed in the middle of the day",d:"She is tearful, tired or upset and the day is not over.",
   o:["Give her space and stay close by.","A hug, and a bridesmaid stays with her.","Take everything off her plate and send people away.","Make her laugh and lift the mood."]}],
 extra:"One thing you wish someone had done for you at a past wedding or big event",
 LET:"ABCDEFGH"
};
function b64(u8){var s="";for(var i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s);}
function unb64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function deriveKey(pass,salt,use){var enc=new TextEncoder();
  return crypto.subtle.importKey("raw",enc.encode(pass),"PBKDF2",false,["deriveKey"]).then(function(km){
    return crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:250000,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,[use]);});}
KS.clean=function(code){return String(code||"").replace(/\s+/g,"");};
KS.valid=function(code){return /^KS1\.[A-Za-z0-9+\/=]+\.[A-Za-z0-9+\/=]+\.[A-Za-z0-9+\/=]+$/.test(KS.clean(code));};
KS.seal=function(obj,pass){
  var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),enc=new TextEncoder();
  return deriveKey(pass,salt,"encrypt").then(function(k){return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},k,enc.encode(JSON.stringify(obj)));})
   .then(function(ct){return "KS1."+b64(salt)+"."+b64(iv)+"."+b64(new Uint8Array(ct));});};
KS.unseal=function(code,pass){
  var p=KS.clean(code).split(".");
  return deriveKey(pass,unb64(p[1]),"decrypt").then(function(k){return crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(p[2])},k,unb64(p[3]));})
   .then(function(pt){return JSON.parse(new TextDecoder().decode(pt));});};
window.KS=KS;
})();
