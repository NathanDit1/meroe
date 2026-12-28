/* donnees.js : contenus de la maquette, proposition 2 (mêmes projets que la proposition 1).
   Les quatre projets, leurs textes et leurs volumes sont FICTIFS : ils servent à montrer
   comment un projet apparaît sur le site. Rien ici n'est un fait sur l'agence.

   Un volume se décrit en mètres : x vers l'est, y vers le nord, z vers le haut.
   t : 'b' boîte · 'f' tronc de pyramide (r = retrait du sommet, ou [sud, est, nord, ouest])
       'g' toit à deux pentes · 'm' monopente · 'a' arbre (r = rayon, h = hauteur)
   k : 'neuf' (défaut) · 'pierre' · 'ctx' (voisins) · 'terre' · 'vigne' ; fond : 1 pour un terrain d'arrière-plan
   as : hauteur d'assise, pour dessiner les lits de pierre
   o : baies par façade, chaque grille = [rangs, colonnes, largeur, hauteur, bas, haut]
   jour : 1 si le volume est un lanterneau ouvert sur la salle · niv : nombre de niveaux */
(function (G) {
  'use strict';

  // poteaux carrés d'une galerie
  const poteaux = (x0, x1, y, n, h) => {
    const out = [];
    for (let i = 0; i < n; i++) out.push({ t: 'b', x: x0 + (x1 - x0) * i / (n - 1) - .18, y: y - .18, w: .36, d: .36, h: h });
    return out;
  };
  // rangs de vigne
  const vigne = (n) => {
    const out = [];
    for (let i = 0; i < n; i++) out.push({ t: 'b', x: -60, y: -9 - 2.6 * i, w: 170, d: .6, h: 1.1, k: 'vigne' });
    return out;
  };
  // pyramide de Méroé : base b, pente de 3 pour 1, sommet plat de côté « plat »,
  // chapelle et pylône à l'est
  const pyramide = (x, y, b, plat) => {
    const r = (b - plat) / 2, c = y + b / 2;
    return [
      { t: 'f', x: x, y: y, w: b, d: b, h: r * 3, r: r, k: 'pierre', as: .6 },
      { t: 'b', x: x + b, y: c - 1, w: 2, d: 2, h: 2.2, k: 'pierre' },
      { t: 'f', x: x + b + 2, y: c - 1.9, w: .9, d: 1.5, h: 3.1, r: .12, k: 'pierre' },
      { t: 'f', x: x + b + 2, y: c + .4, w: .9, d: 1.5, h: 3.1, r: .12, k: 'pierre' }
    ];
  };

  const projets = [
    {
      n: '018', nom: 'Chai de la Combe', lieu: 'Gigondas', dep: '84', an: 2021,
      dept: 'Vaucluse', t2: ['Chai de', 'la Combe'], court: 'Cuverie et chai à barriques', etat: 'Livré en 2021',
      cat: 'Activité', statut: 'Livré', surf: 860,
      prog: 'Cuverie, chai à barriques et pavillon de dégustation',
      mo: 'Domaine viticole', mission: 'Mission complète',
      matiere: 'Pierre du site maçonnée, béton, toiture plantée',
      cal: 'Études 2019, chantier 2020 à 2021',
      t: [
        'Le chai s’adosse à une terrasse de vigne, à moitié enterré pour garder le vin au frais sans machine. Depuis les rangs, on ne voit qu’un long mur de pierre, incliné comme un soutènement.',
        'Un pylône, deux môles de part et d’autre de la porte, marque l’entrée de la vendange. Le raisin descend ensuite par gravité, de la cuverie au chai à barriques.'
      ],
      az: -63, el: 28,
      dos: { az: -72, el: 11, zoom: 3.1, vise: [24, -1, 3.4] }, dosLeg: 'L’entrée, entre deux môles',
      pres: { az: -122, el: 24, zoom: 1.15 }, presLeg: 'Depuis le sud-ouest, au-dessus des vignes',
      m: { sol: [-12, -27, 74, 34], coupe: ['x', 24], gens: [[13, -4.4], [14.2, -5], [39, -3.8]], v: [
        { t: 'b', x: -300, y: 13, w: 700, d: 400, h: 3.4, k: 'terre', fond: 1 },
        { t: 'f', x: 0, y: 0, w: 48, d: 13, h: 5.4, r: [.9, .9, 0, .9], k: 'pierre', as: .6, o: { S: [[1, 10, .13, .8, .6, .86]], E: [[1, 2, .13, .8, .6, .86]], W: [[1, 2, .13, .8, .6, .86]] } },
        { t: 'f', x: 18.4, y: -2.6, w: 4, d: 2.6, h: 7.4, r: [.45, .4, 0, .4], k: 'pierre', as: .6 },
        { t: 'f', x: 25.6, y: -2.6, w: 4, d: 2.6, h: 7.4, r: [.45, .4, 0, .4], k: 'pierre', as: .6 },
        { t: 'b', x: 22.4, y: -1.8, w: 3.2, d: 1.8, h: 4.8, k: 'pierre', o: { S: [[1, 1, .78, .9]] } },
        { t: 'b', x: 55, y: 1, w: 7, d: 7, h: 3.5, o: { S: [[1, 1, .82, .8]], E: [[1, 1, .82, .8]], W: [[1, 1, .5, .6]] } },
        { t: 'b', x: 48, y: 6.6, w: 7, d: .4, h: 2.2, k: 'pierre' },
        { t: 'a', x: 68, y: 5, r: 2.5, h: 7.6 }
      ].concat(vigne(7)) }
    },
    {
      n: '021', nom: 'Médiathèque du Canal', lieu: 'Briare', dep: '45', an: 2022,
      dept: 'Loiret', t2: ['Médiathèque', 'du Canal'], court: 'Médiathèque et auditorium', etat: 'Livrée en 2022',
      cat: 'Équipement', statut: 'Livré', surf: 1180,
      prog: 'Médiathèque, salle de lecture et auditorium de 90 places',
      mo: 'Communauté de communes', mission: 'Mission complète',
      matiere: 'Béton clair, charpente en épicéa, zinc',
      cal: 'Concours 2019, chantier 2021 à 2022',
      t: [
        'Au bord du canal, un volume simple et bas, à l’alignement des anciens entrepôts. Une grande salle de lecture sans poteaux occupe tout le centre.',
        'La lumière vient d’en haut : une pyramide tronquée, haute de neuf mètres, coiffe la salle et diffuse un jour égal sur les tables. Au sud, une galerie couverte longe le quai ; au nord, un patio prolonge la salle.'
      ],
      az: -60, el: 31,
      pres: { az: -104, el: 13, zoom: 1.35, vise: [15, 3, 7.6] }, presLeg: 'La galerie, côté quai',
      m: { sol: [-9, -9, 39, 31], sols: [[-400, -19, 400, -9, 'eau']], coupe: ['x', 15], gens: [[8.6, -6.6], [9.7, -7.1], [21, -6.2]], v: [
        { t: 'b', x: 0, y: 0, w: 30, d: 22, h: 6.4, o: { S: [[1, 8, .72, .62]], E: [[1, 6, .72, .62]], W: [[1, 6, .5, .5]], N: [[1, 8, .4, .4]] } },
        { t: 'f', x: 10, y: 6, z: 6.4, w: 10, d: 10, h: 9.3, r: 3.1, as: .62, jour: 1 },
        { t: 'b', x: 2, y: -4.6, z: 3.6, w: 26, d: 4.6, h: .35 },
        { t: 'a', x: -7, y: -6.2, r: 2.6, h: 8.4 }, { t: 'a', x: -14.5, y: -6.2, r: 2.4, h: 7.8 },
        { t: 'a', x: 37, y: -6.2, r: 2.5, h: 8 }, { t: 'a', x: 44.5, y: -6.2, r: 2.7, h: 8.8 }
      ].concat(poteaux(2.4, 27.6, -4.3, 6, 3.6)) }
    },
    {
      n: '026', nom: 'Îlot Verrerie', lieu: 'Givors', dep: '69', an: 2024,
      dept: 'Rhône', t2: ['Îlot', 'Verrerie'], court: '42 logements, neuf commerces', etat: 'En chantier',
      cat: 'Logement', statut: 'En chantier', surf: 3250,
      prog: '42 logements et neuf commerces sur le site d’une ancienne verrerie',
      mo: 'Bailleur social et promoteur', mission: 'Mission complète',
      matiere: 'Brique et enduit rouge, zinc noir, béton bas carbone',
      cal: 'Concours 2022, deux plots livrés en 2024, le troisième en 2027',
      t: [
        'Sur le site d’une ancienne verrerie, trois plots posés sur un socle de commerces. Leurs hauteurs varient pour laisser le soleil entrer dans la cour en hiver.',
        'Le socle reprend la trame des halles démolies : neuf travées. Au-dessus, chaque plot loge quatre appartements par étage, tous en angle. Les pignons montent d’un seul trait ; des oriels en zinc noir en sortent, tournés vers le sud.'
      ],
      az: -58, el: 31,
      pres: { az: -26, el: 9, zoom: 1.35 }, presLeg: 'Depuis la rue',
      m: { sol: [-8, -10, 52, 27], coupe: ['y', 8], gens: [[11, -3.4], [12.1, -4], [30.5, -2.9]], v: [
        { t: 'b', x: -24, y: 1, w: 15, d: 12, h: 9, k: 'ctx' },
        { t: 'b', x: 53, y: -1, w: 17, d: 13, h: 12, k: 'ctx' },
        { t: 'b', x: 6, y: 31, w: 32, d: 12, h: 7, k: 'ctx' },
        { t: 'b', x: 0, y: 0, w: 44, d: 17, h: 4.4, o: { S: [[1, 9, .8, .74]], E: [[1, 3, .7, .74]], N: [[1, 9, .5, .5]], W: [[1, 3, .6, .6]] } },
        { t: 'b', x: 0, y: 0, z: 4.4, w: 12, d: 17, h: 12.4, o: { S: [[4, 3, .5, .6]], E: [[4, 4, .45, .6]], N: [[4, 3, .4, .5]], W: [[4, 4, .4, .5]] } },
        { t: 'f', x: 0, y: 0, z: 16.8, w: 12, d: 17, h: 2.9, r: 1.4, o: { S: [[1, 3, .36, .5]], E: [[1, 4, .32, .5]] } },
        { t: 'b', x: 16, y: 3, z: 4.4, w: 12, d: 14, h: 18.6, o: { S: [[6, 3, .5, .6]], E: [[6, 3, .45, .6]], W: [[6, 3, .45, .6]], N: [[6, 3, .4, .5]] } },
        { t: 'f', x: 16, y: 3, z: 23, w: 12, d: 14, h: 2.9, r: 1.4, o: { S: [[1, 3, .36, .5]], E: [[1, 3, .32, .5]] } },
        { t: 'b', x: 32, y: 0, z: 4.4, w: 12, d: 17, h: 9.3, o: { S: [[3, 3, .5, .6]], E: [[3, 4, .45, .6]], N: [[3, 3, .4, .5]], W: [[3, 4, .4, .5]] } },
        { t: 'f', x: 32, y: 0, z: 13.7, w: 12, d: 17, h: 2.9, r: 1.4, o: { S: [[1, 3, .36, .5]], E: [[1, 4, .32, .5]] } },
        { t: 'a', x: 5, y: -6.5, r: 2.1, h: 7 }, { t: 'a', x: 17, y: -6.5, r: 2.3, h: 7.4 },
        { t: 'a', x: 29, y: -6.5, r: 2.1, h: 7 }, { t: 'a', x: 41, y: -6.5, r: 2.2, h: 7.2 }
      ] }
    },
    {
      n: '031', nom: 'Refuge de la Pierre Fendue', lieu: 'Beaufort', dep: '73', an: 2025,
      dept: 'Savoie', t2: ['Refuge de la', 'Pierre Fendue'], court: 'Refuge de quarante couchages', etat: 'Livré en 2025',
      cat: 'Équipement', statut: 'Livré', surf: 420,
      prog: 'Refuge de montagne, quarante couchages, à 2\u202f100 mètres',
      mo: 'Communauté de communes', mission: 'Concours restreint, projet lauréat, mission complète',
      matiere: 'Épicéa massif, couverture en inox, socle en pierre du site',
      cal: 'Concours 2022, chantier 2024 à 2025',
      t: [
        'À 2\u202f100 mètres d’altitude, un refuge de quarante couchages remplace un bâtiment vétuste. Ses murs montent en pente raide, comme ceux d’une pyramide, sous une peau de métal : la neige n’y tient pas, le vent glisse.',
        'La salle commune occupe le socle, face à la vallée ; les dortoirs montent sous les pans inclinés. Tout est arrivé par hélicoptère : la structure a été préfabriquée en vallée.'
      ],
      az: -56, el: 27,
      pres: { az: -40, el: 10, zoom: 1.25 }, presLeg: 'L’arrivée, par le sud-est',
      m: { sol: [-12, -12, 24, 24], coupe: ['x', 5.5], gens: [[1.8, -4.8], [9.4, -5.6]], v: [
        { t: 'b', x: 0, y: 0, w: 11, d: 11, h: 1.3, k: 'pierre', as: .43 },
        { t: 'f', x: .5, y: .5, z: 1.3, w: 10, d: 10, h: 14.1, r: 4.7, niv: 4, o: { S: [[4, 1, .16, .34, .04, .8]], E: [[3, 1, .16, .34, .06, .64]], W: [[3, 1, .16, .34, .06, .64]], N: [[2, 1, .16, .3, .06, .46]] } },
        { t: 'b', x: 3.9, y: -3, w: 3.2, d: 3, h: 2.8, k: 'pierre', as: .43, o: { S: [[1, 1, .46, .78]] } },
        { t: 'f', x: -9.5, y: 8, w: 6, d: 5, h: 2.4, r: [1.2, 1.6, 1.4, 1], k: 'terre' },
        { t: 'f', x: 15, y: -8.5, w: 4, d: 3.4, h: 1.6, r: .9, k: 'terre' },
        { t: 'f', x: 16, y: 12, w: 5, d: 6, h: 3, r: [1.4, 1.2, 1.8, 1.5], k: 'terre' },
        { t: 'f', x: -10.5, y: -9, w: 3, d: 2.6, h: 1.1, r: .7, k: 'terre' }
      ] }
    }
  ];

  // Méroé : un dessin de principe de la nécropole, pas un relevé
  const meroe = { v: [].concat(
    pyramide(-12, 7, 6, 2.4), pyramide(0, 0, 8, .8), pyramide(12, 4, 6, .7), pyramide(21, -3, 9.6, 3.6),
    pyramide(34, 2, 7, .8), pyramide(44, -4, 5, .6), pyramide(51, 3, 8.6, 2.8), pyramide(63, -1, 6.4, .7),
    pyramide(4, 16, 5, .6), pyramide(14, 19, 7.6, 3), pyramide(27, 17, 5.6, .6), pyramide(37, 20, 8, .8),
    pyramide(50, 18, 6, 2.2), pyramide(60, 14, 5, .6)
  ) };

  const actus = [
    { date: '12.2026', cat: 'Chantier', titre: 'Îlot Verrerie : le gros œuvre du troisième plot est achevé', p: '026' },
    { date: '10.2026', cat: 'Distinction', titre: 'Refuge de la Pierre Fendue : le projet reçoit [nom du prix]', p: '031' },
    { date: '03.2026', cat: 'Visite', titre: 'Portes ouvertes à la Médiathèque du Canal', p: '021' },
    { date: '01.2026', cat: 'Publication', titre: 'Le Chai de la Combe dans [nom de la revue]', p: '018' }
  ];

  /* Photographies d'illustration, sous licence Unsplash : des bâtiments réels, sans lien avec l'agence,
     à remplacer par les photographies de ses projets. Le plan masse et la coupe restent des dessins.
     f : fichier dans img/ ; u : identifiant de la photo chez Unsplash ; par : photographe ;
     r : largeur / hauteur ; pos : point gardé au recadrage ; leg : légende. */
  const PH = {
    '018': {
      une: { f: '018-1.jpg', fx: .5, fy: .55, u: '1624158188071-182a359b4347', par: 'Josue Michel', r: 1.5, leg: 'L’entrée, entre deux murs de pierre' },
      basse: { f: '018-2.jpg', u: '1784704564495-8f5e7d34ae75', par: 'Vitus Bever', r: 1.5, pos: '50% 55%', leg: 'Le pavillon de dégustation, au-dessus du mur' },
      dos: { f: '018-3.jpg', u: '1662308487878-f050ec5fa97b', par: 'Rui Alves', r: 1.5, pos: '58% 50%', leg: 'La galerie, le long des rangs' },
      pres: { f: '018-4.jpg', u: '1724088695023-ab4aca08b8dc', par: 'Pix Tresa', r: 1.5, leg: 'Le chai à barriques' }
    },
    '021': {
      une: { f: '021-1.jpg', fx: .66, fy: .55, haut: '021-4.jpg', hpos: '46% 50%', u: '1761751444572-5596dc488b51', par: 'Chamfjord', r: 2, leg: 'Le long du canal' },
      basse: { f: '021-2.jpg', u: '1760166699654-5d0e10f51994', par: 'Fer Troulik', r: 1.5, leg: 'La salle de lecture' },
      dos: { f: '021-3.jpg', u: '1752756571278-ec1cf9a7919c', par: 'Declan Sun', r: 1.5, pos: '64% 50%', leg: 'Le lanterneau, vu d’en dessous' },
      pres: { f: '021-4.jpg', u: '1625390711106-3728815ebcd9', par: 'Ricardo Gomez Angel', r: 1.235, leg: 'Le patio, béton coffré à la planche' }
    },
    '026': {
      une: { f: '026-1.jpg', fx: .7, fy: .5, haut: '026-3.jpg', hpos: '50% 100%', u: '1543071293-d91175a68672', par: 'Wiktor Karkocha', r: 1.5, pos: '50% 80%', leg: 'Les pignons sur la rue' },
      basse: { f: '026-2.jpg', u: '1572811957812-aa542143b4ab', par: 'Tanya Kukarkina', r: 1.5, leg: 'La façade sur cour' },
      dos: { f: '026-3.jpg', u: '1584779020806-97a8ab324c16', par: 'Zeeshan Wani', r: .667, pos: '50% 85%', leg: 'L’angle d’un plot' },
      pres: { f: '026-4.jpg', u: '1655975719898-8f3432eed322', par: 'Adesh Bankar', r: 1.5, leg: 'Le troisième plot, en chantier' }
    },
    '031': {
      une: { f: '031-1.jpg', fx: .78, fy: .5, haut: '031-3.jpg', hpos: '40% 100%', u: '1788201253615-f3afa3e045ce', par: 'Thomas Chizzali', r: 1.5, pos: '50% 55%', leg: 'Les pans inclinés, côté vallée' },
      basse: { f: '031-2.jpg', u: '1708819250734-a9ac5326d85d', par: 'Kirsten Frank', r: 1.5, pos: '50% 42%', leg: 'La salle commune' },
      dos: { f: '031-3.jpg', u: '1788201253609-9cc5c8d9fcde', par: 'Thomas Chizzali', r: .667, pos: '50% 78%', leg: 'Au pied de la paroi' },
      pres: { f: '031-4.jpg', u: '1788201253729-949cec32f9be', par: 'Thomas Chizzali', r: 1.5, leg: 'Les fenêtres des dortoirs' }
    }
  };
  projets.forEach((p) => { p.ph = PH[p.n] || null; });
  /* distant : false = les photos sont les fichiers du dossier img/ (téléchargés le 21.12.2026) ;
     true = elles viennent des serveurs d'Unsplash, ce qu'une page Claude ne peut pas afficher. */
  const photos = {
    distant: false, dossier: 'img/',
    meroe: {
      accueil: { f: 'meroe-1.jpg', u: '1685677821127-169deb7fb349', par: 'Jillian Amatt', r: 1.333, pos: '50% 82%', leg: 'Nécropole de Méroé, Soudan' },
      agence: { f: 'meroe-2.jpg', u: '1764685761993-4bbb0cf4ba49', par: 'Frehiwot Teklemedhin', r: 1.333, pos: '50% 60%', leg: 'Nécropole de Méroé, Soudan' }
    }
  };

  /* Les trois métiers de l'agence. court : sur l'accueil, sous le logo qui le joue ; long : sur la page Agence. */
  const metiers = [
    { nom: 'Architecture', court: 'Nous cherchons la bonne forme avec vous, puis nous la dessinons.', long: 'Vous nous dites comment vous voulez vivre ou travailler. Nous dessinons le projet et préparons le permis.', reste: '[Prestations du pôle architecture]' },
    { nom: 'Ingénierie', court: 'Nous calculons ce qui la fait tenir debout.', long: 'Un beau dessin doit pouvoir se construire. Nous étudions ce qui ne se verra plus une fois le chantier fini.', reste: '[Prestations du pôle ingénierie : structure, thermique, réseaux ?]' },
    { nom: 'Maîtrise d’œuvre', court: 'Nous suivons le chantier, de la première pierre à la remise des clés.', long: 'C’est la conduite du chantier. Nous organisons les travaux et suivons les entreprises jusqu’à la fin.', reste: '[Prestations du pôle maîtrise d’œuvre]' }
  ];
  // le chantier sur lequel s'ouvre la porte du logo, à la fin de l'accueil : un projet et une de ses photos
  const chantier = { p: '026', ph: 'pres', phrase: 'En chantier à Givors. Le troisième plot sera livré en 2027.' };

  G.MEROE = { projets: projets, actus: actus, meroe: meroe, photos: photos, metiers: metiers, chantier: chantier, choix: ['018', '031', '021', '026'] };
})(window);
