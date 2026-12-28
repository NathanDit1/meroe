# Remplacer le contenu de la proposition 3

Presque tout se change dans un seul fichier : `js/contenu.js`. Les images vont dans `img/`.
Ce qui est entre crochets dans le site est une information à demander à l'agence.

> Le dépôt et le site sont publics. Tant que l'agence n'a pas donné son accord, n'y mettre aucun nom de client, aucun vrai projet, aucune photo reçue.

## Le logo et la charte

| Quoi | Où |
| --- | --- |
| Logo | `agence.logo`, par exemple `'img/logo.svg'`. Vide : le nom est écrit en lettres |
| Logo en blanc, pour les images sombres | `agence.logoBlanc`. Vide : le logo est inversé automatiquement |
| Couleurs et police | les premières lignes de `css/site.css` (`--encre`, `--papier`, `--gris`, `--police`) |

Les grands mots des pages comptent sur une police dont la largeur des lettres varie (Archivo). Si la charte impose une autre police, elle peut servir aux textes, et Archivo rester pour les grands mots.

## Les textes

| Bloc de `contenu.js` | Ce qu'il contient |
| --- | --- |
| `agence` | phrase d'accueil, téléphone, e-mail, adresse, secteur, équipe, mentions légales |
| `poles` | les trois pôles : architecture, ingénierie, maîtrise d'œuvre |
| `types` | les trois types de projets |
| `missions` | permis de construire, travaux, mission complète |
| `expertise` | le lien vers Meroé Expertise : remplir `lien` quand l'adresse existe |

## Un projet

Copier un bloc de la liste `projets`, puis remplir :

| Champ | Valeur |
| --- | --- |
| `id` | un mot court, sans espace ni accent : il sert d'adresse à la fiche |
| `nom`, `lieu`, `surface`, `annee` | textes libres. `annee` accepte « Livré en 2025 », « En chantier », « En projet » |
| `type` | `'maisons'`, `'logements'` ou `'public'` |
| `mission` | `'permis'`, `'travaux'` ou `'complete'` |
| `fictif` | `true` affiche « Projet fictif ». Effacer la ligne pour un vrai projet |
| `accroche`, `texte` | une phrase, puis deux paragraphes courts |
| `couverture` | `large` pour l'ordinateur, `haute` pour le téléphone, `petite` (facultative) pour les vignettes |
| `medias` | les images de la fiche, dans l'ordre d'affichage |

L'ordre de la liste est l'ordre du site. Le premier projet est celui de l'accueil : `scene: true` le relie à la maison qui se construit. Il ne peut y en avoir qu'un.

## Les images et les vidéos

Chaque média a un `genre` : `'photo'`, `'rendu'` (3D), `'maquette'` ou `'video'`. Le site écrit le bon mot sous l'image.

```js
{ genre: 'photo', src: 'img/mon-projet-1.webp', r: 1.5, leg: 'Le séjour', par: 'Nom du photographe', alt: 'Description pour les personnes qui ne voient pas l’image.' }
{ genre: 'video', src: 'img/mon-projet.mp4', affiche: 'img/mon-projet-affiche.webp', r: 1.6, leg: 'Visite du chantier', alt: '…' }
{ genre: 'maquette', src: '', r: 1.4, leg: '[photo de maquette à fournir]' }   // emplacement réservé
```

- `r` est la largeur divisée par la hauteur. Les images se rangent seules en lignes de même hauteur.
- Couverture large : 2000 pixels de large au moins, en paysage. Couverture haute : 1200 × 1800 environ, en portrait.
- Autres images : 1600 pixels de large, au format WebP ou JPEG, moins de 350 Ko.
- Vidéos : MP4, 5 à 20 secondes, moins de 6 Mo, sans son.

## Avant un vrai lancement

- Remplacer les quatre projets fictifs et les photos Unsplash.
- Faire relire les textes des pôles et des missions par l'agence : ils ont été écrits pour la maquette.
- Relier le formulaire « Confier un projet » à une vraie adresse : aujourd'hui, il n'envoie rien.
- Enlever la ligne `noindex, nofollow` de `index.html`.
