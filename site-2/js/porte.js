/* porte.js : le geste du site.
   Une masse noire, étroite, au sommet coupé, posée sur le sol ; à son pied, une porte.
   Tout le mouvement vient de deux trapèzes qui grandissent : la masse couvre l'écran, puis la porte
   s'ouvre sur l'image suivante. Les pentes ne changent jamais, quelle que soit la taille.
   Un passage se lit en trois temps, notés q :
     0 la plaque (le nom du projet que l'on quitte) · 1 la pyramide · 2 l'écran noir, son titre et sa porte · 3 l'image entière */
(function (G) {
  'use strict';

  const PENTE = 3;        // 3 de haut pour 1 de retrait, environ 70°
  const JAMBAGE = 8;      // les montants de la porte, presque droits
  const PLEIN = 1.05;     // l'image, porte franchie : un peu plus grande que l'écran

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const lmix = (a, b, t) => Math.exp(mix(Math.log(a), Math.log(b), t));    // croissance régulière à l'œil
  const lisse = (t) => t * t * (3 - 2 * t);
  const doux = (t) => .25 * t + .75 * lisse(t);                            // ralentit aux étapes, sans s'y arrêter
  const sort = (t) => 1 - Math.pow(1 - t, 3);
  const px = (n) => Math.round(n * 10) / 10 + 'px';

  // un trapèze posé sur le sol : centre x, sol y, demi-base b, hauteur h, pente p
  function trapeze(x, y, b, h, p) {
    const t = Math.max(0, b - h / p);
    return 'polygon(' + px(x - t) + ' ' + px(y - h) + ',' + px(x + t) + ' ' + px(y - h) + ',' + px(x + b) + ' ' + px(y) + ',' + px(x - b) + ' ' + px(y) + ')';
  }

  /* Mesures communes à une scène de largeur W et de hauteur H */
  function mesures(W, H) {
    const haut = W <= H * .8, g = { W: W, H: H, haut: haut };
    const b = Math.min(.36 * H, .5 * W, haut ? (H - 194) / 2.4 : 1e6);      // demi-base de la pyramide ; en hauteur, elle laisse la place d'un texte sous le menu
    g.ya = .2 * b; g.yh = (b - g.ya) * PENTE; g.yb = b;        // demi-sommet, hauteur
    g.pa = haut ? .43 * W : Math.min(230, .3 * W); g.ph = haut ? 92 : 96;   // la plaque
    g.hy = (haut ? .4 : .31) * g.yh; g.by = (haut ? .34 : .28) * b;         // la porte de la pyramide
    g.hc = (haut ? .42 : .45) * H; g.bc = Math.min(.16 * H, .35 * W);       // la porte de l'écran noir
    g.sm = 1.06 * (W / 2 + H / PENTE) / b;                     // la masse couvre alors l'écran
    g.sd = 1.14 * Math.max((W / 2 + H / JAMBAGE) / g.bc, H / g.hc);         // la porte aussi
    g.ky = 1.05 * Math.max(g.hy / H, 2 * g.by / W);            // l'image derrière la porte
    g.kc = 1.05 * Math.max(g.hc / H, 2 * g.bc / W);
    // où vont les légendes : là où il reste de la place
    const marge = clamp(.028 * W, 18, 48);
    g.leg = W / 2 - b - .016 * W - marge >= 200 ? 'bas' : haut ? 'haut' : 'sommet';
    g.cartes = W / 2 - g.bc - .026 * W - marge >= 165 ? 'cotes' : 'centre';
    return g;
  }
  function legendes(g, scene) {
    scene.dataset.leg = g.leg; scene.dataset.cartes = g.cartes;
    scene.style.setProperty('--sommet', Math.round(g.H - g.yh) + 'px');
  }

  /* L'image se tient derrière la porte : elle grandit moins vite qu'elle, comme un paysage par une ouverture */
  function pose(im, g, b, h, k, fx, fy, e) {
    const W = g.W, H = g.H, x0 = Math.max(0, W / 2 - b), x1 = Math.min(W, W / 2 + b), y0 = Math.max(0, H - h);
    k = Math.max(k, (x1 - x0) / W, (H - y0) / H);
    const tx = clamp(mix(W / 2 - fx * W * k, (W - W * k) / 2, e), x1 - W * k, x0);
    const ty = clamp(mix(H - Math.min(h, H) / 2 - fy * H * k, (H - H * k) / 2, e), H - H * k, y0);
    im.style.transform = 'translate(' + px(tx) + ',' + px(ty) + ') scale(' + k.toFixed(4) + ')';
  }

  /* ---------- Une suite de passages dans une scène qui reste à l'écran ----------
     el : la section ; o.debut : 1 si la première masse est déjà une pyramide ; o.ton(couleur, inverse) : couleur du menu ;
     o.fin() : appelé quand la dernière porte est franchie ; o.pas : longueur de défilement de chaque temps, en écrans */
  function Passages(el, o) {
    const $ = (s, c) => c.querySelector(s);
    const scene = $('.scene', el);
    const E = Array.from(el.querySelectorAll('.etape')).map((e) => ({
      e: e, masse: $('.masse', e), salle: $('.salle', e), im: $('.salle .vue', e), texte: $('.texte', e), plaque: $('.plaque', e), clair: $('.salle .clair', e),
      fx: +(e.dataset.fx || .5), fy: +(e.dataset.fy || .5)
    }));
    const L = Object.assign({ a: .44, b: .38, c: .6, d: .27 }, o.pas || {});
    let g = null, R = 0, largeur = 0, seg = [], total = 0, cible = 0, cur = 0, raf = 0, dernier = 0, tenu = false, fini = false, vuI = -1;
    let m = 1, ouv = 1;                                         // l'entrée : montée de la pyramide, ouverture de sa porte

    function mesure() {
      g = mesures(scene.clientWidth, scene.clientHeight);
      legendes(g, scene);
      if (g.W !== largeur || !R) { R = g.H; largeur = g.W; }    // sur téléphone, la barre d'adresse ne change pas les distances
      seg = []; let s = 0;
      E.forEach((x, i) => {
        const a = i === 0 && o.debut === 1 ? 0 : L.a, d = i === E.length - 1 ? 0 : L.d;
        seg.push({ s: s, a: a, b: L.b, c: L.c, d: d });
        s += a + L.b + L.c + d;
      });
      total = s;
      el.style.height = Math.round(total * R + g.H) + 'px';
      if (o.mesure) o.mesure(g, scene);
      lit(); cur = cible; dessine();
    }
    const lit = () => { cible = clamp(-el.getBoundingClientRect().top / R, 0, total); };

    function etat(y) {
      let i = E.length - 1;
      while (i > 0 && y < seg[i].s) i--;
      const z = seg[i], v = y - z.s;
      const q = v < z.a ? v / z.a : v < z.a + z.b ? 1 + (v - z.a) / z.b : Math.min(3, 2 + (v - z.a - z.b) / z.c);
      const r = clamp((v - z.a - z.b - z.c * .84) / (z.c * .16 + z.d * .55), 0, 1);   // la plaque se lève
      return { i: i, q: q, r: r };
    }

    function forme(q) {                                         // demi-base et hauteur de la masse
      if (q < 1) { const e = doux(q), a = lmix(g.pa, g.ya, e), h = lmix(g.ph, g.yh, e); return [a + h / PENTE, h]; }
      const s = lmix(1, g.sm, doux(q - 1));
      return [g.yb * s, g.yh * s];
    }
    function ouverture(q) {                                     // demi-base et hauteur de la porte
      if (q < .3) return [0, 0];
      if (q < 1) { const e = sort((q - .3) / .7); return [g.by * e, g.hy * e]; }
      if (q < 2) { const e = doux(q - 1); return [lmix(g.by, g.bc, e), lmix(g.hy, g.hc, e)]; }
      const s = lmix(1, g.sd, lisse(q - 2));
      return [g.bc * s, g.hc * s];
    }

    function dessine() {
      if (!g) return;
      const t = etat(cur), i = t.i, q = t.q, H = g.H, cx = g.W / 2;
      E.forEach((x, j) => {
        const proche = j === i || (j === i - 1 && q < 2) || (j === i + 1 && t.r > 0);
        x.e.classList.toggle('loin', !proche);
      });
      const x = E[i];

      // la salle que l'on quitte : l'image reste entière et avance encore un peu
      if (i > 0 && q < 2) {
        const p = E[i - 1];
        p.salle.style.clipPath = 'none';
        if (p.im) pose(p.im, g, g.W, H * 2, PLEIN + .035 * q / 2, p.fx, p.fy, 1);
      }

      // la masse
      if (q >= 2) x.masse.style.clipPath = q >= 3 ? 'polygon(0 0,0 0,0 0)' : 'none';
      else { const f = forme(q); x.masse.style.clipPath = trapeze(cx, H + (1 - m) * f[1], f[0], f[1], PENTE); }
      if (x.texte) x.texte.style.opacity = i === 0 && o.debut === 1 ? clamp((q - 1.25) / .4, 0, 1) : clamp((q - 1.04) / .3, 0, 1);
      if (x.plaque) { x.plaque.style.opacity = clamp(1 - q / .28, 0, 1); x.plaque.style.transform = 'none'; x.plaque.classList.toggle('muet', q > .2); }

      // la porte, et l'image derrière elle
      const p = ouverture(q), e = q > 2 ? 1 - Math.pow(1 - lisse(q - 2), 2) : 0;
      x.salle.style.clipPath = q >= 3 ? 'none' : trapeze(cx, H, p[0] * ouv, p[1], JAMBAGE / (ouv || 1));
      if (x.im && p[0]) {
        const k = q <= 1 ? g.ky : q < 2 ? lmix(g.ky, g.kc, doux(q - 1)) : PLEIN * Math.pow(g.kc / PLEIN, Math.pow(1 - lisse(q - 2), 3));
        pose(x.im, g, p[0], p[1], k, x.fx, x.fy, e);
      }
      if (x.clair) x.clair.style.opacity = clamp((q - 2.5) / .42, 0, 1);

      // la plaque suivante se lève devant l'image entière
      const n = E[i + 1];
      if (n && t.r > 0) {
        const bas = (1 - sort(t.r)) * g.ph;
        n.masse.style.clipPath = trapeze(cx, H + bas, g.pa + g.ph / PENTE, g.ph, PENTE);
        n.salle.style.clipPath = 'polygon(0 0,0 0,0 0)';
        if (n.texte) n.texte.style.opacity = 0;
        if (n.plaque) { n.plaque.style.opacity = 1; n.plaque.style.transform = 'translateY(' + px(bas) + ')'; n.plaque.classList.toggle('muet', t.r < .5); }
      }

      // tant que seules des formes noires ou blanches passent sous le menu, il s'inverse le long de leurs arêtes
      const seuil = i === 0 && o.debut === 1;
      if (o.ton) o.ton(seuil && q < 1.6 ? 'noir' : !x.im && q > 2.8 ? 'noir' : i === 0 && !seuil && q < 1.9 ? '' : 'blanc', seuil && q < 1.95 || !x.im && q >= 2);
      if (o.suit) o.suit(i, q);
      vuI = q > 2.9 ? i : -1;
      if (o.fin && !fini && i === E.length - 1 && q >= 2.995 && !tenu) { fini = true; o.fin(); }
    }

    function pas(now) {
      raf = 0;
      if (tenu) return;
      const dt = dernier ? Math.min(64, now - dernier) : 16.7;
      cur += (cible - cur) * (1 - Math.exp(-dt / 70));
      if (Math.abs(cible - cur) < .0006) cur = cible;
      dessine();
      if (cur !== cible) { dernier = now; raf = requestAnimationFrame(pas); } else dernier = 0;
    }

    const ici = {
      mesure: mesure,
      defile() { if (!g || tenu) return; lit(); if (cur !== cible && !raf) raf = requestAnimationFrame(pas); },
      dansScene() { const r = el.getBoundingClientRect(); return r.top <= 1 && r.bottom >= (g ? g.H : 0) - 1; },
      // position de défilement où l'image i est entière
      position(i) { const z = seg[i]; return window.scrollY + el.getBoundingClientRect().top + (z.s + z.a + z.b + z.c + z.d * .55) * R; },
      // ouvre la porte i en grand, puis appelle suite()
      ouvre(i, suite) {
        const z = seg[i], but = z.s + z.a + z.b + z.c, y0 = cur, d = Math.abs(but - y0);
        if (raf) cancelAnimationFrame(raf);
        raf = 0; tenu = true;
        if (d < .02) { cur = but; dessine(); suite(); return; }
        const T = clamp(520 + 420 * d, 560, 1050); let t0 = 0;
        const anime = (now) => { t0 = t0 || now; const e = clamp((now - t0) / T, 0, 1); cur = mix(y0, but, lisse(e)); dessine(); if (e < 1) requestAnimationFrame(anime); else suite(); };
        requestAnimationFrame(anime);
      },
      lache() { tenu = false; },
      voile(v) { m = ouv = v ? 0 : 1; dessine(); },
      // l'entrée du site : la pyramide sort du sol, puis sa porte s'ouvre
      entree(suite) {
        m = 0; ouv = 0; dessine();
        let t0 = 0; const T = 1650;
        const anime = (now) => {
          t0 = t0 || now; const v = now - t0;
          m = 1 - Math.pow(1 - clamp(v / 1150, 0, 1), 4); ouv = sort(clamp((v - 850) / 750, 0, 1));
          dessine();
          if (v < T) requestAnimationFrame(anime); else { m = 1; ouv = 1; dessine(); if (suite) suite(); }
        };
        requestAnimationFrame(anime);
      },
      image: (i) => E[i] && E[i].im,
      entiere: () => vuI,
      quitte() { if (raf) cancelAnimationFrame(raf); raf = 0; tenu = true; }
    };
    return ici;
  }

  /* ---------- Changer de page : la nouvelle page est derrière une porte, et la porte s'ouvre ----------
     page : la nouvelle page, posée par-dessus l'ancienne ; o.depuis : {x, y, b, h} la porte de départ ;
     o.masse : l'élément noir qui grandit devant (facultatif) ; o.im et o.cadre : l'image de la nouvelle page et la place qu'elle quitte */
  function franchit(page, o, suite) {
    const W = window.innerWidth, H = page.clientHeight || window.innerHeight, g = mesures(W, H);
    const d = o.depuis || { x: W / 2, y: H, b: g.by * .25, h: g.hy * .25 }, B = g.bc * g.sd, HH = g.hc * g.sd;
    let k0 = 1, x0 = 0, y0 = 0;
    if (o.im && o.cadre) { const n = cadre(o.im); k0 = o.cadre.w / n.w; x0 = o.cadre.x - k0 * n.x; y0 = o.cadre.y - k0 * n.y; o.im.style.transformOrigin = '0 0'; }
    const T = o.duree || (o.masse ? 1050 : 950), retard = o.masse ? 220 : 0; let t0 = 0;
    function trace(v) {
      const e = lisse(clamp((v - retard) / (T - retard), 0, 1)), a = 1 - Math.pow(1 - e, 2.2);
      const cx = mix(d.x, W / 2, a), y = mix(d.y, H, a), b = lmix(Math.max(1, d.b), B, e), h = lmix(Math.max(1, d.h), HH, e);
      page.style.clipPath = trapeze(cx, y, b, h, JAMBAGE);
      if (o.masse) { const s = lisse(clamp(v / (T * .66), 0, 1)), u = lmix(.12, g.sm * 1.02, s); o.masse.style.clipPath = trapeze(W / 2, H, g.yb * u, g.yh * u, PENTE); }
      if (o.im && o.cadre) {
        // l'image couvre toujours ce que la porte laisse voir
        const vx0 = Math.max(0, cx - b), vx1 = Math.min(W, cx + b), vy0 = Math.max(0, y - h), vy1 = Math.min(H, y);
        const f = Math.pow(1 - e, 3), k = Math.max(Math.exp(mix(0, Math.log(k0), f)), (vx1 - vx0) / W, (vy1 - vy0) / H);
        const tx = clamp(x0 * f, vx1 - W * k, vx0), ty = clamp(y0 * f, vy1 - H * k, vy0);
        o.im.style.transform = 'translate(' + px(tx) + ',' + px(ty) + ') scale(' + k.toFixed(4) + ')';
      }
      if (o.suit) o.suit(e);
    }
    const anime = (now) => {
      t0 = t0 || now; const v = now - t0;
      if (v < T) { trace(v); requestAnimationFrame(anime); return; }
      page.style.clipPath = '';
      if (o.im) { o.im.style.transform = ''; o.im.style.transformOrigin = ''; }
      suite();
    };
    trace(0);
    requestAnimationFrame(anime);
  }

  /* Place réelle, à l'écran, de la photo dessinée par une balise img recadrée (object-fit: cover) */
  function cadre(im) {
    const r = im.getBoundingClientRect(), nw = im.naturalWidth || 3, nh = im.naturalHeight || 2, s = Math.max(r.width / nw, r.height / nh);
    const pos = getComputedStyle(im).objectPosition.split(' ').map((t) => (parseFloat(t) || 0) / 100);
    return { x: r.left + (r.width - nw * s) * pos[0], y: r.top + (r.height - nh * s) * (pos[1] == null ? .5 : pos[1]), w: nw * s, h: nh * s };
  }
  // la porte visible d'une vignette (.ouv) : son trapèze, en coordonnées d'écran
  const porteDe = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom, b: r.width / 2, h: r.height }; };

  G.PORTE = { Passages: Passages, franchit: franchit, cadre: cadre, porteDe: porteDe, mesures: mesures, legendes: legendes, trapeze: trapeze, PENTE: PENTE, JAMBAGE: JAMBAGE, outils: { clamp: clamp, mix: mix, lmix: lmix, lisse: lisse, doux: doux, sort: sort } };
})(window);
