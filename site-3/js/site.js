/* site.js : passe d'une page à l'autre, tient l'en-tête et le pied, et donne le rythme (une seule horloge pour tout le site). */
(function () {
  'use strict';
  const { C, R, $, $$, borne, typo, bouge, etat, garde, lu, attend, souris, sobre, POSE, type, projet, signe, rangee, police, mesures, sonde, fond, glisse, saute, gele, amorti, PAGES, table } = window.MEROE, A = C.agence;
  document.body.insertAdjacentHTML('beforeend', '<div class="bord haut"></div><div class="bord bas"></div><div class="bord bas jour"></div>');
  const vue = $('#vue'), tete = $('.tete'), pied = $('.pied'), etiq = $('.etiquette'), rideau = $('.passage'), rangs = $$('.passage i'), memoire = {}; let ici = null, vie = null, basse = null, voulu = null, enCours = 0, sections = [], textes = [], images = []; const doigt = matchMedia('(hover: none) and (pointer: coarse)');

  /* ---------- Navigation ---------- */
  function lire() {
    const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (a === 'projet' && projet(b)) return { page: 'projet', id: b, cle: 'projet/' + b };
    if (a === 'projets') return { page: 'projets', type: type(b) ? b : '', cle: 'projets' };
    return a === 'agence' || a === 'confier' ? { page: a, type: a === 'confier' && type(b) ? b : '', cle: a } : { page: 'accueil', cle: 'accueil' };
  }
  function aller(h, o) { voulu = o || {}; if (location.hash === '#' + h) change(); else location.hash = h; }
  function marque() { $$('.tete a[data-route]').forEach((a) => { const la = a.dataset.route === ici.page || (a.dataset.route === 'projets' && ici.page === 'projet'); if (la) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); document.title = (ici.page === 'projet' ? projet(ici.id).nom + ', ' : ici.page === 'accueil' ? '' : PAGES[ici.page][2] + ', ') + 'MEROE, proposition 3'; }
  function mesureTout() {
    if (vie && vie.mesure) vie.mesure(); if (basse) basse.mesure();
    sections = $$('[data-ton]', document).filter((s) => s !== tete).map((s) => { const r = s.getBoundingClientRect(); return { h: r.top + window.scrollY, b: r.bottom + window.scrollY, t: s.dataset.ton }; });
    images = $$('.defile, .couverture, .grande, .lieu', vue).map((s) => ({ b: s.getBoundingClientRect().bottom + window.scrollY, v: ($('.cadre', s) || s).offsetHeight }));
    textes = $$('.defile .legende, .couverture .legende, .lieu-texte', vue).map((el) => { const d = el.closest('.defile, .lieu'); return { el, o: -1, y: d ? d.getBoundingClientRect().bottom + window.scrollY - el.parentNode.offsetHeight + el.offsetTop : el.closest('.couverture').offsetTop + el.offsetTop }; });
  }
  function monte(r, y) {
    if (vie && vie.fin) vie.fin(); ici = r; R.dataset.page = r.page; const P = PAGES[r.page], bas = r.page === 'projets' || r.page === 'agence' || (r.page === 'projet' && !bouge()); vue.innerHTML = P[0](r); $('.pied-scene').innerHTML = bas ? table.html(false) : '';
    vie = P[1](vue, r, aller); basse = bas ? table.vie($('.pied-scene .table'), false) : null; if (basse) setTimeout(basse.ouvre, 1200); marque(); etiq.classList.remove('la'); saute(0); mesureTout(); saute(y || 0); const t = performance.now(); if (vie.tic) vie.tic(t, 16);
  }
  async function change() {
    const r = lire(), o = voulu || {}, histoire = !voulu; voulu = null;
    if (ici && ici.page === 'projets' && r.page === 'projets') { ici = r; vie.filtre(r.type); marque(); return; }
    // au retour, on se replace avant l'annonce du projet suivant, sinon elle repartirait aussitôt
    if (ici) memoire[ici.cle] = vie.retour ? Math.min(window.scrollY, vie.retour()) : window.scrollY;
    const y = histoire && memoire[r.cle] ? memoire[r.cle] : 0, moi = ++enCours, pret = () => { const im = $('.couverture img, .strate img', vue); return Promise.race([im && im.decode ? im.decode().catch(() => 0) : attend(60), attend(700)]); };
    if (!ici || !bouge() || o.net) { monte(r, y); if (o.net) gele(); if (!o.net && ici && enCours > 1) vue.focus({ preventScroll: true }); return; }
    // une bande de la page Projets s'ouvre jusqu'à devenir la première image du projet
    if (o.ouvre) { const ferme = await o.ouvre(); if (moi !== enCours) { ferme(); return; } monte(r, 0); gele(); vue.focus({ preventScroll: true }); await pret(); requestAnimationFrame(() => requestAnimationFrame(ferme)); return; }
    rideau.style.visibility = 'visible'; const joue = (de, vers, d) => Promise.all(rangs.map((el, k) => el.animate([{ transform: `translateX(${(k % 2 ? 1 : -1) * de}%)` }, { transform: `translateX(${(k % 2 ? 1 : -1) * vers}%)` }], { duration: d, delay: (2 - k) * 70, easing: POSE, fill: 'both' }).finished));
    await joue(101, 0, 430); if (moi !== enCours) return; monte(r, y); await pret(); if (moi !== enCours) return;
    vue.focus({ preventScroll: true }); await joue(0, -101, 560); if (moi === enCours) rideau.style.visibility = 'hidden';
  }
  addEventListener('hashchange', change);
  addEventListener('meroe-mesure', () => { if (ici) mesureTout(); });
  // une image arrivée en retard peut pousser la page : on remesure
  let tard = 0; vue.addEventListener('load', () => { clearTimeout(tard); tard = setTimeout(() => { if (ici && !bouge()) mesureTout(); }, 120); }, true);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; const h = a.getAttribute('href') || '';
    if (a.classList.contains('evite')) { e.preventDefault(); vue.focus(); return; }
    if (a.hasAttribute('data-provisoire')) { e.preventDefault(); return; }
    if (h[0] !== '#') return; e.preventDefault();
    if (location.hash === h || (h === '#accueil' && ici.page === 'accueil')) { glisse(0, 380); return; }
    const ouvre = vie && vie.ouverture && vie.ouverture(a);
    aller(h.slice(1), ouvre ? { ouvre } : a.classList.contains('voir') && a.closest('.defile') ? { net: true } : {});
  });

  /* ---------- Souris : étiquette et léger mouvement des maquettes ---------- */
  let ex = 0, ey = 0, sx = 0, sy = 0, tx = 0, ty = 0; addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; sx = e.clientX; sy = e.clientY; tx = sx / innerWidth * 2 - 1; ty = sy / innerHeight * 2 - 1; const d = e.target.closest && e.target.closest('[data-dit]'), l = d && d.dataset.dit && !e.target.closest('.legende a, button') ? d.dataset.dit : ''; if (l && etiq.textContent !== l) etiq.textContent = l; if (l && !etiq.classList.contains('la')) { ex = sx; ey = sy; } etiq.classList.toggle('la', !!l && souris.matches); }, { passive: true });
  R.addEventListener('mouseleave', () => { etiq.classList.remove('la'); tx = ty = 0; });

  /* ---------- En-tête et pied ---------- */
  $('.enseigne').innerHTML = A.logo ? `<img class="sur-clair" src="${A.logo}" alt=""><img class="sur-sombre${A.logoBlanc ? '' : ' inverse'}" src="${A.logoBlanc || A.logo}" alt="">` : `${signe([1, 1, 1])}<span>${A.nom} <small>${A.activite}</small></span>`; $('.enseigne').setAttribute('aria-label', `${A.nom} ${A.activite}, accueil`);
  pied.innerHTML = `<div class="pied-scene"></div><div class="pied-fin"><div class="pied-colonnes"><div><h2>Nous joindre</h2><p>${A.telephone}</p><p>${A.email}</p></div><div><h2>L’agence</h2><p>${A.adresse}</p><p>${A.secteur}</p></div><nav aria-label="Pied de page"><h2>Le site</h2><a href="#projets">Projets</a><a href="#agence">Agence</a><a href="#confier">Confier un projet</a></nav><div class="pied-expertise"><h2>${C.expertise.nom}</h2><p>${typo(C.expertise.texte)}</p><p>${table.lienExpertise}</p></div></div>
<div class="pied-bas"><p>${typo('Maquette, proposition 3. Les projets et les textes sont fictifs. Les photos, sous licence Unsplash, montrent des bâtiments réels sans lien avec l’agence ; les images 3D ont été faites pour cette maquette.')}</p><p>${typo(A.mentions)}</p><div><button class="lien" id="calme" type="button" aria-pressed="false">Couper les animations</button><a class="lien" id="retour" href="../index.html" hidden>Voir les autres propositions</a></div></div></div>`;
  $('#retour').hidden = lu('meroe-choix') !== '1';
  function regleCalme() { R.classList.toggle('calme', !bouge()); $('#calme').setAttribute('aria-pressed', String(etat.coupe)); $('#calme').hidden = sobre.matches; }
  $('#calme').addEventListener('click', () => { etat.coupe = !etat.coupe; garde('meroe3-calme', etat.coupe ? '1' : '0'); regleCalme(); monte(ici, 0); saute(fond()); });
  if (sobre.addEventListener) sobre.addEventListener('change', () => { regleCalme(); monte(ici, 0); });

  /* ---------- Horloge ---------- */
  let avant = 0; const noirFin = $('.pied-fin');
  function tic(t) {
    const vrai = avant ? t - avant : 16.7, dt = Math.min(64, vrai); avant = t; amorti(dt); const lent = 1 - Math.exp(-dt / 260); etat.mx += (tx - etat.mx) * lent; etat.my += (ty - etat.my) * lent; if (Math.abs(tx - etat.mx) < .002) etat.mx = tx; if (Math.abs(ty - etat.my) < .002) etat.my = ty;
    if (vie && vie.tic) vie.tic(t, dt); if (basse) basse.tic(t, dt);
    const h = window.scrollY, T = tete.offsetHeight, y = h + T / 2, bas0 = noirFin.getBoundingClientRect().top + h; let n = (etat.photos && 'blanc') || (vie && vie.impose && vie.impose()) || (basse && basse.ton(y));
    if (!n) { if (pied.offsetHeight && y > bas0) n = 'pied'; else if (sections.some((q) => q.t === 'page' && h + T > q.h + 1 && h < q.b - 1)) n = 'page'; else { n = vie && vie.ton && vie.ton(y); if (!n) { const s = sections.find((q) => y >= q.h && y < q.b); n = s ? s.t : 'page'; } } }
    if (tete.dataset.ton !== n) { tete.dataset.ton = n; const nuit = n === 'blanc' || n === 'pied'; R.classList.toggle('sombre', nuit); $('meta[name=theme-color]').content = nuit ? '#000000' : '#ffffff'; }   // le téléphone teinte ses barres de la même couleur
    const im = n === 'blanc' && !etat.photos && images.find((q) => h > q.b - q.v + 24 && h < q.b), om = !!im, co = im ? Math.max(0, Math.round(T + 56 - im.b + h)) : 0; if (tete._o !== om) { tete._o = om; tete.classList.toggle('ombre', om); } if (im && tete._c !== co) { tete._c = co; tete.style.setProperty('--coupe', co + 'px'); }   // l'ombre s'arrête au bord de l'image
    if (doigt.matches) { const b = h + innerHeight - 3; let k = etat.photos ? 'blanc' : pied.offsetHeight && b > bas0 ? 'pied' : (basse && basse.ton(b)) || (vie && vie.ton && vie.ton(b)); if (!k) { const s = sections.find((q) => b >= q.h && b < q.b); k = s ? s.t : 'page'; } R.classList.toggle('bas-sombre', k === 'blanc' || k === 'pied'); }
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
