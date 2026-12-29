/* Страница плеера хранится на устройстве: часть провайдеров обрывает соединения с некоторыми адресами GitHub Pages.
 * Отдаём сохранённую, а свежую берём в фоне к следующему разу. Всё остальное (YouTube) идёт мимо. */
var NAME = 'player', PAGE = self.registration.scope;

function refresh() {
  return fetch(PAGE, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error('ответ ' + r.status);
    return caches.open(NAME).then(function (c) { return c.put(PAGE, r.clone()).then(function () { return r; }); });
  });
}
self.addEventListener('install', function (e) { e.waitUntil(refresh().then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.url.split(/[?#]/)[0] !== PAGE) return;
  e.respondWith(caches.open(NAME).then(function (c) { return c.match(PAGE); }).then(function (saved) {
    var fresh = refresh();
    if (!saved) return fresh;
    fresh.then(null, function () { /* останется прежняя */ });
    return saved;
  }));
});
