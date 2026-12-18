# Builds pop.html (Agoo! Generic edition) from pass.html: same engine, bright palette, general trivia deck.
# Re-run after changing pass.html:  python3 -I mkpop.py
import re, json
a = open('pass.html').read()
def rep(o, n, cnt=1):
    global a
    c = a.count(o)
    assert c >= 1 and (cnt == 0 or c == cnt), (c, o[:70])
    a = a.replace(o, n)
# --- identity, assets, storage
rep('<title>Agoo: GDS</title>', '<title>Agoo!</title>')
a = a.replace('content="Agoo: GDS"', 'content="Agoo!"').replace('name: "Agoo: GDS", short_name: "Agoo: GDS"', 'name: "Agoo!", short_name: "Agoo!"').replace('open Agoo: GDS from', 'open Agoo! from')

for k in ['order', 'roles', 'tiers', 'facts', 'imgs', 'pics']:
    rep('assets/pass-%s.js' % k, 'assets/pop-%s.js' % k)
rep('"pass-sw.js",{scope:"./pass.html"}', '"pop-sw.js",{scope:"./pop.html"}')
rep('var KEY = "gcg-pass-v2";', 'var KEY = "gcg-pop-v1";')
for k in ['gcg-pass-intro', 'gcg-pass-inst', 'gcg-pass-adv', 'gcg-pass-splash']:
    a = a.replace(k, k.replace('pass', 'pop'))
a = a.replace('<span class="gds">GDS</span><h1>Agoo!</h1>', '<span class="gds">GCG</span><h1>Agoo! <small>Generic</small></h1>')
a = a.replace('<div class="gdsb">GDS</div>', '<div class="gdsb">GCG</div>').replace('g3.fillText("GDS"', 'g3.fillText("GCG"')

# --- words for a general crowd
rep('<li>Everyone says their name and what they do in games, out loud.</li>', '<li>Everyone says their name and what they are into, out loud.</li>') if '<li>Everyone says their name and what they do in games, out loud.</li>' in a else None
a = a.replace('what they do in games', 'what they are into').replace('what you do in games', 'what you are into')
# --- roles: what people are into -> which cards they get
rep('var ROLEL = [["code", "Programmer"], ["design", "Game designer"], ["art", "Artist or animator"], ["audio", "Sound or music"], ["biz", "Producer or business"], ["comp", "Esports or streaming"], ["mobile", "Mobile gamer"], ["plat", "Console or PC gamer"], ["retro", "Retro gamer"], ["student", "Student"], ["play", "Just here to play"]]',
    'var ROLEL = [["food", "Foodie"], ["nature", "Animal lover"], ["travel", "Traveller"], ["screen", "Movies and TV"], ["music", "Music lover"], ["sport", "Sports fan"], ["tech", "Tech or science"], ["local", "Ghana proud"], ["play", "Just here for fun"]]')
i = a.index('RSHORT = {'); j = a.index('};', i) + 2
a = a[:i] + 'RSHORT = { food: "Food", nature: "Animal", travel: "Travel", screen: "Movie and TV", music: "Music", sport: "Sports", tech: "Science and tech", local: "Ghana", play: "Everyday fun" };' + a[j:]
i = a.index('M = [["code", /program'); j = a.index('["play", /^\\s*play', i); j = a.index(']];', j) + 3
M = '''M = [["food", /food|cook|chef|bak|eat|restaurant|kitchen|jollof/], ["nature", /animal|nature|pet|\\bvet|wildlife|zoo|outdoor|garden|farm/], ["travel", /travel|tour|pilot|flight|explor|adventur|hotel/], ["screen", /movie|film|\\btv\\b|series|actor|actress|cinema|netflix|director|writer|media|journal/], ["music", /music|sing|\\bdj\\b|band|guitar|drum|dance|artist|creative|design/], ["sport", /sport|football|soccer|gym|fit|athlet|coach|run|basketball/], ["tech", /tech|science|engineer|program|code|software|doctor|nurse|health|research|data|\\bdev|student|teacher|lectur|school|universit/], ["local", /ghana|accra|culture|local|proud/], ["play", /just here|for fun|^\\s*play/]];'''
a = a[:i] + M + a[j:]
# --- light, bright palette (Deep Pop & Pastel)
rep(':root{--u:1dvh;--bg:#010201;--card:#04100A;--card2:#082015;--g:#35E07A;--g2:#7DF0A9;--gd:#1B733E;--white:#EEF5EF;--line:rgba(53,224,122,.22);',
    ':root{--u:1dvh;--bg:#F5EDDF;--card:#FFF8EC;--card2:#FBEFD9;--g:#E34F38;--g2:#554A9B;--gd:#B6402C;--white:#45265E;--line:rgba(69,38,94,.2);')
