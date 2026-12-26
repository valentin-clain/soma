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
      if (!m || m[1] === cur || sessionStorage.getItem('soma-upd') === m[1]) return;
      /* on ne passe à la nouvelle version que si tous ses fichiers répondent */
      var fs = (/id="soma-main" data-src="([^"]+)"/.exec(t) || [])[1];
      return Promise.all((fs ? fs.split(',') : []).map(function (f) { return fetch(f, { method: 'HEAD', cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(f); }); })).then(function () { sessionStorage.setItem('soma-upd', m[1]); var sa = document.getElementById('sa'); if (sa && /\bnb\b|\bblank\b/.test(sa.className)) { window.__somaUpd = 1; return; } location.reload(); });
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
  /* chargement : écran sobre ; si la page du carnet vient d'être arrachée, on garde le carnet (page suivante) */
  function cafe() {
    var el = $('#sa');
    if (el && el.className === 'nb') return;
    if (!el) { var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); el = document.createElement('div'); el.id = 'sa'; document.body.appendChild(el); }
    el.className = 'blank'; el.innerHTML = '<div class="sldr"><svg viewBox="0 0 96 64" width="120" height="80" fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="s1" d="M6 56 L32 18 L46 38 L62 8 L90 56"/><path class="s2" d="M26 27 L32 18 L38 27"/><path class="s2" d="M54 23 L62 8 L70 23"/></svg></div>';
  }
  var LOGO = '<svg viewBox="0 0 48 48" fill="none" stroke="#C9506A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M4 38 L17 18 L24 28 L31 14 L44 38"/><path d="M14 38 L22 27"/></svg>';

  function shell(inner) {
    var el = $('#sa');
    if (!el) {
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      el = document.createElement('div'); el.id = 'sa'; document.body.appendChild(el);
    }
    el.className = '';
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

  /* ─────────── carnet : connexion manuscrite (page de carnet à spirale, arrachée à l'entrée) ─────────── */
  var NB_P = {"STRIP": "polygon(0% 0px, 100% 0px, 100.00% 37.1px, 98.33% 40.9px, 96.67% 37.8px, 95.00% 37.6px, 93.33% 43.3px, 91.67% 40.9px, 90.00% 44.1px, 88.33% 44.0px, 86.67% 37.2px, 85.00% 42.9px, 83.33% 36.9px, 81.67% 43.3px, 80.00% 39.9px, 78.33% 39.6px, 76.67% 40.9px, 75.00% 40.7px, 73.33% 41.5px, 71.67% 42.5px, 70.00% 37.4px, 68.33% 36.4px, 66.67% 43.2px, 65.00% 37.4px, 63.33% 38.2px, 61.67% 44.2px, 60.00% 37.4px, 58.33% 46.0px, 56.67% 42.1px, 55.00% 39.5px, 53.33% 37.1px, 51.67% 42.6px, 50.00% 36.6px, 48.33% 44.2px, 46.67% 36.3px, 45.00% 42.5px, 43.33% 36.2px, 41.67% 44.3px, 40.00% 43.7px, 38.33% 47.0px, 36.67% 39.0px, 35.00% 39.1px, 33.33% 44.2px, 31.67% 38.3px, 30.00% 43.1px, 28.33% 44.5px, 26.67% 39.6px, 25.00% 40.0px, 23.33% 40.2px, 21.67% 39.5px, 20.00% 42.5px, 18.33% 36.0px, 16.67% 35.6px, 15.00% 41.0px, 13.33% 44.2px, 11.67% 48.7px, 10.00% 36.3px, 8.33% 36.3px, 6.67% 41.2px, 5.00% 37.2px, 3.33% 40.1px, 1.67% 43.8px, 0.00% 39.6px)", "BODY": "polygon(0.00% 39.6px, 1.67% 43.8px, 3.33% 40.1px, 5.00% 37.2px, 6.67% 41.2px, 8.33% 36.3px, 10.00% 36.3px, 11.67% 48.7px, 13.33% 44.2px, 15.00% 41.0px, 16.67% 35.6px, 18.33% 36.0px, 20.00% 42.5px, 21.67% 39.5px, 23.33% 40.2px, 25.00% 40.0px, 26.67% 39.6px, 28.33% 44.5px, 30.00% 43.1px, 31.67% 38.3px, 33.33% 44.2px, 35.00% 39.1px, 36.67% 39.0px, 38.33% 47.0px, 40.00% 43.7px, 41.67% 44.3px, 43.33% 36.2px, 45.00% 42.5px, 46.67% 36.3px, 48.33% 44.2px, 50.00% 36.6px, 51.67% 42.6px, 53.33% 37.1px, 55.00% 39.5px, 56.67% 42.1px, 58.33% 46.0px, 60.00% 37.4px, 61.67% 44.2px, 63.33% 38.2px, 65.00% 37.4px, 66.67% 43.2px, 68.33% 36.4px, 70.00% 37.4px, 71.67% 42.5px, 73.33% 41.5px, 75.00% 40.7px, 76.67% 40.9px, 78.33% 39.6px, 80.00% 39.9px, 81.67% 43.3px, 83.33% 36.9px, 85.00% 42.9px, 86.67% 37.2px, 88.33% 44.0px, 90.00% 44.1px, 91.67% 40.9px, 93.33% 43.3px, 95.00% 37.6px, 96.67% 37.8px, 98.33% 40.9px, 100.00% 37.1px, 100% 100%, 0% 100%)", "FRU": "<svg class=\"nb-fr\" aria-hidden=\"true\" viewBox=\"0 0 100 60\" preserveAspectRatio=\"none\"><polyline points=\"0.00,39.6 1.67,43.8 3.33,40.1 5.00,37.2 6.67,41.2 8.33,36.3 10.00,36.3 11.67,48.7 13.33,44.2 15.00,41.0 16.67,35.6 18.33,36.0 20.00,42.5 21.67,39.5 23.33,40.2 25.00,40.0 26.67,39.6 28.33,44.5 30.00,43.1 31.67,38.3 33.33,44.2 35.00,39.1 36.67,39.0 38.33,47.0 40.00,43.7 41.67,44.3 43.33,36.2 45.00,42.5 46.67,36.3 48.33,44.2 50.00,36.6 51.67,42.6 53.33,37.1 55.00,39.5 56.67,42.1 58.33,46.0 60.00,37.4 61.67,44.2 63.33,38.2 65.00,37.4 66.67,43.2 68.33,36.4 70.00,37.4 71.67,42.5 73.33,41.5 75.00,40.7 76.67,40.9 78.33,39.6 80.00,39.9 81.67,43.3 83.33,36.9 85.00,42.9 86.67,37.2 88.33,44.0 90.00,44.1 91.67,40.9 93.33,43.3 95.00,37.6 96.67,37.8 98.33,40.9 100.00,37.1\" fill=\"none\" stroke=\"#FFFDF7\" stroke-width=\"2.4\" vector-effect=\"non-scaling-stroke\" stroke-linejoin=\"round\"/><path d=\"M-0.42 39.6 l0.39 -2.7 M-0.07 39.6 l-0.53 -2.3 M2.33 43.8 l-0.01 -1.3 M2.21 43.8 l0.28 -1.5 M4.05 40.1 l0.35 -2.8 M2.70 40.1 l-0.42 -2.3 M5.55 37.2 l-0.06 -2.0 M5.80 37.2 l0.57 -3.4 M6.59 41.2 l0.28 -2.5 M6.63 41.2 l-0.12 -2.0 M7.77 36.3 l0.59 -2.2 M9.07 36.3 l-0.00 -2.8 M9.74 36.3 l-0.27 -1.4 M10.45 36.3 l-0.17 -3.5 M12.12 48.7 l0.23 -3.2 M11.93 48.7 l-0.16 -3.2 M13.66 44.2 l-0.02 -1.9 M13.76 44.2 l-0.25 -3.0 M15.71 41.0 l0.10 -2.9 M14.22 41.0 l-0.30 -2.6 M16.94 35.6 l0.38 -2.4 M16.90 35.6 l-0.18 -3.3 M18.56 36.0 l0.39 -3.1 M18.09 36.0 l0.44 -3.4 M20.30 42.5 l0.55 -3.7 M20.03 42.5 l-0.40 -2.6 M22.21 39.5 l-0.03 -3.6 M21.97 39.5 l0.28 -3.1 M22.81 40.2 l0.10 -3.2 M23.60 40.2 l0.15 -2.3 M25.44 40.0 l0.26 -2.9 M24.24 40.0 l-0.07 -1.6 M26.91 39.6 l0.22 -1.8 M26.88 39.6 l-0.03 -1.3 M27.90 44.5 l-0.44 -1.3 M28.04 44.5 l-0.37 -1.7 M29.26 43.1 l-0.14 -2.4 M30.18 43.1 l-0.31 -2.7 M32.31 38.3 l-0.11 -1.2 M31.31 38.3 l-0.46 -2.3 M33.86 44.2 l-0.56 -2.2 M33.52 44.2 l0.05 -1.4 M34.74 39.1 l0.55 -2.7 M35.51 39.1 l0.38 -2.3 M36.89 39.0 l-0.43 -2.2 M36.82 39.0 l0.55 -2.7 M39.08 47.0 l-0.18 -2.8 M38.96 47.0 l-0.47 -1.2 M40.11 43.7 l-0.43 -2.8 M40.21 43.7 l-0.15 -3.5 M41.56 44.3 l-0.25 -1.8 M42.42 44.3 l0.55 -2.2 M44.00 36.2 l-0.29 -2.7 M44.10 36.2 l-0.10 -2.5 M44.71 42.5 l-0.01 -3.8 M44.66 42.5 l-0.45 -2.4 M46.86 36.3 l-0.25 -2.4 M47.12 36.3 l-0.58 -3.3 M48.39 44.2 l0.52 -1.9 M48.78 44.2 l-0.28 -1.8 M49.45 36.6 l-0.25 -3.8 M50.17 36.6 l0.17 -2.4 M51.83 42.6 l-0.46 -3.1 M52.08 42.6 l0.04 -2.0 M53.07 37.1 l0.04 -2.0 M53.28 37.1 l0.29 -2.1 M55.15 39.5 l-0.30 -1.3 M54.93 39.5 l0.47 -3.6 M56.74 42.1 l0.33 -1.2 M56.55 42.1 l0.25 -2.7 M58.54 46.0 l0.49 -2.5 M58.15 46.0 l0.42 -2.2 M59.51 37.4 l0.40 -2.0 M59.31 37.4 l0.23 -3.4 M61.56 44.2 l0.34 -1.9 M62.32 44.2 l-0.03 -1.6 M63.41 38.2 l-0.20 -2.5 M62.78 38.2 l0.37 -2.7 M64.31 37.4 l0.38 -1.8 M65.47 37.4 l-0.57 -2.9 M67.02 43.2 l0.60 -3.7 M66.99 43.2 l0.41 -1.3 M67.88 36.4 l0.54 -2.9 M68.67 36.4 l-0.25 -1.6 M70.67 37.4 l0.13 -1.6 M69.86 37.4 l0.15 -1.6 M70.94 42.5 l-0.14 -1.5 M70.98 42.5 l0.09 -1.3 M73.72 41.5 l-0.44 -3.5 M73.22 41.5 l0.12 -2.0 M74.98 40.7 l-0.15 -3.6 M74.29 40.7 l-0.42 -3.0 M76.88 40.9 l0.49 -2.5 M76.75 40.9 l-0.28 -2.8 M78.42 39.6 l0.30 -1.9 M78.36 39.6 l-0.32 -1.5 M79.79 39.9 l-0.38 -3.1 M80.34 39.9 l-0.50 -2.9 M81.94 43.3 l-0.45 -1.4 M81.82 43.3 l0.45 -1.8 M83.30 36.9 l0.36 -2.0 M82.58 36.9 l-0.54 -3.1 M84.44 42.9 l0.22 -3.7 M84.56 42.9 l0.57 -1.5 M86.93 37.2 l-0.43 -3.3 M86.87 37.2 l-0.32 -2.1 M88.07 44.0 l-0.18 -2.8 M88.15 44.0 l0.40 -1.6 M90.24 44.1 l-0.08 -3.3 M90.56 44.1 l0.11 -2.5 M91.78 40.9 l-0.13 -3.1 M91.02 40.9 l-0.36 -1.3 M92.60 43.3 l-0.02 -3.5 M93.75 43.3 l-0.04 -1.2 M95.62 37.6 l-0.09 -2.8 M94.94 37.6 l-0.41 -1.5 M96.12 37.8 l-0.14 -2.2 M97.28 37.8 l-0.30 -1.6 M97.98 40.9 l-0.26 -1.6 M97.91 40.9 l-0.56 -2.5 M100.68 37.1 l0.53 -2.2 M100.30 37.1 l-0.03 -3.0 \" fill=\"none\" stroke=\"#FBF8EF\" stroke-width=\".9\" stroke-opacity=\".9\" vector-effect=\"non-scaling-stroke\" stroke-linecap=\"round\"/><polyline points=\"0.00,39.6 1.67,43.8 3.33,40.1 5.00,37.2 6.67,41.2 8.33,36.3 10.00,36.3 11.67,48.7 13.33,44.2 15.00,41.0 16.67,35.6 18.33,36.0 20.00,42.5 21.67,39.5 23.33,40.2 25.00,40.0 26.67,39.6 28.33,44.5 30.00,43.1 31.67,38.3 33.33,44.2 35.00,39.1 36.67,39.0 38.33,47.0 40.00,43.7 41.67,44.3 43.33,36.2 45.00,42.5 46.67,36.3 48.33,44.2 50.00,36.6 51.67,42.6 53.33,37.1 55.00,39.5 56.67,42.1 58.33,46.0 60.00,37.4 61.67,44.2 63.33,38.2 65.00,37.4 66.67,43.2 68.33,36.4 70.00,37.4 71.67,42.5 73.33,41.5 75.00,40.7 76.67,40.9 78.33,39.6 80.00,39.9 81.67,43.3 83.33,36.9 85.00,42.9 86.67,37.2 88.33,44.0 90.00,44.1 91.67,40.9 93.33,43.3 95.00,37.6 96.67,37.8 98.33,40.9 100.00,37.1\" fill=\"none\" stroke=\"#B9B2A3\" stroke-width=\".6\" stroke-opacity=\".7\" vector-effect=\"non-scaling-stroke\" transform=\"translate(0 -1.6)\"/></svg>", "FRD": "<svg class=\"nb-fr\" aria-hidden=\"true\" viewBox=\"0 0 100 60\" preserveAspectRatio=\"none\"><polyline points=\"0.00,39.6 1.67,43.8 3.33,40.1 5.00,37.2 6.67,41.2 8.33,36.3 10.00,36.3 11.67,48.7 13.33,44.2 15.00,41.0 16.67,35.6 18.33,36.0 20.00,42.5 21.67,39.5 23.33,40.2 25.00,40.0 26.67,39.6 28.33,44.5 30.00,43.1 31.67,38.3 33.33,44.2 35.00,39.1 36.67,39.0 38.33,47.0 40.00,43.7 41.67,44.3 43.33,36.2 45.00,42.5 46.67,36.3 48.33,44.2 50.00,36.6 51.67,42.6 53.33,37.1 55.00,39.5 56.67,42.1 58.33,46.0 60.00,37.4 61.67,44.2 63.33,38.2 65.00,37.4 66.67,43.2 68.33,36.4 70.00,37.4 71.67,42.5 73.33,41.5 75.00,40.7 76.67,40.9 78.33,39.6 80.00,39.9 81.67,43.3 83.33,36.9 85.00,42.9 86.67,37.2 88.33,44.0 90.00,44.1 91.67,40.9 93.33,43.3 95.00,37.6 96.67,37.8 98.33,40.9 100.00,37.1\" fill=\"none\" stroke=\"#FFFDF7\" stroke-width=\"2.4\" vector-effect=\"non-scaling-stroke\" stroke-linejoin=\"round\"/><path d=\"M0.71 39.6 l0.20 1.5 M-0.33 39.6 l0.28 3.0 M1.13 43.8 l-0.57 1.7 M1.24 43.8 l-0.12 1.4 M4.09 40.1 l-0.23 2.1 M3.28 40.1 l0.28 1.9 M5.35 37.2 l-0.31 1.6 M5.28 37.2 l0.18 3.6 M6.56 41.2 l-0.59 3.7 M5.96 41.2 l-0.11 3.2 M7.61 36.3 l0.59 2.6 M8.36 36.3 l-0.49 2.1 M9.31 36.3 l-0.01 3.5 M10.70 36.3 l-0.31 1.3 M10.95 48.7 l-0.53 2.2 M11.28 48.7 l-0.23 2.3 M12.62 44.2 l0.57 1.3 M12.82 44.2 l-0.12 2.5 M15.05 41.0 l-0.22 1.4 M14.37 41.0 l0.51 2.6 M16.82 35.6 l-0.34 3.4 M15.89 35.6 l-0.02 2.6 M18.45 36.0 l0.15 2.2 M18.69 36.0 l-0.23 3.6 M19.92 42.5 l-0.33 3.3 M19.39 42.5 l-0.49 2.0 M22.10 39.5 l-0.22 3.3 M21.07 39.5 l-0.31 1.4 M22.67 40.2 l0.09 2.3 M22.93 40.2 l0.24 1.4 M24.28 40.0 l-0.26 1.7 M24.80 40.0 l-0.10 1.5 M26.37 39.6 l0.07 3.2 M27.30 39.6 l0.31 2.9 M28.45 44.5 l0.38 2.3 M28.58 44.5 l0.27 3.7 M30.32 43.1 l0.37 1.9 M29.81 43.1 l-0.52 1.5 M31.14 38.3 l0.21 1.9 M31.32 38.3 l0.32 1.4 M33.42 44.2 l-0.54 1.3 M32.74 44.2 l0.43 2.1 M35.72 39.1 l-0.32 2.8 M34.89 39.1 l-0.20 2.1 M35.89 39.0 l0.39 2.7 M37.03 39.0 l0.04 1.4 M37.81 47.0 l-0.06 3.0 M39.03 47.0 l-0.46 3.3 M39.71 43.7 l-0.05 3.6 M39.89 43.7 l0.32 2.3 M42.36 44.3 l0.56 2.6 M41.82 44.3 l0.38 1.5 M43.20 36.2 l0.57 1.3 M42.59 36.2 l-0.02 2.7 M45.61 42.5 l-0.34 2.2 M44.64 42.5 l0.07 1.7 M46.44 36.3 l-0.31 3.2 M46.43 36.3 l0.58 1.8 M48.88 44.2 l0.14 3.4 M48.17 44.2 l0.40 1.6 M49.98 36.6 l-0.40 1.3 M49.36 36.6 l0.48 3.1 M51.19 42.6 l-0.21 3.3 M51.96 42.6 l0.15 3.4 M53.81 37.1 l-0.59 2.2 M53.35 37.1 l-0.38 2.7 M54.82 39.5 l-0.57 2.0 M54.70 39.5 l-0.03 2.2 M56.99 42.1 l0.58 2.2 M57.17 42.1 l0.23 3.6 M58.61 46.0 l0.36 2.6 M58.11 46.0 l0.22 2.7 M60.04 37.4 l-0.51 1.9 M59.34 37.4 l0.10 2.1 M62.08 44.2 l-0.23 3.1 M62.35 44.2 l0.26 1.9 M62.65 38.2 l0.20 3.2 M64.06 38.2 l0.23 3.5 M65.54 37.4 l0.13 3.1 M64.53 37.4 l0.48 2.5 M66.25 43.2 l0.05 3.7 M66.50 43.2 l-0.13 1.2 M67.82 36.4 l0.48 2.9 M68.99 36.4 l-0.14 2.8 M69.37 37.4 l0.06 3.0 M70.34 37.4 l0.46 2.2 M71.21 42.5 l-0.28 2.0 M71.86 42.5 l-0.40 3.5 M73.55 41.5 l-0.33 3.2 M72.63 41.5 l0.40 2.7 M75.61 40.7 l-0.10 3.1 M74.88 40.7 l0.49 2.6 M76.35 40.9 l0.13 1.9 M77.41 40.9 l-0.56 1.7 M77.72 39.6 l0.12 2.7 M77.83 39.6 l0.11 1.7 M80.23 39.9 l0.27 3.0 M79.30 39.9 l0.40 2.5 M82.40 43.3 l0.42 2.0 M81.90 43.3 l-0.33 3.6 M83.65 36.9 l-0.03 3.4 M82.69 36.9 l-0.41 1.7 M84.35 42.9 l0.14 1.6 M84.37 42.9 l0.28 3.2 M87.17 37.2 l0.26 3.3 M87.35 37.2 l0.15 3.7 M89.08 44.0 l-0.48 1.5 M87.64 44.0 l-0.15 1.7 M89.93 44.1 l0.29 3.0 M89.33 44.1 l0.05 2.2 M91.47 40.9 l0.12 1.5 M91.47 40.9 l-0.01 3.0 M94.07 43.3 l-0.51 3.7 M93.75 43.3 l-0.24 3.1 M94.39 37.6 l-0.18 2.4 M95.38 37.6 l-0.14 3.6 M96.33 37.8 l0.24 2.5 M97.13 37.8 l-0.24 2.7 M98.07 40.9 l0.02 3.4 M97.61 40.9 l-0.31 2.3 M100.27 37.1 l-0.27 1.4 M99.35 37.1 l0.58 2.4 \" fill=\"none\" stroke=\"#FBF8EF\" stroke-width=\".9\" stroke-opacity=\".9\" vector-effect=\"non-scaling-stroke\" stroke-linecap=\"round\"/><polyline points=\"0.00,39.6 1.67,43.8 3.33,40.1 5.00,37.2 6.67,41.2 8.33,36.3 10.00,36.3 11.67,48.7 13.33,44.2 15.00,41.0 16.67,35.6 18.33,36.0 20.00,42.5 21.67,39.5 23.33,40.2 25.00,40.0 26.67,39.6 28.33,44.5 30.00,43.1 31.67,38.3 33.33,44.2 35.00,39.1 36.67,39.0 38.33,47.0 40.00,43.7 41.67,44.3 43.33,36.2 45.00,42.5 46.67,36.3 48.33,44.2 50.00,36.6 51.67,42.6 53.33,37.1 55.00,39.5 56.67,42.1 58.33,46.0 60.00,37.4 61.67,44.2 63.33,38.2 65.00,37.4 66.67,43.2 68.33,36.4 70.00,37.4 71.67,42.5 73.33,41.5 75.00,40.7 76.67,40.9 78.33,39.6 80.00,39.9 81.67,43.3 83.33,36.9 85.00,42.9 86.67,37.2 88.33,44.0 90.00,44.1 91.67,40.9 93.33,43.3 95.00,37.6 96.67,37.8 98.33,40.9 100.00,37.1\" fill=\"none\" stroke=\"#B9B2A3\" stroke-width=\".6\" stroke-opacity=\".7\" vector-effect=\"non-scaling-stroke\" transform=\"translate(0 1.6)\"/></svg>", "BITS": "<span class=\"nb-bit\" style=\"left:60.8%;top:45px;--dx:24px;--r:-372deg;animation-delay:0.93s;clip-path:polygon(7% 0,100% 3%,70% 100%,0 57%);width:6px;height:6px\"></span><span class=\"nb-bit\" style=\"left:82.4%;top:36px;--dx:-32px;--r:-124deg;animation-delay:0.51s;clip-path:polygon(8% 0,100% 11%,84% 100%,0 60%);width:4px;height:4px\"></span><span class=\"nb-bit\" style=\"left:60.4%;top:44px;--dx:-29px;--r:-183deg;animation-delay:0.51s;clip-path:polygon(5% 0,100% 10%,78% 100%,0 70%);width:5px;height:7px\"></span><span class=\"nb-bit\" style=\"left:83.1%;top:37px;--dx:-25px;--r:-410deg;animation-delay:1.02s;clip-path:polygon(9% 0,100% 1%,83% 100%,0 76%);width:5px;height:4px\"></span><span class=\"nb-bit\" style=\"left:29.2%;top:42px;--dx:25px;--r:-299deg;animation-delay:0.88s;clip-path:polygon(2% 0,100% 19%,82% 100%,0 69%);width:7px;height:5px\"></span><span class=\"nb-bit\" style=\"left:22.3%;top:40px;--dx:-26px;--r:413deg;animation-delay:0.37s;clip-path:polygon(23% 0,100% 22%,85% 100%,0 51%);width:8px;height:6px\"></span><span class=\"nb-bit\" style=\"left:38.2%;top:47px;--dx:-39px;--r:-332deg;animation-delay:0.82s;clip-path:polygon(30% 0,100% 12%,67% 100%,0 98%);width:5px;height:6px\"></span><span class=\"nb-bit\" style=\"left:36.3%;top:38px;--dx:2px;--r:152deg;animation-delay:0.91s;clip-path:polygon(25% 0,100% 23%,78% 100%,0 52%);width:7px;height:3px\"></span><span class=\"nb-bit\" style=\"left:24.3%;top:40px;--dx:-11px;--r:-222deg;animation-delay:1.04s;clip-path:polygon(17% 0,100% 5%,79% 100%,0 93%);width:6px;height:5px\"></span><span class=\"nb-bit\" style=\"left:21.6%;top:38px;--dx:-28px;--r:419deg;animation-delay:0.47s;clip-path:polygon(1% 0,100% 5%,98% 100%,0 84%);width:7px;height:3px\"></span>"};
  var NB_CSS = "#sa.nb{padding:0;background:#141416;background-image:radial-gradient(ellipse at 45% 25%,rgba(255,240,220,.07),transparent 60%);overflow:hidden;font-family:Caveat,cursive;color:#16161A}#sa.blank{background:#0a0a0b}#sa.nb .nbk{position:relative;width:min(560px,calc(100vw - 30px));height:min(820px,calc(100dvh - 60px));margin-top:14px}@media (min-width:760px){#sa.nb .nbk{transform:rotate(-1.2deg)}#sa.nb .nb-cup{display:block}}#sa.nb .nb-cup{display:none;position:absolute;right:8vw;bottom:9vh;width:170px;height:170px;border-radius:50%;border:9px solid rgba(110,70,40,.2);box-shadow:inset 0 0 0 3px rgba(110,70,40,.1);transform:rotate(12deg)}#sa.nb .nb-cv{position:absolute;left:6px;right:-5px;top:10px;bottom:-9px;border-radius:4px 4px 8px 8px;background:#2B2326;box-shadow:0 24px 50px rgba(0,0,0,.6)}#sa.nb .nb-s2{position:absolute;left:3px;right:-3px;top:6px;bottom:-6px;background:#E2DCCF;border-bottom:1px solid #c9c2b4}#sa.nb .nb-s1{position:absolute;left:1px;right:-1.5px;top:3px;bottom:-3px;background:#EDE7DA;border-bottom:1px solid #d3ccbe}#sa.nb .nb-pp{position:absolute;inset:0;background-color:#F6F2E8;background-image:radial-gradient(circle at 16px 21px,#121214 5.2px,rgba(18,18,20,0) 5.8px),linear-gradient(rgba(70,108,160,.17) 1px,transparent 1px),linear-gradient(90deg,rgba(70,108,160,.17) 1px,transparent 1px);background-size:32px 42px,22px 22px,22px 22px;background-position:6px 0,0 10px,9px 0;background-repeat:repeat-x,repeat,repeat}#sa.nb .nb-mg{position:absolute;top:0;bottom:0;left:44px;width:1.2px;background:rgba(122,31,46,.45)}#sa.nb .nb-next p{position:absolute;right:22px;bottom:14px;margin:0;font:500 18px/22px Caveat,cursive;color:#5F636C}#sa.nb .nb-strip,#sa.nb .nb-body{position:absolute;inset:0}#sa.nb .nb-body{transform-origin:96% 40px}#sa.nb .nb-sc{overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}#sa.nb .nb-fr{position:absolute;left:0;top:0;width:100%;height:60px;overflow:visible;pointer-events:none;opacity:0}#sa.nb .nb-rings{position:absolute;left:0;top:-18px;width:100%;height:46px;overflow:visible;pointer-events:none}#sa.nb .nb-c{position:relative;display:flex;flex-direction:column;padding:54px 26px 24px 58px;box-sizing:border-box;min-height:100%;filter:url(#nbInk)}#sa.nb .nb-hd{display:flex;justify-content:space-between;align-items:baseline;height:44px;font:500 21px/30px Caveat,cursive;color:#5F636C}#sa.nb .nb-hd span:first-child{transform:rotate(-2deg)}#sa.nb .nb-hd span:last-child{transform:rotate(1.5deg)}#sa.nb h1{margin:0;font:700 64px/66px Caveat,cursive;color:#16161A;letter-spacing:-.5px;transform:rotate(-2.6deg) translateX(-3px);transform-origin:left center}#sa.nb .nb-sub{position:relative;height:44px;transform:rotate(-1deg);font:500 24px/30px Caveat,cursive}#sa.nb .nb-sub svg{position:absolute;left:-4px;top:30px;width:210px;height:12px}#sa.nb .nb-t{margin:22px 0 0;height:44px;font:600 24px/44px Caveat,cursive;color:#7A1F2E;transform:rotate(-1.2deg)}#sa.nb form{display:flex;flex-direction:column}#sa.nb .nb-f{display:flex;align-items:flex-end;gap:10px;height:44px;box-sizing:border-box;padding-bottom:6px;margin:0}#sa.nb .nb-f>span{flex:none;font:400 21px/30px Caveat,cursive;color:#5F636C}#sa.nb .nb-f input{all:unset;flex:1;min-width:0;font:500 25px/30px Caveat,cursive;color:#16161A;caret-color:#16161A;text-shadow:0 0 .6px rgba(22,22,26,.6);border-bottom:1px dashed rgba(22,22,26,.16)}#sa.nb .nb-f input::placeholder{color:rgba(95,99,108,.5)}#sa.nb .nb-f input:focus{border-bottom-color:rgba(22,22,26,.55)}#sa.nb .nb-f input:-webkit-autofill{-webkit-text-fill-color:#16161A;-webkit-box-shadow:0 0 0 40px #F6F2E8 inset;transition:background-color 9999s}#sa.nb .nb-f:nth-of-type(odd){transform:rotate(.5deg) translateX(2px)}#sa.nb .nb-f:nth-of-type(even){transform:rotate(-.6deg) translateX(-1px)}#sa.nb .nb-go{all:unset;position:relative;cursor:pointer;align-self:flex-start;margin-top:26px;padding:8px 30px 10px 32px;min-height:44px;box-sizing:border-box;white-space:nowrap;font:700 28px/30px Caveat,cursive;color:#16161A;transform:rotate(-1.4deg)}#sa.nb .nb-go svg{position:absolute;inset:-4px -6px;width:calc(100% + 12px);height:calc(100% + 8px);overflow:visible}#sa.nb .nb-go span{position:relative}#sa.nb .nb-go:disabled{opacity:.45;cursor:default}#sa.nb .nb-go:focus-visible{outline:2px dashed #7A1F2E;outline-offset:6px}#sa.nb .nb-msg{margin:10px 0 0;min-height:26px;font:600 21px/26px Caveat,cursive;color:#7A1F2E;transform:rotate(-.6deg)}#sa.nb .nb-msg.ok{color:#2E6B3F}#sa.nb .nb-p{margin:20px 0 0;font:500 21px/30px Caveat,cursive;color:#5F636C;transform:rotate(-.8deg)}#sa.nb .nb-p+.nb-p{margin-top:6px;transform:rotate(.7deg) translateX(4px);font-size:19px}#sa.nb .nb-a{all:unset;cursor:pointer;color:#16161A;font-weight:700;font-size:24px;text-decoration:underline;text-underline-offset:3px;min-height:30px}#sa.nb .nb-a.sm{color:#5F636C;font-weight:500;font-size:19px}#sa.nb .nb-a:focus-visible{outline:2px dashed #7A1F2E;outline-offset:3px}#sa.nb .nb-ck{display:flex;align-items:center;gap:12px;min-height:44px;margin-top:8px;cursor:pointer;transform:rotate(-.6deg);font:500 21px/26px Caveat,cursive;position:relative}#sa.nb .nb-ck input{position:absolute;opacity:0;width:26px;height:26px;margin:0;left:0}#sa.nb .nb-ck svg{flex:none;width:26px;height:26px;overflow:visible}#sa.nb .nb-ck .v{opacity:0}#sa.nb .nb-ck input:checked+svg .v{opacity:1}#sa.nb .nb-ck input:focus-visible+svg{outline:2px dashed #7A1F2E;outline-offset:3px}#sa.nb .nb-ft{margin:auto 0 0;padding-top:26px;font:500 18px/22px Caveat,cursive;color:#5F636C;text-align:right;transform:rotate(-1deg)}#sa.nb .nb-eng{margin:0;font:500 23px/33px Caveat,cursive;transform:rotate(-.5deg)}#sa.nb .nb-sigz{position:relative;margin-top:22px;height:120px}#sa.nb .nb-sigz>span{position:absolute;left:0;top:0;font:400 21px/30px Caveat,cursive;color:#5F636C}#sa.nb .nb-sigz>i{position:absolute;left:0;right:0;top:104px;border-bottom:1.5px dotted rgba(22,22,26,.35)}#sa.nb .nb-sig{position:absolute;left:0;top:14px;width:min(100%,320px);height:110px;overflow:visible;transform:rotate(-4deg)}#sa.nb .nb-sig text{font-family:'Mrs Saint Delafield',cursive;font-size:60px;fill:#16161A;stroke:#16161A;stroke-width:.9;stroke-dasharray:1600;stroke-dashoffset:0;animation:nbsig 2.6s cubic-bezier(.45,.1,.3,1) both}#sa.nb .nb-sig path{fill:none;stroke:#16161A;stroke-width:1.6;stroke-linecap:round;stroke-dasharray:1600;stroke-dashoffset:0;animation:nbsig 1s ease-out 2.1s both}#sa.nb .nb-row{display:flex;align-items:center;gap:18px;margin-top:22px}#sa.nb .nb-stamp{flex:none;width:104px;height:104px;border-radius:50%;border:2.5px solid #7A1F2E;display:grid;place-items:center;text-align:center;transform:rotate(-12deg);color:#7A1F2E;box-shadow:inset 0 0 0 5px #F6F2E8,inset 0 0 0 6.5px #7A1F2E;font:700 17px/18px Caveat,cursive;letter-spacing:.5px;animation:nbstp .5s cubic-bezier(.2,1.6,.4,1) 2.7s both}#sa.nb .nb-stamp small{font-weight:500;font-size:14px}#sa.nb .nb-fd{display:flex;flex-direction:column;gap:8px;animation:nbfd .6s ease 3.1s both}#sa.nb .nb-fd p{margin:0;font:600 26px/30px Caveat,cursive;transform:rotate(-1deg)}#sa.nb .nb-tear{z-index:4;animation:nbtear 2s linear forwards}#sa.nb .nb-tear .nb-fr{opacity:1}#sa.nb .nb-stug{animation:nbstug .7s ease-out .15s both}#sa.nb .nb-stug .nb-fr{opacity:1;transition:opacity .2s .45s}#sa.nb .nb-bit{position:absolute;background:#F6F2E8;box-shadow:0 1px 1px rgba(0,0,0,.25);animation:nbbit 1.4s cubic-bezier(.3,.1,.6,1) both;z-index:5}@keyframes nbsig{from{stroke-dashoffset:1600;fill:rgba(22,22,26,0)}70%{fill:rgba(22,22,26,0)}}@keyframes nbstp{from{opacity:0;transform:rotate(-14deg) scale(1.8)}}@keyframes nbfd{from{opacity:0;transform:translateY(6px)}}@keyframes nbtear{0%{transform:none;filter:drop-shadow(0 2px 4px rgba(0,0,0,.15))}6%{transform:translateY(4px) rotate(.3deg)}11%{transform:translateY(1px) rotate(-.6deg)}19%{transform:translate(-2px,-5px) rotate(-3.2deg)}24%{transform:translate(-1px,-4px) rotate(-2.6deg)}33%{transform:translate(-3px,-9px) rotate(-5.4deg)}38%{transform:translate(-2px,-8px) rotate(-5deg)}47%{transform:perspective(900px) translate(-6px,-20px) rotate(-8deg) rotateX(6deg)}52%{transform:perspective(900px) translate(-5px,-26px) rotate(-7deg) rotateX(9deg);filter:drop-shadow(0 18px 22px rgba(0,0,0,.45))}100%{transform:perspective(900px) translate(-70px,-128%) rotate(-21deg) rotateX(32deg);filter:drop-shadow(0 40px 40px rgba(0,0,0,.35))}}@keyframes nbstug{0%{transform:none}12%{transform:translateY(-3px)}24%{transform:translateY(2px) rotate(.4deg)}40%{transform:translateY(-1px)}100%{transform:none}}@keyframes nbbit{from{opacity:0;transform:translate(0,0) rotate(0)}12%{opacity:1}to{opacity:0;transform:translate(var(--dx),220px) rotate(var(--r))}}@media (prefers-reduced-motion:reduce){#sa.nb .nb-sig text,#sa.nb .nb-sig path,#sa.nb .nb-stamp,#sa.nb .nb-fd,#sa.nb .nb-stug,#sa.nb .nb-bit{animation:none}#sa.nb .nb-tear{animation:none;opacity:0}}#sa.nb label{flex-direction:row;text-transform:none;letter-spacing:0;opacity:1;font-size:inherit}#sa.nb label span{opacity:1}#sa.nb .nb-ck input{padding:0;border:0}#sa.nb .nb-fd .nb-a{white-space:nowrap}#sa.nb .nb-f input{text-transform:none;padding:0;border-radius:0;background:none;width:auto}#sa.nb .nb-f input[name=key]{text-transform:uppercase}";
  var NB_RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function nbEsc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nbToday() { var d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); }
  function nbNo() { var n = +LS.getItem('soma.__no') || 0; return n ? String(n).padStart(3, '0') : '___'; }
  var NB_CIRCLE = '<svg aria-hidden="true" viewBox="0 0 220 64" preserveAspectRatio="none"><path d="M24 38 C 10 18, 60 4, 118 6 C 182 8, 214 22, 204 40 C 194 58, 120 62, 70 58 C 30 55, 8 44, 22 26 C 30 16, 52 10, 70 9" fill="none" stroke="#7A1F2E" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function nbField(lbl, name, type, ph, ac, extra) {
    return '<label class="nb-f"><span>' + lbl + '</span><input name="' + name + '" type="' + type + '" placeholder="' + ph + '" autocomplete="' + ac + '" ' + (extra || '') + '></label>';
  }
  function nbShell(inner) {
    NB_TORN = false;
    var el = $('#sa');
    if (!el) { var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); el = document.createElement('div'); el.id = 'sa'; document.body.appendChild(el); }
    if (!document.getElementById('sa-nb')) {
      var s2 = document.createElement('style'); s2.id = 'sa-nb'; s2.textContent = NB_CSS; document.head.appendChild(s2);
      var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600;700&family=Mrs+Saint+Delafield&display=swap'; document.head.appendChild(lk);
    }
    el.className = 'nb';
    el.innerHTML =
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="nbInk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="2.8"/></filter></svg>' +
      '<i class="nb-cup" aria-hidden="true"></i>' +
      '<div class="nbk"><i class="nb-cv"></i><i class="nb-s2"></i><i class="nb-s1"></i>' +
      '<div class="nb-pp nb-next" aria-hidden="true"><i class="nb-mg"></i><p>page suivante…</p></div>' +
      '<div class="nb-strip" aria-hidden="true"><div class="nb-pp" style="clip-path:' + NB_P.STRIP + '"></div>' + NB_P.FRD + '</div>' +
      '<div class="nb-body"><div class="nb-pp nb-sc" style="clip-path:' + NB_P.BODY + '"><div class="nb-c"><i class="nb-mg" aria-hidden="true"></i>' +
      '<div class="nb-hd"><span>n° <b data-no style="font-weight:500">' + nbNo() + '</b></span><span>' + nbToday() + '</span></div>' +
      '<h1>Sōma</h1><div class="nb-sub">mon carnet d’athlète<svg aria-hidden="true" viewBox="0 0 210 12"><path d="M2 8 C 40 3, 90 11, 130 5 S 190 3, 207 8" fill="none" stroke="#7A1F2E" stroke-width="2" stroke-linecap="round"/></svg></div>' +
      inner +
      '<p class="nb-ft">Sōma · page <span data-no>' + nbNo() + '</span></p></div></div>' + NB_P.FRU + '</div>' +
      '<svg class="nb-rings" aria-hidden="true"><defs><linearGradient id="nbRg" x1="0" x2="1"><stop offset="0" stop-color="#55575c"/><stop offset=".45" stop-color="#e4e6ea"/><stop offset="1" stop-color="#6c6f75"/></linearGradient><pattern id="nbRp" x="6" y="0" width="32" height="46" patternUnits="userSpaceOnUse"><path d="M16 39 C 7 28, 7 4, 18 4 C 25 4, 24 14, 22 21" fill="none" stroke="url(#nbRg)" stroke-width="2.6" stroke-linecap="round"/></pattern></defs><rect x="0" y="0" width="100%" height="46" fill="url(#nbRp)"/></svg>' +
      '</div>';
  }
  function nbMsg(t, ok) { var m = $('#sa .nb-msg'); if (m) { m.textContent = t || ''; m.className = 'nb-msg' + (ok ? ' ok' : ''); } }
  function nbBusy(b) { var g = $('#sa .nb-go'); if (g) g.disabled = !!b; }
  function nbSetNo(n) { if (!n) return; LS.setItem('soma.__no', String(n)); document.querySelectorAll('#sa [data-no]').forEach(function (e) { e.textContent = String(n).padStart(3, '0'); }); }
  /* l'arrachage : la page se déchire le long de la spirale, part vers le haut ; on voit la page suivante */
  var NB_TORN = false;
  function nbTear(next) {
    if (NB_TORN) return; NB_TORN = true;
    try { LS.setItem('soma.seen', '0'); } catch (e) {} /* nouvelle connexion : l'app s'ouvre sur l'écran de verrouillage */
    var b = $('#sa .nb-body'), s = $('#sa .nb-strip'), k = $('#sa .nbk');
    if (!b) return next();
    b.classList.add('nb-tear'); s.classList.add('nb-stug');
    var w = document.createElement('div'); w.setAttribute('aria-hidden', 'true'); w.style.cssText = 'position:absolute;inset:0;pointer-events:none'; w.innerHTML = NB_P.BITS; k.appendChild(w);
    setTimeout(next, NB_RM ? 150 : 2050);
  }

  /* ─────────── 1 · connexion ─────────── */
  function loginView(mode) {
    if (mode === 'up') return signupView();
    nbShell(
      '<p class="nb-t">Connexion</p>' +
      '<form autocomplete="on" novalidate>' +
      nbField('E-mail :', 'email', 'email', 'prenom@mail.fr', 'email', 'inputmode="email" required') +
      nbField('Mot de passe :', 'pw', 'password', '••••••', 'current-password', 'required') +
      '<p class="nb-msg" role="status"></p>' +
      '<button class="nb-go" type="submit">' + NB_CIRCLE + '<span>Ouvrir mon carnet →</span></button>' +
      '</form>' +
      '<p class="nb-p">Pas encore de carnet ?<br><button class="nb-a" type="button" data-up>J’en commence un →</button></p>' +
      '<p class="nb-p"><button class="nb-a sm" type="button" data-reset>Mot de passe oublié ?</button></p>'
    );
    $('#sa [data-up]').onclick = function () { signupView(); };
    $('#sa [data-reset]').onclick = async function () {
      var em = $('#sa input[name=email]').value.trim();
      if (!em) return nbMsg('Écris ton e-mail juste au-dessus.');
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.href.split('#')[0] });
      nbMsg(r.error ? errTxt(r.error) : 'E-mail envoyé : suis le lien pour choisir un nouveau mot de passe.', !r.error);
    };
    $('#sa form').onsubmit = async function (ev) {
      ev.preventDefault(); nbMsg('');
      var f = ev.target, em = f.email.value.trim(), pw = f.pw.value;
      if (!em || !pw) return nbMsg('Il manque ton e-mail ou ton mot de passe.');
      if ($('#sa .nb-go').disabled) return;
      nbBusy(1);
      try {
        var r2 = await sb.auth.signInWithPassword({ email: em, password: pw });
        if (r2.error) throw r2.error;
        var no = ((r2.data.user || {}).user_metadata || {}).no; if (no) nbSetNo(no);
        nbTear(afterLogin);
      } catch (e) { nbBusy(0); nbMsg(errTxt(e)); }
    };
  }
  function signupView() {
    nbShell(
      '<p class="nb-t">Nouvelle page</p>' +
      '<form autocomplete="on" novalidate>' +
      nbField('Prénom :', 'pre', 'text', 'Valentin', 'given-name', 'required') +
      nbField('Nom :', 'nom', 'text', 'Clain', 'family-name', 'required') +
      nbField('E-mail :', 'email', 'email', 'prenom@mail.fr', 'email', 'inputmode="email" required') +
      nbField('Mot de passe :', 'pw', 'password', '8 caractères min.', 'new-password', 'minlength="8" required') +
      nbField('Code coach :', 'key', 'text', 'SOMA-XXXX', 'off', 'autocapitalize="characters" required') +
      '<label class="nb-ck"><input type="checkbox" name="eng" checked><svg aria-hidden="true" viewBox="0 0 26 26"><path d="M3 4 L 23 3 L 22 23 L 4 22 Z" fill="none" stroke="#16161A" stroke-width="1.6" stroke-linejoin="round"/><path class="v" d="M6 13 L 11 19 L 25 -2" fill="none" stroke="#16161A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Je m’engage à remplir ce carnet honnêtement.</span></label>' +
      '<p class="nb-msg" role="status"></p>' +
      '<button class="nb-go" type="submit">' + NB_CIRCLE + '<span>Signer ma page</span></button>' +
      '</form>' +
      '<p class="nb-p">Déjà un carnet ? <button class="nb-a" type="button" data-in style="font-size:21px">Me connecter</button></p>'
    );
    $('#sa [data-in]').onclick = function () { loginView('in'); };
    var kt = 0, keyIn = $('#sa input[name=key]');
    keyIn.oninput = function () {
      clearTimeout(kt); var k = keyIn.value.trim(); if (k.length < 6) return;
      kt = setTimeout(async function () { try { var r = await sb.rpc('soma_key_no', { k: k }); if (!r.error && r.data) nbSetNo(r.data); } catch (e) {} }, 450);
    };
    $('#sa form').onsubmit = async function (ev) {
      ev.preventDefault(); nbMsg('');
      var f = ev.target, pre = f.pre.value.trim(), nom = f.nom.value.trim(), em = f.email.value.trim(), pw = f.pw.value, key = f.key.value.trim().toUpperCase();
      if (!pre || !nom) return nbMsg('Écris ton prénom et ton nom.');
      if (!em) return nbMsg('Il manque ton e-mail.');
      if (pw.length < 8) return nbMsg('Mot de passe : 8 caractères minimum.');
      if (!key) return nbMsg('Il manque le code donné par ton coach.');
      if (!f.eng.checked) return nbMsg('Coche l’engagement pour signer.');
      if ($('#sa .nb-go').disabled) return;
      nbBusy(1);
      try {
        var no = null; try { var rn = await sb.rpc('soma_key_no', { k: key }); no = rn.data || null; } catch (e) {}
        if (!no) { nbBusy(0); return nbMsg('Ce code coach est inconnu ou désactivé.'); }
        nbSetNo(no);
        LS.setItem('soma.__pendingKey', key);
        var full = pre + ' ' + nom;
        var r = await sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.href.split('#')[0], data: { full_name: full, first_name: pre, no: no } } });
        if (r.error) throw r.error;
        if (!r.data.session) { nbBusy(0); return nbMsg('Page créée. Ouvre le lien reçu par e-mail pour la confirmer, puis reviens te connecter ici.', true); }
        signView(pre, full, no);
      } catch (e) { nbBusy(0); nbMsg(errTxt(e)); }
    };
  }
  function signView(pre, full, no) {
    var n3 = String(no || '').padStart(3, '0');
    nbShell(
      '<p class="nb-t">Engagement</p>' +
      '<p class="nb-eng">Moi, ' + nbEsc(full) + ', athlète n° ' + n3 + ', je commence ce carnet le ' + nbToday() + '. Chaque séance, chaque repas, chaque bilan y sera écrit.</p>' +
      '<div class="nb-sigz"><span>Signature :</span><svg class="nb-sig" role="img" aria-label="Signature de ' + nbEsc(full) + '" viewBox="0 0 320 110"><text x="14" y="70">' + nbEsc(full) + '</text><path d="M18 86 C 90 70, 170 98, 240 80 S 300 70, 312 76"/></svg><i aria-hidden="true"></i></div>' +
      '<div class="nb-row"><div class="nb-stamp" aria-hidden="true">VALIDÉ<small>' + nbToday() + '</small>N° ' + n3 + '</div>' +
      '<div class="nb-fd"><p>Bienvenue ' + nbEsc(pre) + '.</p><button class="nb-a" type="button" data-go style="font-size:22px">Arracher la page →</button></div></div>'
    );
    $('#sa [data-go]').onclick = function () { this.disabled = true; nbTear(afterLogin); };
  }
  function newPasswordView() {
    nbShell('<p class="nb-t">Nouveau mot de passe</p><form novalidate>' + nbField('Mot de passe :', 'pw', 'password', '8 caractères min.', 'new-password', 'minlength="8" required') +
      '<p class="nb-msg" role="status"></p><button class="nb-go" type="submit">' + NB_CIRCLE + '<span>Enregistrer →</span></button></form>');
    $('#sa form').onsubmit = async function (ev) {
      ev.preventDefault(); var pw = ev.target.pw.value; if (pw.length < 8) return nbMsg('8 caractères minimum.');
      nbBusy(1);
      var r = await sb.auth.updateUser({ password: pw });
      if (r.error) { nbBusy(0); return nbMsg(errTxt(r.error)); }
      history.replaceState(null, '', location.pathname + location.search); nbTear(afterLogin);
    };
  }
  function keyView(note) {
    nbShell('<p class="nb-t">Ton code coach</p><p class="nb-eng" style="font-size:21px;line-height:30px">' + nbEsc(note || 'Écris le code que ton coach t’a donné. Tu ne l’écris qu’une fois.') + '</p>' +
      '<form novalidate>' + nbField('Code :', 'key', 'text', 'SOMA-XXXX', 'off', 'autocapitalize="characters" required') +
      '<p class="nb-msg" role="status"></p><button class="nb-go" type="submit">' + NB_CIRCLE + '<span>Valider →</span></button></form>' +
      '<p class="nb-p"><button class="nb-a sm" type="button" data-out>Changer de compte</button></p>');
    $('#sa [data-out]').onclick = signOut;
    $('#sa form').onsubmit = async function (ev) {
      ev.preventDefault(); nbMsg(''); var k = ev.target.key.value.trim(); if (!k) return nbMsg('Écris ton code.');
      nbBusy(1);
      try { var rn = await sb.rpc('soma_key_no', { k: k }); if (rn.data) nbSetNo(rn.data); } catch (e) {}
      var r = await sb.rpc('soma_redeem', { k: k });
      if (r.error) { nbBusy(0); return nbMsg(errTxt(r.error)); }
      LS.removeItem('soma.__pendingKey'); nbTear(afterLogin);
    };
  }

  /* ─────────── 2 · après connexion : qui suis-je ? ─────────── */
  async function afterLogin() {
    cafe('Ton café coule · ton espace arrive');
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
      /* lecture seule : dans le doute (réponse impossible), on reste en lecture seule */
      try { var rr = await sb.rpc('soma_co_ro_get'); ENV.ro = rr.error ? true : !!(rr.data && rr.data.me); } catch (e) { ENV.ro = true; }
      /* bac à sable : on repart toujours de la vraie fiche */
      if (ENV.ro || LS.getItem('soma.__codirty')) { LS.removeItem('soma.coach.v1'); LS.removeItem('soma.__codirty'); }
    } else ENV = coach
      ? { uid: uid, email: SESSION.user.email, coach: true, ws: uid, cid: coach.cid, name: nm }
      : { uid: uid, email: SESSION.user.email, coach: false, ws: ath.coach_id, cid: ath.cid, name: nm };
    /* un autre compte s'était connecté sur cet appareil : on vide son cache local */
    if (LS.getItem('soma.__uid') && LS.getItem('soma.__uid') !== uid) wipeLocal();
    LS.setItem('soma.__uid', uid);
    if (!ENV.coach) { LS.setItem('soma.role', '"athlete"'); } else if (!LS.getItem('soma.role')) { LS.setItem('soma.role', '"coach"'); }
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
      if (ENV.ro) return (ENV.cids || []).some(function (c) { return p === b + 'msgs/' + c; });
      return (ENV.cids || []).some(function (c) { return p.indexOf(b + 'ov/' + c + '~') === 0 || p === b + 'msgs/' + c || p === b + 'imp/' + c; });
    }
    if (ENV.coach) return true;
    var w = 'data/users/' + ENV.ws + '/coach/';
    /* groupes et messages privés dont il est membre : la base vérifie l'appartenance */
    if (p.indexOf(w + 'ov/_gm~') === 0 || (p.indexOf(w + 'ov/_dm~') === 0 && p.slice((w + 'ov/_dm~').length).split('__').indexOf(ENV.cid) >= 0)) return true;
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
  /* requête partielle : évite de télécharger toute une collection (l'historique pèse 20 Mo).
     Les identifiants d'historique commencent par la date : trier par id = trier par date, sans ouvrir chaque ligne. */
  function Query(path, q) {
    var with_ = function (x) { return Query(path, Object.assign({}, q, x)); };
    return {
      where: function (f, op, v) { return with_({ where: (q.where || []).concat([[f, op, v]]) }); },
      orderBy: function (f, dir) { return with_({ order: [f, dir] }); },
      limit: function (n) { return with_({ limit: n }); },
      get: async function () {
        var r = sb.from('kv').select('id,data').eq('coll', path);
        (q.where || []).forEach(function (w) { if (w[1] !== '==') throw new Error('where ' + w[1]); r = r.eq('data->>' + w[0], String(w[2])); });
        if (q.order) r = r.order(q.order[0] === 'ts' && /\/hist$/.test(path) ? 'id' : 'data->' + q.order[0], { ascending: q.order[1] !== 'desc' });
        if (q.limit) r = r.limit(q.limit);
        r = await r; if (r.error) throw r.error;
        return snapColl(r.data);
      }
    };
  }
  function CollRef(path) {
    path = mapPath(path);
    return {
      id: leaf(path), path: path,
      doc: function (id) { return DocRef(path + '/' + id); },
      get: async function () { return snapColl(await readColl(path)); },
      where: function (f, op, v) { return Query(path, { where: [[f, op, v]] }); },
      orderBy: function (f, dir) { return Query(path, { order: [f, dir] }); },
      limit: function (n) { return Query(path, { limit: n }); },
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
  /* iPhone : un fichier relu depuis la mémoire du téléphone peut partir vide. On le lit d'abord en entier, puis on envoie cette copie. */
  async function solid(blob) {
    var rd = [function () { return blob.arrayBuffer(); }, function () { return new Response(blob).arrayBuffer(); }, function () { return new Promise(function (ok, no) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.onerror = function () { no(f.error); }; f.readAsArrayBuffer(blob); }); }];
    for (var i = 0; i < rd.length; i++) { try { var b = await rd[i](); if (b && b.byteLength) return new Blob([b], { type: blob.type || 'application/octet-stream' }); } catch (e) {} }
    throw new Error('fichier illisible sur cet appareil');
  }
  var ASSETS = {
    upload: async function (blob) {
      if (blob instanceof Blob && blob.size < 60e6) blob = await solid(blob);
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
        var r = await sb.rpc('soma_push_reg', { p_sub: js, p_ua: navigator.userAgent.slice(0, 140) });
        if (r.error) console.warn('push', r.error.message);
        return r.error ? 'error' : 'granted';
      },
      /* messages : le serveur choisit les destinataires autorisés */
      pushMsg: async function (msg, o) { try { var r = await sb.functions.invoke('call-push', { body: Object.assign({ msg: msg }, o || {}) }); return r.data; } catch (e) { return null; } },
      pushTest: async function (wait) { var r = await sb.functions.invoke('call-push', { body: { self: 1, wait: wait || 0, title: 'Sōma', body: 'Les notifications marchent sur cet appareil.', tag: 'soma-test', data: { test: 1 } } }); return r.data; },
      devs: async function () {
        var ep = ''; try { var g = await navigator.serviceWorker.ready; var s = await g.pushManager.getSubscription(); ep = s ? s.endpoint : ''; } catch (e) {}
        var r = await sb.from('push_subs').select('endpoint,ua,upd').eq('uid', ENV.uid).order('upd', { ascending: false }); if (r.error) throw r.error;
        return (r.data || []).map(function (x) { var u = x.ua || ''; var n = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'PC' : /Mac/.test(u) ? 'Mac' : 'Appareil'; return { k: x.endpoint.slice(-14), n: n, upd: x.upd, here: x.endpoint === ep }; });
      }
    },
    coList: async function () { var r = await sb.rpc('soma_co_list'); if (r.error) throw r.error; return r.data; },
    coInvite: async function (cid) { var r = await sb.rpc('soma_invite_co', { p_cid: cid }); if (r.error) throw r.error; return r.data; },
    coRo: async function () { var r = await sb.rpc('soma_co_ro_get'); if (r.error) throw r.error; return r.data; },
    coRoSet: async function (email, key, ro) { var r = await sb.rpc('soma_co_ro_set', { p_email: email || null, p_key: key || null, p_ro: !!ro }); if (r.error) throw r.error; },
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

  /* l'app est chiffrée sur le site : la clé vient de Supabase, uniquement pour un membre connecté */
  function hasOwn(o) { for (var k in (o || {})) return true; return false; }
  function b64(t) { var b = atob(t), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  async function gunzip(buf) {
    if (window.DecompressionStream) return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    if (!window.fflate) await new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/fflate@0.8.2/umd/index.js'; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    return new TextDecoder().decode(window.fflate.gunzipSync(new Uint8Array(buf)));
  }
  async function unlock(url) {
    var file = fetch(url).then(function (r) { if (!r.ok) throw new Error('fichier ' + r.status); return r.arrayBuffer(); });
    file.catch(function () {});
    var open = async function (k) { var u = new Uint8Array(await file), key = await crypto.subtle.importKey('raw', b64(k), 'AES-GCM', false, ['decrypt']); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, key, u.subarray(12)); };
    var k0 = LS.getItem('soma.__ak'), raw = null;
    if (k0) { try { raw = await open(k0); } catch (e) { await file; } }
    if (!raw) {
      var r = await sb.rpc('soma_app_key'); if (r.error) throw r.error;
      if (!r.data) throw new Error('ce compte n’a pas accès à l’app');
      raw = await open(r.data); try { LS.setItem('soma.__ak', r.data); } catch (e) {}
    }
    return JSON.parse(await gunzip(raw));
  }

  async function launch() {
    if (window.__somaUpd) { location.reload(); return; }
    cafe('Ton café coule · ton carnet s\'ouvre');
    try { await Promise.race([startSW(), new Promise(function (ok) { setTimeout(ok, 6000); })]); } catch (e) { console.warn('sw', e); }
    try { await loadSeed(); } catch (e) { return fatal('Chargement impossible : ' + errTxt(e)); }
    installClaude();
    window.__SOMA_ENV = ENV;
    document.documentElement.classList.add(ENV.coach ? 'soma-coach' : 'soma-ath');
    var src = $('#soma-main'), code = src.textContent;
    if (src.dataset.bin) {
      try { var P = await unlock(src.dataset.bin); code = P.main; }
      catch (e) { return fatal('Ouverture impossible : ' + errTxt(e)); }
      window.__SOMA_LIB = P.lib; if (window.__SOMA_SEED && !hasOwn(window.__SOMA_SEED.lib)) window.__SOMA_SEED.lib = P.lib;
      var cs = $('#soma-css'); if (cs) cs.textContent = P.css;
      var ms = document.createElement('script'); ms.textContent = code; document.body.appendChild(ms);
      if (P.tail) { var ts = document.createElement('script'); ts.textContent = P.tail; document.body.appendChild(ts); }
      hideShell(); return;
    }
    if (src.dataset.src) {
      /* fichier absent (mise à jour en cours) ou réseau coupé : on réessaie seul avant d'afficher une erreur */
      var bad = null;
      for (var tr = 0; tr < 6; tr++) {
        if (tr) await new Promise(function (ok) { setTimeout(ok, 1500 * tr); });
        try { code = (await Promise.all(src.dataset.src.split(',').map(function (f) { return fetch(f, { cache: tr ? 'reload' : 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f + ' ' + r.status); return r.text(); }); }))).join(''); bad = null; break; }
        catch (e) { bad = e; }
      }
      if (bad) { console.warn('soma fichiers', bad); return fatal('Mise à jour en cours ou connexion coupée. Réessaie dans une minute, tes données sont en sécurité.'); }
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
