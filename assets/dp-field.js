/* Agoo: Design & Play pixel field: the same dithered green look as the game, for the home, host, event and team pages */
(function () {
  var html = document.documentElement, body = document.body;
  var PAL = window.FIELD_PAL || {};
  function rgb0(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
  html.style.background = PAL.base ? rgb0(PAL.base) : "#2A70B5"; body.style.background = "transparent";
  var cv = document.createElement("canvas"); cv.id = "pxf"; cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;z-index:-1;pointer-events:none;image-rendering:pixelated;image-rendering:crisp-edges;image-rendering:pixelated";
  body.insertBefore(cv, body.firstChild);
  if (!window.FIELD_NOLOGO && !document.querySelector('.top img[src*="dp-gcg"]')) {
    var lg = document.createElement("img"); lg.src = "assets/dp-gcg.png"; lg.alt = "Gold Coast Games";
    lg.style.cssText = "position:absolute;top:12px;right:14px;height:46px;width:46px;z-index:5;pointer-events:none;filter:drop-shadow(0 0 6px rgba(184,245,44,.25))";
    body.appendChild(lg);
    var sm = document.createElement("div");
    sm.innerHTML = '<img src="assets/dp-logo-s.png" alt="Design & Play" style="height:52px;width:auto;display:block">';
    sm.style.cssText = "position:absolute;top:12px;left:14px;height:46px;display:flex;align-items:center;gap:10px;max-width:60vw;font:600 11px/1.2 Manrope,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#fff;z-index:5;pointer-events:none";
    if (innerWidth >= 560) body.appendChild(sm);
  }
  // The same background as the game (assets: dp-play.html): a slow value-noise heat field, stepped into seven greens through an 8x8 ordered
  // dither, with a diagonal sweep that crosses the screen every nine seconds. Home, host, rules and teams pages all use it.
  var g = cv.getContext("2d"), CELL = 3, GW = 0, GH = 0, idata = null, NT = new Float32Array(4096), BAY = [], lastT = 0;
  var LV = PAL.levels || [[60,158,232],[69,169,237],[84,178,240],[104,190,243],[168,219,250],[247,245,233],[255,255,255]];
  if (!PAL.levels && PAL.base && PAL.acc && PAL.base[2] > 20) { var bb = PAL.base, aa = PAL.acc[0]; LV = [0, .1, .22, .38, .56, .8, 1].map(function (q) { return [0, 1, 2].map(function (j) { return Math.round(bb[j] * .6 + (aa[j] - bb[j] * .6) * q); }); }); }   // other editions pass their own colours
  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches, weak = (navigator.hardwareConcurrency || 4) <= 2;
  (function () { var s = 12345, i, B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], Q = [[0, 2], [3, 1]], x, y;
    for (i = 0; i < 4096; i++) { s = (s * 1664525 + 1013904223) >>> 0; NT[i] = s / 4294967296; }
    for (y = 0; y < 8; y++) { BAY[y] = []; for (x = 0; x < 8; x++) BAY[y][x] = (4 * B4[y & 3][x & 3] + Q[(y >> 2) & 1][(x >> 2) & 1] + .5) / 64 - .5; } })();
  function vn(x, y) { var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = NT[((iy & 63) << 6) | (ix & 63)], b = NT[((iy & 63) << 6) | ((ix + 1) & 63)], c = NT[(((iy + 1) & 63) << 6) | (ix & 63)], d = NT[(((iy + 1) & 63) << 6) | ((ix + 1) & 63)];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
  var SW = [[1, 1], [-1, 1], [1, -1], [-1, -1], [0, 1], [0, -1], [1, 0], [-1, 0]];
  function size() { var W = innerWidth, H = innerHeight; CELL = Math.max(3, Math.round(Math.min(W, H) / (weak ? 96 : 128) * (window.__qs || 1))); GW = Math.ceil(W / CELL); GH = Math.ceil(H / CELL); cv.width = GW; cv.height = GH; idata = g.createImageData(GW, GH); draw(performance.now()); }
  function draw(t) {
    if (!idata) return; var tt = still ? 0 : t / 1000, d = idata.data, x, y, k = 0, ox = tt * 1.5, oy = tt * .9, per = 9, si = Math.floor(tt / per), sd = SW[(si * 3 + 1) % SW.length], sp = (tt % per) / per, spos = sp < .45 ? -.25 + sp / .45 * 1.5 : -9;
    for (y = 0; y < GH; y++) { var ny = y / GH;
      for (x = 0; x < GW; x++, k++) { var nx = x / GW, v = .62 * vn((x + ox) * .016 + .6 * Math.sin(y * .03 + tt * .45), (y + oy) * .016) + .28 * vn((x - ox * .7) * .042, (y + oy * .5) * .042 + 5) + .1 * vn(x * .11 + tt * .5, y * .11);
        v = (v - .4) * 1.5 + .07 * (nx * .6 + (1 - ny) * .4); v *= 1 - .38;
        if (spos > -5) { var pr = ((nx - .5) * sd[0] + (ny - .5) * sd[1]) * (sd[0] && sd[1] ? .7 : 1) + .5, bd = pr - spos; v += .3 * Math.exp(-bd * bd / .008); }
        var lv = Math.floor((v + BAY[y & 7][x & 7] * .32) * 6); lv = lv < 0 ? 0 : lv > 5 ? 5 : lv; var P = LV[lv], o = k * 4; d[o] = P[0]; d[o + 1] = P[1]; d[o + 2] = P[2]; d[o + 3] = 255; } }
    g.putImageData(idata, 0, 0);
  }
  var FI = weak ? 80 : 50, SCR = 0, dsum = 0, dn = 0, adapted = false; window.addEventListener("scroll", function () { SCR = performance.now(); }, { passive: true }); window.addEventListener("touchmove", function () { SCR = performance.now(); }, { passive: true }); function loop(ts) { requestAnimationFrame(loop); if (document.hidden || ts - lastT < FI || performance.now() - SCR < 220) return; lastT = ts; var a0 = performance.now(); draw(ts); dsum += performance.now() - a0; if (++dn === 20) { if (!adapted && dsum / dn > 6) { adapted = true; FI = 100; window.__qs = 1.7; size(); } dsum = 0; dn = 0; } }
  window.addEventListener("resize", size); size();
  if (!still) requestAnimationFrame(loop);
})();
