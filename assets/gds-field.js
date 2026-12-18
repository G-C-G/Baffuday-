/* Agoo: GDS pixel field: the same dithered green look as the game, for the home, host, event and team pages */
(function () {
  var html = document.documentElement, body = document.body;
  var PAL = window.FIELD_PAL || {};
  function rgb0(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
  html.style.background = PAL.base ? rgb0(PAL.base) : "#030704"; body.style.background = "transparent";
  var cv = document.createElement("canvas"); cv.id = "pxf"; cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none;image-rendering:pixelated";
  body.insertBefore(cv, body.firstChild);
  if (!window.FIELD_NOLOGO && !document.querySelector('.top img[src*="pass-logo"]')) {
    var lg = document.createElement("img"); lg.src = "assets/pass-logo.png"; lg.alt = "Gold Coast Games";
    lg.style.cssText = "position:absolute;top:12px;right:14px;height:46px;width:46px;z-index:5;pointer-events:none;filter:drop-shadow(0 0 6px rgba(53,224,122,.25))";
    body.appendChild(lg);
    var sm = document.createElement("div");
    sm.innerHTML = '<span style="font:800 12px Unbounded,sans-serif;letter-spacing:.12em;color:#000;background:#35e07a;border-radius:6px;padding:5px 8px">GDS</span><span>Game Development Summit 2026</span>';
    sm.style.cssText = "position:absolute;top:12px;right:68px;height:46px;display:flex;align-items:center;gap:10px;max-width:60vw;font:600 11px/1.2 Outfit,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff;z-index:5;pointer-events:none";
    if (innerWidth >= 560) body.appendChild(sm);
  }
  var g = cv.getContext("2d"), W = 0, H = 0, C = 8, cols = 0, rows = 0, last = 0, still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var B = [[0,8,4,12],[10,2,14,6],[3,11,1,9],[13,5,15,7]];
  var BASE = PAL.base || [3, 8, 5], ACC = PAL.acc || [[53,224,122],[125,240,169],[27,140,74],[53,224,122]];
  function size() { var d = 1; W = cv.width = Math.round(innerWidth * d); H = cv.height = Math.round(innerHeight * d); C = Math.max(6, Math.round(Math.min(W, H) / 60)); cols = Math.ceil(W / C); rows = Math.ceil(H / C); draw(performance.now()); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgb(c) { return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }
  function draw(ts) {
    var t = ts / 1000, ph = (t / 14) % (ACC.length - 1), i0 = Math.floor(ph), f = ph - i0, acc = mix(ACC[i0], ACC[i0 + 1], f * f * (3 - 2 * f));
    var ramp = [[BASE[0] * .35, BASE[1] * .35, BASE[2] * .35], BASE, BASE, mix(BASE, acc, .2), mix(BASE, acc, .42)], x, y, v, k;
    g.fillStyle = rgb(BASE); g.fillRect(0, 0, W, H);
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      v = (Math.sin(x * .1 + t * .45) + Math.sin(y * .14 - t * .38) + Math.sin((x + y) * .06 + t * .25) + Math.sin(Math.hypot(x - cols, y) * .09 - t * .5)) / 8 + .5;
      v *= (1 - (y / rows) * .45) * (.55 + .45 * (x / cols));          // glow gathers top-right, like the game
      k = Math.max(0, Math.min(4, Math.floor(v * 5 + (B[y & 3][x & 3] / 16 - .5))));
      if (k !== 1 && k !== 2) { g.fillStyle = rgb(ramp[k]); g.fillRect(x * C, y * C, C, C); }
    }
  }
  function loop(ts) { if (ts - last > 60) { last = ts; draw(ts); } requestAnimationFrame(loop); }
  window.addEventListener("resize", size); size();
  if (!still) requestAnimationFrame(loop);
})();
