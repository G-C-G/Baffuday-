import re as _re, sys as _sys0
_sys0.path.insert(0, '.')
import dp_follow as _fol
#!/usr/bin/env python3
"""Agoo: Design & Play. A re-skinned copy of the GDS edition: same game, new name, flyer colours (sky blue, lime, forest, stone).
Reads the GDS files, writes the dp-* files. Re-run after changing the GDS sources."""
import re, io
FILES = {  # source -> output
 'gds.html': 'dp.html', 'pass.html': 'dp-play.html', 'pass-host.html': 'dp-host.html', 'pass-show.html': 'dp-show.html',
 'pass-event.html': 'dp-event.html', 'pass-teams.html': 'dp-teams.html', 'pass-sw.js': 'dp-sw.js',
 'pass.webmanifest': 'dp-play.webmanifest', 'gds.webmanifest': 'dp.webmanifest',
 'assets/gds-field.js': 'assets/dp-field.js', 'assets/gds-splash.js': 'assets/dp-splash.js'}
LINKS = [  # names of files that move to dp-*
 ('pass-host.html', 'dp-host.html'), ('pass-show.html', 'dp-show.html'), ('pass-event.html', 'dp-event.html'), ('pass-teams.html', 'dp-teams.html'),
 ('pass-sw.js', 'dp-sw.js'), ('pass.webmanifest', 'dp-play.webmanifest'), ('gds.webmanifest', 'dp.webmanifest'),
 ('gds-field.js', 'dp-field.js'), ('gds-splash.js', 'dp-splash.js'), ('gds.html', 'dp.html'), ('pass.html', 'dp-play.html')]
COL = [
 ('rgba(0,0,0,', 'rgba(8,45,104,'), ('rgba(0, 0, 0, ', 'rgba(14, 58, 120, '),  # signboard greens in rgba form -> ink navy
 ('rgba(8,32,21,', 'rgba(8,45,104,'), ('rgba(6,24,15,', 'rgba(8,45,104,'), ('rgba(4,16,10,', 'rgba(8,45,104,'), ('rgba(2,6,3,', 'rgba(8,45,104,'), ('rgba(1,2,1,', 'rgba(8,45,104,'),  # flyer palette: lime accent, forest, dark signboard
 ('#35E07A', '#B8F52C'), ('#35e07a', '#b8f52c'), ('53,224,122', '184,245,44'), ('53, 224, 122', '184, 245, 44'),
 ('#7DF0A9', '#DCFB7B'), ('#7df0a9', '#dcfb7b'), ('#9DFFC4', '#E8FCA6'), ('#1B733E', '#168B48'),
 ('#010201', '#082D68'), ('#030704', '#082D68'), ('#050a07', '#082D68'), ('#050A07', '#082D68'), ('#04100A', '#0D3B80'), ('#031007', '#0D3B80'),
 ('#031008', '#0D3B80'), ('#0B140E', '#0D3B80'), ('#0C2A17', '#124A9E'), ('#082015', '#124A9E'),
 ('#EEF5EF', '#F7F5E9'), ('#eef5ef', '#f7f5e9'), ('238,245,239', '247,245,233'), ('238, 245, 239', '247, 245, 233'), ('#9BB7A4', '#BFD3B4')]
TXT = [
 ('Agoo: GDS Host', 'Agoo: Design & Play Host'), ('Agoo: GDS', 'Agoo: Design & Play'), ('Agoo<em>:</em> GDS', 'Agoo<em>:</em> Design & Play'),
 ('for the Game Development Summit 2026', 'for Design & Play 2026'), ('Game Development Summit 2026', 'Design & Play 2026'), ('Ghana Game Development Summit', 'Design & Play'),
 ('>GDS<', '>D&P<'), ('"GDS"', '"D&P"'), ('GDS Host', 'D&P Host'),
 ('the Game Development Summit', 'Design & Play'), ('Game Summit', 'Design & Play')]
