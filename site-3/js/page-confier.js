/* page-confier.js : une conversation en trois temps, avec des mots simples. La maquette, à côté, suit les réponses :
   un dessin pour une idée, des murs quand il y a des plans. À l'envoi, la nuit tombe et les fenêtres s'allument. */
(function () {
  'use strict';
  const { C, $, $$, borne, mele, typo, attr, bouge, etat, souris, POSE, signe, poseGeant, mesures, atelier, camera, saute, glisse, attend, R, PAGES } = window.MEROE, A = C.agence;
  // les réponses possibles : ce qu'on lit, la maquette qui s'y rapporte, et le type de projet du site
  const QUOI = [['Une maison', 'maison', 'maisons'], ['Un agrandissement', 'agrandir', ''], ['Des logements', 'logements', 'logements'], ['Un lieu ouvert au public', 'lieu', 'public'], ['Autre chose', 'autre', '']];
  const OU = ['Une idée', 'Un terrain ou un bâtiment', 'Des plans', 'Un permis accordé', 'Un chantier à lancer'];
  const memo = { quoi: -1, ou: -1, etape: 0, champs: {} };          // gardé si la personne va voir une autre page puis revient

  function page() {
    const vif = atelier.possible(), liste = (l, q) => `<div class="geant reponses" data-q="${q}">${l.map((x, k) => `<button type="button" class="ligne" data-k="${k}"><span>${typo(x)}</span></button>`).join('')}</div>`;
    const champ = (n, t, o) => `<div class="champ ${o.c || ''}"><label for="f-${n}">${typo(t)}</label>${o.long ? `<textarea id="f-${n}" name="${n}" rows="1"></textarea>` : `<input id="f-${n}" name="${n}" ${o.a || ''}>`}${o.s ? `<small>${typo(o.s)}</small>` : ''}${o.e ? `<p class="erreur" id="e-${n}" hidden>${typo(o.e)}</p>` : ''}</div>`;
    return `<section class="confier"><form novalidate autocomplete="on">
<div class="fil"><span class="fil-signe"></span><h1>Confier un projet</h1><p class="choisis"></p></div>
<div class="etape" role="group" aria-labelledby="q-0" hidden><h2 id="q-0" tabindex="-1">${typo('Quel est votre projet ?')}</h2>${liste(QUOI.map((x) => x[0]), 'quoi')}</div>
<div class="etape" role="group" aria-labelledby="q-1" hidden><h2 id="q-1" tabindex="-1">${typo('Où en êtes-vous ?')}</h2>${liste(OU, 'ou')}</div>
<div class="etape etape-joindre" role="group" aria-labelledby="q-2" hidden><div class="geant recap"></div><h2 id="q-2" tabindex="-1">${typo('Comment vous joindre ?')}</h2><div class="champs">${champ('nom', 'Votre nom', { a: 'autocomplete="name" aria-required="true"', e: 'Il manque votre nom.' })}${champ('joindre', 'Votre téléphone ou votre e-mail', { a: 'aria-required="true"', s: 'Pour vous répondre, et rien d’autre.', e: 'Il manque un téléphone ou un e-mail pour vous répondre.' })}${champ('commune', 'La commune (facultatif)', { a: 'autocomplete="address-level2"' })}${champ('recit', 'Quelques mots sur le projet (facultatif)', { long: 1 })}</div><button class="bouton" type="submit">Envoyer ma demande</button></div>
<div class="etape etape-merci" role="group" aria-labelledby="q-3" hidden><h2 class="geant" id="q-3" tabindex="-1"><span class="ligne"><span>Merci.</span></span></h2><div class="reponse"></div><p><button class="lien" type="button" id="encore">Recommencer</button></p></div>
<p class="appeler">${typo('Pas besoin de plans ni de termes techniques. Vous préférez appeler ?')} <span>${A.telephone}</span></p></form>
${vif ? '<div class="scene3d"></div>' : '<img class="confier-image" alt="" hidden>'}</section>
<section class="ensuite" data-ton="pied"><h2>Et ensuite</h2><ol>${['Nous vous répondons sous ' + A.reponse + '.', 'Nous parlons de votre projet et de votre budget.', 'Nous vous disons quelle mission vous convient : le permis, les travaux ou les deux.'].map((t) => `<li>${typo(t).split(' ').map((m) => `<span>${m}</span>`).join(' ')}</li>`).join('')}</ol></section>
<section class="autres" data-ton="pied"><div><h2>Presse</h2><p>${A.presse}</p></div><div><h2>Candidatures</h2><p>${A.candidatures}</p></div></section>`;
  }

  /* ---------- Ce que montre la maquette ----------
     Couches : 0 base, 1 étage, 2 sommet, 3 terrain, arbres et passants, 4 toit de l'aile, 5 charpente, 6 ombre au sol, 7 murs de l'aile.
     Pour chaque réponse : les pièces posées, puis celles qui ne sont que dessinées. */
  const RIEN = [0, 0, 0, 0, 0, 0, 0, 0], TOUT = [1, 1, 1, 1, 1, 0, 1, 1], DESSIN = [1, 1, 1, 0, 1, 0, 0, 1], TERRAIN = [0, 0, 0, 1, 0, 0, 1, 0], MAISON = [1, 1, 1, 1, 0, 0, 1, 0], AILE = [0, 0, 0, 0, 1, 0, 0, 1];
  function cible(q, o) {
    if (q === 'agrandir') return o < 0 ? [TOUT, AILE] : [[RIEN, DESSIN], [MAISON, RIEN], [MAISON, AILE], [[1, 1, 1, 1, 0, 0, 1, 1], [0, 0, 0, 0, 1, 0, 0, 0]], [TOUT, RIEN]][o];
    if (q === 'autre') { const d = [1, 1, 1, 0, 0, 0, 0, 0]; return o < 0 ? [TERRAIN, RIEN] : [[RIEN, d], [TERRAIN, d], [[1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 1, 0, 0, 0, 0, 0]], [[1, 0, 0, 1, 0, 1, 1, 0], [0, 1, 1, 0, 0, 0, 0, 0]], [MAISON, RIEN]][o]; }
    return o < 0 ? [TOUT, RIEN] : [[RIEN, DESSIN], [TERRAIN, DESSIN], [[1, 0, 0, 1, 0, 0, 1, 1], [0, 1, 1, 0, 1, 0, 0, 0]], q === 'maison' ? [[1, 0, 0, 1, 0, 1, 1, 1], [0, 1, 1, 0, 1, 0, 0, 0]] : [[1, 1, 0, 1, 1, 0, 1, 1], [0, 0, 1, 0, 0, 0, 0, 0]], [TOUT, RIEN]][o];
  }

  function vie(vue, r) {
    const sec = $('.confier', vue), f = $('form', sec), boite = $('.scene3d', sec), photo = $('.confier-image', sec), etapes = $$('.etape', sec), choisis = $('.choisis', sec), filSigne = $('.fil-signe', sec), recap = $('.recap', sec), rep = $('.reponse', sec), appeler = $('.appeler', sec), mots = $$('.ensuite li span', vue), vif = !!boite;
    if (r.type) { const k = QUOI.findIndex((x) => x[2] === r.type); if (k >= 0 && k !== memo.quoi) { memo.quoi = k; memo.ou = -1; } memo.etape = Math.max(1, memo.etape); }
    if (memo.etape > 2) memo.etape = 0;
    let S, n = memo.etape, essai = -1, nuit = 0, lampe = 0, envoye = false, vu = '', cam = null, occupe = false;
    for (const k in memo.champs) if (f.elements[k]) f.elements[k].value = memo.champs[k];
    const actif = () => { const q = n === 0 && essai >= 0 ? essai : memo.quoi >= 0 ? memo.quoi : 0, o = n === 0 ? -1 : envoye ? 4 : n === 1 ? (essai >= 0 ? essai : Math.max(0, memo.ou)) : memo.ou; return { q: QUOI[q][1], o }; };

    /* --- Le texte --- */
    const larg = () => (S.tel ? S.W - 2 * S.m : Math.round(S.W * .485 - S.m));
    function pose() {
      const e = etapes[n], L = larg(), haut = e.getBoundingClientRect().top - sec.getBoundingClientRect().top, g = $('.reponses', e);
      if (g) poseGeant(g, L, S.tel ? S.H * .37 : S.H - haut - $('h2', e).offsetHeight - 22 - appeler.offsetHeight - 58, { pas: S.tel ? .93 : .85, max: 2.6 });
      if (n === 2) poseGeant(recap, L, S.H * (S.tel ? .15 : .2), { pas: .84, max: 2.6 });
      if (n === 3) poseGeant($('.geant', e), L, S.H * (S.tel ? .2 : .27), { pas: .82, max: 2.6 });
    }
    const rappel = () => `<button type="button" class="lien" data-vers="0" aria-label="Modifier votre réponse : ${attr(QUOI[memo.quoi][0])}">${typo(QUOI[memo.quoi][0])}</button>`;
    function marque() {
      $$('.reponses', sec).forEach((g) => { const v = memo[g.dataset.q]; g.classList.toggle('choisi', v >= 0); $$('button', g).forEach((b, k) => b.setAttribute('aria-pressed', String(k === v))); });
      choisis.innerHTML = n === 1 && memo.quoi >= 0 ? rappel() : '';
      recap.innerHTML = [memo.quoi >= 0 && [0, QUOI[memo.quoi][0]], memo.ou >= 0 && [1, OU[memo.ou]]].filter(Boolean).map(([k, t]) => `<button type="button" class="ligne" data-vers="${k}" data-dit="Modifier" aria-label="Modifier votre réponse : ${attr(t)}"><span>${typo(t)}</span></button>`).join('');
      filSigne.innerHTML = signe([envoye ? 1 : 0, n > 1 ? 1 : 0, n > 0 ? 1 : 0]); sec.dataset.etape = n; appeler.hidden = n > 1;
      if (photo) { const q = actif().q, src = envoye ? 'nuit' : { maison: 'maison', agrandir: 'maison', logements: 'logements', lieu: 'lieu' }[q]; photo.hidden = !src; if (src) photo.src = `img/maquettes/${src}.webp`; }
    }
    // d'une question à l'autre : les réponses partent par la gauche, les suivantes arrivent par la droite ; en revenant, l'inverse
    const lignes = (e) => $$('h2, .ligne > span, .champs, .etape-joindre > .bouton, .reponse, .etape-merci > p', e).filter((x) => !(x.tagName === 'H2' && x.classList.contains('geant')));
    // la réponse choisie rejoint la ligne du haut, où on pourra la modifier
    function envole(s) {
      const v = s.cloneNode(true), q = s.getBoundingClientRect(); choisis.innerHTML = rappel(); const c = $('button', choisis), z = c.getBoundingClientRect(), k = z.width / q.width; c.style.visibility = 'hidden'; s.style.visibility = 'hidden';
      Object.assign(v.style, { position: 'fixed', left: q.left + 'px', top: q.top + 'px', transform: 'none', transformOrigin: '0 0', zIndex: 5, lineHeight: 1, fontWeight: 800, whiteSpace: 'nowrap', width: 'max-content', pointerEvents: 'none' }); document.body.appendChild(v);
      const fini = () => { v.remove(); c.style.visibility = ''; }; v.animate([{ transform: 'none' }, { transform: `translate(${z.left - q.left}px, ${z.top + (z.height - q.height * k) / 2 - q.top}px) scale(${k})` }], { duration: 450, easing: POSE, fill: 'forwards' }).finished.then(fini, fini);
    }
    // sur téléphone, le clavier déplace la page en se fermant : on attend qu'il ait fini avant de remonter
    const clavier = async () => { const v = window.visualViewport; for (let i = 0; v && i < 16 && v.height < R.clientHeight * .8; i++) await attend(50); };
    let geste = 0; const touche = () => { geste = performance.now(); }; ['touchstart', 'wheel', 'keydown'].forEach((x) => sec.addEventListener(x, touche, { passive: true }));
    async function passe(vers, choisie) {
      if (occupe || vers === n) return; const a = etapes[n], b = etapes[vers], sens = vers > n ? 1 : -1, anime = bouge(), debut = performance.now(), haut = (T) => { if (window.scrollY > 4) (anime ? glisse : saute)(0, T); };
      if (n === 2 && document.activeElement) document.activeElement.blur();
      occupe = true; memo.etape = vers > 2 ? 0 : vers;
      if (choisie && anime && vers === 1) envole(choisie);
      if (anime) { await Promise.all(lignes(a).map((x, k) => x.animate([{ transform: 'none' }, { transform: `translateX(${-sens * (sens > 0 ? S.m + larg() + 60 : S.W)}px)` }], { duration: 380, delay: k * 22, easing: POSE, fill: 'forwards' }).finished)).catch(() => 0); lignes(a).forEach((x) => x.getAnimations().forEach((y) => y.cancel())); if (choisie) choisie.style.visibility = ''; }
      await clavier(); a.hidden = true; b.hidden = false; n = vers; essai = -1; marque(); pose(); haut(160); dispatchEvent(new Event('meroe-mesure'));
      const t = $('h2', b); t.focus({ preventScroll: true });
      if (anime) await Promise.all(lignes(b).map((x, k) => x.animate([{ transform: `translateX(${sens * (sens > 0 ? S.W : S.m + larg() + 60)}px)` }, { transform: 'none' }], { duration: 720, delay: k * 42, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' }).finished)).catch(() => 0);
      if (geste < debut + 30) haut(200); occupe = false; const h = souris.matches && $('.reponses button:hover', b); if (h) essai = +h.dataset.k;
    }
    sec.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || occupe) return;
      if (b.dataset.vers) { passe(+b.dataset.vers); return; } if (b.id === 'encore') { envoye = false; memo.quoi = memo.ou = -1; memo.champs = {}; f.reset(); ['nom', 'joindre'].forEach((k) => manque(f.elements[k], false)); if (!vif) sec.classList.remove('nuit'); passe(0); return; }
      const g = b.closest('.reponses'); if (!g) return; memo[g.dataset.q] = +b.dataset.k; essai = -1; passe(n + 1, b.firstElementChild);
    });
    // passer sur une réponse la montre tout de suite en maquette
    const regarde = (e) => { const b = e.target.closest && e.target.closest('.reponses button'); if (b && !occupe && (e.type === 'focusin' || e.pointerType === 'mouse')) essai = +b.dataset.k; };
    sec.addEventListener('pointerover', regarde); sec.addEventListener('focusin', regarde);
    // ce qui manque s'écrit sous le champ, et s'efface dès qu'on le remplit
    const manque = (x, oui) => { const p = $('.erreur', x.parentNode); if (!p) return; p.hidden = !oui; x.parentNode.classList.toggle('vide', oui); if (oui) { x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', p.id); } else { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); } };
    f.addEventListener('input', (e) => { if (e.target.name) memo.champs[e.target.name] = e.target.value; if (e.target.value.trim()) manque(e.target, false); if (e.target.tagName === 'TEXTAREA') { e.target.style.height = 'auto'; e.target.style.height = Math.min(260, e.target.scrollHeight + 2) + 'px'; } });
    f.addEventListener('submit', (e) => {
      e.preventDefault(); if (n !== 2 || occupe) return; const d = new FormData(f), dit = (k) => String(d.get(k) || '').trim(), vide = ['nom', 'joindre'].filter((k) => !dit(k));
      ['nom', 'joindre'].forEach((k) => manque(f.elements[k], vide.includes(k))); if (vide.length) { f.elements[vide[0]].focus(); return; }
      rep.textContent = ''; const p = (t, c) => { const x = document.createElement('p'); if (c) x.className = c; x.textContent = typo(t); rep.appendChild(x); return x; };
      p('Ceci est une maquette : rien n’a été envoyé.', 'fort'); p('Sur le vrai site, l’agence recevrait votre message et vous répondrait sous ' + A.reponse + '.'); const dl = document.createElement('dl');
      [['Projet', memo.quoi >= 0 ? QUOI[memo.quoi][0] : ''], ['Avancement', memo.ou >= 0 ? OU[memo.ou] : ''], ['Commune', dit('commune')], ['Message', dit('recit')], ['Nom', dit('nom')], ['À joindre', dit('joindre')]].filter((x) => x[1]).forEach(([a, b]) => { const g = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; g.append(t, v); dl.appendChild(g); }); rep.appendChild(dl);
      envoye = true; passe(3); if (!vif) sec.classList.add('nuit');
    });

    /* --- La maquette --- */
    const pieces = { maison: 0, logements: 0, lieu: 0 }; for (const k in pieces) pieces[k] = { P: new Float32Array(8), T: new Float32Array(8), e: 0 };
    function vues() {
      const { W, H, m, tel } = S, B = boite.clientHeight; if (tel) { const t = S.t, h = B - t, py = (z) => (t + h * z) / B; return {
        maison: { x: 8.4, y: 3, z: 4.4, az: -18, el: 11, d: 66, ppm: Math.min(W / 21, h * .9 / 11.6), px: .5, py: py(.56) }, agrandir: { x: 8.8, y: 3, z: 4.4, az: 14, el: 15, d: 66, ppm: Math.min(W / 22, h * .9 / 11.6), px: .5, py: py(.56) },
        logements: { x: 16.5, y: 5, z: 8.6, az: -24, el: 12, d: 125, ppm: Math.min(W / 39, h * .92 / 22), px: .5, py: py(.55) }, lieu: { x: 17, y: 2, z: 4.6, az: 20, el: 13, d: 125, ppm: Math.min(W / 42, h * .9 / 17), px: .5, py: py(.58) }, autre: { x: 9, y: 3, z: 4.4, az: -18, el: 13, d: 66, ppm: Math.min(W / 21, h * .9 / 11.6), px: .5, py: py(.56) } }; }
      const a = m + larg() + 20, L = W - a, px = (a + L * .5) / W; return {
        maison: { x: 8.7, y: 3, z: 4.2, az: -22, el: 11, d: 66, ppm: Math.min(L / 20.4, H * .7 / 11), px, py: .60 }, agrandir: { x: 9, y: 3, z: 4.2, az: 16, el: 14, d: 66, ppm: Math.min(L / 21.6, H * .7 / 11), px, py: .60 },
        logements: { x: 15.4, y: 5, z: 8.4, az: -26, el: 11, d: 125, ppm: Math.min(L / 38, H * .74 / 22), px, py: .57 }, lieu: { x: 13.8, y: 3, z: 4.8, az: 20, el: 12, d: 125, ppm: Math.min(L / 42, H * .7 / 17), px, py: .60 }, autre: { x: 9, y: 3, z: 4.2, az: -22, el: 13, d: 66, ppm: Math.min(L / 20.4, H * .7 / 11), px, py: .60 } };
    }
    let D = null; const avance = (v, c, dt, plus, moins) => (c > v ? Math.min(c, v + dt / plus) : c < v ? Math.max(c, v - dt / moins) : v);
    function mesure() { S = mesures(); vu = ''; pose(); if (vif) { D = vues(); cam = null; } mots.forEach((x) => { x._y = null; }); }
    function lisMots() { const H = S.H; mots.forEach((x) => { const y = x.getBoundingClientRect().top; if (y > H * 1.2 || y < -200) return; x.classList.toggle('lu', y < H * .74); }); }
    function tic(t, dt) {
      if (bouge()) lisMots(); if (!vif || !D) return; const g = actif(), nom = g.q === 'agrandir' || g.q === 'autre' ? 'maison' : g.q; let change = false;
      nuit = avance(nuit, envoye ? 1 : 0, dt, 1300, 700); lampe = avance(lampe, envoye && nuit > .55 ? 1 : 0, dt, 900, 300); const sombre = nuit * nuit * (3 - 2 * nuit);
      if (sec._n !== sombre) { sec._n = sombre; const v = Math.round(255 * (1 - sombre)); sec.style.backgroundColor = `rgb(${v},${v},${v})`; sec.classList.toggle('nuit', sombre > .5); change = true; }
      for (const k in pieces) { const q = pieces[k], [P, T] = k === nom ? cible(g.q, g.o) : [RIEN, RIEN], pret = atelier.prete(k); for (let i = 0; i < 8; i++) { const a = avance(q.P[i], pret ? P[i] : 0, dt, i === 3 ? 1100 : 950, k === nom ? 420 : 300), b = avance(q.T[i], pret ? T[i] : 0, dt, 420, 260); if (a !== q.P[i] || b !== q.T[i]) change = true; q.P[i] = a; q.T[i] = b; } const e = avance(q.e, k === 'maison' && !P[1] && !P[2] ? 1 : 0, dt, 500, 500); if (e !== q.e) change = true; q.e = e; }
      const v = Object.assign({}, D[g.q]); if (g.o === 2 || g.o === 3) { v.el += g.q === 'agrandir' ? 6 : 15; v.az -= 6; } if (envoye) v.el -= 4;
      if (!cam) cam = Object.assign({}, v); else { const k = 1 - Math.exp(-dt / 240); for (const x in v) { const z = x === 'ppm' || x === 'd' ? cam[x] * Math.pow(v[x] / cam[x], k) : mele(cam[x], v[x], k); if (Math.abs(z - cam[x]) > 1e-4) change = true; cam[x] = z; } }
      const cle = [etat.mx, etat.my, lampe].map((x) => x.toFixed(4)).join(); if (cle !== vu) change = true; if (window.scrollY > sec.offsetHeight) return; if (!change && atelier.chez(boite) && !boite._sale) return;
      const m = atelier.prend(boite); if (!m) return; vu = cle; m.vues = null; m.cam = camera(Object.assign({}, cam, { az: cam.az + etat.mx * 7, el: cam.el + etat.my * 2 }), S.W, boite.clientHeight);
      m.lum = { az: mele(150, 74 + etat.mx * 34, sombre), el: mele(36, 16, sombre), soleil: mele(.98, .24, sombre), ciel: mele(.23, .012, sombre), noir: sombre, nuit: lampe, lampe: [10 + etat.mx * 40, -6, 46], plaine: [-70, -60, 100, 80], ombre: 1 };
      m.objets = []; for (const k in pieces) { const q = pieces[k]; if (q.P.some((x) => x > 0)) m.objets.push({ m: k, monte: q.P, plein: q.P.map((x, i) => (i === 6 ? x : x > 0 ? 1 : 0)), vol: k === 'maison' ? 7 : 12, eclate: q.e }); if (q.T.some((x) => x > 0)) m.objets.push({ m: k, plein: new Float32Array(8), trait: Array.from(q.T), ep: 1.35 }); }
      m.sale = true; m.peint(); atelier.regle(dt);
    }
    etapes[n].hidden = false; marque(); if (vif) { const p = actif().q, un = p === 'agrandir' || p === 'autre' ? 'maison' : p; atelier.ouvre([un]).then(() => atelier.ouvre(['maison', 'logements', 'lieu'].filter((x) => x !== un), true)); }
    return { mesure, tic, ton(y) { if (y > sec.offsetHeight) return null; const bas = window.scrollY > 6; return envoye && (nuit > .5 || !vif) ? (bas ? 'pied' : 'blanc') : bas ? 'page' : 'noir'; }, fin() { if (envoye) { memo.quoi = memo.ou = -1; memo.etape = 0; memo.champs = {}; } } };
  }
  PAGES.confier = [page, vie, 'Confier un projet'];
})();
