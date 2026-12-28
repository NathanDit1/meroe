/* table.js : la table des maquettes. Sur l'accueil, on y passe d'un type de projet à l'autre, puis la nuit tombe.
   Au bas des autres pages, on n'en voit que la fin : les trois maquettes ensemble, la nuit, et « Confier un projet ». */
(function () {
  'use strict';
  const { C, $, $$, part, mele, doux, borne, typo, geant, poseGeant, glisseLignes, mesures, atelier, camera, trajet, etat, glisse } = window.MEROE, E = C.expertise;
  const NOMS = C.types.map((t) => t.maquette), DEBUT = 2.85, FIN = 4.7;
  const lienExpertise = E.lien ? `<a class="lien" href="${E.lien}">Aller sur ${E.nom}</a>` : `<a class="lien" href="#expertise" data-provisoire>Aller sur ${E.nom}</a> <span class="fictif">[adresse à venir]</span>`;
  const combien = (t) => { const n = C.projets.filter((p) => p.type === t.id).length; return n > 1 ? 'Voir les ' + n + ' projets' : 'Voir le projet'; };
  const appel = `<h2 class="geant" data-dit="Commencer"><a href="#confier">${geant('Confier / un projet')}</a></h2><div class="table-texte table-appel" data-k="4"><p>${typo('Une maison, des logements ou un lieu ouvert au public : dites-nous ce que vous avez en tête.')}</p><p><a class="bouton" href="#confier">Commencer</a></p></div>`;
  const expertise = `<div class="table-texte table-expertise" data-k="3"><h2>${typo(E.titre)}</h2><p>${typo(E.texte)} ${lienExpertise}</p></div>`;

  function html(types) {
    const besoins = C.types.map((t, k) => `<h3 class="geant" data-k="${k}"><a href="#projets/${t.id}">${geant(t.besoin)}</a></h3><div class="table-texte" data-k="${k}"><p>${typo(t.aide)}</p><p><a class="lien" href="#projets/${t.id}">${combien(t)}</a></p></div>`);
    if (!atelier.possible()) return `<section class="table fixe">${types ? `<h2 class="table-titre la">${typo('Quel est votre projet ?')}</h2>${C.types.map((t, k) => `<div class="besoin-fixe">${besoins[k]}<img src="img/maquettes/${t.maquette}.webp" width="1500" height="${{ maison: 960, logements: 1100, lieu: 860 }[t.maquette]}" alt="" loading="lazy"></div>`).join('')}${expertise}` : ''}<div class="appel-fixe" data-ton="blanc">${appel}<img src="img/maquettes/nuit.webp" width="2000" height="600" alt="" loading="lazy"></div></section>`;
    return `<section class="table${types ? '' : ' courte'}"><div class="cadre">${types ? `<div class="table-tete"><h2>${typo('Quel est votre projet ?')}</h2><div role="group" aria-label="Types de projets">${C.types.map((t, k) => `<button type="button" data-k="${k}">${typo(t.besoin)}</button>`).join('')}</div></div>${besoins.join('')}${expertise}` : ''}<div class="appel">${appel}</div><div class="scene3d"></div></div></section>`;
  }

  /* Où sont posées les maquettes, et d'où on les regarde. Loin l'une de l'autre pendant les trois questions,
     rapprochées pour la vue d'ensemble. */
  function decor(M, V) {
    const { W, tel } = M, H = V, k = part(H, 620, 790);      // k : 0 sur un écran bas, 1 sur un écran normal
    const loin = { maison: { x: -56, y: 4, rot: 14 }, logements: { x: 0, y: 0, rot: 0 }, lieu: { x: 60, y: 6, rot: -8 } };
    const pres = tel ? { maison: { x: -10, y: -58, rot: 12 }, logements: { x: -15, y: 24, rot: 0 }, lieu: { x: -13, y: -26, rot: -6 } } : { maison: { x: -26, y: -16, rot: 14 }, logements: { x: 4, y: 12, rot: 0 }, lieu: { x: 46, y: -10, rot: -8 } };
    const vers = (n, p) => { const o = loin[n], a = o.rot * Math.PI / 180; return { x: o.x + p[0] * Math.cos(a) - p[1] * Math.sin(a), y: o.y + p[0] * Math.sin(a) + p[1] * Math.cos(a), z: p[2] }; };
    const cam = tel ? [
      { ...vers('maison', [6.6, 3, 4.4]), az: -14, el: 13, d: 62, ppm: Math.min(W / 13.2, H * .5 / 10.6), px: .5, py: .55 },
      { ...vers('logements', [14, 5, 8.6]), az: -22, el: 13, d: 120, ppm: Math.min(W / 27, H * .52 / 21), px: .5, py: .535 },
      { ...vers('lieu', [17, 2, 5]), az: 26, el: 13, d: 120, ppm: W / 31, px: .5, py: .565 },
      { x: 2, y: -10, z: 2, az: 8, el: 36, d: 260, ppm: Math.min(W / 58, H * .62 / 98), px: .5, py: .635 }, { x: 2, y: -10, z: 2, az: 3, el: 28, d: 260, ppm: Math.min(W / 57, H * .6 / 84), px: .5, py: .62 }
    ] : [
      { ...vers('maison', [9, 3, 3.6]), az: -18, el: 9, d: 62, ppm: Math.min(W * .60 / 20, H * .56 / 10.4), px: .6, py: .675 },
      { ...vers('logements', [16.5, 5, 7.6]), az: -25, el: 11, d: 125, ppm: Math.min(W * .60 / 40, H * .60 / 20.5), px: .59, py: .625 },
      { ...vers('lieu', [17, 3, 4.6]), az: 17, el: 11, d: 125, ppm: Math.min(W * .68 / 46, H * .46 / 15) * mele(.9, 1, k), px: .57, py: mele(.745, .72, k) },
      { x: 26, y: -3, z: 5, az: 9, el: 27, d: 240, ppm: Math.min(W * .93 / 116, H * .72 / 50), px: .485, py: .60 }, { x: 27, y: 0, z: 7, az: -5, el: 7.5, d: 200, ppm: Math.min(W * .95 / 118, H * .55 / 34) * mele(.92, 1, k), px: .5, py: mele(.695, .715, k) }
    ];
    return { loin, pres, long: [[0, 0, cam[0]], [.5, 1.05, cam[1]], [1.5, 2.05, cam[2]], [2.5, 3.2, cam[3]], [3.3, 4.55, cam[4]]], court: [[0, 0, cam[3]], [3.3, 4.55, cam[4]]] };
  }

  // un mot arrive par la droite et repart par la gauche, dans le sens où la table défile ; la deuxième ligne vient de plus loin
  const pousse = (el, x) => { if (el._x === x) return; el._x = x; el.style.visibility = Math.abs(x) >= 1 ? 'hidden' : 'visible'; $$('.ligne', el).forEach((l, k) => { l.firstElementChild.style.transform = `translate3d(${x * (108 + 46 * k)}%,0,0)`; }); };

  function vie(sec, types) {
    if (!sec) return null; const fixe = sec.classList.contains('fixe'), cadre = $('.cadre', sec), boite = $('.scene3d', sec), mots = $$('.geant[data-k]', sec), appels = $('.appel .geant', sec), textes = $$('.table-texte', sec), tete = $('.table-tete', sec), bs = tete ? $$('button', tete) : [];
    let haut = 0, V = 1, D = null, M = null, la = -2, menu = -2, vu = '', nuit = -1;
    bs.forEach((b, k) => b.addEventListener('click', () => glisse(haut + V * (k + (k ? .16 : .04)), 420)));
    function mesure() {
      M = mesures(); const L = M.W - 2 * M.m;
      if (fixe) { $$('.geant', sec).forEach((g) => poseGeant(g, L, $$('.ligne', g).length > 1 ? M.H * .42 : M.H * .34)); return; }
      V = cadre.offsetHeight; D = decor(M, V); vu = ''; const y0 = tete ? tete.offsetTop + tete.offsetHeight + (M.tel ? 8 : 10) : 0, k = part(M.H, 620, 790), b = part(M.H, 380, 640);
      mots.forEach((g) => { poseGeant(g, L, M.H * ($$('.ligne', g).length > 1 ? (M.tel ? .24 : mele(.32, mele(.37, .41, k), b)) : M.tel ? .19 : mele(.25, .3, b))); g.style.top = y0 + 'px'; g._x = null; });
      poseGeant(appels, L, M.H * (M.tel ? .28 : mele(.45, .5, k))); appels.style.top = M.t + (M.tel ? 16 : 10) + 'px'; appels._x = null;
      sec.style.height = Math.round(V * ((types ? FIN : FIN - DEBUT) + 1)) + 'px'; haut = sec.getBoundingClientRect().top + window.scrollY;
    }
    // l'heure qu'il est sur la table : de jour, puis au couchant, puis la nuit
    const lumiere = (n, l, mx) => ({ az: mele(150, 74 + mx * 34, n), el: mele(36, 15, n), soleil: mele(.98, .24, n), ciel: mele(.23, .012, n), noir: n, nuit: l, lampe: [27 + mx * 60, -10, 78], plaine: [-190, -140, 230, 150], ombre: 1, rebond: 1, expo: 1.06 });
    const FENETRES = [[-.28, .52], [.9, 1.52], [1.9, 2.52], [2.98, 3.46], [4.12, 9]];      // moments où chaque texte est lisible, une fois la caméra arrêtée
    function tic(t, dt) {
      if (fixe) return; const y = window.scrollY, q = (y - haut) / V; if (q > -2.4) atelier.presse = true; if (q < -1.15 || q > FIN + 1.2) return;
      const p = types ? q : q + DEBUT, n = doux(part(p, 3.4, 4.1)), l = part(p, 3.85, 4.3), g = types ? doux(part(p, 2.5, 3.2)) : 1;
      mots.forEach((m, k) => { const a = 1 - doux(part(p, k - (k ? .48 : .42), k + (k ? .06 : .02))), b = doux(part(p, k + .52, k + 1.06)); pousse(m, a > 0 ? a : -b); });
      glisseLignes(appels, 1 - doux(part(p, 3.72, 4.3)), 1);
      let i = -1; FENETRES.forEach(([a, b], k) => { if (p >= a && p < b) i = k; }); if (!types && i < 4) i = -1;
      if (i !== la) { la = i; textes.forEach((x) => x.classList.toggle('la', +x.dataset.k === i)); }
      const c0 = p > 2.6 || p < -.45 ? -1 : borne(Math.round(p - .28), 0, 2); if (tete && c0 !== menu) { menu = c0; tete.classList.toggle('la', c0 >= 0); bs.forEach((b, j) => j === c0 ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }
      if (n !== nuit) { nuit = n; const v = Math.round(255 * (1 - n)); cadre.style.backgroundColor = `rgb(${v},${v},${v})`; cadre.classList.toggle('nuit', n > .5); }
      const monte = types ? [part(p, -.8, .14), part(p, .42, 1.12), part(p, 1.42, 2.12)] : [part(q, -.95, -.2), part(q, -.8, -.05), part(q, -.65, .1)];
      const etatVu = [p, etat.mx, etat.my, M.W, M.H].map((v) => v.toFixed(4)).join() + NOMS.map((x) => atelier.prete(x)); if (etatVu === vu && atelier.chez(boite)) return;
      const m = atelier.prend(boite); if (!m) return; vu = etatVu; const c = trajet(types ? D.long : D.court, p), balance = borne(p, 0, 3) - Math.round(borne(p, 0, 2)); c.az += etat.mx * (n > .5 ? 3 : 6) + (types && p < 2.5 ? balance * 9 : 0); c.el += etat.my * 1.5;
      m.cam = camera(c, M.W, V); m.lum = lumiere(n, l, etat.mx); m.vues = null; const loin = p < 2.46 && types, seul = [p < 1.08, p < 2.08, true];
      m.objets = NOMS.map((x, j) => { const A = D.loin[x], B = D.pres[x]; return { m: x, x: mele(A.x, B.x, g), y: mele(A.y, B.y, g), rot: mele(A.rot, B.rot, g), la: monte[j] > 0 && (!loin || seul[j]), monte: monte[j], vol: x === 'maison' ? 7 : 12, plein: Float32Array.from([1, 1, 1, 1, 1, 0, monte[j], 1]) }; }); m.sale = true; m.peint(); atelier.regle(dt);
    }
    return { mesure, tic, ouvre: () => { if (!fixe) atelier.ouvre(NOMS, true); }, ton(y) { if (fixe || y < haut || y > haut + sec.offsetHeight) return null; if (window.scrollY < haut - 1) return 'page'; const p = (window.scrollY - haut) / V + (types ? 0 : DEBUT); return p > 3.76 ? 'blanc' : 'noir'; } };
  }
  window.MEROE.table = { html, vie, lienExpertise };
})();
