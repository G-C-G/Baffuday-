# Builds home.html: Agoo! for a family or a group of friends, played at home.
#   one person types the names, picks 2 to 4 teams, the game splits them (equal turns: a smaller team's player goes twice),
#   each team plays on its own phone from a link, you can say the answer or say "Agoo" (voice), and results come back to a scoreboard.
# Built from pop-voice.html (which is pop.html plus the voice mode). Order:  python3 -I pop_voice.py  then  python3 -I mkhome.py
a = open('pop-voice.html').read()
def rep(o, n, cnt=1):
    global a
    assert a.count(o) == cnt, (a.count(o), o[:90]); a = a.replace(o, n)

# ---- identity and storage: its own saved game, its own manifest, its own home link
rep('<title>Agoo! voice test</title>', '<title>Agoo! at home</title>')
# field colours: only the palette. word cards use the pairing colour, the other screens use yellow, pink and ivory so the plum text stays readable
rep('BOLD = [[215, 226, 162], [244, 181, 198], [175, 200, 237], [230, 201, 79], [231, 168, 208], [231, 160, 75]]', 'BOLD = [[242, 183, 53], [237, 79, 131], [247, 240, 223], [247, 240, 223], [242, 183, 53], [237, 79, 131]]')
rep('if (ph === "word") c = BOLD[i % 6];', 'if ((ph === "word" || ph === "practice") && window.__pb) c = window.__pb; else if (ph === "word") c = BOLD[i % 6];')
rep('else if (ph === "miss") c = [227, 79, 56]; else if (ph === "swap") c = [230, 201, 79];', 'else if (ph === "miss") c = [237, 79, 131]; else if (ph === "swap") c = [242, 183, 53];')
rep('else c = [58, 28, 112];', 'else c = [50, 25, 79];')
# the tilt hint chip sat on top of the Wrong button and buttons are the default here, so it goes
rep('chip("No tilt on this phone: use the buttons", false)', 'void 0')
# a manual Correct is a lesson for the voice: remember what the phone heard just before it
rep('practiceHit("ok", "btn"); else correct(); }', 'practiceHit("ok", "btn"); else { if (window.__voiceLearn) window.__voiceLearn(); correct(); } }')
# only two outcomes: Correct, or Agoo (+5 seconds). No Wrong button.
_lb = '(S.missWhy === "time" ? "Time&rsquo;s up" : "Wrong")'
assert a.count(_lb) == 1, a.count(_lb)
a = a.replace(_lb, '"Time&rsquo;s up"')
_wb = '<button class="act wrong" id="wrong" type="button"><i>&#10007;</i> Wrong</button>'
assert a.count(_wb) == 2, a.count(_wb)
a = a.replace(_wb, '')

# ?fresh is a true clean start: it also forgets the family's names, ages, voices, scores, saved game and the rules screen
rep('Object.keys(localStorage).forEach(function (k) { if (k.indexOf("gcg-pass") === 0) localStorage.removeItem(k); });', 'Object.keys(localStorage).forEach(function (k) { if (/^gcg-(pass|home|agoo|pop)/.test(k)) localStorage.removeItem(k); });')
rep('Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf("gcg-pass") === 0) sessionStorage.removeItem(k); });', 'Object.keys(sessionStorage).forEach(function (k) { if (/^gcg-(pass|home|agoo|pop)/.test(k)) sessionStorage.removeItem(k); });')
# tilt DOWN = Correct. Tilt up does nothing: skipping is by saying Agoo or the button. ?notilt turns tilt off.
rep('var IOSD = /iPhone', 'var HMTILT = !/[?&]notilt\\b/.test(location.search); var IOSD = /iPhone')
rep('else { tiltArmed = false; tiltLast = now; if (S.phase === "practice") practiceHit("wrong", "tilt"); else if (S.skipLeft) skipCard(); else missCard("wrong"); }', 'else { tiltArmed = false; tiltLast = now; }')
rep('if (S.phase === "practice") practiceHit("ok", "tilt"); else correct(); }', 'if (S.phase === "practice") practiceHit("ok", "tilt"); else { if (window.__voiceLearn) window.__voiceLearn(); correct(); } }')
rep(' + tk(p.b, "Tilt UP = Wrong")', '')
# checkerboard: a tonal checker that swaps in on every other card, and a black and white finish-line strip on the setup and result screens
rep('<div id="glow"></div><canvas id="morph"></canvas>', '<div id="glow"></div><canvas id="morph"></canvas><div id="chk"></div>')
rep('syncShape(); syncPause(); }', 'syncShape(); syncPause(); chkSync(); }')
# Gold Coast Games shows only in the opening splash, never again after it
rep('<img class="gds" src="assets/pop-logo.png" alt="Gold Coast Games">', '')
rep('view.innerHTML = \'<img class="logo rl" src="assets/pop-logo.png" alt="Gold Coast Games"><div class="rv">', 'view.innerHTML = \'<div class="rv">')
rep('var KEY = "gcg-pop-voice-v1";', 'var KEY = "gcg-home-v1";')
rep('<link rel="manifest" href="pop.webmanifest">', '<link rel="manifest" href="home.webmanifest">')
rep('var HOME = "games.html"', 'var HOME = "home.html"')
# the global touchmove block must let the setup screens scroll (the same fix the GDS and Design & Play editions already have)
rep('closest(".chips,.names,.sum,textarea")', 'closest(".chips,.names,.sum,textarea,.hm,.jp")')
# the setup screen replaces the event sign-in and the old setup screen
rep('({ setup: setupView, join: joinView,', '({ setup: hmView, join: hmView, rules: hmRulesView,')
rep('applyEvent(); render();\n})();', 'hmBoot(); render();\n})();')
# the word screen says Agoo, like the voice rule
rep('<i>&#8631;</i> Pass (', '<i>&#8631;</i> Agoo! (')
rep('Tilt the screen down for Correct, up for Wrong. Or tap a button.', 'Tilt the screen down when you get it. Say Agoo to move on. Or tap a button.')
# voice is on by default here; its pill only shows on the practice and word screens
rep('rec = null, on = false, running = false,', 'rec = null, on = true, running = false,')
rep("if (Date.now() < noteT + 50) paint(); else if (noteT) { noteT = 0; paint(); } }, 300);", "if (noteT && Date.now() >= noteT) noteT = 0; paint(); }, 300);")
# no test round at home: a finished set-up goes straight to "who goes first" and the game
rep('!/[?&]practice=1/.test(location.search)) ? "first" : "practice"; S.pr = null;', '!/[?&]practice=1/.test(location.search)) ? "first" : (hmGet(HML, 0) ? "first" : "rules"); S.pr = null;')
# age bands pick the difficulty of the card for whoever holds the phone: under 13 get easy cards, 8 to 12 mix easy and medium
rep('function tierFor(i) { var d = S.df | 0,', 'function tierFor(i) { var ag = S.ages && S.ages[S.current]; if (ag === "k1") return 1; if (ag === "k2") return i % 2 ? 2 : 1; var d = S.df | 0,')
rep('function seenHas(w) { return S.seen.indexOf(w) > -1; }', 'function seenHas(w) { return S.seen.indexOf(w) > -1 || (S.ban && S.ban.indexOf(w) > -1); }')
rep('else if (id === "pgo" || id === "pskip") { S.pr = null; S.phase = "first"; render(); }', 'else if (id === "pgo" || id === "pskip") { hmSet(HML, 1); S.pr = null; S.phase = "first"; render(); }')
rep('<i>&#9654;</i> Start the game</button>', '<i>&#9654;</i> We are ready. Start for real</button>')
rep('(S.phase === "setup" || S.phase === "join" || S.phase === "practice") ? ""', '(S.phase === "setup" || S.phase === "join" || S.phase === "practice" || S.phase === "rules") ? ""')
rep('if (S.phase !== "word" || !S.skipLeft) return; S.skipLeft--;', 'if (S.phase !== "word" || !S.skipLeft) return; S.skipLeft--; S.t0 -= 5000;')
rep("Agoo! (' + S.skipLeft + ')</button>", "Agoo! +5s</button>")
rep('<script src="assets/pop-order.js"></script>', '<script src="assets/pop-order.js"></script><script src="assets/wa-deck.js"></script><script src="assets/recap-2026.js"></script>'+"".join('<script src="assets/%s"></script>' % f for f in sorted(__import__("os").listdir("assets")) if f.startswith("pack-") and f.endswith(".js")))
rep('var fact = factFor(S.missWord);', 'var fact = (window.PASS_REV && window.PASS_REV[S.missWord]) || factFor(S.missWord);')
rep('S.skipLeft--; S.t0 -= 5000;', 'hmReveal(S.word); S.skipLeft--; S.t0 -= 5000;')
rep('pill.textContent = t;', 'pill.style.display = (S.phase === "word" || S.phase === "practice") ? "block" : "none"; pill.textContent = t;')
# the finished screen: no host QR. Send the result to whoever keeps score, or add it to the scoreboard on this phone.
OLD_RC = '</div><div class="rc"><div class="qrcard"><canvas id="qrc" width="10" height="10"></canvas></div><div class="note">Host: scan to log this result</div><div class="row"><button class="btn ghost" id="again">Play again</button><button class="btn ghost plain" id="newteam">New team</button></div></div></div>'
NEW_RC = '</div><div class="rc">\' + hmDone() + \'</div></div>'
rep(OLD_RC, NEW_RC)

