/* page-agence.js : les trois métiers, un par écran, avec une maquette que l'on manipule : la coupe suit la souris,
   le vent aussi, et la grue va où on la mène. Puis les missions, Méroé et l'équipe. */
(function () {
  'use strict';
  const { C, $, $$, borne, mele, part, doux, typo, attr, bouge, etat, souris, signe, image, mesures, enRangs, mesureRangs, poseRangs, atelier, camera, entre, chantier, PAGES } = window.MEROE, A = C.agence, M = C.meroe;

  function page() {
    const vif = atelier.possible(), pole = (q) => `<h2>${q.nom}</h2><p>${typo(q.texte)}</p><p class="detail">${typo(q.detail)}</p>`;
    const tete = `<h1>${typo('Trois métiers, un même projet.')}</h1><p>${typo('Ils se suivent, du premier dessin à la fin du chantier.')}</p>`;
    const ouverture = vif ? `<section class="ouvrage"><div class="cadre"><div class="scene3d"></div><div class="metier" data-k="0">${tete}</div>${C.poles.map((q, k) => `<div class="metier" data-k="${k + 1}">${pole(q)}</div>`).join('')}<div class="rangs" aria-hidden="true">${signe([0, 0, 0])}${signe([1, 1, 1])}</div></div></section>`
      : `<section class="ouvrage fixe" data-ton="page"><div class="metier">${tete}</div>${C.poles.map((q, k) => `<div class="metier-fixe"><div class="metier">${pole(q)}</div><img src="img/maquettes/metier-${k + 1}.webp" width="1400" height="1000" alt="" loading="lazy"></div>`).join('')}</section>`;
    return `${ouverture}
<section class="missions" data-ton="page"><h2>${typo('Vous n’avez pas toujours besoin des trois.')}</h2><ul>${Object.values(C.missions).map((m) => `<li>${signe(m.rangs)}<h3>${m.nom}</h3><p>${typo(m.pour)}</p><p>${typo(m.offre)}</p></li>`).join('')}</ul><p class="hypothese">${typo('[Quels pôles interviennent pour un permis seul, ou pour des travaux seuls : à confirmer avec l’agence.]')}</p></section>
<section class="lieu" data-ton="blanc"><div class="cadre"><div class="plan">${bouge() ? enRangs(`<img src="${M.image}" alt="" loading="lazy" decoding="async">`) : `<img src="${M.image}" alt="${attr(M.alt)}" loading="lazy">`}</div><div class="voile"></div><div class="lieu-texte"><h2>${typo(M.titre)}</h2><p>${typo(M.texte)}</p><p>${typo(A.origine)}</p></div></div></section>
<section class="equipe" data-ton="page"><h2>L’équipe</h2><ul>${A.equipe.map((q, k) => `<li><div class="portrait"><img src="${q.photo || `img/maquettes/equipe-${k % 3 + 1}.webp`}" alt="" loading="lazy"></div><h3>${q.nom}</h3><p class="fictif">${q.role}</p></li>`).join('')}</ul></section>`;
  }

  // d'où l'on regarde : la maison finie, la coupe, l'ossature, le chantier
  function vues({ W, H, tel }) {
    if (tel) { const h = H * .56, p = Math.min(W / 15.5, h / 13); return [
      { x: 6.9, y: 3, z: 4, az: -18, el: 11, d: 66, ppm: p, px: .5, py: .69 }, { x: 7.6, y: 3, z: 2.4, az: -30, el: 36, d: 66, ppm: Math.min(W / 18.4, h / 13), px: .5, py: .69 },
      { x: 6.7, y: 3, z: 4, az: -22, el: 13, d: 66, ppm: p, px: .5, py: .69 }, { x: 7.4, y: 2, z: 5.6, az: -14, el: 10, d: 80, ppm: Math.min(W / 18.5, h / 17.5), px: .5, py: .69 }]; }
    const L = W * .64, u = Math.min(L / 20.5, H * .64 / 10.6), px = .655; return [
      { x: 8.4, y: 3, z: 3.8, az: -18, el: 10, d: 66, ppm: u, px, py: .6 }, { x: 8.4, y: 3, z: 2, az: -31, el: 36, d: 66, ppm: Math.min(L / 20.5, H * .74 / 14), px, py: .56 },
      { x: 8.2, y: 3, z: 4, az: -23, el: 12, d: 66, ppm: u, px, py: .6 }, { x: 7.8, y: 2, z: 6.2, az: -13, el: 9, d: 84, ppm: Math.min(L / 23.5, H * .8 / 17.4), px: .66, py: .58 }];
  }

  function vie(vue) {
    const sec = $('.ouvrage', vue), vif = !sec.classList.contains('fixe'), cadre = $('.cadre', sec), boite = $('.scene3d', sec), textes = $$('.metier', sec), R = $$('.rangs .plein', sec), rangs = $('.rangs', sec), lieu = $('.lieu', vue), plan = $('.plan', lieu), lTexte = $('.lieu-texte', lieu), lVoile = $('.voile', lieu), sg = $('.missions ul', vue);
    let S, haut = 0, V = 1, D = null, la = -2, H = 1, yl = 0, hl = 1, ys = 0, depuis = 0, souffle = 0, flux = 0, vent = 0, pousse = 0, mx0 = 0, main = 0, bouge0 = 0, dessine = false;
    // l'état de la scène glisse vers celui que demande l'écran où l'on se trouve
    const X = { coupe: 9.8, os: 0, murs: 0, fini: 1, grue: 0, abords: 1, croix: 0, air: 0, eff: 0, cam: null, vise: [4, 4, 6] };
    // au doigt, on suit le toucher ; à la souris, son mouvement
    const doigt = { x: 0, y: 0, la: 0 }; if (vif) cadre.addEventListener('pointermove', (e) => { doigt.x = e.clientX / innerWidth * 2 - 1; doigt.y = e.clientY / innerHeight * 2 - 1; doigt.la = main = performance.now(); }, { passive: true });
    function mesure() {
      S = mesures(); H = S.H; dessine = false;
      if (vif) { V = cadre.offsetHeight; D = vues({ W: S.W, H: V, tel: S.tel }); sec.style.height = Math.round(V * 4.1) + 'px'; haut = sec.getBoundingClientRect().top + window.scrollY; X.cam = null; }
      if (bouge()) mesureRangs(plan, $('.cadre', lieu).offsetHeight); yl = lieu.getBoundingClientRect().top + window.scrollY; hl = lieu.offsetHeight; ys = sg.getBoundingClientRect().top + window.scrollY;
    }
    const vers = (k, but, dt, T) => { const d = but - X[k]; X[k] = Math.abs(d) < .002 ? but : X[k] + d * (1 - Math.exp(-dt / T)); };
    function tic(t, dt) {
      const y = window.scrollY; if (bouge()) { sg.classList.toggle('la', y + H * .72 > ys); if (y + H > yl - 60 && y < yl + hl + 60) { const q = part((y + H - yl) / H, .12, 1); poseRangs(plan, .001 + .999 * q, 46); lVoile.style.opacity = part(q, .7, 1); lTexte.classList.toggle('la', y > yl - H * .08); } }
      if (!vif) return; const p = (y - haut) / V; if (p > 4.15) return; const n = borne(Math.round(p), 0, 3), parti = p > 3.42;
      if (n !== la || parti !== rangs._p) { if (n !== la) depuis = t; la = n; rangs._p = parti; textes.forEach((x, k) => x.classList.toggle('la', k === n && !parti)); rangs.classList.toggle('la', n > 0 && !parti); R.forEach((x, k) => x.style.setProperty('--v', k < n ? 1 : 0)); }
      if (!chantier.PIECES.every(atelier.prete)) return; const age = t - depuis, manuel = t - main < 1600 || (souris.matches && Math.abs(etat.mx) + Math.abs(etat.my) > .02), gx = souris.matches ? etat.mx : borne(doigt.x, -1, 1), gy = souris.matches ? etat.my : borne(doigt.y, -1, 1);
      if (manuel) bouge0 = Math.min(1, bouge0 + dt / 400); else bouge0 = Math.max(0, bouge0 - dt / 900);
      // 1. la coupe monte et descend dans la maison ; 2. le vent pousse l'ossature ; 3. la grue pose les murs
      const seule = 3.5 + 2.9 * Math.sin(age / 2300 - 1.2), coupe = n === 0 ? 9.8 : n === 1 ? borne(mele(seule, mele(.7, 9, (1 - gy) / 2), bouge0), .7, 9) : 0, rafale = borne((gx - mx0) / Math.max(8, dt) * 260, -1.6, 1.6); mx0 = gx; pousse += (rafale - pousse) * (1 - Math.exp(-dt / 180));
      vers('coupe', coupe, dt, n === 1 && age > 700 ? 150 : 330); vers('os', n >= 2 ? 1 : 0, dt, n >= 2 ? 300 : 90); vers('croix', n === 2 && age > 2600 ? 1 : n === 3 ? 1 : 0, dt, 260); vers('air', n === 2 ? 1 : 0, dt, 260); vers('eff', n === 2 && age > 3300 ? 1 : 0, dt, 400); vers('abords', n === 0 ? 1 : 0, dt, 300); vers('grue', n === 3 ? 1 : 0, dt, 420);
      if (n === 3) X.murs = Math.min(1, X.murs + dt / 9000 * (age > 700 ? 1 : 0)); else X.murs = Math.max(0, X.murs - dt / 420);
      const tient = X.croix, but = X.air * (1 - tient * .93) * (.8 + .45 * Math.sin(t / 430) + .25 * Math.sin(t / 187)) + pousse * X.air * (1 - tient * .75); vent += (but - vent) * (1 - Math.exp(-dt / 110)); souffle += dt / 5200; flux += dt / 1500;
      const but3 = X.murs < 1 && X.murs > 0 ? chantier.suit(X.murs) : [mele(1, 15, (gx + 1) / 2), mele(7, 1, (gy + 1) / 2), 7]; X.vise = X.vise.map((v, k) => v + (but3[k] - v) * (1 - Math.exp(-dt / (X.murs < 1 ? 160 : 420))));
      const c = Object.assign({}, D[n]); c.az += gx * (n === 1 ? 14 : 7); if (!X.cam) X.cam = c; else X.cam = entre(X.cam, c, 1 - Math.exp(-dt / 330));
      if (window.scrollY > haut + V * 3.2 && dessine && !atelier.chez(boite)) return; const m = atelier.prend(boite); if (!m) return; dessine = true; m.vues = null; m.cam = camera(X.cam, S.W, V); m.lum = { ombre: 1 };
      m.objets = chantier.objets({ coupe: X.coupe > .04 ? X.coupe : -1, ossature: X.os, vent: [vent, vent * .12], air: X.air, souffle, airEch: S.tel ? .66 : 1, bornes: S.tel ? [-9, -2, 15, 22] : [-4.5, 1, 19, 27], croix: X.croix, efforts: X.eff, flux, grue: part(X.grue, .04, .97), murs: X.murs, vise: X.vise, charge: X.murs < 1, abords: part(X.abords, .02, .98) }); m.sale = true; m.peint(); atelier.regle(dt);
    }
    if (vif) atelier.ouvre(chantier.PIECES);
    return { mesure, tic, ton: (y) => (vif && y < haut + sec.offsetHeight ? (window.scrollY > haut + V * 3.1 ? 'page' : 'noir') : null) };
  }
  PAGES.agence = [page, vie, 'Agence'];
})();
