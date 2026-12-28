/* anim.js : propositions d'animations de la maquette MEROE.
   Chargé avant site.js. Il pose sur <html> les réglages que lisent anim.css et site.js, puis ajoute
   le panneau « Animations », les entrées, le défilement amorti, l'image qui reste en place
   d'une page à l'autre, les effets liés au défilement et l'étiquette du curseur.
   Trois propositions s'inspirent de cinq sites de référence ; tout le code est écrit pour MEROE.
   L'entrée principale, le logo et les chantiers, est dans logo.js. */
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
    { k: 'entree', t: 'Entrée', v: ['Aucune', 'Logo et chantiers', 'Compteur'] },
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
    { nom: 'Sobre', titre: 'Le logo déjà en place', src: 'Sans entrée, avec les effets les plus discrets.', r: { entree: 0, titres: 0, textes: 0, mur: 0, index: 0, ouvre: 0, suite: 0, defile: 0, curseur: 0 } },
    { nom: '1', titre: 'Logo et grands titres', src: 'Entrée d’après mersi-architecture.com et 9to5studio.it, le reste d’après kononenkogroup.com et gregorylalle.com.', r: { entree: 1, titres: 1, textes: 1, mur: 0, index: 2, ouvre: 1, suite: 0, defile: 1, curseur: 0 } },
    { nom: '2', titre: 'Logo et légende fixe', src: 'La même entrée, le reste d’après pda.archi et studiopaack.fr.', r: { entree: 1, titres: 0, textes: 2, mur: 1, index: 0, ouvre: 1, suite: 0, defile: 1, curseur: 0 } },
    { nom: '3', titre: 'Panneaux et projet en place', src: 'La même entrée, le reste d’après thomasmonavon.com.', r: { entree: 1, titres: 0, textes: 1, mur: 2, index: 0, ouvre: 1, suite: 1, defile: 1, curseur: 1 } }
  ];
  const REDESSINE = { titres: 1, textes: 1, mur: 1, index: 1, suite: 1 };   // ces réglages changent le contenu de la page

  const R = Object.assign({}, PROPS[1].r);
  try {
    const vieux = JSON.parse(localStorage.getItem('meroe-anim-2') || 'null');
    if (vieux && typeof vieux === 'object') REGLAGES.forEach((g) => { const v = vieux[g.k]; if (Number.isInteger(v) && v >= 0 && v < g.v.length) R[g.k] = v; });
  } catch (e) { /* sans mémoire, la proposition 1 s'affiche */ }
  const garde = () => { try { localStorage.setItem('meroe-anim-2', JSON.stringify(R)); } catch (e) { /* le réglage vaut alors pour la visite */ } };
  const pose = () => REGLAGES.forEach((g) => { root.dataset[g.k] = R[g.k]; });
  pose();

  let api = null, vueEl = null;
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  const bouge = () => api ? api.motionOn() : !(calme.matches || window.innerHeight > 2200);

  /* ---------- Entrées ---------- */
  let eEl = null, eEnCours = false, eFils = [], eRaf = 0;
  const plus = (ms, f) => { eFils.push(setTimeout(f, ms)); };
  // l'accueil joue l'entrée dans son propre premier écran ; les autres pages la voient par-dessus, en plus court
  const surAccueil = () => (api ? api.route() === 'accueil' : /^#?(accueil)?$/.test(location.hash)) && window.scrollY < 4;
  function eFin() {
    eFils.forEach(clearTimeout);
    eFils = [];
    if (eRaf) cancelAnimationFrame(eRaf);
    eRaf = 0;
    if (eEl && eEl.parentNode) eEl.parentNode.removeChild(eEl);
    eEl = null;
    eEnCours = false;
    delete root.dataset.joue;
  }
  // l'entrée est annoncée dès qu'elle est demandée ; elle se joue quand la page est prête
  function couvre() {
    eFin();
    eEnCours = true;
    root.dataset.joue = R.entree;
    plus(11000, eFin);                                         // quoi qu'il arrive, la page finit par se montrer
    if (R.entree === 1 && surAccueil()) return;
    eEl = document.createElement('div');
    eEl.className = 'entree e' + R.entree;
    eEl.setAttribute('aria-hidden', 'true');
    eEl.innerHTML = '<i class="e-fond"></i>';
    document.body.appendChild(eEl);
  }
  // un clic, une touche, un geste de défilement : le visiteur est pressé, l'entrée s'efface
  function presse(ev) {
    if (!eEnCours || (ev.target && ev.target.closest && ev.target.closest('.reglage'))) return;
    if (eEl) eFin(); else if (api) api.saute();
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
    if (!eEnCours) return;
    if (!eEl) { if (!api.entree(eFin)) eFin(); return; }       // l'accueil : logo.js prend la main
    let parti = false;
    const go = () => { if (parti || !eEl) return; parti = true; (R.entree === 1 ? entreeLogo : entreeCompte)(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(go, 40));
    plus(1200, go);
  }

  /* Le logo, en court : les trois assises se posent, le nom monte, l'écran se lève */
  function entreeLogo() {
    eEl.insertAdjacentHTML('beforeend', '<div class="e-logo">' + window.MEROE_LOGO.signe() + '<p><span>' + window.MEROE_LOGO.nom + '</span></p></div>');
    plus(1500, () => { delete root.dataset.joue; if (eEl) eEl.classList.add('sort'); });
    plus(2500, eFin);
  }

  /* Le compte et la ligne */
  function entreeCompte() {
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
    if (!dActif || eEnCours && eEl || ev.ctrlKey || ev.metaKey || ev.defaultPrevented || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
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
    // une image vue par une fenêtre garde sa fenêtre au départ : une découpe droite, ou l'assise du logo
    const fenetreDe = (el) => { const c = getComputedStyle(el).clipPath; return /^(inset|polygon)\(/.test(c) ? c : ''; };
    const PLEIN = { i: 'inset(0%)', p: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }, fenetre = fenetreDe(src);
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
        const place = fenetre ? '' : fenetreDe(cible);
        if (fenetre) { de.clipPath = fenetre; vers.clipPath = PLEIN[fenetre[0]]; }
        else if (place) { de.clipPath = PLEIN[place[0]]; vers.clipPath = place; }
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
    $('.rg-etat', pan).textContent = i < 0 ? 'À la carte' : i ? 'Variante ' + i : 'Sobre';
    $('.rg-rejoue', pan).hidden = !R.entree || !bouge();         // rien à rejouer
    $('.rg-titre', pan).textContent = p ? p.titre : 'Réglage à la carte';
    $('.rg-src', pan).textContent = !bouge() ? 'Les animations sont coupées : les variantes restent immobiles.' : p ? p.src : 'Un mélange des variantes.';
  }
  function panneau() {
    pan = document.createElement('aside');
    pan.className = 'reglage plie';                            // replié : le logo et les projets d'abord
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
    ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach((t) => window.addEventListener(t, presse, { passive: true, capture: true }));
    document.addEventListener('mousemove', pointeur, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => etiquette(''));
    regleOutils();
    if (eEnCours && !bouge()) eFin();
    joue();
    auDefilement();
  }

  window.MEROE_ANIM = { get mode() { return MODES[R.index]; }, branche: branche, vue: vue, lignes: lignes, fantome: fantome, regle: regle, note: note };
  if (R.entree && bouge()) couvre();
  setTimeout(() => { if (!api) eFin(); }, 4000);              // si le site ne démarre pas, l'écran d'entrée se retire
})();
