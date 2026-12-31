# Captures de projets

Déposez ici vos captures (WebP, ~1200×750, < 150 Ko), puis indiquez le chemin
dans `js/data.js`, champ `image` du projet :

```js
{ id: 'async', image: 'assets/img/projects/async.webp', /* … */ }
```

Sans `image`, une vignette avec les noms `cover.labels` s'affiche. Pour une image qui n'est pas une vraie capture,
ajoutez `mockup: true` : la mention « Maquette illustrative » apparaît sur le site.

## Photos d'illustration

Quand aucune capture n'existe, `photo: { author, url, alt }` affiche « Photo d'illustration » et crédite l'auteur.
Photos sous [licence Unsplash](https://unsplash.com/license) (usage gratuit, y compris commercial), sans étiquette IA
et mises en ligne avant les générateurs d'images grand public :

| Fichier | Auteur | Mise en ligne | Source |
| --- | --- | --- | --- |
| `omapi-photo.webp` | Maksym Kaharlytskyi | 23/09/2019 | https://unsplash.com/photos/file-cabinet-Q9y3LRuuxmg |
| `po-bot-photo.webp` | CHUTTERSNAP | 19/04/2020 | https://unsplash.com/photos/brown-cardboard-boxes-on-white-metal-rack-BNBA1h-NgdY |
| `safram-photo.webp` | James Harrison | 23/04/2020 | https://unsplash.com/photos/black-laptop-computer-turned-on-on-table-vpOeXr5wmR4 |
