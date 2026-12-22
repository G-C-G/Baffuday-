// Merges the batches in packs-src/<country>/*.js (each in the "window.PACKS[...]" format the research AI returns)
// into one file per country: assets/pack-<country>.js. Run: node tools/build-packs.js
// A card name that appears in two batches of the same country keeps the first one and is reported.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), src = path.join(root, "packs-src"), out = path.join(root, "assets");
if (!fs.existsSync(src)) { console.log("no packs-src folder"); process.exit(0); }
let total = 0;
fs.readdirSync(src).filter(d => fs.statSync(path.join(src, d)).isDirectory()).sort().forEach(dir => {
  const seen = {}, cards = []; let name = null;
  fs.readdirSync(path.join(src, dir)).filter(f => /\.js$/.test(f)).sort().forEach(f => {
    const w = {}; vm.runInNewContext(fs.readFileSync(path.join(src, dir, f), "utf8"), { window: w });
    Object.keys(w.PACKS || {}).forEach(k => {
      name = name || k; if (k !== name) { console.error("ERROR " + dir + "/" + f + ": country is \"" + k + "\", expected \"" + name + "\""); process.exitCode = 1; return; }
      w.PACKS[k].cards.forEach(c => { const key = c[0].toLowerCase(); if (seen[key]) { console.log("duplicate skipped: " + c[0] + " (" + dir + "/" + f + ")"); return; } seen[key] = 1; cards.push(c); });
    });
  });
  if (!name) return;
  const lines = cards.map(c => "  " + JSON.stringify(c)).join(",\n");
  fs.writeFileSync(path.join(out, "pack-" + dir + ".js"), "window.PACKS=window.PACKS||{};\nwindow.PACKS[" + JSON.stringify(name) + "]={\"status\":\"draft\",\"cards\":[\n" + lines + "\n]};\n");
  console.log(dir + ": " + cards.length + " cards -> assets/pack-" + dir + ".js"); total += cards.length;
});
console.log("total " + total);
