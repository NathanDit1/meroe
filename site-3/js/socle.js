/* socle.js : outils communs, mots géants, défilement amorti et maquettes en 3D.
   Les contenus sont dans contenu.js. Une page = un fichier page-….js ; site.js passe de l'une à l'autre. */
(function (G) {
  'use strict';
  const C = G.CONTENU, R = document.documentElement;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const borne = (v, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, v)), mele = (a, b, t) => a + (b - a) * t;
  const part = (t, a, b) => borne((t - a) / (b - a));                      // avancement de t entre a et b
  const doux = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, cale = (t) => 1 - Math.pow(1 - t, 4), lisse = (t) => t * t * (3 - 2 * t);
  const lu = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, garde = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* tant pis */ } };
  const attend = (ms) => new Promise((r) => setTimeout(r, ms));
  const typo = (t) => String(t).replace(/ ([;!?])/g, '\u202f$1').replace(/ ([:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/-(nous|vous|moi|les|la|le|là|ci|dessus|dessous|delà)\b/g, '-\u2060$1');
  const attr = (t) => typo(t || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');

  /* ---------- Réglages de mouvement ---------- */
  const souris = matchMedia('(hover: hover) and (pointer: fine)'), sobre = matchMedia('(prefers-reduced-motion: reduce)');
  const etat = { coupe: lu('meroe3-calme') === '1', mx: 0, my: 0, roue: 0, defile: 0 };
  const bouge = () => !etat.coupe && !sobre.matches;
  const ZOOM = 1.05, POSE = 'cubic-bezier(.7, 0, .16, 1)', CAP = .686, LIGNE = .834;   // Archivo : hauteur des capitales, place de la ligne de base

  /* ---------- Données ---------- */
  const type = (id) => C.types.find((t) => t.id === id), projet = (id) => C.projets.find((p) => p.id === id);
  const GENRE = { photo: 'Photo', rendu: 'Rendu 3D', maquette: 'Maquette', video: 'Vidéo' };
  // la vue du soir : deux cadrages de la même image, placés dans le repère de la maison (voir scene.js)
  const SOIR = { large: [-300, -220, 1750, 1230], haute: [0, -220, 640, 1230] };

  // le signe : trois rangs posés l'un sur l'autre ; les rangs pleins sont les pôles qui ont travaillé
  const signe = (r) => {
    const l = (y) => 3.4 + y / 3, rang = (k) => { const a = k * 10.6, b = a + 8.8, d = r[k] ? 0 : .75, f = (v) => v.toFixed(2); return `<path class="${r[k] ? 'plein' : 'vide'}" d="M${f(-l(a) + d * 1.4)} ${f(a + d)}H${f(l(a) - d * 1.4)}L${f(l(b) - d * 1.4)} ${f(b - d)}H${f(-l(b) + d * 1.4)}Z"/>`; };
    return `<svg class="signe" viewBox="-13.4 0 26.8 30" width="26.8" height="30" aria-hidden="true" focusable="false">${rang(0)}${rang(1)}${rang(2)}</svg>`;
  };
  const image = (c, o) => { o = o || {}; return `<picture>${c.haute ? `<source media="(max-aspect-ratio: 1/1)" srcset="${c.haute}">` : ''}<img src="${c.large}" alt="${o.muet ? '' : attr(c.alt)}" ${o.tard ? 'loading="lazy"' : ''} decoding="async" style="--p:${c.pos};--ph:${c.posHaute || c.pos}"></picture>`; };
  // la couverture d'un projet : une image qui remplit l'écran, ou la vue du soir placée au millimètre
  const couverture = (p, muet) => p.scene ? `<div class="camera"><img class="soir" style="opacity:1" alt="${muet ? '' : attr(p.couverture.alt)}"></div>` : image(p.couverture, { muet });
  const petit = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const faits = (p, lien) => `<p class="faits"><span>${type(p.type).un}, ${petit(C.missions[p.mission].nom)}${p.fictif ? ' (projet fictif)' : ''}</span>${lien ? `<span><a class="lien voir" href="#projet/${p.id}">Voir le projet</a></span>` : ''}</p>`;
  const lienExpertise = C.expertise.lien ? `<a class="lien" href="${C.expertise.lien}">Aller sur ${C.expertise.nom}</a>` : `<a class="lien" href="#expertise" data-provisoire>Aller sur ${C.expertise.nom}</a> <span class="fictif">[adresse à venir]</span>`;
  const legende = (p, i, h, lien) => `<div class="legende" data-i="${i}"><${h} class="nom"><span>${lien ? `<a href="#projet/${p.id}" tabindex="-1">${typo(p.nom)}</a>` : typo(p.nom)}</span></${h}>${faits(p, lien)}</div>`;

  /* ---------- Des mots qui occupent toute la largeur : on règle la largeur des lettres, pas leur hauteur ---------- */
  const lettres = (el, u) => { el.style.fontStretch = (62 + 63 * borne(u)).toFixed(2) + '%'; el.style.fontWeight = Math.round(800 + 100 * borne(u - 1)); const e = -.02 + .12 * borne(u - 2); el.style.letterSpacing = e.toFixed(4) + 'em'; return e; };
  function tend(el, F, L) {
    el.style.fontSize = F.toFixed(2) + 'px'; let a = 0, b = 3;
    for (let i = 0; i < 13; i++) { const m = (a + b) / 2, e = lettres(el, m) * F; if (el.getBoundingClientRect().width - e < L) a = m; else b = m; }
    lettres(el, a);
  }
  function rangee(el, L, Fmin, Fmax) {                     // choisit d'abord la hauteur, puis tend le mot
    el.style.cssText += ';font-size:100px;font-stretch:100%;font-weight:800;letter-spacing:-.02em'; const r = el.getBoundingClientRect().width / 100, F = borne(L / r, Fmin, Fmax);
    tend(el, F, L); return F;
  }
  // blanc laissé par une lettre à sa gauche et à sa droite, en parts de sa hauteur : il est retiré, pour que les mots touchent vraiment les marges
  const toile = document.createElement('canvas').getContext('2d'), bords = {}, LARGEURS = ['extra-condensed', 'normal', 'expanded'];
  const bord = (c) => bords[c] || (bords[c] = LARGEURS.map((l) => { toile.font = `800 ${l} 200px Archivo`; const m = toile.measureText(c); return [-m.actualBoundingBoxLeft / 200, (m.width - m.actualBoundingBoxRight) / 200]; }));
  const blanc = (c, cote, u) => { const b = bord(c), w = 62 + 63 * borne(u); return w < 100 ? mele(b[0][cote], b[1][cote], (w - 62) / 38) : mele(b[1][cote], b[2][cote], (w - 100) / 25); };
  // coupe une phrase en n lignes de longueurs proches ; dans contenu.js, une barre « / » impose la coupe
  function coupe(t, n) {
    if (t.includes(' / ') && !n) return t.split(' / '); const m = typo(t.replace(/ \/ /g, ' ')).split(' '), N = m.length; if (!n) n = t.length < 16 || N < 3 ? 1 : 2; n = Math.min(n, N);
    const l = (i, j) => m.slice(i, j).join(' ').length, cible = l(0, N) / n, best = [Array(N + 1).fill(1e9)], de = []; best[0][0] = 0;
    for (let k = 1; k <= n; k++) { best[k] = Array(N + 1).fill(1e9); de[k] = []; for (let j = k; j <= N; j++) for (let i = k - 1; i < j; i++) { const c = best[k - 1][i] + Math.pow(l(i, j) - cible, 2); if (c < best[k][j]) { best[k][j] = c; de[k][j] = i; } } }
    const r = []; for (let k = n, j = N; k > 0; k--) { r.unshift(m.slice(de[k][j], j).join(' ')); j = de[k][j]; } return r;
  }
  const geant = (t, n) => coupe(t, n).map((l) => `<span class="ligne"><span>${typo(l)}</span></span> `).join('');
  /* Toutes les lignes occupent la largeur L avec des lettres de même largeur ; leur hauteur suit. On prend les plus
     hautes possible sans dépasser hMax. Rend la hauteur occupée. */
  function poseGeant(el, L, hMax, o) {
    const l = $$('.ligne', el), e = l.map((x) => x.firstElementChild), pas = (o && o.pas) || .8, max = (o && o.max) || 2.3; let F, B;
    const regle = (u) => (B = e.map((s) => { const t = s.textContent; return [blanc(t[0], 0, u), blanc(t[t.length - 1], 1, u)]; }), F = e.map((s, k) => { s.style.fontSize = '100px'; const c = lettres(s, u); return L / (s.getBoundingClientRect().width / 100 - c - B[k][0] - B[k][1]); })).reduce((a, f) => a + f * pas, 0);
    let a = 0, b = max; if (regle(0) > hMax) { for (let i = 0; i < 10; i++) { const m = (a + b) / 2; if (regle(m) > hMax) a = m; else b = m; } } else b = 0;
    const h = regle(b), k = Math.min(1, hMax * 1.02 / h);
    l.forEach((x, i) => { const f = F[i] * k; x.style.height = (f * pas).toFixed(1) + 'px'; Object.assign(e[i].style, { fontSize: f.toFixed(2) + 'px', top: (-f * (LIGNE - CAP) + f * .008).toFixed(1) + 'px', left: (-B[i][0] * f).toFixed(1) + 'px' }); }); return h * k;
  }
  // glisse chaque ligne depuis un bord de l'écran, une à gauche, une à droite : 0 = en place, 1 = dehors
  const glisseLignes = (el, x, k0) => { if (el._x === x) return; el._x = x; el.style.visibility = Math.abs(x) >= 1 ? 'hidden' : 'visible'; $$('.ligne', el).forEach((l, k) => { l.firstElementChild.style.transform = `translate3d(${((k + (k0 || 0)) % 2 ? 1 : -1) * x * 112}%,0,0)`; }); };
  const police = document.fonts && document.fonts.load ? Promise.race([Promise.all(['800 100px Archivo', '400 20px Archivo'].map((f) => document.fonts.load(f, 'Méroé'))), attend(2500)]).catch(() => 0) : Promise.resolve();

  /* ---------- Mesures ---------- */
  const sonde = document.createElement('div'); sonde.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; document.body.appendChild(sonde);
  const mesures = () => { const W = R.clientWidth, H = sonde.offsetHeight || innerHeight; return { W, H, m: parseFloat(getComputedStyle($('.tete')).paddingLeft), t: $('.tete').offsetHeight, tel: W <= 760 || W / H < .82 }; };

  /* ---------- La maison du hero : le tracé arrive d'abord, les images ensuite ---------- */
  const scripts = {}, script = (src) => scripts[src] || (scripts[src] = new Promise((ok) => { const s = document.createElement('script'); s.src = 'js/' + src + '.js?v=2'; s.onload = () => ok(true); s.onerror = () => ok(false); document.head.appendChild(s); }));
  const lots = {}, donneesMaison = (nom) => lots[nom] || (lots[nom] = script(nom).then((ok) => ok ? G.MAISON_IMAGES : null));   // la maison entière, ou sa partie gauche seulement sur téléphone
  function batis(boite) {
    const m = new G.Maison(boite, G.MAISON_TRAITS); let nom = '', pret; m.prete = new Promise((ok) => { pret = ok; });
    m.place = (l, h, s, x, y) => { m.cadre(l, h, s, x, y); const v = (l - x) / s < 694 ? 'maison-p' : 'maison'; if (v === nom) return; nom = v; donneesMaison(v).then((d) => d && nom === v ? m.charge(d) : false).catch(() => false).then(pret); };
    return m;
  }
  /* Place de la maison à l'écran : s = pixels par unité, (x0, y0) = origine du repère.
     Les trois mots s'alignent sur ses trois niveaux ; la maison est posée sur le dernier. */
  function cadreMaison() {
    const { W, H, m, t, tel } = mesures(), L = W - 2 * m; let F, s, x0, y0, bas;
    if (tel) {
      F = Math.min(L / 5.4, H * .115); const c = F * CAP, bloc = 104; s = borne(Math.min((H - t - c - bloc - 44) / 572, L / 500), .3, 1.4);
      const libre = Math.max(0, H - t - c - bloc - 44 - 572 * s); y0 = t - 116 * s + libre * .4; x0 = W / 2 - 318 * s; bas = y0 + 690 * s + 16 + libre * .2;
    } else {
      const c = Math.min(L / 6.1 * CAP, (H - t - 46) / 4.656); F = c / CAP; s = Math.min((H - t - 46 - 1.5 * c) / 418, .72 * W / 933);
      const libre = Math.max(0, H - t - 46 - 1.5 * c - 418 * s); y0 = t + 8 + c / 2 + libre * .3 - 258 * s; x0 = m - 26 * s; bas = H - 26 - c;
    }
    return { W, H, m, t, L, tel, F, s, x0, y0, bas, centres: [y0 + 258 * s, y0 + 405 * s] };
  }
  const placeSoir = (img, K) => { const f = K.tel ? SOIR.haute : SOIR.large; img.style.left = K.x0 + f[0] * K.s + 'px'; img.style.top = K.y0 + f[1] * K.s + 'px'; img.style.width = (f[2] - f[0]) * K.s + 'px'; img.style.height = (f[3] - f[1]) * K.s + 'px'; };
  // sur un écran très large, l'image du soir est agrandie juste ce qu'il faut pour couvrir
  const couvre = (K) => { const f = K.tel ? SOIR.haute : SOIR.large, d = K.x0 + f[2] * K.s, ox = .4 * K.W; return Math.max(ZOOM, d < K.W + 8 ? (K.W + 8 - ox) / Math.max(1, d - ox) : 1, K.x0 + f[0] * K.s > 0 ? ox / Math.max(1, ox - (K.x0 + f[0] * K.s)) : 1); };
  // place toutes les vues du soir d'une page, comme à la fin du hero
  function soirs(vue) { const K = cadreMaison(), z = couvre(K), c = (C.projets.find((q) => q.scene) || {}).couverture; $$('.soir', vue).forEach((im) => { const src = K.tel ? c.haute : c.large; if (im.getAttribute('src') !== src) im.src = src; placeSoir(im, K); if (!im.closest('.maison')) im.parentNode.style.transform = `scale(${z})`; }); return { K, z }; }

  /* ---------- Les trois rangs d'une image ---------- */
  const enRangs = (html) => [0, 1, 2].map((k) => `<div class="bande" data-k="${k}"><div class="fen">${html}</div></div>`).join('');
  function mesureRangs(plan, h) { const b = [0, Math.round(h / 3), Math.round(2 * h / 3), h]; $$('.bande', plan).forEach((el, k) => { el.style.top = b[k] + 'px'; el.style.height = b[k + 1] - b[k] + (k < 2 ? 1 : 0) + 'px'; const f = el.firstElementChild; f.style.top = -b[k] + 'px'; f.style.height = h + 'px'; }); plan._q = null; }
  // q : 0 = hors de l'écran, 1 = en place. La base se pose la première, puis le milieu, puis le haut.
  function poseRangs(plan, q, course) {
    if (plan._q === q) return; plan._q = q; const c = course || 100; if (c === 100) plan.style.visibility = q <= 0 ? 'hidden' : 'visible';
    $$('.bande', plan).forEach((el, k) => { const d = (2 - k) * .13, e = doux(part(q, d, d + .74)), x = (k % 2 ? 1 : -1) * (1 - e) * c; el.style.transform = `translate3d(${x}%,0,0)`; el.firstElementChild.style.transform = `translate3d(${-x * .55}%,0,0)`; });
  }

  /* ---------- Défilement amorti (molette et pavé tactile) ---------- */
  let dPos = 0, dCible = 0, dPose = 0, dT = 125, actif = false, gel = 0, elan = 0, film = null; const poses = [];
  const va = (y) => { window.scrollTo(0, y); dPose = window.scrollY; poses.push(dPose); if (poses.length > 24) poses.shift(); }, demarre = () => { if (actif) return; dPos = dCible = window.scrollY; poses.length = 0; poses.push(dPos); actif = true; };
  const fond = () => Math.max(0, R.scrollHeight - innerHeight);
  addEventListener('wheel', (e) => {
    if (!bouge() || e.ctrlKey || e.metaKey || e.shiftKey || $('dialog[open]') || e.target.closest('textarea')) return;
    e.preventDefault(); const t = performance.now(), pas = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight * .9 : 1);
    // après un changement de page par défilement, on laisse mourir l'élan du geste précédent : jusqu'à une pause, ou une poussée franche
    if (gel) { const depuis = t - gel, pause = t - elan > 140 && depuis > 300; elan = t; if (!pause && depuis < (Math.abs(pas) > 40 ? 1500 : 3000)) return; gel = 0; }
    etat.roue = t; dT = 125; demarre();
    dCible = borne(dCible + pas, 0, fond());
  }, { passive: false });
  // la page a bougé sans nous : on rend la main. Safari sur iPhone annonce des positions déjà dépassées, d'où la liste des dernières.
  addEventListener('scroll', () => { etat.defile = performance.now(); const y = window.scrollY; if (!actif || !poses.some((p) => Math.abs(y - p) <= 2.5)) { actif = false; dPos = dCible = dPose = y; } }, { passive: true });
  addEventListener('touchstart', () => { actif = false; }, { passive: true, capture: true });
  const glisse = (y, T) => { y = borne(y, 0, fond()); if (!bouge()) { window.scrollTo(0, y); return; } demarre(); dCible = y; dT = T || 300; };
  // avance toute seule, à vitesse douce ; le moindre geste rend la main
  const deroule = (y, T) => { film = { a: window.scrollY, b: borne(y, 0, fond()), t: performance.now(), T }; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((n) => addEventListener(n, () => { film = null; }, { passive: true, capture: true }));
  const saute = (y) => { actif = false; window.scrollTo(0, y); dPos = dCible = dPose = window.scrollY; }, gele = () => { gel = elan = performance.now(); };
  function amorti(dt) { if (film) { const k = borne((performance.now() - film.t) / film.T), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; actif = true; dPos = dCible = mele(film.a, film.b, e); if (k >= 1) film = null; va(dPos); return; } if (!actif) return; dPos += (dCible - dPos) * (1 - Math.exp(-dt / dT)); if (Math.abs(dCible - dPos) < .4) { dPos = dCible; } va(dPos); if (dPos === dCible) actif = false; }

  /* ---------- L'atelier : une seule scène 3D, qui va de page en page ---------- */
  const trois = (() => { try { const k = document.createElement('canvas'), g = k.getContext('webgl2'); if (!g) return false; const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return true; } catch (e) { return false; } })();
  let M3 = null, ouvert = null, dprMax = 2, lent = 0, vite = 0;
  // un moment où la page ne bouge pas ; on n'attend plus dès que la scène approche
  const repos = async () => { const t = performance.now(); do await attend(30); while (!atelier.presse && performance.now() - etat.defile < 220 && performance.now() - t < 450); };
  const atelier = {
    possible: () => trois && bouge(),
    presse: false,
    // charge le moteur, puis les maquettes demandées, l'une après l'autre ; doucement = au calme et par petits morceaux
    ouvre(noms, doucement) {
      if (!ouvert) ouvert = script('volumes').then(() => Promise.all([script('maquette'), script('lumieres')])).then(async () => { if (doucement) await repos(); if (G.Maquette && !M3) { const m = new G.Maquette(); if (!m.gl) return null; await m.pret; M3 = m; } return M3; }).catch(() => null);
      return ouvert.then(async (m) => { if (!m || !m.gl) return null; for (const n of noms || []) { if (doucement) await repos(); await m.charge(n, doucement && repos); await attend(0); } if (doucement) { await repos(); m.chauffe(); } return m; });
    },
    // installe la scène dans une page et la met à la taille voulue
    prend(boite) {
      if (!M3 || !M3.gl) return null; const l = boite.clientWidth, h = boite.clientHeight, av = M3.c.parentNode;
      // l'endroit que la scène quitte garde une photo de sa dernière image
      if (av !== boite) { if (av && av.isConnected && M3.l) { M3.sale = true; M3.peint(); const k = document.createElement('canvas'); k.className = 'maquette photo3d'; k.width = M3.c.width; k.height = M3.c.height; k.getContext('2d').drawImage(M3.c, 0, 0); av.appendChild(k); } $$('.photo3d', boite).forEach((x) => x.remove()); boite.appendChild(M3.c); M3.vues = null; M3.sale = true; } const d = l * h * dprMax * dprMax > 7.5e6 ? Math.sqrt(7.5e6 / (l * h)) : dprMax; if (M3.l !== l || M3.h !== h || M3.d !== d) { M3.d = d; M3.cadre(l, h, d); } return M3;
    },
    chez: (boite) => !!(M3 && M3.c.parentNode === boite),
    prete: (n) => !!(M3 && M3.gl && M3.lots[n] && M3.lots[n].t),
    // une image trop lente à dessiner : on baisse la finesse d'un cran
    regle(dt) { if (dt > 26) lent++; else vite++; if (lent + vite < 50) return; if (lent > 25 && dprMax > 1) { dprMax = Math.max(1, dprMax - .34); } lent = vite = 0; }
  };
  // position d'une caméra : le point visé, l'angle, la hauteur, et sa place dans l'écran (px, py) ; ppm = pixels par mètre
  const camera = (c, W, H) => ({ cible: [c.x, c.y, c.z], az: c.az, el: c.el, d: c.d, f: 2 * c.d * c.ppm / H, dx: c.px - .5, dy: c.py - .5 });
  const entre = (a, b, t) => { const r = {}; for (const k in a) r[k] = k === 'ppm' || k === 'd' ? a[k] * Math.pow(b[k] / a[k], t) : mele(a[k], b[k], t); return r; };
  // suit une liste de caméras : [[départ, arrivée, caméra], …]
  const trajet = (L, p) => { let c = Object.assign({}, L[0][2]); for (let i = 1; i < L.length; i++) { const t = part(p, L[i][0], L[i][1]); if (t > 0) c = entre(L[i - 1][2], L[i][2], doux(t)); } return c; };

  G.MEROE = { C, R, $, $$, borne, mele, part, doux, cale, lisse, lu, garde, attend, typo, attr, souris, sobre, etat, bouge, ZOOM, POSE, CAP, LIGNE, type, projet, GENRE, SOIR, signe, image, couverture, petit, faits, legende, lienExpertise, tend, rangee, coupe, geant, poseGeant, glisseLignes, police, mesures, sonde, batis, cadreMaison, placeSoir, couvre, soirs, enRangs, mesureRangs, poseRangs, fond, glisse, deroule, saute, gele, amorti, enMarche: () => actif, atelier, camera, entre, trajet, PAGES: {} };
})(window);
