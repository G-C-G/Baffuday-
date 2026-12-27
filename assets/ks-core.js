/* Know the bride: shared content and sealing. No names in here on purpose: names come from the link. */
(function(){
"use strict";
var KS={cv:4,scItem:[4,5,0,1,3,2,6,7,8,9],
 items:[
  {s:"Photographer late",t:"The photographer is late or missing"},
  {s:"Programme far behind",t:"The wedding programme is running significantly behind"},
  {s:"Bridesmaid missing",t:"A bridesmaid is late or cannot be found"},
  {s:"Food or drinks short",t:"Food or drinks are running short"},
  {s:"Relative takes over",t:"A relative takes over or changes the plan"},
  {s:"Something important goes missing",t:"The marriage-list envelope or something important goes missing"},
  {s:"Overwhelmed",t:"I become overwhelmed, emotional or need a moment alone"},
  {s:"Hair, makeup, outfit",t:"My hair, makeup or outfit has a problem"},
  {s:"No time to eat or rest",t:"I have no time to eat, sit down or catch my breath"},
  {s:"Guest disrupting",t:"A guest is behaving badly or disrupting the celebration"}],
 scenarios:[
  {t:"Auntie has hijacked the microphone",d:"Auntie was meant to give a two-minute speech. She is now explaining the history of the family, her childhood, and how she helped raise the bride. The MC is struggling to get the programme back.",role:"MC liaison",
   r:["Ask the MC to politely wrap up the speech.", "Let Auntie finish, then adjust the programme.", "Have a trusted family representative intervene discreetly.", "Give {B} a heads-up and let her decide whether to intervene."],
   f:["Stage a full bridesmaid rescue mission for the microphone.", "Send another auntie to challenge her for microphone supremacy.", "Announce that Auntie's microphone licence has expired.", "Have the DJ play her exit music while two bridesmaids escort the microphone offstage."]},
  {t:"The marriage-list envelope has disappeared",d:"During the traditional engagement, the envelope containing an important item or document for the ceremony cannot be found. Both families are waiting, and everyone is looking at everyone else.",role:"Family liaison",
   r:["Quietly retrace where it was last seen and search without creating panic.", "Tell the family representatives immediately so they can agree on what to do.", "Ask the person responsible for keeping it to lead the search.", "Keep {B} out of the confusion while the bridesmaids handle it."],
   f:["Announce that the envelope has been kidnapped and negotiations have begun.", "Put the entire bridal party under investigation.", "Set up a full crime scene with yellow tape around the last known location.", "Offer a reward, a plate of jollof and lifetime bragging rights for its return."]},
  {t:"The photographer is late",d:"The photographer is nowhere to be found, and the planned photo schedule is falling apart. {B} has spent time getting ready, and some of the important family photographs still need to happen.",role:"Photography liaison",
   r:["Tell {B} immediately and let her decide what photographs matter most.", "Handle the calls and arrangements without worrying her.", "Start taking the important photographs on phones as a backup.", "Change the schedule and protect the photographs that cannot be recreated."],
   f:["Declare a national emergency and assemble a search party.", "Appoint every guest with an iPhone as an official wedding photographer.", "Make one bridesmaid recreate the photographer's entire portfolio with a disposable camera.", "Put the photographer's face on the projector with the words: HAVE YOU SEEN THIS PERSON?"]},
  {t:"The programme is an hour behind",d:"The ceremony and reception have fallen behind schedule. Guests are restless, the MC keeps announcing changes, and some of the planned activities may have to be dropped. {B} is beginning to notice that the day is not going according to plan.",role:"Timeline coordinator",
   r:["Quietly tell {B} what is being changed and let her choose what must stay.", "Take charge of the timeline and cut less important activities.", "Let the MC and coordinator make the necessary decisions without involving {B}.", "Protect the important moments and accept that the day may simply finish later."],
   f:["Declare a state of emergency and appoint {B} Minister of Time.", "Make every guest fast-forward by walking everywhere in double time.", "Announce that Ghanaian time has officially defeated the wedding timetable.", "Have the DJ play a song called \"We Are Never Going Home.\""]},
  {t:"The food is running out",d:"Guests are still arriving, but the caterer says the food may not be enough. {B} has barely eaten, and the bridesmaids know she was looking forward to the food.",role:"Catering liaison",
   r:["Secure {B}'s meal first and make sure she actually eats.", "Speak to the caterer and find a way to get more portions.", "Find out what is left and organise fair serving.", "Tell {B} what is happening and ask how she wants it handled."],
   f:["Appoint a Minister of Jollof and National Food Security.", "Lock the remaining jollof in a room and issue portions by appointment.", "Announce that the kitchen has been shut down for an international investigation.", "Introduce a seven-course air-tasting experience."]},
  {t:"A bridesmaid has disappeared",d:"{B} needs everyone for photographs, but one bridesmaid has vanished. Nobody knows where she is. Her phone is either off or she is not answering.",role:"Bridal party coordinator",
   r:["Call and message her to find out where she is.", "Ask someone nearby to check the last place she was seen.", "Continue with the photographs and let someone else temporarily fill her place.", "Tell {B} and let her decide whether to wait."],
   f:["Put her face on the projector with a missing-person announcement.", "Replace her with a life-size cardboard cut-out.", "Announce her name every 30 seconds until she materialises.", "Report her disappearance to Interpol and suspend all bridesmaid privileges."]},
  {t:"{B} is overwhelmed",d:"There is a lot happening at once. People are calling her, asking questions, pulling her in different directions and wanting photographs. She becomes quiet, looks close to tears and says she just needs a minute.",role:"{B}'s designated support person",
   r:["Take her somewhere quiet, stay with her and let her talk if she wants.", "Give her some space and check on her after a few minutes.", "Take over the questions, calls and requests so she can switch off.", "Ask her what she needs rather than assuming what will help."],
   f:["Announce a compulsory 30-minute national holiday in {B}'s honour.", "Form a human security wall and refuse entry to anyone with a question.", "Put her in a private suite with food, drinks and a personal DJ.", "Announce that the bride is temporarily unavailable and all requests must be submitted in writing."]},
  {t:"The outfit emergency",d:"{B} is about to walk out when something goes wrong. Her dress has a problem, her makeup is smudged, or her hair is not sitting properly. Guests are waiting, and she is getting frustrated.",role:"Emergency kit and beauty liaison",
   r:["Fix it quietly and only tell her what she needs to know.", "Tell her immediately and give her the choice of how to proceed.", "Find the right person to fix it while keeping her calm.", "Help her decide whether to walk out as she is or delay briefly."],
   f:["Announce that the bride's wardrobe department is requesting an emergency meeting.", "Send three bridesmaids on a secret mission to find a replacement outfit.", "Tell the MC to stall with a 20-minute fashion appreciation speech.", "Bring out a backup dress, a backup wig and a backup {B}."]},
  {t:"{B} has not eaten or rested",d:"The day is moving quickly. {B} has been taking photographs, greeting guests, moving between activities and attending to family. She has not had a proper meal or a moment to sit down.",role:"Bride's wellbeing monitor",
   r:["Make her sit down and eat, even if it means missing a few photographs.", "Bring her food and drinks wherever she is.", "Quietly remove her from the next activity so she can rest.", "Ask her whether she wants a break or would rather keep going."],
   f:["Appoint a personal food attendant whose only job is to feed {B}.", "Cancel all photographs until the bride has finished her plate.", "Carry her around in a royal chair so she never has to stand again.", "Announce that the bride is entering a mandatory recharge period. No visitors allowed."]},
  {t:"A guest is getting carried away",d:"A guest has had a little too much excitement. They keep interrupting the programme, grabbing the microphone, insisting on extra photographs or trying to pull {B} away from what she is doing. Nobody wants to embarrass them, but it is becoming disruptive.",role:"Guest liaison",
   r:["Have someone they know gently take them aside.", "Ask the MC to redirect the attention and keep the programme moving.", "Have a bridesmaid stay close to {B} and quietly manage the interruptions.", "Let the guest enjoy themselves unless they are genuinely disrupting the day."],
   f:["Give them a special award for Outstanding Contribution to Unnecessary Drama.", "Announce that their microphone privileges have been suspended.", "Assign them a personal minder whose job is to redirect them every 30 seconds.", "Give them a VIP seat facing the wall, with a complimentary programme."]}],
 extra:"One thing you wish someone had done for you at a past wedding or big event",
 LET:"ABCDEFGHIJ"
};
KS.fill=function(t,n){return String(t==null?"":t).replace(/\{B\}/g,n||"the bride");};
KS.qs=[];KS.scenarios.forEach(function(sc,i){
  KS.qs.push({t:sc.t,d:sc.d,o:sc.r,si:i,n:i+1,kl:"Real life",ask:"What would she actually want her bridesmaids to do in real life?"});
  KS.qs.push({t:sc.t,d:sc.d,o:sc.f,si:i,n:i+1,kl:"In an ideal world",ask:"In an ideal world, with absolutely no consequences, what would she secretly love to happen?"});});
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
