# Sōma · mise en ligne (GitHub Pages + Supabase)

Ce dossier est l'app Sōma prête à héberger. **Il ne contient aucune donnée d'athlète** : fiches, avatars, photos, documents et paiements arrivent depuis Supabase, après connexion.

| Fichier | Rôle |
|---|---|
| `index.html` | l'app (coach + athlète, téléphone + ordinateur) |
| `boot.js` | écran de connexion, clé d'accès, bascule coach/athlète, import de la sauvegarde |
| `sw.js` | sert les photos, vidéos et PDF privés depuis Supabase |
| `config.js` | **à compléter** : URL + clé anon de ton projet Supabase |
| `lib.js` | bibliothèque publique (exercices, aliments, salles) |
| `schema.sql` | tables, règles d'accès, clés d'invitation, stockage des fichiers |
| `build.py` | régénère `index.html` depuis la version Claude (`soma.html`) |

---

## 1 · Supabase (10 min)

1. Ouvre ton projet : https://supabase.com/dashboard/project/vcnkmxvbavpkvhfgmaof
2. **SQL Editor › New query** : colle tout `schema.sql`, puis **Run**.
   En bas du résultat s'affiche **TA CLÉ COACH** (`SOMA-COACH-XXXXXX`). Note-la : elle ne sert qu'une fois.
3. **Project Settings › API** (ou *Data API*) : copie la clé **anon public** (ou *publishable*) et colle-la dans `config.js` à la place de `COLLE_ICI_TA_CLE_ANON`.
4. **Authentication › Sign In / Providers › Email** : laisse *Email* activé.
   - *Confirm email* activé (recommandé) : l'athlète reçoit un lien de confirmation, puis se connecte. La clé saisie à l'inscription est utilisée automatiquement à sa 1re connexion.
5. **Authentication › URL Configuration** :
   - *Site URL* : l'adresse GitHub Pages (étape 2, ex. `https://tonpseudo.github.io/soma/`)
   - *Redirect URLs* : la même adresse.

## 2 · GitHub Pages (5 min)

1. https://github.com/new → nom `soma`, **Public** (gratuit pour Pages ; le code ne contient aucune donnée privée).
2. *uploading an existing file* → glisse **tout le contenu de ce dossier**  → *Commit*.
3. **Settings › Pages** → *Deploy from a branch* → `main` / `(root)` → *Save*.
4. Après 1 à 2 min, l'app est en ligne : `https://tonpseudo.github.io/soma/`.

## 3 · Reprendre tes données (Claude → Supabase)

1. Dans la version Claude actuelle : **Réglages › Passage Supabase › Exporter pour Supabase**. Tu obtiens `soma-export-AAAA-MM-JJ.zip` (athlètes, progs, diètes, paiements, messages, journaux, photos, vidéos, documents). Rien n'est supprimé côté Claude.
2. Ouvre la nouvelle adresse → **Créer mon accès** : ton e-mail, un mot de passe, ta **clé coach**.
3. À l'écran **Importer ta sauvegarde**, choisis le zip → *Importer*. Si l'import s'interrompt, relance-le : ce qui est déjà importé est conservé.

## 4 · Donner l'accès à un athlète

1. **Réglages › Accès & compte › Accès des athlètes** → *Créer une clé* sur sa ligne (la clé est copiée).
2. Envoie-lui l'adresse de l'app + la clé. Il fait **Créer mon accès** (e-mail, mot de passe, clé).
3. Il ne voit **que son suivi**. La clé ne marche qu'une fois. *Couper l'accès* le déconnecte de tes données.
4. Sur téléphone : Safari › Partager › **Sur l'écran d'accueil** (Android : menu › *Installer l'application*).

## 5 · Toi : coach et athlète

Un seul compte (le même e-mail sur téléphone et ordinateur). Tu bascules comme aujourd'hui : **Vue athlète** dans le menu coach, **Espace coach** dans le menu athlète. Ta fiche athlète est `valentin-clain`.

## Ce qui change hors de Claude

- Connecteurs Claude (Gmail, Calendly, Google Agenda) et IA Jarvis : indisponibles. Les calculs Sōma Algo continuent en local.
- Quota gratuit Supabase : 500 Mo de données, 1 Go de fichiers. Les vidéos d'exécution sont compressées à l'envoi ; au-delà, passe au plan Pro.

## Mettre à jour l'app

Quand `soma.html` (version Claude) évolue :
```
python3 build.py chemin/vers/soma.html
```
puis remplace `index.html` sur GitHub (le script refuse de construire s'il reste une donnée d'athlète dans le code).
