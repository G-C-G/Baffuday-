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
rep('<title>Agoo!</title>', '<title>Agoo! Generic edition</title>')
rep('content="Agoo!"', 'content="Agoo! Generic"')
for k in ['order', 'roles', 'tiers', 'facts', 'imgs', 'pics']:
    rep('assets/pass-%s.js' % k, 'assets/pop-%s.js' % k)
rep('"pass-sw.js",{scope:"./pass.html"}', '"pop-sw.js",{scope:"./pop.html"}')
rep('var KEY = "gcg-pass-v2";', 'var KEY = "gcg-pop-v1";')
for k in ['gcg-pass-intro', 'gcg-pass-inst', 'gcg-pass-adv', 'gcg-pass-splash']:
    a = a.replace(k, k.replace('pass', 'pop'))
a = a.replace('<span class="gds">GDS</span><h1>Agoo!</h1>', '<span class="gds">GCG</span><h1>Agoo! <small>Generic</small></h1>')
a = a.replace('<div class="gdsb">GDS</div>', '<div class="gdsb">GCG</div>').replace('g3.fillText("GDS"', 'g3.fillText("GCG"')
a = a.replace('name: "Agoo!", short_name: "Agoo!"', 'name: "Agoo! Generic", short_name: "Agoo!"').replace('open Agoo! from', 'open Agoo! Generic from')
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
# --- homepage-friendly extras
open('pop.html', 'w').write(a)
# service worker, manifest, event page
sw = open('pass-sw.js').read()
sw = re.sub(r'gcg-pass-v\d+', 'gcg-pop-v1', sw)
sw = sw.replace('pass.html', 'pop.html').replace('pass.webmanifest', 'pop.webmanifest')
for k in ['order', 'roles', 'tiers', 'facts', 'imgs', 'pics']:
    sw = sw.replace('assets/pass-%s.js' % k, 'assets/pop-%s.js' % k)
sw = re.sub(r'"assets/pass-img/[^"]*",?\s*', '', sw).replace('assets/pass-logo.png', 'assets/pop-logo.png')
open('pop-sw.js', 'w').write(sw)
m = open('pass.webmanifest').read().replace('pass-icon-512-maskable', 'pop-icon-512').replace('pass-icon-', 'pop-icon-').replace('Agoo!', 'Agoo! Generic').replace('pass.html', 'pop.html').replace('#010201', '#F5EDDF').replace('#000000', '#F5EDDF')
open('pop.webmanifest', 'w').write(m)
ev = open('pass-event.html').read()
ev = ev.replace('pass.html', 'pop.html').replace('gcg-pass-event', 'gcg-pop-event')
ev = ev.replace('"pop.html"', '"pop.html"').replace('Agoo!', 'Agoo! Generic')
ev = ev.replace('#35E07A', '#E34F38').replace('#050a07', '#F5EDDF').replace('rgba(53,224,122,', 'rgba(227,79,56,').replace('color:#eef5ef', 'color:#45265E').replace('color:#fff', 'color:#45265E').replace('color:#9bb7a4', 'color:#554A9B').replace('background:#0b140e', 'background:#FFFDF8').replace('color:#000', 'color:#fff')
ev = ev.replace('<title>Agoo!: Host settings', '<title>Agoo! Generic: Host settings')
open('pop-event.html', 'w').write(ev)
print('ok', len(a))