HOME = r'''
  // ---------- HOME: Agoo! for a family or a group of friends ----------
  // One person types the names and picks the number of teams. The game splits them. Each team plays on its own phone from a link
  // (or the teams take the same phone in turn). Every team gets the same turns: if a team is a player short, one of its players goes twice.
  var HML = "gcg-home-learned", HMQ = "gcg-home-prof", HMP = "gcg-home-people", HMB = "gcg-home-board", HMS = "gcg-home-setup", HMCO = "gcg-home-co", HMRO = "gcg-home-roster", HMF = "gcg-home-fast", HMV = "gcg-home-voice", HMSALT = "agoo.2026.lb", HMMIN = 450, HMGAMES = 5;
  var HM = { step: 0, text: "", names: [], teams: 2, split: [], sel: null, l: 45, k: 2, gid: "", tn: [], prof: {}, pi: 0, round: 0, order: null, at: 0, used: [], shared: false, recKey: "", cats: [], country: "", countries: [] };
  var HMT = ["Team Gold", "Team Green", "Team Red", "Team Star"];
  function hmTN(i) { var v = HM.tn && HM.tn[i]; v = String(v == null ? "" : v).trim().replace(/\s+/g, " ").slice(0, 20); return v; }
  function hmLbl(i) { return hmTN(i) || ("Team " + (i + 1)); }
  function hmFixNames() { var seen = {}, out = [], i, n, b, c; for (i = 0; i < HM.split.length; i++) { n = b = hmLbl(i); c = 2; while (seen[n.toLowerCase()]) { n = b + " " + c; c++; } seen[n.toLowerCase()] = 1; out.push(n); } HM.tn = out; }
  function hmNeed(el, msg) {   // a field they skipped: pink outline, a "!" and one plain line, gone as soon as they type
    if (!el) return; var old = view.querySelector(".hneed"); if (old) old.remove();
    [].forEach.call(view.querySelectorAll(".need"), function (e) { e.classList.remove("need"); });
    void el.offsetWidth; el.classList.add("need"); var m = document.createElement("div"); m.className = "hneed"; m.setAttribute("role", "alert"); m.innerHTML = "<b>!</b><span>" + esc(msg) + "</span>";
    var an = el.classList.contains("htn") ? el.parentNode : el; an.parentNode.insertBefore(m, an.nextSibling);
    try { el.focus(); el.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {}
  }
  var HMVS = /[?&]voicesetup\b/.test(location.search);   // the per-person Say Agoo step is off for now; add ?voicesetup to the address to bring it back
  function hmVoice(n) { var m = hmGet(HMV, {}); return m[String(n || "").toLowerCase()] || []; }
  window.__agooPA = function () { return hmVoice(S.current); };
  function hmGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function hmSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function hmSave() { try { sessionStorage.setItem(HMS, JSON.stringify(HM)); } catch (e) {} }
  try { var hmR = JSON.parse(sessionStorage.getItem(HMS) || "null"); if (hmR && hmR.step != null) HM = hmR; } catch (e) {}
  HM.prof = HM.prof || {}; HM.pi = HM.pi || 0; HM.round = HM.round || 0; HM.used = HM.used || []; HM.cats = HM.cats || []; HM.country = HM.country || ""; HM.countries = HM.countries || []; if (!HM.countries.length) HM.countries = hmGet(HMCO, []); if (HM.country && !HM.countries.length) HM.countries = [HM.country]; HM.tn = HM.tn || [];
  function hmB64(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function hmUn(s) { try { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; } }
  function hmNames(t) { var seen = {}, out = []; String(t || "").split(/[\n,;]+/).forEach(function (x) { var n = x.trim().replace(/\s+/g, " ").slice(0, 24); if (!n) return; var b = n, c = 2; while (seen[n.toLowerCase()]) { n = b + " " + c; c++; } seen[n.toLowerCase()] = 1; out.push(n); }); return out; }
  function hmShuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function hmSplit() { HM.order = null; var p = hmShuffle(HM.names), n = HM.teams, base = Math.floor(p.length / n), rem = p.length % n, out = [], i, at = 0, sz; for (i = 0; i < n; i++) { sz = base + (i < rem ? 1 : 0); out.push(p.slice(at, at + sz)); at += sz; } HM.split = out; HM.sel = null; }
  function hmTop() { var T = 0; HM.split.forEach(function (t) { T = Math.max(T, t.length); }); return T; }
  function hmPlayers(i) { var T = hmTop(), t = HM.split[i].slice(), k = 0; while (t.length < T && HM.split[i].length) { t.push(HM.split[i][k % HM.split[i].length] + " (again)"); k++; } return t; }
  function hmCfg(i) { var pl = hmPlayers(i), ro = {}, ag = {}; pl.forEach(function (p) { var q = HM.prof[p.replace(/ \(again\)$/, "")]; if (q && q.r && q.r.length) ro[p] = q.r; if (q && q.a) ag[p] = q.a; }); return { cs: hmEff(), co: HM.countries.slice(), ro: ro, ag: ag, g: HM.gid, t: hmTN(i), i: i + 1, p: pl, n: 1, l: HM.l, k: 99, all: HM.split.map(function (x, q) { return hmTN(q); }) }; }
  function hmLink(i) { return location.origin + location.pathname + "?d=" + hmB64(hmCfg(i)); }
  function hmStart(c) {
    resetTeam(false); S.turnsEach = c.n || 1; S.limit = c.l; S.limit30 = true; S.skipsPer = c.k; S.tilt = HMTILT ? 1 : 0; S.voice = false; S.df = 0;
    S.ev = { id: "home", t: (c.all || []).length || 2, s: c.p.length, n: S.turnsEach, l: c.l, k: c.k, tl: 1, vo: 0, df: 0 }; S.gid = c.g; S.tno = c.i || 1;
    S.team = c.t; S.roster = c.p.slice(); S.ban = c.ban || []; hmDeck(c.cs); S.roles = c.ro || {}; S.ages = c.ag || {}; S.desc = {}; S.spies = null; S.slots = null; lockTeam();
  }
  function hmBoot() {
    var q = location.search, m, c, r;
    if ((m = q.match(/[?&]d=([^&]+)/))) { c = hmUn(m[1]); try { history.replaceState(null, "", location.pathname); } catch (e) {} if (c && c.p && c.p.length > 1 && !(S.gid === c.g && S.roster && S.roster.length && S.team === c.t)) hmStart(c); }
    else if ((m = q.match(/[?&]f=([^&]+)/))) { c = hmUn(m[1]); try { history.replaceState(null, "", location.pathname); } catch (e) {} var ad0 = hmFamImport(c); if (ad0.length || (c && c.n)) { if (S.phase === "setup" || S.phase === "join") { HM.step = 0; hmSave(); } setTimeout(function () { toast(ad0.length ? "Added " + ad0.length + (ad0.length === 1 ? " person" : " people") + " to the list. Ready to play." : "They are already in the list."); }, 700); } }
    else if ((m = q.match(/[?&]r=([^&]+)/))) { r = hmUn(m[1]); try { history.replaceState(null, "", location.pathname); } catch (e) {}
      if (r && r.t) { hmAdd(r); if (S.phase === "setup" || S.phase === "join") { HM.step = 4; hmSave(); } else setTimeout(function () { toast("Result added to the scoreboard on this phone."); }, 600); } }
  }
  function hmBoard() { return hmGet(HMB, { r: [] }); }
  function hmAdd(r) { var b = hmBoard(), i, f = -1; if (!r || !r.t || !(r.ms > 0)) return false; for (i = 0; i < b.r.length; i++) if (b.r[i].g === r.g && b.r[i].t === r.t) f = i; if (f >= 0) b.r[f] = r; else b.r.push(r); hmSet(HMB, b); hmFastSave(r); return true; }
  function hmParse(text) { var n = 0, toks = String(text || "").split(/\s+/), re = /[?&]r=([A-Za-z0-9_\-]+)/, m, o; toks.forEach(function (t) { if (!t) return; m = t.match(re); o = hmUn(m ? m[1] : t); if (o && o.t && o.ms > 0 && hmAdd(o)) n++; }); return n; }
  function hmResult() { var o, per = {}, pp = []; S.log.forEach(function (x) { var nm = String(x.name || "").replace(/ \(again\)$/, ""), p = per[nm] || (per[nm] = { b: 1e12, t: 0, n: 0 }); p.n++; p.t += x.took; if (x.took < p.b) p.b = x.took; }); Object.keys(per).slice(0, 14).forEach(function (k) { pp.push([k, per[k].b, per[k].t, per[k].n]); }); o = { g: S.gid || "", t: S.team, ms: S.tEnd - S.t0, l: S.lost || 0, w: S.wrongN || 0, n: S.roster.length, c: S.log.length, pp: pp }; o.k = hmSign(o); return o; }
  function hmSec(ms) { return (ms / 1000).toFixed(1) + "s"; }
  function hmHash(t) { var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, c; for (i = 0; i < t.length; i++) { c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }
  function hmSign(r) { return hmHash(JSON.stringify([r.g, r.t, r.ms, r.l, r.w, r.n, r.c, r.pp]) + HMSALT); }
  // returns "" when a result looks genuine, otherwise a short reason. Catches edited links and impossible numbers. It cannot stop someone who rebuilds the page.
  function hmCheck(r) {
    if (!r || !r.t || !(r.ms > 0)) return "Not a real result";
    if (!r.k) return "No check code";
    if (hmSign(r) !== r.k) return "Link was edited";
    var pp = Array.isArray(r.pp) ? r.pp : [], cards = 0, i, p, avg;
    if (r.ms < HMMIN * Math.max(1, r.c)) return "Time is impossible";
    for (i = 0; i < pp.length; i++) { p = pp[i]; if (!(p && p.length >= 4 && p[1] > 0 && p[3] >= 1)) return "Numbers are off"; if (p[1] < HMMIN) return "Time is impossible"; if (p[2] + 5 < p[1] * p[3]) return "Numbers are off"; avg = p[2] / p[3]; if (p[3] >= 3 && avg < 900) return "Too fast to be real"; cards += p[3]; }
    if (cards > r.c) return "Numbers are off";
    return "";
  }
  function hmFSig(n, e) { return hmHash(n + "|" + e.b + "|" + (e.g || []).join(",") + HMSALT); }
  function hmFastLoad() { var raw = hmGet(HMF, {}), out = {}; Object.keys(raw).forEach(function (k) { var e = raw[k]; if (e && e.b > 0 && Array.isArray(e.g) && e.s === hmFSig(k, e)) out[k] = e; }); return out; }
  function hmFastList(q) { var f = hmFastLoad(), out = []; Object.keys(f).forEach(function (k) { var e = f[k], ok = e.g.length >= HMGAMES; if (ok === q) out.push({ n: k, b: e.b, team: e.t || "", gm: e.g.length }); }); out.sort(q ? function (x, y) { return x.b - y.b; } : function (x, y) { return y.gm - x.gm; }); return out; }
  function hmFastSave(r) { if (hmCheck(r)) return; var f = hmFastLoad(), key = r.g + "|" + r.t; if (!r.g) return; r.pp.forEach(function (p) { var k = String(p[0]).slice(0, 24), e = f[k] || { b: 1e12, t: "", g: [] }; if (!k) return; if (e.g.indexOf(key) < 0) e.g.push(key); if (e.g.length > 200) e.g.shift(); if (p[1] < e.b) { e.b = p[1]; e.t = String(r.t).slice(0, 20); } e.s = hmFSig(k, e); f[k] = e; }); hmSet(HMF, f); }
  function hmResLink() { return location.origin + location.pathname + "?r=" + hmB64(hmResult()); }
  function hmShare(txt, url) { if (navigator.share) { navigator.share({ text: txt, url: url }).catch(function () {}); return; } window.open("https://wa.me/?text=" + encodeURIComponent(txt + " " + url), "_blank"); }
  function hmCopy(txt, msg) { var done = function () { toast(msg || "Copied."); }; if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(done, function () { hmCopyOld(txt); done(); }); } else { hmCopyOld(txt); done(); } }
  function hmCopyOld(txt) { var t = document.createElement("textarea"); t.value = txt; t.style.cssText = "position:fixed;left:-9999px;top:0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); }
  function hmShareView() {
    var cand = hmShCand(), sel = HM.shSel || [], n = sel.length;
    return '<h2>Send who?</h2><p>Tap the people to send. Their ages and interests go with them.</p><div class="hchips">' + cand.map(function (c) { return '<button class="hnm' + (sel.indexOf(c) > -1 ? " sel" : "") + '" data-h="shpick" data-v="' + esc(c) + '" type="button">' + esc(c) + '</button>'; }).join("") + '</div>' +
      '<p class="hnote hgen"><button class="hl" data-h="shall" type="button">' + (n === cand.length ? "Clear all" : "Select all") + '</button></p>' +
      '<button class="hb" data-h="shsend" type="button"' + (n ? "" : " disabled") + '>' + (n ? "Send " + n + (n === 1 ? " person" : " people") : "Pick who to send") + '</button><button class="hb ghost" data-h="shcancel" type="button">Cancel</button><p class="hnote hgen">Only the people you tap are sent.</p>';
  }
  function hmStep0() {
    if (HM.sharing) return hmShareView();
    var saved = hmGet(HMP, []), n = hmNames(HM.text).length;
    return '<img class="hlogo" src="assets/agoo-logo.png" alt="Agoo!"><h2>Who is playing?</h2><p>' + (hmRoster().length ? "Tap your saved players, or type new names." : "One name per line.") + '</p>' + (function () { var ro = hmRoster(), cur = hmNames(HM.text).map(function (x) { return x.toLowerCase(); }); if (!ro.length) return ""; return '<div class="hchips">' + ro.map(function (n) { var on = cur.indexOf(n.toLowerCase()) > -1; return HM.manage ? '<button class="hnm" data-h="rmsaved" data-v="' + esc(n) + '" type="button">' + esc(n) + ' &times;</button>' : '<button class="hnm' + (on ? " sel" : "") + '" data-h="pick" data-v="' + esc(n) + '" type="button">' + esc(n) + '</button>'; }).join("") + '</div><p class="hnote hgen"><button class="hl" data-h="manage" type="button">' + (HM.manage ? "Done" : "Remove someone from saved") + '</button></p>'; })() +
      '<textarea id="hpeople" rows="6" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="' + (hmRoster().length ? "New names, one per line" : "Ama&#10;Kofi&#10;Esi&#10;Yaw") + '">' + esc(HM.text) + '</textarea><div class="hcount" id="hcount">' + n + (n === 1 ? " person" : " people") + '</div>' +
      (saved.length ? '<button class="hb ghost" data-h="usesaved" type="button">Same group as last time (' + saved.length + ')</button>' : '') + '<button class="hb" data-h="to1" type="button">Next</button>' +
      '<h3 class="hq">Joining another family?</h3><p class="hnote">Pick who to send. They open the link and you are all in.</p>' +
      '<button class="hb ghost" data-h="famshare" type="button">Send saved players</button><button class="hb ghost" data-h="famload" type="button">' + (HM.famOpen ? "Close" : "I have a group link") + '</button>' +
      (HM.famOpen ? '<textarea id="hfam" rows="3" autocomplete="off" spellcheck="false" placeholder="Paste the link"></textarea><button class="hb" data-h="famgo" type="button">Add them</button>' : '') +
      (saved.length ? '<p class="hnote">Saved on this phone only. <button class="hl" data-h="forget" type="button">Forget them</button></p>' : '');
  }
  function hmEff() { return HM.cats.length ? HM.cats.slice() : HMW.map(function (w) { return w[0]; }).concat(hmPkCountry()); }
  function hmRoster() { var r = hmGet(HMRO, null); if (!r) { r = []; var seen = {}; hmGet(HMP, []).concat(Object.keys(hmGet(HMQ, {}))).forEach(function (n) { var k = String(n).toLowerCase(); if (n && !seen[k]) { seen[k] = 1; r.push(n); } }); hmSet(HMRO, r); } return r; }
  function hmRosterAdd(list) { var r = hmRoster(), seen = {}; r.forEach(function (n) { seen[n.toLowerCase()] = 1; }); list.forEach(function (n) { if (n && !seen[n.toLowerCase()]) { seen[n.toLowerCase()] = 1; r.push(n); } }); hmSet(HMRO, r); }
  function hmHas(n) { var q = HM.prof[n]; return !!(q && (q.a || (q.r && q.r.length))); }
  function hmSv(n) { var q = hmGet(HMQ, {})[n]; return !!(q && (q.a || (q.r && q.r.length))); }
  function hmShCand() { var out = hmRoster().slice(), seen = {}; out.forEach(function (n) { seen[n.toLowerCase()] = 1; }); hmNames(HM.text).forEach(function (n) { if (!seen[n.toLowerCase()]) { seen[n.toLowerCase()] = 1; out.push(n); } }); return out; }
  function hmFamObj(nm) { nm = nm || []; var sv = hmGet(HMQ, {}), p = {}; nm.forEach(function (n) { var q = HM.prof[n] && hmHas(n) ? HM.prof[n] : sv[n]; if (q) p[n] = { a: q.a || "", r: (q.r || []).slice() }; }); return { v: 1, n: nm.slice(0, 30), p: p, c: HM.countries.slice() }; }
  function hmFamImport(o) {
    if (!o || !o.n || !o.n.length) return []; var ages = HMA.map(function (a) { return a[0]; }), roles = ROLEL.map(function (r) { return r[0]; }), cur = hmGet(HMP, []), sv = hmGet(HMQ, {}), have = hmNames(HM.text), seen = {}, added = [], out = cur.slice();
    cur.forEach(function (n) { seen[n.toLowerCase()] = 1; }); have.forEach(function (n) { seen[n.toLowerCase()] = seen[n.toLowerCase()] || 0; });
    var inText = {}; have.forEach(function (n) { inText[n.toLowerCase()] = 1; });
    o.n.slice(0, 30).forEach(function (n) { n = String(n).trim().replace(/\s+/g, " ").slice(0, 24); if (!n) return; var k = n.toLowerCase(), q = o.p && o.p[n]; if (!seen[k]) { seen[k] = 1; out.push(n); } if (!inText[k]) { inText[k] = 1; have.push(n); added.push(n); } if (q) { var pr = { a: ages.indexOf(q.a) > -1 ? q.a : "", r: (Array.isArray(q.r) ? q.r : []).filter(function (x) { return roles.indexOf(x) > -1; }).slice(0, 12) }; sv[n] = pr; if (HM.step < 8) HM.prof[n] = pr; } });
    hmSet(HMP, out); hmRosterAdd(out); hmSet(HMQ, sv); HM.text = have.join("\n"); var co = hmGet(HMCO, []); (Array.isArray(o.c) ? o.c : []).forEach(function (c) { if (HMC.indexOf(c) > -1) { if (co.indexOf(c) < 0) co.push(c); if (HM.countries.indexOf(c) < 0) HM.countries.push(c); } }); hmSet(HMCO, co); hmSave(); return added;
  }
  function hmStep1() {
    var N = HM.names.length, opts = "", n, sz;
    for (n = 2; n <= 4; n++) { var ok = N >= n * 2; opts += '<button class="hb hbig' + (HM.teams === n ? " on" : "") + '" data-h="tm" data-n="' + n + '" type="button"' + (ok ? "" : " disabled") + ">" + n + "</button>"; }
    var base = Math.floor(N / HM.teams), rem = N % HM.teams, line = rem ? rem + " team" + (rem > 1 ? "s" : "") + " of " + (base + 1) + ", " + (HM.teams - rem) + " of " + base : HM.teams + " teams of " + base;
    return '<h2>How many teams?</h2><p>' + N + ' people. Teams take turns on one phone.</p><div class="hrow">' + opts + '</div><div class="hnote">' + line + '.</div>' +
      '<button class="hb" data-h="split" type="button">Split us up</button><button class="hb ghost" data-h="to0" type="button">Back</button>';
  }
  function hmStep2() {
    var T = hmTop(), h = "", notes = "";
    HM.split.forEach(function (t, i) {
      h += '<div class="hteam"><div class="htl">Team ' + (i + 1) + '</div><h3><input class="htn" data-h="tn" data-i="' + i + '" value="' + esc(hmTN(i)) + '" placeholder="Type your team name" maxlength="20" autocomplete="off" aria-label="Team ' + (i + 1) + ' name"><span>' + t.length + '</span></h3>' + t.map(function (nm, j) { return '<button class="hnm' + (HM.sel && HM.sel[0] === i && HM.sel[1] === j ? " sel" : "") + '" data-h="nm" data-i="' + i + '" data-j="' + j + '" type="button">' + esc(nm) + "</button>"; }).join("") + "</div>";
      if (t.length < T) notes += "<p class=\"hnote\">" + esc(hmLbl(i)) + " is a player short, so " + esc(t[0]) + " plays twice. Turns stay fair.</p>";
    });
    return '<h2>Your teams</h2><p>Name your team. Tap two players to swap them.</p>' + h + notes + '<button class="hb ghost" data-h="shuffle" type="button">Shuffle again</button><button class="hb" data-h="to5" type="button">Next</button><button class="hb ghost" data-h="to1" type="button">Back</button>';
  }
  function hmOrder() { var a = []; HM.split.forEach(function (t, i) { a.push(i); }); HM.order = hmShuffle(a); HM.at = 0; HM.used = []; HM.recKey = ""; }
  function hmStartTeam(i) { HM.shared = true; var c = hmCfg(i); c.ban = (HM.used || []).slice(); hmSave(); hmStart(c); }
  function hmDone() {
    if (!HM.shared) return '<div class="note" style="margin-bottom:.6em">Send this result to whoever is keeping score.</div><div class="row"><button class="btn" data-h="sendres">Send result</button></div><div class="row"><button class="btn ghost" data-h="copyres">Copy code</button><button class="btn ghost" data-h="addres">Scoreboard</button></div><div class="row"><button class="btn ghost plain" id="again">Play again</button><button class="btn ghost plain" id="newteam">New game</button></div>';
    var key = HM.gid + "|" + S.tno; if (HM.recKey !== key) { HM.recKey = key; hmAdd(hmResult()); HM.used = (HM.used || []).concat(S.seen || []); HM.at++; hmSave(); }
    if (HM.at >= HM.order.length) return '<div class="note" style="margin-bottom:.6em;font-size:clamp(14px,3.4vw,22px);font-weight:800;color:#45265E;text-shadow:none">That is every team. Time to see who won.</div><div class="row"><button class="btn" data-h="toboard">See the scoreboard</button></div>';
    return '<div class="note" style="margin-bottom:.6em;font-size:clamp(14px,3.4vw,22px);font-weight:800;color:#45265E;text-shadow:none">Pass the phone to the next team.</div><div class="row"><button class="btn" data-h="nextteam">' + esc(hmLbl(HM.order[HM.at])) + ' are up</button></div>';
  }
  // ---------- card packs: the West Africa deck, filtered to the themes the group picked ----------
  // one card, one spelling: "Chop Bar" and "Chop bar" are the same card, whatever the case, hyphens or punctuation
  function hmK(s) { return String(s).toLowerCase().replace(/\(.*?\)/g, "").replace(/[\u2019']/g, "").replace(/[^a-z0-9\u025b\u0254]/g, "").replace(/\u025b/g, "e").replace(/\u0254/g, "o"); }
  var HMD0 = null;
  var HMW = [["Everyday", "Everyday life", ["local"], 1], ["Food & Drink", "Food and drink", ["food"], 0], ["Music & Film", "Music and film", ["music", "screen"], 0], ["Internet", "Internet and social media", ["tech"], 0], ["Culture", "Culture and identity", ["local"], 0], ["Social", "Parties and friends", ["play"], 1], ["Sports & Play", "Sports and games", ["sport", "play"], 0], ["Places", "Places and landmarks", ["travel"], 0], ["Lifestyle", "Lifestyle", ["local"], 1]];
  var HMC = ["Ghana", "Nigeria", "C\u00f4te d\u2019Ivoire", "Senegal", "Benin", "Togo", "The Gambia", "Sierra Leone", "Liberia", "Guinea", "Guinea-Bissau", "Mali", "Burkina Faso", "Niger", "Cabo Verde", "Mauritania", "South Africa"];
  var HMR = [["Music", "music"], ["Film & TV", "screen"], ["Sports", "sport"], ["Internet & Viral", "tech"], ["Fashion & Style", "local"], ["News & Events", "local"], ["Tech & Business", "tech"]];
  function hmRc(k) { var R = window.RC_2026 || {}; return (R[k] || []).map(function (c) { return typeof c === "string" ? [c, 2] : [c[0], c[1] || 2]; }); }
  var hmRevT = 0;
  function hmReveal(w) {
    var r = window.PASS_REV && window.PASS_REV[w]; if (!r) return;
    var d = document.getElementById("hmrev");
    if (!d) { d = document.createElement("div"); d.id = "hmrev"; d.style.cssText = "position:fixed;left:50%;top:58px;transform:translateX(-50%);z-index:60;max-width:min(92vw,640px);background:#FFF8EC;color:#45265E;border:2px solid #45265E;border-radius:14px;padding:8px 14px;font:700 clamp(13px,2.6vw,18px)/1.25 system-ui,sans-serif;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.3);pointer-events:none"; document.body.appendChild(d); }
    d.innerHTML = "<b>" + esc(w) + ".</b> " + esc(r); d.style.display = "block"; clearTimeout(hmRevT); hmRevT = setTimeout(function () { d.style.display = "none"; }, 4200);
  }
  function hmShuf(a, seed) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { seed = (seed * 1664525 + 1013904223) >>> 0; var j = seed % (i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function hmDeck(cats) {
    if (!HMD0) HMD0 = { o: window.PASS_ORDER, t: window.PASS_TIER, r: window.PASS_ROLES };
    if (!window.WA_ORDER || !cats || !cats.length) { window.PASS_ORDER = HMD0.o; window.PASS_TIER = HMD0.t; window.PASS_ROLES = HMD0.r; return; }
    var ok = {}, keep = {}, pr = {}, o, r = {}, t = {}, rc = [];
    var pk = []; cats.forEach(function (c) { if (c.indexOf("2026: ") === 0) rc.push(c.slice(6)); else if (c.indexOf("pack: ") === 0) pk.push(c.slice(6)); else ok[c] = 1; });
    o = window.WA_ORDER.filter(function (x) { return ok[x[1]]; });
    Object.keys(window.WA_TIER).forEach(function (w) { t[w] = window.WA_TIER[w]; });
    o.forEach(function (x) { keep[hmK(x[0])] = x[0]; });
    Object.keys(window.WA_ROLES).forEach(function (k) { r[k] = window.WA_ROLES[k].filter(function (w) { return keep[hmK(w)] === w; }); });
    window.PASS_REV = window.PASS_REV || {};
    pk.forEach(function (n) { var P = window.PACKS && window.PACKS[n]; if (!P) return; P.cards.forEach(function (c) { var kk = hmK(c[0]); if (!pr[kk]) { pr[kk] = 1; window.PASS_REV[keep[kk] || c[0]] = c[1]; } if (keep[kk]) return; keep[kk] = c[0]; o.push([c[0], "Pack: " + n]); t[c[0]] = c[2]; (r[c[3]] = r[c[3]] || []).push(c[0]); }); });
    if (rc.length || pk.length) {
      HMR.forEach(function (m) { if (rc.indexOf(m[0]) < 0) return; hmRc(m[0]).forEach(function (c) { var kk = hmK(c[0]); if (keep[kk]) return; keep[kk] = c[0]; o.push([c[0], "2026: " + m[0]]); t[c[0]] = c[1]; (r[m[1]] = r[m[1]] || []).push(c[0]); }); });
      o = hmShuf(o, 2026);
    }
    window.PASS_ORDER = o; window.PASS_TIER = t; window.PASS_ROLES = r;
  }
  // how well a theme fits the people in the room: a theme fits someone who picked a matching interest. Everyday life and parties fit everybody.
  function hmFit(w) {
    var asked = 0, hit = 0;
    HM.names.forEach(function (n) { var p = HM.prof[n]; if (p && p.r && p.r.length) { asked++; if (w[3] || p.r.some(function (k) { return w[2].indexOf(k) > -1; })) hit++; } });
    return { asked: asked, hit: hit };
  }
  function hmPkCountry() { return HM.countries.filter(function (c) { return window.PACKS && window.PACKS[c]; }).map(function (c) { return "pack: " + c; }); }
  function hmRecommend() { return hmRec0().concat(hmPkCountry()); }
  function hmRec0() {
    var sc = HMW.map(function (w) { var f = hmFit(w); return { k: w[0], s: f.asked ? f.hit / f.asked : 1 }; });
    if (!sc.some(function (x) { return x.s < 1; })) return HMW.map(function (w) { return w[0]; });
    sc.sort(function (a, b) { return b.s - a.s; });
    var top = sc.filter(function (x) { return x.s >= 0.66; }).map(function (x) { return x.k; });
    return top.length >= 3 ? top : sc.slice(0, 3).map(function (x) { return x.k; });
  }
  function hmStep8() {
    if (!HM.catInit) { HM.cats = hmRecommend(); HM.catInit = true; }
    var any = HM.names.some(function (n) { var p = HM.prof[n]; return p && p.r && p.r.length; });
    var h = '<h2>What do you want to play?</h2><p>' + (any ? "We picked what fits your room. Change it, or pick none and the cards follow what everyone likes." : "Pick one or more. You can mix them.") + '</p><div class="hcats">' +
      HMW.map(function (w) {
        var f = hmFit(w), on = HM.cats.indexOf(w[0]) > -1, note = !any ? "" : (f.asked && f.hit < f.asked ? "Fits " + f.hit + " of " + f.asked : "Fits everyone");
        return '<button class="hcat' + (on ? " sel" : "") + '" data-h="cat" data-v="' + esc(w[0]) + '" type="button"><b>' + w[1] + '</b>' + (note ? '<small>' + note + '</small>' : '') + '</button>';
      }).join("") + '</div>' +
      (function () { var ks = HMC.filter(function (c) { return window.PACKS && window.PACKS[c]; }); if (!ks.length && !(window.PACKS && window.PACKS["The Gambia"])) return ""; ks = Object.keys(window.PACKS || {}).sort(function (a, b) { return (HM.countries.indexOf(b) > -1) - (HM.countries.indexOf(a) > -1); }); return '<h3 class="hq">Country packs</h3><div class="hcats">' + ks.map(function (n) { var on = HM.cats.indexOf("pack: " + n) > -1; return '<button class="hcat' + (on ? " sel" : "") + '" data-h="cat" data-v="' + esc("pack: " + n) + '" type="button"><b>' + esc(n) + '</b><small>' + window.PACKS[n].cards.length + ' cards, draft</small></button>'; }).join("") + '</div>'; })() + '<h3 class="hq">2026 recap</h3><div class="hcats">' + HMR.map(function (m) { var n = hmRc(m[0]).length, on = HM.cats.indexOf("2026: " + m[0]) > -1; return n ? '<button class="hcat' + (on ? " sel" : "") + '" data-h="cat" data-v="' + esc("2026: " + m[0]) + '" type="button"><b>' + esc(m[0]) + '</b><small>' + n + ' cards</small></button>' : '<div class="hcat soon"><b>' + esc(m[0]) + '</b><small>Soon</small></div>'; }).join("") + '</div>' +
      '<div class="hrow"><button class="hb ghost" data-h="catall" type="button">All West Africa</button><button class="hb ghost" data-h="catfit" type="button">Best for this room</button></div>' +
      (function () { var no = HM.countries.filter(function (c) { return !(window.PACKS && window.PACKS[c]); }); return '<p class="hnote">' + (no.length ? 'No pack yet for ' + esc(no.join(", ")) + '. They still get the West Africa themes. ' : '') + 'More packs soon.</p>'; })() +
      (HM.cats.length ? '' : '<p class="hnote">None picked. The cards will follow what everyone likes.</p>') + '<button class="hb" data-h="catgo" type="button">' + "Next" + '</button><button class="hb ghost" data-h="catback" type="button">Back</button>';
    return h;
  }
  var HMA = [["k1", "4 to 7"], ["k2", "8 to 12"], ["t", "13 to 17"], ["a", "18 to 59"], ["e", "60 and over"]];
  function hmRulesView() {
    view.innerHTML = '<div class="hm"><div class="hmc"><h2>How to play</h2><ol class="hrules">' +
      '<li><b>Turn the phone sideways.</b></li>' +
      '<li><b>One person guesses.</b> Hold the phone up, screen facing your team.</li>' +
      '<li><b>The team explains the word</b> without saying it.</li>' +
      '<li><b>Got it?</b> Say the word. Next card.</li>' +
      '<li><b>Stuck?</b> Say "Agoo" to swap the card. It costs 5 seconds.</li>' +
      '<li><b>The clock runs for the whole team.</b> Fastest team wins.</li></ol>' +
      '<p class="hnote">No voice? Tap Correct or Agoo.</p>' +
      '<button class="hb" data-h="rulesgo" type="button">Start</button><button class="hb ghost" data-h="trytest" type="button">Try a practice card first</button></div></div>';
  }
  function hmStep5() {
    return '<h2>Make the cards yours</h2><p>One minute. Then every card suits whoever holds the phone, from the youngest to the eldest. The fairest way to play.</p>' +
      '<h3 class="hq">Where is everyone from?</h3><p class="hnote">Tap every country in the room.</p><div class="hchips">' + HMC.map(function (c) { return '<button class="hnm' + (HM.countries.indexOf(c) > -1 ? " sel" : "") + '" data-h="ctry" data-v="' + esc(c) + '" type="button">' + esc(c) + '</button>'; }).join("") + '</div>' + (function () { var h = HM.names.filter(function (n) { return hmHas(n) || hmSv(n); }).length, N = HM.names.length; return h ? '<p class="hnote">We remember ' + h + ' of ' + N + ' players.</p>' + (h === N ? '<button class="hb" data-h="usesavedinfo" type="button">Use saved info</button><button class="hb ghost" data-h="pro" type="button">Update first</button>' : '<button class="hb" data-h="pro" type="button">Fill in the rest</button>') : '<button class="hb" data-h="pro" type="button">Make it ours</button>'; })() + '<p class="hnote hgen">Short on time? <button class="hl" data-h="generic" type="button">Use general cards</button><br>They will not be tuned to anyone.</p><button class="hb ghost" data-h="to2" type="button">Back</button>';
  }
  function hmStep6() {
    var N = HM.names.length, nm = HM.names[HM.pi] || "", P = HM.prof[nm] || (HM.prof[nm] = { a: "", r: [] }), last = HM.pi >= N - 1;
    return '<h2>' + esc(nm) + ', your turn</h2><p>' + (HM.pi + 1) + ' of ' + N + '. Your age?</p><div class="hchips">' +
      HMA.map(function (a) { return '<button class="hnm' + (P.a === a[0] ? " sel" : "") + '" data-h="age" data-v="' + a[0] + '" type="button">' + a[1] + '</button>'; }).join("") + '</div>' +
      '<p>What do you like? Pick any.</p><div class="hchips">' +
      ROLEL.map(function (r) { return '<button class="hnm' + (P.r.indexOf(r[0]) > -1 ? " sel" : "") + '" data-h="int" data-v="' + r[0] + '" type="button">' + r[1] + '</button>'; }).join("") + '</div>' +
      (HMVS ? '<p>' + (hmVoice(nm).length ? 'Your Agoo is saved.' : 'Say Agoo once so the phone knows your voice.') + '</p><button class="hb ghost" data-h="vsay" data-v="' + esc(nm) + '" type="button">' + (hmVoice(nm).length ? "Say it again" : "Say Agoo") + '</button>' : "") +
      '<button class="hb" data-h="pnext" type="button">' + (last ? "Done" : "Next") + '</button><button class="hb ghost" data-h="pback" type="button">Back</button>';
  }
  function hmStep3() {
    if (!HM.order || HM.order.length !== HM.split.length) hmOrder();
    if (HM.at >= HM.order.length) return '<h2>That is every team</h2><p>Everyone has played.</p><button class="hb" data-h="to4" type="button">See the scoreboard</button><button class="hb ghost" data-h="again" type="button">Play again, same teams</button>';
    var i = HM.order[HM.at], rest = HM.order.slice(HM.at + 1).map(hmLbl);
    return '<h2>' + esc(hmLbl(i)) + (HM.at === 0 ? " goes first" : " are up") + '</h2><p>' + esc(HM.split[i].join(", ")) + '.' + (rest.length ? " Then " + esc(rest.join(", then ")) + "." : "") + ' Pass one phone. The others watch.</p>' + (HM.names.some(function (n) { return hmHas(n); }) ? "" : '<p class="hnote hgen">General cards. <button class="hl" data-h="retune" type="button">Make them fit your family</button></p>') +
      '<button class="hb" data-h="startteam" type="button">Start ' + esc(hmLbl(i)) + '</button>' + (HM.at === 0 ? '<button class="hb ghost" data-h="reorder" type="button">Shuffle the order</button>' : '') +
      '<div class="hrow"><button class="hb ghost" data-h="lc" type="button">' + (HM.l ? HM.l + " seconds a card" : "No time limit") + '</button><button class="hb ghost" type="button" disabled style="opacity:1;cursor:default">Agoo costs 5 seconds</button></div>' +
      '<button class="hb ghost" data-h="teach" type="button">Teach it your Agoo</button><div class="hnote" style="margin:0 0 6px">Cards: ' + esc(!HM.cats.length ? "matched to what everyone likes" : HM.cats.length === HMW.length ? "all West Africa themes" : HM.cats.map(function (c) { return c.replace(/^2026: /, "2026 ").replace(/^pack: /, ""); }).join(", ")) + '</div><button class="hb ghost" data-h="to8" type="button">Change the themes</button><button class="hb ghost" data-h="to7" type="button">One phone per team</button><button class="hb ghost" data-h="to2" type="button">Back</button>';
  }
  function hmStep7() {
    var h = "";
    HM.split.forEach(function (t, i) {
      h += '<div class="hteam"><h3><span>' + hmTN(i) + '</span><span>' + t.length + '</span></h3><div class="hnote" style="margin:0 0 6px">' + esc(t.join(", ")) + '</div>' +
        '<button class="hb" data-h="play" data-i="' + i + '" type="button">Play on this phone</button><div class="hrow"><button class="hb ghost" data-h="share" data-i="' + i + '" type="button">Send link</button><button class="hb ghost" data-h="copy" data-i="' + i + '" type="button">Copy link</button></div></div>';
    });
    return '<h2>Each team on its own phone</h2><p>Send each team its link. They open it and play. Send the result back to this phone to fill the scoreboard.</p>' + h +
      '<div class="hrow"><button class="hb ghost" data-h="lc" type="button">' + (HM.l ? HM.l + " seconds a card" : "No time limit") + '</button><button class="hb ghost" type="button" disabled style="opacity:1;cursor:default">Agoo costs 5 seconds</button></div>' +
      '<button class="hb ghost" data-h="to4" type="button">Scoreboard</button><button class="hb ghost" data-h="to3" type="button">Back</button>';
  }
  function hmStep4() {
    var b = hmBoard().r.filter(function (r) { return !HM.gid || r.g === HM.gid; }).sort(function (x, y) { return x.ms - y.ms; }), h = "";
    var bad = b.filter(function (r) { return hmCheck(r); }); b = b.filter(function (r) { return !hmCheck(r); });
    b.forEach(function (r, i) { h += '<div class="hres' + (i === 0 ? " win" : "") + '"><span>' + (i + 1) + ". " + esc(r.t) + '</span><span>' + fmt(r.ms) + '</span></div>'; });
    bad.forEach(function (r) { h += '<div class="hres bad"><span>' + esc(r.t) + ' <small>Not counted: ' + esc(hmCheck(r)) + '</small></span><span>&ndash;</span></div>'; });
    return '<h2>Scoreboard</h2>' + (b.length || bad.length ? '<p>' + (b.length ? "Fastest finish wins." : "No counted results yet.") + (b.length > 1 || HM.shared || !b.length ? "" : " Waiting for the other teams.") + '</p>' + h : '<p>No results yet. When a team finishes, it sends you its result link. Open it, or paste it below.</p>') +
      (function () { var q = hmFastList(true), u = hmFastList(false), o = '<h3 class="hq">Fastest players</h3>'; if (q.length) o += '<p class="hnote">Quickest single card. You need ' + HMGAMES + ' games to get on the board.</p>' + q.slice(0, 5).map(function (x, i) { return '<div class="hres' + (i === 0 ? " win" : "") + '"><span>' + (i + 1) + ". " + esc(x.n) + (x.team ? ' <small>' + esc(x.team) + '</small>' : "") + '</span><span>' + hmSec(x.b) + '</span></div>'; }).join(""); else o += '<p class="hnote">Play ' + HMGAMES + ' games to get on the board.</p>'; if (u.length) o += '<p class="hnote">' + u.slice(0, 8).map(function (x) { return esc(x.n) + " " + x.gm + "/" + HMGAMES; }).join(" &middot; ") + '</p>'; return o; })() +
      '<textarea id="hpaste" rows="3" placeholder="Paste result links here"></textarea><button class="hb" data-h="addpaste" type="button">Add pasted results</button>' +
      (b.length && !HM.names.some(function (n) { return hmHas(n); }) ? '<p class="hnote hgen">Next round, make the cards fit your family.</p><button class="hb" data-h="retune" type="button">Make it ours</button>' : '') + (b.length || bad.length ? '<button class="hb" data-h="again" type="button">Play again, same teams</button><button class="hb" data-h="reshuf" type="button">Shuffle teams and rename them</button><button class="hb ghost" data-h="shareboard" type="button">Share the scoreboard</button><button class="hb ghost" data-h="clearboard" type="button">Clear the scoreboard</button>' : '') + '<button class="hb ghost" data-h="to3" type="button">Back</button>';
  }
  var chkN = 0, chkW = "";
  // bold pairings for the play cards: a background, a word colour and an outline. Contrast first: blue with yellow, pink with cream and black, the checker with a colour.
  var PAIRS = [
    { bg: "#3155D9", rgb: [49, 85, 217], fg: "#F2B735", ol: "#14101C" }, { c: 1, fg: "#ED4F83", ol: "#14101C" }, { bg: "#ED4F83", rgb: [237, 79, 131], fg: "#F7F0DF", ol: "#14101C" },
    { bg: "#F2B735", rgb: [242, 183, 53], fg: "#3155D9", ol: "#32194F" }, { c: 1, fg: "#F2B735", ol: "#14101C" }, { bg: "#32194F", rgb: [50, 25, 79], fg: "#F2B735", ol: "#14101C" },
    { bg: "#176B5B", rgb: [23, 107, 91], fg: "#F7F0DF", ol: "#14101C" }, { c: 1, fg: "#3155D9", ol: "#FFFFFF" }, { bg: "#F7F0DF", rgb: [247, 240, 223], fg: "#ED4F83", ol: "#32194F" },
    { bg: "#3155D9", rgb: [49, 85, 217], fg: "#F7F0DF", ol: "#14101C" }, { bg: "#ED4F83", rgb: [237, 79, 131], fg: "#14101C", ol: "#F7F0DF" }, { c: 1, fg: "#176B5B", ol: "#FFFFFF" },
    { bg: "#F2B735", rgb: [242, 183, 53], fg: "#32194F", ol: "#F7F0DF" }, { bg: "#32194F", rgb: [50, 25, 79], fg: "#ED4F83", ol: "#14101C" }
  ];
  function chkSync() {
    S.tilt = HMTILT ? (S.tilt === 2 ? 2 : 1) : 0; var e = document.getElementById("chk"); if (!e) return; var ph = S.phase, cls = "", bw = false, pc = false, p;
    window.__pb = null;
    if (ph === "word" || ph === "practice") {
      if (S.word !== chkW) { chkW = S.word; chkN++; }
      p = PAIRS[(chkN - 1 + PAIRS.length) % PAIRS.length]; bw = true; document.body.style.setProperty("--wc", p.fg); document.body.style.setProperty("--wo", p.ol);
      if (p.c) { cls = "on"; pc = true; } else window.__pb = p.rgb;
    } else if (ph === "setup" || ph === "join" || ph === "rules" || ph === "done") cls = "band";
    if (e.className !== cls) e.className = cls;
    document.body.classList.toggle("bw", bw); document.body.classList.toggle("pairc", pc);
  }
  function hmView() {
    var inner = HM.step === 8 ? hmStep8() : HM.step === 7 ? hmStep7() : HM.step === 5 ? hmStep5() : HM.step === 6 ? hmStep6() : HM.step === 1 ? hmStep1() : HM.step === 2 ? hmStep2() : HM.step === 3 ? hmStep3() : HM.step === 4 ? hmStep4() : hmStep0();
    view.innerHTML = '<div class="hm"><div class="hmc">' + inner + '</div></div>';
    var c = view.querySelector(".hmc"); if (c) c.scrollTop = 0;
  }
  view.addEventListener("input", function (e) { if (e.target && e.target.classList && e.target.classList.contains("need")) { e.target.classList.remove("need"); var hn_ = view.querySelector(".hneed"); if (hn_) hn_.remove(); } if (e.target && e.target.className === "htn") { HM.tn = HM.tn || []; HM.tn[+e.target.getAttribute("data-i")] = e.target.value; hmSave(); return; } if (e.target && e.target.id === "hpeople") { HM.text = e.target.value; hmSave(); var n = hmNames(HM.text).length, c = $("hcount"); if (c) c.textContent = n + (n === 1 ? " person" : " people"); } });
  view.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-h]") : null; if (!t) return;
    var a = t.getAttribute("data-h"), i = +t.getAttribute("data-i"), j = +t.getAttribute("data-j"), x;
    if ((a === "startteam" || a === "again" || a === "rulesgo") && window.__voiceAsk) window.__voiceAsk();   // the microphone prompt, from a tap, every time a game starts
    if (S.phase === "done") {
      if (a === "sendres") { hmShare("Agoo! " + S.team + " finished in " + fmt(S.tEnd - S.t0) + ".", hmResLink()); }
      else if (a === "copyres") { hmCopy(hmResLink(), "Result link copied. Send it to whoever keeps score."); }
      else if (a === "nextteam") { hmStartTeam(HM.order[HM.at]); }
      else if (a === "toboard") { HM.step = 4; hmSave(); S.phase = "setup"; render(); }
      else if (a === "addres") { hmAdd(hmResult()); HM.step = 4; hmSave(); S.phase = "setup"; render(); }
      return;
    }
    if (a === "vsay") { var vn = t.getAttribute("data-v"); if (!window.__voiceTeach) return; window.__voiceTeach({ name: vn, n: 3, onSave: function (list) { var m = hmGet(HMV, {}); m[vn.toLowerCase()] = list; hmSet(HMV, m); render(); } }); return; }
    if (a === "teach") { if (window.__voiceTeach) window.__voiceTeach(); return; }
    if (S.phase === "rules") { if (a === "trytest") { S.phase = "practice"; render(); } else if (a === "rulesgo") { hmSet(HML, 1); S.phase = "first"; render(); } return; }
    if (S.phase !== "setup" && S.phase !== "join") return;
    if (a === "pick") { var pv = t.getAttribute("data-v"), cl = hmNames(HM.text), pi2 = -1; cl.forEach(function (x, i) { if (x.toLowerCase() === pv.toLowerCase()) pi2 = i; }); if (pi2 > -1) cl.splice(pi2, 1); else cl.push(pv); HM.text = cl.join("\n"); hmSave(); render(); }
    else if (a === "manage") { HM.manage = !HM.manage; hmSave(); render(); }
    else if (a === "rmsaved") { var rv = t.getAttribute("data-v"), lw = rv.toLowerCase(); hmSet(HMRO, hmRoster().filter(function (x) { return x.toLowerCase() !== lw; })); hmSet(HMP, hmGet(HMP, []).filter(function (x) { return x.toLowerCase() !== lw; })); var q9 = hmGet(HMQ, {}); Object.keys(q9).forEach(function (k) { if (k.toLowerCase() === lw) delete q9[k]; }); hmSet(HMQ, q9); var f9 = hmGet(HMF, {}); Object.keys(f9).forEach(function (k) { if (k.toLowerCase() === lw) delete f9[k]; }); hmSet(HMF, f9); hmSave(); render(); }
    else if (a === "usesaved") { HM.text = hmGet(HMP, []).join("\n"); hmSave(); render(); }
    else if (a === "to0") { HM.step = 0; hmSave(); render(); }
    else if (a === "to1") { x = hmNames(HM.text); if (x.length < 2) { hmNeed(document.getElementById("hpeople"), HM.text.trim() ? "Add at least 2 names, one per line." : "Type your names first, one per line."); return; } HM.names = x; hmSet(HMP, x); hmRosterAdd(x); if (HM.teams > Math.floor(x.length / 2)) HM.teams = Math.max(2, Math.floor(x.length / 2)); if (x.length < 4) HM.teams = 2; HM.step = 1; hmSave(); render(); }
    else if (a === "tm") { HM.teams = +t.getAttribute("data-n"); hmSave(); render(); }
    else if (a === "split" || a === "shuffle") { hmSplit(); HM.step = 2; hmSave(); render(); }
    else if (a === "nm") { if (!HM.sel) HM.sel = [i, j]; else { x = HM.split[HM.sel[0]][HM.sel[1]]; HM.split[HM.sel[0]][HM.sel[1]] = HM.split[i][j]; HM.split[i][j] = x; HM.sel = null; } hmSave(); render(); }
    else if (a === "to2") { HM.step = 2; hmSave(); render(); }
    else if (a === "to5") { for (x = 0; x < HM.split.length; x++) { if (!hmTN(x)) { hmNeed(view.querySelectorAll(".htn")[x], "Name this team to carry on."); return; } } hmFixNames(); if (HM.round) { if (!HM.gid) HM.gid = Math.random().toString(36).slice(2, 7); HM.step = 3; hmSave(); render(); return; } var sv = hmGet(HMQ, {}); HM.names.forEach(function (n) { if (!HM.prof[n] && sv[n]) HM.prof[n] = sv[n]; }); HM.step = 5; hmSave(); render(); }
    else if (a === "ctry") { var cv = t.getAttribute("data-v"); var ci = HM.countries.indexOf(cv); if (ci > -1) HM.countries.splice(ci, 1); else HM.countries.push(cv); HM.country = HM.countries[0] || ""; hmSet(HMCO, HM.countries); hmSave(); render(); }
    else if (a === "to8") { HM.step = 8; hmSave(); render(); }
    else if (a === "cat") { var kv = t.getAttribute("data-v"), ka = HM.cats.indexOf(kv); if (ka > -1) HM.cats.splice(ka, 1); else HM.cats.push(kv); hmSave(); render(); }
    else if (a === "catall") { HM.cats = HMW.map(function (w) { return w[0]; }); hmSave(); render(); }
    else if (a === "catfit") { HM.cats = hmRecommend(); hmSave(); render(); }
    else if (a === "catback") { HM.step = 5; hmSave(); render(); }
    else if (a === "catgo") { if (!HM.gid) HM.gid = Math.random().toString(36).slice(2, 7); HM.step = 3; hmSave(); render(); }
    else if (a === "pro") { var sv5 = hmGet(HMQ, {}), f5 = -1; HM.names.forEach(function (n, i) { if (!hmHas(n) && hmSv(n)) HM.prof[n] = { a: sv5[n].a || "", r: (sv5[n].r || []).slice() }; if (f5 < 0 && !hmHas(n)) f5 = i; }); HM.pi = f5 < 0 ? 0 : f5; HM.step = 6; hmSave(); render(); }
    else if (a === "usesavedinfo") { var sv6 = hmGet(HMQ, {}); HM.names.forEach(function (n) { if (!hmHas(n) && hmSv(n)) HM.prof[n] = { a: sv6[n].a || "", r: (sv6[n].r || []).slice() }; }); HM.catInit = false; HM.step = 8; hmSave(); render(); }
    else if (a === "retune") { HM.catInit = false; HM.step = 5; hmSave(); render(); }
    else if (a === "generic") { HM.cats = HMW.map(function (w) { return w[0]; }); HM.catInit = true; if (!HM.gid) HM.gid = Math.random().toString(36).slice(2, 7); HM.step = 3; hmSave(); render(); }
    else if (a === "famshare") { var cd = hmShCand(); if (!cd.length) { toast("Add some names first."); return; } var cu = hmNames(HM.text); HM.shSel = cd.filter(function (c) { return cu.indexOf(c) > -1; }); HM.sharing = true; hmSave(); render(); }
    else if (a === "shpick") { var sv7 = t.getAttribute("data-v"), sl = HM.shSel || (HM.shSel = []), si = sl.indexOf(sv7); if (si > -1) sl.splice(si, 1); else sl.push(sv7); hmSave(); render(); }
    else if (a === "shall") { var cd2 = hmShCand(); HM.shSel = (HM.shSel || []).length === cd2.length ? [] : cd2.slice(); hmSave(); render(); }
    else if (a === "shcancel") { HM.sharing = false; hmSave(); render(); }
    else if (a === "shsend") { var fo = hmFamObj((HM.shSel || []).slice()); if (!fo.n.length) { toast("Pick who to send."); return; } var fl = location.origin + location.pathname + "?f=" + hmB64(fo); HM.sharing = false; hmSave(); render(); if (navigator.share) navigator.share({ title: "Agoo! players", text: "Open this on the phone that is hosting. It adds us to Agoo!", url: fl }).catch(function () {}); else { try { navigator.clipboard.writeText(fl).then(function () { toast("Link copied. Paste it into a message."); }, function () { window.prompt("Copy this link", fl); }); } catch (e1) { window.prompt("Copy this link", fl); } } }
    else if (a === "famload") { HM.famOpen = !HM.famOpen; hmSave(); render(); }
    else if (a === "famgo") { var fe2 = document.getElementById("hfam"), fv = fe2 ? fe2.value.trim() : "", fm = fv.match(/[?&]f=([^&\s]+)/), fob = hmUn(fm ? fm[1] : fv), ad = hmFamImport(fob); if (!fob || !Array.isArray(fob.n) || !fob.n.length) { toast("That does not look like a group link."); return; } HM.famOpen = false; hmSave(); render(); toast(ad.length ? "Added " + ad.length + (ad.length === 1 ? " person." : " people.") : "They are already in the list."); }
    else if (a === "forget") { if (window.confirm("Forget the saved names, ages and interests on this phone?")) { hmSet(HMP, []); hmSet(HMRO, []); hmSet(HMQ, {}); hmSet(HMCO, []); hmSet(HMF, {}); hmSet(HMV, {}); try { localStorage.removeItem("gcg-home-learnsp"); localStorage.removeItem("gcg-home-heard"); } catch (e) {} HM.text = ""; HM.prof = {}; HM.countries = []; HM.country = ""; hmSave(); render(); toast("Forgotten."); } }
    else if (a === "age") { var Pa = HM.prof[HM.names[HM.pi]] || (HM.prof[HM.names[HM.pi]] = { a: "", r: [] }), v1 = t.getAttribute("data-v"); Pa.a = Pa.a === v1 ? "" : v1; hmSave(); render(); }
    else if (a === "int") { var Pi = HM.prof[HM.names[HM.pi]] || (HM.prof[HM.names[HM.pi]] = { a: "", r: [] }), v2 = t.getAttribute("data-v"), at = Pi.r.indexOf(v2); if (at > -1) Pi.r.splice(at, 1); else Pi.r.push(v2); hmSave(); render(); }
    else if (a === "pnext") { var sv2 = hmGet(HMQ, {}); HM.names.forEach(function (n) { if (HM.prof[n]) sv2[n] = HM.prof[n]; }); hmSet(HMQ, sv2); if (HM.pi < HM.names.length - 1) { HM.pi++; HM.step = 6; } else { HM.step = 8; } hmSave(); render(); }
    else if (a === "pback") { if (HM.pi > 0) { HM.pi--; HM.step = 6; } else HM.step = 5; hmSave(); render(); }
    else if (a === "to3") { hmFixNames(); if (!HM.gid) HM.gid = Math.random().toString(36).slice(2, 7); HM.step = 3; hmSave(); render(); }
    else if (a === "startteam") { hmStartTeam(HM.order[HM.at]); }
    else if (a === "reorder") { hmOrder(); hmSave(); render(); }
    else if (a === "to7") { HM.shared = false; HM.step = 7; hmSave(); render(); }
    else if (a === "again") { HM.round++; HM.order = null; HM.gid = Math.random().toString(36).slice(2, 7); HM.step = 3; hmSave(); render(); }
    else if (a === "reshuf") { HM.round++; HM.gid = ""; hmSplit(); HM.step = 2; hmSave(); render(); }
    else if (a === "to4") { HM.step = 4; hmSave(); render(); }
    else if (a === "lc") { var L = [30, 45, 60, 0]; HM.l = L[(L.indexOf(HM.l) + 1) % L.length]; hmSave(); render(); }
    else if (a === "kc") { HM.k = (HM.k + 1) % 4; hmSave(); render(); }
    else if (a === "play") { HM.shared = false; hmSave(); hmStart(hmCfg(i)); }
    else if (a === "share") { hmShare("Agoo! You are " + hmTN(i) + ". Open this on your team\u2019s phone and play:", hmLink(i)); }
    else if (a === "copy") { hmCopy(hmLink(i), hmTN(i) + " link copied."); }
    else if (a === "addpaste") { var n = hmParse(($("hpaste") || {}).value); if (n) { toast(n + " result" + (n > 1 ? "s" : "") + " added."); render(); } else toast("I could not find a result in that. Paste the link the team sent."); }
    else if (a === "clearboard") { if (window.confirm("Clear the scoreboard?")) { hmSet(HMB, { r: [] }); render(); } }
    else if (a === "shareboard") { var b = hmBoard().r.filter(function (r) { return !HM.gid || r.g === HM.gid; }).sort(function (p, q) { return p.ms - q.ms; }); hmShare("Agoo! scoreboard: " + b.map(function (r, q) { return (q + 1) + ". " + r.t + " " + fmt(r.ms); }).join(", ") + (function () { var fp = hmFastList(true).slice(0, 3); return fp.length ? ". Fastest players: " + fp.map(function (x, q) { return (q + 1) + ". " + x.n + " " + hmSec(x.b); }).join(", ") : ""; })(), location.origin + location.pathname); }
  });
'''
anchor = '  if (/[?&]test\\b/.test(location.search)) window.__pass = {'
rep(anchor, HOME + anchor)
CSS = ('.hm{position:absolute;left:0;right:0;top:0;bottom:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 26px;box-sizing:border-box}'
 '.hmc{width:100%;max-width:520px;background:#FFF8EC;color:#45265E;border-radius:22px;padding:18px 16px 18px;box-shadow:0 10px 40px rgba(0,0,0,.28);align-self:flex-start;box-sizing:border-box;font-family:var(--sans,system-ui,sans-serif);text-shadow:none}'
 '.hmc h2{margin:4px 0 6px;font:800 26px/1.1 var(--head,var(--sans,system-ui));color:#45265E}.hmc p{margin:0 0 12px;font-size:15px;line-height:1.4;color:#45265E}'
 '.hlogo{display:block;height:52px;width:auto;margin:0 auto 4px}'
 '.hmc textarea{width:100%;min-height:140px;box-sizing:border-box;border:2px solid #B9A8D3;border-radius:14px;padding:12px;font:600 17px/1.5 var(--sans,system-ui);color:#45265E;background:#fff;resize:vertical}'
 '.hb{display:block;width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:15px 16px;margin:10px 0 0;font:800 17px/1.1 var(--sans,system-ui);background:#E34F38;color:#fff;cursor:pointer;text-align:center}'
 '.hb.ghost{background:transparent;color:#45265E;border:2px solid #45265E}.hb[disabled]{opacity:.35}.hb.hbig{font-size:34px;padding:18px 0;background:#fff;color:#45265E;border:2px solid #B9A8D3}.hb.hbig.on{background:#45265E;color:#fff;border-color:#45265E}'
 '.hrow{display:flex;gap:10px}.hrow .hb{margin-top:10px}.hcount{font:700 14px var(--sans,system-ui);color:#554A9B;margin:8px 2px 0}'
 '.hcats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 10px}.hcat{border:2px solid #C9B6E4;background:#fff;color:#45265E;border-radius:14px;padding:10px 8px;font:inherit;text-align:left;cursor:pointer}.hcat b{display:block;font-size:14px;line-height:1.15}.hcat small{display:block;margin-top:3px;font-size:11px;color:#6B4B8F}.hcat.soon{opacity:.55;border-style:dashed;cursor:default}.hcat.sel{background:#45265E;border-color:#45265E;color:#FFF8EC}.hcat.sel small{color:#E9D9FF}.hq{margin:14px 0 4px;font-size:15px}.hchips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}.hchips .hnm{margin:0}.hrules{text-align:left;margin:0 0 10px;padding-left:20px;font-size:15px;line-height:1.35}.hrules li{margin:0 0 8px}.htl{font:800 11px/1 var(--sans,system-ui);letter-spacing:.12em;text-transform:uppercase;color:#8B6FB0;margin:0 0 6px}.htn{flex:1;min-width:0;margin-right:10px;font:inherit;font-weight:800;color:#45265E;background:#FFF8EC;border:2px dashed #C9B6E4;border-radius:10px;padding:4px 8px}.htn:focus{outline:none;border:2px solid #45265E;background:#fff}.hteam{border:2px solid #D9CCEA;border-radius:16px;padding:10px 12px;margin:10px 0;background:#fff}.hteam h3{margin:0 0 8px;font:800 18px/1.1 var(--head,var(--sans,system-ui));display:flex;justify-content:space-between;color:#45265E}'
 '.hnm{display:inline-block;border:2px solid #B9A8D3;background:#FFF8EC;color:#45265E;border-radius:999px;padding:9px 14px;margin:3px 4px 3px 0;font:700 15px var(--sans,system-ui);cursor:pointer}.hnm.sel{background:#45265E;color:#fff;border-color:#45265E}'
 '#hpeople::placeholder,#hfam::placeholder{color:#B9AAD8;font-weight:400;font-style:italic;opacity:1}.hgen{text-align:center;margin:10px 0}.hres.bad{opacity:.55;background:#EFE9F6;border-color:#CDBFE4}.hres small{font-size:.75em;opacity:.65;font-weight:500;margin-left:4px}.hnote{font-size:14px;line-height:1.4;color:#554A9B;margin:8px 0}.hl{background:none;border:0;padding:0;color:#E4503A;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer}'
 '#chk{position:fixed;top:0;left:0;right:0;bottom:0;pointer-events:none;z-index:0;opacity:0;transition:opacity .35s ease}#chk.on{opacity:1;background:conic-gradient(#14101C 25%,#fff 0 50%,#14101C 0 75%,#fff 0) 0 0/26vmin 26vmin;animation:chkmove 22s linear infinite}@keyframes chkmove{to{background-position:26vmin 26vmin}}#chk.band{opacity:1}#chk.band::before,#chk.band::after{content:"";position:absolute;left:0;right:0;height:3.6vmin;background:conic-gradient(#14101C 25%,#fff 0 50%,#14101C 0 75%,#fff 0) 0 0/3.6vmin 3.6vmin}#chk.band::before{top:0}#chk.band::after{bottom:0}@media (prefers-reduced-motion:reduce){#chk.on{animation:none}}'
 'body.bw #glow{display:none}body.pairc #morph{display:none}'
 'body.bw .ph-word .word{background:none!important;color:var(--wc,#FF5C93);text-shadow:-.045em -.045em 0 var(--wo,#14101C),.045em -.045em 0 var(--wo,#14101C),-.045em .045em 0 var(--wo,#14101C),.045em .045em 0 var(--wo,#14101C),0 -.06em 0 var(--wo,#14101C),0 .06em 0 var(--wo,#14101C),-.06em 0 0 var(--wo,#14101C),.06em 0 0 var(--wo,#14101C),.09em .09em 0 var(--wo,#14101C);font-weight:900}body.bw .ph-word .who{background:#FFF8EC;color:#33205A;opacity:1;padding:.3em 1em;border-radius:999px;align-self:center;border:2px solid #14101C}body.bw .ph-word .act{background:#FFF8EC;color:#33205A;border:2px solid #14101C;opacity:1}body.bw .ph-word .act[disabled]{opacity:.55}body.bw .ph-word .progress{background:#FFF8EC;height:7px;border-radius:5px;opacity:1;border:2px solid #14101C}'
 '.hres{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-radius:14px;background:#fff;border:2px solid #D9CCEA;margin:8px 0;font:700 17px var(--sans,system-ui);color:#45265E}.hres.win{border-color:#E34F38;background:#FFF1EC}')
