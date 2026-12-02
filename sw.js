/* Çevrimdışı çalışma: ilk açılışta tüm dosyalar tablete kaydedilir.
   Dosyaları değiştirdiğinizde SURUM değerini artırın ki tabletler yenisini alsın. */
var SURUM = "hri-v4";
var DOSYALAR = [
  "./",
  "index.html",
  "stil.css",
  "uygulama.js",
  "manifest.webmanifest",
  "ikonlar/ikon-192.png",
  "ikonlar/ikon-512.png",
  "ikonlar/ikon-maskable-512.png",
  "ikonlar/apple-touch-icon.png",
  "gorseller/kurbaga.jpg",
  "gorseller/yesil_kus.jpg",
  "gorseller/kedi.jpg",
  "gorseller/horoz.jpg",
  "gorseller/kirmizi_kus.jpg",
  "gorseller/ordek.jpg",
  "gorseller/ari.jpg",
  "gorseller/kopek.jpg",
  "gorseller/koyun.jpg",
  "gorseller/civciv.svg",
  "gorseller/kaplumbaga.svg",
  "gorseller/tavuk.svg",
  "sesler/kurbaga.mp3",
  "sesler/yesil_kus.wav",
  "sesler/kedi.mp3",
  "sesler/horoz.mp3",
  "sesler/kirmizi_kus.wav",
  "sesler/ordek.wav",
  "sesler/ari.mp3",
  "sesler/kopek.wav",
  "sesler/koyun.mp3"
];

self.addEventListener("install", function (e) {
  // cache: "reload" → tarayıcının kısa süreli HTTP önbelleğini atla, her dosyayı
  // sunucudan taze indir (yoksa yeni sürüm eski dosyalarla kaydedilebiliyor)
  e.waitUntil(caches.open(SURUM).then(function (c) {
    return c.addAll(DOSYALAR.map(function (u) { return new Request(u, { cache: "reload" }); }));
  }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (adlar) {
      return Promise.all(adlar.filter(function (a) { return a !== SURUM; }).map(function (a) { return caches.delete(a); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Önce önbellek, yoksa ağ
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (yanit) {
      return yanit || fetch(e.request);
    })
  );
});
