/* site.js : la maquette du site. Une seule page, six vues ; l'adresse (#projets, #p021…)
   dit laquelle. Les projets et leurs images viennent de donnees.js et de dessin.js. */
(() => {
  'use strict';
  const D = window.MEROE, X = window.DESSIN, root = document.documentElement;
  const A = window.MEROE_ANIM || null;                         // propositions d'animations (anim.js) ; le site marche sans
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const vueEl = $('#vue'), toast = $('.toast'), toggle = $('#motion-toggle'), apercu = $('.apercu');
  const P = D.projets, parN = {};
  P.forEach((p) => { parN[p.n] = p; });
  const recents = P.slice().sort((a, b) => b.an - a.an || (a.n < b.n ? 1 : -1));
  const m2 = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0<span class="u">m²</span>';

  /* ---------- Mouvement : activé, sauf préférence du visiteur ou bouton du pied de page ---------- */
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userOff = false, noScroll = false;
  const motionOn = () => !(mq.matches || userOff || noScroll);

  /* ---------- Images : chaque vue d'un projet est dessinée une fois, puis gardée ---------- */
  const VUES = {
    axo: (p) => ({ f: 'vue', o: { az: p.az, el: p.el, ratio: 16 / 9 }, leg: 'Vue d’ensemble, depuis le sud-est' }),
    carte: (p) => ({ f: 'vue', o: { az: p.az, el: p.el, ratio: 4 / 3, detail: false }, leg: '' }),
    basse: () => ({ f: 'vue', o: { az: -78, el: 7, ratio: 21 / 9, marge: .12 }, leg: 'Depuis le sud, soleil bas' }),
    masse: () => ({ f: 'vue', o: { az: -90, el: 90, ratio: 1, plan: true, marge: .2 }, leg: 'Plan masse' }),
    dos: (p) => ({ f: 'vue', o: Object.assign({ az: 128, el: 30, ratio: 4 / 5 }, p.dos), leg: p.dosLeg || 'Depuis le nord-ouest' }),
    coupe: (p) => ({ f: 'coupe', o: { ratio: 16 / 9 }, leg: p.m.coupe[0] === 'x' ? 'Coupe transversale' : 'Coupe longitudinale', trait: true }),
    pres: (p) => ({ f: 'vue', o: Object.assign({ az: -34, el: 11, ratio: 3 / 2, zoom: 1.7 }, p.pres), leg: p.presLeg || 'Vue rapprochée' })
  };
  const cache = {};
  function svg(p, sorte, plus) {
    const v = VUES[sorte](p), o = Object.assign({}, v.o, plus || {}), cle = p.n + sorte + JSON.stringify(o);
    return cache[cle] || (cache[cle] = X[v.f](p.m, o));
  }
  let necro = '';
  const necropole = () => necro || (necro = X.vue(D.meroe, { az: -62, el: 10, ratio: 3, marge: .07, lum: [.62, .62, -.6], horizon: 95, dy: .05 }));

  /* ---------- Photographies : quand un projet en a, elles remplacent les dessins en perspective ---------- */
  const PHO = D.photos || {};
  const CLE = { axo: 'une', carte: 'une', basse: 'basse', dos: 'dos', pres: 'pres' };
  const photoDe = (p, sorte) => (p.ph && CLE[sorte] && p.ph[CLE[sorte]]) || null;
  const adresse = (ph, w) => PHO.distant ? 'https://images.unsplash.com/photo-' + ph.u + '?auto=format&fit=max&q=72&w=' + (w || 1600) : (PHO.dossier || 'img/') + ph.f;
  const balise = (ph, alt, w, attrs) => '<img class="ph" src="' + adresse(ph, w) + '" alt="' + alt + '" decoding="async"' + (ph.pos ? ' style="object-position:' + ph.pos + '"' : '') + (attrs || '') + '>';
  // l'image d'une vue : la photographie si le projet en a une, sinon le dessin
  function vue(p, sorte, plus, tot) {
    const ph = photoDe(p, sorte);
    return ph ? balise(ph, '', 0, ' data-n="' + p.n + '" data-s="' + sorte + '"' + (plus && plus.ratio ? ' data-r="' + plus.ratio + '"' : '') + (tot ? '' : ' loading="lazy"')) : svg(p, sorte, plus);
  }
  // une photo arrivée se montre ; une photo manquante laisse sa place au dessin
  document.addEventListener('load', (ev) => { if (ev.target && ev.target.tagName === 'IMG') ev.target.classList.add('ok'); }, true);
  document.addEventListener('error', (ev) => {
    const im = ev.target;
    if (!im || im.tagName !== 'IMG' || !im.classList.contains('ph')) return;
    if (parN[im.dataset.n]) im.outerHTML = svg(parN[im.dataset.n], im.dataset.s, im.dataset.r ? { ratio: +im.dataset.r } : null);
    else if (im.dataset.s === 'meroe') {
      const c = im.parentNode, n = $('.note span', c.parentNode);
      c.classList.remove('duo'); c.innerHTML = necropole();
      if (n) n.textContent = 'Dessin de principe, d’après la nécropole de Méroé';
    }
  }, true);

  const legende = (p) => '<span class="leg mono">' + X.signe(p.statut) + '<span>' + p.n + '</span><span class="nm">' + p.nom + '</span><span class="st">' + p.statut + '</span><span class="sub">' + p.lieu + ' (' + p.dep + ') · ' + p.an + ' · ' + p.cat + ' · ' + m2(p.surf) + '</span></span>';
  const carte = (p, sorte, cls, ratio) => '<a class="carte reveal ' + cls + '" href="#p' + p.n + '" data-n="' + p.n + '"><span class="cadre" style="aspect-ratio:' + ratio + '">' + vue(p, sorte, { ratio: ratio }) + '</span>' + legende(p) + '</a>';
  const rang = (p) => '<a class="row" href="#p' + p.n + '">' + X.signe(p.statut) + '<span>' + p.n + '</span><span class="nm">' + p.nom + '</span><span>' + p.lieu + '</span><span>' + p.an + '</span><span>' + p.cat + '</span><span>' + p.statut + '</span><span class="fleche" aria-hidden="true">→</span></a>';
  const actu = (a, vignette) => '<a class="actu mono" href="#p' + a.p + '"><span>' + a.date + '</span><span>' + a.cat + '</span><span class="nm">' + a.titre + '</span>' + (vignette ? '<span class="cadre">' + vue(parN[a.p], 'basse') + '</span>' : '<span class="gris">' + a.p + ' →</span>') + '</a>';
  const lignes2 = (t) => '<span class="sr">' + t + '</span><span class="vis" aria-hidden="true">' + t + '</span>';
  // quand une proposition anime les textes, les grands textes se découpent eux aussi en lignes
  const enLignes = (cls, t) => { const oui = (root.dataset.textes || '0') !== '0'; return 'class="' + cls + (oui ? ' reveal-lines' : '') + '">' + (oui ? lignes2(t) : t); };
  const bandeMeroe = (id, etiquette, titre, textes, cle, suite) => {
    const ph = PHO.meroe && PHO.meroe[cle];
    return '<section class="meroe" aria-labelledby="' + id + '"><div class="meroe-haut"><h2 class="mono" id="' + id + '">' + etiquette + '</h2><p ' + enLignes('meroe-titre', titre) + '</p></div><div class="cadre meroe-vue' + (ph ? ' duo' : '') + '">' + (ph ? balise(ph, ph.leg, 2000, ' data-s="meroe" loading="lazy"') : necropole()) + '</div><div class="meroe-bas">' + textes.map((t) => '<p>' + t + '</p>').join('') + '<p class="note mono"><span>' + (ph ? ph.leg + ' · photo ' + ph.par : 'Dessin de principe, d’après la nécropole de Méroé') + '</span>' + suite + '</p></div></section>';
  };

  /* ---------- Accueil ---------- */
  function vAccueil() {
    const u = parN[D.une];
    vueEl.innerHTML = `
<section class="hero" aria-label="Ouverture">
<div class="hero-pin">
<div class="hero-photo" aria-hidden="true"></div>
<div class="hero-center">
<div class="name-wrap"><h1 class="name" aria-label="MEROE"><span class="l" aria-hidden="true">M</span><span class="l" aria-hidden="true">E</span><span class="l" aria-hidden="true">R</span><span class="o" aria-hidden="true"></span><span class="l" aria-hidden="true">E</span></h1></div>
<p class="hero-phrase hero-ui">Architecture. Des volumes nets, peu de matières, la lumière pour premier matériau.</p>
</div>
<div class="hero-index hero-ui mono">
<div class="hero-index-head"><span>Projets choisis</span><span class="cue">Défiler <svg viewBox="0 0 10 12" aria-hidden="true"><path d="M5 0V11M1 7l4 4 4-4"/></svg></span></div>
${[recents[0], recents[1], recents[2]].map(rang).join('')}
</div>
<p class="hero-caption mono"><span>${u.n} · ${u.nom} · ${u.lieu}, ${u.an}</span><a href="#p${u.n}">Voir le projet</a></p>
</div>
</section>
<figure class="hero-still"><div class="still-img" aria-hidden="true"></div><figcaption class="mono"><span>${u.n} · ${u.nom} · ${u.lieu}, ${u.an}</span><a href="#p${u.n}">Voir le projet</a></figcaption></figure>

<section class="intro">
<h2 class="mono">Agence</h2>
<div class="intro-corps">
<p class="lead reveal-lines">${lignes2('MEROE est une agence d’architecture. Elle dessine des bâtiments sobres, faits pour durer : un volume net, peu de matières, et la lumière pour premier matériau.')}</p>
<a class="more mono" href="#agence">L’agence</a>
</div>
</section>

${choix()}

${bandeMeroe('t-meroe', 'Méroé', 'Des pyramides étroites et raides, alignées sur une ligne de crête.', [
    'Méroé fut la capitale du royaume de Koush, au bord du Nil, dans l’actuel Soudan. Ses pyramides montent à environ 70°, contre 52° à Gizeh, et chacune a sa chapelle, ouverte par un pylône.',
    'Le site lui emprunte une géométrie, pas un décor : le triangle aigu, le sommet tronqué, le seuil entre deux môles, l’ombre nette sur le sable.'
  ], 'accueil', '<a href="#agence">L’agence et son nom</a>')}

<section class="bref" aria-labelledby="t-actus">
<div class="sec-tete"><h2 class="mono" id="t-actus">Actualités</h2><a class="more mono" href="#actualites">Toutes les actualités</a></div>
<div class="actus">${D.actus.slice(0, 3).map((a) => actu(a, false)).join('')}</div>
</section>`;
    const o = portail(u), f = legendeFixe();
    return f ? { mesure() { o.mesure(); f(); }, scroll() { o.scroll(); f(); }, quitte: o.quitte } : o;
  }

  /* Les projets choisis de l'accueil se montrent de trois façons (réglage « Projets à l'accueil » du panneau
     d'animations) : le mur d'images, une légende fixe devant laquelle les images passent, ou un projet par écran. */
  function choix() {
    const mode = root.dataset.mur || '0', ordre = ['021', '018', '031', '026'].map((n) => parN[n]);
    const tete = '<div class="sec-tete"><h2 class="mono" id="t-choix">Projets</h2><a class="more mono" href="#projets">Tous les projets</a></div>';
    const sous = (p) => p.lieu + ' (' + p.dep + ') · ' + p.an;
    if (mode === '1') {
      const sortes = ['axo', 'axo', parN['031'].ph ? 'dos' : 'axo', 'basse'], ratios = [1.6, 1, .8, 1.9];
      return '<section class="choix choix-fixe" aria-labelledby="t-choix">' + tete + '<div class="fixe"><p class="fixe-leg mono" aria-hidden="true"><span class="fl-n"></span><span class="fl-nom"></span><span class="fl-cat"></span><span class="fl-lieu"></span></p>'
        + ordre.map((p, i) => '<a class="fixe-im f' + (i + 1) + ' reveal" href="#p' + p.n + '" data-n="' + p.n + '" aria-label="' + p.nom + ', ' + sous(p) + '"><span class="cadre" style="aspect-ratio:' + ratios[i] + '">' + vue(p, sortes[i], { ratio: ratios[i] }) + '</span><span class="fixe-l mono">' + p.n + ' · ' + p.nom + ' · ' + sous(p) + '</span></a>').join('') + '</div></section>';
    }
    if (mode === '2') {
      return '<section class="choix choix-scinde" aria-labelledby="t-choix">' + tete + '<div class="pans">'
        + ordre.map((p, i) => '<a class="pan' + (i % 2 ? ' inv' : '') + '" href="#p' + p.n + '" data-n="' + p.n + '"><span class="pan-txt"><span class="pan-haut mono">' + X.signe(p.statut) + '<span>' + p.n + '</span><span>' + p.cat + '</span><span>' + p.statut + '</span></span><span class="cadre pan-petit">' + vue(p, 'pres', { ratio: 4 / 5 }) + '</span><span class="pan-bas"><span class="pan-nom">' + p.nom + '</span><span class="pan-no" aria-hidden="true">0' + (i + 1) + '</span></span><span class="pan-meta mono">' + sous(p) + ' · ' + m2(p.surf) + '</span></span><span class="cadre pan-im">' + vue(p, 'axo') + '</span></a>').join('') + '</div></section>';
    }
    return '<section class="choix" aria-labelledby="t-choix">' + tete + '<div class="mur">' + carte(parN['021'], 'axo', 'c-a', 2) + carte(parN['018'], 'axo', 'c-b', 4 / 3) + carte(parN['031'], parN['031'].ph ? 'dos' : 'axo', 'c-c', 4 / 5) + carte(parN['026'], 'axo', 'c-d', 16 / 9) + '</div></section>';
  }
  // légende fixe : elle prend le nom du projet dont l'image passe au milieu de l'écran
  function legendeFixe() {
    const leg = $('.fixe-leg', vueEl);
    if (!leg) return null;
    const ims = $$('.fixe-im', vueEl), cases = $$('span', leg);
    let vuN = '';
    const ecrit = (p) => {
      [p.n, p.nom, p.cat, p.lieu + ', ' + p.an].forEach((t, i) => {
        const c = cases[i], vieux = c.firstElementChild, neuf = document.createElement('span');
        neuf.textContent = t;
        c.appendChild(neuf);
        if (!vieux) return;
        if (!motionOn() || !vieux.animate) { vieux.remove(); return; }
        vieux.style.cssText = 'position:absolute;inset:0';
        vieux.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'forwards' }).onfinish = () => vieux.remove();
        neuf.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.7,.1,1)' });
      });
    };
    return () => {
      const mi = window.innerHeight / 2;
      let pres = null, d = 1e9;
      ims.forEach((el) => { const r = el.getBoundingClientRect(), e = Math.abs(r.top + r.height / 2 - mi); if (e < d) { d = e; pres = el; } });
      if (pres && pres.dataset.n !== vuN) { vuN = pres.dataset.n; ecrit(parN[vuN]); }
    };
  }

  /* Le O du nom s'ouvre sur l'image du projet à la une. */
  function portail(u) {
    const hero = $('.hero', vueEl), pin = $('.hero-pin', vueEl), wrap = $('.name-wrap', vueEl), ring = $('.o', vueEl), photo = $('.hero-photo', vueEl), still = $('.still-img', vueEl);
    let geo = null, target = 0, cur = 0, raf = 0, last = 0, ratio = 0;

    let enPhoto = !!photoDe(u, 'axo');
    function image() {
      if (enPhoto) {                                           // une photographie se recadre seule à la taille de l'écran
        if (ratio) return;
        ratio = -1;
        photo.innerHTML = still.innerHTML = balise(photoDe(u, 'axo'), '', 2000, '');
        $('img', photo).addEventListener('error', () => { enPhoto = false; ratio = 0; image(); });
        return;
      }
      const r = Math.round(pin.clientWidth / (pin.clientHeight || 1) * 20) / 20;
      if (!r || r === ratio) return;
      ratio = r;
      const s = X.vue(u.m, { az: -74, el: 8, ratio: r, marge: r < 1 ? .08 : .25, vise: [15, 11, 5.4], horizon: 80 });
      photo.innerHTML = s;
      still.innerHTML = s;
    }
    function measure() {
      wrap.style.transform = 'none';
      const W = pin.clientWidth, H = pin.clientHeight, pr = pin.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), r = ring.getBoundingClientRect();
      const b = parseFloat(getComputedStyle(ring).borderTopWidth) || 0;
      const irx = r.width / 2 - b, iry = r.height / 2 - b;   // demi-axes du trou de la lettre
      const rx = irx + b * .5, ry = iry + b * .5;            // l'image passe sous l'anneau, pour un bord net
      geo = {
        W: W, H: H, rx: rx, ry: ry,
        cx: r.left - pr.left + r.width / 2, cy: r.top - pr.top + r.height / 2,
        sEnd: 1.06 * Math.hypot(W / 2 / irx, H / 2 / iry),   // le trou couvre alors tout l'écran
        k0: 1.03 * Math.max(2 * rx / W, 2 * ry / H)          // l'image tient d'abord dans la lettre
      };
      wrap.style.transformOrigin = (r.left - wr.left + r.width / 2) + 'px ' + (r.top - wr.top + r.height / 2) + 'px';
    }
    function render(p) {
      if (!geo) return;
      const g = geo, e = smooth(p);
      const s = Math.exp(Math.log(g.sEnd) * e);                // croissance régulière à l'œil
      const eFull = Math.log(1 / g.k0) / Math.log(g.sEnd);     // moment où l'image atteint le plein écran
      const d = smooth(clamp(e / eFull, 0, 1));                // le O glisse vers le centre de l'écran
      const tx = (g.W / 2 - g.cx) * d, ty = (g.H / 2 - g.cy) * d, k = Math.min(1, g.k0 * s);
      wrap.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      wrap.style.visibility = p >= .995 ? 'hidden' : 'visible';
      photo.style.transform = 'translate(' + (g.cx + tx - g.W / 2) + 'px,' + (g.cy + ty - g.H / 2) + 'px) scale(' + k + ')';
      photo.style.clipPath = 'ellipse(' + (g.rx * s / k) + 'px ' + (g.ry * s / k) + 'px at 50% 50%)';
      pin.style.setProperty('--ui', String(clamp(1 - p / .1, 0, 1)));
      pin.classList.toggle('ui-off', p > .1);
      hero.classList.toggle('is-open', p >= .97);
    }
    function tick(now) {
      raf = 0;
      const dt = last ? now - last : 16.7;
      cur += (target - cur) * (1 - Math.exp(-dt / 90));        // lisse les crans de la molette, à toute cadence
      if (Math.abs(target - cur) < .0005) cur = target;
      render(cur);
      if (cur !== target) { last = now; raf = requestAnimationFrame(tick); } else last = 0;
    }
    function scroll() {
      const vh = pin.clientHeight || window.innerHeight, top = -hero.getBoundingClientRect().top, on = motionOn();
      root.classList.toggle('past-name', top > vh * (on ? 1.4 : .6));
      if (!on) return;
      target = clamp(top / (vh * 1.5), 0, 1);
      if (!raf) raf = requestAnimationFrame(tick);
    }
    return {
      mesure() {
        image();
        measure();
        if (motionOn()) { scroll(); cur = target; } else { cur = target = 0; scroll(); }
        render(cur);
      },
      scroll: scroll,
      quitte() { if (raf) cancelAnimationFrame(raf); root.classList.remove('past-name'); }
    };
  }

  /* ---------- Projets : ligne de crête, planche d'images, liste triable ---------- */
  const etat = { filtre: 'Tous', mode: (window.MEROE_ANIM && window.MEROE_ANIM.mode) || 'planche', cle: 'an', sens: -1 };
  function vProjets() {
    const cats = ['Tous'].concat(Array.from(new Set(P.map((p) => p.cat)))).map((c) => [c, c === 'Tous' ? P.length : P.filter((p) => p.cat === c).length]);
    const chrono = P.slice().sort((a, b) => a.an - b.an || (a.n < b.n ? -1 : 1));
    const rac = P.map((p) => Math.sqrt(p.surf)), r0 = Math.min.apply(null, rac), r1 = Math.max.apply(null, rac);
    const larg = (p) => Math.round(44 + 52 * (Math.sqrt(p.surf) - r0) / (r1 - r0 || 1));
    const ligne = (p) => '<a class="row" href="#p' + p.n + '" data-n="' + p.n + '">' + X.signe(p.statut) + '<span>' + p.n + '</span><span class="nm">' + p.nom + '</span><span>' + p.lieu + ' (' + p.dep + ')</span><span>' + p.an + '</span><span>' + p.cat + '</span><span class="droite">' + m2(p.surf) + '</span><span>' + p.statut + '</span><span class="fleche" aria-hidden="true">→</span></a>';
    const tri = (k, t, cls) => '<button class="tri' + (cls ? ' ' + cls : '') + '" type="button" data-k="' + k + '" aria-pressed="false">' + t + '</button>';
    // mosaïque : les images d'un projet en petites tuiles, son numéro en grand ; la liste des noms reste en place
    const tuile = (p, s, cls, r) => '<a class="mosa-t ' + cls + ' reveal" href="#p' + p.n + '" data-n="' + p.n + '" tabindex="-1" aria-hidden="true"><span class="cadre' + (VUES[s](p).trait ? ' trait' : '') + '" style="aspect-ratio:' + r + '">' + vue(p, s, { ratio: r }) + '</span></a>';
    const bloc = (p, i) => '<section class="mosa-bloc' + (i % 2 ? ' inv' : '') + '" data-n="' + p.n + '" aria-label="' + p.nom + '"><span class="mosa-no reveal" aria-hidden="true"><span>' + p.n + '</span></span>' + tuile(p, 'axo', 'm1', 4 / 3) + tuile(p, 'dos', 'm2', 4 / 5) + tuile(p, 'basse', 'm3', 4 / 3) + tuile(p, 'pres', 'm4', 3 / 2) + tuile(p, 'masse', 'm5', 1) + tuile(p, 'coupe', 'm6', 16 / 9) + '</section>';
    vueEl.innerHTML = `
<header class="tete">
<h1 class="titre">Projets</h1>
<div class="tete-bas mono"><span><span id="nb">${P.length}</span> <span id="nb-mot">projets</span> · ${chrono[0].an} – ${chrono[chrono.length - 1].an}</span><span>Projets fictifs, pour la maquette</span></div>
</header>
<nav class="crete reveal" aria-label="Les projets sur une ligne de crête, du plus ancien au plus récent">
${chrono.map((p, i) => '<a class="pic" href="#p' + p.n + '" data-n="' + p.n + '" style="--w:' + larg(p) + ';--i:' + i + '" aria-label="' + p.nom + ', ' + p.an + '">' + X.signe(p.statut) + '<span class="mono" aria-hidden="true">' + p.n + '</span></a>').join('')}
</nav>
<div class="outils mono">
<div class="puces" role="group" aria-label="Filtrer par programme">${cats.map((c) => '<button class="puce" type="button" data-cat="' + c[0] + '" aria-pressed="' + (c[0] === etat.filtre) + '">' + c[0] + ' <span aria-hidden="true">(' + c[1] + ')</span></button>').join('')}</div>
<div class="puces" role="group" aria-label="Affichage"><span>Affichage</span><button class="puce" type="button" data-mode="planche">Planche</button><button class="puce" type="button" data-mode="liste">Liste</button><button class="puce" type="button" data-mode="mosaique">Mosaïque</button></div>
</div>
<div class="planche">${recents.map((p) => carte(p, 'carte', '', 4 / 3)).join('')}</div>
<div class="liste mono">
<div class="row row-head"><span></span>${tri('n', 'N°')}${tri('nom', 'Projet')}${tri('lieu', 'Lieu')}${tri('an', 'Année')}${tri('cat', 'Programme')}${tri('surf', 'Surface', 'droite')}${tri('statut', 'Statut')}<span></span></div>
<div class="rows">${recents.map(ligne).join('')}</div>
</div>
<div class="mosa" hidden>
<nav class="mosa-liste mono" aria-label="Les projets de la mosaïque">${recents.map((p) => '<a href="#p' + p.n + '" data-n="' + p.n + '"><span>' + p.nom + '</span><span class="mosa-m" aria-hidden="true">◂</span></a>').join('')}</nav>
${recents.map(bloc).join('')}
</div>
<p class="vide mono" hidden>Aucun projet dans ce programme.</p>
<p class="signes mono"><span>${X.signe('Livré')}Livré</span><span>${X.signe('En chantier')}En chantier</span><span>${X.signe('Études')}Études</span><span>${X.signe('Concours')}Concours</span><span>La taille du signe suit la surface du projet</span></p>`;

    const planche = $('.planche', vueEl), liste = $('.liste', vueEl), rows = $('.rows', liste), crete = $('.crete', vueEl), vide = $('.vide', vueEl), mosa = $('.mosa', vueEl);
    const cartes = $$('.carte', planche), pics = $$('.pic', crete), blocs = $$('.mosa-bloc', mosa), noms = $$('.mosa-liste a', mosa);
    const garde = (n) => etat.filtre === 'Tous' || parN[n].cat === etat.filtre;
    const mode = () => etat.mode === 'mosaique' && window.innerWidth <= 900 ? 'planche' : etat.mode;   // la mosaïque demande de la largeur
    // dans la mosaïque, un repère marque le projet qui passe à hauteur de la liste
    const repere = () => {
      if (mosa.hidden) return;
      const y = window.innerHeight * .45;
      let pres = null, d = 1e9;
      blocs.forEach((b) => { if (b.hidden) return; const r = b.getBoundingClientRect(), e = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; if (e < d) { d = e; pres = b; } });
      noms.forEach((a) => a.classList.toggle('ici', !!pres && a.dataset.n === pres.dataset.n));
    };

    function affiche(anime) {
      const maj = () => {
        let nb = 0;
        cartes.concat($$('.row', rows), blocs, noms).forEach((el) => { el.hidden = !garde(el.dataset.n); });
        P.forEach((p) => { if (garde(p.n)) nb++; });
        pics.forEach((el) => { el.style.opacity = garde(el.dataset.n) ? '' : '.18'; });
        planche.hidden = mode() !== 'planche';
        liste.hidden = mode() !== 'liste';
        mosa.hidden = mode() !== 'mosaique';
        repere();
        vide.hidden = nb > 0;
        $('#nb', vueEl).textContent = nb;
        $('#nb-mot', vueEl).textContent = nb > 1 ? 'projets' : 'projet';
        $$('[data-cat]', vueEl).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === etat.filtre)));
        $$('[data-mode]', vueEl).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode())));
        $$('.tri', vueEl).forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.k === etat.cle)); b.dataset.sens = etat.sens; });
        cartes.forEach((el) => el.classList.add('in'));
      };
      if (anime) glisse(cartes.concat($$('.row', rows)), maj); else maj();
    }
    function trie(anime) {
      const k = etat.cle, ordre = P.slice().sort((a, b) => (a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0) * etat.sens || (a.n < b.n ? -1 : 1));
      const maj = () => ordre.forEach((p) => rows.appendChild($('[data-n="' + p.n + '"]', rows)));
      if (anime) glisse($$('.row', rows), maj); else maj();
    }
    vueEl.addEventListener('click', clic);
    function clic(ev) {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.cat) { etat.filtre = b.dataset.cat; affiche(true); }
      else if (b.dataset.mode) { etat.mode = b.dataset.mode; if (A && A.note) A.note('index', etat.mode); affiche(false); const c = { planche: planche, liste: liste, mosaique: mosa }[mode()]; if (c.animate && motionOn()) c.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.1,1)' }); }
      else if (b.dataset.k) { etat.sens = etat.cle === b.dataset.k ? -etat.sens : 1; etat.cle = b.dataset.k; trie(true); affiche(false); }
    }

    // survol : le signe, la carte et la ligne d'un même projet se répondent
    const chaud = (n) => {
      pics.forEach((el) => el.classList.toggle('hot', el.dataset.n === n));
      cartes.forEach((el) => el.classList.toggle('hot', el.dataset.n === n));
      crete.classList.toggle('has-hot', !!n);
    };
    const entre = (ev) => { const el = ev.target.closest && ev.target.closest('[data-n]'); if (el) chaud(el.dataset.n); };
    const sort = (ev) => { const el = ev.target.closest && ev.target.closest('[data-n]'); if (el && !el.contains(ev.relatedTarget)) chaud(''); };
    vueEl.addEventListener('mouseover', entre);
    vueEl.addEventListener('mouseout', sort);
    vueEl.addEventListener('focusin', entre);
    vueEl.addEventListener('focusout', sort);

    // dans la liste, l'image du projet suit le pointeur
    const fin = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    let ax = 0, ay = 0, bx = 0, by = 0, raf = 0, vu = '';
    const suit = () => {
      raf = 0;
      ax += (bx - ax) * .2; ay += (by - ay) * .2;
      apercu.style.transform = 'translate(' + ax.toFixed(1) + 'px,' + ay.toFixed(1) + 'px)';
      if (Math.abs(bx - ax) + Math.abs(by - ay) > .5) raf = requestAnimationFrame(suit);
    };
    const bouge = (ev) => {
      const el = ev.target.closest('.rows .row');
      if (!fin || !el) { apercu.classList.remove('on'); vu = ''; return; }
      const w = apercu.offsetWidth, h = apercu.offsetHeight, r = el.getBoundingClientRect();
      bx = clamp(ev.clientX - w / 2, 12, window.innerWidth - w - 12);
      by = r.bottom + 10 + h < window.innerHeight - 12 ? r.bottom + 10 : r.top - h - 10;   // sous la ligne survolée, qui reste lisible
      if (vu !== el.dataset.n) {
        if (!vu || !motionOn()) { ax = bx; ay = by; }
        vu = el.dataset.n;
        apercu.innerHTML = vue(parN[vu], 'carte', null, true);
      }
      apercu.classList.add('on');
      if (!raf) raf = requestAnimationFrame(suit);
    };
    const cache2 = () => { apercu.classList.remove('on'); vu = ''; };
    liste.addEventListener('mousemove', bouge);
    liste.addEventListener('mouseleave', cache2);

    trie(false);
    affiche(false);
    return { scroll: repere, mesure: repere, quitte() { cache2(); if (raf) cancelAnimationFrame(raf); vueEl.removeEventListener('click', clic); vueEl.removeEventListener('mouseover', entre); vueEl.removeEventListener('mouseout', sort); vueEl.removeEventListener('focusin', entre); vueEl.removeEventListener('focusout', sort); } };
  }

  // déplace en douceur les éléments qu'un tri ou un filtre réordonne
  function glisse(els, change) {
    const avant = new Map(els.map((el) => [el, el.getBoundingClientRect()]));
    change();
    if (!motionOn()) return;
    els.forEach((el) => {
      if (!el.animate) return;
      const a = avant.get(el), b = el.getBoundingClientRect();
      if (!b.width) return;
      if (!a.width) { el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }); return; }
      const dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.7,.1,1)' });
    });
  }

  /* ---------- Page projet ---------- */
  function vProjet(route) {
    const p = parN[route.slice(1)], suiv = recents[(recents.indexOf(p) + 1) % recents.length];
    const gal = ['axo', 'basse', 'masse', 'dos', 'coupe', 'pres'].map((s) => { const v = VUES[s](p), ph = photoDe(p, s); return { s: s, leg: ph ? ph.leg : v.leg + (p.ph && (s === 'masse' || s === 'coupe') ? ', dessin de principe' : ''), ratio: v.o.ratio, plein: ph ? ph.r : v.o.ratio, par: ph ? ph.par : '', trait: !!v.trait }; });
    const noms = Array.from(new Set(gal.map((g) => g.par).filter(Boolean)));
    const fig = (j, cls) => '<figure class="vuef reveal ' + cls + '"><button class="cadre' + (gal[j].trait ? ' trait' : '') + '" type="button" data-i="' + j + '" style="aspect-ratio:' + gal[j].ratio + '" aria-label="Agrandir l’image : ' + gal[j].leg + '">' + vue(p, gal[j].s) + '</button><figcaption class="mono"><span>' + gal[j].leg + '</span><span>' + (j + 1) + ' / ' + gal.length + '</span></figcaption></figure>';
    const dd = (t, v) => '<dt class="mono">' + t + '</dt><dd>' + v + '</dd>';
    vueEl.innerHTML = `
<article class="projet">
<header class="p-tete">
<a class="retour mono" href="#projets">← Projets</a>
<h1 class="p-titre">${p.nom}</h1>
<p class="p-id mono">${X.signe(p.statut)}<span>${p.n}</span><span>${p.cat}</span><span>${p.statut}</span></p>
<p class="p-lieu mono">${p.lieu} (${p.dep}) · ${p.an}</p>
</header>
<figure class="p-une"><button class="cadre" type="button" data-i="0" aria-label="Agrandir l’image : ${gal[0].leg}">${vue(p, 'axo', { ratio: 2 }, true)}</button></figure>
<section class="p-corps">
<dl class="fiche">
${dd('Programme', p.prog)}${dd('Lieu', p.lieu + ' (' + p.dep + ')')}${dd('Surface', m2(p.surf))}${dd('Maîtrise d’ouvrage', p.mo)}${dd('Mission', p.mission)}${dd('Matière', p.matiere)}${dd('Calendrier', p.cal)}${dd('Statut', p.statut)}${noms.length ? dd('Photographies', noms.join(', ') + ' (Unsplash). Images d’illustration, à remplacer par celles de l’agence.') : dd('Images', 'Dessins de principe, à remplacer par les photographies [crédit]')}
</dl>
<div class="p-texte"><p ${enLignes('chapo', p.t[0])}</p><p>${p.t[1]}</p></div>
</section>
<section class="galerie" aria-label="Images du projet">${fig(1, '')}${fig(2, 'g-masse')}${fig(3, 'g-dos')}${fig(4, 'g-coupe')}${fig(5, 'g-pres')}</section>
<div class="p-fin">
<a class="p-suite" href="#p${suiv.n}">
<span class="p-suite-txt"><span class="mono">${X.signe(suiv.statut)}Projet suivant · ${suiv.n}</span><span class="p-suite-nom">${suiv.nom}</span><span class="mono">${suiv.lieu} (${suiv.dep}) · ${suiv.an}</span></span>
<span class="cadre">${vue(suiv, root.dataset.suite === '1' ? 'axo' : 'basse')}</span>
<span class="p-suite-pc mono" aria-hidden="true"><span>Continuer de défiler</span><b>0 %</b></span>
</a>
</div>
</article>`;
    const clic = (ev) => { const b = ev.target.closest('button[data-i]'); if (b) ouvreVisio(p, gal, +b.dataset.i, b); };
    vueEl.addEventListener('click', clic);
    return { quitte() { vueEl.removeEventListener('click', clic); } };
  }

  /* ---------- Visionneuse ---------- */
  const visio = $('.visio'), vImg = $('.visio-img'), vScene = $('.visio-scene');
  let vListe = [], vI = 0, vP = null, vRetour = null;
  function vTaille() {
    if (visio.hidden) return;
    const st = getComputedStyle(vScene), w0 = vScene.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight), h0 = vScene.clientHeight;
    const w = Math.max(40, Math.min(w0, h0 * vListe[vI].plein));
    vImg.style.width = w + 'px';
    vImg.style.height = (w / vListe[vI].plein) + 'px';
  }
  function vMontre(i) {
    vI = (i + vListe.length) % vListe.length;
    const g = vListe[vI];
    vImg.className = 'visio-img' + (g.trait ? ' trait' : '');
    vImg.innerHTML = vue(vP, g.s, null, true);
    $('.visio-leg').textContent = vP.nom + ' · ' + g.leg + (g.par ? ' · photo ' + g.par : '');
    $('.visio-compte').textContent = (vI + 1) + ' / ' + vListe.length;
    vTaille();
    if (motionOn() && vImg.animate) vImg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
  }
  function ouvreVisio(p, liste, i, depuis) {
    vP = p; vListe = liste; vRetour = depuis;
    visio.hidden = false;
    document.body.style.overflow = 'hidden';
    vMontre(i);
    $('.visio-ferme').focus();
  }
  function fermeVisio() {
    if (visio.hidden) return;
    visio.hidden = true;
    document.body.style.overflow = '';
    if (vRetour && document.contains(vRetour)) vRetour.focus();
  }
  $('.visio-ferme').addEventListener('click', fermeVisio);
  $('.visio-prec').addEventListener('click', () => vMontre(vI - 1));
  $('.visio-suiv').addEventListener('click', () => vMontre(vI + 1));
  vScene.addEventListener('click', (ev) => { if (ev.target === vScene) fermeVisio(); });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { if (!visio.hidden) fermeVisio(); else if (!menu.hidden) basculeMenu(false); return; }
    if (visio.hidden) return;
    if (ev.key === 'ArrowLeft') vMontre(vI - 1);
    else if (ev.key === 'ArrowRight') vMontre(vI + 1);
    else if (ev.key === 'Tab') {                              // le focus reste dans la visionneuse
      const b = $$('button', visio), k = b.indexOf(document.activeElement);
      ev.preventDefault();
      b[(k + (ev.shiftKey ? b.length - 1 : 1)) % b.length].focus();
    }
  });

  /* ---------- Agence ---------- */
  function vAgence() {
    const emprunt = (dessin, t, x) => '<div class="emprunt"><svg viewBox="0 0 120 84" aria-hidden="true">' + dessin + '</svg><h3>' + t + '</h3><p>' + x + '</p></div>';
    const principe = (n, t, x) => '<div class="principe"><span class="mono">' + n + '</span><h3>' + t + '</h3><p>' + x + '</p></div>';
    const membre = (n) => '<div class="row"><span>' + n + '</span><span class="nm">[Prénom Nom]</span><span>[Fonction]</span><span>[Depuis ····]</span></div>';
    vueEl.innerHTML = `
<header class="tete">
<h1 class="titre">Agence</h1>
<div class="tete-bas mono"><span>[Ville] · [Année de création]</span><span>Textes provisoires</span></div>
</header>
<section class="manifeste">
<p class="lead reveal-lines">${lignes2('Un volume net, une matière, une lumière. MEROE construit peu de formes et les tient jusqu’au bout.')}</p>
<span class="mono">[Manifeste provisoire, à écrire avec l’agence]</span>
</section>
${bandeMeroe('t-nom', 'Le nom', '[Pourquoi l’agence s’appelle MEROE : à écrire avec elle.]', [
    'Méroé fut la capitale du royaume de Koush, au bord du Nil, dans l’actuel Soudan. Ses pyramides sont petites, nombreuses et raides : environ 70° de pente, contre 52° à Gizeh.',
    'Chacune a sa chapelle, ouverte par un pylône, et finit le plus souvent à plat. Vues ensemble, elles dessinent une ligne de crête.'
  ], 'agence', '<span>Chiffres à sourcer sur le site définitif</span>')}
<section class="emprunts">
<h2 class="mono">Quatre emprunts à Méroé</h2>
${emprunt('<path d="M2 82 30 2 58 82Z" fill="currentColor"/>', 'Le triangle aigu', 'Deux de base pour trois de haut, environ 70° de pente. C’est le signe de chaque projet.')}
${emprunt('<path d="M2 82 21 28 39 28 58 82Z" fill="currentColor"/>', 'Le sommet tronqué', 'Les pyramides de Méroé finissent à plat. Le signe tronqué marque les projets de concours.')}
${emprunt('<path d="M2 82 8 14 34 14 37 82ZM47 82 50 14 76 14 82 82ZM35 34H49V44H35Z" fill="currentColor"/>', 'Le seuil', 'Deux môles et une porte : le pylône. Les images du site entrent par ce cadre aux côtés inclinés.')}
${emprunt('<path d="M2 82 13 50 24 82ZM22 82 42 24 62 82ZM58 82 72 42 86 82ZM82 82 97 38 104 38 119 82Z" fill="currentColor"/>', 'La ligne de crête', 'Des pyramides de tailles différentes sur une même ligne : c’est l’index des projets.')}
</section>
<section class="methode">
<h2 class="mono">Méthode</h2>
${principe('01', 'Peu de matières', 'Une ou deux par projet, choisies près du chantier et laissées apparentes.')}
${principe('02', 'La lumière d’abord', 'Le plan se règle sur le soleil : où il entre, où il s’arrête, quelle ombre il porte.')}
${principe('03', 'Faire durer', 'Des volumes simples, faciles à entretenir, que l’on transforme sans tout défaire.')}
</section>
<section class="equipe">
<div class="sec-tete"><h2 class="mono">Équipe</h2><span class="mono gris">[À compléter par l’agence]</span></div>
<div class="rows mono">${['01', '02', '03', '04'].map(membre).join('')}</div>
</section>
<a class="appel" href="#contact"><span>Un projet à nous confier ?</span><span class="more mono">Nous écrire</span></a>`;
    return {};
  }

  /* ---------- Actualités, contact ---------- */
  function vActus() {
    vueEl.innerHTML = `
<header class="tete">
<h1 class="titre">Actualités</h1>
<div class="tete-bas mono"><span>${D.actus.length} nouvelles · 2026</span><span>Nouvelles fictives, pour la maquette</span></div>
</header>
<section class="journal"><div class="actus">${D.actus.map((a) => actu(a, true)).join('')}</div></section>`;
    return {};
  }
  function vContact() {
    vueEl.innerHTML = `
<header class="tete">
<h1 class="titre">Contact</h1>
<div class="tete-bas mono"><span>[Ville]</span><span>Coordonnées à compléter</span></div>
</header>
<section class="contact">
<div class="c-infos">
<div><h2 class="mono">Écrire</h2><p class="c-gros">[adresse@agence.fr]</p></div>
<div><h2 class="mono">Appeler</h2><p class="c-gros">[01 00 00 00 00]</p></div>
<div><h2 class="mono">Venir</h2><p class="c-gros">[Adresse]<br>[Code postal] [Ville]</p></div>
<div><h2 class="mono">Candidatures</h2><p>[candidatures@agence.fr]</p></div>
</div>
<form class="c-form" novalidate>
<h2 class="mono">Un projet à nous confier ?</h2>
<label class="champ"><span class="mono">Nom</span><input type="text" name="nom" autocomplete="off"></label>
<label class="champ"><span class="mono">Courriel</span><input type="email" name="courriel" autocomplete="off"></label>
<label class="champ"><span class="mono">Votre projet</span><textarea name="message" rows="4"></textarea></label>
<button class="bouton mono" type="submit">Envoyer</button>
</form>
</section>`;
    $('.c-form', vueEl).addEventListener('submit', (ev) => { ev.preventDefault(); dire('Formulaire de démonstration : rien n’est envoyé.'); });
    return {};
  }

  /* ---------- Textes révélés ligne à ligne ---------- */
  function coupeLignes(el) {
    const vis = $('.vis', el), texte = $('.sr', el).textContent.trim();
    vis.textContent = '';
    const mots = texte.split(/[ \n\t]+/).map((w) => { const s = document.createElement('span'); s.textContent = w + ' '; vis.appendChild(s); return s; });
    const ls = [];
    let top = null;
    mots.forEach((s) => { if (top === null || Math.abs(s.offsetTop - top) > 2) { ls.push(''); top = s.offsetTop; } ls[ls.length - 1] += s.textContent; });
    vis.textContent = '';
    // chaque ligne porte son texte dans un second élément : une proposition d'animation le fait monter derrière un cache
    ls.forEach((t, i) => { const l = document.createElement('span'), s = document.createElement('span'); l.className = 'ln'; l.style.setProperty('--i', i); s.textContent = t.trim(); l.appendChild(s); vis.appendChild(l); });
    if (A && A.lignes) A.lignes(el);
  }
  const vu = ('IntersectionObserver' in window) ? new IntersectionObserver((entrees) => {
    entrees.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); vu.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .15 }) : { observe: (el) => el.classList.add('in') };

  /* ---------- Espaces insécables du français : pas de « : » ni de « ? » en début de ligne ---------- */
  const insecable = (t) => t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  function typo(racine) {
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => n.nodeType !== 1 ? NodeFilter.FILTER_ACCEPT : /^(svg|script|style|textarea)$/i.test(n.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP
    });
    let n;
    while ((n = w.nextNode())) { const t = insecable(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
  }

  /* ---------- Messages de maquette ---------- */
  let minuteur = 0;
  function dire(t) {
    toast.textContent = insecable(t);
    toast.classList.add('on');
    clearTimeout(minuteur);
    minuteur = setTimeout(() => toast.classList.remove('on'), 2400);
  }

  /* ---------- Menu des petits écrans ---------- */
  const menu = $('#menu'), boutonMenu = $('.nav-menu');
  $('.menu-crete').innerHTML = P.slice().sort((a, b) => a.an - b.an).map((p, i) => '<span style="--w:' + [58, 84, 110, 46][i % 4] + '">' + X.signe(p.statut) + '</span>').join('');
  function basculeMenu(ouvre) {
    menu.hidden = !ouvre;
    root.classList.toggle('menu-ouvert', ouvre);
    boutonMenu.setAttribute('aria-expanded', String(ouvre));
    boutonMenu.textContent = ouvre ? 'Fermer' : 'Menu';
  }
  boutonMenu.addEventListener('click', () => basculeMenu(menu.hidden));

  /* ---------- Routes ---------- */
  const ROUTES = { accueil: vAccueil, projets: vProjets, agence: vAgence, actualites: vActus, contact: vContact };
  const valide = (h) => (ROUTES[h] || (/^p\d{3}$/.test(h) && parN[h.slice(1)])) ? h : '';
  const lire = () => valide(decodeURIComponent(location.hash.replace(/^#/, ''))) || 'accueil';
  let courante = null, nom = '', visee = '', jeton = 0;
  const memoire = {};

  function montre(route, premier, depuis) {
    const moi = ++jeton;
    visee = route;
    // proposition « en place » : l'image du projet reste à l'écran et rejoint sa place dans la page suivante
    const f = !premier && courante && motionOn() && A && A.fantome ? A.fantome(nom, route, depuis) : null;
    const pose = () => {
      if (moi !== jeton) { if (f) f.annule(); return; }
      if (courante && courante.quitte) courante.quitte();
      if (nom) memoire[nom] = window.scrollY;
      const avant = nom;
      nom = route;
      fermeVisio();
      basculeMenu(false);
      root.classList.toggle('interne', route !== 'accueil');
      root.classList.toggle('sur-projet', /^p\d/.test(route));
      courante = (ROUTES[route] || vProjet)(route) || {};
      typo(vueEl);
      $$('.nav-links a[data-route]').forEach((a) => { if (a.dataset.route === (route[0] === 'p' && route !== 'projets' ? 'projets' : route)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      $$('.reveal-lines', vueEl).forEach(coupeLignes);
      const retour = /^p\d/.test(avant) && (route === 'projets' || route === 'accueil') && memoire[route] != null;
      window.scrollTo(0, retour ? memoire[route] : 0);
      if (courante.mesure) courante.mesure();
      $$('.reveal-lines, .reveal', vueEl).forEach((el) => vu.observe(el));
      vueEl.classList.remove('sort', 'entre', 'entre-place');
      const place = !!(f && f.arrive());
      if (!premier) { void vueEl.offsetWidth; vueEl.classList.add(place ? 'entre-place' : 'entre'); vueEl.focus({ preventScroll: true }); }
      if (A && A.vue) A.vue(route, vueEl);
    };
    if (!premier && motionOn() && courante) { vueEl.classList.add('sort'); setTimeout(pose, 150); } else pose();
  }

  window.addEventListener('hashchange', () => { const r = lire(); if (r !== visee) montre(r); });   // un clic a déjà lancé sa page : l'adresse qui suit ne la relance pas
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    if (a.dataset.soon) { ev.preventDefault(); dire(a.dataset.soon); return; }
    const r = valide(a.getAttribute('href').slice(1));
    if (!r) return;
    ev.preventDefault();
    basculeMenu(false);
    if (r === visee) { if (r === nom) window.scrollTo({ top: 0, behavior: motionOn() ? 'smooth' : 'auto' }); return; }
    va(r, a);
  });
  function va(r, depuis) {
    try { if (location.hash !== '#' + r) location.hash = r; } catch (e) { /* l'adresse reste telle quelle, la page change quand même */ }
    montre(r, false, depuis);
  }

  /* ---------- Mise en route ---------- */
  function regle() {
    const on = motionOn();
    root.classList.toggle('anim', on);
    root.classList.toggle('no-motion', !on);
    toggle.setAttribute('aria-pressed', String(!userOff));
    toggle.textContent = userOff ? 'Animations\u00a0: coupées' : 'Animations\u00a0: activées';
    if (courante && courante.mesure) courante.mesure();
    if (A && A.regle) A.regle(on);
  }
  function dispose() {
    $$('.reveal-lines', vueEl).forEach(coupeLignes);
    const plat = window.innerHeight > 2200;                    // dans un cadre très haut, où rien ne défile, la page se présente à plat
    if (plat !== noScroll) { noScroll = plat; regle(); return; }
    if (courante && courante.mesure) courante.mesure();
  }
  let attente = 0, largeur = window.innerWidth;
  window.addEventListener('resize', () => {
    clearTimeout(attente);
    attente = setTimeout(() => {
      vTaille();
      if (window.innerWidth !== largeur) { largeur = window.innerWidth; dispose(); } else if (courante && courante.mesure) courante.mesure();
    }, 120);
  });
  window.addEventListener('scroll', () => { if (courante && courante.scroll) courante.scroll(); }, { passive: true });
  toggle.addEventListener('click', () => {
    const avant = toggle.getBoundingClientRect().top;
    userOff = !userOff;
    regle();
    window.scrollBy(0, toggle.getBoundingClientRect().top - avant);
    if (courante && courante.scroll) courante.scroll();
  });
  if (mq.addEventListener) mq.addEventListener('change', regle);

  /* ---------- Photographies en noir et blanc, comme la charte, ou en couleur : un bouton du pied de page ---------- */
  const boutonNb = $('#nb-toggle');
  let enNb = true;
  function regleNb() {
    root.classList.toggle('nb', enNb);
    if (!boutonNb) return;
    boutonNb.setAttribute('aria-pressed', String(enNb));
    boutonNb.textContent = enNb ? 'Photos\u00a0: noir et blanc' : 'Photos\u00a0: couleur';
  }
  if (boutonNb) boutonNb.addEventListener('click', () => { enNb = !enNb; regleNb(); });

  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { /* le site replace lui-même le défilement */ }
  noScroll = window.innerHeight > 2200;
  typo(document.body);
  regleNb();
  regle();
  montre(lire(), true);
  vu.observe($('.wordmark'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dispose);
  window.addEventListener('load', dispose);
  // vers la page d'entrée, seulement si le visiteur en vient
  try { $('#retour').hidden = sessionStorage.getItem('meroe-choix') !== '1'; } catch (e) { /* le lien reste caché */ }
  // ce que les propositions d'animations peuvent demander au site
  if (A && A.branche) A.branche({
    motionOn: motionOn,
    va: va,
    dire: dire,
    route: () => nom,
    redessine: () => montre(nom || lire(), true),
    modeIndex: (m) => { etat.mode = m; },
    imageUne: () => vue(parN[D.une], 'axo', null, true)
  });
})();
