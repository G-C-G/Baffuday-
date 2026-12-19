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
COL = [  # signboard greens in rgba form -> ink navy
 ('rgba(8,32,21,', 'rgba(20,38,66,'), ('rgba(6,24,15,', 'rgba(16,30,54,'), ('rgba(4,16,10,', 'rgba(14,26,46,'), ('rgba(2,6,3,', 'rgba(12,22,40,'), ('rgba(1,2,1,', 'rgba(12,22,40,'),  # flyer palette: lime accent, forest, dark signboard
 ('#35E07A', '#B5F23B'), ('#35e07a', '#b5f23b'), ('53,224,122', '181,242,59'), ('53, 224, 122', '181, 242, 59'),
 ('#7DF0A9', '#D8F87F'), ('#7df0a9', '#d8f87f'), ('#9DFFC4', '#E4FBA0'), ('#1B733E', '#2E8B3E'),
 ('#010201', '#0F1A2C'), ('#030704', '#0F1A2C'), ('#050a07', '#0F1A2C'), ('#050A07', '#0F1A2C'), ('#04100A', '#14233A'), ('#031007', '#14233A'),
 ('#031008', '#14233A'), ('#0B140E', '#14233A'), ('#0C2A17', '#1D3556'), ('#082015', '#1D3556'),
 ('#EEF5EF', '#F3F0E3'), ('#eef5ef', '#f3f0e3'), ('238,245,239', '243,240,227'), ('238, 245, 239', '243, 240, 227'), ('#9BB7A4', '#BFD3B4')]
TXT = [
 ('Agoo: GDS Host', 'Agoo: Design & Play Host'), ('Agoo: GDS', 'Agoo: Design & Play'), ('Agoo<em>:</em> GDS', 'Agoo<em>:</em> Design & Play'),
 ('for the Game Development Summit 2026', 'for Design & Play 2026'), ('Game Development Summit 2026', 'Design & Play 2026'), ('Ghana Game Development Summit', 'Design & Play'),
 ('>GDS<', '>D&P<'), ('"GDS"', '"D&P"'), ('GDS Host', 'D&P Host'),
 ('the Game Development Summit', 'Design & Play'), ('Game Summit', 'Design & Play')]