a = a.replace('color:#fff', 'color:var(--white)').replace('color:#000', 'color:#fff')
a = a.replace('rgba(238,245,239,', 'rgba(69,38,94,').replace('rgba(53,224,122,', 'rgba(227,79,56,').replace('#9bb7a4', '#7A6690')
a = a.replace('rgba(255,255,255,.04)', 'rgba(69,38,94,.05)').replace('rgba(255,255,255,.08)', 'rgba(69,38,94,.07)').replace('rgba(255,255,255,.12)', 'rgba(69,38,94,.12)').replace('rgba(255,255,255,.18)', 'rgba(69,38,94,.18)')
a = a.replace('background:#010201', 'background:#F5EDDF').replace('#031007', '#FFF3E0').replace('#030704', '#F5EDDF')
a = a.replace('rgba(0,0,0,.8)', 'rgba(245,237,223,.9)').replace('rgba(0,0,0,.7)', 'rgba(245,237,223,.85)').replace('rgba(0,0,0,.55)', 'rgba(69,38,94,.25)')

# --- light surfaces instead of dark glass, soft glows instead of black shadows
a = a.replace('linear-gradient(160deg,rgba(8,32,21,.74),rgba(4,16,10,.74))', 'linear-gradient(160deg,rgba(255,248,236,1),rgba(255,244,228,1))')
a = a.replace('background:rgba(6,24,15,.9)', 'background:rgba(255,248,236,.96)').replace('background:rgba(0,0,0,.72)', 'background:rgba(255,248,236,.88)').replace('background:rgba(0,0,0,.5)', 'background:rgba(255,248,236,.8)').replace('background:#07100a', 'background:#FFF3E0').replace('background:#000', 'background:#F5EDDF')
a = a.replace('box-shadow:0 8px 30px rgba(0,0,0,.6)', 'box-shadow:0 8px 30px rgba(69,38,94,.22)').replace('color:#021', 'color:#fff')
a = re.sub(r'text-shadow:[^;}"]*', 'text-shadow:0 0 16px rgba(255,248,236,.95),0 0 5px rgba(255,248,236,.85)', a)
a = a.replace('</style>', '.brand h1 small{font-size:.5em;opacity:.65;letter-spacing:.04em}.sw .sw1{color:var(--white)}.ph-miss .miss em,.ph-swap .sw1{color:var(--white)}</style>', 1)
a = re.sub(r'rgba\(0,\d,\d,', 'rgba(255,248,236,', a)
a = re.sub(r'#[eE][eE][fF]5[eE][fF]', '#45265E', a).replace('rgba(255,255,255,.85)', 'rgba(69,38,94,.5)')

