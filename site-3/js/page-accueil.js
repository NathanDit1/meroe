/* page-accueil.js : le hero (la maison qui se construit), un projet par écran, puis la table des maquettes. */
(function () {
  'use strict';
  const { C, $, $$, part, mele, doux, cale, lu, garde, typo, attr, souris, etat, bouge, ZOOM, CAP, LIGNE, image, legende, tend, batis, cadreMaison, soirs, enRangs, mesureRangs, poseRangs, glisse, deroule, enMarche, PAGES, table } = window.MEROE, A = C.agence;
  function page() {
    const P = C.projets, calme = !bouge();
    const mots = `<h1 class="mots">${C.poles.map((p, k) => `<span class="mot" data-k="${k}"><span>${p.nom}</span></span> `).join('')}</h1>`;
    const phrase = `<div class="phrase"><p>${typo(A.phrase)}</p>${calme ? '' : '<button class="lien montre" type="button">Voir la maison se construire</button>'}</div>`;
    const scene = `<div class="camera">${mots}<div class="volumes"></div>${calme ? '' : `<img class="soir ombre" alt=""><img class="soir lumiere" alt="${attr(P[0].couverture.alt)}">`}</div>${phrase}`;
    if (calme) return `<section class="cadre plan-fixe" data-ton="noir" style="position:relative;height:100svh"><div class="plan maison">${scene}</div></section>${P.map((p, i) => `<section class="couverture" data-ton="blanc">${p.scene ? '<div class="camera"><img class="soir" style="opacity:1" alt="' + attr(p.couverture.alt) + '"></div>' : image(p.couverture)}<div class="voile"></div>${legende(p, i, 'h2', true)}</section>`).join('')}${table.html(true)}`;
    return `<section class="defile"><div class="cadre"><div class="plan maison">${scene}</div>${P.slice(1).map((p) => `<div class="plan photo" style="visibility:hidden">${enRangs(image(p.couverture))}</div>`).join('')}<div class="voile"></div>${P.map((p, i) => legende(p, i, 'h2', true)).join('')}<div class="sommaire" role="group" aria-label="Projets">${P.map((p, i) => `<button type="button" data-i="${i}">${typo(p.nom)}</button>`).join('')}</div></div></section>${table.html(true)}`;
  }
  function vie(vue, r, aller) {
    const calme = !bouge(), sec = $('.defile', vue), cadre = $('.cadre', vue), maison = batis($('.volumes', vue)), cam = $('.camera', cadre), mots = $$('.mot', vue), phrase = $('.phrase', vue), T = table.vie($('.table', vue), true);
    const photos = $$('.plan.photo', vue), voile = $('.voile', cadre), leg = $$('.legende', cadre), som = $('.sommaire', cadre), bs = som ? $$('button', som) : [];
    const DEPART = 2.3, PAS = 1.2, DUREE = .92; let K, V, haut, courant = -2, zoom = ZOOM, entree = calme || lu('meroe3-entree') === '1' ? 1 : 0, debut = 0, images = calme;
    maison.pose(calme ? { trait: 1, charpente: 6.1, bati: 3.04, decor: 1 } : { trait: 0, charpente: -.6, bati: -.6, decor: 0 });
    maison.prete.then(() => { images = true; }); let ne = 0, prepare = false;
    function mesure() {
      const S = soirs(vue); K = cadreMaison(); zoom = S.z; V = cadre.offsetHeight; maison.place(K.W, V, K.s, K.x0, K.y0);
      mots.forEach((el, k) => {
        const cap = K.F * CAP, y = k < 2 ? K.centres[k] - cap / 2 : K.bas; tend(el.firstElementChild, K.F, K.L);
        el.style.width = K.L + 'px'; el.style.left = K.m + 'px'; el.style.top = y - K.F * (LIGNE - CAP) + 'px'; el.firstElementChild.style.marginLeft = -[.012, .062, .05][k] * K.F + 'px';
      });
      if (K.tel) { phrase.style.cssText = `left:${K.m}px;right:${K.m}px;top:${K.bas + K.F * CAP + 18}px`; } else { const x = Math.min(K.x0 + 933 * K.s + 44, K.W - K.m - 270); phrase.style.cssText = `left:${x}px;width:${Math.min(400, K.W - K.m - x)}px;top:${K.y0 + 492 * K.s}px`; }
      photos.forEach((p) => mesureRangs(p, V));
      if (sec) { sec.style.height = Math.round(V * (DEPART + (photos.length - 1) * PAS + DUREE + .3 + 1)) + 'px'; haut = sec.getBoundingClientRect().top + window.scrollY; }
      T.mesure(); courant = -2;
    }
    const versProjet = (i) => glisse(haut + V * (i ? DEPART + (i - 1) * PAS + DUREE + .08 : 1.95), 420);
    bs.forEach((b, i) => b.addEventListener('click', () => versProjet(i)));
    const montre = $('.montre', vue); if (montre) montre.addEventListener('click', () => deroule(haut + V * 2.0, 5200));
    if (!calme) cadre.addEventListener('click', (e) => { if (courant >= 0 && !e.target.closest('a, button')) aller('projet/' + C.projets[courant].id); });
    function tic(t, dt) {
      T.tic(t, dt); if (calme) { maison.peint(); return; }
      const y = window.scrollY, p = (y - haut) / V;
      if (p > photos.length * PAS + DEPART + 1.4) { if (!prepare) { prepare = true; T.ouvre(); } return; } if (!ne) ne = t;
      // l'image du soir et les maquettes se préparent une fois le hero posé, quand rien ne bouge
      if (!prepare && images && (p > .35 || entree >= 1 && t - ne > 700 && t - etat.defile > 500)) { prepare = true; $$('.soir', cam).forEach((s) => { if (s.decode) s.decode().catch(() => 0); }); T.ouvre(); }
      if (entree < 1) { if (!debut) debut = t; const a = (t - debut) / 2600; entree = Math.min(a, images ? 1 : .42); if (p > .4) entree = images ? 1 : entree; if (entree >= 1) garde('meroe3-entree', '1'); }
      // le chantier : le dessin, puis la charpente, puis la pierre
      const i = entree, ch = mele(-.6, 6.1, doux(part(i, .4, .86))) + mele(0, 4.1, part(p, .06, .62)), ba = mele(-.6, 3.04, doux(part(i, .52, 1))) + mele(0, 7.4, part(p, .12, .92));
      maison.pose({ trait: part(i, .02, .6), charpente: ch, bati: ba, decor: part(i, .28, .62) });
      mots.forEach((el, k) => { const s = k % 2 ? 1 : -1, a = 1 - cale(part(i, .04 * (2 - k), .3 + .04 * (2 - k))), q = part(p, [.2, .1, .28][k], [.72, .62, .8][k]), x = s * (a + q * q * (3 - 2 * q)) * 118; if (el._x !== x) { el._x = x; el.firstElementChild.style.transform = `translate3d(${x}%,0,0)`; } });
      const o = part(i, .62, .8) * (1 - part(p, .02, .16)); if (phrase._o !== o) { phrase._o = o; phrase.style.opacity = o; phrase.style.visibility = o > 0 ? 'visible' : 'hidden'; }
      // le soir tombe, puis les lampes s'allument
      const om = doux(part(p, 1.02, 1.55)), lu2 = part(p, 1.46, 1.8); if (cam._e !== om + lu2) { cam._e = om + lu2; const s = $$('.soir', cam); s[0].style.opacity = om; s[1].style.opacity = lu2; const z = 1 + (zoom - 1) * doux(part(p, 1.02, 1.8)); cam.style.transform = z > 1.0001 ? `scale(${z})` : ''; $('.volumes', cam).style.visibility = $('.mots', cam).style.visibility = s[0].style.visibility = lu2 >= 1 ? 'hidden' : 'visible'; }
      voile.style.opacity = part(p, 1.5, 1.85);
      let n = p > 1.68 ? 0 : -1, mid = null;
      photos.forEach((pl, k) => { const a = DEPART + k * PAS, q = part(p, a, a + DUREE); poseRangs(pl, q); if (q > .52) n = k + 1; if (q > .02 && q < .98) mid = q < .5 ? a - .02 : a + DUREE + .04; });
      if (n !== courant) { courant = n; leg.forEach((l, k) => l.classList.toggle('la', k === n)); bs.forEach((b, k) => k === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); cadre.classList.toggle('cliquable', n >= 0); cadre.dataset.dit = n >= 0 ? 'Voir le projet' : ''; }
      const loin = y - haut - sec.offsetHeight + V, file = n >= 0 && !(loin > 0 && som.offsetTop - loin < 92); if (som._f !== file) { som._f = file; som.classList.toggle('la', file); }   // la liste s'efface avant de passer sous l'en-tête
      if (mid != null && souris.matches && !enMarche() && t - etat.roue > 190 && etat.roue) glisse(haut + mid * V, 260);
      maison.peint();
    }
    return { mesure, tic, ton: (y) => (calme ? null : y < haut + sec.offsetHeight ? ((window.scrollY + 32 - haut) / V > 1.6 ? 'blanc' : 'noir') : T.ton(y)), fin: () => maison.fin() };
  }
  PAGES.accueil = [page, vie, 'MEROE Architecture'];
})();
