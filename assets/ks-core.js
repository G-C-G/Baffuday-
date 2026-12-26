/* Know the bride: shared content and sealing. No names in here on purpose: names come from the link. */
(function(){
"use strict";
var KS={cv:2,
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
  {t:"Auntie has hijacked the microphone",d:"Auntie was meant to give a two-minute speech. She is now explaining the history of the family, her childhood, and how she helped raise the bride.",
   r:["Ask the MC to politely wrap up the speech.","Find a natural moment to move the programme along.","Have someone discreetly speak to the family representative.","Let her finish, then adjust the programme."],
   f:["Stage a full bridesmaid rescue mission for the microphone.","Send another auntie to challenge her for microphone supremacy.","Announce that Auntie's microphone licence has expired.","Have the DJ play her exit music while two bridesmaids escort the microphone offstage."]},
  {t:"The marriage-list envelope has disappeared",d:"The envelope containing something important for the ceremony cannot be found. Both families are waiting.",
   r:["Check with the person responsible for keeping it.","Quietly retrace where it was last seen.","Inform the appropriate family representative and agree on a solution.","Check whether a backup arrangement exists."],
   f:["Announce that the envelope has been kidnapped and negotiations have begun.","Put the entire bridal party under investigation.","Set up a full crime scene with yellow tape around the last known location.","Offer a reward, a plate of jollof and lifetime bragging rights for its return."]},
  {t:"The photographer is late",d:"The photographer is nowhere to be found, and the planned photo schedule is falling apart.",
   r:["Call the photographer and confirm their arrival time.","Ask the second photographer or another vendor for help.","Start taking important photos on their phones.","Adjust the photo schedule to protect the most important shots."],
   f:["Declare a national emergency and assemble a search party.","Appoint every guest with an iPhone as an official wedding photographer.","Make one bridesmaid recreate the photographer's entire portfolio with a disposable camera.","Put the photographer's face on the projector with the words: HAVE YOU SEEN THIS PERSON?"]},
  {t:"The food is running out",d:"Guests are still arriving, but the caterer says the food may not be enough.",
   r:["Speak to the caterer about additional portions.","Find out how much food is left and prioritise serving fairly.","Check whether nearby food can be ordered quickly.","Make sure the bride and immediate family have eaten."],
   f:["Appoint a Minister of Jollof and National Food Security.","Lock the remaining jollof in a room and issue portions by appointment.","Announce that the kitchen has been shut down for an international investigation.","Introduce a seven-course air-tasting experience."]},
  {t:"A bridesmaid has disappeared",d:"The bride needs everyone for photographs, but one bridesmaid has vanished.",
   r:["Call and message her to find out where she is.","Ask someone nearby to check the last place she was seen.","Adjust the photographs and programme while waiting.","Ask another trusted person to help temporarily."],
   f:["Put her face on the projector with a missing-person announcement.","Replace her with a life-size cardboard cut-out.","Announce her name every 30 seconds until she materialises.","Report her disappearance to Interpol and suspend all bridesmaid privileges."]},
  {t:"The sound system stops working",d:"The MC is speaking, but nobody can hear anything.",
   r:["Alert the sound technician immediately.","Ask the MC to pause while the issue is fixed.","Find a backup microphone or speaker.","Adjust the programme until the sound returns."],
   f:["Appoint the loudest bridesmaid as the human loudspeaker.","Make the entire audience repeat everything the MC says.","Hire a brass band from the nearest street corner.","Declare the wedding a silent retreat and continue with hand gestures."]}],
 extra:"One thing you wish someone had done for you at a past wedding or big event",
 LET:"ABCDEFGH"
};
KS.qs=[];KS.scenarios.forEach(function(sc,i){
  KS.qs.push({t:sc.t,d:sc.d,o:sc.r,n:i+1,kl:"Real life",ask:"What would she actually want her bridesmaids to do in real life?"});
  KS.qs.push({t:sc.t,d:sc.d,o:sc.f,n:i+1,kl:"In an ideal world",ask:"In an ideal world, with absolutely no consequences, what would she secretly love to happen?"});});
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