# --- no grey, no black, no shadows: everything is palette
a = re.sub(r'text-shadow:[^;}"]*', 'text-shadow:none', a)
a = re.sub(r'box-shadow:[^;}"]*', 'box-shadow:none', a)
a = a.replace('filter:drop-shadow(0 0 6px rgba(227,79,56,.25))', 'filter:none')
a = a.replace('#35E07A', '#E34F38').replace('#7DF0A9', '#554A9B').replace('#1B733E', '#B6402C').replace('#ff7a64', '#E34F38')
a = a.replace('g3.fillStyle = "#E34F38"', 'g3.fillStyle = "#E7A04B"')
a = a.replace('Math.round(53 + (p.r - 53) * z)', 'Math.round(227 + (p.r - 227) * z)').replace('Math.round(224 + (p.g - 224) * z)', 'Math.round(79 + (p.g - 79) * z)').replace('Math.round(122 + (p.b - 122) * z)', 'Math.round(56 + (p.b - 56) * z)')
a = a.replace('Math.round(255 + (53 - 255) * z)', 'Math.round(255 + (231 - 255) * z)').replace('Math.round(200 + (224 - 200) * z)', 'Math.round(200 + (160 - 200) * z)').replace('Math.round(40 + (122 - 40) * z)', 'Math.round(40 + (75 - 40) * z)')
# picture colours: greys and blacks become plum and lilac, bright colours stay bright
old = 'var sh = .55 + .75 * lit, mix = .9; r = r + (Math.min(255, g.r[k] * sh) - r) * mix; gg = gg + (Math.min(255, g.g[k] * sh) - gg) * mix; b = b + (Math.min(255, g.b[k] * sh) - b) * mix; }'
assert old in a
a = a.replace(old, 'var pc = popCol(g.r[k], g.g[k], g.b[k], lit), mix = .96; r = r + (pc[0] - r) * mix; gg = gg + (pc[1] - gg) * mix; b = b + (pc[2] - b) * mix; }')
helper = """  function popMix(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; }
  function popCol(r, g, b, lit) {
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, lum = (r * .3 + g * .59 + b * .11) / 255, k = .94 + .12 * lit;
    if (sat < .3) { var t = Math.pow(lum, .8); return t < .5 ? popMix([69, 38, 94], [150, 120, 205], t * 2) : popMix([150, 120, 205], [226, 210, 246], (t - .5) * 2); }
    return [Math.min(255, r * k + 20), Math.min(255, g * k + 20), Math.min(255, b * k + 20)];
  }
"""
a = a.replace('  function frame(t) {\n    requestAnimationFrame(frame);', helper + '  function frame(t) {\n    requestAnimationFrame(frame);', 1)
assert 'function popCol' in a
# real Gold Coast Games logo
a = a.replace('assets/pass-logo.png', 'assets/pop-logo.png')
a = a.replace('<span class="gds">GCG</span>', '<img class="gds" src="assets/pop-logo.png" alt="Gold Coast Games">')
a = a.replace('<div class="gdsb">GCG</div>', '<div class="gdsb">AGOO!</div>').replace('g3.fillText("GCG"', 'g3.fillText("AGOO!"').replace('Math.round(G * .34) + "px Unbounded', 'Math.round(G * .19) + "px Unbounded')
a = a.replace('href="assets/pass-favicon-64.png"', 'href="assets/pop-icon-64.png"').replace('href="assets/pass-icon-180.png"', 'href="assets/pop-icon-180.png"')
a = a.replace('assets/pass-icon-192.png', 'assets/pop-icon-192.png').replace('assets/pass-icon-512-maskable.png', 'assets/pop-icon-512.png').replace('assets/pass-icon-512.png', 'assets/pop-icon-512.png')
css = ('img.gds{background:none!important;border-radius:0!important;width:auto!important;height:calc(9*var(--u))!important;max-height:56px!important;min-height:36px!important;max-width:none!important;min-width:0!important;object-fit:contain}'
 '#splash .gdsb{background:#E7A04B!important;color:#45265E!important}'
 'input{background:#FFFDF8!important;border:1.5px solid rgba(69,38,94,.25)!important}'
 '.act{color:#45265E!important}.act.wrong{background:#F4B5C6!important;border-color:#E7A8BA!important}.act.ok{background:#D7E2A2!important;border-color:#C2D184!important}')
a = a.replace('</style>', css + '</style>', 1)

# --- colour-blocked pages (Deep Pop & Pastel): bold page colour per screen, a plum arch behind each picture
a = a.replace('if (hq < 1) v *= 1 - .45 * (1 - hq);', '')
rep('var P = PAL[lv], r = P[0], gg = P[1], b = P[2];', 'var P = PAL[lv], r = P[0], gg = P[1], b = P[2];\n        if (hasPic && !nop) { var ax = x - hcx, ay = y - hcy, aw = hr * .84; if (ay >= 0 ? (Math.abs(ax) <= aw && ay <= aw) : (ax * ax + ay * ay <= aw * aw)) { var AP = ARCHP[lv > 4 ? 2 : lv > 2 ? 1 : 0]; r = AP[0]; gg = AP[1]; b = AP[2]; } }')
fieldjs = """  var ARCHP = [[69, 38, 94], [76, 44, 104], [86, 54, 118]], BOLD = [[215, 226, 162], [244, 181, 198], [175, 200, 237], [230, 201, 79], [231, 168, 208], [231, 160, 75]], popKey = "";
  function popRamp(c) { function m(q, t) { return [c[0] + (q[0] - c[0]) * t, c[1] + (q[1] - c[1]) * t, c[2] + (q[2] - c[2]) * t]; } var W = [255, 255, 255], D = [58, 29, 110]; return [c, m(W, .1), m(D, .07), m(W, .2), m(D, .12), m(W, .32), m(W, .55)]; }
  function popField() {
    var ph = S.phase, i = S.idx | 0, c, key;
    if (ph === "word") c = BOLD[i % 6]; else if (ph === "pick") c = BOLD[(i + 3) % 6]; else if (ph === "miss") c = [227, 79, 56]; else if (ph === "swap") c = [230, 201, 79];
    else if (ph === "accept") c = BOLD[0]; else if (ph === "first") c = BOLD[3]; else if (ph === "practice") c = BOLD[2]; else if (ph === "done") c = BOLD[1]; else c = [58, 28, 112];
    key = c.join(); if (key !== popKey) { popKey = key; PAL = popRamp(c); }
  }
"""
a = a.replace('  function popMix(p, q, t)', fieldjs + '  function popMix(p, q, t)', 1)
rep('var fxT0 = performance.now();', 'var fxT0 = performance.now(); popField();')
a = a.replace('z-index:80;background:#F5EDDF', 'z-index:80;background:#3A1C70')
css2 = ('.top{background:#FFF8EC!important;border:2px solid #45265E!important}.panel{border:2px solid #45265E!important}'
 '.ph-miss #view *{color:#FFF8EC!important}.ph-miss .hr,.ph-miss hr{background:#FFF8EC!important}')
