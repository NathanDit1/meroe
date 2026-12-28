/* site.js : pages, défilement et animations de la proposition 3, « Les trois assises ».
   Les contenus sont dans contenu.js ; la maison qui se construit est dans scene.js. */
(function () {
  'use strict';
  const C = window.CONTENU, A = C.agence, R = document.documentElement;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const borne = (v, a, b) => Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, v)), mele = (a, b, t) => a + (b - a) * t;
  const part = (t, a, b) => borne((t - a) / (b - a));                      // avancement de t entre a et b
  const doux = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, cale = (t) => 1 - Math.pow(1 - t, 4);
  const lu = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, garde = (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* tant pis */ } };
  const attend = (ms) => new Promise((r) => setTimeout(r, ms));
  const typo = (t) => String(t).replace(/ ([;!?])/g, '\u202f$1').replace(/ ([:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/-(nous|vous|moi|les|la|le|là|ci)\b/g, '-\u2060$1');
  const attr = (t) => typo(t || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');

  /* ---------- Réglages de mouvement ---------- */
  const souris = matchMedia('(hover: hover) and (pointer: fine)'), sobre = matchMedia('(prefers-reduced-motion: reduce)');
  let coupe = lu('meroe3-calme') === '1';
  const bouge = () => !coupe && !sobre.matches;
  const ZOOM = 1.05, POSE = 'cubic-bezier(.7, 0, .16, 1)';

  /* ---------- Données ---------- */
  const type = (id) => C.types.find((t) => t.id === id), projet = (id) => C.projets.find((p) => p.id === id);
  const GENRE = { photo: 'Photo', rendu: 'Rendu 3D', maquette: 'Maquette', video: 'Vidéo' };
  // la vue du soir : deux cadrages de la même image, placés dans le repère de la maison (voir scene.js)
  const SOIR = { large: [-300, -220, 1750, 1230], haute: [0, -220, 640, 1230] };

  // le signe : trois rangs posés l'un sur l'autre ; les rangs pleins sont les pôles qui ont travaillé
  const signe = (r, grand) => {
    const l = (y) => 3.4 + y / 3, rang = (k) => { const a = k * 10.6, b = a + 8.8, d = r[k] ? 0 : .75, f = (v) => v.toFixed(2); return `<path class="${r[k] ? 'plein' : 'vide'}" d="M${f(-l(a) + d * 1.4)} ${f(a + d)}H${f(l(a) - d * 1.4)}L${f(l(b) - d * 1.4)} ${f(b - d)}H${f(-l(b) + d * 1.4)}Z"/>`; };
    return `<svg class="signe" viewBox="-13.4 0 26.8 30" width="26.8" height="30" aria-hidden="true" focusable="false"${grand ? ' style="--g:1"' : ''}>${rang(0)}${rang(1)}${rang(2)}</svg>`;
  };
  const image = (c, o) => { o = o || {}; return `<picture>${c.haute ? `<source media="(max-aspect-ratio: 1/1)" srcset="${c.haute}">` : ''}<img src="${c.large}" alt="${o.muet ? '' : attr(c.alt)}" ${o.tard ? 'loading="lazy"' : ''} decoding="async" style="--p:${c.pos};--ph:${c.posHaute || c.pos}"></picture>`; };
  const vignette = (c, o) => { o = o || {}; return `<picture>${c.petite ? `<source media="(max-width: 760px)" srcset="${c.petite}">` : ''}<img src="${c.large}" alt="${o.muet ? '' : attr(c.alt)}"${o.tard ? ' loading="lazy"' : ''} decoding="async" style="object-position:${c.pos}"></picture>`; };
  const faits = (p, lien) => { const m = C.missions[p.mission]; return `<p class="faits"><span>${signe(m.rangs)} ${m.nom}</span><span>${type(p.type).un}</span>${p.fictif ? '<span class="fictif">Projet fictif</span>' : ''}${lien ? `<span><a class="lien voir" href="#projet/${p.id}">Voir le projet</a></span>` : ''}</p>`; };
  const legende = (p, i, h, lien) => `<div class="legende" data-i="${i}"><${h} class="nom"><span>${lien ? `<a href="#projet/${p.id}" tabindex="-1">${typo(p.nom)}</a>` : typo(p.nom)}</span></${h}>${faits(p, lien)}</div>`;

  /* ---------- Des mots qui occupent toute la largeur : on règle la largeur des lettres, pas leur hauteur ---------- */
  function tend(el, F, L) {
    const met = (u) => { el.style.fontStretch = (62 + 63 * borne(u)).toFixed(2) + '%'; el.style.fontWeight = Math.round(800 + 100 * borne(u - 1)); const e = -.02 + .12 * borne(u - 2); el.style.letterSpacing = e.toFixed(4) + 'em'; return e * F; };
    el.style.fontSize = F.toFixed(2) + 'px'; let a = 0, b = 3;
    for (let i = 0; i < 13; i++) { const m = (a + b) / 2, e = met(m); if (el.getBoundingClientRect().width / (el._k || 1) - e < L) a = m; else b = m; }
    met(a);
  }
  function rangee(el, L, Fmin, Fmax) {                     // choisit d'abord la hauteur, puis tend le mot
    el.style.cssText += ';font-size:100px;font-stretch:100%;font-weight:800;letter-spacing:-.02em'; const r = el.getBoundingClientRect().width / 100;
    tend(el, borne(L / r, Fmin, Fmax), L);
  }
  const police = document.fonts && document.fonts.load ? Promise.race([Promise.all(['800 100px Archivo', '400 20px Archivo'].map((f) => document.fonts.load(f, 'Méroé'))), attend(2500)]).catch(() => 0) : Promise.resolve();

  /* ---------- La maison : le tracé arrive d'abord, les images ensuite ---------- */
  // deux jeux d'images : la maison entière, ou sa partie gauche seulement quand l'écran ne montre pas le reste (téléphone)
  const lots = {}, donneesMaison = (nom) => lots[nom] || (lots[nom] = new Promise((ok) => { const s = document.createElement('script'); s.src = 'js/' + nom + '.js'; s.onload = () => ok(window.MAISON_IMAGES); s.onerror = () => ok(null); document.head.appendChild(s); }));
  function batis(boite) {
    const m = new window.Maison(boite, window.MAISON_TRAITS); let nom = '', pret; m.prete = new Promise((ok) => { pret = ok; });
    m.place = (l, h, s, x, y) => { m.cadre(l, h, s, x, y); const v = (l - x) / s < 694 ? 'maison-p' : 'maison'; if (v === nom) return; nom = v; donneesMaison(v).then((d) => d && nom === v ? m.charge(d) : false).catch(() => false).then(pret); };
    return m;
  }

  const sonde = document.createElement('div'); sonde.style.cssText = 'position:absolute;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; document.body.appendChild(sonde);
  const mesures = () => { const s = getComputedStyle(R); const W = R.clientWidth, H = sonde.offsetHeight || innerHeight; return { W, H, m: $('.tete nav') ? parseFloat(getComputedStyle($('.tete')).paddingLeft) : 20, t: $('.tete').offsetHeight, tel: W <= 760 || W / H < .82 }; };

  /* Place de la maison à l'écran : s = pixels par unité, (x0, y0) = origine du repère.
     Les trois mots s'alignent sur ses trois niveaux ; la maison est posée sur le dernier. */
  const CAP = .686, LIGNE = .834;                           // Archivo : hauteur des capitales, place de la ligne de base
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
  const placeSoir = (img, K, f) => { img.style.left = K.x0 + f[0] * K.s + 'px'; img.style.top = K.y0 + f[1] * K.s + 'px'; img.style.width = (f[2] - f[0]) * K.s + 'px'; img.style.height = (f[3] - f[1]) * K.s + 'px'; };
  const soirSrc = (c, K) => K.tel ? c.haute : c.large;
  // sur un écran très large, l'image du soir est agrandie juste ce qu'il faut pour couvrir
  const couvre = (K) => { const f = K.tel ? SOIR.haute : SOIR.large, d = K.x0 + f[2] * K.s, ox = .4 * K.W; return Math.max(ZOOM, d < K.W + 8 ? (K.W + 8 - ox) / Math.max(1, d - ox) : 1, K.x0 + f[0] * K.s > 0 ? ox / Math.max(1, ox - (K.x0 + f[0] * K.s)) : 1); };

  /* ---------- Les trois rangs d'une image ---------- */
  const enRangs = (html) => [0, 1, 2].map((k) => `<div class="bande" data-k="${k}"><div class="fen">${html}</div></div>`).join('');
  function mesureRangs(plan, h) { const b = [0, Math.round(h / 3), Math.round(2 * h / 3), h]; $$('.bande', plan).forEach((el, k) => { el.style.top = b[k] + 'px'; el.style.height = b[k + 1] - b[k] + (k < 2 ? 1 : 0) + 'px'; const f = el.firstElementChild; f.style.top = -b[k] + 'px'; f.style.height = h + 'px'; }); }
  // q : 0 = hors de l'écran, 1 = en place. La base se pose la première, puis le milieu, puis le haut.
  function poseRangs(plan, q) {
    if (plan._q === q) return; plan._q = q; plan.style.visibility = q <= 0 ? 'hidden' : 'visible';
    $$('.bande', plan).forEach((el, k) => { const d = (2 - k) * .13, e = doux(part(q, d, d + .74)), x = (k % 2 ? 1 : -1) * (1 - e) * 100; el.style.transform = `translate3d(${x}%,0,0)`; el.firstElementChild.style.transform = `translate3d(${-x * .55}%,0,0)`; });
  }

  /* ---------- Défilement amorti (molette et pavé tactile) ---------- */
  let dPos = 0, dCible = 0, dPose = 0, dT = 125, actif = false, gel = 0, elan = 0, roue = 0;
  const fond = () => Math.max(0, R.scrollHeight - innerHeight);
  addEventListener('wheel', (e) => {
    if (!bouge() || e.ctrlKey || e.metaKey || e.shiftKey || $('dialog[open]') || e.target.closest('textarea')) return;
    e.preventDefault(); const t = performance.now();
    const pas = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight * .9 : 1);
    // après un changement de page par défilement, on laisse mourir l'élan du geste précédent : jusqu'à une pause, ou une poussée franche
    if (gel) { const depuis = t - gel, pause = t - elan > 140 && depuis > 300; elan = t; if (!pause && depuis < (Math.abs(pas) > 40 ? 1500 : 3000)) return; gel = 0; }
    roue = t; dT = 125;
    if (!actif) { dPos = dCible = window.scrollY; actif = true; }
    dCible = borne(dCible + pas, 0, fond());
  }, { passive: false });
  addEventListener('scroll', () => { if (!actif || Math.abs(window.scrollY - dPose) > 2.5) { actif = false; dPos = dCible = dPose = window.scrollY; } }, { passive: true });
  const glisse = (y, T) => { y = borne(y, 0, fond()); if (!bouge()) { window.scrollTo(0, y); return; } if (!actif) { dPos = window.scrollY; actif = true; } dCible = y; dT = T || 300; };
  // avance toute seule, à vitesse douce ; le moindre geste rend la main
  let film = null; const deroule = (y, T) => { film = { a: window.scrollY, b: borne(y, 0, fond()), t: performance.now(), T }; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((n) => addEventListener(n, () => { film = null; }, { passive: true, capture: true }));
  const saute = (y) => { actif = false; window.scrollTo(0, y); dPos = dCible = dPose = window.scrollY; };
  function amorti(dt) { if (film) { const k = borne((performance.now() - film.t) / film.T), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; actif = true; dPos = dCible = mele(film.a, film.b, e); if (k >= 1) film = null; window.scrollTo(0, dPos); dPose = window.scrollY; return; } if (!actif) return; dPos += (dCible - dPos) * (1 - Math.exp(-dt / dT)); if (Math.abs(dCible - dPos) < .4) { dPos = dCible; } window.scrollTo(0, dPos); dPose = window.scrollY; if (dPos === dCible) actif = false; }

  /* ---------- Blocs communs ---------- */
  const E = C.expertise;
  const blocExpertise = () => `<aside class="expertise"><h2>${typo(E.titre)}</h2><div><p>${typo(E.texte)}</p><p>${E.lien ? `<a class="lien" href="${E.lien}">Aller sur ${E.nom}</a>` : `<a class="lien" href="#expertise" data-provisoire>Aller sur ${E.nom}</a> <span class="fictif">[adresse à venir]</span>`}</p></div></aside>`;

  /* ==================================================== Accueil */
  function pageAccueil() {
    const P = C.projets, calme = !bouge();
    const mots = `<h1 class="mots">${C.poles.map((p, k) => `<span class="mot" data-k="${k}"><span>${p.nom}</span></span> `).join('')}</h1>`;
    const phrase = `<div class="phrase"><p>${typo(A.phrase)}</p>${calme ? '' : '<button class="lien montre" type="button">Voir la maison se construire</button>'}</div>`;
    const besoins = `<section class="besoins" data-ton="page"><h2>${typo('Quel est votre projet ?')}</h2><ul>${C.types.map((t) => { const l = P.filter((p) => p.type === t.id), v = l.find((p) => !p.scene) || l[0]; return `<li><a class="besoin" href="#projets/${t.id}"><span class="besoin-mot">${t.besoin}</span><span class="besoin-aide"><span>${typo(t.aide)}</span><b>${l.length > 1 ? 'Voir les ' + l.length + ' projets' : 'Voir le projet'}</b></span><span class="besoin-fond">${vignette(v.couverture, { muet: 1, tard: 1 })}</span></a></li>`; }).join('')}</ul></section>`;
    const scene = `<div class="camera">${mots}<div class="volumes"></div>${calme ? '' : `<img class="soir ombre" alt=""><img class="soir lumiere" alt="${attr(P[0].couverture.alt)}">`}</div>${phrase}`;
    if (calme) return `<section class="cadre plan-fixe" data-ton="noir" style="position:relative;height:100svh"><div class="plan maison">${scene}</div></section>${P.map((p, i) => `<section class="couverture" data-ton="blanc">${p.scene ? '<div class="camera soir-fixe"><img class="soir" style="opacity:1" alt="' + attr(p.couverture.alt) + '"></div>' : image(p.couverture)}<div class="voile"></div>${legende(p, i, 'h2', true)}</section>`).join('')}${besoins}${blocExpertise()}`;
    return `<section class="defile"><div class="cadre"><div class="plan maison">${scene}</div>${P.slice(1).map((p) => `<div class="plan photo" style="visibility:hidden">${enRangs(image(p.couverture))}</div>`).join('')}<div class="voile"></div>${P.map((p, i) => legende(p, i, 'h2', true)).join('')}<div class="sommaire" role="group" aria-label="Projets">${P.map((p, i) => `<button type="button" data-i="${i}">${typo(p.nom)}</button>`).join('')}</div></div></section>${besoins}${blocExpertise()}`;
  }
  function vieAccueil(vue) {
    const calme = !bouge(), sec = $('.defile', vue), cadre = $('.cadre', vue), maison = batis($('.volumes', vue)), cam = $('.camera', cadre), mots = $$('.mot', vue), phrase = $('.phrase', vue);
    const photos = $$('.plan.photo', vue), voile = $('.voile', cadre), leg = $$('.legende', cadre), som = $('.sommaire', vue), bs = som ? $$('button', som) : [], P0 = C.projets[0];
    const DEPART = 2.3, PAS = 1.2, DUREE = .92; let K, V, haut, courant = -2, zoom = ZOOM, entree = calme || lu('meroe3-entree') === '1' ? 1 : 0, debut = 0, images = calme;
    const lignes = $$('.besoin', vue).map((el, k) => ({ el, k, y: 0, h: 1 }));
    maison.pose(calme ? { trait: 1, charpente: 6.1, bati: 3.04, decor: 1 } : { trait: 0, charpente: -.6, bati: -.6, decor: 0 });
    maison.prete.then(() => { images = true; });
    function mesure() {
      K = cadreMaison(); zoom = couvre(K); V = cadre.offsetHeight; maison.place(K.W, V, K.s, K.x0, K.y0);
      mots.forEach((el, k) => {
        const cap = K.F * CAP, y = k < 2 ? K.centres[k] - cap / 2 : K.bas; tend(el.firstElementChild, K.F, K.L);
        el.style.width = K.L + 'px'; el.style.left = K.m + 'px'; el.style.top = y - K.F * (LIGNE - CAP) + 'px'; el.firstElementChild.style.marginLeft = -[.012, .062, .05][k] * K.F + 'px';
      });
      if (K.tel) { phrase.style.cssText = `left:${K.m}px;right:${K.m}px;top:${K.bas + K.F * CAP + 18}px`; } else { const x = Math.min(K.x0 + 933 * K.s + 44, K.W - K.m - 270); phrase.style.cssText = `left:${x}px;width:${Math.min(400, K.W - K.m - x)}px;top:${K.y0 + 492 * K.s}px`; }
      $$('.soir', vue).forEach((i) => { const s = soirSrc(P0.couverture, K); if (i.getAttribute('src') !== s) i.src = s; placeSoir(i, K, K.tel ? SOIR.haute : SOIR.large); });
      $$('.soir-fixe', vue).forEach((c) => { c.style.transform = `scale(${zoom})`; });
      photos.forEach((p) => { mesureRangs(p, V); p._q = null; });
      if (sec) { sec.style.height = Math.round(V * (DEPART + (photos.length - 1) * PAS + DUREE + .3 + 1)) + 'px'; haut = sec.getBoundingClientRect().top + window.scrollY; }
      const L = R.clientWidth - 2 * K.m; $$('.besoin-mot', vue).forEach((el) => { el.style.marginLeft = 0; rangee(el, L, 20, Math.max(56, K.W * .148)); el.style.marginLeft = -.05 * parseFloat(el.style.fontSize) + 'px'; });
      lignes.forEach((l) => { l.el.style.transform = ''; const r = l.el.getBoundingClientRect(); l.y = r.top + window.scrollY; l.h = r.height; }); courant = -2;
    }
    const versProjet = (i) => glisse(haut + V * (i ? DEPART + (i - 1) * PAS + DUREE + .08 : 1.95), 420);
    bs.forEach((b, i) => b.addEventListener('click', () => versProjet(i)));
    const montre = $('.montre', vue); if (montre) montre.addEventListener('click', () => deroule(haut + V * 2.0, 5200));
    if (!calme) cadre.addEventListener('click', (e) => { if (courant >= 0 && !e.target.closest('a, button')) aller('projet/' + C.projets[courant].id); });
    function tic(t) {
      const y = window.scrollY;
      lignes.forEach((l) => { const e = calme ? 1 : cale(part(y + innerHeight, l.y - 40, l.y + innerHeight * .42)); l.el.style.transform = e >= 1 ? '' : `translate3d(${(l.k % 2 ? 1 : -1) * (1 - e) * 16}vw,0,0)`; });
      if (calme) { maison.peint(); return; }
      const p = (y - haut) / V;
      if (p > photos.length * PAS + DEPART + 1.4) return;
      if (entree < 1) { if (!debut) debut = t; const a = (t - debut) / 2600; entree = Math.min(a, images ? 1 : .42); if (p > .4) entree = images ? 1 : entree; if (entree >= 1) garde('meroe3-entree', '1'); }
      // le chantier : le dessin, puis la charpente, puis la pierre
      const i = entree, ch = mele(-.6, 6.1, doux(part(i, .4, .86))) + mele(0, 4.1, part(p, .06, .62)), ba = mele(-.6, 3.04, doux(part(i, .52, 1))) + mele(0, 7.4, part(p, .12, .92));
      maison.pose({ trait: part(i, .02, .6), charpente: ch, bati: ba, decor: part(i, .28, .62) });
      mots.forEach((el, k) => { const s = k % 2 ? 1 : -1, a = 1 - cale(part(i, .04 * (2 - k), .3 + .04 * (2 - k))), q = part(p, [.2, .1, .28][k], [.72, .62, .8][k]), x = s * (a + q * q * (3 - 2 * q)) * 118; if (el._x !== x) { el._x = x; el.firstElementChild.style.transform = `translate3d(${x}%,0,0)`; } });
      const o = part(i, .62, .8) * (1 - part(p, .02, .16)); if (phrase._o !== o) { phrase._o = o; phrase.style.opacity = o; phrase.style.visibility = o > 0 ? 'visible' : 'hidden'; }
      // le soir tombe, puis les lampes s'allument
      const om = doux(part(p, 1.02, 1.55)), lu2 = part(p, 1.46, 1.8); if (cam._e !== om + lu2) { cam._e = om + lu2; const s = $$('.soir', cam); s[0].style.opacity = om; s[1].style.opacity = lu2; const z = 1 + (zoom - 1) * doux(part(p, 1.02, 1.8)); cam.style.transform = z > 1.0001 ? `scale(${z})` : ''; $('.volumes', cam).style.visibility = $('.mots', cam).style.visibility = s[0].style.visibility = lu2 >= 1 ? 'hidden' : 'visible'; }
      voile.style.opacity = part(p, 1.5, 1.85);
      let n = p > 1.68 ? 0 : -1, mid = null;
      photos.forEach((pl, k) => { const a = DEPART + k * PAS, q = part(p, a, a + DUREE); poseRangs(pl, q); if (q > .52) n = k + 1; if (q > .02 && q < .98) mid = q < .5 ? a - .02 : a + DUREE + .04; });
      if (n !== courant) { courant = n; leg.forEach((l, k) => l.classList.toggle('la', k === n)); som.classList.toggle('la', n >= 0); bs.forEach((b, k) => k === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); cadre.classList.toggle('cliquable', n >= 0); cadre.dataset.dit = n >= 0 ? 'Voir le projet' : ''; }
      if (mid != null && souris.matches && !actif && t - roue > 190 && roue) glisse(haut + mid * V, 260);
      maison.peint();
    }
    return { mesure, tic, ton: (y) => calme ? null : (y < haut + (sec.offsetHeight - 40) ? ((y - haut) / V > 1.6 ? 'blanc' : 'noir') : null), fin: () => maison.fin() };
  }

  /* ==================================================== Projets, par type */
  function pageProjets(r) {
    const n = (t) => C.projets.filter((p) => !t || p.type === t).length, lien = (id, nom) => `<a href="#projets${id ? '/' + id : ''}" data-type="${id}"${r.type === id ? ' aria-current="true"' : ''}>${nom} (${n(id)})</a>`;
    return `<section class="page" data-ton="page"><h1>Projets</h1><nav class="filtre" aria-label="Projets par type">${lien('', 'Tous')}${C.types.map((t) => lien(t.id, t.nom)).join('')}</nav><p class="invisible" role="status"></p>
<ul class="mur">${C.projets.map((p) => { const s = p.medias.find((m) => m.src && m.genre !== 'video'); return `<li class="tuile" data-type="${p.type}"><a href="#projet/${p.id}"><div class="tuile-image" data-dit="Voir le projet">${vignette(p.couverture)}${s && bouge() ? [0, 1, 2].map(() => `<div class="rang"><img src="${s.src}" alt="" loading="lazy"></div>`).join('') : ''}</div><div class="tuile-texte"><h2>${typo(p.nom)}</h2><p><span>${signe(C.missions[p.mission].rangs)} ${C.missions[p.mission].nom}</span><span>${type(p.type).un}</span>${p.fictif ? '<span class="fictif">Projet fictif</span>' : ''}</p></div></a></li>`; }).join('')}</ul></section>${blocExpertise()}`;
  }
  function vieProjets(vue, r) {
    const mur = $('.mur', vue), tuiles = $$('.tuile', vue); let choisi = r.type;
    // des rangs de deux, à joints décalés, comme une maçonnerie
    function place() {
      const L = mur.clientWidth, tel = L < 720, g = tel ? 0 : Math.round(borne(L * .012, 10, 20)), texte = tel ? 118 : 104, la = tuiles.filter((t) => !choisi || t.dataset.type === choisi); let y = 0, i = 0, rang = 0;
      while (i < la.length) {
        const reste = la.length - i, n = tel || reste === 1 ? 1 : 2, h = tel ? Math.round(L * 1.02) : Math.round(n === 1 ? Math.min(L * .5, innerHeight * .74) : borne(L * .36, 300, innerHeight * .68)), parts = n === 1 ? [1] : rang % 2 ? [.415, .585] : [.585, .415]; let x = 0;
        for (let k = 0; k < n; k++) { const w = Math.round((L - g * (n - 1)) * parts[k]), t = la[i + k]; Object.assign(t.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + texte + 'px', transform: 'none' }); t.classList.remove('dehors'); t.inert = false; x += w + g; }
        y += h + texte + (tel ? 14 : 22); i += n; rang++;
      }
      tuiles.filter((t) => !la.includes(t)).forEach((t, k) => { t.classList.add('dehors'); t.inert = true; t.style.transform = `translateX(${k % 2 ? 120 : -120}vw)`; });
      mur.style.height = y + 'px'; return la.length;
    }
    return {
      mesure() { mur.classList.remove('anime'); place(); void mur.offsetHeight; if (bouge()) mur.classList.add('anime'); },
      filtre(t) { choisi = t; $$('.filtre a', vue).forEach((a) => a.dataset.type === t ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const n = place(); $('[role=status]', vue).textContent = n + (n > 1 ? ' projets affichés' : ' projet affiché'); }
    };
  }

  /* ==================================================== Fiche d'un projet */
  function pageProjet(r) {
    const p = projet(r.id), i = C.projets.indexOf(p), s = C.projets[(i + 1) % C.projets.length], m = C.missions[p.mission], fait = /cours|chantier|projet/i.test(p.annee) && m.enCours ? m.enCours : m.fait, calme = !bouge(), par = [...new Set([p.par].concat(p.medias.map((x) => x.par)).filter(Boolean))];
    const media = (x, k) => { const vis = x.src ? (x.genre === 'video' ? `<video src="${x.src}" poster="${x.affiche || ''}" muted loop playsinline preload="none" aria-label="${attr(x.alt)}"></video><button class="pause" type="button">Lire</button>` : `<button class="ouvre" type="button" data-k="${k}" aria-label="Agrandir : ${attr(x.leg)}"><img src="${x.src}" alt="${attr(x.alt)}" loading="lazy" decoding="async"></button>`) : `<div class="reserve">${typo(x.leg)}</div>`; return `<figure class="media" data-r="${x.r}"><div class="vue">${vis}${x.src && !calme ? '<i class="cache"></i><i class="cache"></i><i class="cache"></i>' : ''}</div><figcaption><b>${GENRE[x.genre]}</b>${x.src ? `<span>${typo(x.leg)}</span>` : ''}</figcaption></figure>`; };
    return `<article class="fiche"><header class="couverture" data-ton="blanc">${p.scene ? `<div class="camera"><img class="soir" style="opacity:1" alt="${attr(p.couverture.alt)}"></div>` : image(p.couverture)}<div class="voile"></div>${legende(p, i, 'h1', false)}</header>
<section class="corps" data-ton="page"><p class="accroche">${typo(p.accroche)}</p>
<div class="recit">${p.texte.map((t) => `<p>${typo(t)}</p>`).join('')}<dl class="faits-fiche"><div><dt>Type</dt><dd><a class="lien" href="#projets/${p.type}">${type(p.type).un}</a></dd></div><div><dt>Lieu</dt><dd>${typo(p.lieu)}</dd></div><div><dt>Surface</dt><dd>${typo(p.surface)}</dd></div><div><dt>Avancement</dt><dd>${typo(p.annee)}</dd></div><div><dt>${par.length ? 'Photos' : 'Images'}</dt><dd>${par.length ? par.join(', ') : typo('Images 3D faites pour cette maquette')}</dd></div></dl></div>
<div class="mission-fiche"><h2>${/^Mission/.test(m.nom) ? m.nom : typo('Mission : ' + m.nom.charAt(0).toLowerCase() + m.nom.slice(1))}</h2><div class="assises">${C.poles.map((q, k) => `<div class="assise ${m.rangs[k] ? 'oui' : 'non'}">${q.nom}${m.rangs[k] ? '' : '<span class="invisible"> : hors mission</span>'}</div>`).join('')}</div><p>${typo(fait)}</p></div></section>
<section class="medias" data-ton="page" aria-label="Images du projet">${p.medias.map(media).join('')}</section>
${calme ? `<section class="couverture" data-ton="blanc">${s.scene ? `<div class="camera soir-fixe"><img class="soir" style="opacity:1" alt=""></div>` : image(s.couverture)}<div class="voile"></div>${legende(s, 0, 'h2', true)}</section>` : `<section class="suite"><div class="cadre" data-dit="Voir le projet"><p class="suite-mot"><span>Projet suivant</span><strong><a href="#projet/${s.id}" data-suite>${typo(s.nom)}</a></strong></p><div class="plan photo" style="visibility:hidden">${enRangs(s.scene ? '<div class="camera"><img class="soir" style="opacity:1" alt=""></div>' : image(s.couverture, { muet: 1 }))}</div><div class="voile" style="opacity:0"></div>${legende(s, 0, 'h2', false)}</div></section>`}</article>`;
  }
  function vieProjet(vue, r) {
    const p = projet(r.id), s = C.projets[(C.projets.indexOf(p) + 1) % C.projets.length], mur = $('.medias', vue), figs = $$('.media', vue), suite = $('.suite', vue), sc = suite && $('.cadre', suite), plan = suite && $('.plan', suite), voile = suite && $('.voile', suite), leg = suite && $('.legende', suite), mot = suite && $('.suite-mot', suite);
    let haut = 0, V = 1, parti = false; const n = p.medias.length;
    const oeil = 'IntersectionObserver' in window ? new IntersectionObserver((l) => l.forEach((e) => { const f = e.target, v = $('video', f); if (e.isIntersecting) f.classList.add('vu'); if (v && !v._arret) { if (e.isIntersecting && bouge()) joue(v, true); else if (!e.isIntersecting) joue(v, false); } }), { threshold: .22 }) : null;
    function joue(v, oui) { const b = v.parentNode.querySelector('.pause'); if (oui) { const q = v.play(); if (q) q.then(() => { b.textContent = 'Pause'; }).catch(() => { b.textContent = 'Lire'; }); } else { v.pause(); b.textContent = 'Lire'; } }
    figs.forEach((f) => { if (oeil) oeil.observe(f); else f.classList.add('vu'); const v = $('video', f); if (v) $('.pause', f).addEventListener('click', () => { const oui = v.paused; v._arret = !oui; joue(v, oui); }); });
    $$('.ouvre', vue).forEach((b) => b.addEventListener('click', () => visionneuse(p, +b.dataset.k)));
    // range les images par lignes justifiées, comme des rangs de pierre
    function murs() {
      const L = mur.clientWidth - 2 * parseFloat(getComputedStyle(mur).paddingLeft), tel = innerWidth <= 760; $$('.rangee', mur).forEach((x) => { while (x.firstChild) mur.insertBefore(x.firstChild, x); x.remove(); });
      if (tel) { figs.forEach((f) => { f.style.width = ''; $('.vue', f).style.height = Math.round(L / f.dataset.r) + 'px'; }); const g = document.createElement('div'); g.className = 'rangee'; mur.insertBefore(g, figs[0]); figs.forEach((f) => g.appendChild(f)); return; }
      const g = borne(innerWidth * .01, 10, 18), max = innerHeight * .8; let lot = []; const pose = (l, fin) => { const S = l.reduce((a, f) => a + +f.dataset.r, 0), h = Math.min((L - g * (l.length - 1)) / S, fin && l.length === 1 ? innerHeight * .86 : 1e4), d = document.createElement('div'); d.className = 'rangee'; mur.insertBefore(d, l[0]); l.forEach((f) => { d.appendChild(f); f.style.width = (l.length === 1 ? L : h * f.dataset.r) + 'px'; $('.vue', f).style.height = Math.round(h) + 'px'; }); };
      figs.forEach((f, i) => { lot.push(f); const S = lot.reduce((a, q) => a + +q.dataset.r, 0), h = (L - g * (lot.length - 1)) / S; if (h <= max || i === figs.length - 1) { pose(lot, i === figs.length - 1); lot = []; } });
    }
    function soirs() { const K = cadreMaison(), z = couvre(K); $$('.soir', vue).forEach((im) => { const c = C.projets.find((q) => q.scene).couverture, src = soirSrc(c, K); if (im.getAttribute('src') !== src) im.src = src; placeSoir(im, K, K.tel ? SOIR.haute : SOIR.large); im.parentNode.style.transform = `scale(${z})`; }); }
    return {
      mesure() { soirs(); if (n) murs(); if (suite) { V = sc.offsetHeight; mesureRangs(plan, V); plan._q = null; haut = suite.getBoundingClientRect().top + window.scrollY; } },
      tic(t) {
        if (!suite || parti) return; const q0 = (window.scrollY - haut) / (suite.offsetHeight - V); if (q0 < -1) return; const q = part(q0, .08, .94); poseRangs(plan, q); voile.style.opacity = q; leg.classList.toggle('la', q > .62); mot.style.visibility = q > .9 ? 'hidden' : 'visible';
        if (q >= 1 && (souris.matches || t - dernierDefile > 140)) { parti = true; aller('projet/' + s.id, { net: true }); }
      },
      ton: (y) => suite && y > haut - 30 ? (part((window.scrollY - haut) / (suite.offsetHeight - V), .08, .94) > .8 ? 'blanc' : 'noir') : null,
      fin() { if (oeil) oeil.disconnect(); }
    };
  }
  let dernierDefile = 0; addEventListener('scroll', () => { dernierDefile = performance.now(); }, { passive: true });

  /* ---------- Une image en grand ---------- */
  function visionneuse(p, k) {
    const L = p.medias.map((m, i) => i).filter((i) => p.medias[i].src), d = document.createElement('dialog'); d.className = 'visionneuse'; d.setAttribute('aria-label', 'Images du projet ' + p.nom); let n = L.indexOf(k), vieux = null;
    d.innerHTML = `<figure></figure><p aria-live="polite"></p><button class="ferme" type="button">Fermer</button>${L.length > 1 ? '<button class="avant" type="button">Précédente</button><button class="apres" type="button">Suivante</button>' : ''}`;
    const fig = $('figure', d), montre = (sens) => { const m = p.medias[L[n]], el = document.createElement(m.genre === 'video' ? 'video' : 'img'); if (m.genre === 'video') { el.controls = true; el.loop = true; el.muted = true; el.playsInline = true; el.poster = m.affiche || ''; } el.src = m.src; el.alt = typo(m.alt || ''); fig.appendChild(el); $('p', d).textContent = GENRE[m.genre] + (m.leg ? '. ' + typo(m.leg) + '.' : '') + (m.par ? ' © ' + m.par : ''); if (sens && bouge()) { const o = { duration: 560, easing: POSE, fill: 'both' }; el.animate([{ transform: `translateX(${sens * 101}%)` }, { transform: 'none' }], o); const v = vieux; if (v) v.animate([{ transform: 'none' }, { transform: `translateX(${-sens * 101}%)` }], o).finished.then(() => v.remove(), () => v.remove()); } else if (vieux) vieux.remove(); vieux = el; };
    const tourne = (s) => { n = (n + s + L.length) % L.length; montre(s); }; montre(0); document.body.appendChild(d); d.showModal();
    d.addEventListener('click', (e) => { if (e.target.closest('.avant')) tourne(-1); else if (e.target.closest('.apres')) tourne(1); else if (e.target.closest('.ferme') || e.target === fig || e.target === d) d.close(); });
    d.addEventListener('keydown', (e) => { if (L.length > 1 && e.key === 'ArrowRight') tourne(1); if (L.length > 1 && e.key === 'ArrowLeft') tourne(-1); });
    let x0 = null; d.addEventListener('pointerdown', (e) => { x0 = e.pointerType === 'mouse' ? null : e.clientX; }); d.addEventListener('pointerup', (e) => { if (x0 != null && L.length > 1 && Math.abs(e.clientX - x0) > 46) tourne(e.clientX < x0 ? 1 : -1); x0 = null; }); d.addEventListener('close', () => d.remove());
  }

  /* ==================================================== Agence */
  function pageAgence() {
    const calme = !bouge(), etape = (q, k) => `<div class="metier${calme ? ' la' : ''}" data-k="${k}"><h2>${q.nom}</h2><p>${typo(q.texte)}</p><p class="detail">${typo(q.detail)}</p></div>`, tete = `<div class="metier la" data-k="-1"><h1>${typo('Trois métiers, un même projet.')}</h1><p>${typo('L’agence réunit trois pôles : l’architecture, l’ingénierie et la maîtrise d’œuvre. Ils se suivent, du dessin au chantier.')}</p></div>`, M = C.meroe;
    return `${calme ? [tete].concat(C.poles.map(etape)).map((h, i) => `<section class="cadre" data-ton="noir" data-etat="${i}" style="position:relative;height:100svh">${h}<div class="volumes"></div></section>`).join('') : `<section class="metiers"><div class="cadre">${tete}${C.poles.map(etape).join('')}<div class="volumes"></div></div></section>`}
<section class="missions" data-ton="page"><h2>${typo('Vous n’avez pas toujours besoin des trois.')}</h2><ul>${Object.values(C.missions).map((m) => `<li>${signe(m.rangs, 1)}<h3>${m.nom}</h3><p>${typo(m.pour)}</p><p>${typo(m.offre)}</p></li>`).join('')}</ul><p class="hypothese">${typo('[Quels pôles interviennent pour un permis seul, ou pour des travaux seuls : à confirmer avec l’agence.]')}</p></section>
<section class="lieu" data-ton="blanc"><img src="${M.image}" alt="${attr(M.alt)}" loading="lazy" style="object-position:${M.pos}"><div class="voile"></div><div class="lieu-texte"><h2>${typo(M.titre)}</h2><p>${typo(M.texte)}</p><p>${typo(A.origine)}</p></div></section>
<section class="equipe" data-ton="page"><h2>L’équipe</h2><ul>${A.equipe.map((q) => `<li><div class="portrait">${q.photo ? `<img src="${q.photo}" alt="">` : '[portrait]'}</div><p>${q.nom}</p><p class="fictif">${q.role}</p></li>`).join('')}</ul></section>${blocExpertise()}`;
  }
  function vieAgence(vue) {
    const calme = !bouge(), sec = $('.metiers', vue), cadres = $$('.cadre', vue), maisons = $$('.volumes', vue).map(batis), textes = $$('.metier', vue), lieu = $('.lieu', vue), im = $('img', lieu); let haut = 0, V = 1, yl = 0, hl = 1, pas = -9, debut = 0, images = false;
    maisons.forEach((m) => { m.prete.then(() => { images = true; }); });
    if (calme) maisons.forEach((m, i) => m.pose({ trait: 1, charpente: i === 2 ? 10 : -1, bati: i === 3 ? 10.2 : -1, decor: 1 })); else maisons[0].pose({ trait: 0, charpente: -.6, bati: -.6, decor: 0 });
    function mesure() {
      const { W, H, m, t, tel } = mesures(); V = cadres[0].offsetHeight; let s, x0, y0, css;
      if (tel) { s = borne(Math.min((W - 2 * m) / 500, (H - t - 268) / 560), .3, 1.4); y0 = H - 22 - 686 * s; x0 = W / 2 - 318 * s; css = `left:${m}px;right:${m}px;top:${t + 14}px`; }
      else { s = Math.min((H - t - 30) / 596, .66 * W / 905); y0 = H - 36 - 686 * s; x0 = m - 26 * s; css = `left:${Math.round(x0 + 452 * s)}px;right:${m}px;top:${t + Math.max(14, (H - t) * .035)}px`; }
      maisons.forEach((q) => q.place(W, V, s, x0, y0)); textes.forEach((q) => { q.style.cssText = css; }); if (sec) haut = sec.getBoundingClientRect().top + window.scrollY; const r = lieu.getBoundingClientRect(); yl = r.top + window.scrollY; hl = r.height;
    }
    return {
      mesure, fin: () => maisons.forEach((m) => m.fin()),
      tic(t) {
        const y = window.scrollY; if (y + innerHeight > yl - 60 && y < yl + hl + 60) im.style.transform = calme ? '' : `translate3d(0,${((y - yl) / hl) * 7}%,0)`;
        if (calme) { maisons.forEach((m) => m.peint()); return; }
        const p = (y - haut) / V; if (p > 4.4) return; if (!debut) debut = t; const i = (t - debut) / 1900;
        maisons[0].pose({ trait: borne(i), decor: images ? part(i, .3, .8) : 0, charpente: images ? mele(-.6, 10, part(p, 1.3, 2.05)) : -.6, bati: images ? mele(-.6, 10.2, part(p, 2.3, 3.12)) : -.6 });
        const n = p < .52 ? 0 : p < 1.42 ? 1 : p < 2.42 ? 2 : 3; if (n !== pas) { pas = n; textes.forEach((q, k) => q.classList.toggle('la', k === n)); } maisons[0].peint();
      },
      ton: (y) => sec && y < haut + sec.offsetHeight - 40 ? 'noir' : null
    };
  }

  /* ==================================================== Confier un projet */
  function pageConfier() {
    const choix = (nom, l) => `<div class="choix">${l.map((v) => `<label><input type="radio" name="${nom}" value="${attr(v)}"><span>${typo(v)}</span></label>`).join('')}</div>`;
    return `<section class="confier" data-ton="page"><h1>Confier un projet</h1><div class="confier-corps"><form novalidate><p class="intro">${typo('Pas besoin de plans ni de termes techniques. Racontez-nous simplement ce que vous avez en tête.')}</p>
<fieldset><legend>Vous pensez à</legend>${choix('quoi', ['Une maison', 'Un agrandissement', 'Des logements', 'Un lieu ouvert au public', 'Autre chose'])}</fieldset>
<fieldset><legend>Vous en êtes à</legend>${choix('ou', ['Une idée', 'Un terrain ou un bâtiment', 'Des plans', 'Un permis accordé', 'Un chantier à lancer'])}</fieldset>
<div class="champ"><label for="f-recit">Votre projet en quelques mots</label><textarea id="f-recit" name="recit" placeholder="Ce que vous aimeriez, la taille, le moment…"></textarea></div>
<div class="deux"><div class="champ"><label for="f-commune">La commune</label><input id="f-commune" name="commune" autocomplete="address-level2"></div><div class="champ"><label for="f-nom">Votre nom</label><input id="f-nom" name="nom" autocomplete="name" required></div></div>
<div class="champ"><label for="f-joindre">Votre téléphone ou votre e-mail</label><input id="f-joindre" name="joindre" required><small>${typo('Pour vous répondre, et rien d’autre.')}</small></div>
<button class="bouton" type="submit">Envoyer ma demande</button><p class="erreur" role="alert" hidden></p><div class="reponse" role="status" hidden></div></form>
<div class="cote"><section><h2>Et ensuite</h2><ol><li>${typo('Nous vous répondons sous ' + A.reponse + '.')}</li><li>${typo('Nous parlons de votre projet et de votre budget.')}</li><li>${typo('Nous vous disons quelle mission vous convient : le permis, les travaux ou les deux.')}</li></ol></section><section><h2>Nous joindre directement</h2><p>${A.telephone}</p><p>${A.email}</p><p>${A.adresse}</p></section></div></div>
<div class="autres"><section><h2>Presse</h2><p>${A.presse}</p></section><section><h2>Candidatures</h2><p>${A.candidatures}</p></section></div></section>`;
  }
  function vieConfier(vue) {
    const f = $('form', vue), err = $('.erreur', f), rep = $('.reponse', f), h1 = $('h1', vue);
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const d = new FormData(f), vide = ['nom', 'joindre'].filter((k) => !String(d.get(k) || '').trim());
      if (vide.length) { err.hidden = false; rep.hidden = true; err.textContent = vide.length === 2 ? 'Il manque votre nom et un moyen de vous joindre.' : vide[0] === 'nom' ? 'Il manque votre nom.' : 'Il manque un téléphone ou un e-mail pour vous répondre.'; f.elements[vide[0]].focus(); return; }
      err.hidden = true; rep.hidden = false; rep.textContent = ''; const h = document.createElement('h2'); h.textContent = typo('Ceci est une maquette : rien n’a été envoyé.'); rep.appendChild(h);
      const l = [['Projet', d.get('quoi')], ['Avancement', d.get('ou')], ['Commune', d.get('commune')], ['Message', d.get('recit')], ['Nom', d.get('nom')], ['À joindre', d.get('joindre')]].filter((x) => String(x[1] || '').trim()); const p = document.createElement('p'); p.textContent = typo('Sur le vrai site, l’agence recevrait :'); rep.appendChild(p); l.forEach(([a, b]) => { const q = document.createElement('p'), g = document.createElement('b'); g.textContent = a + '\u00a0: '; q.append(g, b); rep.appendChild(q); });
      rep.scrollIntoView({ block: 'nearest', behavior: bouge() ? 'smooth' : 'auto' });
    });
    return { mesure() { const { W, m } = mesures(); h1.style.margin = '0 ' + m + 'px'; rangee(h1, W - 2 * m, 30, 190); } };
  }

  /* ==================================================== Navigation */
  const PAGES = { accueil: [pageAccueil, vieAccueil, 'MEROE Architecture'], projets: [pageProjets, vieProjets, 'Projets'], projet: [pageProjet, vieProjet, ''], agence: [pageAgence, vieAgence, 'Agence'], confier: [pageConfier, vieConfier, 'Confier un projet'] };
  const vue = $('#vue'), tete = $('.tete'), etiq = $('.etiquette'), rideau = $('.passage'), rangs = $$('.passage i'), memoire = {}; let ici = null, vie = null, voulu = null, enCours = 0, sections = [], textes = [];
  function lire() {
    const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (a === 'projet' && projet(b)) return { page: 'projet', id: b, cle: 'projet/' + b };
    if (a === 'projets') return { page: 'projets', type: type(b) ? b : '', cle: 'projets' };
    return a === 'agence' || a === 'confier' ? { page: a, cle: a } : { page: 'accueil', cle: 'accueil' };
  }
  function aller(h, o) { voulu = o || {}; if (location.hash === '#' + h) change(); else location.hash = h; }
  function marque() { $$('.tete a[data-route]').forEach((a) => { const la = a.dataset.route === ici.page || (a.dataset.route === 'projets' && ici.page === 'projet'); if (la) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); document.title = (ici.page === 'projet' ? projet(ici.id).nom + ', ' : ici.page === 'accueil' ? '' : PAGES[ici.page][2] + ', ') + 'MEROE, proposition 3'; }
  function mesureTout() { if (vie && vie.mesure) vie.mesure(); const L = R.clientWidth, m = mesures().m; const pm = $('.pied-mot'); if (pm) { rangee(pm, L - 2 * m, 30, 190); } sections = $$('[data-ton]', document).filter((s) => s !== tete).map((s) => { const r = s.getBoundingClientRect(); return { h: r.top + window.scrollY, b: r.bottom + window.scrollY, t: s.dataset.ton }; });
    textes = $$('.defile .legende, .couverture .legende, .lieu-texte', vue).map((el) => { const d = el.closest('.defile'); return { el, o: -1, y: d ? d.getBoundingClientRect().bottom + window.scrollY - el.parentNode.offsetHeight + el.offsetTop : el.getBoundingClientRect().top + window.scrollY }; }); }
  function monte(r, y) {
    if (vie && vie.fin) vie.fin(); ici = r; const P = PAGES[r.page]; vue.innerHTML = P[0](r); vie = P[1](vue, r); marque(); etiq.classList.remove('la'); saute(0); mesureTout(); saute(y || 0); if (vie.tic) vie.tic(performance.now(), 16);
  }
  async function change() {
    const r = lire(), o = voulu || {}, histoire = !voulu; voulu = null;
    if (ici && ici.page === 'projets' && r.page === 'projets') { ici = r; vie.filtre(r.type); marque(); return; }
    // au retour, on se replace avant l'annonce du projet suivant, sinon elle repartirait aussitôt
    if (ici) { const s = $('.suite', vue); memoire[ici.cle] = s ? Math.min(window.scrollY, s.getBoundingClientRect().top + window.scrollY - innerHeight * .6) : window.scrollY; } const y = histoire && memoire[r.cle] ? memoire[r.cle] : 0, moi = ++enCours;
    if (!ici || !bouge() || o.net) { monte(r, y); if (o.net) gel = elan = performance.now(); if (!o.net && ici && enCours > 1) vue.focus({ preventScroll: true }); return; }
    rideau.style.visibility = 'visible'; const joue = (de, vers, d) => Promise.all(rangs.map((el, k) => el.animate([{ transform: `translateX(${(k % 2 ? 1 : -1) * de}%)` }, { transform: `translateX(${(k % 2 ? 1 : -1) * vers}%)` }], { duration: d, delay: (2 - k) * 70, easing: POSE, fill: 'both' }).finished));
    await joue(101, 0, 430); if (moi !== enCours) return; monte(r, y); const im = $('.couverture img, .tuile img', vue); await Promise.race([im && im.decode ? im.decode().catch(() => 0) : attend(60), attend(700)]); if (moi !== enCours) return;
    vue.focus({ preventScroll: true }); await joue(0, -101, 560); if (moi === enCours) rideau.style.visibility = 'hidden';
  }
  addEventListener('hashchange', change);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; const h = a.getAttribute('href') || '';
    if (a.classList.contains('evite')) { e.preventDefault(); vue.focus(); return; }
    if (a.hasAttribute('data-provisoire')) { e.preventDefault(); return; }
    if (h[0] !== '#') return; e.preventDefault(); const c = a.closest('.defile') || a.hasAttribute('data-suite');
    if (location.hash === h || (h === '#accueil' && ici.page === 'accueil')) { glisse(0, 380); return; }
    aller(h.slice(1), a.classList.contains('voir') && c ? { net: true } : {});
  });

  /* ---------- Étiquette près de la souris ---------- */
  let ex = 0, ey = 0, sx = 0, sy = 0; addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; sx = e.clientX; sy = e.clientY; const d = e.target.closest && e.target.closest('[data-dit]'), l = d && d.dataset.dit && !e.target.closest('.legende a, button') ? d.dataset.dit : ''; if (l && etiq.textContent !== l) etiq.textContent = l; if (l && !etiq.classList.contains('la')) { ex = sx; ey = sy; } etiq.classList.toggle('la', !!l && souris.matches); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => etiq.classList.remove('la'));

  /* ---------- En-tête et pied ---------- */
  $('.enseigne').innerHTML = A.logo ? `<img class="sur-clair" src="${A.logo}" alt=""><img class="sur-sombre${A.logoBlanc ? '' : ' inverse'}" src="${A.logoBlanc || A.logo}" alt="">` : `${signe([1, 1, 1])}<span>${A.nom} <small>${A.activite}</small></span>`; $('.enseigne').setAttribute('aria-label', `${A.nom} ${A.activite}, accueil`);
  $('.pied').innerHTML = `<a class="pied-appel" href="#confier"><span class="pied-mot">Confier un projet</span></a><div class="pied-colonnes" data-ton="blanc"><div><p>${typo('Une maison, des logements ou un lieu ouvert au public : dites-nous ce que vous avez en tête.')}</p><p>${A.telephone}</p><p>${A.email}</p></div><nav aria-label="Pied de page"><a href="#projets">Projets</a><a href="#agence">Agence</a><a href="#confier">Confier un projet</a></nav><div><p>${A.adresse}</p><p>${A.secteur}</p></div></div><div class="pied-bas"><p>${typo('Maquette, proposition 3. Les projets et les textes sont fictifs. Les photos, sous licence Unsplash, montrent des bâtiments réels sans lien avec l’agence ; les images 3D ont été faites pour cette maquette.')}</p><p>${typo(A.mentions)}</p><div><button class="lien" id="calme" type="button" aria-pressed="false">Couper les animations</button><a class="lien" id="retour" href="../index.html" hidden>Voir les autres propositions</a></div></div>`;
  $('#retour').hidden = lu('meroe-choix') !== '1';
  function regleCalme() { R.classList.toggle('calme', !bouge()); $('#calme').setAttribute('aria-pressed', String(coupe)); $('#calme').hidden = sobre.matches; }
  $('#calme').addEventListener('click', () => { coupe = !coupe; garde('meroe3-calme', coupe ? '1' : '0'); regleCalme(); const r = ici, y = window.scrollY; monte(r, 0); saute(Math.min(y, fond())); });
  if (sobre.addEventListener) sobre.addEventListener('change', () => { regleCalme(); monte(ici, 0); });

  /* ---------- Horloge ---------- */
  let avant = 0; const piedHaut = () => $('.pied').offsetTop;
  function tic(t) {
    const dt = Math.min(64, avant ? t - avant : 16.7); avant = t; amorti(dt); if (vie && vie.tic) vie.tic(t, dt);
    const h = window.scrollY, T = tete.offsetHeight, y = h + T / 2; let n;
    if (y > piedHaut()) n = 'pied'; else if (sections.some((q) => q.t === 'page' && h + T > q.h + 1 && h < q.b - 1)) n = 'page'; else { n = vie && vie.ton && vie.ton(y); if (!n) { const s = sections.find((q) => y >= q.h && y < q.b); n = s ? s.t : 'page'; } }
    if (tete.dataset.ton !== n) { tete.dataset.ton = n; const nuit = n === 'blanc' || n === 'pied'; R.classList.toggle('sombre', nuit); $('meta[name=theme-color]').content = nuit ? '#000000' : '#ffffff'; }   // le téléphone teinte ses barres de la même couleur
    // un texte posé sur une image s'efface avant de passer sous l'en-tête
    textes.forEach((q) => { const o = borne((q.y - h - T + 14) / 80); if (q.o !== o) { q.o = o; q.el.style.opacity = o; q.el.style.pointerEvents = o < .5 ? 'none' : ''; } });
    if (etiq.classList.contains('la')) { const k = 1 - Math.exp(-dt / 70); ex += (sx - ex) * k; ey += (sy - ey) * k; etiq.style.transform = `translate3d(${borne(ex + 16, 8, innerWidth - etiq.offsetWidth - 8)}px,${borne(ey + 18, 8, innerHeight - etiq.offsetHeight - 8)}px,0)`; }
    requestAnimationFrame(tic);
  }
  let larg = 0, haute = 0, att = 0; addEventListener('resize', () => { const W = R.clientWidth, H = sonde.offsetHeight; if (W === larg && Math.abs(H - haute) < 2) return; larg = W; haute = H; clearTimeout(att); att = setTimeout(() => { const f = fond(), q = f ? window.scrollY / f : 0; mesureTout(); if (q) saute(q * fond()); }, 90); });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  regleCalme(); larg = R.clientWidth; haute = sonde.offsetHeight; voulu = {};
  police.then(() => { change(); requestAnimationFrame(tic); });
  addEventListener('load', () => { if (ici) mesureTout(); });
})();
