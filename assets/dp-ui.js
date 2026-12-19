/* AGOO! Design & Play: visual feedback only. Adds a short colour flash on Correct/Wrong and counts the final time up. Never touches game state. */
(function () {
  var rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function flash(c) { if (rm) return; var b = document.body; b.classList.remove("dp-ok", "dp-bad"); void b.offsetWidth; b.classList.add(c); setTimeout(function () { b.classList.remove(c); }, 520); }
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("#ok,#wrong") : null;
    if (t) flash(t.id === "ok" ? "dp-ok" : "dp-bad");
  }, true);
  var view = document.getElementById("view");
  if (view && !rm && window.MutationObserver) {
    new MutationObserver(function () {
      var tt = view.querySelector(".rv .tt"); if (!tt || tt.getAttribute("data-dp")) return; tt.setAttribute("data-dp", "1");
      var m = /^(\d+):(\d+)$/.exec(tt.textContent.trim()); if (!m) return;
      var total = (+m[1]) * 60 + (+m[2]), final = tt.textContent, t0 = performance.now(), dur = 900;
      (function step(t) { var k = Math.min(1, (t - t0) / dur), v = Math.round(total * (1 - Math.pow(1 - k, 3))), mm = Math.floor(v / 60), ss = v % 60;
        tt.textContent = (mm < 10 ? "0" : "") + mm + ":" + (ss < 10 ? "0" : "") + ss; if (k < 1) requestAnimationFrame(step); else tt.textContent = final; })(t0);
    }).observe(view, { childList: true });
  }
})();
