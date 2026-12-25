/* Africa nearby: network-first navigation with a bounded wait and offline fallback. */
var CACHE = 'afrika-ryadom-v6-exhibitions';
var CORE = ['./', 'index.html', 'art.html', 'shop.html', 'cart.html', 'checkout.html', 'checklists.html', 'about.html', 'contacts.html', 'privacy.html', 'consent.html', 'css/layout.css', 'css/style.css', 'js/main.js', 'img/logo.webp'];
self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE).then(function(c) {
    return Promise.all(CORE.map(function(url) { return c.add(new Request(new URL(url, self.registration.scope), {cache:'reload'})).catch(function() {}); }));
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.filter(function(k){ return k.indexOf('afrika-ryadom-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  var req = e.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || !req.url.startsWith(self.registration.scope)) return;
  var network = fetch(req, (req.mode === 'navigate' || req.destination === 'script') ? {cache:'no-cache'} : {}).then(function(res){
    if(res.ok) { var copy = res.clone(); return caches.open(CACHE).then(function(c){ return c.put(req,copy); }).catch(function(){}).then(function(){ return res; }); }
    return res;
  });
  e.waitUntil(network.then(function(){},function(){}));
  var cached = caches.open(CACHE).then(function(c){ return c.match(req); });
  var fallback = function(){ return cached.then(function(hit){ return hit || (req.mode === 'navigate' ? new Response('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#FFF8E7;color:#222;font:18px system-ui;padding:24px">Не удалось загрузить страницу. Проверь интернет и <a href="">попробуй снова</a>.</body></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}}) : Response.error()); }); };
  if(req.mode === 'navigate'){
    var timeout = new Promise(function(resolve){ setTimeout(function(){ cached.then(function(hit){ if(hit) resolve(hit); }); },6000); });
    e.respondWith(Promise.race([network.catch(fallback),timeout]));
  } else { e.respondWith(network.catch(fallback)); }
});