a = a.replace('</style>', css2 + '</style>', 1)
# --- no greys: tinted fills and indigo muted text instead of translucent plum
a = a.replace('rgba(69,38,94,.05)', 'rgba(244,181,198,.28)').replace('rgba(69,38,94,.07)', 'rgba(175,200,237,.34)').replace('rgba(69,38,94,.12)', 'rgba(215,226,162,.5)').replace('rgba(69,38,94,.18)', 'rgba(231,168,208,.4)')
a = a.replace('#7A6690', '#554A9B')
a = re.sub(r'rgba\(69,38,94,\.(4|6|7)\)', 'rgba(85,74,155,.92)', a)
# pixel field: pastel ramp instead of the green one
rep('var PAL = [[4, 10, 7], [8, 26, 17], [12, 48, 29], [17, 84, 49], [28, 130, 74], [53, 224, 122], [170, 252, 200]];',
    'var PAL = [[247, 240, 228], [250, 228, 214], [247, 208, 208], [240, 190, 214], [214, 190, 232], [182, 200, 240], [231, 200, 79]];')
a = re.sub(r'\n[ \t]*if \(redM > \.01\) \{[^\n]*\}[ \t]*(?=\n)', '', a)
assert 'redM > .01' not in a
# --- AGOO! wordmark: replaces the AGOO! tile in the splash and the text in the header; GCG logo moves top right
a = a.replace('<div class="gdsb">AGOO!</div>', '<img class="agoo" src="assets/agoo-logo.png" alt="Agoo!">')
a = a.replace('<div class="brand"><img class="gds" src="assets/pop-logo.png" alt="Gold Coast Games"><h1>Agoo! <small>Generic</small></h1></div><div class="meta" id="meta"></div></div>',
              '<div class="brand"><img class="agoo-h" src="assets/agoo-logo.png" alt="Agoo!"></div><div class="meta" id="meta"></div><img class="gds" src="assets/pop-logo.png" alt="Gold Coast Games"></div>')
assert 'agoo-h' in a and 'class="agoo"' in a
i0 = a.index('// the GDS badge'); i1 = a.index('return P.length > 0 && Q.length > 0;')
a = a[:i0] + """// the AGOO! wordmark, sampled with its own colours
        var ag = window.__ag; if (!ag || !ag.complete || !ag.naturalWidth) return false;
        var c3 = document.createElement("canvas"); c3.width = c3.height = G; var g3 = c3.getContext("2d"), ar = ag.naturalHeight / ag.naturalWidth;
        g3.drawImage(ag, 0, (G - G * ar) / 2, G, G * ar);
        var p3 = g3.getImageData(0, 0, G, G).data, side = Math.min(innerWidth * .78, 560, innerHeight * .46 / ar) * d, bx = (W - side) / 2, by = (H - side) / 2, sq;
        for (y = 0; y < G; y++) for (x = 0; x < G; x++) { k = (y * G + x) * 4; if (p3[k + 3] < 140) continue; sq = P[Math.floor(Math.random() * P.length)];
          Q.push({ sx: sq.tx, sy: sq.ty, tx: bx + (x + .5) / G * side, ty: by + (y + .5) / G * side, r: p3[k], g: p3[k + 1], b: p3[k + 2], dl: Math.random() * .4, ph: Math.random() * 6.283, s: Math.max(2, side / G * .95) }); }
        """ + a[i1:]
