/* ═══════════════════════════════════════════════════════════════
   SŌMA · démarrage hors Claude (GitHub Pages + Supabase)
   1. connexion e-mail / mot de passe (+ clé du coach au 1er accès)
   2. détermine l'espace : coach, athlète, ou les deux (bascule)
   3. branche le stockage de l'app sur Supabase (même API que Claude)
   4. lance l'app
   ═══════════════════════════════════════════════════════════════ */

/* fichiers /_blob/… : sur GitHub Pages l'app vit sous /soma/, on redirige les liens vers le périmètre du service worker */
(function () {
  var base = location.pathname.replace(/[^/]*$/, '');
  if (base === '/') return;
  var fix = function (u) { return typeof u === 'string' && u.indexOf('/_blob/') === 0 ? base + u.slice(1) : u; };
  var of = window.fetch; window.fetch = function (u, o) { return of.call(this, typeof u === 'string' ? fix(u) : u, o); };
  [window.HTMLImageElement, window.HTMLMediaElement, window.HTMLSourceElement].forEach(function (C) { try { var d = Object.getOwnPropertyDescriptor(C.prototype, 'src'); if (d && d.set) Object.defineProperty(C.prototype, 'src', { get: d.get, set: function (v) { d.set.call(this, fix(v)); }, configurable: true }); } catch (e) {} });
  var A = ['src', 'href', 'poster'];
  var walk = function (el) { if (!el || el.nodeType !== 1) return; A.forEach(function (a) { var v = el.getAttribute && el.getAttribute(a); if (v && v.indexOf('/_blob/') === 0) el.setAttribute(a, fix(v)); }); var st = el.getAttribute && el.getAttribute('style'); if (st && /url\((['"]?)\/_blob\//.test(st)) el.setAttribute('style', st.replace(/url\((['"]?)\/_blob\//g, function (_, q) { return 'url(' + q + base + '_blob/'; })); };
  new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'attributes') walk(m.target); else m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; walk(n); n.querySelectorAll && n.querySelectorAll('[src^="/_blob/"],[href^="/_blob/"],[poster^="/_blob/"],[style*="/_blob/"]').forEach(walk); }); }); }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'href', 'poster', 'style'] });
})();

/* mise à jour auto : recharge si une nouvelle version est en ligne (lancement + retour au premier plan) */
(function () {
  var cur = (document.querySelector('meta[name=soma-build]') || {}).content, last = 0;
  function check() {
    if (!cur || Date.now() - last < 30000) return; last = Date.now();
    fetch(location.pathname + '?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var m = /<meta name="soma-build" content="(\d+)"/.exec(t);
      if (m && m[1] !== cur && sessionStorage.getItem('soma-upd') !== m[1]) { sessionStorage.setItem('soma-upd', m[1]); location.reload(); }
    }).catch(function () {});
  }
  check();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
})();

