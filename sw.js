/* SŌMA · service worker
   Sert les fichiers privés (photos, vidéos, PDF) depuis Supabase Storage avec le jeton de la personne connectée :
   - /_blob/<id>                → soma/blobs/<id>   (ou blobs/<espace>/legacy/<id> pour les anciens fichiers)
   - <app>/(b|ex|sim|docs|somi)/… → soma/files/<espace>/…                                                      */
var AUTH = null, waiters = [];
var FILE_DIRS = /^(b|ex|sim|docs|somi)\//;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('message', function (e) {
  if (e.data && e.data.t === 'auth') { AUTH = e.data; waiters.splice(0).forEach(function (f) { f(); }); }
});

function needAuth() {
  if (AUTH) return Promise.resolve();
  return new Promise(function (ok) {
    waiters.push(ok);
    self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ t: 'need-auth' }); }); });
    setTimeout(ok, 4000);
  });
}

function keyFor(url) {
  var p = url.pathname;
  var i = p.indexOf('/_blob/');
  if (i >= 0) {
    var id = decodeURIComponent(p.slice(i + 7));
    return id.indexOf('/') > 0 ? 'blobs/' + id : 'blobs/' + AUTH.ws + '/legacy/' + id;
  }
  var scope = new URL(AUTH ? AUTH.scope : self.registration.scope).pathname;
  if (p.indexOf(scope) !== 0) return null;
  var rel = decodeURIComponent(p.slice(scope.length));
  if (!FILE_DIRS.test(rel)) return null;
  return 'files/' + AUTH.ws + '/' + rel;
}

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return;
  var isBlob = url.pathname.indexOf('/_blob/') >= 0;
  var scopeP = new URL(self.registration.scope).pathname;
  var rel = url.pathname.indexOf(scopeP) === 0 ? url.pathname.slice(scopeP.length) : '';
  if (!isBlob && !FILE_DIRS.test(rel)) return;
  e.respondWith(serve(e.request, url));
});

async function serve(req, url) {
  await needAuth();
  if (!AUTH) return new Response('non connecté', { status: 401 });
  var key = keyFor(url);
  if (!key) return fetch(req);
  var range = req.headers.get('range');
  var cache = await caches.open('soma-files');
  if (!range) { var hit = await cache.match(key); if (hit) return hit; }
  var h = { Authorization: 'Bearer ' + AUTH.token, apikey: AUTH.anon };
  if (range) h.Range = range;
  var res = await fetch(AUTH.url + '/storage/v1/object/authenticated/soma/' + key.split('/').map(encodeURIComponent).join('/'), { headers: h });
  if (res.status === 400 || res.status === 401 || res.status === 403) {
    /* jeton expiré : on redemande et on réessaie une fois */
    AUTH = null; await needAuth();
    if (AUTH) { h.Authorization = 'Bearer ' + AUTH.token; res = await fetch(AUTH.url + '/storage/v1/object/authenticated/soma/' + key.split('/').map(encodeURIComponent).join('/'), { headers: h }); }
  }
  if (res.ok && !range && res.status === 200) {
    var len = +(res.headers.get('content-length') || 0);
    if (len < 25e6) cache.put(key, res.clone());
  }
  return res;
}