a = a.replace('cx.fillStyle = "rgb(" + Math.round(255 + (231 - 255) * z) + "," + Math.round(200 + (160 - 200) * z) + "," + Math.round(40 + (75 - 40) * z) + ")"; cx.globalAlpha = 1;',
              'cx.fillStyle = "rgb(" + Math.round(255 + (p.r - 255) * z) + "," + Math.round(200 + (p.g - 200) * z) + "," + Math.round(40 + (p.b - 40) * z) + ")"; cx.globalAlpha = 1;')
assert 'p.r - 255' in a
a = a.replace('var sp = $("splash"); if (!sp || sp.style.display === "none") return;', 'var sp = $("splash"); if (!sp || sp.style.display === "none") return; window.__ag = new Image(); window.__ag.src = "assets/agoo-logo.png";')
assert '__ag = new Image' in a
a = a.replace('setTimeout(gone, 5800)', 'setTimeout(gone, 7400)').replace('setTimeout(gone, 2600)', 'setTimeout(gone, 4200)')
css = (
 '#splash img.agoo{position:absolute;width:min(78vw,560px,calc(46vh / .4733));height:auto;max-width:none;max-height:none;object-fit:contain;opacity:0}'
 '#splash.show img.agoo,#splash.s2 img.agoo{opacity:0;transform:scale(.35)}'
 '#splash.show.s2.s3 img.agoo{opacity:1;transform:none;animation:agPop .95s cubic-bezier(.2,.9,.3,1.3) both,agFloat 3.2s ease-in-out .95s infinite}'
 '@keyframes agPop{0%{transform:scale(.35) rotate(-9deg)}55%{transform:scale(1.1) rotate(2.5deg)}100%{transform:scale(1) rotate(0)}}'
 '@keyframes agFloat{50%{transform:translateY(-1.4vh) rotate(-1.2deg)}}'
 'img.agoo-h{height:calc(8*var(--u));max-height:52px;min-height:32px;width:auto;object-fit:contain;display:block}'
 '.top img.gds{margin-left:auto}'
)
a = a.replace('</style>', css + '</style>', 1)
a = a.replace('href="pass.webmanifest"', 'href="pop.webmanifest"').replace('"pass-event.html"', '"pop-event.html"')
assert 'pass.webmanifest' not in a and 'pass-event' not in a
a = a.replace('<meta name="theme-color" content="#010201">', '<meta name="theme-color" content="#3A1C70">')
a = a.replace('</style>', 'html{background:#3A1C70!important}body{background:#3A1C70!important}</style>', 1)
# --- home screen: the big AGOO! wordmark before the handler slide
a = a.replace('if (S.jv == null) S.jv = 0; if (S.act == null', 'if (S.jv == null) S.jv = (S.ev && S.ev.id !== "default") ? 0 : -1; if (S.act == null', 1)
a = a.replace('    if (S.jv === 0) {\n      view.innerHTML = \'<div class="wz0w">', '    if (S.jv === -1) {\n      view.innerHTML = \'<div class="homew"><img class="homelogo" src="assets/agoo-logo.png" alt="Agoo!"><p class="homep">Describe it. Guess it. Beat the clock.</p><button class="btn" id="jhome" type="button">Play</button></div>\';\n      return;\n    }\n    if (S.jv === 0) {\n      view.innerHTML = \'<div class="wz0w">', 1)
a = a.replace('if (t.id === "jb0") { location.href = "gds.html"; return; }', 'if (t.id === "jb0") { S.jv = -1; render(); return; }'); assert 'S.jv = -1; render(); return; }' in a
a = a.replace('    if (t.id === "jbegin") {', '    if (t.id === "jhome") { S.jv = 0; render(); return; }\n    if (t.id === "jbegin") {', 1)
assert 'jhome' in a and 'homelogo' in a and 'S.jv = (S.ev' in a
a = a.replace('</style>', '.homew{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(2.4*var(--u));height:100%;text-align:center}.homelogo{height:calc(44*var(--u));max-width:82vw;width:auto;object-fit:contain;animation:agFloat 3.2s ease-in-out infinite}.homep{margin:0;font:700 clamp(14px,calc(3.2*var(--u)),24px) var(--head);color:#FFF8EC}</style>', 1)
a = a.replace('<link rel="manifest" href="pop.webmanifest">', '<link rel="manifest" href="pop.webmanifest"><link rel="apple-touch-icon" href="assets/pop-icon-180.png"><link rel="icon" type="image/png" href="assets/pop-icon-64.png">', 1)
a = a.replace('<meta name="apple-mobile-web-app-title" content="Pass">', '<meta name="apple-mobile-web-app-title" content="Agoo!">')
assert 'apple-touch-icon' in a and 'content="Agoo!"' in a
# --- faster splash (about 4 seconds in total)
for o,n in [('dl: Math.random() * .7,','dl: Math.random() * .35,'),('(t - p.dl) / 1.4)','(t - p.dl) / .9)'),('if (t > 1.9) reveal(); if (t > 3.0) stage2(t);','if (t > 1.1) reveal(); if (t > 1.8) stage2(t);'),
            ('(u - p.dl) / 1.0)','(u - p.dl) / .7)'),('if (u > 1.55) stage3();','if (u > 1.0) stage3();'),('fb = setTimeout(reveal, 3000)','fb = setTimeout(reveal, 1800)'),
            ('setTimeout(gone, 7400)','setTimeout(gone, 4300)'),('setTimeout(function () { stage2(1); }, 1200); setTimeout(stage3, 1400);','setTimeout(function () { stage2(1); }, 700); setTimeout(stage3, 900);'),
            ('setTimeout(gone, 4200)','setTimeout(gone, 2800)')]:
    assert a.count(o)==1,(a.count(o),o); a=a.replace(o,n)
