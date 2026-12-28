/* logo.js : le logo de MEROE, et l'ouverture de l'accueil.
   Le logo est celui de la proposition 3 : trois assises posées l'une sur l'autre, entre deux pentes.
   Sur l'accueil, chaque assise est une fenêtre sur un projet :
     l'entrée   les assises se posent, les chantiers y défilent, s'alignent sur une seule image,
                s'ouvrent sur toute la largeur de l'écran, puis reprennent leur place dans le logo ;
     au repos   chaque assise montre son projet, à hauteur de son nom ; de temps en temps, une photo glisse ;
     la suite   au défilement, le logo s'ouvre de nouveau en trois bandes.
   Un seul canevas dessine les images. Les noms, dessous, et les liens sont de vrais éléments de la page. */
(() => {
  'use strict';
  const root = document.documentElement;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const lisse = (t) => t * t * (3 - 2 * t);

  /* ---------- Le dessin : une trame de 26,8 sur 30, dont l'axe est à zéro ---------- */
  const HAUT = 30, LARG = 26.8, HA = 8.8, PAS = 10.6, SOMMET = 3.4, PENTE = 1 / 3;
  const signe = (cls) => '<svg class="signe' + (cls ? ' ' + cls : '') + '" viewBox="-13.4 0 26.8 30" aria-hidden="true" focusable="false"><path d="M-3.4 0H3.4L6.33 8.8H-6.33Z"/><path d="M-6.93 10.6H6.93L9.87 19.4H-9.87Z"/><path d="M-10.47 21.2H10.47L13.4 30H-13.4Z"/></svg>';
  const nom = 'MEROE <span>Architecture</span>';
  // les trois assises d'un logo : son axe, son sommet, sa hauteur. Une assise = axe, haut, hauteur, demi-largeur en haut
  const pyramide = (x, y, h) => { const u = h / HAUT; return [0, 1, 2].map((i) => ({ x: x, y: y + i * PAS * u, h: HA * u, a: (SOMMET + i * PAS * PENTE) * u })); };

  // une courbe de Bézier, comme en CSS
  function courbe(x1, y1, x2, y2) {
    const f = (a, b, t) => ((1 + 3 * a - 3 * b) * t + 3 * b - 6 * a) * t * t + 3 * a * t;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let a = 0, b = 1, t = x;
      for (let k = 0; k < 18; k++) { if (f(x1, x2, t) < x) a = t; else b = t; t = (a + b) / 2; }
      return f(y1, y2, t);
    };
  }
  const OUVRE = courbe(.78, 0, .13, 1), RENTRE = courbe(.7, 0, .1, 1), FILE = courbe(.42, 0, .12, 1), GLISSE = courbe(.66, 0, .1, 1);

  /* ---------- Les images : img/logo/<nom>.webp, et <nom>-nb.webp en noir et blanc ---------- */
  const DOSSIER = 'img/logo/', cache = {};
  // chaque image garde deux réductions : une photo de 1600 pixels resterait granuleuse dans une assise de 300
  function charge(n) {
    if (cache[n]) return cache[n];
    const o = cache[n] = { tailles: null, pret: null };
    const im = new Image();
    im.decoding = 'async';
    o.pret = new Promise((fini) => {
      im.onload = () => {
        const suite = () => {
          const t = [{ i: im, w: im.naturalWidth, h: im.naturalHeight }];
          for (let k = 0; k < 2 && t[k].w > 420; k++) {
            const c = document.createElement('canvas');
            c.width = Math.round(t[k].w / 2); c.height = Math.round(t[k].h / 2);
            const g = c.getContext('2d');
            g.imageSmoothingQuality = 'high';
            g.drawImage(t[k].i, 0, 0, c.width, c.height);
            t.push({ i: c, w: c.width, h: c.height });
          }
          o.tailles = t;
          fini(true);
        };
        if (im.decode) im.decode().then(suite, suite); else suite();
      };
      im.onerror = () => fini(false);                        // image absente : l'assise reste noire
    });
    im.src = DOSSIER + n + '.webp';
    return o;
  }

  /* Ce que montre chaque assise. p : projet ; v : ses vues, [image, cadrage horizontal, cadrage vertical]. */
  const PROJETS = {
    '031': [['031', .62, .62], ['031-b', .7, .55]],
    '026': [['026-grue', .5, .42], ['026', .5, .62]],
    '021': [['021', .5, .6], ['021-b', .5, .5]],
    '018': [['018', .5, .5]]
  };
  // les images qui défilent dans le logo entier pendant l'entrée ; la dernière est celle où tout s'aligne
  const DEFILE = { s018: ['018-signe', .5, .5], s021: ['021-signe', .5, .5], grue: ['grue', .5, .5], s031: ['031-signe', .5, 1], s026: ['026-signe', .5, .5] };
  const ORDRES = [['s021', 's018', 'grue', 's031', 's026'], ['s018', 'grue', 's031', 's021', 's026'], ['grue', 's031', 's021', 's018', 's026']];
  const NOIR = { noir: true, tout: true };
  const vue = (n, k) => { const l = PROJETS[n], v = l[k % l.length]; return { n: v[0], fx: v[1], fy: v[2], k: k % l.length }; };

  /* ---------- Le temps de l'entrée, en millisecondes (0 = sommet, 2 = base) ---------- */
  const T = {
    chute: 330, pose: [470, 245, 20],                          // les pierres tombent, la base d'abord
    nom: 560,                                                  // le nom monte sous le signe
    film: 800, dFilm: [1520, 1380, 1230],                      // les photos défilent ; la base s'arrête la première
    ouvre: 2280, dOuvre: 820,                                  // le logo s'ouvre, chaque assise passe à son projet
    legende: 2860, rentre: 3500, dRentre: 980,                 // les noms, puis tout rentre dans le logo
    ui: 4050, fin: 4640
  };

  /* ---------- Le premier écran de l'accueil ----------
     o : { hero, pin, liens (les trois projets, du sommet à la base), bouge() } */
  function ouverture(o) {
    const hero = o.hero, pin = o.pin, place = pin.querySelector('.h-signe'), toile = pin.querySelector('.h-toile'), marque = pin.querySelector('.h-marque');
    const ctx = toile.getContext('2d');
    const liens = o.liens, ns = liens.map((a) => a.dataset.n), cadres = liens.map((a) => a.querySelector('.cadre')), legs = liens.map((a) => a.querySelector('.h-leg'));
    const survol = window.matchMedia('(hover:hover) and (pointer:fine)');
    // S : l'écran quand les barres du navigateur sont dépliées ; V : ce qu'on en voit à l'instant ; H : la scène, haute de tout l'écran
    let W = 0, H = 0, S = 1, V = 0, vise = 0, dpr = 1, repos = null, centre = null, vivant = true;
    let G = null;                                              // les trois assises, telles qu'elles sont dessinées
    const film = [0, 1, 2].map((i) => ({ l: [vue(ns[i], 0)], u: 0, k: 0, sens: i === 1 ? -1 : 1, t0: 0, d: 0 }));
    const etat = { p: 0, cible: 0, mx: 0, my: 0, cx: 0, cy: 0, chaud: -1, raf: 0, avant: 0, ligne: 0 };
    const vif = [0, 1, 2].map(() => ({ teinte: 0, voile: 0, tire: 0, poids: 1 }));
    let joue = null, raccord = null, vieT = 0, nb = root.classList.contains('nb');

    const fichier = (v, couleur) => charge(v.n + (nb && !couleur ? '-nb' : ''));

    /* les places : le logo au repos vient de la page (.h-signe), les bandes remplissent l'écran */
    function bandes(poids) {
      const g = Math.max(5, Math.round(Math.min(W, V) * .009)), tot = poids[0] + poids[1] + poids[2], h = V - 2 * g;
      let y = 0;
      return poids.map((q) => { const b = { x: W / 2, y: y, h: h * q / tot, a: W / 2 + 2 }; y += b.h + g; return b; });
    }
    function mesure() {
      const pr = pin.getBoundingClientRect(), r = place.getBoundingClientRect(), neuf = W !== pin.clientWidth || H !== pin.clientHeight;
      W = pin.clientWidth; H = pin.clientHeight;
      S = o.bouge() ? Math.max(1, (hero.offsetHeight - H) / 1.5) : H;
      vise = Math.min(H, window.innerHeight || H);
      if (neuf || joue) V = vise;
      dpr = Math.min(window.devicePixelRatio || 1, W < 620 ? 3 : 2);
      const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
      if (toile.width !== cw || toile.height !== ch) { toile.width = cw; toile.height = ch; }
      repos = pyramide(r.left - pr.left + r.width / 2, r.top - pr.top, r.height);
      const hc = Math.min(V * .55, W * .74 / (LARG / HAUT)), yc = V * .465 - hc / 2;
      centre = pyramide(W / 2, yc, hc);
      if (marque) { marque.style.top = (yc + hc + Math.max(16, V * .032)) + 'px'; marque.style.fontSize = (hc * .0884).toFixed(2) + 'px'; }   // le nom a la largeur de la base
      const top = -hero.getBoundingClientRect().top;
      etat.cible = o.bouge() ? clamp(top / (S * 1.02), 0, 1) : 0;
      if (neuf || !o.bouge()) etat.p = etat.cible;
      if (joue) return;
      compose(); peint();
      if (o.bouge()) lance();
    }

    /* ---------- Dessin ---------- */
    const chemin = (g) => { const b = g.a + g.h * PENTE; ctx.beginPath(); ctx.moveTo(g.x - g.a, g.y); ctx.lineTo(g.x + g.a, g.y); ctx.lineTo(g.x + b, g.y + g.h); ctx.lineTo(g.x - b, g.y + g.h); ctx.closePath(); };
    // une photo remplit son cadre (x, y, w, h) ; mx et my la décalent un peu, comme ce qu'on voit par une fenêtre
    function photo(o2, v, x, y, w, h, zoom) {
      const t = o2.tailles;
      if (!t) return;
      const iw = t[0].w, ih = t[0].h, s = Math.max(w / iw, h / ih) * zoom, dw = iw * s, dh = ih * s;
      const cale = (jeu, f, d) => clamp(jeu * f - d, jeu, 0);  // jeu : ce qui dépasse du cadre, en négatif
      let k = 0;
      while (k < t.length - 1 && t[k + 1].w >= dw * dpr * .92) k++;
      ctx.drawImage(t[k].i, x + cale(w - dw, v.fx, etat.mx * 16), y + cale(h - dh, v.fy, etat.my * 9 + etat.ligne * h * .5), dw, dh);
    }
    function peint() {
      if (!G) return;
      const base = G[2], b2 = base.a + base.h * PENTE, tout = { x: base.x - b2, y: G[0].y, w: 2 * b2, h: base.y + base.h - G[0].y };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      for (let i = 0; i < 3; i++) {
        const g = G[i], f = film[i], b = g.a + g.h * PENTE, v = vif[i];
        if (g.y > H || g.y + g.h < 0) continue;
        ctx.save();
        chemin(g);
        ctx.clip();
        ctx.save();
        // une photo en recouvre une autre : son bord a la pente du logo, et les deux avancent moins vite que lui
        const k0 = Math.floor(f.u), part = f.u - k0, fin = f.l.length - 1, c = f.l[Math.min(k0, fin)], s = f.l[Math.min(k0 + 1, fin)];
        const pas = c.tout && s.tout ? tout.w : 2 * b, pente = g.h * PENTE;
        const pose = (e, d) => {
          const q = e.tout ? tout : { x: g.x - b, y: g.y, w: 2 * b, h: g.h }, zoom = e.tout ? 1.02 : 1.08;
          ctx.fillStyle = '#111110';
          ctx.fillRect(q.x + d - 1, g.y - 1, q.w + 2, g.h + 2);
          if (e.noir) return;
          photo(fichier(e, false), e, q.x + d, q.y, q.w, q.h, zoom);
          if (nb && v.teinte > .004) { ctx.globalAlpha = v.teinte; photo(fichier(e, true), e, q.x + d, q.y, q.w, q.h, zoom); ctx.globalAlpha = 1; }
        };
        pose(c, -.32 * part * pas * f.sens);
        if (part > .0005) {
          const reste = (1 - part) * (pas + pente), x = f.sens > 0 ? g.x - b + reste - pente : g.x + b - reste + pente, loin = f.sens > 0 ? W + pas : -pas;
          ctx.beginPath();
          ctx.moveTo(x + pente * f.sens, g.y - 1); ctx.lineTo(loin, g.y - 1); ctx.lineTo(loin, g.y + g.h + 1); ctx.lineTo(x, g.y + g.h + 1);
          ctx.closePath();
          ctx.clip();
          pose(s, .6 * (1 - part) * pas * f.sens);
        }
        ctx.restore();
        if (v.voile > .004) { ctx.fillStyle = 'rgba(255,255,255,' + v.voile.toFixed(3) + ')'; ctx.fillRect(g.x - b, g.y - 1, 2 * b, g.h + 2); }
        ctx.restore();
      }
      // les joints entre les bandes sont blancs : les noms écrits dessous ne passent pas au travers
      if (joue || etat.p > .001) {
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 2; i++) {
          const g = G[i], n = G[i + 1], b = g.a + g.h * PENTE;
          ctx.beginPath(); ctx.moveTo(g.x - b, g.y + g.h); ctx.lineTo(g.x + b, g.y + g.h); ctx.lineTo(n.x + n.a, n.y); ctx.lineTo(n.x - n.a, n.y); ctx.fill();
        }
      }
      poseLiens();
    }
    // les liens suivent les assises : la zone sensible, l'image qui partira vers la page du projet, et la légende
    function poseLiens() {
      const ouvert = !joue && etat.p > .86;
      for (let i = 0; i < 3; i++) {
        const g = G[i], b = g.a + g.h * PENTE, s = cadres[i].style, x0 = Math.max(-1, g.x - b), x1 = Math.min(W + 1, g.x + b), w = x1 - x0;
        s.left = x0.toFixed(1) + 'px'; s.top = g.y.toFixed(1) + 'px'; s.width = w.toFixed(1) + 'px'; s.height = g.h.toFixed(1) + 'px';
        s.clipPath = 'polygon(' + [[g.x - g.a, 0], [g.x + g.a, 0], [g.x + b, 100], [g.x - b, 100]].map((c) => (clamp((c[0] - x0) / w, 0, 1) * 100).toFixed(2) + '% ' + c[1] + '%').join(',') + ')';
        legs[i].style.transform = 'translateY(' + (g.y + g.h).toFixed(1) + 'px) translateY(-100%)';
      }
      pin.classList.toggle('h-ouvert', ouvert || (joue ? joue.t > T.legende && joue.t < T.rentre + 60 : false));
      pin.classList.toggle('h-couvert', !joue && etat.p > .3);
      hero.classList.toggle('is-open', ouvert);
    }

    /* ---------- Hors de l'entrée : le défilement, la souris, les photos qui changent ---------- */
    function compose() {
      const poids = vif.map((v) => v.poids), b = bandes(poids), p = etat.p;
      G = repos.map((r, i) => {
        const e = lisse(clamp((p - [.14, .07, 0][i]) / .86, 0, 1)), ex = Math.pow(e, .82);
        return { x: mix(r.x, b[i].x, e) - vif[i].tire * (1 - e), y: mix(r.y, b[i].y, e), h: mix(r.h, b[i].h, e), a: mix(r.a, b[i].a, ex) };
      });
      if (raccord) {                                           // entrée interrompue : on rejoint la place prévue sans saut
        const e = RENTRE((performance.now() - raccord.t) / 620);
        G = G.map((g, i) => ({ x: mix(raccord.g[i].x, g.x, e), y: mix(raccord.g[i].y, g.y, e), h: mix(raccord.g[i].h, g.h, e), a: mix(raccord.g[i].a, g.a, e) }));
        if (e >= 1) raccord = null;
      }
    }
    function pas(now) {
      etat.raf = 0;
      if (!vivant) return;
      const dt = etat.avant ? Math.min(64, now - etat.avant) : 16.7;
      etat.avant = now;
      let bouge = false;
      if (joue) { bouge = avance(now, dt); } else {
        const vers = (v, c, ms, seuil) => { const n = v + (c - v) * (1 - Math.exp(-dt / ms)); if (Math.abs(c - n) < seuil) return c; bouge = true; return n; };
        etat.p = vers(etat.p, etat.cible, 90, .0005);
        V = vers(V, vise, 120, .4);
        etat.mx = vers(etat.mx, etat.cx, 260, .002);
        etat.my = vers(etat.my, etat.cy, 260, .002);
        const ch = etat.chaud, ferme = etat.p < .5;
        vif.forEach((v, i) => {
          v.teinte = vers(v.teinte, ch === i ? 1 : 0, 130, .004);
          v.voile = vers(v.voile, ch >= 0 && ch !== i ? (ferme ? .62 : .3) : 0, 130, .004);
          v.tire = vers(v.tire, ch === i && ferme ? Math.min(46, W * .03) : 0, 170, .2);
          v.poids = vers(v.poids, ch < 0 || ferme ? 1 : ch === i ? 1.75 : .625, 210, .002);
        });
        film.forEach((f) => {
          if (!f.d) return;
          const e = (now - f.t0) / f.d;
          if (e >= 1) { f.l = [f.l[f.l.length - 1]]; f.u = 0; f.d = 0; montreImages(); } else { f.u = GLISSE(e); bouge = true; }
        });
        etat.ligne = clamp((-hero.getBoundingClientRect().top - S) / (S * 1.5), 0, 1);   // après l'ouverture, les photos montent un peu moins vite que la page
        compose();
        if (raccord) bouge = true;
      }
      peint();
      if (bouge) lance(); else etat.avant = 0;
    }
    const lance = () => { if (!etat.raf && vivant) etat.raf = requestAnimationFrame(pas); };

    // l'image vraie de chaque lien, cachée : c'est elle qui vole vers la page du projet
    function montreImages() {
      film.forEach((f, i) => {
        const e = f.l[f.l.length - 1], im = cadres[i].querySelector('img');
        if (!e || !e.n || e.tout || !im) return;
        const src = DOSSIER + e.n + '.webp';
        if (im.getAttribute('src') !== src) im.src = src;
        im.style.objectPosition = e.fx * 100 + '% ' + e.fy * 100 + '%';
      });
    }
    // une photo pousse l'autre
    function glisse(i, v, duree) {
      const f = film[i];
      f.l = [f.l[Math.min(Math.round(f.u), f.l.length - 1)], v];
      f.u = 0; f.k = v.k; f.t0 = performance.now(); f.d = duree;
      lance();
    }
    // au repos, une assise change de photo toutes les quatre secondes, sauf si on regarde un projet
    let tourne = 2;
    function vie() {
      clearTimeout(vieT);
      vieT = setTimeout(() => {
        if (!vivant) return;
        if (!joue && !raccord && o.bouge() && !document.hidden && etat.chaud < 0 && etat.p < .02 && etat.cible < .02) {
          const f = film[tourne], v = vue(ns[tourne], f.k + 1), im = fichier(v, false);
          if (im.tailles && !f.d) glisse(tourne, v, 1150);
          tourne = (tourne + 2) % 3;
        }
        vie();
      }, 3900);
    }

    /* ---------- L'entrée ---------- */
    // l'état de l'écran à l'instant t : rien d'autre n'en dépend, on peut donc la voir image par image
    function scene(t) {
      const b = bandes([1, 1, 1]);
      G = centre.map((c, i) => {
        const e = OUVRE((t - T.ouvre - (2 - i) * 45) / T.dOuvre), q = RENTRE((t - T.rentre - i * 65) / T.dRentre), de = q > 0 ? b[i] : c, a = q > 0 ? repos[i] : b[i], k = q > 0 ? q : e;
        const g = { x: mix(de.x, a.x, k), y: mix(de.y, a.y, k), h: mix(de.h, a.h, k), a: mix(de.a, a.a, k) };
        const c0 = clamp((t - T.pose[i]) / T.chute, 0, 1);
        if (c0 < 1) g.y = mix(-g.h - 8, g.y, Math.pow(c0, 2.1));   // la chute s'accélère, et s'arrête net
        T.pose.forEach((d, j) => {                             // le choc se transmet aux pierres déjà posées
          const s = (t - d - T.chute) / 170;
          if (j <= i && s > 0 && s < 1) g.y += Math.sin(s * Math.PI) * (1 - s) * H * .011;
        });
        return g;
      });
      film.forEach((f, i) => {
        f.u = 5 * FILE((t - T.film - (2 - i) * 70) / T.dFilm[i]) + GLISSE((t - T.ouvre - 60 - (2 - i) * 60) / (T.dOuvre + 60));
        f.d = 0;
      });
      pin.classList.toggle('h-nomme', t > T.nom && t < T.rentre);
      pin.classList.toggle('h-prelude', t < T.ouvre + T.dOuvre + 90);   // tant que les bandes ne couvrent pas tout, les noms du dessous sont cachés
    }
    function avance(now, dt) {
      if (!joue.t0) joue.t0 = now;
      let t = now - joue.t0;
      // les photos ne sont pas là : le logo noir attend, posé, trois secondes au plus
      if (t > T.film - 20 && !joue.pret) { if (joue.attente < 3000) { joue.attente += dt; joue.t0 += dt; t = Math.min(t, T.film - 20); } else joue.pret = true; }
      joue.t = t;
      scene(t);
      if (t >= T.ui && !joue.ui) { joue.ui = true; joue.fini(); }
      if (t >= T.fin) { arrive(); }
      return true;
    }
    function arrive() {
      const j = joue;
      joue = null;
      clearTimeout(j.garde);
      film.forEach((f, i) => { f.l = [vue(ns[i], 0)]; f.u = 0; f.k = 0; f.d = 0; });
      pin.classList.remove('h-nomme', 'h-prelude');
      if (!j.ui) j.fini();
      montreImages();
      defile();                                                // la page a pu défiler entre-temps
      reserve();
      vie();
    }
    function prepare() {
      film.forEach((f, i) => { f.l = [NOIR].concat(ORDRES[i].map((k) => ({ n: DEFILE[k][0], fx: DEFILE[k][1], fy: DEFILE[k][2], tout: true })), [vue(ns[i], 0)]); f.u = 0; f.d = 0; });
      vif.forEach((v) => { v.teinte = v.voile = v.tire = 0; v.poids = 1; });
      return Promise.all([].concat(...film.map((f) => f.l.filter((e) => e.n).map((e) => fichier(e, false).pret))));
    }
    function entree(fini) {
      if (joue) { clearTimeout(joue.garde); }
      raccord = null;
      clearTimeout(vieT);
      const j = joue = { t0: 0, t: 0, attente: 0, pret: false, ui: false, fini: fini || (() => {}), garde: 0 };
      prepare().then(() => { j.pret = true; });
      j.garde = setTimeout(() => { if (joue === j) { scene(T.fin); arrive(); etat.avant = 0; compose(); peint(); } }, T.fin + 4200);   // onglet en arrière-plan : la page finit par se montrer
      scene(0);
      peint();
      etat.avant = 0;
      lance();
    }
    // un clic, une touche ou un geste de défilement : l'entrée rejoint tout de suite la fin
    function saute() {
      if (!joue || joue.t >= T.rentre) return;
      const g = G.map((q) => Object.assign({}, q));
      const vus = film.map((f) => f.l[Math.min(Math.round(f.u), f.l.length - 1)]);
      const j = joue;
      joue = null;
      clearTimeout(j.garde);
      pin.classList.remove('h-nomme', 'h-prelude');
      raccord = { g: g, t: performance.now() };
      film.forEach((f, i) => { f.l = [vus[i]]; f.u = 0; glisse(i, vue(ns[i], 0), 620); });
      if (!j.ui) j.fini();
      reserve();
      vie();
      lance();
    }

    // après l'entrée : les autres photos, puis les versions en couleur si l'on peut survoler
    function reserve() {
      setTimeout(() => {
        if (!vivant) return;
        ns.forEach((n) => PROJETS[n].forEach((v, k) => { const e = vue(n, k); fichier(e, false); if (nb && survol.matches) fichier(e, true); }));
      }, 500);
    }

    /* ---------- Ce qui vient du visiteur ---------- */
    function defile() {
      const top = -hero.getBoundingClientRect().top, on = o.bouge();
      root.classList.toggle('past-name', top > S * (on ? .5 : .75));
      if (!on || joue) return;
      etat.cible = clamp(top / (S * 1.02), 0, 1);
      if (top < hero.offsetHeight) lance();
    }
    const souris = (ev) => {
      if (!survol.matches || !o.bouge()) return;
      etat.cx = clamp(ev.clientX / W * 2 - 1, -1, 1);
      etat.cy = clamp(ev.clientY / H * 2 - 1, -1, 1);
      if (!joue) lance();
    };
    const reagit = () => { if (vivant && !joue) { if (o.bouge()) lance(); else fige(); } };
    const entre = (i) => () => {
      if (!survol.matches && document.activeElement !== liens[i]) return;
      etat.chaud = i;
      if (nb) fichier(film[i].l[film[i].l.length - 1], true).pret.then(reagit);   // la couleur arrive parfois après le survol
      reagit();
    };
    const sort = () => { etat.chaud = -1; reagit(); };
    // sans mouvement, le survol change l'image d'un coup
    function fige() { vif.forEach((v, i) => { v.teinte = etat.chaud === i ? 1 : 0; v.voile = etat.chaud >= 0 && etat.chaud !== i ? .62 : 0; v.tire = 0; v.poids = 1; }); compose(); peint(); }
    pin.addEventListener('mousemove', souris, { passive: true });
    liens.forEach((a, i) => { a.addEventListener('mouseenter', entre(i)); a.addEventListener('mouseleave', sort); a.addEventListener('focus', entre(i)); a.addEventListener('blur', sort); });

    ns.forEach((n) => fichier(vue(n, 0), false).pret.then(() => { if (vivant && !joue && G) peint(); }));
    montreImages();
    setTimeout(() => { if (vivant && !joue) { reserve(); vie(); } }, 600);   // pas d'entrée à jouer (variante « Sobre », retour d'un projet) : le repos commence tout de suite

    return window.MEROE_LOGO.derniere = {
      mesure: mesure,
      scroll: defile,
      entree: entree,
      saute: saute,
      get joue() { return !!joue; },
      couleur() { nb = root.classList.contains('nb'); ns.forEach((n) => fichier(vue(n, 0), false).pret.then(() => { if (vivant && !joue && G) peint(); })); },
      // pour regarder l'entrée image par image
      instant(t) { if (!joue) { joue = { t: 0, ui: true, fini() {}, garde: 0 }; prepare(); } if (etat.raf) cancelAnimationFrame(etat.raf); etat.raf = 0; joue.t = t; scene(t); peint(); },
      quitte() { vivant = false; clearTimeout(vieT); if (joue) clearTimeout(joue.garde); if (etat.raf) cancelAnimationFrame(etat.raf); root.classList.remove('past-name'); }
    };
  }

  window.MEROE_LOGO = { signe: signe, nom: nom, ouverture: ouverture, charge: charge, T: T };
})();
