# Portfolio — Safidy Herimampianina

Portfolio personnel de **Safidy Herimampianina**, Développeur Full Stack Senior.
Site statique en **HTML, CSS et JavaScript natif** : aucun framework, aucune dépendance.
Conçu pour être publié sur **GitHub Pages** tel quel. Un script de pré-rendu (`node tools/prerender.mjs`)
écrit le contenu en dur dans le HTML pour le référencement : à relancer après chaque modification (voir plus bas).

Direction artistique : fond ardoise et accent turquoise, accueil en photo teintée, menu plein écran, titres en dégradé,
frises centrales pour la formation et l'expérience, mur de réalisations turquoise. Style inspiré du modèle ComeOut
(thème payant) et entièrement réécrit : aucun fichier, image ou texte du modèle n'est utilisé.

## Arborescence

```
index.html              La page française (structure, balises SEO ; contenu pré-rendu entre <!--pre--> et <!--/pre-->)
en.html                 La page anglaise — générée, ne pas modifier
projets/<id>/           Une page par étude de cas, en français — générées
projects/<id>/          Les mêmes pages, en anglais — générées
services/<slug>/        Une page par service, en français et en anglais — générées
tools/prerender.mjs     Pré-rendu : contenu en dur, en.html, pages projets, données structurées, sitemap.xml
tools/cv.mjs            CV en PDF (français et anglais), à partir de js/data.js
tools/shared.mjs        Outils communs aux deux scripts (lecture de js/data.js, Chrome)
404.html                Page « introuvable » servie automatiquement par GitHub Pages
css/style.css           Tout le style : couleurs, composants, responsive, réduction des animations
js/data.js              ← TOUT le contenu modifiable : CV (FR/EN), clés EmailJS, textes d'interface
js/script.js            Toute la logique (aucune modification nécessaire)
assets/
  fonts/                Open Sans (licence OFL)
  img/                  Logo, portrait, icône iPhone, image de partage, captures de projets
  CV_Safidy_Herimampianina.pdf, CV_Safidy_Herimampianina_EN.pdf   CV générés par tools/cv.mjs
favicon.svg, robots.txt, sitemap.xml, site.webmanifest
.nojekyll               Indique à GitHub Pages de publier les fichiers tels quels
```

## Voir le site en local

Double-cliquez sur **`index.html`** : le site s'ouvre directement dans le navigateur, aucun serveur n'est nécessaire.

## Modifier le contenu

Tout est dans **`js/data.js`**. Chaque texte traduit s'écrit `{ fr: '…', en: '…' }`.
Après une modification, rechargez simplement la page, puis lancez `node tools/prerender.mjs` avant de publier.

| Pour…                          | Modifier                                   |
| ------------------------------ | ------------------------------------------ |
| Coordonnées, accroche, photo   | `profile`                                  |
| LinkedIn / GitHub              | `profile.socials` (un `href` vide = masqué) |
| Chiffres clés                  | `stats`                                    |
| Compétences / points forts     | `skillCategories`, `strengths`             |
| Projets (études de cas)        | `projects`                                 |
| Expériences et missions        | `experiences`                              |
| Pages de services              | `services`                                 |
| Formation                      | `education`                                |
| Étapes « Ma façon de travailler » | `processSteps`                          |
| Questions fréquentes           | `faq`                                      |
| Référencement (liens sociaux, employeur, adresses des pages) | `seo`        |
| Boutons, titres de section…    | `UI_STRINGS` (en bas du fichier)           |

- **Photos** : `assets/img/portrait-dark.webp` (« À propos », avec ses versions -560 et -720) et `assets/img/hero.webp`
  (accueil, en noir et blanc : la couleur vient de `.hero` dans `css/style.css`).
- **Logo** : `assets/img/logo-s.svg` (le « S » seul, couleur héritée) ; `favicon.svg` (icône carrée) ;
  `assets/img/apple-touch-icon.png` (icône iPhone). Le même tracé est intégré dans `index.html` (barre de navigation et preloader).
- **Image de partage** (réseaux sociaux) : `assets/img/og-image.jpg` (1200×630).
- **CV** : généré à partir de `js/data.js` par `node tools/cv.mjs` (voir « CV » plus bas) ;
  chaque version du site propose le CV de sa langue.
