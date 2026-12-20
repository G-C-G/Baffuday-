# Agoo! (generic) splash: the GCG logo bursts into confetti, then A G O O ! pop in one by one, the crown drops on
# and the stars sparkle. Patches pop.html and pop-sw.js in place (mkpop.py can no longer be re-run on the current
# pass.html). Safe to run twice. Letter pieces: assets/agoo-p0..5.png (crown, A, G, O, O, !), cut from agoo-logo.png.
import json
META = [  # name, left, top, width, height (percent of the 900x426 logo)
 ('crown', 7.333, 0.235, 20.111, 35.915), ('A', 0.111, 28.873, 31.556, 70.892), ('G', 30.111, 31.69, 22.556, 56.573),
 ('O1', 46.889, 36.854, 21.556, 52.817), ('O2', 64.0, 35.446, 22.778, 54.225), ('bang', 81.778, 25.117, 18.111, 65.728)]
ORDER = [(1, 0.00), (2, 0.16), (3, 0.32), (4, 0.48), (5, 0.64), (0, 0.98)]   # piece, delay in seconds; crown lands last
SPARKS = [(19.3, 55.9, 11, 1.05, 1.7), (25.9, 3.3, 6.5, 1.55, 2.3), (8.9, 18.8, 5.5, 1.95, 2.0), (17.2, 8.9, 5, 2.3, 2.6), (92.8, 27, 6.5, 1.75, 2.2), (77.8, 37, 5, 2.45, 1.9)]
html = '<div class="agoo" role="img" aria-label="Agoo!">'
for k, d in ORDER:
    n, l, t, w, h = META[k]
    html += '<i class="%s" style="left:%s%%;top:%s%%;width:%s%%;height:%s%%;background-image:url(assets/agoo-p%d.png);--d:%ss"></i>' % ('lp cr' if k == 0 else 'lp', l, t, w, h, k, d)
for x, y, s, d, t in SPARKS:
    html += '<b class="spk" style="left:%s%%;top:%s%%;--s:%s%%;--d:%ss;--t:%ss"></b>' % (x, y, s, d, t)
html += '</div>'
a = open('pop.html').read()
if 'lcrown' in a:
    print('already patched'); raise SystemExit
def rep(o, n):
    global a
    assert a.count(o) == 1, (a.count(o), o[:80]); a = a.replace(o, n)
rep('<img class="agoo" src="assets/agoo-logo.png" alt="Agoo!">', html)
i0 = a.index('var u = t - s2t;'); i1 = a.index('if (u > 1.0) stage3();') + len('if (u > 1.0) stage3();')
a = a[:i0] + """var u = t - s2t;
        // the GCG logo bursts into confetti in the AGOO! colours while the letters pop in
        for (i = 0; i < Q.length; i++) { p = Q[i]; e = Math.min(1, u / 1.15); if (e >= 1) break;
          x = p.sx + ((p.sx - W / 2) * 1.5 + Math.sin(p.ph * 7) * 90) * u * .5; y = p.sy + ((p.sy - H / 2) * 1.5 - 110 + Math.cos(p.ph * 5) * 70) * u * .5 + 260 * u * u;
          cx.fillStyle = "rgb(" + p.r + "," + p.g + "," + p.b + ")"; cx.globalAlpha = 1 - e * e; z = p.s * 1.5 * (1 - e * .5); cx.fillRect(x, y, z, z); }
        if (u > .12) stage3();""" + a[i1:]
rep('if (s3) { raf = requestAnimationFrame(frame); return; }', 'if (s3 && t - s2t > 1.4) { cx.clearRect(0, 0, W, H); return; }')
rep('var endT = setTimeout(gone, 4300)', 'var endT = setTimeout(gone, 5600)')
rep('setTimeout(stage3, 900); clearTimeout(endT); setTimeout(gone, 2800);', 'setTimeout(stage3, 900); clearTimeout(endT); setTimeout(gone, 3800);')
STAR = 'polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)'
css = ('#splash.s3 canvas{opacity:1}'
 '#splash div.agoo{position:absolute;width:min(78vw,560px,calc(46vh / .4733));aspect-ratio:900/426;pointer-events:none}'
 '#splash.s3 div.agoo{animation:agFloat 3.2s ease-in-out 2.2s infinite}'
 '#splash .lp{position:absolute;background-size:100% 100%;background-repeat:no-repeat;opacity:0;transform-origin:50% 100%}'
 '#splash.s3 .lp{animation:lpop .62s cubic-bezier(.25,.9,.35,1) var(--d) both}'
 '#splash.s3 .lp.cr{transform-origin:50% 88%;animation:lcrown .75s cubic-bezier(.25,.9,.35,1) var(--d) both,crownW 3.4s ease-in-out 2.4s infinite}'
 '@keyframes lpop{0%{opacity:0;transform:translateY(55%) scale(.15) rotate(-16deg)}30%{opacity:1}52%{transform:translateY(-14%) scale(1.16,.9) rotate(3deg)}74%{transform:translateY(3%) scale(.95,1.07) rotate(-1deg)}100%{opacity:1;transform:none}}'
 '@keyframes lcrown{0%{opacity:0;transform:translateY(-170%) rotate(-35deg) scale(.7)}30%{opacity:1}45%{transform:translateY(8%) rotate(8deg) scale(1.08,.92)}65%{transform:translateY(-6%) rotate(-5deg)}82%{transform:translateY(1%) rotate(2deg)}100%{opacity:1;transform:none}}'
 '@keyframes crownW{0%,40%,100%{transform:none}10%{transform:rotate(-6deg)}22%{transform:rotate(4deg)}32%{transform:rotate(-2deg)}}'
 '#splash .spk{position:absolute;width:var(--s);aspect-ratio:1;transform:translate(-50%,-50%) scale(0);opacity:0}'
 '#splash .spk::before{content:"";position:absolute;left:-40%;top:-40%;right:-40%;bottom:-40%;border-radius:50%;background:radial-gradient(circle,rgba(255,244,214,.85),rgba(255,244,214,0) 62%)}'
 '#splash .spk::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:#fff;clip-path:' + STAR + '}'
 '#splash.s3 .spk{animation:spk var(--t) ease-in-out var(--d) infinite}'
 '@keyframes spk{0%{opacity:0;transform:translate(-50%,-50%) scale(0) rotate(0)}30%{opacity:1;transform:translate(-50%,-50%) scale(1.15) rotate(50deg)}60%{opacity:0;transform:translate(-50%,-50%) scale(0) rotate(90deg)}100%{opacity:0;transform:translate(-50%,-50%) scale(0) rotate(90deg)}}'
 '@media (prefers-reduced-motion:reduce){#splash.s3 .lp,#splash.s3 .lp.cr{animation:none;opacity:1}#splash.s3 div.agoo{animation:none}#splash .spk{display:none}}')
rep('</style>', css + '</style>') if a.count('</style>') == 1 else None
if 'lcrown' not in a:
    a = a.replace('</style>', css + '</style>', 1)
assert 'lcrown' in a and 'agoo-p1.png' in a
open('pop.html', 'w').write(a)
sw = open('pop-sw.js').read()
if 'agoo-p0.png' not in sw:
    assert '"assets/agoo-logo.png"' in sw
    sw = sw.replace('"assets/agoo-logo.png"', '"assets/agoo-logo.png", ' + ', '.join('"assets/agoo-p%d.png"' % i for i in range(6)), 1)
    sw = sw.replace('gcg-pop-v18', 'gcg-pop-v19')
    open('pop-sw.js', 'w').write(sw)
print('patched')
