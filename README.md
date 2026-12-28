# MEROE

Maquettes interactives du site de MEROE, agence d'architecture. Trois propositions à comparer.

**En ligne : https://nathandit1.github.io/meroe/**

| Dossier | Contenu |
| --- | --- |
| `index.html`, `apercus/` | Page d'entrée : le choix entre les trois propositions |
| `site/` | Proposition 1 : fond blanc, lignes fines, une photo dans le O, panneau pour essayer plusieurs animations |
| `site-2/` | Proposition 2 : une pyramide noire, une porte, on entre dans chaque projet en faisant défiler |
| `site-3/` | Proposition 3 : une maison se construit en faisant défiler et montre les trois métiers de l'agence. Projets par type, mission affichée sur chaque fiche |

## Voir le site sur son ordinateur

Rien à installer ni à compiler : du HTML, du CSS et du JavaScript. Depuis ce dossier :

```bash
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Modifier

- Projets, textes et photos : `site/js/donnees.js`, `site-2/js/donnees.js` et `site-3/js/contenu.js` (marche à suivre dans `site-3/CONTENU.md`).
- Mise en page : `css/site.css` de chaque proposition.
- Chaque envoi sur la branche `main` met le site en ligne à jour, en une minute ou deux.

## À savoir

- Les projets, les textes et les coordonnées entre crochets sont fictifs.
- Les photographies viennent d'Unsplash (photographes et liens dans les fichiers `donnees.js`). Elles montrent des bâtiments réels d'autres architectes et sont à remplacer par celles de l'agence avant tout vrai lancement.
- La maison du Haut Verger, dans la proposition 3, est une image de synthèse faite pour la maquette.
- Les pages demandent aux moteurs de recherche de ne pas les référencer (`noindex`).
- Dépôt public pour l'hébergement, sans licence de réutilisation.
