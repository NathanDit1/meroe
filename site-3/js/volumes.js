/* volumes.js : les trois maquettes blanches, décrites en mètres (x à droite, y vers le fond, z vers le haut).
   Chaque maquette est faite de pièces simples, percées de portes et de fenêtres. Le même fichier sert à calculer
   la lumière (une fois pour toutes, dans lumieres.js) et à dessiner la maquette sur la page (maquette.js). */
(function (racine) {
  const fabrique = function (G) {
  'use strict';
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1)), mix = (a, b, t) => add(a, mul(sub(b, a), t));
  const hasard = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- Pièces ---------- */
  const FACES = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  function piece(p, o) {
    const c = mul(p.reduce(add, [0, 0, 0]), 1 / 8), plans = FACES.map((f) => {
      let n = cross(sub(p[f[1]], p[f[0]]), sub(p[f[2]], p[f[0]])); if (len(n) < 1e-9) n = cross(sub(p[f[2]], p[f[0]]), sub(p[f[3]], p[f[0]]));
      n = unit(n); let d = dot(n, p[f[0]]); if (dot(n, c) > d) { n = mul(n, -1); d = -d; } return [n[0], n[1], n[2], d];
    });
    return Object.assign({ p, plans, trous: [], c: 0, fin: 0 }, o);
  }
  const boite = (x0, y0, z0, x1, y1, z1, o) => piece([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], o);
  // tronc de pyramide : chaque côté rentre de k mètre par mètre de haut (k = [ouest, est, sud, nord]) à partir du niveau zr
  function tronc(x0, y0, x1, y1, z0, z1, k, o, zr) { zr = zr || 0; const K = Array.isArray(k) ? k : [k, k, k, k], a = z0 - zr, b = z1 - zr, q = (h, z) => [[x0 + h * K[0], y0 + h * K[2], z], [x1 - h * K[1], y0 + h * K[2], z], [x1 - h * K[1], y1 - h * K[3], z], [x0 + h * K[0], y1 - h * K[3], z]]; return piece(q(a, z0).concat(q(b, z1)), o); }
  function barre(a, b, w, h, haut, o) {
    const d = unit(sub(b, a)); let u = haut || [0, 0, 1]; if (Math.abs(dot(d, u)) > .98) u = [0, 1, 0];
    const l = unit(cross(d, u)), v = unit(cross(l, d)), L = mul(l, w / 2), V = mul(v, h / 2), q = (p, i, j) => add(p, add(mul(L, i), mul(V, j)));
    return piece([q(a, -1, -1), q(a, 1, -1), q(a, 1, 1), q(a, -1, 1), q(b, -1, -1), q(b, 1, -1), q(b, 1, 1), q(b, -1, 1)], o);
  }
  const tige = (a, b, r, o) => Object.assign({ rond: 1, a, b, r, c: 3, fin: 1 }, o);

  // arbre d'hiver : des branches qui se divisent
  function arbre(x, y, z, h, graine, niv, o) {
    const R = hasard(graine), out = [];
    const pousse = (a, d, l, r, n) => {
      const b = add(a, mul(d, l)), m = add(mix(a, b, .5), mul([R() - .5, R() - .5, R() * .3], l * .1));
      out.push(tige(a, m, r, o), tige(m, b, r * .9, o)); if (n <= 0) return;
      const k = n > niv - 2 ? 2 : R() < .42 ? 3 : 2, t0 = R() * 6.28;
      for (let i = 0; i < k; i++) {
        const t = t0 + i * 6.283 / k + (R() - .5) * .8, ouv = .3 + R() * .34, e1 = unit(cross(d, Math.abs(d[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), e2 = cross(d, e1);
        const q = add(mul(d, Math.cos(ouv)), mul(add(mul(e1, Math.cos(t)), mul(e2, Math.sin(t))), Math.sin(ouv)));
        pousse(b, unit([q[0], q[1], q[2] + .14]), l * (.7 + R() * .16), r * (k === 3 ? .58 : .66), n - 1);
      }
    };
    pousse([x, y, z], unit([R() * .06 - .03, R() * .06 - .03, 1]), h * .25, h * .0135, niv); return out;
  }
  // silhouette de maquette
  function passant(x, y, z, h, pas, ang, o) {
    const k = h / 1.72, e = pas == null ? .1 : pas, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), P = (d) => [x + (d[0] * ca - d[1] * sa) * k, y + (d[0] * sa + d[1] * ca) * k, z + d[2] * k];
    return [[[-.08, e, .0], [-.085, e * .4, .48], .052], [[-.085, e * .4, .48], [-.07, 0, .9], .074], [[.08, -e, .0], [.085, -e * .5, .48], .052], [[.085, -e * .5, .48], [.07, 0, .9], .074], [[-.06, 0, .82], [-.09, 0, 1.34], .09], [[.06, 0, .82], [.09, 0, 1.34], .09], [[0, -.02, .8], [0, 0, 1.36], .11], [[0, 0, 1.38], [0, 0, 1.52], .05],
      [[-.2, 0, 1.36], [-.235, .02, 1.1], .043], [[-.235, .02, 1.1], [-.215, -.05, .84], .036], [[.2, 0, 1.36], [.235, .02, 1.1], .043], [[.235, .02, 1.1], [.215, .05, .84], .036], [[-.17, 0, 1.38], [.17, 0, 1.38], .055], [[0, -.012, 1.585], [0, .012, 1.64], .09]].map((q) => tige(P(q[0]), P(q[1]), q[2] * k, Object.assign({ gens: 1 }, o)));
  }

  /* ---------- 1. Une maison ----------
     Couches : 0 = base en pierre, 1 = étage, 2 = sommet, 3 = sol, arbres, passants, 4 = toit de l'aile, 5 = charpente de l'étage,
     6 = le sol autour (dans maquette.js), 7 = murs et meubles de l'aile */
  const F = 1 / 3;
  function maison() {
    const V = [], X = 8.4, Y = 7.8, W = { x0: 7.3, x1: 17.6, y0: 2.7, y1: 7.5, z: 2.82 };
    const fen = (c, face, a0, a1, z0, z1, av) => {              // fenêtre à cadre saillant : renvoie le percement
      const f = z0 * F - (av == null ? .16 : av), fond = z1 * F + .35, e = .07, b = face === 'S' ? (u0, d0, w0, u1, d1, w1, o) => boite(u0, d0, w0, u1, d1, w1, o) : (u0, d0, w0, u1, d1, w1, o) => boite(d0, u0, w0, d1, u1, w1, o), o = { c, fin: 1 };
      V.push(b(a0 - e, f, z0 - e, a1 + e, fond, z0, o), b(a0 - e, f, z1, a1 + e, fond, z1 + e, o), b(a0 - e, f, z0, a0, fond, z1, o), b(a1, f, z0, a1 + e, fond, z1, o));
      const n = Math.round((a1 - a0) / 1.15); for (let i = 1; i < n; i++) { const u = a0 + (a1 - a0) * i / n; V.push(b(u - .025, f + .12, z0, u + .025, f + .2, z1, o)); }
      return b(a0, f - .3, z0, a1, fond + .3, z1);
    };
    const salle = (z0, z1) => { const e = .42; return tronc(e, e, X - e, Y - e, z0, z1, F, { dedans: 1 }); };
    V.push(boite(-.9, -3.1, 0, 19.4, 8.9, .1, { c: 3 }));
    // base : l'entrée, la cuisine
    const porte = boite(4.02, -3, .14, 5.02, 1.6, 2.38);
    V.push(tronc(0, 0, X, Y, .1, 3, F, { c: 0, rangs: 1, trous: [porte, salle(.14, 3.4), fen(0, 'S', 1.45, 2.75, .95, 2.35, .1), fen(0, 'S', 6, 7.05, .14, 2.35, .1), fen(0, 'O', 2.1, 3.1, .95, 2.35, .1), boite(6.6, 3.4, .14, 9, 5.6, 2.4)] }));
    const mole = (a, b, c, d) => piece([[a, -1.25, .1], [b, -1.25, .1], [b, .6, .1], [a, .6, .1], [c, -1.12, 2.86], [d, -1.12, 2.86], [d, 1.3, 2.86], [c, 1.3, 2.86]], { c: 0 });
    V.push(mole(3.12, 4.02, 3.24, 3.98), mole(5.02, 5.92, 5.06, 5.8), boite(3.96, -.86, 2.34, 5.08, 1.2, 2.6, { c: 0 }));
    const f0 = { c: 0, fin: 1 };
    V.push(boite(4.6, 2.2, .14, 4.72, 6.9, 2.6, f0), boite(1.1, 4.3, .14, 3.3, 4.42, 2.6, f0), boite(1.05, 6.2, .14, 4.2, 6.85, 1.05, f0), boite(1.9, 5, .14, 3.4, 5.6, 1.05, f0));
    for (let i = 0; i < 9; i++) V.push(boite(5.1, 6.6 - i * .28, .14, 6.1, 6.88 - i * .28, .14 + (i + 1) * .3, f0));
    const f7 = { c: 7, fin: 1 };
    // aile basse : la pièce à vivre
    V.push(boite(W.x0 + .3, W.y1 - .35, .1, W.x1, W.y1, W.z, { c: 7, rangs: 1 }), boite(W.x1 - .4, W.y0 + .55, .1, W.x1, W.y1 - .35, W.z, { c: 7, rangs: 1 }));
    for (let i = 0; i < 5; i++) { const x = 8.35 + i * 2.28; V.push(boite(x - .05, W.y0 - .72, .1, x + .05, W.y0 - .62, W.z, f7)); }
    for (let i = 0; i <= 7; i++) { const x = 7.95 + i * 1.325; V.push(boite(x - .025, W.y0 + .28, .1, x + .025, W.y0 + .38, W.z, f7)); }
    V.push(boite(11.2, 4.4, .8, 13.9, 5.4, .88, f7), boite(11.35, 4.6, .1, 11.45, 5.2, .8, f7), boite(13.65, 4.6, .1, 13.75, 5.2, .8, f7));
    for (let i = 0; i < 3; i++) [3.92, 5.55].forEach((y) => V.push(boite(11.5 + i * .82, y, .1, 11.92 + i * .82, y + .36, .55, f7)));
    V.push(boite(15, 4.1, .1, 16.8, 4.95, .5, f7), boite(15, 4.85, .5, 16.8, 5.05, .9, f7), boite(8.4, 6.5, .1, 10.2, 7.1, 1.1, f7));
    V.push(boite(W.x0 - .05, W.y0 - 1, W.z, W.x1 + .7, W.y1 + .2, W.z + .24, { c: 4 }), boite(10.6, -1.75, .1, 15.4, -1.2, .52, { c: 3 }));
    // étage : ses murs, et la charpente qu'ils cachent
    const f2 = [fen(1, 'S', 2.35, 3.65, 3.95, 5.35), fen(1, 'S', 4.6, 6.35, 3.95, 5.35), fen(1, 'O', 3, 4.7, 3.95, 5.35)];
    V.push(tronc(0, 0, X, Y, 3.05, 6, F, { c: 1, trous: [salle(3.24, 6.4)].concat(f2) }));
    const o5 = { c: 5, fin: 1 }, S = (x, z) => [x, z * F, z], N = (x, z) => [x, Y - z * F, z], O = (y, z) => [z * F, y, z], E = (y, z) => [X - z * F, y, z], za = 3.24, zb = 5.98;
    V.push(tronc(0, 0, X, Y, 3.05, 3.24, F, o5));
    [[0, 0, 1, 1], [X, 0, -1, 1], [X, Y, -1, -1], [0, Y, 1, -1]].forEach((c) => V.push(barre([c[0] + c[2] * za * F, c[1] + c[3] * za * F, za], [c[0] + c[2] * zb * F, c[1] + c[3] * zb * F, zb], .2, .2, [c[2], c[3], 0], o5)));
    for (let x = 2.1; x < 6.6; x += .84) V.push(barre(S(x, za), S(x, zb), .09, .2, [0, 1, 0], o5), barre(N(x, za), N(x, zb), .09, .2, [0, 1, 0], o5));
    for (let y = 2.1; y < 6; y += .9) V.push(barre(O(y, za), O(y, zb), .09, .2, [1, 0, 0], o5), barre(E(y, za), E(y, zb), .09, .2, [1, 0, 0], o5));
    [4.6, 5.88].forEach((z) => { const a = z * F; V.push(barre([a, a, z], [X - a, a, z], .16, .2, null, o5), barre([a, Y - a, z], [X - a, Y - a, z], .16, .2, null, o5), barre([a, a, z], [a, Y - a, z], .16, .2, null, o5), barre([X - a, a, z], [X - a, Y - a, z], .16, .2, null, o5)); });
    for (let x = 2.7; x < 6; x += .72) V.push(barre([x, 2, 5.86], [x, Y - 2, 5.86], .08, .22, null, o5));
    // sommet : les chambres sous le toit
    V.push(tronc(0, 0, X, Y, 6, 9, F, { c: 2, trous: [salle(6.2, 8.62), fen(2, 'S', 3.55, 4.85, 6.75, 7.95), fen(2, 'O', 3.35, 4.5, 6.75, 7.95)] }));
    V.push(boite(X / 2 - .8, Y / 2 - .55, 9, X / 2 + .8, Y / 2 + .55, 9.16, { c: 2, fin: 1 }));
    V.push(...arbre(13.6, 11.6, 0, 10.6, 11, 7), ...arbre(19.8, 9.6, 0, 8.4, 29, 7), ...passant(8.05, -1.5, .1, 1.75, .1, .5), ...passant(7.45, -1.7, .1, 1.16, .07, .35), ...passant(14.2, -.4, .1, 1.7, .04, 2.2));
    return { nom: 'maison', V, sol: [-17, -14, 31, 24], centre: [8.2, 3, 3.1], rayon: 12 };
  }

  /* ---------- 2. Des logements ---------- */
  function logements() {
    const V = [], k = [.09, .09, .09, .04], et = 3.05, g = { fin: 1 };
    V.push(boite(-3.2, -6.4, 0, 36.4, 17.4, .12, { c: 3 }));
    const bloc = (x0, x1, n, dg, dd, prof) => {
      for (let i = 0; i < n; i++) {
        const a = x0 + dg * i, b = x1 - dd * i, y0 = prof * i, z0 = .12 + i * et, z1 = z0 + et, c = Math.min(2, i), trous = [], haut = i === n - 1;
        const nb = Math.max(1, Math.floor((b - a - .9) / 2.55)), pas = (b - a - .9) / nb;
        for (let j = 0; j < nb; j++) {
          const u = a + .45 + pas * j + pas * .17, w = pas * .66, bas = i ? .12 : .02, h = i ? 2.42 : 2.62;
          trous.push(boite(u, y0 - 1, z0 + bas, u + w, y0 + 2.6, z0 + h, { dedans: 1 }));
          V.push(boite(u + w * .5 - .03, y0 + .62, z0 + bas, u + w * .5 + .03, y0 + .7, z0 + h, { c, fin: 1 }));
          if (i && j % 2 === 0) V.push(boite(u, y0 + .3, z0 + bas, u + w, y0 + .34, z0 + 1.0, { c, fin: 1 }));
        }
        // fenêtres des pignons et de l'arrière
        for (let j = 0; j < 3; j++) { const v = y0 + 2.6 + j * 3.1; if (v + 1.3 < 13) { trous.push(boite(a - 1, v, z0 + .9, a + 1.8, v + 1.2, z0 + 2.3, { dedans: 1 }), boite(b - 1.8, v, z0 + .9, b + 1, v + 1.2, z0 + 2.3, { dedans: 1 })); } }
        V.push(tronc(a, y0, b, 13.6, z0, z1, k, { c, trous, rangs: i === 0 ? 1 : 0 }, z0));
        // la terrasse du dessus : un muret, quelques bacs
        if (!haut) { const m = .16, zz = z1, r = et * .09; V.push(boite(a + r, y0 + r, zz, b - r, y0 + r + m, zz + .86, { c, fin: 1 })); if (dg) V.push(boite(a + r, y0 + r + m, zz, a + r + m, y0 + prof + r + 1.2, zz + .86, { c, fin: 1 })); if (dd) V.push(boite(b - r - m, y0 + r + m, zz, b - r, y0 + prof + r + 1.2, zz + .86, { c, fin: 1 })); }
        else V.push(boite(a + 1.2, y0 + 2, z1, b - 1.2, 12.4, z1 + .34, { c, fin: 1 }), boite((a + b) / 2 - 1.1, y0 + 4.2, z1 + .34, (a + b) / 2 + 1.1, y0 + 6.4, z1 + 1.5, { c, fin: 1 }));
      }
    };
    bloc(0, 18.6, 6, .55, 0, 1.75); bloc(21.4, 33.2, 4, 0, 1.5, 1.75);
    // la faille entre les deux corps : des passerelles et un escalier
    for (let i = 1; i < 4; i++) { const z = .12 + i * et; V.push(boite(18.3, 7.2, z - .16, 21.7, 9.2, z, { c: Math.min(2, i) }), boite(18.3, 7.2, z, 21.7, 7.26, z + 1, { c: Math.min(2, i), fin: 1 })); }
    for (let i = 0; i < 5; i++) V.push(boite(19.2, 4.4 + i * .34, .12, 20.8, 4.74 + i * .34, .12 + (i + 1) * .16, g));
    // auvent et bancs
    V.push(boite(1, -1.5, 2.84, 17.6, .3, 3, { c: 0 })); for (let i = 0; i < 6; i++) V.push(boite(1.5 + i * 3.1, -1.4, .12, 1.62 + i * 3.1, -1.28, 2.84, { c: 0, fin: 1 }));
    V.push(boite(22.6, -4.2, .12, 27.6, -3.6, .58, { c: 3 }), boite(6, -4.4, .12, 9.4, -3.8, .58, { c: 3 }));
    [[25, -5.2, 7.4, 3], [31.4, -4.6, 6.4, 8], [-1.6, 6.5, 8.6, 21], [35.2, 8, 9.4, 34], [20, 15.8, 11, 13]].forEach((t) => V.push(...arbre(t[0], t[1], .1, t[2], t[3], 6)));
    [[3.4, 1.0, 1], [11.6, 1.0, 1], [6.4, 2.75, 2], [14.6, 2.75, 2], [25, .95, 1], [9, 4.5, 3], [28.4, 2.7, 2], [13.2, 6.25, 4]].forEach((t, i) => V.push(...arbre(t[0], t[1], .12 + t[2] * et, 2.5, 60 + i, 4, { c: Math.min(2, t[2]) })));
    [[4.2, -2.6, .4], [5, -2.9, 2.2], [12.6, -3.4, 1.2], [20.2, -1.8, 0], [23.6, -2.4, 2.6], [29.2, -2.2, .7], [30, -2.7, .9], [15.6, -2.2, 1.9]].forEach((q, i) => V.push(...passant(q[0], q[1], .12, i % 4 === 1 ? 1.2 : 1.72, .09, q[2])));
    [[8.2, .9, 1], [27, .9, 1], [11, 2.7, 2]].forEach((q) => V.push(...passant(q[0], q[1], .12 + q[2] * et, 1.7, .03, .6, { c: Math.min(2, q[2]) })));
    return { nom: 'logements', V, sol: [-22, -26, 54, 36], centre: [16, 5, 7.2], rayon: 23 };
  }

  /* ---------- 3. Un lieu ouvert au public ----------
     Deux môles et une porte, comme à l'entrée des temples du royaume de Méroé, puis une longue halle. */
  function lieu() {
    const V = [], g = { c: 0, fin: 1 };
    V.push(boite(-5, -11, 0, 39.5, 19.5, .12, { c: 3 }));
    for (let i = 0; i < 5; i++) V.push(boite(4.2 + i * .0, -5.6 + i * .42, .12 + i * .15, 17.8, .4, .27 + i * .15, { c: 0, fin: 1 }));
    V.push(piece([[18.2, -5.6, .12], [20.2, -5.6, .12], [20.2, .4, .12], [18.2, .4, .12], [18.2, -5.6, .13], [20.2, -5.6, .13], [20.2, .4, .87], [18.2, .4, .87]], g), boite(20.2, -5.6, .12, 20.4, .4, 1.3, g), boite(17.95, -5.6, .12, 18.2, .4, 1.3, g));
    // les môles, en trois assises
    const m = (x0, x1, kx) => { const K = [kx[0], kx[1], .15, .06], h = [.12, 3.9, 7.8, 11.4]; for (let i = 0; i < 3; i++) V.push(tronc(x0, 0, x1, 4.8, h[i], h[i + 1], K, { c: i, rangs: 1 }, .12)); const t = h[3], a = 11.28; V.push(boite(x0 + a * kx[0] - .16, a * .15 - .16, t, x1 - a * kx[1] + .16, 4.8 - a * .06 + .16, t + .34, { c: 2, fin: 1 })); };
    m(0, 9.2, [.15, .05]); m(12.8, 22, [.05, .15]);
    V.push(boite(9.3, .9, 6.5, 12.7, 4.4, 8.1, { c: 1 }), boite(9.2, 4.3, .12, 9.5, 4.5, 6.5, g), boite(12.5, 4.3, .12, 12.8, 4.5, 6.5, g));
    for (let i = 1; i < 6; i++) V.push(boite(9.2 + i * .6 - .03, 4.36, .87, 9.2 + i * .6 + .03, 4.44, 6.5, g));
    // la halle : une salle, un toit en gradins, des lames inclinées tout du long
    const vide = boite(23, 5.4, .3, 33.6, 17, 5.9, { dedans: 1 }), entree = boite(9.5, 4, .3, 12.5, 9, 6.4, { dedans: 1 }), nef = boite(1.2, 6.4, .3, 33.6, 17, 5.9, { dedans: 1 });
    const baies = []; for (let i = 0; i < 8; i++) baies.push(boite(22.6 + i * 1.42, 3, .5, 23.6 + i * 1.42, 7, 5.7)); for (let i = 0; i < 5; i++) baies.push(boite(33, 6.6 + i * 2.2, .5, 36, 8 + i * 2.2, 5.7)); for (let i = 0; i < 4; i++) baies.push(boite(-1, 7 + i * 2.5, 2.6, 2, 7.9 + i * 2.5, 5.2));
    V.push(boite(.4, 4.8, .12, 34.4, 18, 6.3, { c: 0, trous: [nef, vide, entree].concat(baies) }));
    for (let i = 0; i <= 9; i++) { const x = 22.3 + i * 1.42; V.push(piece([[x - .11, 1.7, .12], [x + .11, 1.7, .12], [x + .11, 5, .12], [x - .11, 5, .12], [x - .11, 3.3, 6.3], [x + .11, 3.3, 6.3], [x + .11, 5, 6.3], [x - .11, 5, 6.3]], g)); }
    V.push(boite(21.8, 2.9, 6.3, 35.6, 18.3, 6.72, { c: 1 }), boite(.1, 4.7, 6.3, 21.8, 18.3, 6.72, { c: 1 }));
    // lanternes : la lumière descend par le haut
    for (let i = 0; i < 4; i++) { const x = 3.4 + i * 7.9, a = x, b = x + 5.6, fe = []; for (let j = 0; j < 4; j++) fe.push(boite(a + .7 + j * 1.13, 6, 7.0, a + 1.5 + j * 1.13, 9.6, 8.5, { dedans: 1 })); V.push(tronc(a, 7.4, b, 15.4, 6.72, 9.1, [.12, .12, .1, .5], { c: 2, trous: fe }, 6.72)); }
    V.push(boite(26, -7.4, .12, 33, -6.7, .6, { c: 3 }), boite(-2.4, -6, .12, -1.7, .4, .6, { c: 3 }));
    [[29.4, -8.6, 8.2, 5], [36.6, -3.4, 9.4, 17], [-3, 9.5, 10.4, 25], [24.6, -9, 6.6, 41], [12, 23, 12, 47]].forEach((t) => V.push(...arbre(t[0], t[1], .1, t[2], t[3], 6)));
    [[10.4, -7.2, .1], [11.3, -7.5, .3], [8.4, -8.4, 1.4], [12, -4.5, 0, .57], [10.6, -1.3, .1, .87], [11.6, 1.6, .2, .87], [14.6, -8, 2.4], [22.6, -3.6, 1.2], [23.4, -4, 1.4], [27.4, -3.2, .5], [30, -1.6, 2.2], [32.6, -2.2, .2], [4, -7.4, .8], [2.4, -3.4, 2.7], [19.2, -7.2, 0], [28.6, -5.2, 1.1]].forEach((q, i) => V.push(...passant(q[0], q[1], q[3] || .12, i % 5 === 1 ? 1.22 : 1.74, .11, q[2])));
    return { nom: 'lieu', V, sol: [-24, -32, 58, 40], centre: [16, 3, 4.6], rayon: 23 };
  }

  /* ---------- Des pièces aux facettes ---------- */
  const E = 1e-6, cote = (P, p) => P[0] * p[0] + P[1] * p[1] + P[2] * p[2] - P[3];
  const aire = (q) => { let s = [0, 0, 0]; for (let i = 1; i < q.length - 1; i++) s = add(s, cross(sub(q[i], q[0]), sub(q[i + 1], q[0]))); return len(s) / 2; };
  function coupe(q, P, s) { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], da = cote(P, a) * s, db = cote(P, b) * s; if (da <= E) o.push(a); if ((da < -E && db > E) || (da > E && db < -E)) o.push(mix(a, b, da / (da - db))); } return o.length > 2 && aire(o) > 1e-6 ? o : null; }
  const moins = (L, H) => L.flatMap((q) => { let r = q; const o = []; for (const P of H.plans) { const d = coupe(r, P, -1); r = coupe(r, P, 1); if (d) o.push(d); if (!r) break; } return r ? o : [q]; });
  const tourne = (q, n) => { let s = [0, 0, 0]; for (let i = 1; i < q.length - 1; i++) s = add(s, cross(sub(q[i], q[0]), sub(q[i + 1], q[0]))); return dot(s, n) < 0 ? q.slice().reverse() : q; };
  // une « carte » = un morceau de plan, avec ses facettes ; elle aura sa place dans l'image de la lumière
  function cartes(M) {
    const C = []; M.V.forEach((s, i) => {
      if (s.rond) return; s.i = i;
      s.plans.forEach((P, f) => { const n = P.slice(0, 3); if (n[2] < -.9 && s.p[0][2] < .13) return; let L = [FACES[f].map((k) => s.p[k])]; if (aire(L[0]) < 1e-6) return; s.trous.forEach((h) => { L = moins(L, h); }); if (L.length) C.push({ s, n, L, dedans: 0 }); });
      s.trous.forEach((h) => h.plans.forEach((P, f) => { let q = FACES[f].map((k) => h.p[k]); for (const S of s.plans) { q = coupe(q, S, 1); if (!q) return; } if (Math.abs(cote(P, q[0])) > 1e-4) return; let L = [q]; s.trous.forEach((o) => { if (o !== h) L = moins(L, o); }); if (L.length) C.push({ s, n: [-P[0], -P[1], -P[2]], L, dedans: h.dedans ? 1 : .35 }); }));
    });
    { const [x0, y0, x1, y1] = M.sol; C.push({ s: { c: 6, i: -1, fin: 0 }, sol: 1, n: [0, 0, 1], L: [[[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]]], dedans: 0 }); }
    C.forEach((c) => {
      c.L = c.L.map((q) => tourne(q, c.n)); const u = Math.abs(c.n[2]) > .95 ? [1, 0, 0] : unit(cross([0, 0, 1], c.n)), v = cross(c.n, u); let a = [1e9, 1e9], b = [-1e9, -1e9];
      c.L.forEach((q) => q.forEach((p) => { const w = [dot(p, u), dot(p, v)]; for (let k = 0; k < 2; k++) { a[k] = Math.min(a[k], w[k]); b[k] = Math.max(b[k], w[k]); } })); Object.assign(c, { u, v, a, b, d: dot(c.n, c.L[0][0]) });
    }); return C;
  }
  // rangement des cartes dans une image carrée : par rangées, des plus hautes aux plus basses
  const MARGE = 2;
  function range(C, T) {
    const essai = (D) => { C.forEach((c) => { const k = c.sol ? .3 : c.dedans ? .55 : c.s.fin ? .7 : 1; c.w = Math.max(2, Math.ceil((c.b[0] - c.a[0]) * D * k) + 1); c.h = Math.max(2, Math.ceil((c.b[1] - c.a[1]) * D * k) + 1); }); const L = C.slice().sort((p, q) => q.h - p.h || q.w - p.w || p.a[0] - q.a[0]); let x = 0, y = 0, h = 0; for (const c of L) { const w = c.w + 2 * MARGE; if (w > T) return false; if (x + w > T) { x = 0; y += h; h = 0; } h = Math.max(h, c.h + 2 * MARGE); if (y + h > T) return false; c.x = x + MARGE; c.y = y + MARGE; x += w; } return true; };
    let a = 1, b = 80; for (let i = 0; i < 15; i++) { const m = (a + b) / 2; if (essai(m)) a = m; else b = m; } essai(a); return a;
  }
  const lieuUV = (c, p, T) => [(c.x + .5 + (dot(p, c.u) - c.a[0]) / Math.max(1e-9, c.b[0] - c.a[0]) * (c.w - 1)) / T, (c.y + .5 + (dot(p, c.v) - c.a[1]) / Math.max(1e-9, c.b[1] - c.a[1]) * (c.h - 1)) / T];

  G.VOLUMES = { maison, logements, lieu, cartes, range, lieuUV, MARGE, outils: { add, sub, mul, dot, cross, len, unit, mix, hasard } };
  };
  fabrique(racine); racine.VOLUMES.source = fabrique;   // maquette.js s'en sert pour calculer les formes à côté de la page
})(typeof window === 'undefined' ? globalThis : window);
