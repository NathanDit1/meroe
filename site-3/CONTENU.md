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
| `agence` | phrase d'accueil, téléphone, e-mail, adresse, délai de réponse, équipe, mentions légales |
| `poles` | les trois pôles : `court` est la phrase de l'accueil, `texte` et `detail` vont sur la page Agence |
| `types` | les trois types de projets : ils servent à trier la page Projets |
| `missions` | permis de construire, travaux, mission complète |
| `meroe` | le texte et la photo des pyramides, page Agence |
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
| `accroche` | une phrase, écrite en très grand. Une barre entre deux espaces, « / », dit où aller à la ligne sur ordinateur |
| `texte` | deux paragraphes courts |
| `couverture` | `large` pour l'ordinateur, `haute` pour le téléphone. `bande` : la hauteur de l'image montrée quand la bande est fermée, page Projets, de 0 (haut) à 100 (bas) |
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

## Les maquettes blanches

La maison, l'immeuble et le lieu ouvert au public sont des volumes en 3D dessinés pour cette proposition (`js/volumes.js`). Ils ne représentent aucun projet réel.

- Sur l'accueil et la page Agence, la même maison passe par les trois métiers : son plan se trace et ses murs montent, le vent pousse son ossature et l'acier la tient, puis une grue pose ses pierres. Les gestes sont dans `js/chantier.js`, leur ordre dans `js/metiers.js` et `js/page-agence.js`.
- Sur « Confier un projet », la maquette suit les réponses.

Le dossier `img/maquettes/` contient leurs images fixes, montrées aux visiteurs qui ont coupé les animations ou dont l'appareil n'affiche pas la 3D. On y trouve aussi :

- `metier-1`, `metier-2`, `metier-3` : les trois métiers. `nuit-maison` : la maison éclairée, en bas de l'accueil.
- `equipe-1`, `equipe-2`, `equipe-3` : trois figures qui tiennent la place des portraits. Elles disparaissent dès que `photo` est remplie dans `agence.equipe`. Portraits en 4 × 5, 900 pixels de large environ.
- `attente` : le dessin affiché dans un emplacement réservé, quand `src` est vide.

## Avant un vrai lancement

- Remplacer les quatre projets fictifs et les photos Unsplash.
- Faire relire les textes des pôles et des missions par l'agence : ils ont été écrits pour la maquette.
- Relier le formulaire « Confier un projet » à une vraie adresse : aujourd'hui, il n'envoie rien.
- Enlever la ligne `noindex, nofollow` de `index.html`.
