/* dessin.js : les images de la maquette, sans photographie.
   Chaque projet est un petit modèle de volumes (voir donnees.js). Ce fichier en tire des vues
   ombrées (axonométrie, vue basse, plan masse) et une coupe au trait, en SVG.
   Le soleil est le même partout : au sud-ouest, ombres noires et nettes sur un sol de sable.
   Sur le vrai site, ces dessins laissent la place aux photographies de l'agence. */
(function (G) {
  'use strict';

  const RAD = Math.PI / 180, W = 1600, ENCRE = '#111110';
  // cinq tons par matière, du plus éclairé au plus sombre
  const TON = {
    neuf:   ['#FFFFFF', '#F8F3E9', '#E8DFCE', '#96886F', '#5D5345'],
    pierre: ['#F3EADA', '#E8DCC6', '#D8CBB3', '#8C7F69', '#574D40'],
    ctx:    ['#E7DBC5', '#DBCEB5', '#D0C2A8', '#B1A48C', '#9E917A'],
    terre:  ['#D3C4A8', '#CABA9D', '#BFAF92', '#9B8E79', '#867965'],
    vigne:  ['#9C8F77', '#8F826B', '#847760', '#665B4B', '#534A3D']
  };
  const C = { sol: '#DECFB5', ciel: '#F3EBDC', ombre: '#1B1815', baie: '#231F1A', eau: '#C1B399', tronc: '#6B604F', feuille: '#D0C3A8', feuilleOmbre: '#A19379' };
  const LUM = [.5, .72, -1];                         // sens de la lumière
  const MUR = { neuf: .4, pierre: .7, ctx: .4 };     // épaisseurs de mur, pour la coupe

  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const f2 = (v) => String(Math.round(v * 100) / 100);
  const f1 = (n) => Math.round(n * 10) / 10;
  const chemin = (pts) => 'M' + pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  const fine = ' vector-effect="non-scaling-stroke"';

  /* ---------- Volumes ---------- */
  function normale(pts) {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]);
    }
    return [x, y, z];
  }

  function volume(s) {
    if (s.t === 'a') return { s: s, k: 'arbre', arbre: true, p: [], f: [], bb: [s.x - s.r, s.y - s.r, 0, s.x + s.r, s.y + s.r, s.h], c: [s.x, s.y, s.h - s.r] };
    const x0 = s.x, y0 = s.y, z0 = s.z || 0, x1 = x0 + s.w, y1 = y0 + s.d, z1 = z0 + s.h, r = s.r || 0;
    const p = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    const S = { i: [0, 1, 5, 4], cote: 'S' }, E = { i: [1, 2, 6, 5], cote: 'E' }, N = { i: [2, 3, 7, 6], cote: 'N' }, O = { i: [3, 0, 4, 7], cote: 'W' };
    let f = [S, E, N, O, { i: [4, 5, 6, 7] }], haut = null;
    if (s.t === 'f') {
      const q = Array.isArray(r) ? r : [r, r, r, r], mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      const ax = Math.min(x0 + q[3], mx - .01), bx = Math.max(x1 - q[1], mx + .01), ay = Math.min(y0 + q[0], my - .01), by = Math.max(y1 - q[2], my + .01);
      p[4] = [ax, ay, z1]; p[5] = [bx, ay, z1]; p[6] = [bx, by, z1]; p[7] = [ax, by, z1];
    } else if (s.t === 'm') {
      for (const n of { S: [4, 5], E: [5, 6], N: [6, 7], W: [7, 4] }[s.a || 'N']) p[n] = [p[n][0], p[n][1], z1 + r];
    } else if (s.t === 'g') {
      if ((s.a || 'x') === 'x') {
        p.push([x0, (y0 + y1) / 2, z1 + r], [x1, (y0 + y1) / 2, z1 + r]);
        f = [S, N, { i: [3, 0, 4, 8, 7], cote: 'W', q4: [3, 0, 4, 7] }, { i: [1, 2, 6, 9, 5], cote: 'E', q4: [1, 2, 6, 5] }, { i: [4, 5, 9, 8] }, { i: [6, 7, 8, 9] }];
      } else {
        p.push([(x0 + x1) / 2, y0, z1 + r], [(x0 + x1) / 2, y1, z1 + r]);
        f = [O, E, { i: [0, 1, 5, 8, 4], cote: 'S', q4: [0, 1, 5, 4] }, { i: [2, 3, 7, 9, 6], cote: 'N', q4: [2, 3, 7, 6] }, { i: [7, 4, 8, 9] }, { i: [5, 6, 9, 8] }];
      }
    }
    if (s.t === 'b' || s.t === 'f') haut = { z: z1, poly: [4, 5, 6, 7].map((n) => [p[n][0], p[n][1]]) };
    const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (const q of p) for (let k = 0; k < 3; k++) { bb[k] = Math.min(bb[k], q[k]); bb[k + 3] = Math.max(bb[k + 3], q[k]); }
    const c = [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2, (bb[2] + bb[5]) / 2];
    const faces = [];
    for (const g of f) {
      const pts = g.i.map((n) => p[n]);
      let n = normale(pts);
      if (Math.hypot(n[0], n[1], n[2]) < 1e-7) continue;
      n = unit(n);
      const m = pts.reduce((a, q) => [a[0] + q[0] / pts.length, a[1] + q[1] / pts.length, a[2] + q[2] / pts.length], [0, 0, 0]);
      if (dot(n, [m[0] - c[0], m[1] - c[1], m[2] - c[2]]) < 0) n = [-n[0], -n[1], -n[2]];
      let q = null;
      if (g.cote) {
        q = (g.q4 || g.i).map((k) => p[k]);
        if (s.t === 'm' && g.cote !== (s.a || 'N')) q = q.map((pt) => [pt[0], pt[1], Math.min(pt[2], z1)]);
      }
      faces.push({ i: g.i, cote: g.cote, q: q, n: n });
    }
    return { s: s, k: s.k || 'neuf', p: p, f: faces, bb: bb, c: c, haut: haut };
  }
  const volumes = (m) => m._v || (m._v = m.v.map(volume));

  /* ---------- Géométrie plane ---------- */
  function enveloppe(pts) {
    const a = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    if (a.length < 3) return a;
    const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
    const lo = [], up = [];
    for (const p of a) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 1e-12) lo.pop(); lo.push(p); }
    for (let i = a.length - 1; i >= 0; i--) { const p = a[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 1e-12) up.pop(); up.push(p); }
    lo.pop(); up.pop();
    return lo.concat(up);
  }
  function decoupe(sujet, cadre) {   // cadre convexe, sens direct
    let out = sujet;
    for (let i = 0; i < cadre.length && out.length; i++) {
      const a = cadre[i], b = cadre[(i + 1) % cadre.length], inp = out;
      const cote = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
      out = [];
      for (let j = 0; j < inp.length; j++) {
        const p = inp[j], q = inp[(j + 1) % inp.length], sp = cote(p), sq = cote(q);
        if (sp >= 0) out.push(p);
        if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      }
    }
    return out;
  }
  const aire = (pl) => { let s = 0; for (let i = 0; i < pl.length; i++) { const a = pl[i], b = pl[(i + 1) % pl.length]; s += a[0] * b[1] - a[1] * b[0]; } return Math.abs(s) / 2; };
  const ruban = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; };
  function dedans(poly, t) {         // polygone convexe (sens direct) décalé vers l'intérieur, ou null s'il est trop mince
    const n = poly.length, L = [], out = [];
    for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; L.push([a[0] - dy / l * t, a[1] + dx / l * t, dx, dy]); }
    for (let i = 0; i < n; i++) {
      const A = L[(i + n - 1) % n], B = L[i], den = A[2] * B[3] - A[3] * B[2];
      if (Math.abs(den) < 1e-9) { out.push([B[0], B[1]]); continue; }
      const u = ((B[0] - A[0]) * B[3] - (B[1] - A[1]) * B[2]) / den;
      out.push([A[0] + A[2] * u, A[1] + A[3] * u]);
    }
    for (let i = 0; i < n; i++) { const a = out[i], b = out[(i + 1) % n]; if ((b[0] - a[0]) * L[i][2] + (b[1] - a[1]) * L[i][3] <= 1e-6) return null; }
    return out;
  }

  /* ---------- Ordre de dessin : du plus loin au plus près ---------- */
  function ordre(items, cam) {
    const n = items.length, apres = items.map(() => []), deg = new Array(n).fill(0);
    const loin = items.map((it) => -dot(it.c, cam));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const A = items[i].bb, B = items[j].bb;
      let v = 0, contra = false, sep = false;
      for (let k = 0; k < 3; k++) {
        const s = A[k + 3] <= B[k] + 1e-6 ? 1 : B[k + 3] <= A[k] + 1e-6 ? -1 : 0;   // A du côté bas, ou B
        if (!s) continue;
        sep = true;
        const d = cam[k] > 1e-6 ? s : cam[k] < -1e-6 ? -s : 0;                       // 1 : A est derrière B
        if (!d) continue;
        if (v && v !== d) contra = true;
        v = v || d;
      }
      if (contra) continue;                                                           // ils ne se recouvrent pas à l'écran
      if (!sep) v = A[5] !== B[5] ? (A[5] < B[5] ? 1 : -1) : (loin[i] > loin[j] ? 1 : -1);
      if (v > 0) { apres[i].push(j); deg[j]++; } else if (v < 0) { apres[j].push(i); deg[i]++; }
    }
    const out = [], fait = new Array(n).fill(false);
    for (let e = 0; e < n; e++) {
      let b = -1;
      for (let i = 0; i < n; i++) if (!fait[i] && deg[i] === 0 && (b < 0 || loin[i] > loin[b])) b = i;
      if (b < 0) for (let i = 0; i < n; i++) if (!fait[i] && (b < 0 || deg[i] < deg[b] || (deg[i] === deg[b] && loin[i] > loin[b]))) b = i;
      fait[b] = true; out.push(items[b]);
      for (const j of apres[b]) deg[j]--;
    }
    return out;
  }

  /* ---------- Baies et assises d'une façade ---------- */
  function baies(f, grilles, P) {
    const q = f.q, L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Hh = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]);
    const pt = (u, v) => P(mix(mix(q[0], q[1], u), mix(q[3], q[2], u), v));
    let d = '';
    for (const g of grilles) {
      const R = g[0], Cn = g[1], fw = g[2], fh = g[3], v0 = g[4] || 0, v1 = g[5] == null ? 1 : g[5], ch = (v1 - v0) / R, cw = 1 / Cn;
      for (let i = 0; i < R; i++) for (let j = 0; j < Cn; j++) {
        const ua = (j + .5 - fw / 2) * cw, ub = (j + .5 + fw / 2) * cw;
        const va = v0 + i * ch + (fh >= .7 ? 0 : (1 - fh) / 2 * ch), vb = va + fh * ch;
        if (g[6]) {                                                                   // baie en arc
          const ra = Math.min((ub - ua) / 2 * L / Hh, (vb - va) * .6), pts = [pt(ua, va), pt(ub, va), pt(ub, vb - ra)];
          for (let k = 1; k < 8; k++) { const t = Math.PI * k / 8; pts.push(pt((ua + ub) / 2 + Math.cos(t) * (ub - ua) / 2, vb - ra + Math.sin(t) * ra)); }
          pts.push(pt(ua, vb - ra));
          d += chemin(pts);
        } else d += chemin([pt(ua, va), pt(ub, va), pt(ub, vb), pt(ua, vb)]);
      }
    }
    return d;
  }
  function assises(f, pas, P) {
    const q = f.q, Hh = q[3][2] - q[0][2];
    let d = '';
    for (let z = pas; z < Hh - .08; z += pas) { const a = P(mix(q[0], q[3], z / Hh)), b = P(mix(q[1], q[2], z / Hh)); d += 'M' + f1(a[0]) + ' ' + f1(a[1]) + 'L' + f1(b[0]) + ' ' + f1(b[1]); }
    return d;
  }
  // points d'un volume au-dessus du plan z = zt, plus sa section à ce niveau
  function auDessus(v, zt) {
    const out = [];
    for (const p of v.p) if (p[2] >= zt - 1e-6) out.push(p);
    for (const f of v.f) for (let i = 0; i < f.i.length; i++) {
      const a = v.p[f.i[i]], b = v.p[f.i[(i + 1) % f.i.length]];
      if ((a[2] - zt) * (b[2] - zt) < -1e-9) out.push(mix(a, b, (zt - a[2]) / (b[2] - a[2])));
    }
    return out;
  }

  function echelle(k, x, y) {
    let len = 5;
    for (const l of [5, 10, 20, 50, 100]) if (l * k <= W * .2) len = l;
    const w = len * k;
    return '<path d="M' + f1(x) + ' ' + f1(y - 9) + 'v9h' + f1(w) + 'v-9M' + f1(x + w / 2) + ' ' + f1(y - 5) + 'v5" fill="none" stroke="' + ENCRE + '" stroke-width="1"' + fine + '/>' +
      '<text x="' + f1(x + w + 14) + '" y="' + f1(y + 1) + '" font-family="DM Mono, monospace" font-size="24" fill="' + ENCRE + '">' + len + ' m</text>';
  }
  const bonhomme = (pied, tete, ep) => {
    const e = Math.max(1.6, ep), dx = tete[0] - pied[0], dy = tete[1] - pied[1], l = Math.hypot(dx, dy) || 1, a = Math.min(.45, e / 2 / l);
    return '<path d="M' + f1(pied[0] + dx * a) + ' ' + f1(pied[1] + dy * a) + 'L' + f1(pied[0] + dx * .88) + ' ' + f1(pied[1] + dy * .88) + '" stroke="' + ENCRE + '" stroke-width="' + f1(e) + '" stroke-linecap="round"/>' +
      '<circle cx="' + f1(tete[0]) + '" cy="' + f1(tete[1]) + '" r="' + f1(Math.max(1.1, e * .48)) + '" fill="' + ENCRE + '"/>';
  };
  const ouvre = (H, alt) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" focusable="false" ' + (alt ? 'role="img" aria-label="' + alt + '"' : 'aria-hidden="true"') + '>';

  /* ---------- Vue ombrée ---------- */
  function vue(m, o) {
    o = Object.assign({ az: -60, el: 32, ratio: 16 / 9, zoom: 1, marge: .1, detail: true, dx: 0, dy: 0 }, o || {});
    const H = Math.round(W / o.ratio), a = o.az * RAD, e = o.el * RAD;
    const cam = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
    const r = [-Math.sin(a), Math.cos(a), 0], u = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
    const L = o.lum || LUM, tol = unit([-L[0], -L[1], -L[2]]), sx = -L[0] / L[2], sy = -L[1] / L[2];
    const vols = volumes(m);

    // cadrage sur le projet : les voisins, le terrain et les arbres peuvent sortir du cadre
    let b = [1e9, 1e9, -1e9, -1e9], cs = [0, 0], nb = 0;
    for (const v of vols) {
      if (v.arbre || (o.cadre !== 'tout' && (v.k === 'ctx' || v.k === 'terre' || v.k === 'vigne'))) continue;
      for (const p of v.p) { const X = dot(p, r), Y = -dot(p, u); b = [Math.min(b[0], X), Math.min(b[1], Y), Math.max(b[2], X), Math.max(b[3], Y)]; }
      cs[0] += v.c[0]; cs[1] += v.c[1]; nb++;
    }
    const k = Math.min(W * (1 - 2 * o.marge) / (b[2] - b[0]), H * (1 - 2 * o.marge) / (b[3] - b[1])) * o.zoom;
    const cx = o.vise ? dot(o.vise, r) : (b[0] + b[2]) / 2, cy = o.vise ? -dot(o.vise, u) : (b[1] + b[3]) / 2;
    const tx = W * (.5 + o.dx) - k * cx, ty = H * (.5 + o.dy) - k * cy;
    const P = (p) => [k * dot(p, r) + tx, ty - k * dot(p, u)];
    const auSol = (q) => P([q[0], q[1], 0]);
    const gens = o.detail && o.gens !== false ? (m.gens || []) : [];

    let s = ouvre(H, o.alt) + '<rect x="' + -W + '" y="' + -H + '" width="' + 3 * W + '" height="' + 3 * H + '" fill="' + C.sol + '"/>';
    for (const z of (m.sols || [])) s += '<path d="' + chemin([[z[0], z[1]], [z[2], z[1]], [z[2], z[3]], [z[0], z[3]]].map(auSol)) + '" fill="' + (C[z[4]] || C.eau) + '"/>';

    // ombres portées au sol
    let dO = '';
    for (const v of vols) {
      if (v.arbre) {
        const zc = v.c[2], R = v.s.r, l = Math.hypot(sx, sy) || 1, ex = sx / l, ey = sy / l, gr = R * Math.sqrt(1 + sx * sx + sy * sy), c0 = [v.s.x + sx * zc, v.s.y + sy * zc], el = [];
        for (let i = 0; i < 16; i++) { const t = i / 8 * Math.PI; el.push([c0[0] + Math.cos(t) * gr * ex - Math.sin(t) * R * ey, c0[1] + Math.cos(t) * gr * ey + Math.sin(t) * R * ex]); }
        dO += chemin(el.map(auSol)) + chemin(ruban([v.s.x, v.s.y], c0, .14).map(auSol));
      } else dO += chemin(enveloppe(v.p.map((p) => [p[0] + sx * p[2], p[1] + sy * p[2]])).map(auSol));
    }
    for (const g of gens) dO += chemin(ruban(g, [g[0] + sx * 1.7, g[1] + sy * 1.7], .16).map(auSol));
    s += '<path d="' + dO + '" fill="' + C.ombre + '"/>';

    // ombres portées sur les toits plats
    const taches = new Map();
    for (const T of vols) {
      if (!T.haut) continue;
      let d = '';
      for (const S of vols) {
        if (S === T || S.arbre || S.bb[5] <= T.haut.z + .05) continue;
        const dz = S.bb[5] - T.haut.z;
        if (S.bb[3] + Math.max(0, sx * dz) < T.bb[0] || S.bb[0] + Math.min(0, sx * dz) > T.bb[3] || S.bb[4] + Math.max(0, sy * dz) < T.bb[1] || S.bb[1] + Math.min(0, sy * dz) > T.bb[4]) continue;
        const pts = auDessus(S, T.haut.z).map((p) => [p[0] + sx * (p[2] - T.haut.z), p[1] + sy * (p[2] - T.haut.z)]);
        if (pts.length < 3) continue;
        const pl = decoupe(enveloppe(pts), T.haut.poly);
        if (pl.length > 2 && aire(pl) > .05) d += chemin(pl.map((q) => P([q[0], q[1], T.haut.z])));
      }
      if (d) taches.set(T, d);
    }

    const lx = dot(tol, r), ly = -dot(tol, u), ll = Math.hypot(lx, ly) || 1;
    const dessine = (v) => {
      if (v.arbre) {
        const pc = P(v.c), pb = P([v.s.x, v.s.y, 0]), R = v.s.r * k;
        return '<path d="M' + f1(pb[0]) + ' ' + f1(pb[1]) + 'L' + f1(pc[0]) + ' ' + f1(pc[1]) + '" stroke="' + C.tronc + '" stroke-width="' + f1(Math.max(1.5, .22 * k)) + '"/>' +
          '<circle cx="' + f1(pc[0]) + '" cy="' + f1(pc[1]) + '" r="' + f1(R) + '" fill="' + C.feuilleOmbre + '"/>' +
          '<circle cx="' + f1(pc[0] + lx / ll * R * .2) + '" cy="' + f1(pc[1] + ly / ll * R * .2) + '" r="' + f1(R * .8) + '" fill="' + C.feuille + '"/>';
      }
      const tons = TON[v.k] || TON.neuf, par = {};
      let dB = '', dA = '', t = '';
      for (const f of v.f) {
        if (dot(f.n, cam) <= 1e-4) continue;
        const d = dot(f.n, tol), col = tons[(f.n[2] > .995 || d > .62) ? 0 : d > .25 ? 1 : d > 0 ? 2 : d > -.45 ? 3 : 4];
        par[col] = (par[col] || '') + chemin(f.i.map((n) => P(v.p[n])));
        if (f.q && v.s.o && v.s.o[f.cote]) dB += baies(f, v.s.o[f.cote], P);
        if (f.q && v.s.as && o.detail) dA += assises(f, v.s.as, P);
      }
      for (const col in par) t += '<path d="' + par[col] + '" fill="' + col + '" stroke="' + col + '" stroke-width="1.2" stroke-linejoin="round"/>';
      if (dA) t += '<path d="' + dA + '" fill="none" stroke="' + ENCRE + '" stroke-opacity=".17" stroke-width=".6"' + fine + '/>';
      if (dB) t += '<path d="' + dB + '" fill="' + C.baie + '"/>';
      if (taches.has(v)) t += '<path d="' + taches.get(v) + '" fill="' + C.ombre + '"/>';
      return t;
    };

    // le terrain de fond, puis, sous un soleil rasant, un horizon : le ciel recouvre le lointain
    for (const v of vols) if (v.s.fond) s += dessine(v);
    if (o.el < 14 && nb) {
      const D = o.horizon || 70, yh = P([cs[0] / nb - Math.cos(a) * D, cs[1] / nb - Math.sin(a) * D, 0])[1];
      s += '<rect x="' + -W + '" y="' + -H + '" width="' + 3 * W + '" height="' + f1(yh + H) + '" fill="' + C.ciel + '"/>';
    }

    const items = vols.filter((v) => !v.s.fond).map((v) => ({ bb: v.bb, c: v.c, v: v })).concat(gens.map((g) => ({ bb: [g[0] - .2, g[1] - .2, 0, g[0] + .2, g[1] + .2, 1.75], c: [g[0], g[1], .9], g: g })));
    for (const it of ordre(items, cam)) s += it.g ? bonhomme(P([it.g[0], it.g[1], 0]), P([it.g[0], it.g[1], 1.62]), .26 * k) : dessine(it.v);

    if (o.plan) {                                                 // plan masse : parcelle, échelle, nord
      if (m.sol) s += '<path d="' + chemin([[m.sol[0], m.sol[1]], [m.sol[2], m.sol[1]], [m.sol[2], m.sol[3]], [m.sol[0], m.sol[3]]].map(auSol)) + '" fill="none" stroke="' + ENCRE + '" stroke-width="1" stroke-dasharray="7 6"' + fine + '/>';
      s += echelle(k, 60, H - 60) +
        '<g fill="none" stroke="' + ENCRE + '" stroke-width="1"' + fine + '><circle cx="' + (W - 96) + '" cy="104" r="30"/><path d="M' + (W - 96) + ' 134V52"/></g>' +
        '<text x="' + (W - 96) + '" y="42" text-anchor="middle" font-family="DM Mono, monospace" font-size="24" fill="' + ENCRE + '">N</text>';
    }
    return s + '</svg>';
  }

  /* ---------- Coupe au trait ---------- */
  function section(v, ax, val) {
    const au = 1 - ax, pts = [];
    for (const f of v.f) for (let i = 0; i < f.i.length; i++) {
      const a = v.p[f.i[i]], b = v.p[f.i[(i + 1) % f.i.length]], da = a[ax] - val, db = b[ax] - val;
      if (da * db < 0) { const p = mix(a, b, da / (da - db)); pts.push([p[au], p[2]]); }
    }
    for (let i = 0; i < 4; i++) {                                 // les arêtes du pied, que les faces ne portent pas toutes
      const a = v.p[i], b = v.p[(i + 1) % 4], da = a[ax] - val, db = b[ax] - val;
      if (da * db < 0) { const p = mix(a, b, da / (da - db)); pts.push([p[au], p[2]]); }
    }
    return enveloppe(pts);
  }

  function coupe(m, o) {
    o = Object.assign({ ratio: 16 / 9 }, o || {});
    const H = Math.round(W / o.ratio), vols = volumes(m), cp = o.coupe || m.coupe || ['x', 0];
    const ax = cp[0] === 'x' ? 0 : 1, au = 1 - ax, val = cp[1] + 1e-4, cam = ax ? [0, -1, 0] : [1, 0, 0];
    const loin = [], cps = [];
    let h0 = 1e9, h1 = -1e9, zt = 0;
    for (const v of vols) {
      const dans = v.bb[ax] < val && v.bb[ax + 3] > val, derriere = ax ? v.bb[1] >= val : v.bb[3] <= val;
      if (!dans && !derriere) continue;
      if (dans && !v.arbre) { const pl = section(v, ax, val); if (pl.length > 2) cps.push({ v: v, pl: pl }); } else loin.push(v);
      if (v.arbre || v.k === 'terre' || v.k === 'vigne' || v.k === 'ctx') continue;
      h0 = Math.min(h0, v.bb[au]); h1 = Math.max(h1, v.bb[au + 3]); zt = Math.max(zt, v.bb[5]);
    }
    const k = Math.min(W * .68 / (h1 - h0), H * .64 / zt), sol = H * .8, tx = W * .48 - k * (h0 + h1) / 2;
    const P3 = (p) => [k * p[au] + tx, sol - k * p[2]], P2 = (q) => [k * q[0] + tx, sol - k * q[1]];
    const trait = (d, fond, ep) => '<path d="' + d + '" fill="' + fond + '" stroke="' + ENCRE + '" stroke-width="' + ep + '" stroke-linejoin="round"' + fine + '/>';
    const blanc = (h0b, h1b, z0b, z1b) => '<path d="' + chemin([[h0b, z0b], [h1b, z0b], [h1b, z1b], [h0b, z1b]].map(P2)) + '" fill="#FFFFFF"/>';

    let s = ouvre(H, o.alt) + '<rect x="' + -W + '" y="' + -H + '" width="' + 3 * W + '" height="' + 3 * H + '" fill="#FFFFFF"/>';
    s += '<rect x="' + -W + '" y="' + f1(sol) + '" width="' + 3 * W + '" height="' + f1(1.5 * k) + '" fill="#EFEBE3"/>';

    // ce qui se trouve derrière le plan de coupe, en élévation légère
    for (const it of ordre(loin.map((v) => ({ bb: v.bb, c: v.c, v: v })), cam)) {
      const v = it.v;
      if (v.arbre) {
        const pc = P3(v.c), pb = P3([v.s.x, v.s.y, 0]);
        s += '<path d="M' + f1(pb[0]) + ' ' + f1(pb[1]) + 'L' + f1(pc[0]) + ' ' + f1(pc[1]) + '" stroke="' + ENCRE + '" stroke-width=".6"' + fine + '/><circle cx="' + f1(pc[0]) + '" cy="' + f1(pc[1]) + '" r="' + f1(v.s.r * k) + '" fill="#FFFFFF" stroke="' + ENCRE + '" stroke-width=".6"' + fine + '/>';
        continue;
      }
      let d = '', dB = '';
      for (const f of v.f) {
        if (dot(f.n, cam) <= 1e-4) continue;
        d += chemin(f.i.map((n) => P3(v.p[n])));
        if (f.q && v.s.o && v.s.o[f.cote]) dB += baies(f, v.s.o[f.cote], P3);
      }
      if (d) s += trait(d, v.k === 'terre' || v.k === 'vigne' ? '#E9E3D8' : v.k === 'ctx' ? '#F6F3EC' : '#FFFFFF', '.6');
      if (dB) s += trait(dB, '#E4DFD5', '.5');
    }

    // ce que le plan coupe : la terre en gris, les murs en noir, les vides en blanc
    let principal = null;
    const jours = [];
    cps.sort((p, q) => (p.v.k === 'terre' || p.v.k === 'vigne' ? 0 : 1) - (q.v.k === 'terre' || q.v.k === 'vigne' ? 0 : 1));
    for (const c of cps) {
      const v = c.v, pl = c.pl, d = chemin(pl.map(P2));
      if (v.k === 'terre' || v.k === 'vigne') { s += trait(d, '#E9E3D8', '.8'); continue; }
      if (v.k === 'ctx') { s += trait(d, '#F6F3EC', '.8'); continue; }
      const hs = pl.map((q) => q[0]), zs = pl.map((q) => q[1]), lh = Math.max.apply(null, hs) - Math.min.apply(null, hs), lz = Math.max.apply(null, zs) - Math.min.apply(null, zs);
      const t = MUR[v.k] || .4, vide = Math.min(lh, lz) > 3 * t ? dedans(pl, t) : null;
      if (!principal || aire(pl) > aire(principal.pl)) principal = { pl: pl, vide: vide };
      if (!vide) { s += '<path d="' + d + '" fill="' + ENCRE + '"/>'; continue; }
      s += '<path d="' + d + '" fill="' + ENCRE + '"/><path d="' + chemin(vide.map(P2)) + '" fill="#FFFFFF"/>';
      const z0 = v.s.z || 0, niv = v.s.niv || (v.s.o ? Math.max.apply(null, Object.keys(v.s.o).map((cote) => { const g = v.s.o[cote][0]; return (g[4] || 0) === 0 && (g[5] == null || g[5] === 1) ? g[0] : 1; })) : 1);
      for (let i = 1; i < niv; i++) {                               // planchers
        const z = z0 + i * v.s.h / niv, xs = [];
        for (let j = 0; j < vide.length; j++) { const a = vide[j], b2 = vide[(j + 1) % vide.length]; if ((a[1] - z) * (b2[1] - z) < 0) xs.push(a[0] + (b2[0] - a[0]) * (z - a[1]) / (b2[1] - a[1])); }
        if (xs.length === 2) s += '<path d="' + chemin([[xs[0], z - .12], [xs[1], z - .12], [xs[1], z + .12], [xs[0], z + .12]].map(P2)) + '" fill="' + ENCRE + '"/>';
      }
      if (v.s.jour) { const zb = Math.min.apply(null, vide.map((q) => q[1])), bas = vide.filter((q) => q[1] < zb + .01).map((q) => q[0]); jours.push([Math.min.apply(null, bas), Math.max.apply(null, bas), z0 - .5, zb + .02]); }
    }
    for (const j of jours) s += blanc(j[0], j[1], j[2], j[3]);        // le lanterneau s'ouvre sur la salle
    s += '<path d="M' + -W + ' ' + f1(sol) + 'H' + 2 * W + '" stroke="' + ENCRE + '" stroke-width="2.2"' + fine + '/>';

    // l'échelle humaine, les niveaux, l'échelle graphique
    const tete = (h, z) => bonhomme(P2([h, z]), P2([h, z + 1.62]), .22 * k);
    s += tete(h0 - 1.5, 0);
    if (principal && principal.vide) {
      const zb = Math.min.apply(null, principal.vide.map((q) => q[1])), bas = principal.vide.filter((q) => q[1] < zb + .01).map((q) => q[0]), ha = Math.min.apply(null, bas), hb = Math.max.apply(null, bas);
      s += tete(ha + (hb - ha) * .36, zb);
    }
    const cotes = [0];
    if (principal) cotes.push(Math.max.apply(null, principal.pl.map((q) => q[1])));
    if (zt - cotes[cotes.length - 1] > 1.2) { if ((zt - cotes[cotes.length - 1]) * k < 54 && cotes.length > 1) cotes.pop(); cotes.push(zt); }
    const xr = k * h1 + tx + 44;
    for (const z of cotes) {
      const y = sol - k * z;
      s += '<path d="M' + f1(xr) + ' ' + f1(y) + 'h54M' + f1(xr + 10) + ' ' + f1(y) + 'l9 -13h-18z" fill="none" stroke="' + ENCRE + '" stroke-width="1"' + fine + '/>' +
        '<text x="' + f1(xr + 62) + '" y="' + f1(y - 8) + '" font-family="DM Mono, monospace" font-size="22" fill="' + ENCRE + '">' + (z ? '+' + z.toFixed(2).replace('.', ',') : '±0,00') + '</text>';
    }
    return s + echelle(k, 60, H - 60) + '</svg>';
  }

  /* ---------- Le signe d'un projet : le logo, dont les assises se remplissent avec l'avancement ---------- */
  const PLEINES = { 'Livré': 3, 'En chantier': 2, 'Études': 1, 'Concours': 0 };
  function signe(statut) {
    const n = statut in PLEINES ? PLEINES[statut] : 0;
    const d = [0, 1, 2].map((i) => {                           // 0 = sommet ; la base se remplit la première
      const plein = 2 - i < n, y = i * 10.6, r = plein ? 0 : .9, h = y / 3 + 3.4, b = h + 8.8 / 3, k = r * .72;
      const p = 'M' + f2(-h + k) + ' ' + f2(y + r) + 'H' + f2(h - k) + 'L' + f2(b - r * 1.38) + ' ' + f2(y + 8.8 - r) + 'H' + f2(-b + r * 1.38) + 'Z';
      return '<path d="' + p + '"' + (plein ? ' fill="currentColor"' : ' fill="none" stroke="currentColor" stroke-width="1.2"' + fine) + '/>';
    }).join('');
    return '<svg class="sg" viewBox="-13.4 0 26.8 30" aria-hidden="true" focusable="false">' + d + '</svg>';
  }

  G.DESSIN = { vue: vue, coupe: coupe, signe: signe };
})(window);