CSS += '#hpeople::placeholder,#hfam::placeholder,.htn::placeholder{color:rgba(50,25,79,.32)!important;font:italic 400 .8em var(--sans,system-ui)!important;opacity:1}.need{border-color:#ED4F83!important;background:rgba(237,79,131,.1)!important;box-shadow:0 0 0 3px rgba(237,79,131,.28)}.hneed{display:flex;align-items:center;gap:8px;margin:6px 2px 8px;color:#32194F;font:700 14px/1.25 var(--sans,system-ui);text-align:left}.hneed b{flex:none;width:22px;height:22px;border-radius:50%;background:#ED4F83;color:#fff;display:flex;align-items:center;justify-content:center;font:800 15px/1 var(--sans,system-ui)}@media(prefers-reduced-motion:no-preference){.need{animation:hshk .35s}@keyframes hshk{0%,100%{transform:none}25%{transform:translateX(-6px)}60%{transform:translateX(6px)}}}'
CSS += 'body .act.back{flex:.55}.fixl{display:block;margin:calc(1*var(--u)) auto calc(.6*var(--u));background:#F7F0DF;border:2px solid #14101C;border-radius:999px;color:#32194F;font:800 clamp(11px,calc(2.1*var(--u)),15px) var(--sans);cursor:pointer;padding:.5em 1.2em;text-transform:none;letter-spacing:0;box-shadow:none;text-decoration:none;opacity:1;min-height:0}.undo.fixl{border:2px solid #14101C}'
CSS += 'body .act,body .act.wrong,body .act.ok{background:#F7F0DF!important;border:2px solid #14101C!important;color:#32194F!important}body .act.wrong i{color:#ED4F83}body .act.ok i{color:#176B5B}body .act.wrong:active,body .act.ok:active,body .act:active{background:#F2B735!important}'
rep('</style>', CSS + '</style>')
import re as _re
def recolor(h):
    HX = {'#45265E': '#32194F', '#33205A': '#32194F', '#3A1C70': '#32194F', '#E34F38': '#ED4F83', '#E4503A': '#ED4F83', '#B6402C': '#32194F', '#554A9B': 'rgba(50,25,79,.72)',
          '#F5EDDF': '#F7F0DF', '#FBEFD9': '#F7F0DF', '#FFF3E0': '#F7F0DF', '#FFF8EC': '#F7F0DF', '#FFFDF8': '#F7F0DF', '#FFF1EC': '#F7F0DF',
          '#B9A8D3': 'rgba(50,25,79,.3)', '#C9B6E4': 'rgba(50,25,79,.28)', '#D9CCEA': 'rgba(50,25,79,.18)', '#CDBFE4': 'rgba(50,25,79,.25)', '#EFE9F6': 'rgba(50,25,79,.07)', '#E9D9FF': 'rgba(50,25,79,.08)', '#B9AAD8': 'rgba(50,25,79,.35)',
          '#6B4B8F': 'rgba(50,25,79,.8)', '#8B6FB0': 'rgba(50,25,79,.6)', '#8A7FA8': 'rgba(50,25,79,.55)', '#BFF5D3': '#F7F0DF', '#CFE3D6': '#F7F0DF', '#CFE7D6': '#F7F0DF',
          '#FFC83D': '#F2B735', '#E7A04B': '#F2B735', '#1A1200': '#32194F', '#FFB8AA': '#ED4F83', '#FF8A6A': '#ED4F83', '#FF6A5A': '#ED4F83', '#F4B5C6': '#ED4F83', '#E7A8BA': '#ED4F83',
          '#D7E2A2': '#176B5B', '#C2D184': '#176B5B', '#FF5C93': '#ED4F83', '#38D9A0': '#176B5B', '#B79CFF': '#3155D9', '#0B2E27': '#14101C'}
    RG = [((227, 79, 56), (237, 79, 131)), ((69, 38, 94), (50, 25, 79)), ((255, 248, 236), (247, 240, 223)), ((85, 74, 155), (50, 25, 79)), ((215, 226, 162), (23, 107, 91)), ((255, 122, 100), (237, 79, 131)),
          ((244, 181, 198), (237, 79, 131)), ((245, 237, 223), (247, 240, 223)), ((255, 244, 214), (247, 240, 223)), ((255, 244, 228), (247, 240, 223)), ((231, 168, 208), (237, 79, 131)), ((175, 200, 237), (49, 85, 217)),
          ((40, 20, 70), (50, 25, 79)), ((1, 2, 1), (20, 16, 28)), ((2, 6, 3), (20, 16, 28))]
    TR = {'[69, 38, 94]': '[50, 25, 79]', '[230, 201, 79]': '[242, 183, 53]', '[150, 120, 205]': '[49, 85, 217]', '[247, 240, 228]': '[247, 240, 223]', '[250, 228, 214]': '[247, 240, 223]', '[247, 208, 208]': '[237, 79, 131]',
          '[240, 190, 214]': '[237, 79, 131]', '[214, 190, 232]': '[49, 85, 217]', '[182, 200, 240]': '[49, 85, 217]', '[231, 200, 79]': '[242, 183, 53]', '[76, 44, 104]': '[58, 31, 92]', '[86, 54, 118]': '[68, 40, 108]',
          '[58, 29, 110]': '[50, 25, 79]', '[227, 79, 56]': '[237, 79, 131]', '[58, 28, 112]': '[50, 25, 79]', '[226, 210, 246]': '[247, 240, 223]', '[30, 40, 30]': '[20, 16, 28]'}
    parts = _re.split(r'(data:[a-z/+]+;base64,[A-Za-z0-9+/=]+)', h)
    for i in range(0, len(parts), 2):
        t = parts[i]
        t = _re.sub(r'#[0-9A-Fa-f]{6}\b', lambda m: HX.get(m.group(0).upper(), m.group(0)), t)
        for (r0, g0, b0), (r1, g1, b1) in RG:
            t = _re.sub(r'rgba\(\s*%d\s*,\s*%d\s*,\s*%d\b' % (r0, g0, b0), 'rgba(%d,%d,%d' % (r1, g1, b1), t)
        for k, v in TR.items(): t = t.replace(k, v)
        parts[i] = t
    return ''.join(parts)