KEYS = [('gcg-pass', 'gcg-dp'), ('gcg-host-', 'gcg-dph-'), ('gcg-show-', 'gcg-dps-')]
SKY = '[[96,174,237],[106,183,241],[118,192,244],[132,201,247],[176,221,251],[246,250,255],[255,255,255]]'
LOGO_S = '<img class="dpl" src="assets/dp-logo-s.png" alt="Design & Play">'
BIGCSS = '.gdsb{background:none;width:min(62vh,64vw);max-width:420px;height:auto;max-height:none;border-radius:0}.gdsb img{width:100%;height:auto;display:block;border-radius:6%}'
SPECIAL = {
 'pass.html': [('var PAL = [[4, 10, 7], [8, 26, 17], [12, 48, 29], [17, 84, 49], [28, 130, 74], [53, 224, 122], [170, 252, 200]]', 'var PAL = ' + SKY),
   ('<span class="gds">GDS</span>', LOGO_S), ('<div class="gdsb">GDS</div>', '<div class="gdsb"><img src="assets/dp-logo.png" alt="Design & Play"></div>'),
   ('</style>', '.dpl{height:calc(8*var(--u));max-height:46px;min-height:30px;width:auto;display:block;border-radius:8px;flex:0 0 auto}' + BIGCSS + '.meta{text-shadow:0 1px 0 rgba(10,40,22,.9),0 0 8px rgba(10,40,22,.6)}</style>')],
 'assets/gds-splash.js': [('<div class="gdsb">GDS</div>', '<div class="gdsb"><img src="assets/dp-logo.png" alt="Design & Play"></div>'), ('#splash.s3 .gdsb{opacity:1;transform:none}', '#splash.s3 .gdsb{opacity:1;transform:none}' + '#splash .gdsb{background:none;width:min(62vh,64vw);max-width:420px;height:auto;max-height:none;border-radius:0}#splash .gdsb img{opacity:1!important;transform:none!important;position:static;height:auto;width:100%;max-width:none;max-height:none;display:block;border-radius:6%}')],
 'assets/gds-field.js': [('[[4, 10, 7], [8, 26, 17], [12, 48, 29], [17, 84, 49], [28, 130, 74], [53, 224, 122], [170, 252, 200]]', SKY), ('"#030704"', '"#2A70B5"'),
   ("""sm.innerHTML = '<span style="font:800 12px Unbounded,sans-serif;letter-spacing:.12em;color:#000;background:#35e07a;border-radius:6px;padding:5px 8px">GDS</span><span>Game Development Summit 2026</span>';""", """sm.innerHTML = '<img src="assets/dp-logo-s.png" alt="Design & Play" style="height:46px;width:auto;border-radius:8px;display:block">';"""),
   ('top:12px;right:68px;height:46px', 'top:12px;left:14px;height:46px')],
 'pass-show.html': [('{ base: [3, 8, 5], acc: [[53,224,122],[125,240,169],[27,140,74],[53,224,122]] }', '{}'),
   ('<span class="gl"><span class="stepn">GDS</span><span class="gsm">Game Development Summit 2026</span></span>', LOGO_S), ('</style>', '.dpl{height:13vmin;max-height:128px;width:auto;border-radius:12px;display:block}</style>')],
 'gds.html': [('<span class="gds">GDS</span><span class="sm">Game Development Summit 2026</span>', LOGO_S + '<span class="sm"></span>'), ('</style>', '.top img.dpl{margin-left:0;height:96px;width:auto;border-radius:12px}</style>')],
}
SKIN = '<style id="dp-skin">h1,h2,h3,.lead,p.lead,.small,.note,.wzp,.wzh,.hbig,#word,.big,.tt,.tn{text-shadow:0 2px 0 rgba(10,40,22,.85),0 0 14px rgba(10,40,22,.55)}button,a.card,.card,.panel,.chip,input,textarea{text-shadow:none}</style>'
import re as _re
def splash_fix(s):
    s = s.replace('#010201', '#69B2F0')
    s, n = _re.subn(r'g3\.fillStyle = "#35E07A";.*?g3\.fillText\("GDS"[^;]*;', 'var li = sp.querySelector(".gdsb img"); if (!li || !li.naturalWidth) return false; g3.drawImage(li, 0, (G - G * li.naturalHeight / li.naturalWidth) / 2, G, G * li.naturalHeight / li.naturalWidth);', s, flags=_re.S); assert n == 1
    for a, b in [('if (p3[k + 3] < 140 || p3[k + 1] < 120) continue;', 'if (p3[k + 3] < 140) continue;'),
                 ('Math.min(innerWidth, innerHeight) * .34, 200)', 'Math.min(innerWidth, innerHeight) * .66, 420)'),
                 ('s: Math.max(2, side / G * .95) }', 's: Math.max(2, side / G * .95), r: p3[k], g: p3[k + 1], b: p3[k + 2] }'),
                 ('(53 - 255) * z', '(p.r - 255) * z'), ('(224 - 200) * z', '(p.g - 200) * z'), ('(122 - 40) * z', '(p.b - 40) * z')]:
        assert a in s, a; s = s.replace(a, b)
    return s
def conv(src, out):
    s = open(src, encoding='utf-8').read()
    for a, b in SPECIAL.get(src, []):
        assert a in s, (src, a[:50]); s = s.replace(a, b)
    if src.endswith('splash.js'): s = splash_fix(s)
    for a, b in TXT: s = s.replace(a, b)
    for a, b in KEYS: s = s.replace(a, b)
    for a, b in LINKS: s = s.replace(a, b)
    for a, b in COL: s = s.replace(a, b)
    if src.endswith('.js') and 'sw' in src: s = s.replace('gcg-dp-v', 'gcg-dp-v').replace('"pass.html"', '"dp-play.html"')
    if out.endswith('.html'): s = s.replace('</head>', SKIN + '</head>', 1)
    open(out, 'w', encoding='utf-8').write(s)
for a, b in FILES.items(): conv(a, b)
print('wrote', len(FILES), 'files')
