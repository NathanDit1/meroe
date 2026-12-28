/* page-agence.js : la maison s'ouvre en trois. En haut le dessin, au milieu la charpente, en bas ce qui est bâti :
   un métier par niveau. Puis trois maisons côte à côte, une par mission. */
(function () {
  'use strict';
  const { C, $, $$, borne, mele, part, doux, cale, typo, attr, bouge, etat, signe, image, geant, poseGeant, glisseLignes, mesures, enRangs, mesureRangs, poseRangs, atelier, camera, trajet, PAGES } = window.MEROE, A = C.agence, M = C.meroe;
  const MISSIONS = Object.keys(C.missions), VUES = ['dessin', 'charpente', 'base'];

  function page() {
    const vif = atelier.possible(), pole = (q) => `<p>${typo(q.texte)}</p><p class="detail">${typo(q.detail)}</p>`;
    const intro = typo('L’agence réunit trois pôles : l’architecture, l’ingénierie et la maîtrise d’œuvre. Ils se suivent, du dessin au chantier.'), titre = 'Trois métiers, / un même projet.';
    const ouverture = vif ? `<section class="ouvrage" data-ton="noir"><div class="cadre"><h1 class="geant titre-agence">${geant(titre)}</h1><div class="paroi">${C.poles.map((q, k) => `<h2 class="geant" data-k="${k}">${geant(q.nom, 1)}</h2>`).join('')}</div><div class="table-texte" data-k="0"><p>${intro}</p></div>${C.poles.map((q, k) => `<div class="table-texte" data-k="${k + 1}">${pole(q)}</div>`).join('')}<div class="scene3d"></div><svg class="rappels" aria-hidden="true"><path/></svg></div></section>`
      : `<section class="ouvrage fixe" data-ton="page"><h1 class="geant titre-agence">${geant(titre)}</h1><p class="intro-agence">${intro}</p>${C.poles.map((q, k) => `<div class="pole-fixe"><div><h2>${q.nom}</h2>${pole(q)}</div><img src="img/maquettes/${VUES[k]}.webp" width="1200" height="900" alt="" loading="lazy"></div>`).join('')}</section>`;
    return `${ouverture}
<section class="missions" data-ton="page"><h2 class="geant">${geant('Vous n’avez pas toujours / besoin des trois.')}</h2><ul>${MISSIONS.map((id) => { const m = C.missions[id]; return `<li><img src="img/maquettes/${id}.webp" width="1200" height="760" alt="" loading="lazy"><h3>${signe(m.rangs)} ${m.nom}</h3><p>${typo(m.pour)}</p><p>${typo(m.offre)}</p></li>`; }).join('')}</ul><p class="hypothese">${typo('[Quels pôles interviennent pour un permis seul, ou pour des travaux seuls : à confirmer avec l’agence.]')}</p></section>
<section class="lieu" data-ton="blanc"><div class="cadre"><div class="plan">${bouge() ? enRangs(`<img src="${M.image}" alt="" loading="lazy" decoding="async">`) : `<img src="${M.image}" alt="${attr(M.alt)}" loading="lazy">`}</div><div class="voile"></div><h2 class="geant">${geant('Méroé, / rang après rang.')}</h2><div class="lieu-texte"><p>${typo(M.texte)}</p><p>${typo(A.origine)}</p></div></div></section>
<section class="equipe" data-ton="page"><h2>L’équipe</h2><ul>${A.equipe.map((q, k) => `<li><div class="portrait"><img src="${q.photo || `img/maquettes/equipe-${k % 3 + 1}.webp`}" alt="" loading="lazy"></div><h3>${q.nom}</h3><p class="fictif">${q.role}</p></li>`).join('')}</ul></section>`;
  }

  /* Moments de la scène, en hauteurs d'écran : ouverture, puis un arrêt par niveau, puis les trois maisons. */
  const T = { ouvre: [.35, 1.05], ing: [1.5, 2.05], moe: [2.5, 3.05], ferme: [3.5, 4.25] }, ECART = 25;
  // de combien montent l'étage et le toit, en mètres ; et les coins de l'étage, pour les lignes de rappel
  const MONTE = { ordi: [5.4, 13], tel: [16, 32] }, COINS = (z) => { const a = z / 3, b = 8.4 - a, c = 7.8 - a; return [[a, c], [a, a], [b, a]]; };
  function vues(S, V, vide) {
    const { W, m, tel } = S, H = V;
    if (tel) return [
      { x: 6.4, y: 3, z: 4.2, az: -16, el: 10, d: 62, ppm: Math.min(W / 13.4, H * .46 / 10.6), px: .5, py: .56 },
      { x: 4.4, y: 4, z: 7.2 + MONTE.tel[1], az: -28, el: 11, d: 50, ppm: Math.min(W / 8.6, H * .34 / 4.6), px: .5, py: .46 },
      { x: 4.4, y: 4, z: 4.5 + MONTE.tel[0], az: -36, el: 17, d: 50, ppm: Math.min(W / 10, H * .32 / 5.4), px: .5, py: .47 },
      { x: 5.6, y: 2.4, z: 1.2, az: -24, el: 40, d: 60, ppm: W / 14.4, px: .5, py: .475 },
      { x: 6.4, y: 3, z: 4.2, az: -10, el: 10, d: 62, ppm: Math.min(W / 13.4, H * .5 / 10.6), px: .5, py: .56 }
    ];
    return [
      { x: 8.6, y: 3, z: 3.8, az: -18, el: 9, d: 62, ppm: Math.min(W * .56 / 20, H * .5 / 10.4), px: .665, py: .735 },
      { x: 4.6, y: 4, z: 7 + MONTE.ordi[1], az: -28, el: 11, d: 50, ppm: Math.min(W / 17.4, H / 9.8), px: .6, py: .60 },
      { x: 4.6, y: 4, z: 4.4 + MONTE.ordi[0], az: -36, el: 17, d: 50, ppm: Math.min(W / 18.5, H / 10.2), px: .6, py: .61 },
      { x: 8.6, y: 2.6, z: 1.2, az: -24, el: 37, d: 60, ppm: Math.min(W / 30, H / 16.4), px: .625, py: .655 },
      { x: 8.6, y: 3, z: 3.6, az: -7, el: 10, d: 170, ppm: Math.min((W - 2 * m) / 3 / ECART, (vide[1] - vide[0]) / 11), px: .49, py: (vide[0] + (vide[1] - vide[0]) * .62) / H }
    ];
  }

  function vie(vue) {
    const sec = $('.ouvrage', vue), vif = !sec.classList.contains('fixe'), cadre = $('.cadre', sec), boite = $('.scene3d', sec), titre = $('.titre-agence', vue), mots = $$('.paroi .geant', vue), textes = $$('.table-texte', sec), missions = $('.missions', vue), mTitre = $('.geant', missions), lieu = $('.lieu', vue), plan = $('.plan', lieu), lTitre = $('.geant', lieu), lTexte = $('.lieu-texte', lieu), lVoile = $('.voile', lieu), rappels = $('.rappels path', sec);
    let S, haut = 0, V = 1, fin = 4, D = null, la = -2, vu = '', debut = 0, yl = 0, hl = 1, H = 1, surScene = null;
    function mesure() {
      S = mesures(); H = S.H; const L = S.W - 2 * S.m, b = part(H, 380, 640); vu = ''; poseGeant(titre, L, H * (S.tel ? .27 : mele(.4, .46, b)));      // b : 0 sur un écran très bas, comme un téléphone couché
      if (vif) {
        V = cadre.offsetHeight; const ici = !S.tel; if (ici !== surScene) { surScene = ici; if (ici) cadre.insertBefore(missions, boite); else sec.after(missions); missions.classList.toggle('sur-scene', ici); if (ici) missions.removeAttribute('data-ton'); else missions.dataset.ton = 'page'; }
        fin = S.tel ? 4.0 : 5.0; sec.style.height = Math.round(V * (fin + 1)) + 'px'; haut = sec.getBoundingClientRect().top + window.scrollY; titre.style.top = S.t + (S.tel ? 14 : 12) + 'px'; mots.forEach((g) => { poseGeant(g, L, H * (S.tel ? .17 : mele(.23, .3, b))); g._y = null; });
      }
      const ht = poseGeant(mTitre, L, H * (S.tel ? .24 : vif ? .29 : .42)); if (vif && !S.tel) mTitre.style.top = S.t + 12 + 'px';
      if (vif) D = vues(S, V, [S.t + 12 + ht, S.tel ? V : $('ul', missions).offsetTop - 14]);
      poseGeant(lTitre, L, H * (S.tel ? .3 : mele(.31, .4, b))); if (bouge()) mesureRangs(plan, $('.cadre', lieu).offsetHeight); yl = lieu.getBoundingClientRect().top + window.scrollY; hl = lieu.offsetHeight;
    }
    const etage = (p) => doux(part(p, ...T.ing)) + doux(part(p, ...T.moe));
    function tic(t, dt) {
      const y = window.scrollY; if (bouge() && y + H > yl - 60 && y < yl + hl + 60) { const q = part((y + H - yl) / H, .12, 1); poseRangs(plan, .001 + .999 * q, 46); lVoile.style.opacity = part(q, .7, 1); glisseLignes(lTitre, 1 - doux(part((y + H - yl) / H, .72, 1.12)), 1); lTexte.classList.toggle('la', y > yl + H * .06); }
      if (!vif) return; const p = (y - haut) / V; if (p > fin + 1.1) return; if (!debut) debut = t; const e = borne((t - debut) / 1500), arrive = atelier.prete('maison');
      const sort = doux(part(p, .32, .8)); glisseLignes(titre, sort > 0 ? sort : 1 - cale(e), 0);
      // les mots des trois métiers sont écrits sur la paroi du fond : ils défilent avec les niveaux
      const c = etage(p), a = 1 - doux(part(p, .5, 1.05)), f = doux(part(p, 3.45, 3.95)); mots.forEach((g, k) => { const yy = k === 0 && a > 0 ? -a * 1.1 : (k - c) * 1.12 - (k === 2 ? f * 1.12 : 0), v = Math.round(yy * V * 10) / 10; if (g._y === v) return; g._y = v; g.style.transform = `translate3d(0,${v}px,0)`; g.style.visibility = Math.abs(yy) >= 1 ? 'hidden' : 'visible'; });
      const n = p < .34 ? (e > .3 ? 0 : -1) : p < .92 ? -1 : p < 1.52 ? 1 : p < 1.9 ? -1 : p < 2.52 ? 2 : p < 2.9 ? -1 : p < 3.5 ? 3 : -1; if (n !== la) { la = n; textes.forEach((x) => x.classList.toggle('la', +x.dataset.k === n)); }
      if (surScene) { glisseLignes(mTitre, 1 - doux(part(p, 3.65, 4.2)), 0); missions.classList.toggle('la', p > 4.02); }
      const cle = [p, e, etat.mx, etat.my, S.W, S.H].map((v) => v.toFixed(4)).join() + arrive; if (cle === vu && atelier.chez(boite)) return;
      const q = atelier.prend(boite); if (!q) return; vu = cle; if (q._t0 == null || !arrive) q._t0 = t; const pose = part(t - q._t0, 0, 1900); if (pose < 1) vu = '';
      const o = doux(part(p, ...T.ouvre)) * (1 - doux(part(p, T.ferme[0], T.ferme[1] - .1))), s = doux(part(p, T.moe[0] - .1, T.moe[1])) * (1 - doux(part(p, ...T.ferme))), g = doux(part(p, ...T.ferme)), chantier = surScene && p > 3.4, x = o > .22 || chantier;
      const cam = trajet([[0, 0, D[0]], [...T.ouvre, D[1]], [...T.ing, D[2]], [...T.moe, D[3]], [...T.ferme, D[4]]], p); cam.az += etat.mx * 6 + (p < .4 ? (1 - cale(pose)) * -14 : 0); cam.el += etat.my * 1.5; q.cam = camera(cam, S.W, V);
      const N = S.tel ? MONTE.tel : MONTE.ordi, n1 = N[0] * o + 24 * s, n2 = N[1] * o + 26 * s, lignes = part(o, .04, .22), maison = { m: 'maison', monte: pose, vol: 7, dec: [0, n1, n2, 0, 1.4 * o + 26 * s, n1, 0, 0], eclate: o, haut: n2, ep: 1.4, plein: [1, x ? 0 : 1, chantier && p > 3.8 ? 0 : 1, 1, 1, x ? 1 : 0, 1, 1], trait: [0, chantier ? Math.max(g, lignes * (1 - part(o, .5, .85))) : lignes * (1 - part(o, .5, .85)), Math.max(part(o, .3, .8), surScene ? part(p, 3.4, 3.5) : 0), 0, 0, 0, 0, 0] };
      q.vues = null; q.lum = { plaine: [-90, -70, 110, 80], ombre: 1 }; q.objets = [maison];
      if (surScene && p > 3.45) { const l = part(p, 3.6, 4.15); q.objets.push({ m: 'maison', x: -ECART, plein: [0, 0, 0, 0, 0, 0, 0, 0], trait: [l, l, l, l, l, 0, 0, l], ep: 1.2 }, { m: 'maison', x: ECART, monte: part(p, 3.5, 4.3), la: p > 3.5, vol: 7 }); }
      q.sale = true; q.peint(); atelier.regle(dt);
      // lignes de rappel, comme sur une vue éclatée : elles relient les niveaux par leurs coins
      const pt = (a, z) => q.projette([a[0], a[1], z]).map((v) => v.toFixed(1)).join(' '), fil = part(o, .3, .8) * (1 - s); rappels.setAttribute('d', fil > 0 ? COINS(6).map((a) => `M${pt(a, 6 + n1)}L${pt(a, 6 + n2)}`).join('') + COINS(3).map((a) => `M${pt(a, 3)}L${pt(a, 3.05 + n1)}`).join('') : ''); rappels.style.opacity = fil;
    }
    if (vif) atelier.ouvre(['maison']);
    return { mesure, tic, ton: (y) => (vif && window.scrollY > haut + V * fin + 2 && y < haut + sec.offsetHeight ? 'page' : null) };
  }
  PAGES.agence = [page, vie, 'Agence'];
})();