a = a.replace('<button class="btn" id="jhome" type="button">Play</button></div>', '<button class="btn" id="jhome" type="button">Play</button><a class="tvl" href="pop-tv.html">Projector version</a></div>', 1)
assert 'pop-tv.html' in a
a = a.replace('</style>', '.tvl{color:#FFF8EC;font:700 calc(2.2*var(--u)) var(--sans);opacity:.85;text-decoration:underline}</style>', 1)
import base64
_ic = 'data:image/png;base64,' + base64.b64encode(open('assets/pop-icon-180.png', 'rb').read()).decode()
a = a.replace('<link rel="apple-touch-icon" href="assets/pop-icon-180.png">', '<link rel="apple-touch-icon" sizes="180x180" href="' + _ic + '">')
assert a.count('data:image/png;base64') == 2 and 'href="assets/pop-icon-180.png"' not in a
# --- homepage-friendly extras
a = a.replace('var HOME = "gds.html"', 'var HOME = "games.html"'); assert 'games.html"' in a
open('pop.html', 'w').write(a)
# service worker, manifest, event page
sw = open('pass-sw.js').read()
sw = re.sub(r'gcg-pass-v\d+', 'gcg-pop-v18', sw)
sw = sw.replace('Agoo: GDS', 'Agoo!').replace('pass.html', 'pop.html').replace('pass.webmanifest', 'pop.webmanifest')
for k in ['order', 'roles', 'tiers', 'facts', 'imgs', 'pics']:
    sw = sw.replace('assets/pass-%s.js' % k, 'assets/pop-%s.js' % k)
sw = re.sub(r'"assets/pass-img/[^"]*",?\s*', '', sw).replace('assets/pass-logo.png', 'assets/pop-logo.png')
sw = sw.replace('"assets/pop-logo.png"', '"assets/pop-logo.png", "assets/agoo-logo.png"')
assert 'agoo-logo' in sw
open('pop-sw.js', 'w').write(sw)
m = open('pass.webmanifest').read().replace('pass-icon-512-maskable', 'pop-icon-512').replace('pass-icon-', 'pop-icon-').replace('Agoo: GDS', 'Agoo!').replace('pass.html', 'pop.html').replace('#010201', '#F5EDDF').replace('#000000', '#F5EDDF')
m = m.replace('#030704', '#3A1C70').replace('"src":"assets/pop-icon-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"', '"src":"assets/pop-icon-512-m.png","sizes":"512x512","type":"image/png","purpose":"maskable"')
open('pop.webmanifest', 'w').write(m)
ev = open('pass-event.html').read().replace('Agoo: GDS', 'Agoo!')
ev = ev.replace('pass.html', 'pop.html').replace('gcg-pass-event', 'gcg-pop-event')
ev = ev.replace('"pop.html"', '"pop.html"')
ev = ev.replace('#35E07A', '#E34F38').replace('#050a07', '#F5EDDF').replace('rgba(53,224,122,', 'rgba(227,79,56,').replace('color:#eef5ef', 'color:#45265E').replace('color:#fff', 'color:#45265E').replace('color:#9bb7a4', 'color:#554A9B').replace('background:#0b140e', 'background:#FFFDF8').replace('color:#000', 'color:#fff')

open('pop-event.html', 'w').write(ev)
print('ok', len(a))
