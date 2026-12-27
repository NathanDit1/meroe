/* anim.js : propositions d'animations de la maquette MEROE.
   Chargé avant site.js. Il pose sur <html> les réglages que lisent anim.css et site.js, puis ajoute
   le panneau « Animations », les trois entrées, le défilement amorti, l'image qui reste en place
   d'une page à l'autre, les effets liés au défilement et l'étiquette du curseur.
   Trois propositions s'inspirent de cinq sites de référence ; tout le code est écrit pour MEROE. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lisse = (t) => t * t * (3 - 2 * t);
  const propre = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const MODES = ['planche', 'liste', 'mosaique'];

  /* ---------- Les réglages, et les trois propositions qui les assemblent ---------- */
  const REGLAGES = [
    { k: 'entree', t: 'Entrée', v: ['Aucune', 'Compteur', 'Logotype', 'Tuile'] },
    { k: 'titres', t: 'Titres, menu', v: ['Actuels', 'Géants'] },
    { k: 'textes', t: 'Textes', v: ['Lignes', 'Masque', 'Mots'] },
    { k: 'mur', t: 'Accueil', v: ['Mur', 'Légende fixe', 'Panneaux'], ou: 'accueil', mot: 'À voir sur l’accueil, à la section Projets.' },
    { k: 'index', t: 'Index', v: ['Planche', 'Liste', 'Mosaïque'], ou: 'projets', mot: 'À voir sur la page Projets.' },
    { k: 'ouvre', t: 'Ouverture', v: ['Fondu', 'En place'], mot: 'À voir en ouvrant un projet depuis son image.' },
    { k: 'suite', t: 'Projet suivant', v: ['Lien', 'Défilement'], ou: 'p', mot: 'À voir en bas d’une page projet.' },
    { k: 'defile', t: 'Défilement', v: ['Natif', 'Amorti'], mot: 'À sentir à la molette ou au pavé tactile.' },
    { k: 'curseur', t: 'Curseur', v: ['Normal', 'Étiquette'], mot: 'À voir en survolant une image de projet.' }
  ];
  const PROPS = [
    { nom: 'Actuelle', titre: 'Les animations d’origine', src: 'La maquette telle qu’elle était.', r: { entree: 0, titres: 0, textes: 0, mur: 0, index: 0, ouvre: 0, suite: 0, defile: 0, curseur: 0 } },
    { nom: '1', titre: 'Compteur et grands titres', src: 'D’après kononenkogroup.com et gregorylalle.com.', r: { entree: 1, titres: 1, textes: 1, mur: 0, index: 2, ouvre: 1, suite: 0, defile: 1, curseur: 0 } },
    { nom: '2', titre: 'Logotype et légende fixe', src: 'D’après pda.archi et studiopaack.fr.', r: { entree: 2, titres: 0, textes: 2, mur: 1, index: 0, ouvre: 0, suite: 0, defile: 1, curseur: 0 } },
    { nom: '3', titre: 'Panneaux et projet en place', src: 'D’après thomasmonavon.com.', r: { entree: 3, titres: 0, textes: 1, mur: 2, index: 0, ouvre: 1, suite: 1, defile: 1, curseur: 1 } }
  ];
  const REDESSINE = { titres: 1, textes: 1, mur: 1, index: 1, suite: 1 };   // ces réglages changent le contenu de la page

  const R = Object.assign({}, PROPS[1].r);
  try {
    const vieux = JSON.parse(localStorage.getItem('meroe-anim') || 'null');
    if (vieux && typeof vieux === 'object') REGLAGES.forEach((g) => { const v = vieux[g.k]; if (Number.isInteger(v) && v >= 0 && v < g.v.length) R[g.k] = v; });
  } catch (e) { /* sans mémoire, la proposition 1 s'affiche */ }
  const garde = () => { try { localStorage.setItem('meroe-anim', JSON.stringify(R)); } catch (e) { /* le réglage vaut alors pour la visite */ } };
  const pose = () => REGLAGES.forEach((g) => { root.dataset[g.k] = R[g.k]; });
  pose();

  let api = null, vueEl = null;
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bouge = () => api ? api.motionOn() : !(calme.matches || window.innerHeight > 2200);

  /* ---------- Entrées ---------- */
  let eEl = null, eFils = [], eRaf = 0;
  const plus = (ms, f) => { eFils.push(setTimeout(f, ms)); };
  function eFin() {
    eFils.forEach(clearTimeout);
    eFils = [];
    if (eRaf) cancelAnimationFrame(eRaf);
    eRaf = 0;
    if (eEl && eEl.parentNode) eEl.parentNode.removeChild(eEl);
    eEl = null;
    delete root.dataset.joue;
  }
  // l'écran d'entrée couvre la page dès qu'il est demandé ; la suite se joue quand la page est prête
  function couvre() {
    eFin();
    eEl = document.createElement('div');
    eEl.className = 'entree e' + R.entree;
    eEl.setAttribute('aria-hidden', 'true');
    eEl.innerHTML = '<i class="e-fond"></i>';
    document.body.appendChild(eEl);
    root.dataset.joue = R.entree;
    plus(9000, eFin);                                          // quoi qu'il arrive, la page finit par se montrer
  }
  // fait avancer f de 0 à 1 ; un minuteur garantit l'arrivée même si l'onglet est en arrière-plan
  function anime(duree, f) {
    const t0 = performance.now();
    let fini = false;
    const pas = (t) => {
      if (fini || !eEl) return;
      const p = clamp((t - t0) / duree, 0, 1);
      f(p);
      if (p < 1) eRaf = requestAnimationFrame(pas); else { fini = true; eRaf = 0; }
    };
    eRaf = requestAnimationFrame(pas);
    plus(duree + 120, () => { if (!fini) { fini = true; f(1); } });
  }
  // l'allure d'un chargement : un départ vif, un palier, puis la fin
  const charge = (p) => p < .5 ? .62 * lisse(p / .5) : p < .68 ? .62 + .07 * (p - .5) / .18 : .69 + .31 * lisse((p - .68) / .32);

  function joue() {
    if (!eEl) return;
    const v = R.entree;
    let parti = false;
    const go = () => { if (parti || !eEl) return; parti = true; (v === 1 ? entree1 : v === 2 ? entree2 : entree3)(); };
    // les caractères une fois arrivés, le nom de l'accueil est à sa place : les entrées 2 et 3 s'y accordent
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(go, 40));
    plus(1200, go);
  }

  /* 1 : le compte et la ligne */
  function entree1() {
    eEl.insertAdjacentHTML('beforeend', '<i class="e-ligne"></i><span class="e-compte"></span><span class="e-mention mono">MEROE · Agence d’architecture</span>');
    const compte = $('.e-compte', eEl), ligne = $('.e-ligne', eEl);
    let vu = -1;
    anime(1700, (p) => {
      const e = charge(p), n = Math.round(e * 100);
      ligne.style.transform = 'scaleX(' + e.toFixed(4) + ')';
      if (n !== vu) { vu = n; compte.innerHTML = String(n).split('').map((c) => '<span class="e-ch">' + c + '</span>').join(''); }
    });
    plus(2050, () => { delete root.dataset.joue; if (eEl) eEl.classList.add('sort'); });   // le rideau monte, la page s'anime dessous
    plus(3100, eFin);
  }

  /* 2 : le logotype. Un triangle de 2 sur 3 (le signe des projets) se trace, puis devient le O. */
  function traceSigne() {
    const W = 698, H = 722, ep = 59.5, cx = W / 2, cy = H / 2, rx = cx - ep / 2, ry = cy - ep / 2;
    const bas = H - ep / 2, haut = 94, demi = (bas - haut) / 3;                    // base = 2/3 de la hauteur
    const tri = [[cx, haut], [cx + demi, bas], [cx - demi, bas]];
    const cote = [0, 1, 2].map((k) => Math.hypot(tri[(k + 1) % 3][0] - tri[k][0], tri[(k + 1) % 3][1] - tri[k][1]));
    const tour = cote[0] + cote[1] + cote[2];
    const surTri = (u) => {
      let d = u * tour;
      for (let k = 0; k < 3; k++) {
        if (d <= cote[k] || k === 2) { const a = tri[k], b = tri[(k + 1) % 3], t = clamp(d / cote[k], 0, 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
        d -= cote[k];
      }
      return tri[0];
    };
    const surO = (u) => [cx + rx * Math.sin(u * 2 * Math.PI), cy - ry * Math.cos(u * 2 * Math.PI)];
    // des points réguliers le long du tour, plus les deux angles de la base pour qu'ils restent vifs
    const us = [];
    for (let i = 0; i < 96; i++) us.push(i / 96);
    us.push(cote[0] / tour, (cote[0] + cote[1]) / tour);
    us.sort((a, b) => a - b);
    const A0 = us.map(surTri), B0 = us.map(surO);
    return (m) => 'M' + A0.map((a, i) => (a[0] + (B0[i][0] - a[0]) * m).toFixed(1) + ' ' + (a[1] + (B0[i][1] - a[1]) * m).toFixed(1)).join('L') + 'Z';
  }
  function entree2() {
    const nomEl = window.scrollY < 4 ? $('.hero .name', vueEl || document) : null;
    eEl.insertAdjacentHTML('beforeend', '<div class="name e-nom"><span class="e-l"><span>M</span></span><span class="e-l"><span>E</span></span><span class="e-l"><span>R</span></span><span class="o e-o"><svg viewBox="0 0 698 722" focusable="false"><path/></svg></span><span class="e-l"><span>E</span></span></div>');
    const logo = $('.e-nom', eEl), trait = $('path', logo), chemin = traceSigne();
    if (nomEl) {                                               // sur l'accueil, le logotype se pose exactement sur le nom
      const r = nomEl.getBoundingClientRect();
      logo.style.left = r.left + 'px';
      logo.style.top = r.top + 'px';
      logo.style.setProperty('--fs', getComputedStyle(nomEl).fontSize);
      nomEl.classList.add('pose');
    } else logo.classList.add('centre');
    trait.setAttribute('d', chemin(0));
    let long = 2200;
    try { long = trait.getTotalLength() || long; } catch (e) { /* la longueur approchée suffit */ }
    trait.style.strokeDasharray = long + ' ' + long;
    trait.style.strokeDashoffset = long;
    void trait.getBoundingClientRect();
    trait.style.transition = 'stroke-dashoffset .85s cubic-bezier(.6,0,.3,1)';
    trait.style.strokeDashoffset = '0';
    plus(800, () => { trait.style.transition = ''; trait.style.strokeDasharray = 'none'; anime(950, (p) => trait.setAttribute('d', chemin(lisse(p)))); });
    plus(950, () => { if (eEl) eEl.classList.add('leve'); });
    plus(2400, () => { delete root.dataset.joue; if (eEl) eEl.classList.add(nomEl ? 'clair' : 'part'); });   // le fond s'efface, le nom reste
    plus(3150, eFin);
  }

  /* 3 : l'image et son pourcentage, puis l'image va se loger dans le O */
  function entree3() {
    const o = window.scrollY < 4 ? $('.hero .o', vueEl || document) : null;
    const W = window.innerWidth, H = window.innerHeight, w = Math.round(Math.min(W * .24, H * .3, 320)), h = Math.round(w * 1.25);
    const x0 = (W - w) / 2, y0 = (H - h) / 2 - 12;
    eEl.insertAdjacentHTML('beforeend', '<div class="cadre e-tuile">' + (api ? api.imageUne() : '') + '</div><span class="e-pc mono">0\u00a0%</span>');
    const tuile = $('.e-tuile', eEl), pc = $('.e-pc', eEl);
    Object.assign(tuile.style, { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: h + 'px' });
    pc.style.top = (y0 + h - 26) + 'px';
    let vu = -1;
    anime(1650, (p) => {
      const e = charge(p), n = Math.round(e * 100);
      tuile.style.setProperty('--p', e.toFixed(4));
      pc.style.top = (y0 + h * (1 - e) - 26).toFixed(1) + 'px';   // le compte suit le bord de l'image qui se découvre
      if (n !== vu) { vu = n; pc.textContent = n + '\u00a0%'; }
    });
    plus(1800, () => { pc.style.transition = 'top .6s cubic-bezier(.2,.7,.1,1)'; pc.style.top = '22px'; });   // le compte monte en haut de l'écran
    plus(2250, () => {
      if (!eEl) return;
      delete root.dataset.joue;
      if (!o || !tuile.animate) { eEl.classList.add('part'); return; }
      eEl.classList.add('clair');
      const r = o.getBoundingClientRect(), b = parseFloat(getComputedStyle(o).borderTopWidth) || 0;
      tuile.animate([
        { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: h + 'px', borderRadius: '0%' },
        { left: (r.left + b) + 'px', top: (r.top + b) + 'px', width: (r.width - 2 * b) + 'px', height: (r.height - 2 * b) + 'px', borderRadius: '50%' }
      ], { duration: 950, easing: 'cubic-bezier(.62,.02,.12,1)', fill: 'forwards' });
      plus(980, () => { [tuile, pc].forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' })); });
    });
    plus(3560, eFin);
  }

  /* ---------- Défilement amorti : la molette donne une cible, la page la rejoint ---------- */
  let dActif = false, dCible = 0, dPos = 0, dPose = 0, dRaf = 0, dDernier = 0;
  function arreteAmorti() { if (dRaf) cancelAnimationFrame(dRaf); dRaf = 0; dDernier = 0; }
  function dPas(t) {
    if (Math.abs(window.scrollY - dPose) > 3) { arreteAmorti(); return; }   // le clavier, la barre ou un lien ont repris la main
    const dt = Math.min(64, dDernier ? t - dDernier : 16.7);
    dDernier = t;
    dPos += (dCible - dPos) * (1 - Math.exp(-dt / 125));
    if (Math.abs(dCible - dPos) < .4) dPos = dCible;
    window.scrollTo(0, dPos);
    dPose = window.scrollY;
    if (dPos !== dCible) dRaf = requestAnimationFrame(dPas); else arreteAmorti();
  }
  function roue(ev) {
    if (!dActif || ev.ctrlKey || ev.metaKey || ev.defaultPrevented || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
    if (document.body.style.overflow === 'hidden' || root.classList.contains('menu-ouvert')) return;
    if (ev.target && ev.target.closest && ev.target.closest('.reglage,.menu,.visio,textarea,select')) return;
    ev.preventDefault();
    const d = ev.deltaY * (ev.deltaMode === 1 ? 34 : ev.deltaMode === 2 ? window.innerHeight : 1);
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (!dRaf) { dPos = dCible = dPose = window.scrollY; }
    dCible = clamp(dCible + d, 0, max);
    if (!dRaf && dCible !== dPos) dRaf = requestAnimationFrame(dPas);
  }

  /* ---------- Étiquette du curseur ---------- */
  const fin = window.matchMedia('(hover:hover) and (pointer:fine)');
  let cEl = null, cActif = false, cx = 0, cy = 0, bx = 0, by = 0, cRaf = 0, cMot = '';
  function cSuit() {
    cRaf = 0;
    cx += (bx - cx) * .22; cy += (by - cy) * .22;
    if (cEl) cEl.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)';
    if (cMot && Math.abs(bx - cx) + Math.abs(by - cy) > .5) cRaf = requestAnimationFrame(cSuit);
  }
  function etiquette(mot) {
    if (mot === cMot) return;
    if (mot && !cEl) { cEl = document.createElement('div'); cEl.className = 'curseur mono'; cEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(cEl); }
    if (!cMot && mot) { cx = bx; cy = by; }
    cMot = mot;
    if (!cEl) return;
    if (mot) cEl.textContent = mot;
    cEl.classList.toggle('on', !!mot);
    if (mot && !cRaf) cRaf = requestAnimationFrame(cSuit);
  }
  function pointeur(ev) {
    if (!cActif) return;
    bx = ev.clientX + 16; by = ev.clientY + 18;
    const t = ev.target && ev.target.closest ? ev.target.closest('a[href^="#p"],button.cadre[data-i]') : null;
    let mot = '';
    if (t && t.tagName === 'BUTTON') mot = 'Agrandir';
    else if (t && /^#p\d/.test(t.getAttribute('href')) && t.querySelector('.cadre')) mot = t.classList.contains('p-suite') ? 'Projet suivant' : 'Voir le projet';
    etiquette(mot);
    if (mot && !cRaf) cRaf = requestAnimationFrame(cSuit);
  }
  function regleOutils() {
    const on = bouge();
    dActif = on && R.defile === 1;
    if (!dActif) arreteAmorti();
    cActif = on && R.curseur === 1 && fin.matches;
    if (!cActif) etiquette('');
  }

  /* ---------- Effets liés au défilement : mots, panneaux, projet suivant ---------- */
  let sale = true, paras = [], pans = [], finEl = null, finLien = null, finPc = null, parti = false, rafD = 0;
  function releve() {
    sale = false;
    const c = vueEl || document;
    paras = R.textes === 2 ? $$('.reveal-lines', c).map((el) => ({ el: el, mots: $$('.mot', el) })).filter((p) => p.mots.length) : [];
    pans = R.mur === 2 ? $$('.pan', c) : [];
    finEl = R.suite === 1 ? $('.p-fin', c) : null;
    finLien = finEl ? $('.p-suite', finEl) : null;
    finPc = finEl ? $('.p-suite-pc b', finEl) : null;
  }
  function calcule() {
    rafD = 0;
    if (sale) releve();
    const on = bouge(), vh = window.innerHeight;
    paras.forEach((p) => {
      const r = p.el.getBoundingClientRect(), n = p.mots.length;
      const q = clamp((vh * .88 - r.top) / (r.height + vh * .38), 0, 1);
      p.mots.forEach((m, i) => { m.style.opacity = on ? (.14 + .86 * clamp((q * (n + 4) - i) / 4, 0, 1)).toFixed(3) : ''; });
    });
    pans.forEach((el, i) => {
      const q = on ? clamp(el.getBoundingClientRect().top / vh, 0, 1) : 0;
      el.style.setProperty('--q', q.toFixed(4));
      if (i) pans[i - 1].style.setProperty('--c', (1 - q).toFixed(4));
    });
    if (finEl && finLien) {
      const r = finEl.getBoundingClientRect(), q = on ? clamp(-r.top / Math.max(1, r.height - vh), 0, 1) : 0;
      finLien.style.setProperty('--p', q.toFixed(4));
      if (finPc) finPc.textContent = Math.round(q * 100) + '\u00a0%';
      if (on && q >= .995 && !parti && api) { parti = true; api.va(finLien.getAttribute('href').slice(1), finLien); }   // arrivé au bout : le projet suivant s'ouvre
    }
  }
  const auDefilement = () => { if (!rafD) rafD = requestAnimationFrame(calcule); };

  // ce qui se révèle en entrant dans l'écran
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .1 }) : { observe: (el) => el.classList.add('in') };

  /* ---------- Titres géants : chaque lettre monte derrière un cache ---------- */
  function grandsTitres(c) {
    if (R.titres !== 1) return;
    const car = (t, i) => '<span class="car" aria-hidden="true" style="--i:' + i + '"><span>' + propre(t) + '</span></span>';
    $$('.titre', c).forEach((h) => {
      const t = h.textContent.trim();
      h.setAttribute('aria-label', t);
      h.style.setProperty('--n', t.length + 1);
      h.innerHTML = Array.from(t + ',').map(car).join('');
    });
    $$('.p-titre', c).forEach((h) => {
      const t = h.textContent.trim();
      h.setAttribute('aria-label', t);
      h.innerHTML = t.split(' ').map(car).join(' ');
    });
    $$('.sec-tete h2', c).forEach((h) => {
      const t = h.textContent.trim();
      h.setAttribute('aria-label', t);
      h.classList.add('a-rev');
      h.innerHTML = car(t + ',', 0);
      io.observe(h);
    });
  }

  /* ---------- Ce que site.js appelle ---------- */
  // après chaque page posée
  function vue(route, el) {
    vueEl = el;
    arreteAmorti();
    etiquette('');
    parti = false;
    sale = true;
    grandsTitres(el);
    calcule();
  }
  // après chaque découpe d'un texte en lignes : pour la proposition « mots », chaque ligne se découpe en mots
  function lignes(el) {
    if (R.textes !== 2) return;
    $$('.ln > span', el).forEach((s) => {
      const mots = s.textContent.split(' ');
      s.textContent = '';
      mots.forEach((m, i) => {
        const w = document.createElement('span');
        w.className = 'mot';
        w.textContent = m;
        s.appendChild(w);
        if (i < mots.length - 1) s.appendChild(document.createTextNode(' '));
      });
    });
    sale = true;
    auDefilement();
  }
  // avant un changement de page : l'image qui doit rester à l'écran est doublée par un calque
  let gVif = null;                                             // le calque en vol : la page suivante le retire s'il traîne encore
  function fantome(avant, route, depuis) {
    if (gVif) gVif();
    if (R.ouvre !== 1) return null;
    const vh = window.innerHeight, versProjet = /^p\d/.test(route), deProjet = /^p\d/.test(avant || '');
    let src = null;
    if (versProjet && depuis && depuis.querySelectorAll) {
      let aire = 0;                                            // le plus grand cadre du lien cliqué
      $$('.cadre', depuis).forEach((c) => { const b = c.getBoundingClientRect(); if (b.width * b.height > aire) { aire = b.width * b.height; src = c; } });
    } else if (!versProjet && deProjet) src = $('.p-une .cadre', vueEl || document);
    const im = src ? src.querySelector('img,svg') : null;
    if (!im) return null;
    const r = src.getBoundingClientRect();
    if (r.width < 8 || r.bottom < 40 || r.top > vh - 40) return null;
    const g = document.createElement('div');
    g.className = 'cadre fantome' + (src.classList.contains('trait') ? ' trait' : '');
    g.setAttribute('aria-hidden', 'true');
    g.appendChild(im.cloneNode(true));
    if (!g.animate) return null;
    const coupe = getComputedStyle(src).clipPath, fenetre = /^inset\(/.test(coupe) ? coupe : '';   // une image vue par une fenêtre garde sa fenêtre au départ
    if (fenetre) g.style.clipPath = fenetre;
    const cadre = (b) => ({ left: (b.left + window.scrollX) + 'px', top: (b.top + window.scrollY) + 'px', width: b.width + 'px', height: b.height + 'px' });
    Object.assign(g.style, cadre(r));
    document.body.appendChild(g);
    let cible = null, garde2 = 0;
    const ote = () => {
      clearTimeout(garde2);
      if (cible) cible.style.visibility = '';
      if (g.parentNode) g.parentNode.removeChild(g);
      if (gVif === ote) gVif = null;
    };
    gVif = ote;
    garde2 = setTimeout(ote, 2600);                            // onglet en arrière-plan, animation sans fin : le calque part quand même
    const fond = () => { const a = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out', fill: 'forwards' }); a.onfinish = ote; a.oncancel = ote; };
    return {
      annule: ote,
      // la nouvelle page est posée : le calque rejoint l'image qui l'attend, puis s'efface
      arrive() {
        if (versProjet) cible = $('.p-une .cadre', vueEl || document);
        else {                                                 // de retour sur une liste : la plus grande image visible de ce projet
          let aire = 0;
          $$('a[href="#' + avant + '"] .cadre', vueEl || document).forEach((c) => {
            const b = c.getBoundingClientRect();
            if (b.width > 8 && b.bottom > 60 && b.top < vh - 60 && b.width * b.height > aire) { aire = b.width * b.height; cible = c; }
          });
        }
        const b = cible ? cible.getBoundingClientRect() : null;
        if (!b || b.width < 8 || b.bottom < 0 || b.top > vh) { cible = null; fond(); return false; }
        const de = cadre(r), vers = cadre(b);
        if (fenetre) { de.clipPath = fenetre; vers.clipPath = 'inset(0%)'; }
        Object.assign(g.style, de);
        cible.style.visibility = 'hidden';
        const a = g.animate([de, vers], { duration: 920, easing: 'cubic-bezier(.62,.02,.12,1)', fill: 'forwards' });
        const pret = () => { if (cible) cible.style.visibility = ''; if (g.parentNode) fond(); };
        a.onfinish = pret;
        a.oncancel = pret;
        return true;
      }
    };
  }
  // quand le mouvement est coupé ou rendu
  function regle(on) {
    if (!on) eFin();
    regleOutils();
    sale = true;
    auDefilement();
    majPanneau();
  }
  // quand la page Projets change elle-même d'affichage
  function note(k, v) {
    if (k !== 'index') return;
    R.index = Math.max(0, MODES.indexOf(v));
    pose(); garde(); majPanneau();
  }

  /* ---------- Panneau ---------- */
  let pan = null;
  const propActive = () => PROPS.findIndex((p) => REGLAGES.every((g) => p.r[g.k] === R[g.k]));
  function majPanneau() {
    if (!pan) return;
    const i = propActive(), p = PROPS[i];
    $$('[data-prop]', pan).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.prop === i)));
    $$('[data-k]', pan).forEach((b) => b.setAttribute('aria-pressed', String(R[b.dataset.k] === +b.dataset.v)));
    $('.rg-etat', pan).textContent = i < 0 ? 'À la carte' : i ? 'Variante ' + i : 'Actuelle';
    $('.rg-titre', pan).textContent = p ? p.titre : 'Réglage à la carte';
    $('.rg-src', pan).textContent = !bouge() ? 'Les animations sont coupées : les variantes restent immobiles.' : p ? p.src : 'Un mélange des variantes.';
  }
  function panneau() {
    pan = document.createElement('aside');
    pan.className = 'reglage' + (window.innerWidth < 900 ? ' plie' : '');
    pan.setAttribute('aria-label', 'Réglage des animations de la maquette');
    pan.innerHTML = '<button class="rg-tete" type="button" aria-expanded="true"><span>Animations</span><span class="rg-etat"></span></button>'
      + '<div class="rg-corps">'
      + '<div class="rg-props" role="group" aria-label="Variantes">' + PROPS.map((p, i) => '<button type="button" data-prop="' + i + '"' + (i ? ' aria-label="Variante ' + i + '"' : '') + '>' + p.nom + '</button>').join('') + '</div>'
      + '<p class="rg-titre"></p><p class="rg-src"></p>'
      + '<button class="rg-rejoue" type="button">Rejouer l’entrée</button>'
      + '<details class="rg-carte"><summary>Régler à la carte</summary>'
      + REGLAGES.map((g) => '<div class="rg-ligne" role="group" aria-label="' + g.t + '"><span>' + g.t + '</span><span class="rg-choix">' + g.v.map((t, i) => '<button type="button" data-k="' + g.k + '" data-v="' + i + '">' + t + '</button>').join('') + '</span></div>').join('')
      + '</details>'
      + '<p class="rg-note">Outil de maquette, absent du site final.</p>'
      + '</div>';
    document.body.appendChild(pan);
    $('.rg-tete', pan).setAttribute('aria-expanded', String(!pan.classList.contains('plie')));
    pan.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.classList.contains('rg-tete')) { b.setAttribute('aria-expanded', String(!pan.classList.toggle('plie'))); return; }
      if (b.classList.contains('rg-rejoue')) { applique(''); return; }
      if (b.dataset.prop) { Object.assign(R, PROPS[+b.dataset.prop].r); applique(''); return; }
      if (b.dataset.k) { R[b.dataset.k] = +b.dataset.v; applique(b.dataset.k); }
    });
    majPanneau();
  }
  // un réglage change : la page se redessine si son contenu en dépend ; une proposition entière rejoue l'entrée
  function applique(k) {
    pose(); garde(); majPanneau(); regleOutils();
    if (!api) return;
    api.modeIndex(MODES[R.index]);
    const y = window.scrollY, tout = !k || k === 'entree', g = REGLAGES.filter((x) => x.k === k)[0];
    eFin();
    if (tout && R.entree && bouge()) couvre();
    if (tout || REDESSINE[k]) api.redessine();
    if (tout) { window.scrollTo(0, 0); joue(); return; }
    if (k === 'mur' && $('.choix')) window.scrollTo(0, $('.choix').getBoundingClientRect().top + window.scrollY - 70);
    else if (REDESSINE[k]) window.scrollTo(0, y);
    const r = api.route() || '';
    if (g && g.mot && (!g.ou || (g.ou === 'p' ? !/^p\d/.test(r) : g.ou !== r))) api.dire(g.mot);
  }

  function branche(a) {
    api = a;
    panneau();
    window.addEventListener('scroll', auDefilement, { passive: true });
    window.addEventListener('resize', auDefilement);
    window.addEventListener('wheel', roue, { passive: false });
    document.addEventListener('mousemove', pointeur, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => etiquette(''));
    regleOutils();
    if (eEl && !bouge()) eFin();
    joue();
    auDefilement();
  }

  window.MEROE_ANIM = { get mode() { return MODES[R.index]; }, branche: branche, vue: vue, lignes: lignes, fantome: fantome, regle: regle, note: note };
  if (R.entree && bouge()) couvre();
  setTimeout(() => { if (!api) eFin(); }, 4000);              // si le site ne démarre pas, l'écran d'entrée se retire
})();
