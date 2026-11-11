# Porte_folio_v2

Portfolio de **Shoghi Sheida** — BTS SIO option SISR (My Digital School, Rennes),
en alternance à Saint-Malo Agglomération. Il sert de support aux épreuves **E5** et **E6**.

Site statique en HTML, CSS et JavaScript : aucune installation, aucune dépendance externe
(les polices sont hébergées avec le site), il fonctionne tel quel sur GitHub Pages.

## Modifier le contenu

Tout le texte est dans **`content.js`** : profil, à propos, compétences, réalisations, veille,
parcours, certifications et contact. C'est le seul fichier à modifier au quotidien.

### Mode brouillon

Les passages entre crochets `[ … ]` sont des champs encore à compléter. **Ils ne sont pas
affichés sur le site public** : une réalisation sans titre, une date ou un paragraphe à compléter
sont simplement masqués, pour que le site ait toujours l'air terminé.

Pour voir ce qu'il reste à remplir, ajoute `?brouillon=1` à l'adresse :
les champs apparaissent surlignés, avec leur nombre en bas de page. `?brouillon=0` pour en sortir.

### Apparence

Dans `content.js`, bloc `apparence` :

| Réglage | Valeurs |
|---------|---------|
| `palette` | `petrole`, `encre`, `taupe`, `prune`, `framboise`, `violet` |
| `accent` | une couleur au choix, ex. `"#7e2a63"` (remplace la palette) |
| `fond` | `particules`, `reseau`, `ondes`, `grille`, `degrade`, `aucun` |
| `avatar` | `gravure`, `crayon`, `illustration`, `pochoir`, `photo` |
| `police` | `atkinson` ou `opendyslexic` |

Chaque réglage peut être essayé sans rien modifier, par l'adresse :
`?palette=prune&fond=reseau&avatar=photo&theme=dark`.

### Réalisations, documents, vidéos

- Chaque réalisation a sa fiche : `realisation.html?id=<id>`.
- Ses documents vont dans `docs/<id>/` — voir [`docs/README.md`](docs/README.md).
- `image` : capture affichée dans la liste et en tête de fiche.
- `video` : fichier `docs/<id>/demo.mp4` (aperçu au survol, lecteur au clic) ou lien YouTube.
  Conseil : MP4 de 10 à 30 s, 720p, moins de 10 Mo.
- Épreuve E6 : indique les deux réalisations présentées dans `epreuveE6.realisations`.

### Version anglaise

Bouton **EN / FR** dans le menu, ou lien direct `…/?lang=en`.
Quand tu modifies un texte dans `content.js`, mets aussi à jour sa traduction dans `content-en.js`
(sinon le texte français s'affiche dans la version anglaise). Le rapport de stage reste en français.

## Structure

| Fichier | Rôle |
|---------|------|
| `content.js` | **Tout le contenu** en français, et l'apparence |
| `content-en.js` | Traduction anglaise du contenu |
| `i18n.js` | Choix de la langue et traduction de l'interface |
| `boot.js` | Démarrage : thème, palette, mode brouillon (chargé avant l'affichage) |
| `common.js` | Code partagé : menu, thème, langue, animations communes |
| `index.html` / `script.js` | Page d'accueil |
| `realisation.html` / `realisation.js` | Fiche détaillée d'une réalisation |
| `rapport-stage.html` | Rapport de stage (version publique, anonymisée) |
| `404.html` | Page affichée pour une adresse inconnue |
| `style.css` | Tous les styles (système de couleurs, typographie, mouvements) |
| `docs/<id>/` | Documents et productions de chaque réalisation |
| `assets/` | Portraits, polices, icône du site, image de partage |

## Ce que contient le site (attendus E5 / E6)

- Parcours de professionnalisation (expériences, formation, certifications)
- Réalisations professionnelles, en formation et en milieu professionnel, chacune avec sa fiche :
  contexte, objectifs, environnement technique, mise en œuvre, résultats, compétences, documents
- Tableau de synthèse E5 généré automatiquement (toujours cohérent avec les réalisations)
- Les deux réalisations présentées à l'épreuve E6
- Veille technologique
- Rapport de stage

## Conception

- **Direction artistique** : le fil conducteur est le signal, du son au réseau. On le retrouve
  dans le monogramme (un « S » tracé comme un câble entre deux nœuds), le fond de l'accueil
  (un réseau qui réagit, un clic lance un « ping »), l'illustration animée de la section
  À propos et les lignes de temps qui se remplissent au défilement.
- **Typographie** : Atkinson Hyperlegible Next et Mono, conçues pour la lisibilité.
- **Mouvement** : entrée en scène de l'accueil, apparitions au défilement, transitions entre
  les pages, changement de thème en cercle. Tout est désactivé si le visiteur a demandé
  « réduire les animations » dans son système.
- **Accessibilité** : contrastes AA, navigation au clavier, lien d'évitement, bouton « Aa »
  (police OpenDyslexic), thème clair / sombre, mise en page d'impression pour les fiches.
- **Vie privée** : aucune ressource externe, aucun traceur ; l'adresse e-mail n'apparaît
  jamais dans la page (elle est assemblée au clic).

## Voir le site en local

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Mettre en ligne (GitHub Pages)

Settings → Pages → *Deploy from a branch* → choisir la branche → `/ (root)`.
Le site sera disponible sur `https://shsh-cyb.github.io/Porte_folio_v2/`.
L'image d'aperçu des partages (`og:image` dans les fichiers `.html`) utilise cette adresse :
à adapter si le site est publié ailleurs.

## Licences

Polices Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono et OpenDyslexic : SIL Open Font
License (textes dans `assets/fonts/`).
