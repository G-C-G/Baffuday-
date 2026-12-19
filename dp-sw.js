// Pass the Controller: keeps the game on the phone so it opens with no signal after one visit online.
// Network first (you always get the newest version when there is signal), the saved copy when there is not.
var CACHE = "gcg-dp-v68";
var FILES = ["dp-play.html", "assets/dp-ui.css", "assets/dp-ui.js", "assets/dp-logo.png", "dp-play.webmanifest", "assets/dp-gcg.png", "assets/pass-order.js", "assets/pass-pics.js", "assets/pass-imgs.js", "assets/pass-roles.js", "assets/pass-tiers.js", "assets/pass-facts.js", "assets/qrgen.js", "assets/pass-img/ananse.webp", "assets/pass-img/anger-foot.webp", "assets/pass-img/atari.webp", "assets/pass-img/aurion.webp", "assets/pass-img/banjo-kazooie.webp", "assets/pass-img/broforce.webp", "assets/pass-img/candy-crush.webp", "assets/pass-img/carry1st.webp", "assets/pass-img/castlevania.webp", "assets/pass-img/commodore-64.webp", "assets/pass-img/crash-bandicoot.webp", "assets/pass-img/donkey-kong.webp", "assets/pass-img/doodle-jump.webp", "assets/pass-img/dreamcast.webp", "assets/pass-img/fifa.webp", "assets/pass-img/free-lives.webp", "assets/pass-img/game-boy.webp", "assets/pass-img/gold-coast-games.webp", "assets/pass-img/gran-turismo.webp", "assets/pass-img/grand-theft-auto.webp", "assets/pass-img/hill-climb-racing.webp", "assets/pass-img/impact-hub.webp", "assets/pass-img/kumasi-hive.webp", "assets/pass-img/league-of-legends.webp", "assets/pass-img/leti-arts.webp", "assets/pass-img/ludo-king.webp", "assets/pass-img/mario-kart.webp", "assets/pass-img/mest-africa.webp", "assets/pass-img/neo-geo.webp", "assets/pass-img/nintendo-64.webp", "assets/pass-img/nintendo-wii.webp", "assets/pass-img/pok-mon-go.webp", "assets/pass-img/pok-mon.webp", "assets/pass-img/pong.webp", "assets/pass-img/pubg-mobile.webp", "assets/pass-img/rocket-league.webp", "assets/pass-img/sega-genesis.webp", "assets/pass-img/sega-saturn.webp", "assets/pass-img/sonic.webp", "assets/pass-img/soronko-academy.webp", "assets/pass-img/street-fighter.webp", "assets/pass-img/surgent-studios.webp", "assets/pass-img/tales-of-kenzera.webp", "assets/pass-img/tetris.webp", "assets/pass-img/twitch.webp", "assets/pass-img/unreal-engine.webp", "assets/pass-img/valorant.webp", "assets/pass-img/virtual-boy.webp", "assets/pass-img/xbox.webp", "assets/pass-img/zelda.webp"];
self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request; if (r.method !== "GET") return;
  var u = new URL(r.url); if (u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }); }
    return res;
  }).catch(function () { return caches.match(r, { ignoreSearch: true }); }));
});
