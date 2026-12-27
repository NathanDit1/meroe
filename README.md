# MEROE

Maquettes interactives du site de MEROE, agence d'architecture. Deux propositions à comparer.

**En ligne : https://nathandit1.github.io/meroe/**

| Dossier | Contenu |
| --- | --- |
| `index.html`, `apercus/` | Page d'entrée : le choix entre les deux propositions |
| `site/` | Proposition 1 : fond blanc, lignes fines, une photo dans le O, panneau pour essayer plusieurs animations |
| `site-2/` | Proposition 2 : une pyramide noire, une porte, on entre dans chaque projet en faisant défiler |

## Voir le site sur son ordinateur

Rien à installer ni à compiler : du HTML, du CSS et du JavaScript. Depuis ce dossier :

```bash
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000.

## Modifier

- Projets, textes et photos : `site/js/donnees.js` et `site-2/js/donnees.js`.
- Mise en page : `css/site.css` de chaque proposition.
- Chaque envoi sur la branche `main` met le site en ligne à jour, en une minute ou deux.

## À savoir

- Les projets, les textes et les coordonnées entre crochets sont fictifs.
- Les photographies viennent d'Unsplash (photographes et liens dans `donnees.js`). Elles montrent des bâtiments réels d'autres architectes et sont à remplacer par celles de l'agence avant tout vrai lancement.
- Les pages demandent aux moteurs de recherche de ne pas les référencer (`noindex`).
- Dépôt public pour l'hébergement, sans licence de réutilisation.