KEYS = [('gcg-pass', 'gcg-dp'), ('gcg-host-', 'gcg-dph-'), ('gcg-show-', 'gcg-dps-')]
SKY = '[[60,158,232],[69,169,237],[84,178,240],[104,190,243],[168,219,250],[247,245,233],[255,255,255]]'
LOGO_S = '<img class="dpl" src="assets/dp-logo-s.png" alt="Design & Play">'
BIGCSS = '.gdsb{background:none;width:min(62vh,64vw);max-width:420px;height:auto;max-height:none;border-radius:0}.gdsb img{width:100%;height:auto;display:block;border-radius:0}'
SPECIAL = {
 'pass.html': [
 ('closest(".chips,.names,.sum,textarea")', 'closest(".chips,.names,.sum,textarea,#sugbox,.jl,.jp")'),
 ('var sgn = r > TILT_AT ? 1 : r < -TILT_AT ? -1 : 0;', 'var sgn = r > TILT_AT ? 1 : r < -4.4 ? -1 : 0;'),
 ('return \'<div class="rcv warn">No host rules on this phone. Scan the host&rsquo;s code with the Camera app.</div>\';', "return '';"),
 ('<h1>Agoo!</h1></div><div class="meta" id="meta">', '<h1>Agoo</h1></div><div class="meta" id="meta">'),
 ('Agoo! plays best in landscape', 'Agoo plays best in landscape'),
 
 ('assets/pass-roles.js', 'assets/dp-roles.js'),
 ('["art", "Artist or animator"],', '["art", "Artist or animator"], ["creative", "Graphic designer"], ["creative", "UI/UX designer"], ["creative", "Illustrator"], ["creative", "Product designer"], ["creative", "Creative director"],'),
 ('["biz", /produc|business', '["biz", /produc(?!t design)|business'),
 ('RSHORT = { voice: "Voice",', 'RSHORT = { creative: "Creative", voice: "Voice",'),
 ('["design", /designer|game design|level design|\\bux\\b|\\bui\\b/],', '["design", /designer|game design|level design|\\bux\\b|\\bui\\b/], ["creative", /graphic|ui\\/ux|\\bux\\b|\\bui\\b|illustrat|product design|creative director|art director|brand design|visual design|motion|figma|typograph/],'),
 ('function catOf(w) { var o = window.PASS_ORDER, i;', 'function catOf(w) { var o = window.PASS_ORDER, i; if (window.PASS_XC && window.PASS_XC[w]) return window.PASS_XC[w];'),
 ('var PAL = [[4, 10, 7], [8, 26, 17], [12, 48, 29], [17, 84, 49], [28, 130, 74], [53, 224, 122], [170, 252, 200]]', 'var PAL = ' + SKY),
   ('<span class="gds">GDS</span>', LOGO_S), ('<div class="gdsb">GDS</div>', '<div class="gdsb"><img src="assets/dp-logo.png" alt="Design & Play"></div>'),
   ('</style>', '.dpl{height:calc(8*var(--u));max-height:46px;min-height:30px;width:auto;display:block;border-radius:0;flex:0 0 auto}' + BIGCSS + '#splash .gdsb{background:none;width:min(62vh,64vw);max-width:420px;height:auto;max-height:none;border-radius:0}#splash .gdsb img{opacity:1!important;transform:none!important;position:static;height:auto;width:100%;max-width:none;max-height:none;display:block;border-radius:0}</style>')],
 'assets/gds-splash.js': [('<div class="gdsb">GDS</div>', '<div class="gdsb"><img src="assets/dp-logo.png" alt="Design & Play"></div>'), ('#splash.s3 .gdsb{opacity:1;transform:none}', '#splash.s3 .gdsb{opacity:1;transform:none}' + '#splash .gdsb{background:none;width:min(62vh,64vw);max-width:420px;height:auto;max-height:none;border-radius:0}#splash .gdsb img{opacity:1!important;transform:none!important;position:static;height:auto;width:100%;max-width:none;max-height:none;display:block;border-radius:0}')],
 'assets/gds-field.js': [
 ('function loop(ts) { requestAnimationFrame(loop); if (document.hidden || ts - lastT < (weak ? 60 : 33)) return; lastT = ts; draw(ts); }', 'var FI = weak ? 80 : 50, SCR = 0, dsum = 0, dn = 0, adapted = false; window.addEventListener("scroll", function () { SCR = performance.now(); }, { passive: true }); window.addEventListener("touchmove", function () { SCR = performance.now(); }, { passive: true }); function loop(ts) { requestAnimationFrame(loop); if (document.hidden || ts - lastT < FI || performance.now() - SCR < 220) return; lastT = ts; var a0 = performance.now(); draw(ts); dsum += performance.now() - a0; if (++dn === 20) { if (!adapted && dsum / dn > 6) { adapted = true; FI = 100; window.__qs = 1.7; size(); } dsum = 0; dn = 0; } }'),
 ('Math.round(Math.min(W, H) / (weak ? 96 : 128))', 'Math.round(Math.min(W, H) / (weak ? 96 : 128) * (window.__qs || 1))'),
 ('.top img[src*="pass-logo"]', '.top img[src*="dp-gcg"]'), ('[[4, 10, 7], [8, 26, 17], [12, 48, 29], [17, 84, 49], [28, 130, 74], [53, 224, 122], [170, 252, 200]]', SKY), ('"#030704"', '"#2A70B5"'),
   ("""sm.innerHTML = '<span style="font:800 12px Unbounded,sans-serif;letter-spacing:.12em;color:#000;background:#35e07a;border-radius:6px;padding:5px 8px">GDS</span><span>Game Development Summit 2026</span>';""", """sm.innerHTML = '<img src="assets/dp-logo-s.png" alt="Design & Play" style="height:52px;width:auto;display:block">';"""),
   ('top:12px;right:68px;height:46px', 'top:12px;left:14px;height:46px')],
 'pass-host.html': [
 ('e&&e.V&&e.V.t||4))}catch(x){return 2}', 'e&&e.V&&e.V.t||3))}catch(x){return 3}'),
 ('i<Math.max(N,T.reduce(function(m,d){return Math.max(m,d.slot+1)},0));i++)', 'i<Math.min(99,Math.max(N,T.length+1,T.reduce(function(m,d){return Math.max(m,d.slot+1)},0)));i++)'),
 ("g='<button class=\"go big\" id=\"revbtn\">All '+N+' teams are in. Show the results</button>'", "g='<button class=\"go big\" id=\"revbtn\">'+n+' teams are in. Show the results</button><div style=\"opacity:.8;margin-top:6px\">Played with more teams? Add the next result in the empty slot first.</div>'"),
 ('function expected(){', 'function expected(){try{var ov=+localStorage.getItem("gcg-dph-teams3");if(ov>=1&&ov<=99)return ov}catch(x){}'),
 (' $("slots").innerHTML=h;', ' h+=\'<div class="slot" style="grid-column:1/-1;display:flex;align-items:center;gap:12px;justify-content:center"><small>Teams playing</small><button data-tn="-1">&minus;</button><b>\'+N+\'</b><button data-tn="1">+</button></div>\';$("slots").innerHTML=h;'),
 (' else if(b.dataset.redo!=null){', ' else if(b.dataset.tn!=null){var nn=Math.max(1,Math.min(99,expected()+ +b.dataset.tn));try{localStorage.setItem("gcg-dph-teams3",nn)}catch(x){}render()}\n else if(b.dataset.redo!=null){'),
 ('function revShow(){clr();FX=[];RAIN=0;var e=$("rev"),s=RS[RI];if(!s){', _fol.JS + 'function showFollow(){clr();FX=[];RAIN=0;var e=$("rev");RPH="follow";e.className="on follow";e.innerHTML=' + repr(_fol.HTML) + ';cloudRun()}\nfunction revShow(){clr();FX=[];RAIN=0;var e=$("rev"),s=RS[RI];if(!s){if(RPH==="shown"){showFollow();return}'),
 ('$("rev").onclick=function(){if(RPH==="wait")', '$("rev").onclick=function(){if(RPH==="follow"){RPH="";revShow();return}if(RPH==="wait")'),
 ('#rev.on{display:flex}', '#rev.on{display:flex}' + _fol.CSS),
 
 ('(function(){var ED="pass",V0=', '(function(){var ED="dp",V0='),
 ('if(e0==="pop")ED="pop"', 'void 0'),
 ('var ed=(location.search.match(/ed=(pop|pass)/)||[])[1]||localStorage.getItem("gcg-host-ed")||"pass",e=', 'var ed="dp",e='),
 ('if(q0){ED=q0[1];localStorage.setItem("gcg-host-ed",ED)}', 'void 0'),
 ('+ED+".html?e=1&id="', '+"dp-play.html?e=1&id="'),
],
 'pass-show.html': [
 
 ('return \'<div class="ttl"><span class="k">\'', 'return \'<div class="ttl">\' + (POP ? "" : \'<img class="hero" src="assets/dp-logo.png" alt="Design & Play">\') + \'<span class="k">\''),
 ('what you do in games', 'what you do'),
 
 ('var ED = "pass", V0 =', 'var ED = "dp", V0 ='),
 ('if (e0 === "pop") ED = "pop";', ''),
 ('if (q0) { ED = q0[1]; localStorage.setItem("gcg-host-ed", ED); }', ''),
 ('+ ED + ".html?e=1&id="', '+ "dp-play.html?e=1&id="'),
 ('Every card is from games and the African games scene', 'Every card is from games, design and the creative industry'), ('{ base: [3, 8, 5], acc: [[53,224,122],[125,240,169],[27,140,74],[53,224,122]] }', '{}'),
   ('<span class="gl"><span class="stepn">GDS</span><span class="gsm">Game Development Summit 2026</span></span>', LOGO_S), ('</style>', '.dpl{height:13vmin;max-height:128px;width:auto;border-radius:0;display:block}</style>')],
 'pass-teams.html': [('<b id="n">4</b>', '<b id="n">3</b>'), ('(function(){var N=4;', '(function(){var N=3;'), ('g-c-g.github.io/Baffuday-/p</b>', 'g-c-g.github.io/Baffuday-/dp.html</b>')],
 'gds.html': [('every card is from games and the African games scene, so you meet', 'every card is from games, design and the creative industry, so you meet'), ("The game itself. Games, studios and Africa's gaming scene. Describe it, guess it, beat the clock.", "The game itself. Games, design and creative culture. Describe it, guess it, beat the clock."), ('<span class="gds">GDS</span><span class="sm">Game Development Summit 2026</span>', LOGO_S + '<span class="sm"></span>'), ('</style>', '.top img.dpl{margin-left:0;height:110px;width:auto;border-radius:0}</style>')],
}
N = '#0B3F8A'
OUT = '0 2px 0 %s,0 -2px 0 %s,2px 0 0 %s,-2px 0 0 %s,1.5px 1.5px 0 %s' % ((N,) * 5)
SKIN = ('<link rel="stylesheet" href="assets/dp-ui.css"><style id="dp-skin">#glow{background:radial-gradient(ellipse 70% 55% at 100% 0%,rgba(255,255,255,.5),rgba(255,255,255,0) 70%),radial-gradient(ellipse 55% 45% at 0% 100%,rgba(255,255,255,.35),rgba(255,255,255,0) 70%)!important}</style>')
def splash_fix(s):
    s = s.replace('#010201', '#45A9ED')
    s, n = _re.subn(r'g3\.fillStyle = "#35E07A";.*?g3\.fillText\("GDS"[^;]*;', 'var li = sp.querySelector(".gdsb img"); if (!li || !li.naturalWidth) return false; g3.drawImage(li, 0, (G - G * li.naturalHeight / li.naturalWidth) / 2, G, G * li.naturalHeight / li.naturalWidth);', s, flags=_re.S); assert n == 1
    for a, b in [('if (p3[k + 3] < 140 || p3[k + 1] < 120) continue;', 'if (p3[k + 3] < 140) continue;'),
                 ('Math.min(innerWidth, innerHeight) * .34, 200)', 'Math.min(innerWidth, innerHeight) * .66, 420)'),
                 ('s: Math.max(2, side / G * .95) }', 's: Math.max(2, side / G * .95), r: p3[k], g: p3[k + 1], b: p3[k + 2] }'),
                 ('(53 - 255) * z', '(p.r - 255) * z'), ('(224 - 200) * z', '(p.g - 200) * z'), ('(122 - 40) * z', '(p.b - 40) * z')]:
        assert a in s, a; s = s.replace(a, b)
    return s
