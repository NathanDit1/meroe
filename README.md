# MEROE

Maquettes interactives du site de MEROE, agence d'architecture. Un seul site, trois propositions à comparer.

**En ligne : https://nathandit1.github.io/meroe/**

| Dossier | Contenu |
| --- | --- |
| `index.html`, `apercus/` | Page d'entrée : le choix entre les trois propositions |
| `propositions.js` | Le sélecteur commun : on passe d'une proposition à l'autre en restant sur la même page |
| `site/` | Proposition 1 : les trois pierres du logo s'ouvrent sur les projets, une photo dans chacune ; panneau pour essayer plusieurs animations |
| `site-2/` | Proposition 2 : une pyramide noire, une porte, on entre dans chaque projet en faisant défiler. Le logo joue ensuite les trois métiers : il se dessine, porte ses charges, se construit pierre par pierre, puis s'ouvre sur un chantier |
| `site-3/` | Proposition 3 : une maison se construit en faisant défiler, puis la même maison, en maquette 3D, montre les trois métiers de l'agence : le plan, la structure, le chantier. Projets par type, mission affichée sur chaque fiche, demande en trois questions |

## Voir le site sur son ordinateur

Rien à installer ni à compiler : du HTML, du CSS et du JavaScript. Depuis ce dossier :

```bash
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Modifier

- Projets, textes et photos : `site/js/donnees.js`, `site-2/js/donnees.js` et `site-3/js/contenu.js` (marche à suivre dans `site-3/CONTENU.md`).
- Photos du logo de la proposition 1 : `site/img/logo/`, chacune en couleur et en noir et blanc (`-nb`). La liste est au début de `site/js/logo.js`.
- Mise en page : `css/site.css` de chaque proposition.
- Dans l'`index.html` de chaque proposition, augmenter le numéro `?v=` à chaque changement : au rechargement de la page, les navigateurs prennent alors les nouveaux fichiers.
- Chaque envoi sur la branche `main` met le site en ligne à jour, en une minute ou deux.

## À savoir

- Les projets, les textes et les coordonnées entre crochets sont fictifs.
- Les photographies viennent d'Unsplash (photographes et liens dans les fichiers `donnees.js`). Elles montrent des bâtiments réels d'autres architectes et sont à remplacer par celles de l'agence avant tout vrai lancement.
- Dans la proposition 3, la maison du Haut Verger et les maquettes blanches sont des images de synthèse faites pour ce projet.
- Les pages demandent aux moteurs de recherche de ne pas les référencer (`noindex`).
- Dépôt public pour l'hébergement, sans licence de réutilisation.
