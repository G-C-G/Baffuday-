/* Bridal Night: H hides the host controls (dock and pill) so the TV shows only the game. */
(function(){document.addEventListener("keydown",function(e){var t=e.target&&e.target.tagName;if(t==="INPUT"||t==="TEXTAREA"||t==="SELECT"||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==="h"||e.key==="H"){document.body.classList.toggle("hc");}});})();