- **Captures de projets** : voir `assets/img/projects/README.md`. Sans image, une vignette avec les noms `cover.labels` s'affiche. `mockup: true` ajoute la mention « Maquette illustrative ».
- **Logos** : champ `icon` = slug [Simple Icons](https://simpleicons.org) (ex. `springboot`). Sans slug, une puce s’affiche.

## Formulaire de contact (EmailJS)

1. Créez un compte gratuit sur [emailjs.com](https://www.emailjs.com).
2. **Email Services → Add New Service → Gmail** : connectez votre boîte Gmail, puis notez le **Service ID**.
3. **Email Templates → Create New Template**, puis remplissez :
   - **Subject** : `[Portfolio] {{subject}}`
   - **Content** : `Nom : {{from_name}}`, `Email : {{reply_to}}`, `Sujet : {{subject}}`, puis `{{message}}`
   - **To Email** : votre adresse · **From Name** : `{{from_name}} (portfolio)` · **Reply To** : `{{reply_to}}`

   « Reply To » permet de répondre au visiteur directement depuis Gmail. Enregistrez et notez le **Template ID**.
4. **Account → General** : copiez la **Public Key**.
5. Renseignez le bloc `EMAILJS` dans `js/data.js` :

   ```js
   const EMAILJS = {
     serviceId: 'service_xxx',
     templateId: 'template_xxx',
     publicKey: 'xxxxxxxx',
   };
   ```

6. **Account → Security → Domains** : autorisez seulement `https://safidyherimampianina.github.io`.

La clé publique EmailJS est prévue pour être visible côté navigateur. Tant que la configuration est vide,
le formulaire valide les champs puis propose d'écrire directement par email. Contre le spam : un champ piège
(honeypot), aucun envoi depuis un navigateur automatisé et au plus un message toutes les 10 secondes.
Pour tester en local, ouvrez le site via un petit serveur (`python3 -m http.server`) plutôt qu'en double-cliquant
sur `index.html`, et autorisez aussi cette adresse locale dans **Domains** le temps du test.

## Fonctionnalités

- Écran de chargement (< 1 s), accueil avec photo teintée et parallaxe, en-tête fixe après défilement
- Menu plein écran, apparitions au défilement, frises formation et expérience (détails dépliables)
- Barres de compétences : la longueur représente les années de pratique, calculées depuis `experiences` et `projects`
- Compétences et réalisations filtrables, « Voir plus » au-delà de six projets, fenêtre d'étude de cas
- Résultats des projets en défilement automatique (en pause au survol et au clavier)
- Palette de commandes **Ctrl/⌘ + K** : navigation, langue, CV, copie de l'email
- Bilingue : `index.html` en français, `en.html` en anglais ; le bouton FR / EN change la langue sans recharger
  (l'accueil retient le choix, `?lang=en` ou `?lang=fr` force une langue)
- Une page par étude de cas (`projets/<id>/`, `projects/<id>/`) ; sur l'accueil, un clic ouvre l'étude dans une fenêtre
- Accessibilité : HTML sémantique, lien d'évitement, focus visibles, piège à focus dans les dialogues,
  `aria-*` sur les contrôles, `prefers-reduced-motion` respecté (toutes les animations se coupent)
- Contenu lisible sans JavaScript pour les éléments statiques ; un message de contact s'affiche en `<noscript>`

## Déploiement sur GitHub Pages

1. Créez un dépôt sur GitHub et poussez-y le contenu de ce dossier (à la racine du dépôt) :

   ```bash
   git add .
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/<utilisateur>/<depot>.git
   git push -u origin main
   ```

2. Sur GitHub : **Settings → Pages → Build and deployment**
   - Source : **Deploy from a branch**
   - Branch : **main**, dossier **/ (root)** → **Save**
3. Après une minute, le site est en ligne sur `https://<utilisateur>.github.io/<depot>/`
   (ou `https://<utilisateur>.github.io/` si le dépôt s'appelle `<utilisateur>.github.io`).
   Tous les chemins sont relatifs : le site fonctionne dans les deux cas.

## CV

```bash
node tools/cv.mjs
```

Écrit `assets/CV_Safidy_Herimampianina.pdf` (français) et `assets/CV_Safidy_Herimampianina_EN.pdf` (anglais),
au format A4, à partir de `js/data.js` : accroche et profil (bloc `cv`), compétences, expériences et missions,
formation, langues et centres d'intérêt. Chaque mission reprend le « Résultat » de l'étude de cas du même client.
Relancez-le quand ces données changent.

Le CV est conçu pour les logiciels de tri de candidatures (ATS) : une seule colonne, du vrai texte, des titres de
section classiques, des polices intégrées et des liens cliquables (email, LinkedIn, portfolio, études de cas).

## Référencement (SEO)

Après chaque modification de `js/data.js` ou de `index.html`, avant de publier :

```bash
node tools/prerender.mjs
```

Le script (Node 18+ et Google Chrome, sans aucune dépendance à installer) ouvre la page dans Chrome sans fenêtre et :

- écrit en dur dans `index.html` tout le contenu affiché par `js/script.js` (projets, expériences, compétences, FAQ…),
  pour que Google, Bing et les robots qui n'exécutent pas JavaScript lisent toute la page ;
- génère `en.html`, la page anglaise complète ;
- génère une page par étude de cas et par service, en français et en anglais ;
- met à jour les balises `<head>`, les données structurées (Person, ProfilePage, FAQPage, BreadcrumbList) et `sitemap.xml`.

Il n'écrit que les fichiers dont le contenu change et ne touche pas aux dates des autres. Le titre et la description
de chaque langue sont `meta.title` / `meta.description` dans `UI_STRINGS` (`js/data.js`).
Chrome ailleurs que dans `/Applications` : `CHROME=/chemin/vers/chrome node tools/prerender.mjs`.

Après publication : dans Google Search Console, soumettez `sitemap.xml` et demandez l'indexation des nouvelles pages.

## Dépendances externes (CDN)

- Polices Google Fonts : Poppins, Inter, Roboto Mono
- [Lenis](https://github.com/darkroomengineering/lenis) 1.3 (défilement fluide, chargé en différé et seulement à la souris : le site fonctionne sans)
- Logos [Simple Icons](https://simpleicons.org) (CC0) embarqués dans `js/icons.js` ; un logo absent de ce fichier est chargé depuis jsDelivr
- [EmailJS](https://www.emailjs.com) 4, chargé uniquement à l'envoi du formulaire
