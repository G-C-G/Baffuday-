/* Agoo: Design & Play intro for the host pages: the Gold Coast Games logo forms from pixels, then the GDS badge. Plays once per browser session. */
(function () {
  try { if (sessionStorage.getItem("gcg-dph-splash") === "1") return; } catch (e) {}
  try { if (/[?&]ed=pop/.test(location.search) || localStorage.getItem("gcg-dph-ed") === "pop" && !/[?&]ed=pass/.test(location.search)) return; } catch (e) {}
  var st = document.createElement("style");
  st.textContent = ":root{--g:#B5F23B;--head:Unbounded,Outfit,Arial Black,sans-serif}" + "#splash{position:fixed;top:0;left:0;right:0;bottom:0;z-index:80;background:#69B2F0;display:flex;align-items:center;justify-content:center;transition:opacity .45s ease}\n#splash.out{opacity:0;pointer-events:none}\n#splash canvas{position:absolute;top:0;left:0;width:100%;height:100%;transition:opacity .5s ease}\n#splash img{position:relative;height:min(58vh,58vw);width:min(58vh,58vw);max-height:340px;max-width:340px;object-fit:contain;opacity:0;transform:scale(.9);transition:opacity .55s ease,transform .7s cubic-bezier(.2,.9,.3,1.25)}\n#splash.show img{opacity:1;transform:none}\n#splash.show canvas{opacity:0}\n#splash .gdsb{position:absolute;display:flex;align-items:center;justify-content:center;height:min(34vh,34vw);width:min(34vh,34vw);max-height:200px;max-width:200px;border-radius:22%;background:var(--g);color:#000;font:800 min(11vh,11vw)/1 var(--head);letter-spacing:-.03em;opacity:0;transform:scale(.8);transition:opacity .5s ease,transform .7s cubic-bezier(.2,.9,.3,1.25)}\n#splash.s2 img{opacity:0;transform:scale(1.06)}\n#splash.s2 canvas{opacity:1}\n#splash.s3 canvas{opacity:0}\n#splash.s3 .gdsb{opacity:1;transform:none}#splash .gdsb{background:none;width:min(62vh,64vw);max-width:420px;height:auto;max-height:none;border-radius:0}#splash .gdsb img{opacity:1!important;transform:none!important;position:static;height:auto;width:100%;max-width:none;max-height:none;display:block;border-radius:6%}";
  document.head.appendChild(st);
  var sp = document.createElement("div"); sp.id = "splash";
  sp.innerHTML = '<canvas id="spc"></canvas><img src="assets/pass-logo.png" alt="Gold Coast Games"><div class="gdsb"><img src="assets/dp-logo.png" alt="Design & Play"></div>';
  document.body.appendChild(sp);
  function $(id) { return document.getElementById(id); }
  (function () {
    var sp = $("splash"); if (!sp || sp.style.display === "none") return;
    var img = sp.querySelector("img"), cv = $("spc"), cx = null, W = 0, H = 0, P = [], Q = [], raf = 0, t0 = 0, over = false, shown = false, s2t = 0, s3 = false, reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function gone() { if (over) return; over = true; cancelAnimationFrame(raf); sp.className = "out"; try { sessionStorage.setItem("gcg-dph-splash", "1"); } catch (e) {} setTimeout(function () { sp.style.display = "none"; }, 500); }
    function reveal() { if (shown) return; shown = true; sp.className = "show"; }
    function stage2(t) { if (s2t || over) return; s2t = t || 1; sp.className = "show s2"; }
    function stage3() { if (s3 || over) return; s3 = true; sp.className = "show s2 s3"; }
    sp.addEventListener("click", gone);
    var endT = setTimeout(gone, 3400), fb = setTimeout(reveal, 1700);
    function build() {
      try {
        var d = Math.min(2, window.devicePixelRatio || 1); W = cv.width = Math.round(innerWidth * d); H = cv.height = Math.round(innerHeight * d); cx = cv.getContext("2d");
        var G = (window.__fxCost && window.__fxCost > 1) ? 56 : 84, c2 = document.createElement("canvas"); c2.width = c2.height = G; var g2 = c2.getContext("2d"); g2.drawImage(img, 0, 0, G, G);
        var px = g2.getImageData(0, 0, G, G).data, L = Math.min(W, H) * .62, ox = (W - L) / 2, oy = (H - L) / 2, y, x, k, a2;
        for (y = 0; y < G; y++) for (x = 0; x < G; x++) { k = (y * G + x) * 4; a2 = px[k + 3]; if (a2 < 140) continue; var ang = Math.random() * 6.283, rad = Math.max(W, H) * (.55 + Math.random() * .5);
          P.push({ tx: ox + (x + .5) / G * L, ty: oy + (y + .5) / G * L, sx: W / 2 + Math.cos(ang) * rad, sy: H / 2 + Math.sin(ang) * rad, r: px[k], g: px[k + 1], b: px[k + 2], dl: Math.random() * .7, ph: Math.random() * 6.283, s: Math.max(2, L / G * .9) }); }
        // the GDS badge: a green rounded square with the letters cut out, drawn once and sampled the same way
        var c3 = document.createElement("canvas"); c3.width = c3.height = G; var g3 = c3.getContext("2d"), m = G * .06, r3 = G * .2;
        var li = sp.querySelector(".gdsb img"); if (!li || !li.naturalWidth) return false; g3.drawImage(li, 0, (G - G * li.naturalHeight / li.naturalWidth) / 2, G, G * li.naturalHeight / li.naturalWidth);
        var p3 = g3.getImageData(0, 0, G, G).data, side = Math.min(Math.min(innerWidth, innerHeight) * .66, 420) * d, bx = (W - side) / 2, by = (H - side) / 2, sq;
        for (y = 0; y < G; y++) for (x = 0; x < G; x++) { k = (y * G + x) * 4; if (p3[k + 3] < 140) continue; sq = P[Math.floor(Math.random() * P.length)];
          Q.push({ sx: sq.tx, sy: sq.ty, tx: bx + (x + .5) / G * side, ty: by + (y + .5) / G * side, dl: Math.random() * .4, ph: Math.random() * 6.283, s: Math.max(2, side / G * .95), r: p3[k], g: p3[k + 1], b: p3[k + 2] }); }
        return P.length > 0 && Q.length > 0;
      } catch (e) { return false; }
    }
    function frame(ts) {
      if (over) return; if (!t0) t0 = ts; var t = (ts - t0) / 1000 * 1.8, i, p, e, z, x, y, m;
      if (s3) { raf = requestAnimationFrame(frame); return; }
      cx.clearRect(0, 0, W, H);
      if (!s2t) {
        for (i = 0; i < P.length; i++) { p = P[i]; e = Math.min(1, Math.max(0, (t - p.dl) / 1.4)); z = 1 - Math.pow(1 - e, 3); m = (1 - z);
          x = p.sx + (p.tx - p.sx) * z + Math.sin(t * 3 + p.ph) * m * 38; y = p.sy + (p.ty - p.sy) * z + Math.cos(t * 2.4 + p.ph) * m * 38;
          cx.fillStyle = "rgb(" + Math.round(53 + (p.r - 53) * z) + "," + Math.round(224 + (p.g - 224) * z) + "," + Math.round(122 + (p.b - 122) * z) + ")"; cx.globalAlpha = .25 + .75 * Math.min(1, e * 1.6); cx.fillRect(x, y, p.s, p.s); }
        if (t > 1.9) reveal(); if (t > 3.0) stage2(t);
      } else {
        var u = t - s2t;
        for (i = 0; i < Q.length; i++) { p = Q[i]; e = Math.min(1, Math.max(0, (u - p.dl) / 1.0)); z = e * e * (3 - 2 * e); m = Math.sin(z * 3.1416);
          x = p.sx + (p.tx - p.sx) * z + Math.sin(u * 5 + p.ph) * m * 26; y = p.sy + (p.ty - p.sy) * z + Math.cos(u * 4 + p.ph) * m * 26;
          cx.fillStyle = "rgb(" + Math.round(255 + (p.r - 255) * z) + "," + Math.round(200 + (p.g - 200) * z) + "," + Math.round(40 + (p.b - 40) * z) + ")"; cx.globalAlpha = 1; cx.fillRect(x, y, p.s, p.s); }
        if (u > 1.55) stage3();
      }
      cx.globalAlpha = 1; raf = requestAnimationFrame(frame);
    }
    function go() { clearTimeout(fb); if (reduce || !build()) { setTimeout(reveal, 150); setTimeout(function () { stage2(1); }, 1200); setTimeout(stage3, 1400); clearTimeout(endT); setTimeout(gone, 2600); return; } raf = requestAnimationFrame(frame); }
    if (img.complete && img.naturalWidth) go(); else { img.addEventListener("load", go); img.addEventListener("error", function () { reveal(); }); }
  })();
})();
