/* chantier.js : une seule maison, trois métiers, en 3D et en direct. On lui donne un état, elle rend les pièces à dessiner.
   Architecture : le plan se trace, ses murs se remplissent de noir, puis la coupe monte et la maison sort du plan.
   Ingénierie   : la coupe redescend et laisse l'ossature ; le vent la pousse, l'acier la tient, les efforts descendent.
   Maîtrise d'œuvre : la grue pose les murs rang par rang, puis la maison finie prend leur place. */
(function (G) {
  'use strict';
  const { borne, part, mele, doux, lisse } = G.MEROE, PIECES = ['maison', 'ossature', 'air', 'blocs', 'grue', 'fleche', 'cable', 'charge'], PIED = [12.6, -3.4];
  const huit = (v) => new Float32Array(8).fill(v), plein = (q) => Float32Array.from(q);

  // le chemin du crochet : il suit les blocs dans l'ordre où ils se posent
  let chemin = null;
  function suit(t) {
    if (!chemin) { const B = G.VOLUMES.blocs().V.map((s) => { const c = [0, 0, 0]; s.p.forEach((p) => { c[0] += p[0] / 8; c[1] += p[1] / 8; c[2] = Math.max(c[2], p[2]); }); return [s.t0, ...c]; }).sort((a, b) => a[0] - b[0]), N = 90; chemin = []; for (let i = 0; i <= N; i++) { let w = 0; const r = [0, 0, 0]; B.forEach((b) => { const d = (b[0] - i / N) / .022, k = Math.exp(-d * d); w += k; r[0] += b[1] * k; r[1] += b[2] * k; r[2] += b[3] * k; }); chemin.push(r.map((x) => x / w)); } }
    const x = borne(t) * (chemin.length - 1), i = Math.min(chemin.length - 2, Math.floor(x)), f = x - i; return chemin[i].map((v, k) => mele(v, chemin[i + 1][k], f));
  }

  /* e : coupe (m), trace, trait, sol, ossature, air, souffle, vent [x, y], croix, efforts, flux, murs, fini (m), grue, vise [x, y, z], abords
     coupe  : la maison n'est visible que sous cette hauteur ; fini : hauteur déjà terminée, qui remplace les blocs */
  function objets(e) {
    const L = [], H = 9.6, sol = e.sol == null ? 1 : e.sol, c = e.coupe == null ? -1 : e.coupe, f = e.fini || 0, haut = Math.max(c, f), entiere = haut > H;
    // la maison finie, coupée à la hauteur voulue ; sa couche 3 (terrain, arbres, passants) arrive à part
    if (haut > .02 || sol > 0) L.push({ m: 'maison', tranche: entiere ? null : [-9, Math.max(haut, .02)], plein: plein([1, 1, 1, e.abords > 0 ? 1 : 0, 1, 0, sol, 1]), monte: plein([1, 1, 1, e.abords || 0, 1, 1, 1, 1]), vol: 3, contact: borne(haut / 5) });
    if (e.trait > 0) L.push({ m: 'maison', tranche: [-9, e.traitHaut == null ? 1.3 : e.traitHaut], plein: huit(0), trait: plein([e.trait, 0, 0, 0, 0, 0, 0, e.trait]), trace: e.trace, ep: e.ep || 1.4 });
    if (e.ossature > 0) L.push({ m: 'ossature', tranche: [c > 0 ? c : -9, 99], monte: plein([e.ossature, e.ossature, e.ossature, 0, e.croix || 0, e.ossature, 0, e.ossature]), vol: 2.4, pas: .12, vent: e.vent, efforts: e.efforts, flux: e.flux, plein: huit(1) });
    const s = e.airEch || 1;                               // sur téléphone, le vent reste sous le texte
    if (e.air > 0) [0, 1].forEach((k) => L.push({ m: 'air', ech: s, x: -12 + ((e.souffle || 0) % 1 - k) * G.VOLUMES.AIR * s, y: 0, trait: huit(e.air), plein: huit(0), ep: e.ep || 1.5, bornes: e.bornes || [-11, -3, 17, 26] }));
    if (e.murs > 0 && f < H) L.push({ m: 'blocs', tranche: [f > 0 ? f : -9, 99], monte: huit(e.murs), vol: 1.7, pas: .035, plein: huit(1) });
    if (e.grue > 0) {
      const g = e.grue, HG = G.VOLUMES.HG, v = e.vise || [4, 4, 4], a = Math.atan2(v[1] - PIED[1], v[0] - PIED[0]), r = borne(Math.hypot(v[0] - PIED[0], v[1] - PIED[1]), 2.5, 17.4), x = PIED[0] + Math.cos(a) * r, y = PIED[1] + Math.sin(a) * r, bas = (1 - part(g, .3, 1)) * -1, z = HG + .3, crochet = Math.min(z - 1.2, v[2] + 3.4), o = { plein: huit(1), vol: 2, pas: .4 };
      L.push(Object.assign({ m: 'grue', x: PIED[0], y: PIED[1], monte: huit(part(g, 0, .6)) }, o), Object.assign({ m: 'fleche', x: PIED[0], y: PIED[1], z: HG, rot: a * 180 / Math.PI, monte: huit(part(g, .5, 1)) }, o));
      if (g >= 1 && bas === 0) L.push({ m: 'cable', x, y, z, rot: a * 180 / Math.PI, tranche: [-(z - crochet), 99], plein: huit(1) }, { m: 'charge', x, y, z: crochet, rot: a * 180 / Math.PI * .4, monte: plein([1, e.charge === false ? 0 : 1, 1, 1, 1, 1, 1, 1]), vol: 0, plein: huit(1) });
    }
    return L;
  }
  G.MEROE.chantier = { objets, suit, PIECES, HAUT: 9.6 };
})(window);
