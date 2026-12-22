#!/usr/bin/env node
// AGOO! card validator. Run from the repo root:  node tools/validate-cards.js
// Reads every deck file in assets/ (or in the folder you pass as the first argument) and reports ERRORS (must fix) and WARNINGS (a person should look).
// Exit code 1 if there are errors. Reviewed exceptions go in tools/cards-allow.json.
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..");
const ALLOW = (() => { try { return new Set(JSON.parse(fs.readFileSync(path.join(__dirname, "cards-allow.json"), "utf8")).map(s => s.toLowerCase())); } catch (e) { return new Set(); } })();
const RESERVED = ["agoo", "ago", "correct", "pass", "skip", "go", "yes", "ok"];
const COLOURS = ["local", "food", "music", "travel", "nature", "sport"];
// family-friendly scan: warnings only, a person decides. Whole words, case-insensitive.
const RISKY = {
  alcohol: ["beer", "wine", "whisky", "whiskey", "vodka", "liquor", "brandy", "cocktail", "drunk", "hangover", "pito", "akpeteshie", "burukutu", "champagne", "tipsy"],
  "dating or adult": ["date", "dating", "romance", "kiss", "lover", "boyfriend", "girlfriend", "flirt", "sexy", "sex", "nightclub", "club", "homewrecker"],
  "drugs or gambling": ["weed", "cannabis", "cocaine", "cigarette", "smoking", "shisha", "bet", "betting", "casino", "lotto", "jackpot", "gambling"],
  "violence or conflict": ["kill", "murder", "gun", "shoot", "bomb", "coup", "war", "gangsta", "massacre", "genocide", "slave"]
};
const errors = [], warnings = [], counts = {};
const err = (f, c, m) => errors.push(`${f}: "${c}": ${m}`);
const warn = (f, c, m) => warnings.push(`${f}: "${c}": ${m}`);
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9\u00c0-\u024f ]+/g, " ").replace(/\s+/g, " ").trim();
const seenAcross = new Map();
function scanSafety(file, card, text) {
  if (ALLOW.has(String(card).toLowerCase())) return;
  const words = norm(text).split(" ");
  for (const [kind, list] of Object.entries(RISKY)) for (const w of list) if (words.includes(w)) { warn(file, card, `family-friendly check (${kind}: "${w}")`); return; }
}
function checkName(file, card) {
  if (RESERVED.includes(norm(card))) err(file, card, "equals a game word or a very short common word");
}
function loadWin(file) {
  const win = {}; const ctx = { window: win, console };
  try { vm.runInNewContext(fs.readFileSync(file, "utf8"), ctx); } catch (e) { errors.push(`${path.basename(file)}: cannot load: ${e.message}`); }
  return win;
}
const assets = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, "assets"); // optional: node tools/validate-cards.js some-folder
for (const f of fs.readdirSync(assets).filter(n => /\.js$/.test(n))) {
  const full = path.join(assets, f);
  if (!/WA_ORDER|window\.PACKS|RC_2026/.test(fs.readFileSync(full, "utf8"))) continue; // not a deck file
  const win = loadWin(full);
  if (win.WA_ORDER) { // shared deck: [name, category]
    counts[f] = win.WA_ORDER.length; const seen = new Set();
    for (const c of win.WA_ORDER) {
      const name = c[0]; checkName(f, name); scanSafety(f, name, name);
      const k = norm(name); if (seen.has(k)) err(f, name, "duplicate within this deck"); seen.add(k);
      if (!seenAcross.has(k)) seenAcross.set(k, f);
    }
  }
  if (win.PACKS) for (const [country, P] of Object.entries(win.PACKS)) { // packs: [card, meaning, difficulty, colour, category, (french)]
    const label = `${f} [${country}]`; counts[label] = P.cards.length; const seen = new Set(); const perCat = {}; let noFr = 0;
    for (const c of P.cards) {
      const [name, meaning, diff, colour, cat, fr] = c;
      checkName(label, name); scanSafety(label, name, name + " " + (meaning || ""));
      const k = norm(name); if (seen.has(k)) err(label, name, "duplicate within this pack"); seen.add(k);
      if (seenAcross.has(k) && seenAcross.get(k) !== label) warn(label, name, `also in ${seenAcross.get(k)}`); else seenAcross.set(k, label);
      if (!meaning) err(label, name, "missing meaning");
      else { if (meaning.length > 90) err(label, name, `meaning too long (${meaning.length} chars)`); else if (meaning.length > 70) warn(label, name, `meaning over 70 chars (${meaning.length})`); if (norm(meaning).split(" ").includes(k)) warn(label, name, "meaning repeats the card word"); }
      if (![1, 2, 3].includes(diff)) err(label, name, `difficulty must be 1, 2 or 3 (got ${diff})`);
      if (!COLOURS.includes(colour)) err(label, name, `colour class must be one of ${COLOURS.join(", ")} (got ${colour})`);
      if (!cat) err(label, name, "missing category"); else perCat[cat] = (perCat[cat] || 0) + 1;
      if (fr === undefined) noFr++; else if (!fr || fr.length > 100) warn(label, name, `French meaning missing or long (${fr ? fr.length : 0})`);
    }
    if (noFr) warn(label, "(pack)", `${noFr} of ${P.cards.length} cards have no French meaning yet`);
    const cats = Object.keys(perCat); if (cats.length && cats.some(k => perCat[k] !== 20)) warn(label, "(pack)", "categories are not 20 cards each: " + cats.map(k => `${k}=${perCat[k]}`).join(", "));
    if (P.cards.length !== 200) warn(label, "(pack)", `${P.cards.length} cards, target is 200`);
  }
  if (win.RC_2026) for (const [theme, list] of Object.entries(win.RC_2026)) { // recap: "Prompt" or ["Prompt", tier]
    const label = `${f} [${theme}]`; counts[label] = list.length; const seen = new Set();
    for (const e of list) {
      const p = Array.isArray(e) ? e[0] : e, tier = Array.isArray(e) ? e[1] : 1;
      checkName(label, p); scanSafety(label, p, p);
      if (String(p).trim().split(/\s+/).length > 2) err(label, p, "more than two words");
      if (![1, 2, 3].includes(tier)) err(label, p, "tier must be 1, 2 or 3");
      const k = norm(p); if (seen.has(k)) err(label, p, "duplicate within this theme"); seen.add(k);
      if (seenAcross.has(k) && seenAcross.get(k) !== label) warn(label, p, `also in ${seenAcross.get(k)}`); else seenAcross.set(k, label);
    }
  }
}
console.log("Cards found:"); for (const [k, v] of Object.entries(counts)) console.log(`  ${k}: ${v}`);
console.log(`\nERRORS (${errors.length})`); errors.forEach(e => console.log("  " + e));
console.log(`\nWARNINGS (${warnings.length})`); warnings.forEach(w => console.log("  " + w));
process.exit(errors.length ? 1 : 0);
