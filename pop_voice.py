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
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, on = false, running = false, lang = "en-GH", lastAct = 0, lastText = "", heard = "", note = "", noteT = 0, err = "", pill = null;
    function norm(s) { return String(s || "").toLowerCase().replace(/[-_]/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
    function lev(a, b) { var m = a.length, n = b.length, i, j, d = [], c; if (Math.abs(m - n) > 2) return 9; for (i = 0; i <= m; i++) { d[i] = [i]; } for (j = 1; j <= n; j++) d[0][j] = j;
      for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) { c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1; d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c); } return d[m][n]; }
    function close(a, b) { if (a === b) return true; if (b.length >= 5 && lev(a, b) <= 1) return true; if (b.length >= 9 && lev(a, b) <= 2) return true; if (a + "s" === b || b + "s" === a) return b.length > 3; return false; }
    function matchAns(alts, ans) {
      var at = norm(ans).split(" ").filter(Boolean), sq = at.join(""), i, k, j, t, ok;
      if (!at.length) return false;
      for (k = 0; k < alts.length; k++) { t = norm(alts[k]).split(" ").filter(Boolean);
        for (i = 0; i + at.length <= t.length; i++) { ok = true; for (j = 0; j < at.length; j++) if (!close(t[i + j], at[j])) { ok = false; break; } if (ok) return true; }
        if (at.length > 1 && sq.length >= 6 && t.join("").indexOf(sq) > -1) return true; }
      return false;
    }
    // "Agoo" is the only word that means move on. It must be (nearly) the whole utterance, so "a week ago" in a clue never skips a card.
    function isAgoo(alts) { var k, t, sq; for (k = 0; k < alts.length; k++) { t = norm(alts[k]).split(" ").filter(Boolean); if (!t.length || t.length > 2) continue; sq = t.join(""); if (/^h?(a|ah|ar|ay|ai|eh|e|i|uh|oh)g+(o+|u+|oh|ow|ou)h?(go+)?$/.test(sq)) return true; } return false; }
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
      var ans = answerNow();
      if (ans && matchAns(alts, ans)) { act("ok"); return; }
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
        else if (c === "network") { on = false; err = "Voice needs a signal. Use the buttons or tilt."; }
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
    setInterval(function () { if (!SR) return; if (wanted() && !running) start(); else if (!wanted() && running) stop(); if (Date.now() < noteT + 50) paint(); else if (noteT) { noteT = 0; paint(); } }, 300);
    window.__voice = { onResult: onResult, state: function () { return { on: on, running: running, lang: lang }; } };
    paint();
  })();
'''
# insert inside the game's own scope (right before the test hook), so the code can see S, correct(), skipCard() and the rest
anchor = '  if (/[?&]test\\b/.test(location.search)) window.__pass = {'
assert a.count(anchor) == 1, a.count(anchor)
a = a.replace(anchor, VOICE + anchor)
open('pop-voice.html', 'w').write(a)
print('built pop-voice.html', len(a))
