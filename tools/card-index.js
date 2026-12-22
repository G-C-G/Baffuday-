// The master list of every card in AGOO! at home.
//   node tools/card-index.js                 builds cards/master.csv and cards/INVENTORY.md, prints the counts
//   node tools/card-index.js check batch.js  checks a new batch (the format the research AI returns) against the whole game:
//                                            NEW, DUPLICATE (same card already there) or SIMILAR (almost the same), so you can choose the better one.
// Sources: base deck (assets/pop-order.js), West Africa library (wa-deck.js), Recap 2026, and every assets/pack-*.js.
// Country is only filled where it is certain: a country pack, or the base deck's "Ghana life" section. Everything else stays untagged on purpose.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), A = path.join(root, "assets");
const run = f => { const w = {}; vm.runInNewContext(fs.readFileSync(f, "utf8"), { window: w }); return w; };
const norm = s => String(s).toLowerCase().replace(/\(.*?\)/g, "").replace(/[\u2019']/g, "").replace(/[^a-z0-9\u025b\u0254]/g, "");
const fold = s => norm(s).replace(/\u025b/g, "e").replace(/\u0254/g, "o");
const G = {};
["pop-order", "pop-tiers", "pop-facts", "wa-deck"].forEach(f => { if (fs.existsSync(path.join(A, f + ".js"))) Object.assign(G, run(path.join(A, f + ".js"))); });
const cards = new Map();
function add(card, src, o) {
  const k = fold(card); if (!k) return;
  let c = cards.get(k); if (!c) { c = { card, src: [], cats: [], cs: new Set(), country: "", scope: "", tier: "", meaning: "", fr: "" }; cards.set(k, c); }
  c.src.push(src); if (o.cat) c.cats.push(o.cat);
  if (o.country) { c.cs.add(o.country); c.country = [...c.cs].sort().join(" + "); c.scope = c.cs.size > 1 ? "shared by countries" : "country"; }
  if (!c.scope) c.scope = o.scope || "";
  if (o.tier && (!c.tier || o.pri)) c.tier = o.tier;
  if (o.meaning && (!c.meaning || o.pri)) c.meaning = o.meaning;
  if (o.fr && !c.fr) c.fr = o.fr;
  if (o.pri) c.card = card;
}
// 1. base deck: generic party trivia
(G.PASS_ORDER || []).forEach(x => add(x[0], "base", { cat: x[1], country: /^Ghana life$/.test(x[1]) ? "Ghana" : "", scope: /^Ghana life$/.test(x[1]) ? "country" : "generic", tier: (G.PASS_TIER || {})[x[0]], meaning: (G.PASS_FACTS || {})[x[0]] }));
// 2. West Africa library: shared regional, no country tag
(G.WA_ORDER || []).forEach(x => add(x[0], "library", { cat: x[1], scope: "west-africa (untagged)", tier: (G.WA_TIER || {})[x[0]] }));
// 3. Recap 2026
try { const r = run(path.join(A, "recap-2026.js")).RC_2026 || {}; Object.keys(r).forEach(k => (r[k] || []).forEach(c => add(Array.isArray(c) ? c[0] : c, "recap", { cat: "Recap 2026: " + k, scope: "recap-2026", tier: Array.isArray(c) ? c[1] : "" }))); } catch (e) {}
// 4. country packs
fs.readdirSync(A).filter(f => /^pack-.*\.js$/.test(f)).sort().forEach(f => { const P = run(path.join(A, f)).PACKS || {}; Object.keys(P).forEach(n => P[n].cards.forEach(c => add(c[0], "pack:" + n, { cat: c[4], country: n, tier: c[2], meaning: c[1], fr: c[5], pri: 1 }))); });
const csv = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
const rows = [...cards.entries()].sort((a, b) => a[1].card.localeCompare(b[1].card));
if (process.argv[2] !== "check") {
  fs.writeFileSync(path.join(root, "cards", "master.csv"), "\ufeff" + ["key", "card", "country", "scope", "in", "categories", "tier", "meaning", "meaning_fr"].join(",") + "\n" + rows.map(([k, c]) => [k, c.card, c.country, c.scope, [...new Set(c.src)].join(" + "), [...new Set(c.cats)].join(" + "), c.tier, c.meaning, c.fr].map(csv).join(",")).join("\n") + "\n");
  const byCountry = {}; rows.forEach(([k, c]) => c.cs.forEach(n => byCountry[n] = (byCountry[n] || 0) + 1)); const sharedN = rows.filter(([k, c]) => c.cs.size > 1).length;
  const by = (f) => { const m = {}; rows.forEach(([k, c]) => { const v = f(c) || "(none)"; m[v] = (m[v] || 0) + 1; }); return m; };
  const fmt = m => Object.entries(m).sort((a, b) => b[1] - a[1]).map(([k, v]) => "| " + k + " | " + v + " |").join("\n");
  const multi = rows.filter(([k, c]) => new Set(c.src).size > 1).length;
  const srcCount = {}; rows.forEach(([k, c]) => [...new Set(c.src)].forEach(s => srcCount[s] = (srcCount[s] || 0) + 1));
  const md = "# AGOO! at home: card inventory\n\nBuilt by `node tools/card-index.js`. Every card in the game appears once in `cards/master.csv`, with where it comes from.\n\n**Unique cards in the whole game: " + rows.length + "**\n\n## Cards by country\nOnly filled where certain: a country pack, or the base deck's \"Ghana life\" section.\n\n| Country | Cards |\n|---|---|\n" + fmt(byCountry) + "\n\n" + sharedN + " of those are in more than one country's pack, so the table can add up to more than the cards below." + "\n\n(Cards with no country: " + rows.filter(([k, c]) => !c.cs.size).length + ")\n\n## Cards by kind\n\n| Kind | Cards |\n|---|---|\n" + fmt(by(c => c.scope)) + "\n\n## Cards by source (a card in two places counts in both)\n\n| Source | Cards |\n|---|---|\n" + fmt(srcCount) + "\n\n" + multi + " cards sit in more than one source. They are shown once in the game; the pack's meaning wins.\n\n## What is not tagged yet\nThe West Africa library (" + (srcCount.library || 0) + " cards) and the generic base deck have no country on each card. Tagging them needs a review, not a guess, so it is left blank.\n";
  fs.writeFileSync(path.join(root, "cards", "INVENTORY.md"), md); console.log(md);
} else {
  const f = process.argv[3]; if (!f) { console.log("usage: node tools/card-index.js check batch.js"); process.exit(2); }
  const B = run(path.resolve(f)).PACKS || {}, lev = (a, b) => { const m = a.length, n = b.length; let p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[n]; };
  const keys = [...cards.keys()]; let nNew = 0, nDup = 0, nSim = 0; const seenB = {};
  Object.keys(B).forEach(country => B[country].cards.forEach(c => {
    const k = fold(c[0]); let note = "";
    if (cards.has(k)) { const e = cards.get(k); note = "DUPLICATE  already in " + [...new Set(e.src)].join(" + ") + (e.meaning ? '  (has meaning: "' + e.meaning.slice(0, 60) + '")' : ""); nDup++; }
    else if (seenB[k]) { note = "DUPLICATE  repeated in this batch"; nDup++; }
    else { const s = keys.filter(x => x !== k && (x.length >= 5 && k.length >= 5) && (x.includes(k) || k.includes(x) || (Math.min(x.length, k.length) >= 6 && lev(x, k) <= 1) || x.replace(/s$/, "") === k.replace(/s$/, ""))).slice(0, 3); if (s.length) { note = "SIMILAR    to " + s.map(x => '"' + cards.get(x).card + '" (' + [...new Set(cards.get(x).src)].join("+") + ")").join(", "); nSim++; } else { note = "new"; nNew++; } }
    seenB[k] = 1; console.log((note.startsWith("new") ? "  " : "! ") + c[0].padEnd(28) + note);
  }));
  console.log("\n" + nNew + " new, " + nSim + " similar to something already there, " + nDup + " duplicates"); process.exit(nDup ? 1 : 0);
}
