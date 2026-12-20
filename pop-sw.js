// Pass the Controller: keeps the game on the phone so it opens with no signal after one visit online.
// Network first (you always get the newest version when there is signal), the saved copy when there is not.
var CACHE = "gcg-pop-v19";
var FILES = ["pop.html", "pop.webmanifest", "assets/pop-logo.png", "assets/agoo-logo.png", "assets/agoo-p0.png", "assets/agoo-p1.png", "assets/agoo-p2.png", "assets/agoo-p3.png", "assets/agoo-p4.png", "assets/agoo-p5.png", "assets/pop-order.js", "assets/pop-pics.js", "assets/pop-imgs.js", "assets/pop-roles.js", "assets/pop-tiers.js", "assets/pop-facts.js", "assets/qrgen.js", ];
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
