/* site.js : la maquette, proposition 2 « Le seuil ». Une seule page, plusieurs vues ; l'adresse (#projets, #p021…)
   dit laquelle. Les contenus viennent de donnees.js, les dessins de dessin.js, le mouvement des portes de porte.js,
   les métiers joués par le logo de signe.js. */
(() => {
  'use strict';
  const D = window.MEROE, X = window.DESSIN, O = window.PORTE, S = window.SIGNE, root = document.documentElement;
  const { clamp, mix, lisse, sort } = O.outils;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const pages = $('#pages'), tete = $('.tete'), pied = $('.pied');
  const parN = {};
  D.projets.forEach((p) => { parN[p.n] = p; });
  const CHOIX = D.choix.map((n) => parN[n]);
  const apres = (p) => CHOIX[(CHOIX.indexOf(p) + 1) % CHOIX.length];
  const m2 = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0m²';
  const lieu = (p) => p.lieu + ', ' + p.dept;
  const lu = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const garde = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* sans mémoire, le site marche pareil */ } };

  /* ---------- Mouvement : activé, sauf préférence du visiteur ou bouton du pied de page ---------- */
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let coupe = lu('meroe2-calme') === '1';
  const bouge = () => !(mq.matches || coupe);

  /* ---------- Images ---------- */
  let couleur = false;
  const fichier = (f, c) => 'img/' + (c ? '' : 'nb/') + f;
  // o.plein : l'image remplit l'écran (une autre photo peut servir aux écrans en hauteur) ; o.tot : à charger tout de suite
  function image(ph, o) {
    o = o || {};
    const st = (ph.pos ? '--pos:' + ph.pos + ';' : '') + (o.plein && ph.haut ? '--hpos:' + (ph.hpos || '50% 50%') + ';' : '');
    return '<picture>' + (o.plein && ph.haut ? '<source media="(max-aspect-ratio:4/5)" srcset="' + fichier(ph.haut) + '">' : '')
      + '<img class="vue' + (o.plein && ph.haut ? ' a-haut' : '') + '" src="' + fichier(ph.f) + '" alt="' + (o.alt || '') + '" decoding="async"' + (o.tot ? ' fetchpriority="high"' : o.paresse === false ? '' : ' loading="lazy"') + (st ? ' style="' + st + '"' : '') + '></picture>';
  }

  /* ---------- Pièces communes ---------- */
  const plaque = (p) => '<p class="plaque"><span>' + p.nom + '</span><a href="#p' + p.n + '" data-plaque="' + p.n + '">Voir le projet</a></p>';
  const titre2 = (p) => '<span>' + p.t2[0] + '</span> <span>' + p.t2[1] + '</span>';
  const lignes = (t) => t.map((l) => '<span><i>' + l + '</i></span>').join(' ');      // chaque ligne monte de sous son bord
  // un projet dans la suite de passages : la masse noire qui l'annonce, puis la salle, son image
  const etape = (p, i, haut, titre) => '<div class="etape" data-i="' + i + '" data-n="' + p.n + '" data-fx="' + p.ph.une.fx + '" data-fy="' + p.ph.une.fy + '"><div class="masse">' + haut
    + '<div class="texte">' + (titre ? '<h2 class="carte-titre"><a href="#p' + p.n + '">' + lignes(p.t2) + '</a></h2>' : '')
    + '<p class="carte-g">' + (titre ? '' : '<span>' + p.nom + '</span> ') + '<span>' + lieu(p) + '</span> <span>' + p.etat + '</span></p><p class="carte-d"><span>' + p.court + '</span> <span>' + m2(p.surf) + '</span></p></div></div>'
    + '<a class="salle" href="#p' + p.n + '" aria-label="' + p.nom + ', ' + lieu(p) + '. Voir le projet">' + image(p.ph.une, { plein: true, tot: i === 0, paresse: false }) + '</a></div>';
  // la même chose sans mouvement
  const carteFixe = (p, chapeau) => '<a class="fixe-carte" href="#p' + p.n + '"><span class="carte-titre">' + titre2(p) + '</span><span class="carte-g">' + (chapeau ? chapeau + '<br>' : '') + lieu(p) + '<br>' + p.etat + '</span><span class="carte-d">' + p.court + '<br>' + m2(p.surf) + '</span><span class="ouv">' + image(p.ph.une) + '</span></a>';
  const baie = (p) => '<a class="baie" href="#p' + p.n + '"><span class="ouv">' + image(Object.assign({}, p.ph.une, { pos: p.ph.une.fx * 100 + '% 50%' }), { paresse: false }) + '</span><span class="baie-nom">' + p.nom + '</span><span class="baie-lieu">' + lieu(p) + '<br>' + p.etat + '</span></a>';
  const nouvelle = (a) => { const p = parN[a.p]; return '<li><a class="ligne" href="#p' + a.p + '"><span class="l-date">' + a.date + '</span><span class="l-titre">' + a.titre + '</span><span class="l-cat">' + a.cat + '</span><span class="ouv" aria-hidden="true">' + image(p.ph.basse) + '</span></a></li>'; };
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const ACTUS = D.actus.map((a) => { const m = a.date.split('.'); return Object.assign({}, a, { date: MOIS[+m[0] - 1].replace(/^./, (c) => c.toUpperCase()) + ' ' + m[1] }); });
  const mots = (t) => t.split(' ').map((w) => '<span class="mot">' + w + '</span>').join(' ');

  /* ---------- Accueil ---------- */
  const MEROE2 = '<img class="vue" src="' + fichier('meroe-2.jpg') + '" alt="La nécropole de Méroé, au Soudan : des pyramides étroites, dont une grande, sombre, au sommet coupé, avec une petite porte à son pied" decoding="async">';
  const metier = (m, k, fixe) => '<div class="baie"><canvas data-k="' + (k + 1) + '" aria-hidden="true"></canvas><h3 class="baie-nom">' + m.nom + '</h3><p class="baie-lieu">' + (fixe ? m.court : m.long + '<br>' + m.reste) + '</p></div>';
  function vAccueil(el) {
    const nom = '<p class="nom" aria-hidden="true"><span>' + 'MEROE'.split('').map((l) => '<b>' + l + '</b>').join('') + '</span></p>';
    const ch = parN[D.chantier.p], ph = ch.ph[D.chantier.ph], t1 = 'À Méroé, au Soudan, les pyramides sont étroites et raides. Beaucoup ont perdu leur sommet. Au pied de chacune s’ouvre une petite porte.';
    const dit = (cls, t, p) => '<div class="f-m ' + cls + '"><h2>' + lignes([t]) + '</h2><p>' + p + '</p></div>';
    el.innerHTML = '<h1 class="sr">MEROE, agence d’architecture</h1>' + (bouge() ? `
<section class="enfilade accueil" data-ton="noir" aria-label="Projets choisis">
<div class="scene">
<div class="fond">${nom}<p class="bas-g">Agence d’architecture</p><p class="bas-d">Défiler pour entrer</p></div>
${CHOIX.map((p, i) => etape(p, i, i ? plaque(CHOIX[i - 1]) : nom, i > 0)).join('')}
<div class="etape jour" data-i="${CHOIX.length}" data-fx=".87" data-fy=".53" data-plein="1"><div class="masse">${plaque(CHOIX[CHOIX.length - 1])}<div class="texte"><h2 class="carte-titre"><a href="#projets">${lignes(['Tous les', 'projets'])}</a></h2></div></div><div class="salle brume meroe" aria-hidden="true">${MEROE2}</div></div>
</div>
</section>
<section class="forme" data-ton="noir" aria-label="De Méroé au chantier : le logo et nos trois métiers">
<div class="f-scene">
<div class="f-photo brume meroe">${MEROE2}</div>
<canvas class="f-dessin" aria-hidden="true"></canvas>
<a class="f-chantier brume ferme" href="#p${ch.n}" data-fx=".5" data-fy=".8" aria-label="${ch.nom}, en chantier. Voir le projet">${image(ph, { paresse: false })}</a>
<div class="f-textes"><p class="grand t1">${t1}</p><p class="grand t2">Nous en gardons deux formes, la masse et la porte.</p>${D.metiers.map((m, k) => dit('m' + (k + 1), m.nom, m.court)).join('')}</div>
<div class="f-m t3"><h2><a href="#p${ch.n}">${lignes(ch.t2)}</a></h2><p>${D.chantier.phrase}<br><a class="lien" href="#p${ch.n}">Voir le chantier</a></p></div>
<p class="f-credit">Nécropole de Méroé, photo Frehiwot Teklemedhin</p>
</div>
</section>` : `
<section class="accueil fixe" data-ton="noir"><div class="scene"><div class="fond">${nom}<p class="bas-g">Agence d’architecture</p></div><div class="masse">${nom}</div><a class="salle" href="#p${CHOIX[0].n}" aria-label="${CHOIX[0].nom}. Voir le projet">${image(CHOIX[0].ph.une, { plein: true, tot: true })}</a></div></section>
<section data-ton="blanc" class="fixe-suite" aria-label="Projets choisis">${CHOIX.map((p) => carteFixe(p) + '<a class="fixe-photo" href="#p' + p.n + '" tabindex="-1" aria-hidden="true">' + image(p.ph.une, { plein: true }) + '</a>').join('')}</section>
<section class="f-scene" data-ton="noir"><div class="f-photo brume meroe">${MEROE2}</div><div class="f-textes"><p class="grand">${t1}</p></div><p class="f-credit">Nécropole de Méroé, photo Frehiwot Teklemedhin</p></section>
<section class="facade-sec claire" data-ton="noir"><h2 class="titre-sec">Trois métiers</h2><div class="facade trois metiers">${D.metiers.map((m, k) => metier(m, k, true)).join('')}</div></section>
<section class="chantier-fixe" data-ton="noir"><h2 class="titre-sec"><a href="#p${ch.n}">${ch.nom}</a></h2><p>${D.chantier.phrase}<br><a class="lien" href="#p${ch.n}">Voir le chantier</a></p><a class="fixe-photo" href="#p${ch.n}" tabindex="-1" aria-hidden="true">${image(ph)}</a></section>`);
    const vie = [];
    const enf = $('.enfilade', el), scene = $('.accueil .scene', el);
    if (enf) {
      const st = O.Passages(enf, { debut: 1, ton: tonScene, mesure: placeNom, suit: enseigne });
      vie.push(st); el._scene = st; st.dans = enf;
      const f = S.scene($('.forme', el), { bouge: true, suit: (v) => { if ($('.forme', el).getBoundingClientRect().top < 1) enseigne(v); } });
      vie.push(f); el._forme = f;
      // la souris devant la porte de la pyramide : elle s'entrouvre
      scene.addEventListener('pointermove', (ev) => {
        if (!fin.matches) return;
        const W = scene.clientWidth, H = scene.clientHeight, d = Math.hypot((ev.clientX - W / 2) / (.3 * H), (ev.clientY - .9 * H) / (.5 * H));
        st.vise(clamp((ev.clientX - W / 2) / (.3 * H), -1, 1), clamp(1.5 - d, 0, 1));
      }, { passive: true });
      scene.addEventListener('pointerleave', () => st.vise(0, 0));
    } else {
      vie.push({ mesure() {
        const g = O.mesures(scene.clientWidth, scene.clientHeight);
        O.legendes(g, scene);
        placeNom(g, scene);
        $('.masse', scene).style.clipPath = O.trapeze(g.W / 2, g.H, g.yb, g.yh, O.PENTE);
        $('.salle', scene).style.clipPath = O.trapeze(g.W / 2, g.H, g.by, g.hy, O.JAMBAGE);
        const v = $('.salle .vue', scene), k = 1.06 * Math.max(g.hy / g.H, 2 * g.by / g.W);
        v.style.transformOrigin = '50% 100%'; v.style.transform = 'scale(' + k + ')';
      } });
      vie.push(S.trio($('.facade-sec', el), { bouge: false, encre: '#000' }));
    }
    return vie;
  }
  // le logo du menu imite la porte de la page : fermé sur la pyramide, grand ouvert sur une photo
  const traceLogo = $('.enseigne path');
  let ouvert = -1;
  function enseigne(v) {
    v = Math.round(v * 40) / 40;
    if (v === ouvert) return;
    ouvert = v;
    const m = (a, b) => mix(a, b, v).toFixed(2), y = m(15.8, 9.4);
    traceLogo.setAttribute('d', 'M0 24L8 0L12 0L20 24ZM' + m(7.1, 3.9) + ' 24L' + m(12.9, 16.1) + ' 24L' + m(11.9, 14.3) + ' ' + y + 'L' + m(8.1, 5.7) + ' ' + y + 'Z');
  }
  // le nom, à la même place dans le blanc et dans le noir : il s'inverse au passage de la pyramide
  function placeNom(g, scene) {
    const mes = $('.nom', scene);
    scene.style.setProperty('--nom-t', '100px');
    const l = largeurTexte(mes) || 415;
    const t = Math.min((g.W * (g.haut ? .93 : .955)) / l * 100, g.H * .5);
    const cap = .76 * t, haut = g.H - g.yh;
    scene.style.setProperty('--nom-t', t.toFixed(1) + 'px');
    const y = Math.round(g.haut ? haut + g.yh * .06 : Math.min(haut + g.yh * .085, g.H - g.hy - cap - g.H * .06));
    scene.style.setProperty('--nom-y', y + 'px');
    // sur un écran étroit, la légende du premier projet se met sous le nom s'il y a la place avant la porte, sinon au-dessus
    const vide = g.H - g.hc - y - cap, e0 = $('.etape', scene);
    if (e0) e0.style.setProperty('--leg-y', Math.round(vide > 130 ? y + cap + vide / 2 - 36 : Math.min(.21 * g.H, y - 100)) + 'px');
  }
  function largeurTexte(el) { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; }

  /* ---------- Projets : une façade de portes, puis la liste ---------- */
  function vProjets(el) {
    const L = D.projets.slice().sort((a, b) => b.an - a.an);
    el.innerHTML = `
<section class="facade-sec noire" data-ton="blanc"><h1 class="titre-page">Projets</h1><div class="facade">${L.map(baie).join('')}</div></section>
<section class="registre" data-ton="noir"><h2 class="titre-sec">En liste</h2>
<table><thead><tr><th scope="col">Projet</th><th scope="col">Programme</th><th scope="col">Lieu</th><th scope="col">Surface</th><th scope="col">État</th></tr></thead><tbody>
${L.map((p) => '<tr><th scope="row"><a href="#p' + p.n + '">' + p.nom + '</a></th><td>' + p.court + '</td><td>' + lieu(p) + '</td><td>' + m2(p.surf) + '</td><td>' + p.etat + '</td></tr>').join('')}
</tbody></table></section>`;
    return [];
  }

  /* ---------- Un projet ---------- */
  function vProjet(el, route) {
    const p = parN[route.slice(1)], s = apres(p), h = p.ph;
    const fig = (ph, cls) => '<figure class="' + cls + '"><span class="im' + (ph.r < 1 ? ' debout' : '') + '" style="--r:' + ph.r + '">' + image(Object.assign({}, ph, { pos: null }), { alt: ph.leg }) + '</span><figcaption>' + ph.leg + '</figcaption></figure>';
    const dd = (t, v) => '<div><dt>' + t + '</dt><dd>' + v + '</dd></div>';
    const noms = Array.from(new Set([h.une, h.basse, h.dos, h.pres].map((x) => x.par)));
    el.innerHTML = `
<article class="projet">
<div class="p-ouverture">
<div class="une" data-ton="blanc">${image(h.une, { plein: true, tot: true, alt: h.une.leg })}</div>
<div class="p-masse noire" data-ton="blanc">
<header class="p-tete"><h1 class="p-titre">${titre2(p)}</h1><p>${lieu(p)}. ${p.etat}.</p></header>
<div class="p-corps"><div class="p-texte"><p class="moyen">${p.t[0]}</p><p>${p.t[1]}</p></div>
<dl class="fiche">${dd('Programme', p.prog)}${dd('Surface', m2(p.surf))}${dd('Maîtrise d’ouvrage', p.mo)}${dd('Mission', p.mission)}${dd('Matière', p.matiere)}${dd('Calendrier', p.cal)}</dl></div>
</div>
</div>
<section class="p-vues noire" data-ton="blanc" aria-label="Photographies">
<p class="p-couleur"><button class="lien" type="button" data-couleur aria-pressed="${couleur}">${couleur ? 'Revenir au noir et blanc' : 'Voir les photos en couleur'}</button></p>
${fig(h.basse, 'pleine')}
<div class="paire">${fig(h.dos, 'grande')}${fig(h.pres, 'petite')}</div>
</section>
<section class="p-dessins" data-ton="noir" aria-label="Dessins">
<figure class="d-masse">${X.vue(p.m, { az: -90, el: 90, ratio: 1, plan: true, marge: .2, alt: 'Plan masse' })}<figcaption>Plan masse</figcaption></figure>
<figure class="d-coupe">${X.coupe(p.m, { ratio: 16 / 9, alt: 'Coupe' })}<figcaption>Coupe</figcaption></figure>
<p class="p-credits">Dessins de principe. Photographies d’illustration : ${noms.join(', ')} (Unsplash), à remplacer par celles de l’agence.</p>
</section>
${bouge() ? '<section class="enfilade suite" data-ton="noir" aria-label="Projet suivant"><div class="scene">' + etape(s, 0, '<p class="plaque"><span>Projet suivant</span><a href="#p' + s.n + '">' + s.nom + '</a></p>', true) + '</div></section>' : '<section data-ton="blanc">' + carteFixe(s, 'Projet suivant') + '</section>'}
</article>`;
    const enf = $('.enfilade', el), vie = [];
    if (enf) {
      const st = O.Passages(enf, { debut: 0, ton: (t) => { if (t && st.dansScene()) tonScene(t); }, fin: () => { va('p' + s.n, reprend(st.image(0))); } });
      st.dans = enf; el._scene = st; vie.push(st);
    }
    return vie;
  }

  /* ---------- Agence ---------- */
  function vAgence(el) {
    el.innerHTML = `
<section class="credo" data-ton="noir"><div class="credo-scene"><h1 class="sr">Agence</h1><p class="tres-grand allume">${mots('Un volume net, une matière, une lumière. MEROE construit peu de formes et les tient jusqu’au bout.')}</p><p class="note">Texte provisoire, à écrire avec l’agence.</p></div></section>
<section class="facade-sec noire" data-ton="blanc"><h2 class="titre-sec">Trois métiers, un même projet</h2><div class="facade trois metiers">${D.metiers.map((m, k) => metier(m, k)).join('')}</div></section>
<section class="equipe" data-ton="noir"><h2 class="titre-sec">L’équipe</h2><ul class="lignes">${['[Fonction]', '[Fonction]', '[Fonction]', '[Fonction]'].map((f) => '<li><span class="ligne"><span class="l-date">[Depuis l’année]</span><span class="l-titre">[Prénom Nom]</span><span class="l-cat">' + f + '</span></span></li>').join('')}</ul></section>`;
    const sec = $('.credo', el), ms = $$('.mot', el);
    return [S.trio($('.facade-sec', el), { bouge: bouge() }), { mesure() { this.defile(); }, defile() {
      const r = sec.getBoundingClientRect(), t = bouge() ? clamp(-r.top / Math.max(1, r.height - window.innerHeight) * 1.15 + .12, 0, 1) : 1;
      ms.forEach((m, i) => { m.classList.toggle('on', i / ms.length < t); });
    } }];
  }

  /* ---------- Journal, contact ---------- */
  function vJournal(el) {
    el.innerHTML = `<section class="journal page" data-ton="noir"><h1 class="titre-page">Journal</h1><ul class="lignes">${ACTUS.map(nouvelle).join('')}</ul><p class="note">Nouvelles fictives, pour la maquette.</p></section>`;
    return [];
  }
  function vContact(el) {
    el.innerHTML = `
<section class="contact noire" data-ton="blanc"><h1 class="titre-page">Entrez.</h1>
<div class="c-porte"><div class="c-corps">
<div><h2>Confier un projet</h2><p>[projets@agence.fr]<br>[01 00 00 00 00]</p></div>
<div><h2>Écrire un article</h2><p>[presse@agence.fr]</p></div>
<div><h2>Rejoindre l’équipe</h2><p>[candidatures@agence.fr]</p></div>
<div><h2>Passer à l’agence</h2><p>[Adresse]<br>[Code postal et ville]</p></div>
</div></div></section>`;
    return [];
  }

  /* ---------- Couleur du menu : celle qui se lit sur ce qui passe dessous ---------- */
  let tonVu = '', tonDeScene = '', inverse = false;
  const barre = $('meta[name="theme-color"]');
  const ton = (t) => {
    if (!t || t === tonVu) return;
    tonVu = t; tete.dataset.ton = t;
    const c = t === 'blanc' ? '#000000' : '#ffffff';           // le haut de l'écran des téléphones prend la même couleur
    if (barre) barre.content = c;
    root.style.setProperty('--fond', c);
    root.classList.toggle('nuit', t === 'blanc');
  };
  let yVu = 0, monte = true;
  function tonScene(t, inv) {
    if (t === tonDeScene && !!inv === inverse) return;
    tonDeScene = t; inverse = !!inv;
    if (vueEl && (!enPassage || porteOuvre)) regleTon(vueEl);
  }
  // le bas de l'écran touche-t-il une partie noire de la page ? Safari prolonge alors ce noir sous sa barre
  function noirEnBas(el) {
    const b = window.innerHeight - 4, touche = (s) => { const r = s.getBoundingClientRect(); return r.height > 0 && r.top < b && r.bottom > b; };
    return touche(pied) || $$('[data-ton="blanc"]:not(.enfilade, .une)', el).some(touche);
  }
  function regleTon(el) {
    let t = '', libre = true, inv = false;
    $$('[data-ton]', el).forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.top > 36 || r.bottom <= 36) return;
      const part = s.matches('.enfilade,.forme') && r.bottom < window.innerHeight - 2;   // la scène s'en va vers le haut, avec son texte
      libre = s.matches(bouge() ? '.enfilade,.accueil,.une,.forme' : '.accueil,.une') && !part && !(s.classList.contains('suite') && (!el._scene || !el._scene.dansScene()));
      t = s.classList.contains('enfilade') ? (s.classList.contains('suite') && (!el._scene || !el._scene.dansScene()) ? t : tonDeScene || s.dataset.ton) : s.dataset.ton;
      inv = inverse && !part && s.matches('.enfilade.accueil');
    });
    tete.classList.toggle('inverse', inv);
    ton(t);
    const y = window.scrollY;
    if (Math.abs(y - yVu) > 5) { monte = y < yVu; yVu = y; }
    tete.classList.toggle('pleine', !libre);
    root.classList.toggle('au-sol', !!el._scene && el._scene.dansScene() && !el._scene.claire() || noirEnBas(el));
    tete.classList.toggle('cachee', !libre && !monte && y > 90 && !tete.contains(document.activeElement));
    const enf = $('.accueil', el), r = enf && enf.getBoundingClientRect();
    tete.classList.toggle('sans-nom', !!r && r.top > -.42 * window.innerHeight * (bouge() ? 1 : 1.6) && r.bottom > 0);
  }

  /* ---------- Vie de la page affichée ---------- */
  let vueEl = null, vie = [], attend = 0, enPassage = false, porteOuvre = false;   // porteOuvre : la porte du projet choisi finit de s'ouvrir, le menu suit
  function bat() { attend = 0; vie.forEach((v) => { if (v.defile) v.defile(); }); if (vueEl && !enPassage) regleTon(vueEl); }
  const demande = () => { if (!attend) attend = requestAnimationFrame(bat); };
  function mesureTout() { vie.forEach((v) => { if (v.mesure) v.mesure(); }); demande(); }
  window.addEventListener('scroll', demande, { passive: true });
  let tRedim = 0;
  window.addEventListener('resize', () => { clearTimeout(tRedim); tRedim = setTimeout(mesureTout, 60); });

  /* ---------- Défilement amorti : la molette donne une cible, la page la rejoint ---------- */
  let dCible = 0, dPos = 0, dPose = 0, dRaf = 0, dDernier = 0, dT = 125;
  function arrete() { if (dRaf) cancelAnimationFrame(dRaf); dRaf = 0; dDernier = 0; dT = 125; }
  function dPas(t) {
    if (Math.abs(window.scrollY - dPose) > 3) { arrete(); return; }        // le clavier, la barre ou un lien ont repris la main
    const dt = Math.min(64, dDernier ? t - dDernier : 16.7);
    dDernier = t;
    dPos += (dCible - dPos) * (1 - Math.exp(-dt / dT));
    if (Math.abs(dCible - dPos) < .4) dPos = dCible;
    window.scrollTo(0, dPos);
    dPose = window.scrollY;
    if (dPos !== dCible) dRaf = requestAnimationFrame(dPas); else arrete();
  }
  const bas = () => Math.max(0, root.scrollHeight - window.innerHeight);
  window.addEventListener('wheel', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.defaultPrevented) return;
    if (enPassage || !menu.hidden || entre) { ev.preventDefault(); return; }
    if (!bouge() || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    ev.preventDefault();
    const d = ev.deltaY * (ev.deltaMode === 1 ? 34 : ev.deltaMode === 2 ? window.innerHeight : 1);
    if (!dRaf) dPos = dCible = dPose = window.scrollY;
    dT = 125;
    dCible = clamp(dCible + d, 0, bas());
    if (!dRaf && dCible !== dPos) dRaf = requestAnimationFrame(dPas);
  }, { passive: false });
  function glisse(y) {
    if (!bouge()) { window.scrollTo(0, y); return; }
    arrete(); dPos = dPose = window.scrollY; dCible = clamp(y, 0, bas()); dT = 420;
    dRaf = requestAnimationFrame(dPas);
  }

  /* ---------- Routes ---------- */
  const ROUTES = { accueil: vAccueil, projets: vProjets, agence: vAgence, journal: vJournal, contact: vContact };
  const TITRES = { accueil: 'MEROE, architecture', projets: 'Projets, MEROE', agence: 'Agence, MEROE', journal: 'Journal, MEROE', contact: 'Contact, MEROE' };
  const valide = (h) => (ROUTES[h] || (/^p\d{3}$/.test(h) && parN[h.slice(1)])) ? h : '';
  const lire = () => valide(decodeURIComponent(location.hash.replace(/^#/, ''))) || 'accueil';
  const memoire = {};
  let nom = '', visee = '', jeton = 0;

  function va(route, o) {
    visee = route;
    try { if (location.hash !== '#' + route) location.hash = route; } catch (e) { /* l'adresse reste telle quelle, la page change quand même */ }
    montre(route, o);
  }
  /* o.direct : {x, y, w, h} l'image est déjà entière à l'écran, la page se construit autour d'elle ;
     o.porte et o.cadre : la vignette cliquée ; sans rien : une pyramide passe, sa porte s'ouvre sur la page */
  function montre(route, o) {
    o = o || {};
    const moi = ++jeton, avant = vueEl, premier = !avant, vieille = vie, projet = /^p\d/.test(route);
    visee = route;
    basculeMenu(false);
    arrete();
    if (entre) entre.coupe();
    if (nom) memoire[nom] = window.scrollY;
    const retour = /^p\d/.test(nom) && !projet && memoire[route] != null && !o.neuf;
    nom = route;
    const neuve = document.createElement('main');
    neuve.id = 'vue'; neuve.tabIndex = -1;
    if (avant) avant.removeAttribute('id');
    vieille.forEach((v) => { if (v.quitte) v.quitte(); });
    const pose = () => {                                        // la nouvelle page prend la place de l'ancienne
      if (avant) avant.remove();
      neuve.classList.remove('arrive');
      root.classList.toggle('sans-pied', projet && bouge());
      root.classList.toggle('sur-projet', projet);
      root.classList.toggle('sur-accueil', route === 'accueil' && bouge());
      window.scrollTo(0, retour ? memoire[route] : 0);
      enPassage = false;
      mesureTout(); bat();
    };
    const anime = bouge() && !premier;
    if (anime) { enPassage = true; tete.classList.remove('inverse'); if (!o.direct) neuve.classList.add('arrive'); }
    pages.appendChild(neuve);
    tonDeScene = ''; inverse = false; enseigne(0);
    vueEl = neuve;
    vie = (ROUTES[route] || vProjet)(neuve, route) || [];
    if (o.noeud && projet) { const im = $('img', o.noeud); im.alt = parN[route.slice(1)].ph.une.leg; im.style.transform = ''; $('.une picture', neuve).replaceWith(o.noeud); }
    typo(neuve);
    document.title = projet ? parN[route.slice(1)].nom + ', MEROE' : TITRES[route];
    $$('.tete a[data-route], .menu a[data-route]').forEach((a) => { if (a.dataset.route === (projet ? 'projets' : route)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (!premier) neuve.focus({ preventScroll: true });
    if (projet) coloreSiBesoin(neuve);

    if (!anime) { pose(); if (premier) ouverture(route); return; }
    const une = $('.une .vue', neuve), masse = $('.p-masse', neuve);
    if (o.direct) {                                             // l'image ne bouge pas : la page monte devant elle
      pose();
      enPassage = true;
      const T = 1000; let t0 = 0;
      masse.classList.add('monte');
      const n = O.cadre(une), k0 = n.w ? o.direct.w / n.w : 1, x0 = o.direct.x - k0 * n.x, y0 = o.direct.y - k0 * n.y;
      une.style.transformOrigin = '0 0';
      const pas = (now) => {
        t0 = t0 || now;
        const e = sort(clamp((now - t0) / T, 0, 1)), f = 1 - e, k = Math.exp(Math.log(k0) * f);
        une.style.transform = 'translate(' + (x0 * f).toFixed(1) + 'px,' + (y0 * f).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
        if (moi !== jeton) return;
        if (now - t0 < T) requestAnimationFrame(pas); else { une.style.transform = une.style.transformOrigin = ''; masse.classList.remove('monte'); }
      };
      pas(performance.now());
      setTimeout(() => { if (moi === jeton) enPassage = false; }, 420);
      return;
    }
    if (retour) neuve.scrollTop = memoire[route];
    vie.forEach((v) => { if (v.mesure) v.mesure(); if (v.defile) v.defile(); });
    if (retour) { neuve.scrollTop = memoire[route]; vie.forEach((v) => { if (v.mesure) v.mesure(); }); }
    neuve.style.clipPath = 'polygon(0 0,0 0,0 0)';
    let noir = null;
    const signe = o.porte ? null : signeMenu();
    if (!o.porte) { tete.classList.add('part'); noir = document.createElement('div'); noir.className = 'noir'; noir.style.clipPath = 'polygon(0 0,0 0,0 0)'; pages.appendChild(noir); }
    const memePhoto = o.im && une && nomDe(o.im) === nomDe(une);
    const part = () => {
      if (moi !== jeton) { neuve.remove(); if (noir) noir.remove(); tete.classList.remove('part'); return; }
      if (masse && projet) masse.classList.add('attend');
      neuve.classList.add('entre');                              // les titres montent, les portes de la page s'ouvrent
      let vire = false;
      O.franchit(neuve, { depuis: o.porte, signe: signe, masse: noir, im: memePhoto ? une : null, cadre: o.cadre, couvre() { if (moi === jeton) ton('blanc'); }, suit(e) { if (e > .84 && !vire) { vire = true; regleTon(neuve); tete.classList.remove('part'); } } }, () => {
        if (noir) noir.remove();
        tete.classList.remove('part');
        if (moi !== jeton) { if (neuve !== vueEl) neuve.remove(); return; }
        pose();
        if (masse && projet) { masse.classList.remove('attend'); masse.classList.add('monte'); setTimeout(() => masse.classList.remove('monte'), 1000); }
      });
    };
    const pret = une ? Promise.race([une.decode ? une.decode().catch(() => 0) : 0, new Promise((r) => setTimeout(r, 350))]) : 0;
    Promise.resolve(pret).then(part);
  }
  const reprend = (im) => ({ direct: O.cadre(im), noeud: im.closest('picture') });
  const nomDe = (im) => (im.currentSrc || im.src).split('/').pop();
  // la place du logo dans le menu, même quand le menu est rentré
  function signeMenu() {
    const r = $('.enseigne svg').getBoundingClientRect(), dy = tete.classList.contains('cachee') ? tete.offsetHeight * 1.01 : 0;
    return { x: r.left + r.width / 2, y: r.bottom + dy, b: r.width / 2, h: r.height };
  }

  window.addEventListener('hashchange', () => { const r = lire(); if (r !== visee) montre(r); });   // un clic a déjà lancé sa page : l'adresse qui suit ne la relance pas

  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    if (a.getAttribute('href') === '#vue') { ev.preventDefault(); if (vueEl) vueEl.focus({ preventScroll: true }); return; }
    const r = valide(a.getAttribute('href').slice(1));
    if (!r) return;
    ev.preventDefault();
    if (enPassage) return;
    dit('');
    if (r === visee) { basculeMenu(false); if (r === 'accueil' && window.scrollY < 4 && a.closest('.enseigne') && !entre) ouverture(r); else glisse(0); return; }   // le logo, tout en haut de l'accueil, rejoue l'entrée
    if (!bouge()) { va(r); return; }
    const st = vueEl && vueEl._scene, et = a.closest('.etape');
    if (st && et && /^p\d/.test(r)) {
      // dans la suite de portes : la porte du projet finit de s'ouvrir, puis la page se construit autour de l'image
      const i = a.dataset.plaque ? CHOIX.indexOf(parN[a.dataset.plaque]) : +et.dataset.i;
      if (i === 0 && vueEl.contains($('.accueil', vueEl)) && a.classList.contains('salle') && st.entiere() !== 0 && window.scrollY < window.innerHeight * .5) { glisse(st.position(0)); return; }
      arrete(); enPassage = porteOuvre = true;
      const pars = () => { enPassage = porteOuvre = false; va(r, reprend(st.image(i))); };
      if (st.entiere() === i) pars(); else st.ouvre(i, pars);
      return;
    }
    const ouv = $('.ouv', a), im = ouv && $('.vue', ouv);
    if (ouv && im && /^p\d/.test(r) && ouv.getBoundingClientRect().width > 40) { va(r, { porte: O.porteDe(ouv), im: im, cadre: O.cadre(im) }); return; }
    va(r, { neuf: true });
  });
  // au clavier, la page avance jusqu'au chantier, puis jusqu'au projet qui prend le focus
  document.addEventListener('focusin', (ev) => {
    if (vueEl && vueEl._forme && !enPassage && ev.target.matches('.forme a:focus-visible')) glisse(vueEl._forme.chantier());
  });
  document.addEventListener('focusin', (ev) => {
    const st = vueEl && vueEl._scene, et = ev.target.closest && ev.target.closest('.etape');
    if (!st || !et || enPassage || !ev.target.matches(':focus-visible') || !st.position) return;
    const i = ev.target.dataset.plaque ? CHOIX.indexOf(parN[ev.target.dataset.plaque]) : +et.dataset.i;
    if (vueEl.contains($('.suite', vueEl))) return;
    if (st.image(i) && i < CHOIX.length) glisse(st.position(i));
  });

  /* ---------- Photos en couleur, à la demande ---------- */
  function colore(im, oui, vite) {
    const f = nomDe(im), but = fichier(f, oui);
    if (!im.closest('picture') || im.getAttribute('src') === but && !im.closest('picture').querySelector('source')) return;
    const n = new Image();
    n.src = but;
    const pose = () => {
      const src = im.closest('picture').querySelector('source'), change = () => { if (src) src.srcset = fichier(src.srcset.split('/').pop(), oui); im.src = fichier(im.getAttribute('src').split('/').pop(), oui); };
      if (vite || !bouge()) { change(); return; }
      const c = im.cloneNode(); c.src = but; c.className = 'vue double'; c.style.cssText = im.style.cssText + ';object-position:' + getComputedStyle(im).objectPosition;
      im.closest('picture').after(c);
      c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease' }).onfinish = () => { change(); setTimeout(() => c.remove(), 120); };
    };
    (n.decode ? n.decode() : Promise.resolve()).then(pose, pose);
  }
  function coloreSiBesoin(el) { if (couleur) $$('.une .vue, .p-vues .vue', el).forEach((im) => colore(im, true)); }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-couleur]');
    if (!b) return;
    couleur = !couleur;
    b.setAttribute('aria-pressed', String(couleur));
    b.textContent = couleur ? 'Revenir au noir et blanc' : 'Voir les photos en couleur';
    $$('.une .vue, .p-vues .vue', vueEl).forEach((im) => colore(im, couleur));
  });

  /* ---------- Menu des petits écrans ---------- */
  const menu = $('.menu'), boutonMenu = $('.bouton-menu');
  function basculeMenu(ouvre) {
    if (menu.hidden === !ouvre) return;
    boutonMenu.setAttribute('aria-expanded', String(ouvre));
    boutonMenu.textContent = ouvre ? 'Fermer' : 'Menu';
    root.classList.toggle('menu-ouvert', ouvre);
    if (ouvre) { menu.hidden = false; void menu.offsetWidth; menu.classList.add('on'); } else { menu.classList.remove('on'); menu.hidden = true; }
  }
  boutonMenu.addEventListener('click', () => basculeMenu(menu.hidden));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !menu.hidden) { basculeMenu(false); boutonMenu.focus(); } });

  /* ---------- Étiquette du curseur ---------- */
  const fin = window.matchMedia('(hover:hover) and (pointer:fine)'), etiq = $('.etiquette');
  let ex = 0, ey = 0, vx = 0, vy = 0, eRaf = 0, eMot = '';
  function eSuit() {
    eRaf = 0;
    ex += (vx - ex) * .2; ey += (vy - ey) * .2;
    etiq.style.transform = 'translate(' + ex.toFixed(1) + 'px,' + ey.toFixed(1) + 'px)';
    if (eMot && Math.abs(vx - ex) + Math.abs(vy - ey) > .4) eRaf = requestAnimationFrame(eSuit);
  }
  function dit(mot) {
    if (mot === eMot) return;
    if (!eMot) { ex = vx; ey = vy; }
    eMot = mot;
    if (mot) etiq.textContent = mot;
    etiq.classList.toggle('on', !!mot);
    if (mot && !eRaf) eRaf = requestAnimationFrame(eSuit);
  }
  function pointe(ev) {
    vx = ev.clientX; vy = ev.clientY;
    if (!fin.matches || !bouge() || enPassage) { dit(''); return; }
    const a = ev.target.closest && ev.target.closest('.salle[href], .baie[href] .ouv');
    dit(!a ? '' : a.closest('.accueil') && window.scrollY < window.innerHeight * .5 ? 'Entrer' : 'Voir le projet');
    if (eMot && !eRaf) eRaf = requestAnimationFrame(eSuit);
  }
  document.addEventListener('pointermove', pointe, { passive: true });
  document.addEventListener('pointerleave', () => dit(''));

  /* ---------- Espaces insécables du français ---------- */
  const insecable = (t) => t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  function typo(racine) {
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: (n) => n.nodeType !== 1 ? NodeFilter.FILTER_ACCEPT : /^(svg|script|style)$/i.test(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP });
    let n;
    while ((n = w.nextNode())) { const t = insecable(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
  }

  /* ---------- Bouton « Couper les animations » ---------- */
  const bCalme = $('#calme');
  function regleCalme() {
    root.classList.toggle('calme', !bouge());
    bCalme.setAttribute('aria-pressed', String(coupe));
    bCalme.textContent = coupe ? 'Remettre les animations' : 'Couper les animations';
    bCalme.hidden = mq.matches;
  }
  // vers la page d'entrée, seulement si le visiteur en vient
  $('#retour').hidden = lu('meroe-choix') !== '1';
  bCalme.addEventListener('click', () => { coupe = !coupe; garde('meroe2-calme', coupe ? '1' : '0'); regleCalme(); refait(); });
  if (mq.addEventListener) mq.addEventListener('change', () => { regleCalme(); refait(); });
  function refait() { const r = nom, y = window.scrollY, h = bas(); vie.forEach((v) => { if (v.quitte) v.quitte(); }); if (vueEl) vueEl.remove(); vueEl = null; vie = []; nom = ''; montre(r, { sansEntree: true }); window.scrollTo(0, h ? y / h * bas() : 0); bCalme.focus({ preventScroll: true }); }

  /* ---------- L'entrée de l'accueil : une fente de lumière, les projets dans la porte, puis on recule ----------
     Elle se joue à chaque chargement de l'accueil. Le moindre geste la termine. */
  let entre = null;
  function ouverture(route) {
    const st = vueEl._scene;
    if (route !== 'accueil' || !st || !st.entree || window.scrollY > 4 || !bouge()) return;
    const salle = $('.etape .salle', vueEl), masse = $('.etape .masse', vueEl), texte = $('.etape .texte', vueEl), suite = CHOIX.slice(1).concat(CHOIX[0]);
    const passes = suite.slice(0, -1).map((p) => {
      const d = document.createElement('div');
      d.className = 'passe'; d.dataset.fx = p.ph.une.fx; d.dataset.fy = p.ph.une.fy; d.innerHTML = image(p.ph.une, { plein: true, paresse: false });
      salle.before(d);
      return d;
    });
    const gen = document.createElement('div');
    gen.className = 'generique'; gen.setAttribute('aria-hidden', 'true'); gen.innerHTML = '<p class="carte-g"></p><p class="carte-d"></p>';
    masse.appendChild(gen);
    root.classList.add('debut'); tete.classList.add('attend'); texte.hidden = true;
    const ici = st.entree(passes, {
      nomme(j) { const p = suite[j]; $('.carte-g', gen).textContent = p ? p.nom : ''; $('.carte-d', gen).textContent = p ? lieu(p) : ''; },
      recule() { tete.classList.remove('attend'); gen.classList.add('fini'); },
      fin() { passes.forEach((d) => d.remove()); gen.remove(); texte.hidden = false; root.classList.remove('debut'); tete.classList.remove('attend'); entre = null; GESTES.forEach((g) => window.removeEventListener(g, presse, true)); demande(); }
    });
    const presse = () => ici.presse(), GESTES = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    entre = ici;
    GESTES.forEach((g) => window.addEventListener(g, presse, { capture: true, passive: true }));
    const ims = passes.map((d) => $('.vue', d)).concat(st.image(0));
    Promise.race([Promise.all(ims.map((im) => im && im.decode ? im.decode().catch(() => 0) : 0).concat(document.fonts ? document.fonts.ready : 0)), new Promise((ok) => setTimeout(ok, 1500))]).then(() => { if (entre === ici) { mesureTout(); ici.part(); } });
  }

  /* ---------- La crête du pied de page se lève quand on arrive en bas ---------- */
  const crete = $('.crete');
  if ('IntersectionObserver' in window) new IntersectionObserver((L) => { crete.classList.toggle('la', L[0].isIntersecting || L[0].boundingClientRect.top < 0); }, { rootMargin: '0px 0px -4% 0px' }).observe(pied);
  else crete.classList.add('la');

  /* ---------- Départ ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  regleCalme();
  montre(lire());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesureTout);
  window.addEventListener('load', mesureTout);
})();
