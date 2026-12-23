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
  if (/^somi\/(pack-hd|sick)/.test(rel)) return;
  if (!isBlob && !FILE_DIRS.test(rel)) return;
  e.respondWith(serve(e.request, url));
});

async function full(key) {
  var cache = await caches.open('soma-files');
  var hit = await cache.match(key); if (hit) return hit;
  var u = AUTH.url + '/storage/v1/object/authenticated/soma/' + key.split('/').map(encodeURIComponent).join('/');
  var res = await fetch(u, { headers: { Authorization: 'Bearer ' + AUTH.token, apikey: AUTH.anon } });
  if (res.status === 400 || res.status === 401 || res.status === 403) {
    /* jeton expiré : on redemande et on réessaie une fois */
    AUTH = null; await needAuth();
    if (AUTH) res = await fetch(u, { headers: { Authorization: 'Bearer ' + AUTH.token, apikey: AUTH.anon } });
  }
  if (res.ok && res.status === 200) {
    var len = +(res.headers.get('content-length') || 0);
    if (len < 60e6) cache.put(key, res.clone());
  }
  return res;
}

var TYPES = { mp4: 'video/mp4', m4a: 'audio/mp4', mp3: 'audio/mpeg', webm: 'video/webm', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', js: 'text/javascript', pdf: 'application/pdf', mov: 'video/quicktime' };

async function serve(req, url) {
  await needAuth();
  if (!AUTH) return new Response('non connecté', { status: 401 });
  var key = keyFor(url);
  if (!key) return fetch(req);
  var res = await full(key);
  if (!res.ok) return res;
  var type = res.headers.get('content-type') || '';
  if (!type || type === 'application/octet-stream') { var ext = (key.split('.').pop() || '').toLowerCase(); type = TYPES[ext] || type || 'application/octet-stream'; }
  var range = req.headers.get('range');
  var buf = await res.clone().arrayBuffer();
  var n = buf.byteLength;
  /* Safari (iPhone) lit l'audio / la vidéo par morceaux : il exige une vraie réponse 206 */
  if (range) {
    var m = /bytes=(\d*)-(\d*)/.exec(range);
    var a = m && m[1] ? +m[1] : 0, b = m && m[2] ? Math.min(+m[2], n - 1) : n - 1;
    if (m && !m[1] && m[2]) { a = Math.max(0, n - +m[2]); b = n - 1; }
    if (a >= n || a > b) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
    return new Response(buf.slice(a, b + 1), { status: 206, headers: { 'Content-Type': type, 'Content-Range': 'bytes ' + a + '-' + b + '/' + n, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
  }
  return new Response(buf, { status: 200, headers: { 'Content-Type': type, 'Content-Length': String(n), 'Accept-Ranges': 'bytes' } });
}

/* ── notifications push (appels entrants, appels manqués, chrono) ── */
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Sōma', body: e.data ? e.data.text() : '' }; }
  var call = d.data && d.data.call;
  var scope = self.registration.scope;
  var o = { body: d.body || '', tag: d.tag || 'soma', renotify: true, icon: scope + 'icon-192.png', badge: scope + 'icon-192.png',
    data: Object.assign({ url: scope + (call ? '?call=' + encodeURIComponent(call) : d.data && d.data.msg ? '?msg=1' + (d.data.cid ? '&cid=' + encodeURIComponent(d.data.cid) : '') + (d.data.grp ? '&grp=' + encodeURIComponent(d.data.grp) : '') : '') }, d.data || {}),
    vibrate: call ? [400, 200, 400, 200, 400, 200, 400] : [120], requireInteraction: !!call };
  if (call) o.actions = [{ action: 'open', title: 'Décrocher' }];
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    /* app déjà au premier plan : l'écran d'appel s'affiche tout seul, pas besoin de notification */
    var vis = cs.some(function (c) { return c.visibilityState === 'visible'; });
    var ios = /iP(hone|ad|od)/.test(self.navigator.userAgent) || (/Macintosh/.test(self.navigator.userAgent) && /Safari/.test(self.navigator.userAgent) && !/Chrome/.test(self.navigator.userAgent));
    if (vis && (call || (d.data && d.data.msg))) {
      /* Safari coupe les notifications d'une app qui en reçoit sans les afficher : on l'affiche en silence puis on la range */
      if (!ios) return;
      o.silent = true;
      return self.registration.showNotification(d.title || 'Sōma', o).then(function () { return new Promise(function (ok) { setTimeout(ok, 1200); }); }).then(function () { return self.registration.getNotifications({ tag: o.tag }); }).then(function (L) { L.forEach(function (n) { n.close(); }); });
    }
    try { if (!vis && self.navigator.setAppBadge) self.navigator.setAppBadge().catch(function () {}); } catch (x) {}
    return self.registration.showNotification(d.title || 'Sōma', o);
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  var call = e.notification.data && e.notification.data.call;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { var c = cs[i]; if (c.url.indexOf(self.registration.scope) === 0) { c.postMessage({ t: 'call-open', call: call, d: e.notification.data }); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
