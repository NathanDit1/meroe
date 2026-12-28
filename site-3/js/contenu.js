/* contenu.js : tout ce que l'agence devra fournir ou corriger se trouve dans ce fichier.
   - Entre crochets : une information qui manque et que l'agence doit donner.
   - Les quatre projets sont FICTIFS. Les photos montrent des bâtiments réels, sans lien avec l'agence.
   - La marche à suivre pour remplacer un texte, une image ou un projet est dans CONTENU.md. */
window.CONTENU = {

  /* ---------- L'agence ---------- */
  agence: {
    nom: 'MEROE',
    activite: 'Architecture',
    logo: '',                                  // exemple : 'img/logo.svg'. Vide : le nom est écrit en lettres
    logoBlanc: '',                             // le même en blanc, pour les images. Vide : logo est utilisé partout
    phrase: 'Une seule agence dessine votre projet, étudie sa construction et suit le chantier.',
    email: '[e-mail de l’agence]',
    telephone: '[téléphone]',
    adresse: '[adresse de l’agence]',
    secteur: '[communes ou départements où l’agence travaille]',
    reponse: '[délai de réponse]',
    presse: '[e-mail pour la presse]',
    candidatures: '[e-mail pour les candidatures]',
    mentions: '[mentions légales : société, numéro d’inscription à l’Ordre, assurance]',
    equipe: [
      { nom: '[Prénom et nom]', role: '[fonction]', photo: '' },
      { nom: '[Prénom et nom]', role: '[fonction]', photo: '' },
      { nom: '[Prénom et nom]', role: '[fonction]', photo: '' }
    ],
    origine: '[Ce que ce nom veut dire pour l’agence : à écrire avec elle.]'
  },

  /* ---------- Les trois pôles, du haut vers le bas de la maison ---------- */
  poles: [
    {
      id: 'architecture', nom: 'Architecture',
      texte: 'Vous nous dites comment vous voulez vivre ou travailler. Nous dessinons le projet, nous le réglons avec vous, puis nous préparons le permis de construire.',
      detail: '[Prestations du pôle architecture]'
    },
    {
      id: 'ingenierie', nom: 'Ingénierie',
      texte: 'Un beau dessin doit pouvoir se construire. Nous étudions ce qui ne se verra plus une fois la maison finie, avant que le chantier commence.',
      detail: '[Prestations du pôle ingénierie : structure, thermique, réseaux ?]'
    },
    {
      id: 'moe', nom: 'Maîtrise d’œuvre',
      texte: 'La maîtrise d’œuvre, c’est la conduite du chantier. Nous organisons les travaux, nous suivons les entreprises et nous vérifions le résultat avec vous.',
      detail: '[Prestations du pôle maîtrise d’œuvre]'
    }
  ],

  /* ---------- Les types de projets : un projet appartient à un seul type ---------- */
  types: [
    { id: 'maisons', nom: 'Maisons individuelles', un: 'Maison individuelle', maquette: 'maison', besoin: 'Une maison', aide: 'Construire, agrandir ou transformer la vôtre.' },
    { id: 'logements', nom: 'Logement collectif', un: 'Logement collectif', maquette: 'logements', besoin: 'Des logements', aide: 'Plusieurs appartements, neufs ou dans un bâtiment existant.' },
    { id: 'public', nom: 'Établissements recevant du public', un: 'Établissement recevant du public', maquette: 'lieu', besoin: 'Un lieu ouvert au public', aide: 'Un commerce, une école, un restaurant, une salle.' }
  ],

  /* ---------- Les missions : rangs = pôles concernés [architecture, ingénierie, maîtrise d'œuvre] ----------
     La correspondance entre une mission et les pôles est une hypothèse, à confirmer par l'agence. */
  missions: {
    permis: {
      nom: 'Permis de construire', rangs: [1, 0, 0],
      fait: 'Nous avons dessiné le projet et préparé le dossier de permis de construire. Le chantier a ensuite été conduit par d’autres.',
      enCours: 'Nous dessinons le projet et préparons le dossier de permis de construire.',
      offre: 'Nous dessinons le projet et préparons le dossier de permis. Vous choisissez ensuite qui conduit les travaux.',
      pour: 'Vous avez une idée ou un terrain, et il vous faut une autorisation.'
    },
    travaux: {
      nom: 'Travaux', rangs: [0, 0, 1],
      fait: 'Les plans existaient déjà. Nous avons organisé le chantier et suivi les entreprises jusqu’à la fin des travaux.',
      enCours: 'Les plans existaient déjà. Nous organisons le chantier et suivons les entreprises jusqu’à la fin des travaux.',
      offre: 'Nous organisons le chantier et suivons les entreprises jusqu’à la fin des travaux.',
      pour: 'Vous avez déjà des plans ou un permis accordé, et il faut construire.'
    },
    complete: {
      nom: 'Mission complète', rangs: [1, 1, 1],
      fait: 'Nous avons suivi le projet de bout en bout : le dessin, le permis, les études et le chantier.',
      enCours: 'Nous suivons le projet de bout en bout : le dessin, le permis, les études, puis le chantier.',
      offre: 'Nous suivons tout, du premier rendez-vous à la remise des clés.',
      pour: 'Vous voulez une seule équipe et un seul interlocuteur.'
    }
  },

  /* ---------- Les projets, dans l'ordre où ils apparaissent ----------
     type : maisons, logements ou public · mission : permis, travaux ou complete
     couverture : large (écran d'ordinateur) et haute (téléphone) ; pos et posHaute (facultatifs) : point à garder au recadrage, '50% 50%' par défaut ;
       bande : sur la page Projets, hauteur de la tranche montrée quand la bande est fermée, de 0 (haut de l'image) à 100
     accroche : une phrase, écrite en très grand ; les barres « / » disent où aller à la ligne sur ordinateur
     medias : genre = photo, rendu, maquette ou video ; r = largeur divisée par hauteur ; src vide = emplacement réservé */
  projets: [
    {
      id: 'haut-verger', nom: 'Maison du Haut Verger', type: 'maisons', mission: 'complete', scene: true,
      lieu: 'Autun', annee: 'En projet', surface: '165\u00a0m²', fictif: true,
      accroche: 'Une base en pierre, / deux étages sous le zinc : / la maison monte en se resserrant.',
      texte: [
        'En bas, l’entrée et la cuisine sont prises dans la pierre. Au-dessus, une bibliothèque et deux chambres se partagent l’étage sous le zinc. Tout en haut, un bureau regarde les arbres.',
        'Le séjour s’étire à côté, de plain-pied et vitré sur toute sa longueur. Le soir, la maison entière se lit dans l’eau.'
      ],
      couverture: { large: 'img/haut-verger/soir.webp', petite: 'img/haut-verger/soir-p.webp', haute: 'img/haut-verger/soir-h.webp', bande: 41, alt: 'Le soir, une maison en forme de pyramide tronquée, base en pierre et étages en zinc, fenêtres allumées, se reflète dans un bassin.' },
      medias: [
        { genre: 'rendu', src: 'img/haut-verger/sejour.webp', r: 1.6, leg: 'Le séjour, ouvert sur la terrasse', alt: 'Vue de l’intérieur : une longue pièce vitrée, une table, une cheminée, la terrasse et l’eau dehors.' },
        { genre: 'video', src: 'img/haut-verger/soleil.mp4', affiche: 'img/haut-verger/soleil.webp', r: 1.6, leg: 'La course du soleil autour de la maison, du matin au soir', alt: 'Une maquette blanche de la maison ; les ombres tournent du matin au soir.' },
        { genre: 'maquette', src: 'img/haut-verger/maquette.webp', r: 1.25, leg: 'Maquette d’étude, carton et bois', alt: 'Maquette blanche de la maison posée sur un socle en bois, vue de trois quarts.' },
        { genre: 'rendu', src: 'img/haut-verger/porche.webp', r: .8, leg: 'L’entrée, entre deux murs de pierre claire', alt: 'Au crépuscule, une porte en bois entre deux murs inclinés de pierre claire.' }
      ]
    },
    {
      id: 'pierre-fendue', nom: 'Chalet de la Pierre Fendue', type: 'maisons', mission: 'complete',
      lieu: 'Beaufort', annee: 'Livré en 2025', surface: '210\u00a0m²', fictif: true,
      accroche: 'Des murs très pentus, / pour que la neige glisse / et que le vent passe.',
      texte: [
        'La maison est posée à flanc de montagne, au pied d’un rocher. Ses murs montent en pente raide sous une peau de métal : la neige n’y tient pas.',
        'En bas, une seule grande pièce s’ouvre sur la vallée. Les chambres sont au-dessus, sous les pans inclinés, avec chacune sa fenêtre dans la pente.'
      ],
      couverture: { large: 'img/031-1.webp', petite: 'img/031-1-p.webp', haute: 'img/031-3.webp', bande: 60, alt: 'Une maison aux murs de métal très inclinés, percés de lucarnes, dans un paysage de montagne.' },
      medias: [
        { genre: 'photo', src: 'img/031-2.webp', r: 1.5, leg: 'La grande pièce, face à la vallée', par: 'Kirsten Frank', alt: 'Une pièce sombre en bois, une longue table et une fenêtre sur les montagnes.' },
        { genre: 'photo', src: 'img/031-3.webp', r: .667, leg: 'Au pied du rocher', par: 'Thomas Chizzali', alt: 'La maison vue d’en bas, sous une paroi rocheuse.' },
        { genre: 'photo', src: 'img/031-4.webp', r: 1.5, leg: 'Les fenêtres des chambres', par: 'Thomas Chizzali', alt: 'Des lucarnes alignées dans une couverture en métal.' }
      ],
      par: 'Thomas Chizzali'
    },
    {
      id: 'verrerie', nom: 'Îlot Verrerie', type: 'logements', mission: 'travaux',
      lieu: 'Givors', annee: 'En chantier', surface: '42 logements', fictif: true,
      accroche: 'Quarante-deux / logements en brique autour / d’une cour plantée.',
      texte: [
        'Sur le site d’une ancienne verrerie, trois immeubles entourent une cour. Leurs hauteurs changent pour laisser entrer le soleil en hiver.',
        'Chaque appartement occupe un angle et reçoit la lumière de deux côtés. Au pied des immeubles, neuf commerces donnent sur la rue.'
      ],
      couverture: { large: 'img/026-1.webp', petite: 'img/026-1-p.webp', haute: 'img/026-3.webp', bande: 74, alt: 'Un pignon rouge percé de lucarnes noires sous un ciel pâle.' },
      medias: [
        { genre: 'photo', src: 'img/026-2.webp', r: 1.5, leg: 'La façade sur cour', par: 'Tanya Kukarkina', alt: 'Une façade en brique avec des balcons.' },
        { genre: 'photo', src: 'img/026-3.webp', r: .667, leg: 'L’angle sur la rue', par: 'Zeeshan Wani', alt: 'L’angle d’un immeuble en brique rouge.' },
        { genre: 'photo', src: 'img/026-4.webp', r: 1.5, leg: 'Le troisième immeuble, en chantier', par: 'Adesh Bankar', alt: 'Une grue au-dessus d’un immeuble en construction.' }
      ],
      par: 'Wiktor Karkocha'
    },
    {
      id: 'canal', nom: 'Médiathèque du Canal', type: 'public', mission: 'permis',
      lieu: 'Briare', annee: 'Livrée en 2022', surface: '1\u00a0180\u00a0m²', fictif: true,
      accroche: 'Une grande salle / de lecture au bord de l’eau, / éclairée par le haut.',
      texte: [
        'Le bâtiment est bas et tout en longueur, dans l’alignement des anciens entrepôts. Une galerie couverte longe le quai.',
        'Au centre, une grande salle de lecture sans poteaux. La lumière descend d’une haute verrière et se répartit sur les tables. Un patio la prolonge au nord.'
      ],
      couverture: { large: 'img/021-1.webp', petite: 'img/021-1-p.webp', haute: 'img/021-4.webp', bande: 64, alt: 'Un long bâtiment clair au bord de l’eau, à la tombée du jour.' },
      medias: [
        { genre: 'photo', src: 'img/021-2.webp', r: 1.5, leg: 'La salle de lecture', par: 'Fer Troulik', alt: 'Des rayonnages et des tables de lecture dans une grande salle.' },
        { genre: 'photo', src: 'img/021-3.webp', r: 1.5, leg: 'La verrière, vue d’en dessous', par: 'Declan Sun', alt: 'Une verrière vue d’en bas.' },
        { genre: 'photo', src: 'img/021-4.webp', r: 1.235, leg: 'Le patio', par: 'Ricardo Gomez Angel', alt: 'Un patio aux murs de béton.' },
        { genre: 'maquette', src: '', r: 1.4, leg: '[photo de maquette à fournir]' }
      ],
      par: 'Chamfjord'
    }
  ],

  /* ---------- Méroé, le lieu ---------- */
  meroe: {
    image: 'img/meroe-2.webp', petite: 'img/meroe-2-p.webp', pos: '50% 60%', alt: 'Des pyramides de pierre aux pentes raides, dans le désert, à Méroé au Soudan.', par: 'Frehiwot Teklemedhin',
    titre: 'Méroé, rang après rang.',
    texte: 'Au Soudan, les pyramides de Méroé montent par assises : des rangs de pierres posés l’un sur l’autre, en pente raide, jusqu’à un sommet presque plat. Le site reprend cette idée : trois métiers, posés l’un sur l’autre, pour un même projet.'
  },

  /* ---------- Le futur site Meroé Expertise ---------- */
  expertise: {
    nom: 'Meroé Expertise',
    lien: '',                                  // adresse du futur site. Vide : le lien reste provisoire
    titre: 'Vous voulez surtout réduire vos factures d’énergie ?',
    texte: 'La rénovation énergétique et les aides de l’État ont leur propre site : Meroé Expertise.'
  }
};
