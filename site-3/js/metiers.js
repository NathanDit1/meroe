/* metiers.js : sur l'accueil, la même maison passe par les trois métiers (voir chantier.js), puis la nuit tombe
   et les fenêtres s'allument sur « Confier un projet ». C'est le défilement qui fait avancer la scène. */
(function () {
  'use strict';
  const { C, $, $$, borne, part, mele, doux, typo, geant, poseGeant, glisseLignes, mesures, atelier, camera, trajet, etat, glisse, signe, chantier } = window.MEROE;
  // moments de la scène, en hauteurs d'écran
  const M = {
    trace: [-.62, .1], noir: [.02, .26], leve: [.26, 1.02],
    baisse: [1.2, 1.66], vent: [1.5, 1.68], croix: [1.98, 2.16], calme: [2.2, 2.36], efforts: [2.12, 2.3], repos: [2.5, 2.62],
    grue: [2.46, 2.8], murs: [2.72, 3.5], fini: [3.36, 3.72], part: [3.62, 3.82], abords: [3.66, 3.96],
    nuit: [3.96, 4.5], lampes: [4.28, 4.62], appel: [4.1, 4.6]
  }, FIN = 4.75, ARRETS = [.98, 2.36, 3.3], TEXTES = [[-.02, 1.2], [1.36, 2.46], [2.6, 3.84]];

  const appel = `<h2 class="geant" data-dit="Commencer"><a href="#confier">${geant('Confier / un projet')}</a></h2><div class="appel-texte"><p>${typo('Une maison, des logements ou un lieu ouvert au public : dites-nous ce que vous avez en tête.')}</p><a class="bouton" href="#confier">Commencer</a></div>`;
  const texte = (q) => `<h2>${q.nom}</h2><p>${typo(q.court)}</p>`;
  function html() {
    if (!atelier.possible()) return `<section class="metiers fixe" data-ton="page">${C.poles.map((q, k) => `<div class="metier-fixe"><div class="metier">${texte(q)}</div><img src="img/maquettes/metier-${k + 1}.webp" width="1400" height="1000" alt="" loading="lazy"></div>`).join('')}<div class="appel-fixe" data-ton="blanc">${appel}<img src="img/maquettes/nuit-maison.webp" width="2000" height="760" alt="" loading="lazy"></div></section>`;
    return `<section class="metiers"><div class="cadre"><div class="scene3d"></div>${C.poles.map((q, k) => `<div class="metier" data-k="${k}">${texte(q)}</div>`).join('')}<div class="rangs" role="group" aria-label="Les trois métiers">${C.poles.map((q, k) => `<button type="button" data-k="${k}" aria-label="${q.nom}"></button>`).join('')}${signe([0, 0, 0])}${signe([1, 1, 1])}</div><div class="appel">${appel}</div></div></section>`;
  }

  // d'où l'on regarde la maison
  function vues({ W, H, tel }) {
    const b = part(H, 420, 760);                           // 0 sur un écran bas, 1 sur un écran normal
    if (tel) { const h = H * .62, p = Math.min(W / 15.5, h / 13); return [
      { x: 8.6, y: 2.6, z: 0, az: 0, el: 89.6, d: 66, ppm: W / 19.6, px: .5, py: .62 }, { x: 6.9, y: 3, z: 4, az: -24, el: 17, d: 66, ppm: p, px: .5, py: .67 },
      { x: 6.7, y: 3, z: 4, az: -20, el: 12, d: 66, ppm: p, px: .5, py: .67 }, { x: 7.4, y: 2, z: 5.6, az: -16, el: 10, d: 80, ppm: Math.min(W / 18.5, h / 17.5), px: .5, py: .68 },
      { x: 6.7, y: 3, z: 4, az: -12, el: 9, d: 66, ppm: p, px: .5, py: .67 }, { x: 7, y: 2, z: 3.6, az: 6, el: 5.5, d: 72, ppm: Math.min(W / 16.4, H / 26), px: .5, py: .66 }]; }
    const L = W * .64, u = Math.min(L / 20.5, H * .64 / 10.6), px = .655; return [
      { x: 8.4, y: 2.6, z: 0, az: 0, el: 89.6, d: 66, ppm: Math.min(L / 19.4, H * .74 / 11.6), px, py: .54 }, { x: 8.2, y: 3, z: 4, az: -27, el: 17, d: 66, ppm: u, px, py: .59 },
      { x: 8.2, y: 3, z: 4, az: -21, el: 11, d: 66, ppm: u, px, py: .6 }, { x: 7.8, y: 2, z: 6.2, az: -15, el: 9, d: 84, ppm: Math.min(L / 23.5, H * .8 / 17.4), px: .66, py: .58 },
      { x: 8.2, y: 3, z: 4, az: -13, el: 9, d: 66, ppm: u, px, py: .6 }, { x: 8.6, y: 2, z: 3.4, az: 6, el: 5, d: 72, ppm: Math.min(W * .62 / 20, H * mele(.4, .47, b) / 10.2), px: .56, py: mele(.76, .735, b) }];
  }
  const nuitLum = (n, l, mx) => ({ az: mele(150, 78 + mx * 30, n), el: mele(36, 15, n), soleil: mele(.98, .2, n), ciel: mele(.23, .012, n), noir: n, nuit: l, lampe: [10 + mx * 50, -8, 60], plaine: [-150, -110, 170, 130], ombre: 1, rebond: 1, expo: 1.06 });

  function vie(sec) {
    if (!sec) return null; const fixe = sec.classList.contains('fixe'), cadre = $('.cadre', sec), boite = $('.scene3d', sec), textes = $$('.metier', sec), g = $('.appel .geant, .appel-fixe .geant', sec), sous = $('.appel .appel-texte', sec), rangs = $('.rangs', sec), R = rangs ? $$('.plein', rangs) : [], bs = rangs ? $$('button', rangs) : [];
    let haut = 0, V = 1, D = null, S = null, la = -2, vu = '', nuit = -1, souffle = 0, flux = 0, vent = 0, vise = null, dit = false;
    bs.forEach((b, k) => b.addEventListener('click', () => glisse(haut + V * ARRETS[k], 480)));
    function mesure() {
      S = mesures(); const L = S.W - 2 * S.m, k = part(S.H, 620, 790);
      if (fixe) { poseGeant(g, L, S.H * .42); return; }
      V = cadre.offsetHeight; D = vues({ W: S.W, H: V, tel: S.tel }); vu = ''; poseGeant(g, L, S.H * (S.tel ? .28 : mele(.44, .48, k))); g.style.top = S.t + (S.tel ? 16 : 10) + 'px'; g._x = null;
      sec.style.height = Math.round(V * (FIN + 1)) + 'px'; haut = sec.getBoundingClientRect().top + window.scrollY;
    }
    function tic(t, dt) {
      if (fixe) return; const y = window.scrollY, p = (y - haut) / V; if (p > -2.4) atelier.presse = true; if (p < -1.05 || p > FIN + 1.1) return;
      const q = (n) => part(p, ...M[n]), n = doux(q('nuit')), l = q('lampes');
      let i = -1; TEXTES.forEach(([a, b], k) => { if (p >= a && p < b) i = k; });
      if (i !== la) { la = i; textes.forEach((x, k) => x.classList.toggle('la', k === i)); if (i >= 0) bs.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
      const rg = p < -.02 || p > 3.86 ? 0 : 1; if (rangs._o !== rg) { rangs._o = rg; rangs.classList.toggle('la', !!rg); }
      [q('leve'), part(p, 1.6, 2.3), q('murs')].forEach((v, k) => { const w = v.toFixed(3); if (R[k]._v !== w) { R[k]._v = w; R[k].style.setProperty('--v', w); } });   // le signe se remplit au fil des métiers
      glisseLignes(g, 1 - doux(q('appel')), 1); const part1 = 1 - part(p, FIN, FIN + .07); if (g._p !== part1) { g._p = part1; g.style.opacity = part1; }
      const yb = FIN + 1 - (S.t + 110) / V, part2 = 1 - part(p, yb - .12, yb); if (sous._p !== part2) { sous._p = part2; sous.style.opacity = part2; }   // rien ne passe sous le menu
      const ap = p > 4.42; if (ap !== dit) { dit = ap; sous.classList.toggle('la', ap); }
      if (n !== nuit) { nuit = n; const v = Math.round(255 * (1 - n)); cadre.style.backgroundColor = `rgb(${v},${v},${v})`; cadre.classList.toggle('nuit', n > .5); }
      if (!chantier.PIECES.every(atelier.prete)) return;
      const air = q('vent') * (1 - q('calme')), eff = q('efforts') * (1 - q('repos')), anime = air > 0 || eff > 0, cle = [p, etat.mx, etat.my, S.W, S.H].map((v) => v.toFixed(4)).join(); if (cle === vu && atelier.chez(boite) && !anime) return;
      const m = atelier.prend(boite); if (!m) return; vu = cle; souffle += dt / 5200; flux += dt / 1500;
      // le vent souffle par à-coups et penche l'ossature ; une fois les croix posées, elle ne bouge presque plus
      const tient = q('croix'), but = air * (1 - tient * .95) * (.95 + .5 * Math.sin(t / 430) + .3 * Math.sin(t / 187) + etat.mx * .5); vent += (but - vent) * (1 - Math.exp(-dt / 120));
      const murs = q('murs'), c = p < 1.1 ? q('noir') * 1.25 + doux(q('leve')) * 8.6 : 9.85 * (1 - doux(q('baisse'))), cible = chantier.suit(murs), k = 1 - Math.exp(-dt / 160); vise = vise && murs > 0 && murs < 1 ? vise.map((v, j) => v + (cible[j] - v) * k) : cible;
      const vues = trajet([[0, 0, D[0]], [...M.leve, D[1]], [M.baisse[0], M.baisse[1] + .1, D[2]], [2.4, 2.86, D[3]], [3.6, 3.96, D[4]], [3.96, 4.6, D[5]]], p); vues.az += etat.mx * mele(5, 3, n) * part(p, .3, .9); vues.el += etat.my * 1.5 * part(p, .3, .9);
      m.vues = null; m.cam = camera(vues, S.W, V); m.lum = nuitLum(n, l, etat.mx); m.lum.plaine = n > 0 ? m.lum.plaine : null;
      m.objets = chantier.objets({
        trait: p < 1 ? 1 - part(p, .5, .8) : 0, trace: q('trace'), traitHaut: 1.3, coupe: p < 1.7 ? c : -1, sol: p < .5 ? part(p, .2, .4) : 1, ep: S.tel ? 1.1 : 1.35,
        ossature: p > M.baisse[0] && p < 3.75 ? 1 : 0, vent: [vent, vent * .12], air, souffle, airEch: S.tel ? .66 : 1, bornes: S.tel ? [-9, -2, 15, 22] : [-4.5, 1, 19, 27], croix: tient, efforts: eff, flux,
        grue: q('grue') * (1 - q('part')), murs, vise, charge: murs > 0 && murs < 1, fini: p > M.fini[0] ? q('fini') * 9.8 : 0, abords: q('abords')
      }); m.sale = true; m.peint(); atelier.regle(dt);
    }
    return { mesure, tic, ouvre: () => { if (!fixe) atelier.ouvre(chantier.PIECES, true); }, ton(y) { if (fixe || y < haut || y > haut + sec.offsetHeight) return null; if (window.scrollY < haut - 1) return 'page'; return (window.scrollY - haut) / V > 4.24 ? 'blanc' : 'noir'; } };
  }
  window.MEROE.metiers = { html, vie };
})();