NAVY = {'gds.html', 'pass-host.html', 'pass-event.html', 'pass-teams.html', 'pass-show.html'}
import json as _json, sys as _sys
_sys.path.insert(0, '.')
from dp_cards import CARDS as _CARDS
def build_roles():
    src = open('assets/pass-roles.js', encoding='utf-8').read()
    names = [c[0] for g, l in _CARDS for c in l]
    xt = {c[0]: c[1] for g, l in _CARDS for c in l}
    xf = {c[0]: c[2] for g, l in _CARDS for c in l}
    xc = {c[0]: g for g, l in _CARDS for c in l}
    add = ('\n// Designers Edition (Design & Play): a pool of cards for graphic, UI/UX, product and brand designers, illustrators, animators and creative directors.\n'
           'window.PASS_ROLES.creative = ' + _json.dumps(names) + ';\n'
           '(function () { var T = ' + _json.dumps(xt) + ', F = ' + _json.dumps(xf) + ', C = ' + _json.dumps(xc) + ', k;\n'
           '  window.PASS_XT = window.PASS_XT || {}; window.PASS_XF = window.PASS_XF || {}; window.PASS_XC = C;\n'
           '  for (k in T) if (!(k in window.PASS_XT)) window.PASS_XT[k] = T[k];\n'
           '  for (k in F) if (!(k in window.PASS_XF)) window.PASS_XF[k] = F[k]; })();\n')
    open('assets/dp-roles.js', 'w', encoding='utf-8').write(src + add)
