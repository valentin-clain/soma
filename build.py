#!/usr/bin/env python3
"""Construit la version GitHub Pages + Supabase à partir de soma.html (la version Claude).
   - retire toutes les données personnelles du code (fiches athlètes, avatars, documents)
   - le script principal ne démarre qu'après connexion (boot.js)
   usage : python3 build.py chemin/vers/soma.html"""
import sys, json, re, os
src = sys.argv[1] if len(sys.argv) > 1 else '../soma/soma.html'
s = open(src, encoding='utf8').read()
out = os.path.dirname(os.path.abspath(__file__))

# 1 · graine CSEED → lib publique (exercices, aliments…) + fiches chargées depuis Supabase
a = s.index("const CSEED=JSON.parse('"); i = a + len("const CSEED=JSON.parse('"); j = s.index("')", i)
seed = json.loads(s[i:j].replace("\\'", "'"))
open(os.path.join(out, 'lib.js'), 'w', encoding='utf8').write('window.__SOMA_LIB=' + json.dumps(seed['lib'], ensure_ascii=False, separators=(',', ':')) + ';\n')
s = s[:a] + "const CSEED=(window.__SOMA_SEED&&window.__SOMA_SEED.clients)?window.__SOMA_SEED:{clients:{},roster:[],lib:window.__SOMA_LIB}" + s[j + 2:]

# 2 · avatars intégrés → chargés depuis Supabase
a = s.index("const CAV="); b = s.index("};", a) + 2
s = s[:a] + "const CAV=window.__SOMA_CAV||{};" + s[b:]

# 3 · documents de départ (noms de fichiers médicaux) → Supabase
a = s.index("const CZ_DOC0="); b = s.index("};", a) + 2
s = s[:a] + "const CZ_DOC0=(window.__SOMA_SEED&&window.__SOMA_SEED.doc0)||{};" + s[b:]

# 4 · ancienne maquette de démonstration
a = s.index("const CLIENTS=["); b = s.index("];", a) + 2
s = s[:a] + "const CLIENTS=[{n:'Valentin C.',mode:'Distanciel'}];" + s[b:]

# 4b · liste des fichiers à exporter (inutile ici)
a = s.index('const CZ_PUBFILES='); b = s.index('];', a) + 2
s = s[:a] + 'const CZ_PUBFILES=[];' + s[b:]

# 5 · scripts : le principal attend la connexion
scripts = [m for m in re.finditer(r'<script>', s)]
main = max(scripts, key=lambda m: s.index('</script>', m.start()) - m.start())
s = s[:main.start()] + '<script type="text/soma" id="soma-main">' + s[main.end():]
last = [m for m in re.finditer(r'<script>', s)][-1]
s = s[:last.start()] + '<script type="text/soma" id="soma-tail">' + s[last.end():]

# 5b · le script principal est découpé en fichiers < 3 Mo (téléversement web GitHub)
a = s.index('<script type="text/soma" id="soma-main">') ; i0 = a + len('<script type="text/soma" id="soma-main">'); i1 = s.index('</script>', i0)
code = s[i0:i1]; parts = []; cut = 0
while cut < len(code):
    end = min(len(code), cut + 2_800_000)
    if end < len(code): end = code.index('\n', end) + 1
    parts.append(code[cut:end]); cut = end
names = []
for n, ptxt in enumerate(parts, 1):
    fn = 'app-%d.js' % n; names.append(fn)
    open(os.path.join(out, fn), 'w', encoding='utf8').write(ptxt)
s = s[:a] + '<script type="text/soma" id="soma-main" data-src="' + ','.join(names) + '"></script>' + s[i1 + 9:]

# 6 · en-tête : config, Supabase, connexion, PWA
head = ('<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#120a0c">'
        '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
        '<link rel="apple-touch-icon" href="icon-512.png">'
        '<script src="config.js"></script>'
        '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>'
        '<script src="lib.js"></script><script src="boot.js"></script>')
k = s.index('<script src="https://cdnjs.cloudflare.com/ajax/libs/react/')
s = s[:k] + head + s[k:]
s = re.sub(r'<meta name="claude:[^>]*>', '', s)

# 7 · contrôle : plus aucune fiche athlète dans le code
for bad in ['anita-radix', 'RADIX', 'GUILLOIS', 'Prise de sang du 18', 'prise-de-sang-2026']:
    assert bad not in s, 'donnée personnelle restante : ' + bad
open(os.path.join(out, 'index.html'), 'w', encoding='utf8').write(s)
for fn in names:
    for bad in ['anita-radix', 'RADIX', 'GUILLOIS', 'Prise de sang du 18', 'prise-de-sang-2026']:
        assert bad not in open(os.path.join(out, fn), encoding='utf8').read(), fn + ' : ' + bad
print('index.html', round(len(s) / 1e6, 2), 'Mo · lib.js', round(os.path.getsize(os.path.join(out, 'lib.js')) / 1e3), 'Ko')