assert 'function hmView' in a and 'hmBoot(); render();' in a
# fix the last result: "actually I got it right" after an Agoo or a time's up, and "actually I got it wrong" after a Correct
rep('hmReveal(S.word); S.skipLeft--;', 'hmReveal(S.word); S.fixW = { kind: "skip", word: S.word, cat: S.cat, st: S.startedAt }; S.skipLeft--;')
rep('S.turnMiss = (S.turnMiss || 0) + 1; S.missWord = S.word;', 'S.fixW = { kind: "miss", word: S.word, cat: S.cat, st: S.startedAt }; S.turnMiss = (S.turnMiss || 0) + 1; S.missWord = S.word;')
rep('S.current = S.next; S.turnMiss = 0;', 'S.current = S.next; S.turnMiss = 0; S.fixW = null;')
rep('clearInterval(limitId); S.lastLost = false;', 'clearInterval(limitId); S.lastLost = false; S.fixW = null;')
rep("'<div class=\"acts\">' + (S.skipsPer ? '<button class=\"act\" id=\"skip\"", "'<div class=\"acts\">' + (S.fixW ? '<button class=\"act back\" id=\"fixr\" type=\"button\"><i>&#8592;</i> Go back</button>' : \"\") + (S.skipsPer ? '<button class=\"act\" id=\"skip\"")
rep("<div class=\"mp\"><i id=\"mb\"></i></div>';", "<div class=\"mp\"><i id=\"mb\"></i></div><button class=\"fixl\" id=\"fixr\" type=\"button\">Actually, I got it right</button>';")
rep("'<button class=\"undo\" id=\"undo\">Undo</button>'", "'<button class=\"undo fixl\" id=\"undo\">Actually, I got it wrong</button>'")
rep('  function undo() {', '''  function fixRight() {   // the phone missed it: put the last Agoo or time's up back as a correct answer, and take the 5 seconds off
    var f = S.fixW; if (!f || S.pausedAt || (S.phase !== "word" && S.phase !== "miss")) return;
    clearInterval(missId); clearInterval(limitId);
    if (f.kind === "skip") { S.t0 += 5000; S.skipLeft++; S.skips[S.current] = Math.max(0, (S.skips[S.current] || 1) - 1); } else { S.lost = Math.max(0, (S.lost || 1) - 1); S.turnMiss = Math.max(0, (S.turnMiss || 1) - 1); }
    S.word = f.word; S.cat = f.cat; S.startedAt = f.st; S.fixW = null; S.phase = "word"; correct();
  }
  function undo() {''')
rep('else if (id === "skip") skipCard();', 'else if (id === "skip") skipCard(); else if (id === "fixr") fixRight();')
a = recolor(a)
open('home.html', 'w').write(a)
m = open('pop.webmanifest').read().replace('pop.html?app', 'home.html?app').replace('"Agoo!"', '"Agoo! at home"').replace('"orientation":"landscape"', '"orientation":"any"')
open('home.webmanifest', 'w').write(m)
print('built home.html', len(a))
