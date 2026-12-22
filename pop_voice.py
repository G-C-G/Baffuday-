# Builds pop-voice.html: a TEST copy of the generic Agoo! (pop.html) with a voice mode.
# Say the answer word and the card is marked correct; say "Agoo" and it moves on (same as tilting up). Buttons and tilt still work.
# The live pop.html is not touched. Re-run after changing pop.html:  python3 -I pop_voice.py
a = open('pop.html').read()
def rep(o, n):
    global a
    assert a.count(o) == 1, (a.count(o), o[:70]); a = a.replace(o, n)
rep('<title>Agoo!</title>', '<title>Agoo! voice test</title>')
rep('var KEY = "gcg-pop-v1";', 'var KEY = "gcg-pop-voice-v1";')   # its own saved game, so testing never touches the real one
VOICE = r'''
  // ---------- VOICE TEST: say the answer, or say "Agoo" to move on ----------
  // Uses the browser's speech recognition (Chrome and Android Chrome send the audio to a server, so it needs a signal).
  // Anything that goes wrong falls back to the normal buttons and tilt, which always work.
  (function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, on = false, running = false, lang = "en-GH", lastAct = 0, lastText = "", heard = "", note = "", noteT = 0, err = "", pill = null, retryAt = 0;
    function norm(s) { return String(s || "").toLowerCase().replace(/[-_]/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
    function lev(a, b) { var m = a.length, n = b.length, i, j, d = [], c; if (Math.abs(m - n) > 2) return 9; for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) d[0][j] = j;
      for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) { c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1; d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c); } return d[m][n]; }
    // A coarse "how it sounds" form, so the way the phone writes a local word still matches the card: "ky" and "tch" are both "ch" (Waakye = waache = watchy),
    // doubled letters fold ("aa" = "a"), c/k/q are one sound, and a final e/y/ie/ey is one sound.
    var FOLDS = { "gh": "g", "wh": "w", "kn": "n", "ph": "f" };
    function fold(s) {
      s = String(s || "").toLowerCase().replace(/\u025b/g, "e").replace(/\u0254/g, "o").replace(/\u014b/g, "ng").replace(/\u0256/g, "d").replace(/\u0192/g, "f").replace(/\u0263/g, "g").replace(/\u028b/g, "v"); try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {} s = s.replace(/[^a-z]/g, "");
      s = s.replace(/tch|ky|ch/g, "#").replace(/gy/g, "j").replace(/hy/g, "sh").replace(/ck/g, "k").replace(/[cq]/g, "k").replace(/x/g, "ks");   // # is the "ch" sound
      s = s.replace(/oo/g, "u").replace(/^(kn|wh)/, function (m) { return FOLDS[m]; }).replace(/ph/g, "f").replace(/(.)\1+/g, "$1").replace(/(ey|ie|ee|e|y)$/, "i");
      return s;
    }
    function close(a, b) { if (a === b) return true; var fa = fold(a), fb = fold(b); if (fa && fa === fb && fb.length >= 3) return true; if (b.length >= 5 && fa.length === fb.length && fb.length >= 4 && lev(fa, fb) <= 1) return true; if (b.length >= 5 && lev(a, b) <= 1) return true; if (b.length >= 9 && lev(a, b) <= 2) return true; if (a + "s" === b || b + "s" === a) return b.length > 3; return false; }
    function matchAns(alts, ans) {
      var at = norm(ans).split(" ").filter(Boolean), sq = at.join(""), i, k, j, t, ok;
      if (!at.length) return false;
      for (k = 0; k < alts.length; k++) { t = norm(alts[k]).split(" ").filter(Boolean);
        for (i = 0; i + at.length <= t.length; i++) { ok = true; for (j = 0; j < at.length; j++) if (!close(t[i + j], at[j])) { ok = false; break; } if (ok) return true; }
        if (at.length > 1 && sq.length >= 6 && t.join("").indexOf(sq) > -1) return true;
        if (at.length === 1 && t.length === 2 && sq.length >= 4 && close(t.join(""), sq)) return true; }   // "foo foo" for Fufu
      return false;
    }
    // "Agoo" is the only word that means move on. It must be (nearly) the whole utterance, so "a week ago" in a clue never skips a card.
    var ALI = []; try { ALI = JSON.parse(localStorage.getItem("gcg-agoo-alias") || "[]") || []; } catch (e) {}   // spellings this phone has learned for Agoo (see teach())
    function PAL() { try { return (window.__agooPA && window.__agooPA()) || []; } catch (e) { return []; } }   // spellings saved for whoever is guessing now (set by the home app)
    function isAgoo(alts) { var k, t, sq; for (k = 0; k < alts.length; k++) { t = norm(String(alts[k]).replace(/[\u2019']/g, "")).split(" ").filter(Boolean); if (!t.length || t.length > 3) continue; sq = t.join(""); if (ALI.indexOf(sq) > -1 || PAL().indexOf(sq) > -1 || (t.length <= 2 && /^[a-z]{1,5}ago$/.test(sq)) || /^h?(a|ah|ar|ay|ai|eh|e|i|il|ill|iwill|ell|al|all|uh|oh)g+(o+|u+|oh|ow|ou)h?(go+)?$/.test(sq)) return true; } return false; }
    function heardLog(ans, alts) {   // kept on this phone only: card word -> the spellings the phone gave; open ?heard to copy it
      if (!ans) return; try {
        var H = JSON.parse(localStorage.getItem("gcg-home-heard") || "{}"), L = H[ans] || (H[ans] = []), k, t;
        for (k = 0; k < alts.length; k++) { t = String(alts[k]).toLowerCase().trim(); if (t && t.length < 40 && L.indexOf(t) < 0) L.push(t); }
        if (L.length > 14) L.splice(0, L.length - 14); var ks = Object.keys(H); if (ks.length > 300) delete H[ks[0]];
        localStorage.setItem("gcg-home-heard", JSON.stringify(H));
      } catch (e) {}
    }
    // Auto-learn, per phone. When someone taps Correct by hand right after the phone heard something that did not match the card, that spelling is
    // remembered for that card. It only starts to count once it has been seen twice, so teammates' chatter does not stick.
    var RECENT = [];
    function learnAll() { try { return JSON.parse(localStorage.getItem("gcg-home-learnsp") || "{}") || {}; } catch (e) { return {}; } }
    function noteHeard(ans, alts, fin) {
      if (!ans || fin === false || S.phase !== "word") return; var k, w, now = Date.now();
      for (k = 0; k < alts.length && k < 3; k++) { w = norm(String(alts[k]).replace(/[\u2019']/g, "")).split(" ").filter(Boolean); if (w.length && w.length <= 3) RECENT.push({ w: ans, s: w.join(""), at: now }); }
      if (RECENT.length > 24) RECENT.splice(0, RECENT.length - 24);
    }
    function learnNow() {
      var ans = S.word; if (!ans || S.phase !== "word") return; var now = Date.now(), tal = {}, k, r, L = learnAll(), W = L[ans] || (L[ans] = {}), ks;
      for (k = 0; k < RECENT.length; k++) { r = RECENT[k]; if (r.w !== ans || now - r.at > 9000 || r.s.length < 3 || r.s.length > 24 || isAgoo([r.s])) continue; tal[r.s] = (tal[r.s] || 0) + 1; }
      Object.keys(tal).forEach(function (s) { W[s] = Math.min(9, (W[s] || 0) + Math.min(tal[s], 2)); });
      ks = Object.keys(W).sort(function (a, b) { return W[b] - W[a]; }); while (ks.length > 6) delete W[ks.pop()];
      var wk = Object.keys(L); if (wk.length > 300) delete L[wk[0]];
      try { localStorage.setItem("gcg-home-learnsp", JSON.stringify(L)); } catch (e) {}
      RECENT = RECENT.filter(function (x) { return x.w !== ans; });
    }
    function learnedHit(ans, alts) {
      var W = learnAll()[ans], k, s; if (!W) return false;
      for (k = 0; k < alts.length; k++) { s = norm(String(alts[k]).replace(/[\u2019']/g, "")).split(" ").filter(Boolean).join(""); if (s && W[s] >= 2) return true; }
      return false;
    }
    window.__voiceLearn = learnNow;
    function answerNow() { return S.phase === "practice" ? "Donkey Kong" : S.phase === "word" ? S.word : ""; }
    function wanted() { return on && !S.pausedAt && (S.phase === "word" || S.phase === "practice"); }
    function voiceDo(kind) {
      if (S.pausedAt) return;
      if (S.phase === "practice") { practiceHit(kind === "ok" ? "ok" : "wrong", "tilt"); if (S.pr) { S.pr.msg = (kind === "ok" ? "Correct" : "Agoo, next card") + " by voice. Works."; practiceView(); } return; }
      if (S.phase !== "word") return;
      if (kind === "ok") correct(); else if (S.skipLeft) skipCard(); else missCard("wrong");
    }
    function act(kind) {
      if (Date.now() - lastAct < 1000 || !wanted()) return; lastAct = Date.now();
      note = kind === "ok" ? "Correct" : "Agoo, next"; noteT = Date.now() + 1600; try { navigator.vibrate && navigator.vibrate(kind === "ok" ? 60 : [30, 40, 30]); } catch (e) {}
      voiceDo(kind); paint(); try { rec && rec.abort(); } catch (e) {}   // the next card starts with a clean slate
    }
    function onResult(e) {
      var r = e.results[e.results.length - 1], alts = [], i; if (!r) return;
      for (i = 0; i < r.length; i++) alts.push(r[i].transcript); lastText = alts[0] || ""; heard = lastText; paint();
      if (Date.now() - lastAct < 1000 || !wanted()) return;
      var ans = answerNow(); heardLog(ans, alts); noteHeard(ans, alts, r.isFinal);
      if (ans && (matchAns(alts, ans) || learnedHit(ans, alts))) { act("ok"); return; }
      if (isAgoo(alts)) { var snap = lastText; setTimeout(function () { if (lastText === snap) act("skip"); }, 380); }   // wait a beat: "a go" might be the start of "a good player"
    }
    function build() {
      rec = new SR(); rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 3; rec.lang = lang;
      rec.onstart = function () { running = true; err = ""; paint(); };
      rec.onend = function () { running = false; paint(); };
      rec.onresult = onResult;
      rec.onerror = function (ev) {
        var c = ev && ev.error;
        if (c === "not-allowed" || c === "service-not-allowed") { on = false; err = "Microphone is blocked. Allow it in the browser settings, then tap here."; }
        else if (c === "network") { err = "Voice lost its signal. Retrying..."; retryAt = Date.now() + 2500; rec = null; running = false; }
        else if (c === "language-not-supported") { if (lang !== "en-US") { lang = "en-US"; rec = null; } else { on = false; err = "This phone cannot do voice here. Use the buttons or tilt."; } }
        else if (c === "audio-capture") { on = false; err = "No microphone found."; }
        paint();
      };
    }
    function start() { if (!SR || running) return; try { if (!rec) build(); rec.lang = lang; rec.start(); } catch (e) { if (!/already started|InvalidState/i.test(String(e && (e.message || e.name)))) { err = "Voice error: " + String(e && (e.message || e.name)).slice(0, 60); on = false; rec = null; paint(); } } }
    function stop() { try { rec && rec.abort(); } catch (e) {} running = false; }
    function toggle() { if (!SR) return; on = !on; err = ""; if (on) { actx(); start(); } else stop(); paint(); }
    function paint() {
      if (!pill) { pill = document.createElement("button"); pill.type = "button"; pill.id = "vpill";
        pill.style.cssText = "position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;transform:translateX(-50%);z-index:70;max-width:94vw;border:0;border-radius:999px;padding:8px 14px;font:700 12px/1.2 system-ui,sans-serif;background:#45265E;color:#FFF8EC;box-shadow:0 2px 10px rgba(0,0,0,.25);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer";
        document.body.appendChild(pill); pill.addEventListener("click", toggle); }
      var t;
      if (!SR) t = "Voice is not supported in this browser. Use the buttons or tilt.";
      else if (err) t = err;
      else if (!on) t = "Voice off. Tap to turn on.";
      else if (Date.now() < noteT) t = note;
      else if (!(S.phase === "word" || S.phase === "practice")) t = "Voice on. Waits for the word screen.";
      else if (!running) t = "Voice starting...";
      else t = "Listening. Say the word or Agoo." + (heard ? "  Heard: " + heard.slice(-34) : "");
      pill.textContent = t; pill.style.background = (!SR || err) ? "#B6402C" : on ? "#45265E" : "#8A7FA8";
    }
    setInterval(function () { if (!SR) return; if (wanted() && !running && Date.now() >= retryAt) start(); else if (!wanted() && running) stop(); if (Date.now() < noteT + 50) paint(); else if (noteT) { noteT = 0; paint(); } }, 300);
    // Teach Agoo your voice: the phone writes down whatever it hears when you say Agoo (often something else). The player says Agoo five times and
    // the spellings it produced are saved on this phone, as the ones to treat as Agoo.
    function teach(opt) {
      if (!opt || !opt.onSave) opt = null;   // opt = {name, n, onSave(list)}: set up one person's Agoo instead of this phone's
      if (!SR) { toast("Voice is not supported in this browser."); return; }
      var old = document.getElementById("vteach"); if (old) old.remove();
      var ov = document.createElement("div"); ov.id = "vteach"; ov.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:90;background:rgba(40,20,70,.94);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,sans-serif";
      document.body.appendChild(ov);
      var N = (opt && opt.n) || 5, got = [], tr = null, done = false, msg = "", pick = {};
      function card(h) { ov.innerHTML = '<div style="background:#FFF8EC;color:#45265E;border-radius:20px;padding:18px 16px;max-width:460px;width:100%;max-height:92vh;overflow:auto;text-align:center;box-sizing:border-box">' + h + '</div>'; }
      function btn(id, label, ghost) { return '<button id="' + id + '" type="button" style="display:block;width:100%;margin:8px 0 0;padding:12px;border-radius:14px;font:800 16px system-ui,sans-serif;cursor:pointer;border:2px solid #45265E;' + (ghost ? "background:#FFF8EC;color:#45265E" : "background:#E34F38;color:#fff;border-color:#E34F38") + '">' + label + "</button>"; }
      function close() { done = true; try { tr && tr.abort(); } catch (e) {} ov.remove(); }
      function draw() {
        if (!done) {
          card('<h2 style="margin:0 0 6px;font:800 24px system-ui">' + (opt ? esc(opt.name) + ', say Agoo' : 'Teach it your Agoo') + '</h2><p style="margin:0 0 10px">Say <b>Agoo</b> out loud, ' + N + ' times, with a short pause each time.' + (opt ? ' Start normal, then louder, then shout it.' : '') + '</p><div style="font:800 40px system-ui;margin:6px 0">' + got.length + ' / ' + N + '</div><div style="min-height:2.6em;font-size:15px">' + (got.length ? "Heard: <b>" + esc(got[got.length - 1].t) + "</b>" : (msg || "Listening...")) + "</div>" + btn("vt-x", "Cancel", true));
        } else {
          var seen = {}, list = []; got.forEach(function (g) { if (g.sq && !seen[g.sq]) { seen[g.sq] = 1; list.push(g); if (pick[g.sq] == null) pick[g.sq] = true; } });
          card('<h2 style="margin:0 0 6px;font:800 24px system-ui">This is what it heard</h2><p style="margin:0 0 8px">Tap to keep or drop each one. Kept spellings will count as Agoo' + (opt ? ' for ' + esc(opt.name) : ' on this phone') + '.</p><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:8px 0">' +
            list.map(function (g) { return '<button type="button" data-sq="' + esc(g.sq) + '" style="padding:8px 12px;border-radius:999px;font:800 15px system-ui;cursor:pointer;border:2px solid #45265E;' + (pick[g.sq] ? "background:#45265E;color:#FFF8EC" : "background:#fff;color:#45265E") + '">' + esc(g.t) + "</button>"; }).join("") + '</div>' + (list.length ? btn("vt-s", "Save", false) : "<p>It heard nothing it could use. Try again, closer to the phone.</p>") + btn("vt-r", "Try again", true) + btn("vt-x", "Close", true));
        }
      }
      function listen() {
        try { tr = new SR(); tr.continuous = true; tr.interimResults = false; tr.maxAlternatives = 3; tr.lang = lang;
          tr.onresult = function (e) { var r = e.results[e.results.length - 1], t, w; if (!r || done) return; t = r[0].transcript || ""; w = norm(String(t).replace(/[\u2019']/g, "")).split(" ").filter(Boolean); got.push({ t: t.trim(), sq: w.length && w.length <= 3 ? w.join("") : "" }); if (got.length >= N) { done = true; try { tr.abort(); } catch (x) {} } draw(); };
          tr.onerror = function (ev) { var c = ev && ev.error; if (c === "not-allowed" || c === "service-not-allowed") msg = "Microphone is blocked. Allow it in the browser settings."; else if (c === "network") msg = "Voice needs a signal."; else if (c === "audio-capture") msg = "No microphone found."; if (msg) draw(); };
          tr.onend = function () { if (!done) setTimeout(function () { if (!done) listen(); }, 250); };
          tr.start(); } catch (e) { msg = "Voice error: " + String(e && (e.message || e.name)).slice(0, 50); draw(); }
      }
      ov.addEventListener("click", function (e) {
        var t = e.target, id = t && t.id, sq = t && t.getAttribute && t.getAttribute("data-sq");
        if (sq) { pick[sq] = !pick[sq]; draw(); return; }
        if (id === "vt-x") close();
        else if (id === "vt-r") { got = []; done = false; msg = ""; pick = {}; draw(); listen(); }
        else if (id === "vt-s" && opt) { var kept = Object.keys(pick).filter(function (k) { return pick[k]; }); try { opt.onSave(kept); } catch (x) {} close(); toast("Saved for " + opt.name + "."); }
        else if (id === "vt-s") { Object.keys(pick).forEach(function (k) { if (pick[k] && ALI.indexOf(k) < 0) ALI.push(k); }); try { localStorage.setItem("gcg-agoo-alias", JSON.stringify(ALI)); } catch (x) {} close(); toast("Saved. This phone now understands your Agoo."); }
      });
      draw(); listen();
    }
    // Ask for the microphone from a tap, so the browser can show its own "Allow microphone" prompt: called each time a game starts.
    // A browser that was told "always allow" will not ask again; Chrome's "Allow this time" and Safari ask every time.
    function ask() {
      if (!SR) return;
      var md = navigator.mediaDevices;
      if (!md || !md.getUserMedia) { on = true; err = ""; actx(); start(); paint(); return; }
      md.getUserMedia({ audio: true }).then(function (st) { try { st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} err = ""; on = true; actx(); start(); paint(); })
        .catch(function () { on = false; err = "Microphone is blocked. Allow it in the browser settings, then tap here."; paint(); });
    }
    window.__voiceAsk = ask;
    function showHeard() {
      var old = document.getElementById("vheard"); if (old) old.remove(); var txt = "";
      try { var H = JSON.parse(localStorage.getItem("gcg-home-heard") || "{}"); txt = Object.keys(H).map(function (w) { return w + ": " + H[w].join(" | "); }).join("\n"); var Ln = learnAll(), lk = Object.keys(Ln); if (lk.length) txt += "\n\nLearned on this phone (count 2 or more is active):\n" + lk.map(function (w) { return w + ": " + Object.keys(Ln[w]).map(function (s) { return s + " x" + Ln[w][s]; }).join(" | "); }).join("\n"); } catch (e) {}
      var ov = document.createElement("div"); ov.id = "vheard"; ov.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:95;background:rgba(50,25,79,.96);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,sans-serif";
      ov.innerHTML = '<div style="background:#F7F0DF;color:#32194F;border-radius:20px;padding:16px;max-width:560px;width:100%;box-sizing:border-box"><h2 style="margin:0 0 6px;font:800 22px system-ui">What the phone heard</h2><p style="margin:0 0 8px;font-size:14px">Each card word, then the spellings the phone wrote for it. Copy this and send it over.</p><textarea readonly style="width:100%;height:46vh;box-sizing:border-box;font:13px/1.4 ui-monospace,monospace;border:2px solid #32194F;border-radius:12px;padding:8px;background:#fff;color:#32194F">' + String(txt || "Nothing yet. Play a few cards with voice on.").replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</textarea><button id="vh-c" type="button" style="display:block;width:100%;margin-top:8px;padding:12px;border-radius:14px;border:2px solid #14101C;background:#ED4F83;color:#fff;font:800 16px system-ui;cursor:pointer">Copy</button><button id="vh-x" type="button" style="display:block;width:100%;margin-top:8px;padding:12px;border-radius:14px;border:2px solid #14101C;background:#F7F0DF;color:#32194F;font:800 16px system-ui;cursor:pointer">Close</button></div>';
      document.body.appendChild(ov);
      ov.addEventListener("click", function (e) { var id = e.target && e.target.id; if (id === "vh-x") ov.remove(); else if (id === "vh-c") { var ta = ov.querySelector("textarea"); ta.select(); try { document.execCommand("copy"); } catch (x) {} try { navigator.clipboard && navigator.clipboard.writeText(ta.value); } catch (x) {} toast("Copied."); } });
    }
    if (/[?&]heard\b/.test(location.search)) setTimeout(showHeard, 900);
    window.__voiceTeach = teach;
    window.__voice = { fold: fold, onResult: onResult, state: function () { return { on: on, running: running, lang: lang }; } };
    paint();
  })();
'''
# insert inside the game's own scope (right before the test hook), so the code can see S, correct(), skipCard() and the rest
anchor = '  if (/[?&]test\\b/.test(location.search)) window.__pass = {'
assert a.count(anchor) == 1, a.count(anchor)
a = a.replace(anchor, VOICE + anchor)
open('pop-voice.html', 'w').write(a)
print('built pop-voice.html', len(a))
