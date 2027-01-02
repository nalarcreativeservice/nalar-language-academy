/* Service worker Nalar: aset statis cache-dulu + segarkan di latar; navigasi jaringan-dulu dengan cadangan offline.
 * Permintaan ke Google Apps Script TIDAK PERNAH di-cache. Naikkan VERSI setiap rilis. */
var VERSI = 'nalar-v1.10.1';
/* Gambar kartu kana: nama berkas memuat sidik isi, jadi cukup diunduh sekali dan tetap tersimpan antarversi. */
var GAMBAR = 'nalar-kartu-kana';
var ASET = ['./', './index.html', './css/style.css?v=1.10.0', './js/config.js?v=1.8.4', './js/ikon.js?v=1.8.4', './js/qr.js?v=1.8.4', './js/api.js?v=1.9.10', './js/ui.js?v=1.8.4', './js/app.js?v=1.9.10', './js/hal-siswa.js?v=1.10.0', './js/hal-kana.js?v=1.10.0', './js/hal-baca.js?v=1.10.1', './js/tur.js?v=1.9.9', './data/kana_assets.json?v=1.9.6', './data/kartu_gambar.json?v=1.9.6', './data/baca_kana.json?v=1.10.1', './js/hal-admin.js?v=1.9.4', './js/hal-landing.js?v=1.8.4', './js/ai-setup.js?v=1.8.4', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './img/maskot.png', './img/maskot-besar.webp', './img/landing/layar-beranda.webp', './img/landing/layar-kartu.webp', './img/landing/layar-latihan.webp'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSI && x !== GAMBAR; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /script\.google(usercontent)?\.com/.test(u.hostname)) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(function () { return caches.match('./index.html'); })); return; }
  if (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com/.test(u.hostname)) return;
  if (u.origin === location.origin && /\/img\/kana\/[^\/]+\.webp$/.test(u.pathname)) {
    e.respondWith(caches.open(GAMBAR).then(function (c) { return c.match(e.request).then(function (hit) { return hit || fetch(e.request).then(function (r) { if (r && r.status === 200) c.put(e.request, r.clone()); return r; }); }); }));
    return;
  }
  e.respondWith(caches.open(VERSI).then(function (c) {
    return c.match(e.request).then(function (hit) {
      var jar = fetch(e.request).then(function (r) { if (r && r.status === 200) c.put(e.request, r.clone()); return r; }).catch(function () { return hit; });
      return hit || jar;
    });
  }));
});