(function () {
  'use strict';
  var C = window.SOMA_CONFIG || {};
  var $ = function (s) { return document.querySelector(s); };
  var LS = window.localStorage;
  var ENV = null, SESSION = null, sb = null;

  /* ─────────── écran ─────────── */
  var CSS = '#sa{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(120% 90% at 50% 0%,#2a1418 0%,#120a0c 55%,#0b0708 100%);color:#F3EBDD;font:15px/1.45 -apple-system,BlinkMacSystemFont,"SF Pro Text","Inter",system-ui,sans-serif}' +
    '#sa *{box-sizing:border-box}#sa .card{width:100%;max-width:380px;display:flex;flex-direction:column;gap:14px}' +
    '#sa .brand{display:flex;align-items:center;gap:12px;margin-bottom:10px}#sa .brand svg{width:40px;height:40px}#sa .brand b{font:800 26px/1 -apple-system,system-ui;letter-spacing:.14em}#sa .brand small{display:block;font-size:12px;opacity:.55;letter-spacing:.04em;margin-top:4px}' +
    '#sa h1{font:700 22px/1.2 -apple-system,system-ui;margin:4px 0 0}#sa p.sub{margin:0;opacity:.6;font-size:13.5px}' +
    '#sa .seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:rgba(243,235,221,.06)}#sa .seg button{padding:10px;border:0;border-radius:10px;background:none;color:inherit;font:600 13.5px inherit;opacity:.6;cursor:pointer}#sa .seg button.on{background:#F3EBDD;color:#1a0f11;opacity:1}' +
    '#sa label{display:flex;flex-direction:column;gap:6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;opacity:.9}#sa label span{opacity:.55}' +
    '#sa input{width:100%;padding:14px 15px;border-radius:14px;border:1px solid rgba(243,235,221,.14);background:rgba(243,235,221,.05);color:#F3EBDD;font:500 16px inherit;outline:none;text-transform:none;letter-spacing:0}#sa input:focus{border-color:#C9506A;background:rgba(243,235,221,.08)}' +
    '#sa input.key{font:700 17px ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase}' +
    '#sa .go{margin-top:6px;padding:15px;border:0;border-radius:15px;background:#C9506A;color:#fff;font:700 15.5px inherit;cursor:pointer}#sa .go:disabled{opacity:.5}' +
    '#sa .lnk{background:none;border:0;color:inherit;opacity:.6;font:500 13px inherit;cursor:pointer;padding:4px;text-decoration:underline;text-underline-offset:3px}' +
    '#sa .msg{min-height:18px;font-size:13px}#sa .msg.err{color:#FF7A93}#sa .msg.ok{color:#5FE3A1}' +
    '#sa .bar{height:6px;border-radius:3px;background:rgba(243,235,221,.1);overflow:hidden}#sa .bar i{display:block;height:100%;width:0;background:#C9506A;transition:width .2s}' +
    '#sa .spin{width:28px;height:28px;border:3px solid rgba(243,235,221,.15);border-top-color:#C9506A;border-radius:50%;animation:saspin .8s linear infinite;margin:20px auto}@keyframes saspin{to{transform:rotate(360deg)}}#sa .cofx{display:grid;place-items:center;margin:14px auto 4px}#sa .cofx .cfs{stroke:#9a6440;stroke-width:3.2;stroke-linecap:round;fill:none;stroke-dasharray:10 3;animation:cfflow .4s linear infinite,cfpour 3.6s ease-in-out infinite}#sa .cofx .cfs.d{animation-delay:-.25s,0s}@keyframes cfflow{to{stroke-dashoffset:-13}}@keyframes cfpour{0%,4%{opacity:0}10%,70%{opacity:1}78%,100%{opacity:0}}#sa .cofx .cff{transform-box:fill-box;transform-origin:50% 100%;animation:cffill 3.6s cubic-bezier(.4,.1,.3,1) infinite}@keyframes cffill{0%,8%{transform:translateY(50px);opacity:1}72%,92%{transform:translateY(6px);opacity:1}100%{transform:translateY(50px);opacity:0}}#sa .cofx .cfv{fill:none;stroke:rgba(243,235,221,.55);stroke-width:2;stroke-linecap:round;opacity:0;animation:cfsteam 3.6s ease-out infinite}#sa .cofx .cfv.b{animation-delay:.3s}@keyframes cfsteam{0%,62%{opacity:0;transform:translateY(6px)}75%{opacity:.8}100%{opacity:0;transform:translateY(-10px)}}#sa .cofx .cfl{animation:cfled 1.2s ease-in-out infinite}@keyframes cfled{50%{opacity:.35}}@media (prefers-reduced-motion:reduce){#sa .cofx *{animation-duration:0s!important}}';
  var LOGO = '<svg viewBox="0 0 48 48" fill="none" stroke="#C9506A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M4 38 L17 18 L24 28 L31 14 L44 38"/><path d="M14 38 L22 27"/></svg>';

  function shell(inner) {
    var el = $('#sa');
    if (!el) {
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      el = document.createElement('div'); el.id = 'sa'; document.body.appendChild(el);
    }
    el.innerHTML = '<div class="card"><div class="brand">' + LOGO + '<div><b>SŌMA</b><small>coaching bodybuilding</small></div></div>' + inner + '</div>';
    return el;
  }
  function hideShell() { var el = $('#sa'); if (el) el.remove(); }
  function msg(t, ok) { var m = $('#sa .msg'); if (m) { m.textContent = t || ''; m.className = 'msg ' + (ok ? 'ok' : 'err'); } }
  function busy(b) { var g = $('#sa .go'); if (g) g.disabled = !!b; }
  function errTxt(e) {
    var t = (e && (e.message || e.error_description || e.msg)) || String(e || 'Erreur');
    if (/Invalid login credentials/i.test(t)) return 'E-mail ou mot de passe incorrect.';
    if (/Email not confirmed/i.test(t)) return 'Confirme d’abord ton e-mail (lien reçu dans ta boîte), puis reconnecte-toi.';
    if (/already registered|already been registered/i.test(t)) return 'Un compte existe déjà avec cet e-mail : connecte-toi.';
    if (/Password should be/i.test(t)) return 'Mot de passe trop court (8 caractères minimum).';
    if (/rate limit/i.test(t)) return 'Trop d’essais, patiente une minute.';
    return t;
  }

  /* ─────────── 1 · connexion ─────────── */
  function loginView(mode) {
    mode = mode || 'in';
    var up = mode === 'up';
    shell(
      '<h1>' + (up ? 'Créer mon accès' : 'Connexion') + '</h1>' +
      '<p class="sub">' + (up ? 'Ton coach t’a donné une clé : elle relie ton compte à ton suivi.' : 'Même compte sur téléphone et ordinateur.') + '</p>' +
      '<div class="seg"><button data-m="in" class="' + (up ? '' : 'on') + '">Se connecter</button><button data-m="up" class="' + (up ? 'on' : '') + '">Créer mon accès</button></div>' +
      '<form autocomplete="on">' +
      '<label>E-mail<input name="email" type="email" autocomplete="email" required inputmode="email"></label>' +
      '<label style="margin-top:10px">Mot de passe<input name="pw" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" required minlength="8"></label>' +
      (up ? '<label style="margin-top:10px">Clé d’accès <span>donnée par ton coach</span><input name="key" class="key" required placeholder="SOMA-XXXX-XXXX" autocapitalize="characters"></label>' : '') +
      '<div class="msg" style="margin-top:10px"></div>' +
      '<button class="go" type="submit" style="width:100%">' + (up ? 'Créer mon accès' : 'Se connecter') + '</button>' +
      '</form>' + (up ? '' : '<button class="lnk" data-reset>Mot de passe oublié</button>')
    );
    document.querySelectorAll('#sa .seg button').forEach(function (b) { b.onclick = function () { loginView(b.dataset.m); }; });
    var rs = $('#sa [data-reset]');
    if (rs) rs.onclick = async function () {
      var em = $('#sa input[name=email]').value.trim();
      if (!em) return msg('Entre ton e-mail au-dessus.');
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.href.split('#')[0] });
      msg(r.error ? errTxt(r.error) : 'E-mail envoyé : suis le lien pour choisir un nouveau mot de passe.', !r.error);
    };
    $('#sa form').onsubmit = async function (ev) {
      ev.preventDefault(); busy(1); msg('');
      var f = ev.target, em = f.email.value.trim(), pw = f.pw.value;
      try {
        if (up) {
          var key = f.key.value.trim().toUpperCase();
          LS.setItem('soma.__pendingKey', key);
          var r = await sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.href.split('#')[0] } });
          if (r.error) throw r.error;
          if (!r.data.session) { busy(0); return msg('Compte créé. Ouvre le lien reçu par e-mail pour le confirmer, puis connecte-toi ici.', true); }
        } else {
          var r2 = await sb.auth.signInWithPassword({ email: em, password: pw });
          if (r2.error) throw r2.error;
        }
        await afterLogin();
      } catch (e) { busy(0); msg(errTxt(e)); }
    };
  }

  function newPasswordView() {
    shell('<h1>Nouveau mot de passe</h1><form><label>Mot de passe<input name="pw" type="password" autocomplete="new-password" minlength="8" required></label><div class="msg" style="margin-top:10px"></div><button class="go" style="width:100%">Enregistrer</button></form>');
    $('#sa form').onsubmit = async function (ev) {
      ev.preventDefault(); busy(1);
      var r = await sb.auth.updateUser({ password: ev.target.pw.value });
      if (r.error) { busy(0); return msg(errTxt(r.error)); }
      history.replaceState(null, '', location.pathname + location.search); afterLogin();
    };
  }

  function keyView(note) {
    shell('<h1>Ta clé d’accès</h1><p class="sub">' + (note || 'Entre la clé que ton coach t’a donnée. Tu ne la saisis qu’une fois.') + '</p>' +
      '<form><label>Clé<input name="key" class="key" required placeholder="SOMA-XXXX-XXXX" autocapitalize="characters"></label><div class="msg" style="margin-top:10px"></div><button class="go" style="width:100%">Valider</button></form><button class="lnk" data-out>Changer de compte</button>');
    $('#sa [data-out]').onclick = signOut;
    $('#sa form').onsubmit = async function (ev) {
      ev.preventDefault(); busy(1); msg('');
      var r = await sb.rpc('soma_redeem', { k: ev.target.key.value.trim() });
      if (r.error) { busy(0); return msg(errTxt(r.error)); }
      LS.removeItem('soma.__pendingKey'); afterLogin();
    };
  }

  /* ─────────── 2 · après connexion : qui suis-je ? ─────────── */
  async function afterLogin() {
    shell('<div class="cofx"><svg viewBox="0 0 160 170" width="150" height="160" aria-hidden="true"><defs><clipPath id="cfc"><path d="M52 112h56l-5 38a8 8 0 0 1-8 7H65a8 8 0 0 1-8-7z"/></clipPath><linearGradient id="cfm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a2b2e"/><stop offset="1" stop-color="#211819"/></linearGradient><linearGradient id="cfk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e2b583"/><stop offset=".12" stop-color="#b07a4c"/><stop offset=".3" stop-color="#7a4a2c"/><stop offset="1" stop-color="#5a3420"/></linearGradient></defs><rect x="26" y="10" width="108" height="42" rx="12" fill="url(#cfm)" stroke="rgba(243,235,221,.18)"/><circle cx="46" cy="31" r="6" fill="#C9506A" class="cfl"/><rect x="62" y="27" width="56" height="8" rx="4" fill="rgba(243,235,221,.12)"/><path d="M60 52h40l-4 12H64z" fill="#2c2224" stroke="rgba(243,235,221,.2)"/><rect x="56" y="64" width="48" height="10" rx="4" fill="#3a2e30" stroke="rgba(243,235,221,.22)"/><rect x="104" y="66" width="40" height="6" rx="3" fill="#5a2a33"/><path d="M72 74v4M88 74v4" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/><path class="cfs" d="M72 78V128"/><path class="cfs d" d="M88 78V128"/><g clip-path="url(#cfc)"><rect class="cff" x="50" y="112" width="60" height="50" fill="url(#cfk)"/></g><path d="M52 112h56l-5 38a8 8 0 0 1-8 7H65a8 8 0 0 1-8-7z" fill="none" stroke="#F3EBDD" stroke-width="2.4" stroke-linejoin="round"/><path d="M107 120c11 0 11 20-3 20" fill="none" stroke="#F3EBDD" stroke-width="2.4" stroke-linecap="round"/><path d="M40 160h80" stroke="rgba(243,235,221,.25)" stroke-width="3" stroke-linecap="round"/><path class="cfv" d="M70 104c-4-6 4-9 0-15"/><path class="cfv b" d="M90 104c-4-6 4-9 0-15"/></svg></div><p class="sub" style="text-align:center">Ton café coule, ton espace arrive…</p>');
    var s = await sb.auth.getSession(); SESSION = s.data.session;
    if (!SESSION) return loginView('in');
    var uid = SESSION.user.id;
    var pk = LS.getItem('soma.__pendingKey');
    var acc = await sb.rpc('soma_access');
    if (acc.error) return fatal('Accès impossible : ' + errTxt(acc.error));
    if (!acc.data.length && pk) {
      var rd = await sb.rpc('soma_redeem', { k: pk });
      LS.removeItem('soma.__pendingKey');
      if (rd.error) return keyView(errTxt(rd.error));
      acc = await sb.rpc('soma_access');
    }
    if (!acc.data.length) return keyView();
    var coach = acc.data.find(function (a) { return a.role === 'coach'; });
    var ath = acc.data.find(function (a) { return a.role === 'athlete'; });
    var co = !coach && acc.data.filter(function (a) { return a.role === 'cocoach'; });
    var md = SESSION.user.user_metadata || {};
    var nm = md.full_name || md.name || String(SESSION.user.email || '').split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    if (co && co.length && !ath) {
      /* co-coach : coach invité sur une ou plusieurs fiches d'un autre coach (même espace de travail) */
      var ws0 = co[0].coach_id;
      ENV = { uid: uid, email: SESSION.user.email, coach: true, co: true, ws: ws0, cid: null, name: nm,
        cids: co.filter(function (a) { return a.coach_id === ws0; }).map(function (a) { return a.cid; }) };
    } else ENV = coach
      ? { uid: uid, email: SESSION.user.email, coach: true, ws: uid, cid: coach.cid, name: nm }
      : { uid: uid, email: SESSION.user.email, coach: false, ws: ath.coach_id, cid: ath.cid, name: nm };
    /* un autre compte s'était connecté sur cet appareil : on vide son cache local */
    if (LS.getItem('soma.__uid') && LS.getItem('soma.__uid') !== uid) wipeLocal();
    LS.setItem('soma.__uid', uid);
    if (!ENV.coach) { LS.setItem('soma.role', '"athlete"'); } else if (!LS.getItem('soma.role')) { LS.setItem('soma.role', '"coach"'); }
    if (ENV.co) LS.setItem('soma.role', '"coach"');
    LS.setItem('soma.ath-as', JSON.stringify(ENV.cid || (ENV.cids || [])[0] || null));
    if (ENV.coach && !ENV.co && !(await hasData())) return importView();
    await launch();
  }

  function wipeLocal() {
    Object.keys(LS).forEach(function (k) { if (k.indexOf('soma.') === 0) LS.removeItem(k); });
    try { sessionStorage.clear(); } catch (e) {}
    try { indexedDB.deleteDatabase('soma'); } catch (e) {}
    try { caches.delete('soma-files'); } catch (e) {}
  }

  async function signOut() {
    try { await sb.auth.signOut(); } catch (e) {}
    wipeLocal(); location.reload();
  }

  function fatal(t) { shell('<h1>Oups</h1><p class="sub">' + t + '</p><button class="go" onclick="location.reload()">Réessayer</button><button class="lnk" data-out>Se déconnecter</button>'); var o = $('#sa [data-out]'); if (o) o.onclick = signOut; }

  async function hasData() {
    var r = await sb.from('kv').select('path', { count: 'exact', head: true }).eq('ws', ENV.ws);
    return !r.error && (r.count || 0) > 0;
  }

  /* ─────────── 3 · stockage : même API que claude.use('db') ─────────── */
  var WS_RE = /^data\/users\/[^/]+\/(coach|soma)(\/|$)/;
  var CO_OWN = /^coach\/(ck|hist|dbg)(\/|$)/;
  function mapPath(p) {
    var m = WS_RE.exec(p); if (!m) return p;
    var rest = p.slice(p.indexOf(m[1]));
    /* co-coach : coches, historique et journal restent dans son propre espace */
    if (ENV.co && CO_OWN.test(rest)) return 'data/users/' + ENV.uid + '/coachp/' + rest.slice(6);
    var owner = m[1] === 'coach' ? ENV.ws : ENV.uid;
    return 'data/users/' + owner + '/' + rest;
  }
  function canWrite(p) {
    if (p.indexOf('data/users/' + ENV.uid + '/') === 0) return true;
    if (ENV.co) {
      var b = 'data/users/' + ENV.ws + '/coach/';
      return (ENV.cids || []).some(function (c) { return p.indexOf(b + 'ov/' + c + '~') === 0 || p === b + 'msgs/' + c || p === b + 'imp/' + c; });
    }
    if (ENV.coach) return true;
    var w = 'data/users/' + ENV.ws + '/coach/';
    return p.indexOf(w + 'ov/' + ENV.cid + '~') === 0 || p === w + 'msgs/' + ENV.cid;
  }
  function wsOf(p) { return p.split('/')[2]; }
  function parent(p) { return p.slice(0, p.lastIndexOf('/')); }
  function leaf(p) { return p.slice(p.lastIndexOf('/') + 1); }
  function snapDoc(id, data, exists) { return { id: id, exists: !!exists, data: function () { return exists ? data : undefined; } }; }
  function snapColl(rows) {
    var docs = rows.map(function (r) { return snapDoc(r.id, r.data, true); });
    return { docs: docs, empty: !docs.length, size: docs.length, forEach: function (f) { docs.forEach(f); } };
  }
  async function readColl(coll) {
    var out = [], from = 0, step = 1000;
    for (;;) {
      var r = await sb.from('kv').select('id,data').eq('coll', coll).range(from, from + step - 1);
      if (r.error) throw r.error;
      out = out.concat(r.data);
      if (r.data.length < step) return out;
      from += step;
    }
  }
  function DocRef(path) {
    path = mapPath(path);
    return {
      id: leaf(path), path: path,
      collection: function (n) { return CollRef(path + '/' + n); },
      get: async function () {
        var r = await sb.from('kv').select('data').eq('path', path).maybeSingle();
        if (r.error) throw r.error;
        return snapDoc(leaf(path), r.data ? r.data.data : undefined, !!r.data);
      },
      set: async function (data) {
        if (!canWrite(path)) return; /* athlète : zones du coach en lecture seule, on ignore sans erreur */
        var r = await sb.from('kv').upsert({ path: path, coll: parent(path), id: leaf(path), ws: wsOf(path), data: data, upd: new Date().toISOString() });
        if (r.error) throw r.error;
      },
      update: async function (patch) { var cur = await this.get(); return this.set(Object.assign({}, cur.exists ? cur.data() : {}, patch)); },
      delete: async function () { if (!canWrite(path)) return; var r = await sb.from('kv').delete().eq('path', path); if (r.error) throw r.error; }
    };
  }
  function CollRef(path) {
    path = mapPath(path);
    return {
      id: leaf(path), path: path,
      doc: function (id) { return DocRef(path + '/' + id); },
      get: async function () { return snapColl(await readColl(path)); },
      onSnapshot: function (cb, onErr) {
        var cache = {}, alive = true, ch = null;
        var emit = function () { if (alive) cb(snapColl(Object.keys(cache).map(function (k) { return cache[k]; }))); };
        readColl(path).then(function (rows) { rows.forEach(function (r) { cache[r.id] = r; }); emit(); }).catch(function (e) { onErr && onErr(e); });
        ch = sb.channel('kv:' + path + ':' + Math.random().toString(36).slice(2))
          .on('postgres_changes', { event: '*', schema: 'public', table: 'kv', filter: 'coll=eq.' + path }, function (pl) {
            if (pl.eventType === 'DELETE') { if (pl.old && pl.old.id) delete cache[pl.old.id]; }
            else if (pl.new) cache[pl.new.id] = { id: pl.new.id, data: pl.new.data };
            emit();
          })
          .subscribe();
        return function () { alive = false; if (ch) sb.removeChannel(ch); };
      }
    };
  }
  var DB = { doc: DocRef, collection: CollRef };

  /* fichiers : rangés dans le bucket privé « soma », servis par le service worker sous /_blob/<id> */
  var ASSETS = {
    upload: async function (blob) {
      var rnd = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
      /* coach sur la fiche d'un athlète : le fichier va dans le dossier de cet athlète (il le voit aussi) */
      var cid = ENV.coach ? window.__somaCid : null;
      if (ENV.co && (ENV.cids || []).indexOf(cid) < 0) cid = null;
      var id = (cid && /^[a-z0-9-]+$/.test(cid) && cid !== ENV.cid) ? ENV.ws + '/ath/' + cid + '/' + rnd : ENV.ws + '/' + ENV.uid + '/' + rnd;
      var r = await sb.storage.from('soma').upload('blobs/' + id, blob, { contentType: blob.type || 'application/octet-stream', upsert: true });
      if (r.error) throw r.error;
      return { id: id, url: '/_blob/' + id, sizeBytes: blob.size, contentType: blob.type };
    },
    list: async function () { return { assets: [], usage: {} }; },
    delete: async function (id) { await sb.storage.from('soma').remove(['blobs/' + id]); }
  };
  var DOWNLOADS = {
    save: async function (o) {
      var data = o.data instanceof Blob ? o.data : new Blob([o.data], { type: o.type || 'application/octet-stream' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = o.filename || 'soma';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      return { ok: true };
    }
  };
  var USER = {
    id: async function () { return ENV.uid; },
    me: async function () { return { id: ENV.uid, name: ENV.email, email: ENV.email }; },
    isOwner: function () { return !!ENV.coach; }, canEdit: function () { return true; },
    can: function () { return true; }, profiles: async function () { return {}; }
  };
  function installClaude() {
    if (window.claude && window.claude.__native) return;
    window.claude = {
      use: async function (n) {
        if (n === 'db') return DB;
        if (n === 'user') return USER;
        if (n === 'assets') return ASSETS;
        if (n === 'downloads') return DOWNLOADS;
        return null; /* mcp (Gmail, Calendly…) et IA : indisponibles hors Claude, l'app passe en mode local */
      }
    };
  }

  /* outils exposés à l'app (Réglages › Accès) */
  window.SOMA_SUPA = {
    env: function () { return ENV; },
    signOut: signOut,
    invite: async function (cid, note) { var r = await sb.rpc('soma_invite', { p_cid: cid, p_note: note || null }); if (r.error) throw r.error; return r.data; },
    revoke: async function (cid) { var r = await sb.rpc('soma_revoke', { p_cid: cid }); if (r.error) throw r.error; },
    presence: async function () { var r = await sb.rpc('soma_presence'); if (r.error) throw r.error; return r.data; },
    call: {
      me: function () { return ENV.uid; },
      dir: async function () { var r = await sb.rpc('soma_call_dir'); if (r.error) throw r.error; return r.data || []; },
      send: async function (to, id, kind, data) { var r = await sb.from('call_sig').insert({ to_uid: to, call_id: id, kind: kind, data: data || null }); if (r.error) throw r.error; },
      recent: async function (sec) { var r = await sb.from('call_sig').select('*').eq('to_uid', ENV.uid).gte('at', new Date(Date.now() - (sec || 40) * 1000).toISOString()).order('id'); return r.data || []; },
      listen: function (cb) {
        var ch = sb.channel('call:' + ENV.uid + ':' + Math.random().toString(36).slice(2))
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'call_sig', filter: 'to_uid=eq.' + ENV.uid }, function (pl) { if (pl.new) cb(pl.new); })
          .subscribe();
        return function () { sb.removeChannel(ch); };
      },
      push: async function (to, o) { try { var r = await sb.functions.invoke('call-push', { body: Object.assign({ to: to }, o || {}) }); return r.data; } catch (e) { return null; } },
      pushOn: async function (ask) {
        if (!('serviceWorker' in navigator) || !('PushManager' in window) || !window.Notification) return 'unsupported';
        var perm = Notification.permission;
        if (perm === 'default' && ask) perm = await Notification.requestPermission();
        if (perm !== 'granted') return perm;
        var reg = await navigator.serviceWorker.ready;
        var sub = await reg.pushManager.getSubscription();
        if (!sub) {
          var k = 'BKRv01PIrv2yIIQh0sDzA7d05EwmAQKUAB_1AfL_Wh_nfCRC6cHwLGRMH_KxxE8aSpqJsgdfZmbQeyuePIBeTxE';
          var raw = atob(k.replace(/-/g, '+').replace(/_/g, '/')); var arr = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
          sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: arr });
        }
        var js = sub.toJSON();
        var r = await sb.from('push_subs').upsert({ endpoint: js.endpoint, uid: ENV.uid, sub: js, ua: navigator.userAgent.slice(0, 140), upd: new Date().toISOString() });
        return r.error ? 'error' : 'granted';
      }
    },
    coList: async function () { var r = await sb.rpc('soma_co_list'); if (r.error) throw r.error; return r.data; },
    coInvite: async function (cid) { var r = await sb.rpc('soma_invite_co', { p_cid: cid }); if (r.error) throw r.error; return r.data; },
    coGrant: async function (email, cid) { var r = await sb.rpc('soma_co_grant', { p_email: email, p_cid: cid }); if (r.error) throw r.error; },
    coRevoke: async function (email, cid) { var r = await sb.rpc('soma_co_revoke', { p_email: email || null, p_cid: cid }); if (r.error) throw r.error; },
    redeem: async function (k) { var r = await sb.rpc('soma_redeem', { k: k }); if (r.error) throw r.error; return r.data; },
    accessList: async function () { var r = await sb.rpc('soma_access_list'); if (r.error) throw r.error; return r.data; },
    importZip: function () { importView(true); },
    ical: {
      has: async function () { var r = await sb.from('ical').select('upd').maybeSingle(); return !!(r && r.data); },
      list: async function () { var r = await sb.from('ical').select('url').maybeSingle(); return r && r.data && r.data.url ? String(r.data.url).split(/\s+/).filter(Boolean) : []; },
      set: async function (url) { url = String(url || '').trim(); if (!url) { var d = await sb.from('ical').delete().eq('uid', ENV.uid); if (d.error) throw d.error; return; } var r = await sb.from('ical').upsert({ uid: ENV.uid, url: url, upd: new Date().toISOString() }); if (r.error) throw r.error; },
      get: async function () { var t = SESSION && SESSION.access_token; var r = await fetch(C.url + '/functions/v1/ical', { headers: { Authorization: 'Bearer ' + t, apikey: C.anon } }); if (r.status === 204) return null; if (!r.ok) throw new Error(await r.text()); return await r.text(); }
    }
  };

  /* ─────────── service worker : /_blob/… et fichiers privés ─────────── */
  async function startSW() {
    if (!('serviceWorker' in navigator)) return;
    var reg = await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
    var post = function () {
      var t = SESSION && SESSION.access_token;
      var c = navigator.serviceWorker.controller || reg.active;
      if (c && t) c.postMessage({ t: 'auth', token: t, ws: ENV.ws, url: C.url, anon: C.anon, scope: reg.scope });
    };
    navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.t === 'need-auth') post(); });
    sb.auth.onAuthStateChange(function (ev, s) { if (s) { SESSION = s; post(); } });
    post();
    if (!navigator.serviceWorker.controller) {
      await new Promise(function (ok) { navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }); setTimeout(ok, 3000); });
      post();
    }
  }

  /* ─────────── graine : fiches de base des athlètes (jamais dans le code public) ─────────── */
  async function loadSeed() {
    var rows = await readColl('data/users/' + ENV.ws + '/coach/seed');
    var S = { clients: {}, roster: [], lib: (window.__SOMA_LIB || {}) }, CAV = {};
    rows.forEach(function (r) {
      var d = r.data || {};
      if (r.id === '_lib') { if (d.lib) S.lib = d.lib; return; }
      if (r.id === '_coach') { if (d.doc0) S.doc0 = d.doc0; return; }
      if (d.client) S.clients[r.id] = d.client;
      if (d.roster) S.roster.push(d.roster);
      if (d.av) CAV[r.id] = d.av;
    });
    window.__SOMA_SEED = S; window.__SOMA_CAV = CAV;
  }

  async function launch() {
    shell('<div class="cofx"><svg viewBox="0 0 160 170" width="150" height="160" aria-hidden="true"><defs><clipPath id="cfc"><path d="M52 112h56l-5 38a8 8 0 0 1-8 7H65a8 8 0 0 1-8-7z"/></clipPath><linearGradient id="cfm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3a2b2e"/><stop offset="1" stop-color="#211819"/></linearGradient><linearGradient id="cfk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e2b583"/><stop offset=".12" stop-color="#b07a4c"/><stop offset=".3" stop-color="#7a4a2c"/><stop offset="1" stop-color="#5a3420"/></linearGradient></defs><rect x="26" y="10" width="108" height="42" rx="12" fill="url(#cfm)" stroke="rgba(243,235,221,.18)"/><circle cx="46" cy="31" r="6" fill="#C9506A" class="cfl"/><rect x="62" y="27" width="56" height="8" rx="4" fill="rgba(243,235,221,.12)"/><path d="M60 52h40l-4 12H64z" fill="#2c2224" stroke="rgba(243,235,221,.2)"/><rect x="56" y="64" width="48" height="10" rx="4" fill="#3a2e30" stroke="rgba(243,235,221,.22)"/><rect x="104" y="66" width="40" height="6" rx="3" fill="#5a2a33"/><path d="M72 74v4M88 74v4" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/><path class="cfs" d="M72 78V128"/><path class="cfs d" d="M88 78V128"/><g clip-path="url(#cfc)"><rect class="cff" x="50" y="112" width="60" height="50" fill="url(#cfk)"/></g><path d="M52 112h56l-5 38a8 8 0 0 1-8 7H65a8 8 0 0 1-8-7z" fill="none" stroke="#F3EBDD" stroke-width="2.4" stroke-linejoin="round"/><path d="M107 120c11 0 11 20-3 20" fill="none" stroke="#F3EBDD" stroke-width="2.4" stroke-linecap="round"/><path d="M40 160h80" stroke="rgba(243,235,221,.25)" stroke-width="3" stroke-linecap="round"/><path class="cfv" d="M70 104c-4-6 4-9 0-15"/><path class="cfv b" d="M90 104c-4-6 4-9 0-15"/></svg></div><p class="sub" style="text-align:center">Ouverture…</p>');
    try { await Promise.race([startSW(), new Promise(function (ok) { setTimeout(ok, 6000); })]); } catch (e) { console.warn('sw', e); }
    try { await loadSeed(); } catch (e) { return fatal('Chargement impossible : ' + errTxt(e)); }
    installClaude();
    window.__SOMA_ENV = ENV;
    document.documentElement.classList.add(ENV.coach ? 'soma-coach' : 'soma-ath');
    var src = $('#soma-main'), code = src.textContent;
    if (src.dataset.src) {
      try { code = (await Promise.all(src.dataset.src.split(',').map(function (f) { return fetch(f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.text(); }); }))).join(''); }
      catch (e) { return fatal('Fichiers de l’app introuvables : ' + errTxt(e)); }
    }
    var sc = document.createElement('script'); sc.textContent = code; document.body.appendChild(sc);
    var tail = $('#soma-tail'); if (tail) { var t2 = document.createElement('script'); t2.textContent = tail.textContent; document.body.appendChild(t2); }
    hideShell();
  }

  /* ─────────── 4 · import de la sauvegarde exportée depuis Claude ─────────── */
  function importView(again) {
    shell('<h1>Importer ta sauvegarde</h1><p class="sub">Choisis le fichier <b>soma-export-…zip</b> (pas le dossier de l’app) téléchargé depuis l’ancienne version (Réglages › Exporter pour Supabase). Athlètes, progs, diètes, paiements, messages, photos et vidéos sont repris.</p>' +
      '<label>Sauvegarde (.zip)<input type="file" accept=".zip,application/zip"></label><div class="bar"><i></i></div><div class="msg"></div>' +
      '<button class="go" disabled>Importer</button>' + (again ? '<button class="lnk" data-skip>Annuler</button>' : '<button class="lnk" data-skip>Démarrer sans importer</button>'));
    var inp = $('#sa input[type=file]'), go = $('#sa .go');
    inp.onchange = function () { go.disabled = !inp.files.length; };
    $('#sa [data-skip]').onclick = function () { again ? hideShell() : launch(); };
    go.onclick = async function () {
      go.disabled = true;
      try { await runImport(inp.files[0]); msg('Import terminé.', true); setTimeout(function () { again ? location.reload() : launch(); }, 800); }
      catch (e) { go.disabled = false; msg('Import interrompu : ' + errTxt(e) + ' · relance-le, ce qui est déjà importé est conservé.'); }
    };
  }
  function prog(p, t) { var b = $('#sa .bar i'); if (b) b.style.width = Math.round(p * 100) + '%'; if (t) msg(t, true); }
  async function loadJSZip() {
    if (window.JSZip) return window.JSZip;
    await new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    return window.JSZip;
  }
  async function runImport(file) {
    var JSZip = await loadJSZip();
    prog(0.02, 'Lecture du fichier…');
    var zip = await JSZip.loadAsync(file);
    var mf = zip.file('soma-export.json');
    if (!mf) throw new Error('ce fichier n’est pas une sauvegarde Sōma. Choisis « soma-export-AAAA-MM-JJ.zip », obtenu dans l’ancienne version : Réglages › Passage Supabase › Exporter pour Supabase.');
    var man = JSON.parse(await mf.async('string'));
    var base = 'data/users/' + ENV.uid + '/';
    var fo = !!man.filesOnly;
    var rows = fo ? [] : man.rows.map(function (r) { var p = base + r.p; return { path: p, coll: parent(p), id: leaf(p), ws: ENV.uid, data: r.d, upd: new Date().toISOString() }; });
    var sd = (!fo && man.seed) || {}, cl = sd.clients || {}, ro = {};
    (sd.roster || []).forEach(function (r) { ro[r.id] = r; });
    Object.keys(Object.assign({}, cl, ro)).forEach(function (cid) {
      var p = base + 'coach/seed/' + cid;
      rows.push({ path: p, coll: parent(p), id: cid, ws: ENV.uid, data: { client: cl[cid] || null, roster: ro[cid] || null, av: (sd.cav || {})[cid] || null }, upd: new Date().toISOString() });
    });
    if (sd.doc0) { var pc = base + 'coach/seed/_coach'; rows.push({ path: pc, coll: parent(pc), id: '_coach', ws: ENV.uid, data: { doc0: sd.doc0 }, upd: new Date().toISOString() }); }
    if (sd.lib) { var pl = base + 'coach/seed/_lib'; rows.push({ path: pl, coll: parent(pl), id: '_lib', ws: ENV.uid, data: { lib: sd.lib }, upd: new Date().toISOString() }); }
    var files = Object.keys(zip.files).filter(function (n) { return !zip.files[n].dir && n !== 'soma-export.json'; });
    var total = rows.length + files.length, done = 0;
    /* données, par paquets (~1,5 Mo) */
    var pack = [], sz = 0;
    var flush = async function () { if (!pack.length) return; var r = await sb.from('kv').upsert(pack); if (r.error) throw r.error; done += pack.length; prog(done / total, 'Données : ' + done + ' / ' + rows.length); pack = []; sz = 0; };
    for (var i = 0; i < rows.length; i++) { var l = JSON.stringify(rows[i].data || null).length; if (sz + l > 1.5e6) await flush(); pack.push(rows[i]); sz += l; }
    await flush();
    /* photos, vidéos, documents */
    for (var j = 0; j < files.length; j++) {
      var n = files[j], key;
      if (n.indexOf('blobs/') === 0) key = 'blobs/' + ENV.uid + '/legacy/' + n.slice(6);
      else if (n.indexOf('files/') === 0) key = 'files/' + ENV.uid + '/' + n.slice(6);
      else { done++; continue; }
      var bl = await zip.files[n].async('blob');
      var up = await sb.storage.from('soma').upload(key, bl, { upsert: true, contentType: (man.types && man.types[n]) || undefined });
      if (up.error && !/exists/i.test(up.error.message || '')) throw up.error;
      done++; prog(done / total, 'Fichiers : ' + (j + 1) + ' / ' + files.length);
    }
  }

  /* ─────────── démarrage ─────────── */
  async function boot() {
    if (!C.url || !C.anon || /COLLE/.test(C.anon)) return shell('<h1>Configuration manquante</h1><p class="sub">Renseigne l’URL et la clé « anon » de ton projet Supabase dans <b>config.js</b> (voir README).</p>');
    sb = window.supabase.createClient(C.url, C.anon, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'soma-auth' } });
    window.SOMA_SB = sb;
    var recovery = /type=recovery/.test(location.hash);
    sb.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY') newPasswordView(); });
    if (recovery) return;
    var s = await sb.auth.getSession();
    if (s.data.session) afterLogin(); else loginView(LS.getItem('soma.__pendingKey') ? 'in' : 'in');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
