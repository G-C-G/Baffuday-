# Builds pop-tv.html (Agoo! Generic, projector edition) from articulate.html: same board, rules and word list, Agoo palette, teams only.
a = open('articulate.html').read()
def rep(o, n, c=1):
    global a
    assert a.count(o) == c, (a.count(o), o[:70]); a = a.replace(o, n)
rep('<title>Articulate</title>', '<title>Agoo! Projector</title>')
rep('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;600;800&display=swap', 'https://fonts.googleapis.com/css2?family=Unbounded:wght@600;800&family=Outfit:wght@400;600;700;800&display=swap')
rep('--serif:"Instrument Serif",Georgia,serif;--sans:"Inter",system-ui,Arial,sans-serif', '--serif:"Outfit",system-ui,Arial,sans-serif;--sans:"Outfit",system-ui,Arial,sans-serif;--head:"Unbounded","Arial Black",sans-serif')
rep('FILLS = ["#FBE9A6", "#FFFFFF", "#F5D76E"]', 'FILLS = ["#FFF8EC", "#F4B5C6", "#E6C94F"]')
rep('rgba(245,215,110,.92)', 'rgba(215,226,162,.92)')
a = a.replace('#08183E', '#45265E').replace('#F5D76E', '#D7E2A2').replace('#FBE9A6', '#FFF8EC').replace('rgba(8,24,62,', 'rgba(69,38,94,')
rep('var KEY = "gcg-art-v3";', 'var KEY = "gcg-pop-tv-v1";')
rep('USEDKEY = "gcg-art-used"', 'USEDKEY = "gcg-pop-tv-used"')
rep('teamsOnly: /[?&]teams\\b/.test(location.search)', 'teamsOnly: !/[?&]names\\b/.test(location.search)')
rep('<div class="top"><h1 id="ttl">Articulate</h1><span class="sub" id="sub"></span></div>', '<div class="top"><h1 id="ttl" style="display:none">Agoo!</h1><img class="agl" src="assets/agoo-logo.png" alt="Agoo!"><span class="sub" id="sub"></span><img class="gcl" src="assets/pop-logo.png" alt="Gold Coast Games"></div>')
css = '''.top{align-items:center;padding-right:2vw!important}.top .agl{height:calc(7.4*var(--u));width:auto}.top .gcl{height:calc(7.4*var(--u));width:auto;margin-left:auto}
.btn:not(.ghost){background:#E34F38;color:#FFF8EC;border-color:#45265E}.btn.ghost{border-color:#45265E}
.top h1,#rules h2{font-style:normal;font-weight:800}.play .word,.bigcard .word,.turn .who,.msg .big,.tcard .tp2,.sr .ps{font-weight:800}.play .clock,.bigcard .clock{font-weight:800}
.chip.on{background:#E34F38;border-color:#E34F38;color:#FFF8EC}.pc{background:#E34F38;color:#FFF8EC}
body{background:#D7E2A2}html{background:#D7E2A2}'''
rep('</style>', css + '</style>')

# --- pixel field behind everything (the Agoo look): dithered, drifting, slowly changing accent colour
field = """<canvas id="pxf" style="position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none"></canvas>
<script>
(function () {
  var cv = document.getElementById("pxf"), g = cv.getContext("2d"), W = 0, H = 0, C = 12, cols = 0, rows = 0, last = 0, still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var B = [[0,8,4,12],[10,2,14,6],[3,11,1,9],[13,5,15,7]];                     // ordered dithering
  var BASE = [215, 226, 162], ACC = [[244,181,198],[175,200,237],[230,201,79],[231,168,208],[231,160,75],[215,226,162]];
  function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = cv.width = Math.round(innerWidth * d); H = cv.height = Math.round(innerHeight * d); C = Math.max(8, Math.round(H / 64)); cols = Math.ceil(W / C); rows = Math.ceil(H / C); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgb(c) { return "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }
  function draw(ts) {
    var t = ts / 1000, ph = (t / 22) % ACC.length, i0 = Math.floor(ph), f = ph - i0, acc = mix(ACC[i0], ACC[(i0 + 1) % ACC.length], f * f * (3 - 2 * f));
    var ramp = [mix(BASE, [255, 248, 236], .55), mix(BASE, [255, 248, 236], .22), BASE, mix(BASE, acc, .45), mix(BASE, acc, .8)], x, y, v, k;
    g.fillStyle = rgb(BASE); g.fillRect(0, 0, W, H);
    for (y = 0; y < rows; y++) for (x = 0; x < cols; x++) {
      v = (Math.sin(x * .11 + t * .5) + Math.sin(y * .15 - t * .42) + Math.sin((x + y) * .07 + t * .27) + Math.sin(Math.hypot(x - cols * .5, y - rows * .5) * .12 - t * .6)) / 8 + .5;
      k = Math.max(0, Math.min(4, Math.floor(v * 5 + (B[y & 3][x & 3] / 16 - .5))));
      if (k !== 2) { g.fillStyle = rgb(ramp[k]); g.fillRect(x * C, y * C, C, C); }
    }
  }
  function loop(ts) { if (ts - last > 42) { last = ts; draw(ts); } requestAnimationFrame(loop); }
  size(); window.addEventListener("resize", size);
  if (still) draw(8000); else requestAnimationFrame(loop);
})();
</script>"""
rep('</body>', field + '</body>')

# --- the arrow spins by itself when it is that team's spin (everyone sees it go)
rep('<div class="hint">Press &#9654; to spin</div>\');\n    setDock([["bspin", "Spin the arrow", ICON.play]]);',
    '<div class="hint">Spinning in a moment. Watch the arrow!</div>\');\n    setDock([["bspin", "Spin now", ICON.play]]);\n    setTimeout(function () { if (S.phase === "bspin" && !spinning) spin(); }, 2200);')

rep('<span class="sub" id="sub"></span><img class="gcl"', '<span class="sub" id="sub"></span><img class="gcl"')
rep('body{background:#D7E2A2}', 'body{background:#D7E2A2}.hpill{font:700 calc(1.9*var(--u)) var(--sans);color:#45265E;border:2px solid #45265E;border-radius:999px;padding:calc(.6*var(--u)) 1.2vw;text-decoration:none;background:#FFF8EC;margin-left:1.4vw}')
rep('</body>', '<script>(function(){var l=document.querySelector(".agl");if(!l)return;l.style.cursor="pointer";l.setAttribute("role","link");l.addEventListener("click",function(){if(window.confirm("Go back to the home page? The game stays saved on this screen."))location.href="games.html"})})()</script></body>')
open('pop-tv.html', 'w').write(a)
print('ok', len(a))
