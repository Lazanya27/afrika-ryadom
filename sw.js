/* Африка рядом — служебный скрипт для установки на экран «Домой».
   Сначала всегда берём свежую версию из интернета, а сохранённую копию показываем только без сети.
   Поэтому после загрузки новых файлов на GitHub менять здесь ничего не нужно. */
var CACHE = 'afrika-ryadom-v1';
var CORE = ['./', 'index.html', 'art.html', 'shop.html', 'cart.html', 'checkout.html', 'checklists.html', 'about.html', 'contacts.html',
  'css/layout.css', 'css/style.css', 'js/main.js', 'img/logo.webp'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).catch(function () {}));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined);
      });
    })
  );
});
