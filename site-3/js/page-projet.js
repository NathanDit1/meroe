/* page-projet.js : la fiche d'un projet. Une phrase en très grand, les images bord à bord, la mission sur un mur noir,
   puis le projet suivant, déjà là derrière la page. */
(function () {
  'use strict';
  const { C, $, $$, borne, mele, part, doux, typo, attr, bouge, souris, etat, POSE, GENRE, type, projet, signe, image, couverture, faits, legende, tend, coupe, geant, poseGeant, mesures, cadreMaison, soirs, enRangs, mesureRangs, poseRangs, PAGES } = window.MEROE;
  const suivant = (p) => C.projets[(C.projets.indexOf(p) + 1) % C.projets.length];
  const DIRE = { maisons: 'Un projet de maison ?', logements: 'Un projet de logements ?', public: 'Un lieu à ouvrir au public ?' };

  function page(r) {
    const p = projet(r.id), i = C.projets.indexOf(p), s = suivant(p), m = C.missions[p.mission], fait = /cours|chantier|projet/i.test(p.annee) && m.enCours ? m.enCours : m.fait, calme = !bouge(), par = [...new Set([p.par].concat(p.medias.map((x) => x.par)).filter(Boolean))];
    const grande = p.medias.findIndex((x) => x.src && x.genre !== 'video' && x.r >= 1.3), G = p.medias[grande], nb = p.medias.filter((x) => x.src).length;
    const img = (x, alt) => `<img src="${x.src}" alt="${alt ? attr(x.alt) : ''}" loading="lazy" decoding="async">`, rangs = (x) => (calme ? img(x, 1) : enRangs(img(x)));
    const media = (x, k) => {
      if (k === grande) return ''; const vis = !x.src ? `<div class="reserve"><img src="img/maquettes/attente.webp" alt="" loading="lazy"></div>` : x.genre === 'video' ? `<video src="${x.src}" poster="${x.affiche || ''}" muted loop playsinline preload="none" aria-label="${attr(x.alt)}"></video><button class="pause" type="button">Lire</button>${calme ? '' : '<i class="cache"></i><i class="cache"></i><i class="cache"></i>'}` : `<button class="ouvre" type="button" data-k="${k}" data-dit="Agrandir" aria-label="Agrandir : ${attr(x.leg)}. ${attr(x.alt)}">${rangs(x)}</button>`;
      return `<figure class="media" data-r="${x.r}"><div class="vue">${vis}</div><figcaption><b>${GENRE[x.genre]}</b><span>${typo(x.leg)}</span></figcaption></figure>`;
    };
    return `<article class="fiche"><div class="fiche-page"><header class="couverture" data-ton="blanc">${couverture(p)}<div class="voile"></div>${legende(p, i, 'h1', false)}</header>
<section class="dit" data-ton="page"><p class="accroche geant" aria-label="${attr(p.accroche.replace(/ \/ /g, ' '))}"></p></section>
${G ? `<section class="grande"><div class="cadre" data-dit="Agrandir" data-k="${grande}"><div class="plan">${rangs(G)}</div><div class="voile"></div><div class="grande-leg"><p><b>${GENRE[G.genre]}</b> <span>${typo(G.leg)}</span></p>${nb > 1 ? `<button class="lien ouvre" type="button" data-k="${grande}">Voir les ${nb} images</button>` : ''}</div></div></section>` : ''}
<section class="corps" data-ton="page"><div class="recit">${p.texte.map((t) => `<p>${typo(t)}</p>`).join('')}</div><dl class="faits-fiche"><div><dt>Type</dt><dd><a class="lien" href="#projets/${p.type}">${type(p.type).un}</a></dd></div><div><dt>Lieu</dt><dd>${typo(p.lieu)}</dd></div><div><dt>Surface</dt><dd>${typo(p.surface)}</dd></div><div><dt>Avancement</dt><dd>${typo(p.annee)}</dd></div><div><dt>${par.length ? 'Photos' : 'Images'}</dt><dd>${par.length ? par.join(', ') : typo('Images 3D faites pour cette maquette')}</dd></div></dl></section>
<section class="mission-mur" data-ton="pied"><ul class="metiers-mur">${C.poles.map((q, k) => `<li class="${m.rangs[k] ? 'oui' : 'non'}"><span class="mot-mur">${q.nom}${m.rangs[k] ? `<i aria-hidden="true">${q.nom}</i>` : '<span class="invisible"> : hors mission</span>'}</span></li>`).join('')}</ul>
<div class="mission-texte"><h2>${signe(m.rangs)} <span>${/^Mission/.test(m.nom) ? m.nom : typo('Mission : ' + m.nom.charAt(0).toLowerCase() + m.nom.slice(1))}</span></h2><p>${typo(fait)}</p><p class="et-vous">${typo(DIRE[p.type] || 'Un projet ?')} <a class="lien" href="#confier/${p.type}">Parlons-en</a></p></div></section>
<section class="medias" data-ton="page" aria-label="Images du projet">${p.medias.map(media).join('')}</section></div>
<section class="${calme ? 'couverture' : 'suite'}" data-dit="Voir le projet"${calme ? ' data-ton="blanc"' : ''}>${couverture(s, true)}<div class="voile"></div><div class="legende"><p class="suite-dit">Projet suivant</p><h2 class="nom"><span><a href="#projet/${s.id}">${typo(s.nom)}</a></span></h2>${faits(s)}</div></section></article>`;
  }

  function vie(vue, r, aller) {
    const p = projet(r.id), s = suivant(p), calme = !bouge(), feuille = $('.fiche-page', vue), acc = $('.accroche', vue), grande = $('.grande', vue), plan = grande && $('.plan', grande), gLeg = grande && $('.grande-leg', grande), mots = $$('.mot-mur', vue), mur = $('.medias', vue), figs = $$('.media', vue), suite = $('.suite', vue), dit = $('.suite-dit', vue), leg = suite && $('.legende', suite);
    let V = 1, H = 1, fin = 1, lignes = [], gh = 0, parti = false, touche = 0, rangs = []; const defile = () => { touche = performance.now(); }; addEventListener('scroll', defile, { passive: true });
    // vidéos : elles jouent quand on les voit
    function joue(v, oui) { const b = v.parentNode.querySelector('.pause'); if (oui) { const q = v.play(); if (q) q.then(() => { b.textContent = 'Pause'; }).catch(() => { b.textContent = 'Lire'; }); } else { v.pause(); b.textContent = 'Lire'; } }
    const oeil = 'IntersectionObserver' in window ? new IntersectionObserver((l) => l.forEach((e) => { const f = e.target, v = $('video', f); if (e.isIntersecting) f.classList.add('vu'); if (v && !v._arret) { if (e.isIntersecting && bouge()) joue(v, true); else if (!e.isIntersecting) joue(v, false); } }), { threshold: .22 }) : null;
    figs.forEach((f) => { if (oeil) oeil.observe(f); else f.classList.add('vu'); const v = $('video', f); if (v) $('.pause', f).addEventListener('click', () => { const oui = v.paused; v._arret = !oui; joue(v, oui); }); });
    vue.addEventListener('click', clic); function clic(e) { const b = e.target.closest('.ouvre, .grande .cadre'); if (b) { visionneuse(p, +b.dataset.k); return; } const q = e.target.closest('.suite'); if (q && !e.target.closest('a')) aller('projet/' + s.id); }

    // range les images par lignes bord à bord : la meilleure répartition est celle qui recadre le moins
    function murs(W) {
      $$('.rangee', mur).forEach((x) => { while (x.firstChild) mur.insertBefore(x.firstChild, x); x.remove(); }); const n = figs.length, g = 8, tel = W <= 760; if (!n) return; const R = figs.map((f) => +f.dataset.r), pose = (a, b, h) => { const d = document.createElement('div'), S = R.slice(a, b).reduce((x, y) => x + y, 0); d.className = 'rangee'; mur.insertBefore(d, figs[a]); for (let k = a; k < b; k++) { const f = figs[k], v = $('.vue', f); d.appendChild(f); f.style.width = (W - g * (b - a - 1)) * R[k] / S + 'px'; v.style.height = h + 'px'; if ($('.bande', v)) mesureRangs(v, h); } };
      if (tel) { figs.forEach((f, k) => pose(k, k + 1, Math.round(W / R[k]))); return; }
      const best = Array(n + 1).fill(1e9), de = [], ht = []; best[0] = 0;
      for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) { const S = R.slice(i, j).reduce((x, y) => x + y, 0), nat = (W - g * (j - i - 1)) / S, h = borne(nat, 260, H * .95), c = best[i] + Math.pow(Math.log(nat / (H * .8)), 2) + 3 * Math.pow(Math.max(nat / h, h / nat) - 1, 2); if (c < best[j]) { best[j] = c; de[j] = i; ht[j] = Math.round(h); } }
      const L = []; for (let j = n; j > 0; j = de[j]) L.unshift([de[j], j, ht[j]]); L.forEach((q) => pose(...q));
    }
    function mesure() {
      const M = mesures(), L = M.W - 2 * M.m; H = M.H; soirs(vue); const t = p.accroche, n = M.tel ? Math.max(3, Math.round(t.length / 15)) : t.includes(' / ') ? 0 : Math.max(2, Math.round(t.length / 28));
      acc.innerHTML = geant(t, n); poseGeant(acc, L, H * (M.tel ? .56 : .74), { pas: .86, max: 1.7 }); lignes = $$('.ligne', acc);
      if (plan) { V = $('.cadre', grande).offsetHeight; if (!calme) mesureRangs(plan, V); }
      const K = cadreMaison(), F = Math.min(K.F, M.tel ? 1e4 : H * .235); mots.forEach((el) => { el.style.cssText = ''; tend(el, F, L); const i = $('i', el); if (i) i.style.letterSpacing = 'inherit'; });
      murs(M.W); const haut = (e) => e.getBoundingClientRect().top + window.scrollY; lignes = lignes.map((el) => ({ el, s: el.firstElementChild, y: haut(el), h: el.offsetHeight })); gh = grande ? haut(grande) : 0;
      rangs = $$('.media .vue', vue).filter((v) => $('.bande', v)).map((v) => ({ v, y: haut(v), h: v.offsetHeight })); mots.forEach((el) => { el._y = haut(el.parentNode); el._h = el.parentNode.offsetHeight; }); V = suite ? suite.offsetHeight : V; fin = haut(feuille) + feuille.offsetHeight;
    }
    const pousse = (el, x) => { if (el._x === x) return; el._x = x; el.style.transform = `translate3d(${x}%,0,0)`; el.style.visibility = Math.abs(x) >= 104 ? 'hidden' : 'visible'; };
    function tic(t) {
      if (calme || parti) return; const y = window.scrollY, bas = y + H;
      // la phrase : une ligne vient de gauche, la suivante de droite
      lignes.forEach((l, k) => { if (l.y > bas + 40 || l.y + l.h < y - 40) return; pousse(l.s, (k % 2 ? 1 : -1) * (1 - doux(part((bas - l.y) / H, .02, .5))) * 104); });
      if (grande && bas > gh && y < gh + grande.offsetHeight) { const q = part((bas - gh) / H, .1, .98); poseRangs(plan, .001 + .999 * q, 44); gLeg.classList.toggle('la', q > .86); gLeg.classList.toggle('part', y > gh + grande.offsetHeight - H * .3); }
      mots.forEach((el, k) => { if (el._y > bas || el._y + el._h < y) return; const v = (bas - el._y) / H; pousse(el, (k % 2 ? 1 : -1) * (1 - doux(part(v, 0, .42))) * 104); const i = $('i', el); if (i) { const c = 100 * (1 - doux(part(v, .3, .72))); if (i._c !== c) { i._c = c; i.style.clipPath = `inset(-12% ${c}% -30% -2%)`; } } });
      rangs.forEach((q) => { if (q.y > bas || q.y + q.h < y) return; poseRangs(q.v, .001 + .999 * part((bas - q.y) / H, .04, .62), 22); });
      if (!suite) return; const q = (y - (fin - H)) / V; suite.style.visibility = q > -.2 ? 'visible' : 'hidden'; if (q < 0) return;
      const im = suite.firstElementChild, dy = (1 - borne(q)) * 9; if (suite._d !== dy) { suite._d = dy; im.style.translate = `0 ${dy}%`; } leg.classList.toggle('la', q > .2); dit.classList.toggle('la', q > .2 && q < .93);
      if (q >= .994 && (souris.matches || t - touche > 140)) { parti = true; aller('projet/' + s.id, { net: true }); }
    }
    return { mesure, tic, retour: () => fin - H * 1.5, ton: (y) => (suite && y > fin ? 'blanc' : grande && y >= gh && y < gh + grande.offsetHeight ? (calme || y > gh + H * .02 && window.scrollY > gh - H * .1 ? 'blanc' : 'noir') : null), fin() { removeEventListener('scroll', defile); vue.removeEventListener('click', clic); if (oeil) oeil.disconnect(); } };
  }

  /* ---------- Une image en grand ---------- */
  function visionneuse(p, k) {
    const L = p.medias.map((m, i) => i).filter((i) => p.medias[i].src), d = document.createElement('dialog'); d.className = 'visionneuse'; d.setAttribute('aria-label', 'Images du projet ' + p.nom); let n = L.indexOf(k), vieux = null;
    d.innerHTML = `<i class="lisiere"></i><figure></figure><p aria-live="polite"></p><button class="ferme" type="button">Fermer</button>${L.length > 1 ? '<button class="avant" type="button">Précédente</button><button class="apres" type="button">Suivante</button>' : ''}`;
    const fig = $('figure', d), montre = (sens) => { const m = p.medias[L[n]], el = document.createElement(m.genre === 'video' ? 'video' : 'img'); if (m.genre === 'video') { el.controls = true; el.loop = true; el.muted = true; el.playsInline = true; el.poster = m.affiche || ''; } el.src = m.src; el.alt = typo(m.alt || ''); fig.appendChild(el); $('p', d).textContent = GENRE[m.genre] + (m.leg ? '. ' + typo(m.leg) + '.' : '') + (m.par ? ' © ' + m.par : ''); if (sens && bouge()) { const o = { duration: 560, easing: POSE, fill: 'both' }; el.animate([{ transform: `translateX(${sens * 101}%)` }, { transform: 'none' }], o); const v = vieux; if (v) v.animate([{ transform: 'none' }, { transform: `translateX(${-sens * 101}%)` }], o).finished.then(() => v.remove(), () => v.remove()); } else if (vieux) vieux.remove(); vieux = el; };
    const tourne = (s) => { n = (n + s + L.length) % L.length; montre(s); }; montre(0); d.tabIndex = -1; d.autofocus = true; document.body.appendChild(d); d.showModal(); d.focus(); etat.photos = true;
    d.addEventListener('click', (e) => { if (e.target.closest('.avant')) tourne(-1); else if (e.target.closest('.apres')) tourne(1); else if (e.target.closest('.ferme') || e.target === fig || e.target === d) d.close(); });
    d.addEventListener('keydown', (e) => { if (L.length > 1 && e.key === 'ArrowRight') tourne(1); if (L.length > 1 && e.key === 'ArrowLeft') tourne(-1); });
    let x0 = null; d.addEventListener('pointerdown', (e) => { x0 = e.pointerType === 'mouse' ? null : e.clientX; }); d.addEventListener('pointerup', (e) => { if (x0 != null && L.length > 1 && Math.abs(e.clientX - x0) > 46) tourne(e.clientX < x0 ? 1 : -1); x0 = null; }); d.addEventListener('close', () => { etat.photos = false; d.remove(); });
  }
  PAGES.projet = [page, vie, ''];
})();