build_roles()

def conv(src, out):
    s = open(src, encoding='utf-8').read()
    for a, b in SPECIAL.get(src, []):
        assert a in s, (src, a[:50]); s = s.replace(a, b)
    if src == 'pass.html':
        assert 'function go() { clearTimeout(fb); if (reduce' in s; s = s.replace('function go() { clearTimeout(fb); if (reduce', 'function go() { clearTimeout(fb); clearTimeout(endT); endT = setTimeout(gone, 3600); if (reduce')
        assert 'if (img.complete && img.naturalWidth) go(); else { img.addEventListener("load", go);' in s; s = s.replace('if (img.complete && img.naturalWidth) go(); else { img.addEventListener("load", go);', 'var li0 = sp.querySelector(".gdsb img"), went = false; function both() { return img.complete && img.naturalWidth && li0 && li0.complete && li0.naturalWidth; } function chk() { if (!went && both()) { went = true; go(); } } if (both()) chk(); else { img.addEventListener("load", chk); if (li0) li0.addEventListener("load", chk);')
    if src.endswith('splash.js') or src == 'pass.html': s = splash_fix(s)
    s = s.replace('assets/pass-logo.png', 'assets/dp-gcg.png')
    s = _re.sub(r'https://fonts\.googleapis\.com/css2\?[^"\']*', 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Manrope:wght@500;600;700;800&family=Space+Mono:wght@700&display=swap', s)
    s = s.replace('Outfit', 'Manrope').replace('Unbounded', 'Manrope')
    for a, b in TXT: s = s.replace(a, b)
    if src == 'pass-show.html': s = s.replace('color:var(--ac)', 'color:#0F55B8')
    if src in NAVY: 
        for a, b in [('#EEF5EF', '#082D68'), ('#eef5ef', '#082d68'), ('238,245,239', '8,45,104'), ('238, 245, 239', '8, 45, 104')]: s = s.replace(a, b)
    for a, b in KEYS: s = s.replace(a, b)
    for a, b in [('t:2,s:10,n:1,', 't:3,s:8,n:1,'), ('t: 2, s: 10, n: 1,', 't: 3, s: 8, n: 1,'), ('+g("t", 2) || 2', '+g("t", 3) || 3'), ('+g("s", 10) || 10', '+g("s", 8) || 8'), ('t: 2, s: 10 }', 't: 3, s: 8 }')]: s = s.replace(a, b)
    s = s.replace('gcg-dp-event', 'gcg-dp-event3')
    if src in ('pass-host.html', 'pass-show.html'): s = s.replace('"-event"', '"-event3"')
    for a, b in LINKS: s = s.replace(a, b)
    for a, b in COL: s = s.replace(a, b)
    s = s.replace('rgba(5,10,7,', 'rgba(8,45,104,').replace('rgba(10,40,22,', 'rgba(11,63,138,')
    def _scrim(m):  # dark haze behind text becomes a soft white sky haze
        def f(k):
            r, g, b, a = int(k.group(1)), int(k.group(2)), int(k.group(3)), float(k.group(4))
            return 'rgba(255,255,255,%.2f)' % min(.5, a) if (r <= 20 and g <= 44 and b <= 130) else k.group(0)
        return _re.sub(r'rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([.\d]+)\)', f, m.group(0))
    s = _re.sub(r'(?:radial|linear)-gradient\([^;}"]*', _scrim, s)
    def _glow(m):  # no grey or black halos around boards: a light white glow instead
        return _re.sub(r'rgba\(\s*(?:14\s*,\s*58\s*,\s*120|22\s*,\s*84\s*,\s*160|11\s*,\s*63\s*,\s*138)\s*,\s*([.\d]+)\)', lambda k: 'rgba(255,255,255,%.2f)' % min(.6, float(k.group(1))), m.group(0))
    s = _re.sub(r'(?:box-shadow|filter):[^;}"]*', _glow, s)
    if src.endswith('.js') and 'sw' in src: s = _re.sub(r'gcg-dp-v(\d+)', lambda m: 'gcg-dp-v%d' % (int(m.group(1)) + 20), s).replace('"pass.html"', '"dp-play.html"')
    if out.endswith('.html'):
        s = s.replace('</head>', SKIN + '</head>', 1)
        if out in ('dp-host.html', 'dp-show.html'): s = s.replace('</head>', '<style>.seg2,#ed{display:none!important}</style></head>', 1)
        if out in ('dp-host.html', 'dp-event.html', 'dp-teams.html'): s = s.replace('</head>', '<style>body{padding-top:68px!important}</style></head>', 1)
        if out == 'dp-play.html': s = s.replace('</body>', '<script src="assets/dp-ui.js" defer></script></body>', 1)
    if src == 'pass-sw.js': s = s.replace('"assets/pass-roles.js"', '"assets/dp-roles.js"')
    if src == 'pass-sw.js': s = s.replace('"dp-play.html", ', '"dp-play.html", "assets/dp-ui.css", "assets/dp-ui.js", "assets/dp-logo.png", ', 1)
    open(out, 'w', encoding='utf-8').write(s)
for a, b in FILES.items(): conv(a, b)
print('wrote', len(FILES), 'files')
