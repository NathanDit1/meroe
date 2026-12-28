/* signe.js : le logo joue les trois métiers.
   Toujours le même dessin, la pyramide au sommet coupé et sa porte. Il est cherché au trait (architecture),
   calculé (ingénierie), puis monté bloc par bloc (maîtrise d'œuvre). Tout se trace dans une toile, en deux couleurs.
     SIGNE.scene(section, { bouge }) : la grande scène de l'accueil, menée par le défilement
     SIGNE.trio(section, { bouge })  : les trois petits dessins, côte à côte, de la page Agence */
(function (G) {
  'use strict';
  const O = G.PORTE, { clamp, mix, lmix, lisse, sort } = O.outils;
  const part = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const $ = (s, c) => c.querySelector(s), $$ = (s, c) => Array.from(c.querySelectorAll(s));

  /* ---------- Le signe, mesuré en demi-bases ---------- */
  const HAUT = 2.4, SOM = .2, PB = .29, PS = .19, PH = .82;       // hauteur, demi-sommet ; la porte : demi-pied, demi-linteau, hauteur
  // g : { x, y : le milieu du pied ; b : la demi-base ; h : la hauteur }
  const demi = (g, z) => g.b * (1 - (1 - SOM) * z / g.h);
  const masse = (g) => [[g.x - SOM * g.b, g.y - g.h], [g.x + SOM * g.b, g.y - g.h], [g.x + g.b, g.y], [g.x - g.b, g.y]];
  const porte = (g, dx) => { const h = g.h * PH / HAUT, x = g.x + (dx || 0) * g.b; return [[x - PS * g.b, g.y - h], [x + PS * g.b, g.y - h], [x + PB * g.b, g.y], [x - PB * g.b, g.y]]; };
  // tout le dessin d'un seul trait : du pied droit de la porte au pied droit de la porte
  const dUnTrait = (g, dx) => { const m = masse(g), p = porte(g, dx); return [p[2], m[2], m[1], m[0], m[3], p[3], p[0], p[1], p[2]]; };

  const chemin = (c, P) => { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); };
  // une ligne brisée, tracée de la part u0 à la part u1 de sa longueur
  function ligne(c, P, u0, u1) {
    if (u1 <= u0) return;
    const l = [];
    let L = 0;
    for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); l.push(d); L += d; }
    const a = L * u0, b = L * u1;
    let s = 0, pose = false;
    c.beginPath();
    for (let i = 1; i < P.length; i++) {
      const d = l[i - 1], k0 = clamp((a - s) / d, 0, 1), k1 = clamp((b - s) / d, 0, 1), A = P[i - 1], B = P[i];
      if (k1 > k0) {
        if (!pose) { c.moveTo(mix(A[0], B[0], k0), mix(A[1], B[1], k0)); pose = true; }
        c.lineTo(mix(A[0], B[0], k1), mix(A[1], B[1], k1));
      }
      s += d;
    }
    c.stroke();
  }

  /* ---------- 1. Architecture : la forme se cherche ----------
     u : avancement de 0 à 1 ; out : effacement ; t : { b, h, k } la forme tirée par la souris */
  const ESSAIS = [[1.66, 1.34], [.64, 2.86], [1.34, 1.98], [.82, 2.62], [1.16, 2.24]];
  function architecture(c, g, u, out, t, st) {
    const som = g.h / (1 - SOM), f = 1 - out, k = t ? t.k : 0;
    c.save();
    c.strokeStyle = c.fillStyle = st.encre;
    c.globalAlpha = .55 * f; c.lineWidth = st.fin;
    // les lignes de construction : les deux pentes se rejoignent au sommet absent
    const e1 = lisse(part(u, .02, .26));
    ligne(c, [[g.x + g.b, g.y], [g.x, g.y - som]], 0, e1);
    ligne(c, [[g.x - g.b, g.y], [g.x, g.y - som]], 0, e1);
    c.setLineDash([g.b * .09, g.b * .035, g.b * .015, g.b * .035]);
    ligne(c, [[g.x, g.y], [g.x, g.y - som]], 0, lisse(part(u, .1, .3)));
    c.setLineDash([]);
    const e2 = lisse(part(u, .16, .36));
    ligne(c, [[g.x, g.y - g.h], [g.x + 1.7 * g.b, g.y - g.h]], 0, e2);
    ligne(c, [[g.x, g.y - g.h], [g.x - 1.7 * g.b, g.y - g.h]], 0, e2);
    // les essais, l'un après l'autre
    ESSAIS.forEach((q, i) => {
      const a = .16 + i * .085, e = lisse(part(u, a, a + .17)), s = part(u, .58 + i * .03, .72 + i * .03) + k;
      if (e <= 0 || s >= 1) return;
      c.globalAlpha = f * (1 - s) * .8;
      ligne(c, dUnTrait({ x: g.x, y: g.y, b: g.b * q[0], h: g.b * q[1] }), 0, e);
    });
    // la bonne, en gras
    const n = k > .001 ? { x: g.x, y: g.y, b: mix(g.b, t.b, k), h: mix(g.h, t.h, k) } : g, e3 = lisse(part(u, .5, .8));
    c.globalAlpha = f; c.lineWidth = st.gras; c.lineJoin = 'miter';
    ligne(c, dUnTrait(n), 0, e3);
    // sa pente : 3 de haut pour 1 de retrait
    const e4 = part(u, .74, .86) * f;
    if (e4 > 0) {
      const p = n.h / (n.b * (1 - SOM)), v = Math.min(.5 * g.b, n.h * .4), z = n.h * .34, x = g.x + demi(n, z), y = g.y - z;
      c.globalAlpha = e4; c.lineWidth = st.fin * 1.3;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - v); c.lineTo(x - v / p, y - v); c.stroke();
      c.font = '400 ' + st.corps + 'px ' + st.lettre; c.textBaseline = 'middle'; c.textAlign = 'left';
      c.fillText(p.toFixed(1).replace('.0', '').replace('.', ','), x + st.corps * .45, y - v / 2);
      c.textAlign = 'center'; c.fillText('1', x - v / p / 2, y - v - st.corps * .75);
    }
    // la poignée, quand le visiteur tire la forme
    if (k > .02) {
      const x = g.x + n.b, y = g.y - n.h, r = 4.5;
      c.globalAlpha = k * f; c.lineWidth = st.fin;
      c.beginPath(); c.moveTo(x, g.y); c.lineTo(x, y); c.lineTo(g.x - n.b, y); c.lineTo(g.x - n.b, g.y); c.stroke();
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    c.restore();
  }

  /* ---------- 2. Ingénierie : les charges descendent et contournent la porte ----------
     dx : place de la porte sur la base ; phase : avancée des tirets, en pixels */
  function ingenierie(c, g, u, out, dx, phase, st) {
    const ph = g.h * PH / HAUT, n = st.n, b = g.b, x0 = dx * b, tete = .5 * b, PAS = 26;
    c.save();
    c.strokeStyle = c.fillStyle = st.encre;
    c.lineWidth = st.gras; c.lineJoin = 'miter';
    c.globalAlpha = 1 - out;
    ligne(c, dUnTrait(g, dx), 0, 1);
    // le linteau
    const l = lisse(part(u, .1, .3));
    if (l > 0) { const e = .075 * b, w = (PS + .13) * b * l; c.fillRect(g.x + x0 - w, g.y - ph - e, 2 * w, e); }
    c.globalAlpha = 1;
    c.lineWidth = st.charge; c.setLineDash(st.tiret);
    const tour = st.tiret[0] + st.tiret[1];
    const descend = (z) => clamp((z - ph) / (.62 * b), 0, 1);     // au-dessus du linteau, l'écart se referme : un arc de décharge
    for (let j = 0; j < n; j++) {
      const s = (j + .5) / n, gauche = s < .5, r = gauche ? s * 2 : (s - .5) * 2, P = [];
      const xh = (2 * s - 1) * SOM * b * .86;
      P.push([g.x + xh, g.y - g.h - tete]);
      for (let i = 0; i <= PAS; i++) {
        const z = g.h * (1 - i / PAS), w = demi(g, z) - .05 * b, d = (z < ph ? PB - (PB - PS) * z / ph : PS) * b + .05 * b;
        const plein = (2 * s - 1) * w, fendu = gauche ? mix(-w, x0 - d, r) : mix(x0 + d, w, r), k = 1 - lisse(descend(z));
        P.push([g.x + mix(plein, fendu, k), g.y - z]);
      }
      const ret = Math.abs(2 * s - 1) * .16;
      c.lineDashOffset = -phase - (j * .618 % 1) * tour;          // chaque file avance à son rythme : on voit descendre, pas des bandes
      ligne(c, P, lisse(part(out, ret, .84 + ret)), lisse(part(u, ret, .5 + ret)));
    }
    c.restore();
  }

  /* ---------- 3. Maîtrise d'œuvre : le signe se monte, assise par assise ---------- */
  const BLOCS = (() => {
    const L = [], w = (z) => 1 - z * (1 - SOM) / HAUT, d = (z) => PB - (PB - PS) * z / PH;
    const pose = (r, z0, z1, a, b, rang) => L.push({ r: r, z0: z0, z1: z1, a: a, b: b, rang: rang });      // a et b : bords gauche et droit, au pied puis en tête
    for (let r = 0; r < 3; r++) {                                 // de part et d'autre de la porte
      const z0 = r * PH / 3, z1 = z0 + PH / 3, m = mix(d((z0 + z1) / 2), w((z0 + z1) / 2), r % 2 ? .38 : .6);
      pose(r, z0, z1, [d(z0), d(z1)], [m, m], 0); pose(r, z0, z1, [m, m], [w(z0), w(z1)], 1);
      pose(r, z0, z1, [-m, -m], [-d(z0), -d(z1)], 0); pose(r, z0, z1, [-w(z0), -w(z1)], [-m, -m], 1);
    }
    const H = (HAUT - PH) / 6;
    [[-.33, .33], [-.31, 0, .31], [-.18, .18], [0], [-.12, .12], []].forEach((J, i) => {      // au-dessus : d'abord le linteau
      const r = i + 3, z0 = PH + i * H, z1 = z0 + H, B = [null].concat(J, null);
      for (let k = 1; k < B.length; k++) {
        const a = B[k - 1] == null ? [-w(z0), -w(z1)] : [B[k - 1], B[k - 1]], b = B[k] == null ? [w(z0), w(z1)] : [B[k], B[k]], m = (a[0] + b[0]) / 2;
        pose(r, z0, z1, a, b, Math.abs(m) < .05 ? 0 : Math.abs(m) < .2 ? 0 : 1);
      }
    });
    L.forEach((q, i) => {
      q.m = (q.a[0] + q.b[0]) / 2; q.z = (q.z0 + q.z1) / 2;
      q.cote = Math.abs(q.m) < .02 ? (q.r % 2 ? 1 : -1) : Math.sign(q.m);       // chaque bloc arrive de son côté
      q.t0 = q.r / 10.4 + q.rang * .035 + (q.cote > 0 ? .012 : 0);
    });
    return L;
  })();
  function chantier(c, g, u, joint, p, st) {
    const b = g.b, j = joint / 2, D = .16, loin = st.W / 2 + .5 * b;
    c.save();
    c.fillStyle = st.encre;
    if (u >= 1 && joint < .2) { c.beginPath(); chemin(c, masse(g)); chemin(c, porte(g)); c.fill('evenodd'); c.restore(); return; }
    BLOCS.forEach((q) => {
      const v = part(u, q.t0, q.t0 + D);
      if (v <= 0) return;
      let x = g.x + q.cote * (1 - sort(v)) * loin;
      if (p && p.k > .01 && v >= 1) {                             // la souris pousse les pierres, elles reviennent
        const dx = g.x + q.m * b - p.x, dy = g.y - q.z * b - p.y, r = Math.hypot(dx, dy) / (.62 * b);
        if (r < 1) x += (dx < 0 ? -1 : 1) * (1 - r) * (1 - r) * .16 * b * p.k;
      }
      const y0 = g.y - q.z0 * b - (q.r ? j : 0), y1 = g.y - q.z1 * b + j;
      c.beginPath();
      c.moveTo(x + q.a[0] * b + j, y0); c.lineTo(x + q.b[0] * b - j, y0); c.lineTo(x + q.b[1] * b - j, y1); c.lineTo(x + q.a[1] * b + j, y1);
      c.closePath(); c.fill();
    });
    c.restore();
  }

  // la pyramide noire, remplie jusqu'à la part n de sa hauteur
  function pleine(c, g, n, st) {
    if (n <= 0) return;
    c.save();
    c.beginPath(); c.rect(0, g.y - g.h * n, st.W, g.h * n + 1); c.clip();
    c.fillStyle = st.encre;
    c.beginPath(); chemin(c, masse(g)); chemin(c, porte(g)); c.fill('evenodd');
    c.restore();
  }

  // une toile nette sur tous les écrans, et les épaisseurs de trait qui vont avec sa taille
  function toile(el, encre) {
    const c = el.getContext('2d'), R = Math.min(2, G.devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight;
    if (el.width !== Math.round(W * R) || el.height !== Math.round(H * R)) { el.width = Math.round(W * R); el.height = Math.round(H * R); }
    c.setTransform(R, 0, 0, R, 0, 0);
    return { c: c, W: W, H: H, encre: encre, lettre: '"Hepta Slab", Rockwell, serif' };
  }
  const traits = (st, b) => Object.assign(st, { fin: 1, gras: clamp(b * .021, 2, 4), charge: clamp(b * .0125, 1.2, 2.2), tiret: [b * .2, b * .075], n: b < 105 ? 14 : 20, corps: clamp(b * .115, 14, 20) });

  /* ---------- La souris : une position amortie, une présence de 0 à 1 ---------- */
  const fine = G.matchMedia('(hover:hover) and (pointer:fine)');
  function souris(el, reveille) {
    const p = { x: 0, y: 0, k: 0, vx: 0, vy: 0, vk: 0, t: 0 };
    const va = (ev) => {
      if (!fine.matches) return;
      const r = el.getBoundingClientRect();
      p.vx = ev.clientX - r.left; p.vy = ev.clientY - r.top;
      if (p.k < .01) { p.x = p.vx; p.y = p.vy; }
      p.vk = 1; p.t = performance.now(); reveille();
    };
    const part2 = () => { p.vk = 0; reveille(); };
    el.addEventListener('pointermove', va, { passive: true }); el.addEventListener('pointerleave', part2);
    p.suit = (dt, now, repos) => {
      if (repos && now - p.t > repos) p.vk = 0;                   // immobile un moment : la forme juste revient
      const k = 1 - Math.exp(-dt / 110);
      p.x += (p.vx - p.x) * k; p.y += (p.vy - p.y) * k; p.k += (p.vk - p.k) * (1 - Math.exp(-dt / 190));
      if (Math.abs(p.vk - p.k) < .002) p.k = p.vk;
      return p.k !== p.vk || p.k > 0 && Math.abs(p.vx - p.x) + Math.abs(p.vy - p.y) > .3 || p.k > 0 && !!repos;
    };
    return p;
  }

  /* ---------- La grande scène de l'accueil ----------
     Méroé, puis la forme relevée sur la photo, puis les trois métiers, puis la porte s'ouvre sur un chantier. Les temps sont en écrans de défilement. */
  const M = {
    monte: [.14, .42], ouvre: [.38, .54], photo: [.58, .88], centre: [.58, 1.14], terre: [.92, 1.24],
    vide: [1.5, 1.74], archi: [1.54, 2.44], archiF: [2.5, 2.66],
    inge: [2.52, 3.1], ingeF: [3.42, 3.62], glisse: [2.86, 3.44],
    moe: [3.56, 4.4], joint: [4.4, 4.5], fente: [4.46, 4.62], image: [4.6, 5.16]
  }, FIN = 5.56;
  const TEXTES = { t1: [-9, .6], t2: [.9, 1.46], m1: [1.58, 2.5], m2: [2.62, 3.46], m3: [3.6, 4.58], t3: [5, 99] };
  // relevé sur la photo, en pixels : sommet gauche, sommet droit, pied droit, pied gauche
  const PYR = [[1717, 733], [1858, 725], [1982, 914], [1633, 914]], PTE = [[1777, 867], [1811, 867], [1811, 914], [1777, 914]];
  const entre = (p, q, t) => p.map((v, i) => [mix(v[0], q[i][0], t), mix(v[1], q[i][1], t)]);
  const leve = (p, t) => [entre([p[3]], [p[0]], t)[0], entre([p[2]], [p[1]], t)[0], p[2], p[3]];

  function scene(el, o) {
    const sc = $('.f-scene', el), can = $('.f-dessin', el), photo = $('.f-photo', el), im = $('.vue', photo), credit = $('.f-credit', el), ch = $('.f-chantier', el), chIm = ch && $('.vue', ch);
    const T = Object.keys(TEXTES).map((k) => ({ e: $('.' + k, el), a: TEXTES[k][0], b: TEXTES[k][1] })).filter((x) => x.e);
    let W = 0, H = 0, R = 0, larg = 0, g = null, st = null, A = null, B = null, cible = 0, cur = 0, raf = 0, avant = 0, phase = 0, fini = false, vu = false, parti = false;
    const reveille = () => { if (!raf && !fini && vu) raf = requestAnimationFrame(pas); };
    const p = souris(sc, reveille), f = (n) => part(cur, M[n][0], M[n][1]);

    function mesure() {
      W = sc.clientWidth; H = sc.clientHeight;
      if (W !== larg || !R) { R = H; larg = W; }                  // sur téléphone, la barre d'adresse ne change pas les distances
      el.style.height = Math.round(FIN * R + H) + 'px';
      el.style.marginTop = -H + 'px';                             // la scène prend la suite de la dernière porte, au même endroit de l'écran
      const s = Math.max(W / 2000, H / 1500), pos = getComputedStyle(im).objectPosition.split(' ').map((v) => parseFloat(v) / 100), x0 = (W - 2000 * s) * pos[0], y0 = (H - 1500 * s) * pos[1];
      A = PYR.map((q) => [x0 + q[0] * s, y0 + q[1] * s]); B = PTE.map((q) => [x0 + q[0] * s, y0 + q[1] * s]);
      const haut = W <= H * .8, h = Math.min(H * (haut ? .4 : .46), W * (haut ? .72 : .5));
      g = { x: W / 2, y: Math.round(H * (haut ? .92 : .9)), b: h / HAUT, h: h };
      st = traits(toile(can, '#000'), g.b);
      lit(); cur = cible; vuTexte(); rendu();
    }
    function lit() {
      const r = el.getBoundingClientRect();
      vu = r.top < 1 && r.bottom > 0;
      parti = r.bottom < H * .9;                                  // la page repart : le texte du chantier laisse la place à la crête
      sc.classList.toggle('attend', r.top >= 1);                  // avant, c'est la dernière porte qui montre la même photo ; le lien du chantier reste au clavier
      cible = clamp(-r.top / R, 0, FIN);
    }

    function rendu() {
      if (!st) return;
      const c = st.c, sol = f('terre');
      c.clearRect(0, 0, W, H);
      const u2 = lisse(f('photo'));
      photo.style.opacity = 1 - u2; photo.style.visibility = u2 >= 1 ? 'hidden' : '';
      credit.style.opacity = 1 - u2;
      // la ligne de terre, d'un bord à l'autre
      if (sol > 0 && cur < M.image[1]) { c.fillStyle = '#000'; const l = W / 2 * lisse(sol); c.fillRect(g.x - l, g.y, 2 * l, 1.5); }
      if (cur < M.vide[0]) {                                      // la forme se prend sur la photo, puis vient au centre
        const u1 = lisse(f('monte')), ud = lisse(f('ouvre')), u3 = lisse(f('centre'));
        if (u1) { c.fillStyle = '#000'; c.beginPath(); chemin(c, leve(entre(A, masse(g), u3), u1)); c.fill(); }
        if (ud) { c.fillStyle = '#fff'; c.beginPath(); chemin(c, leve(entre(B, porte(g), u3), ud)); c.fill(); }
      } else {
        pleine(c, g, 1 - lisse(f('vide')), st);                   // le noir se vide, il reste à dessiner
        if (cur < M.archiF[1]) {
          const t = { b: clamp(Math.abs(p.x - g.x), .5 * g.b, 1.9 * g.b), h: clamp(g.y - p.y, .9 * g.b, 2.9 * g.b), k: p.k * part(cur, 2.1, 2.24) * (1 - f('archiF')) };
          architecture(c, g, f('archi'), lisse(f('archiF')), t, st);
        }
        if (cur > M.inge[0] && cur < M.moe[1]) {
          const v = f('glisse'), seul = .4 * Math.sin(v * Math.PI * 2) * Math.sin(v * Math.PI), dx = mix(seul, clamp((p.x - g.x) / g.b, -.46, .46), p.k * part(cur, 2.8, 2.95) * (1 - part(cur, 3.34, 3.46)));
          const out = f('ingeF');
          if (out < 1) ingenierie(c, g, f('inge'), out, dx, phase, st);
        }
        if (cur > M.moe[0]) chantier(c, g, f('moe'), 3 * (1 - f('joint')) * clamp(g.b / 150, .7, 1.2), cur < M.joint[0] + .02 ? p : null, st);
      }
      if (ch) ouvrePorte();
      if (o.suit) o.suit(Math.max(1 - part(cur, .1, .6), lisse(f('image'))));      // le logo du menu suit la porte
    }

    // la porte du signe s'éclaire, puis s'ouvre sur la photo du chantier
    function ouvrePorte() {
      const v = f('fente'), e = lisse(f('image'));
      ch.classList.toggle('ferme', e < .5);
      if (v <= 0) { ch.style.clipPath = 'polygon(0 0,0 0,0 0)'; return; }
      if (e >= 1) ch.style.clipPath = 'none';
      const k0 = lisse(v), a = 1 - Math.pow(1 - e, 2.2), h0 = PH * g.b, b0 = PB * g.b * k0, y = mix(g.y, H, a);
      const b = lmix(Math.max(.5, b0), 1.14 * (W / 2 + H / 8), e), h = lmix(h0, 1.2 * H, e);
      if (e < 1) ch.style.clipPath = O.trapeze(g.x, y, b, h, 8 / Math.max(.02, mix(k0, 1, e)));
      // l'image couvre toujours ce que la porte laisse voir
      const x0 = Math.max(0, g.x - b), x1 = Math.min(W, g.x + b), y0 = Math.max(0, y - h), y1 = Math.min(H, y);
      const k = Math.max(lmix(.34, 1, a), (x1 - x0) / W, (y1 - y0) / H), fx = +(ch.dataset.fx || .5), fy = +(ch.dataset.fy || .7);
      const tx = clamp(mix(g.x - fx * W * k, (W - W * k) / 2, a), x1 - W * k, x0), ty = clamp(mix((y0 + y1) / 2 - fy * H * k, H - H * k, a), y1 - H * k, y0);
      chIm.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
    }
    function vuTexte() { T.forEach((x) => { const n = cur >= x.b || parti ? 'vu' : cur >= x.a ? 'la' : ''; if (n !== x.n) { x.n = n; x.e.classList.toggle('la', n === 'la'); x.e.classList.toggle('vu', n === 'vu'); } }); }

    function pas(now) {
      raf = 0;
      if (fini || !vu) { avant = 0; return; }
      const dt = avant ? Math.min(64, now - avant) : 16.7;
      avant = now;
      cur += (cible - cur) * (1 - Math.exp(-dt / 80));
      if (Math.abs(cible - cur) < .0006) cur = cible;
      const calcul = cur > M.inge[0] && cur < M.ingeF[1];
      if (calcul) phase += dt * .034;
      const joue = p.suit(dt, now, cur < M.inge[0] ? 1500 : 0) && cur > 2 && cur < M.joint[0];
      vuTexte(); rendu();
      if (cur !== cible || calcul || joue) raf = requestAnimationFrame(pas); else avant = 0;
    }
    return {
      mesure: mesure,
      defile() { if (!st) return; lit(); reveille(); },
      sol: () => false,
      // où aller pour voir le chantier en entier
      chantier: () => G.scrollY + el.getBoundingClientRect().top + 5.3 * R,
      quitte() { fini = true; if (raf) cancelAnimationFrame(raf); raf = 0; }
    };
  }

  /* ---------- Les trois dessins, côte à côte ---------- */
  function trio(el, o) {
    const encre = o.encre || '#fff', DUREE = [2600, 1500, 2300], FIXE = [.92, .75, .62];
    const L = $$('canvas[data-k]', el).map((can, i) => ({ can: can, k: +can.dataset.k, i: i, u: o.bouge ? 0 : FIXE[i], phase: 0, dx: 0, la: !('IntersectionObserver' in G), attend: i * 420 }));
    let raf = 0, avant = 0, vu = false, fini = false;
    L.forEach((x) => { x.p = souris(x.can, () => { if (vu) reveille(); }); });
    const reveille = () => { if (!raf && !fini && o.bouge) raf = requestAnimationFrame(pas); };
    // chaque dessin commence quand on le voit : sur téléphone, ils se font glisser l'un après l'autre ; revenu à l'écran, il recommence
    const guet = o.bouge && 'IntersectionObserver' in G ? new IntersectionObserver((E) => {
      let n = 0;
      E.forEach((e) => {
        const x = L.find((y) => y.can === e.target), ici = e.intersectionRatio >= .45;
        if (ici && !x.la) { x.la = true; if (x.u >= 1 && x.k !== 2) x.u = 0; if (!x.u) x.attend = 420 * n++; }
        else if (!e.isIntersecting) x.la = false;
      });
      reveille();
    }, { threshold: [0, .45] }) : null;
    if (guet) L.forEach((x) => guet.observe(x.can));
    // au survol, le dessin recommence
    if (o.bouge) L.forEach((x) => { x.can.closest('.baie').addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse' && x.u >= 1 && x.k !== 2) { x.u = 0; x.attend = 0; reveille(); } }); });
    function trace(x) {
      const st = x.st, g = x.g, c = st.c;
      c.clearRect(0, 0, st.W, st.H);
      c.fillStyle = encre; c.globalAlpha = 1; c.fillRect(0, g.y, st.W, 1.5);
      if (x.k === 1) architecture(c, g, x.u, 0, null, st);
      if (x.k === 2) ingenierie(c, g, x.u, 0, x.dx, x.phase, st);
      if (x.k === 3) chantier(c, g, x.u, 2.5, x.u >= 1 ? x.p : null, st);
    }
    function pas(now) {
      raf = 0;
      if (fini || !vu) { avant = 0; return; }
      const dt = avant ? Math.min(64, now - avant) : 16.7;
      avant = now;
      L.forEach((x) => {
        if (!x.la) return;
        if (x.attend > 0) { x.attend -= dt; return; }
        x.u = Math.min(1, x.u + dt / DUREE[x.i]);
        x.p.suit(dt, now, 0);
        if (x.k === 2) { x.phase += dt * .028; x.dx += (clamp((x.p.x - x.g.x) / x.g.b, -.46, .46) * x.p.k - x.dx) * (1 - Math.exp(-dt / 140)); }
        trace(x);
      });
      raf = requestAnimationFrame(pas);                           // les charges descendent tant qu'on regarde
    }
    return {
      mesure() {
        L.forEach((x) => {
          x.st = toile(x.can, encre);
          const b = Math.min(x.st.W / 3.5, x.st.H / 3.12);
          x.g = { x: x.st.W / 2, y: x.st.H - 2, b: b, h: b * HAUT };
          traits(x.st, b);
          if (x.u > 0 || !o.bouge) trace(x);
        });
        this.defile();
      },
      defile() { const r = el.getBoundingClientRect(), v = r.top < G.innerHeight && r.bottom > 0; if (v && !vu) { vu = true; reveille(); } else if (!v) vu = false; },
      quitte() { fini = true; if (guet) guet.disconnect(); if (raf) cancelAnimationFrame(raf); raf = 0; }
    };
  }

  G.SIGNE = { scene: scene, trio: trio };
})(window);
