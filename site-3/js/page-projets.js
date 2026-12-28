/* page-projets.js : tous les projets sur un seul écran, en bandes posées l'une sur l'autre. La bande que l'on survole
   s'ouvre, les autres se resserrent. Au clic, elle prend tout l'écran et devient la première image de la fiche. */
(function () {
  'use strict';
  const { C, $, $$, borne, mele, part, doux, typo, bouge, etat, souris, type, signe, couverture, faits, mesures, soirs, PAGES } = window.MEROE;
  function page(r) {
    const n = (t) => C.projets.filter((p) => !t || p.type === t).length, lien = (id, nom) => `<a href="#projets${id ? '/' + id : ''}" data-type="${id}"${r.type === id ? ' aria-current="true"' : ''}>${nom} (${n(id)})</a>`;
    return `<section class="page projets" data-ton="page"><div class="projets-tete"><h1>Projets</h1><nav class="filtre" aria-label="Projets par type">${lien('', 'Tous')}${C.types.map((t) => lien(t.id, t.nom)).join('')}</nav></div><p class="invisible" role="status"></p>
<ul class="strates">${C.projets.map((p, i) => `<li class="strate" data-type="${p.type}" data-i="${i}"><a href="#projet/${p.id}" data-dit="Voir le projet"><div class="fen">${couverture(p, true)}</div><div class="voile"></div><div class="ombre-bande"></div><h2 class="nom">${typo(p.nom)}</h2>${faits(p)}<p class="cote"><span>${signe(C.missions[p.mission].rangs)} ${C.missions[p.mission].nom}</span><span>${type(p.type).un}</span></p></a></li>`).join('')}</ul></section>`;
  }
  // hauteur, dans l'image entière, de ce que montre une bande fermée (voir « bande » dans contenu.js)
  const foyer = (p) => (p.couverture.bande == null ? 55 : p.couverture.bande) / 100;

  const OUVERTE = .36;      // hauteur minimale de la bande ouverte, en part de l'écran
  function vie(vue, r) {
    const liste = $('.strates', vue), L = $$('.strate', vue), P = L.map((s) => ({ s, a: $('a', s), fen: $('.fen', s), nom: $('.nom', s), voile: $('.voile', s), ombre: $('.ombre-bande', s), p: C.projets[+s.dataset.i], h: 0, but: 0, o: -1, y: -1, pan: 0 }));
    let choisi = r.type, ouverte = 0, tel = false, V = 1, W = 1, total = 1, ferme = 90, premier = true, part0 = null, fige = false;
    const la = () => P.filter((b) => !choisi || b.p.type === choisi);
    function buts() { const l = la(); if (!l.includes(P[ouverte])) ouverte = P.indexOf(l[0]); const n = l.length, grand = Math.max(total - (n - 1) * ferme, V * OUVERTE); P.forEach((b, i) => { const oui = l.includes(b); b.but = !oui ? 0 : i === ouverte ? grand : ferme; b.s.inert = !oui; b.s.classList.toggle('ouverte', oui && i === ouverte); }); liste.style.height = (tel ? '' : grand + (n - 1) * ferme + 'px'); }
    const ouvre = (i) => { if (tel || fige || i === ouverte) return; ouverte = i; buts(); };
    P.forEach((b, i) => { b.s.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') ouvre(i); }); b.a.addEventListener('focus', () => { if (b.a.matches(':focus-visible')) ouvre(i); }); });
    function mesure() {
      const M = mesures(); soirs(vue); W = M.W; tel = M.tel || !bouge(); V = Math.max(M.H, plein()); ferme = borne(M.H * .118, 68, 128); total = M.H - liste.offsetTop; liste.classList.toggle('pile', tel);
      P.forEach((b) => { b.fen.style.height = V + 'px'; b.nom.style.transform = ''; b.hn = b.nom.offsetHeight; b.o = b.y = -1; b.s.style.cssText = ''; });
      buts(); const l = la(); if (premier && !tel && bouge()) { P.forEach((b) => { b.h = l.includes(b) ? liste.offsetHeight / l.length : 0; }); premier = false; } else P.forEach((b) => { b.h = b.but; });
    }
    // hauteur de l'écran entier, barres du téléphone comprises : celle de la première image d'une fiche
    function plein() { const d = document.createElement('div'); d.style.cssText = 'position:absolute;height:100vh;height:100lvh;visibility:hidden'; document.body.appendChild(d); const h = d.offsetHeight; d.remove(); return h; }
    // montre dans une fenêtre de hauteur h la partie de l'image qui compte
    const glisseImage = (b, h, pan) => { const libre = Math.max(0, V - h); b.fen.style.transform = `translate3d(0,${(-borne(foyer(b.p) * V - h / 2 + pan * libre * .16, 0, libre)).toFixed(1)}px,0)`; };
    function tic(t, dt) {
      if (fige) return;
      if (tel) { const H = innerHeight; P.forEach((b) => { if (b.s.inert && choisi) return; const q = b.s.getBoundingClientRect(); if (q.bottom < 0 || q.top > H) return; const y = Math.round(q.top); if (b.y === y) return; b.y = y; glisseImage(b, q.height, bouge() ? borne((y - 60) / H, -1, 1) * 1.6 : 0); }); return; }
      const k = 1 - Math.exp(-dt / 145); let y = 0;
      P.forEach((b, i) => {
        b.h = Math.abs(b.but - b.h) < .4 ? b.but : b.h + (b.but - b.h) * k; const h = Math.round(y + b.h) - Math.round(y), top = Math.round(y); y += b.h; const pan = i === ouverte && souris.matches ? etat.my : 0; b.pan += (pan - b.pan) * k * .6; if (Math.abs(b.pan) < .002) b.pan = 0;
        const cle = h * 1e4 + top + b.pan; if (b.y === cle) return; b.y = cle; b.s.style.top = top + 'px'; b.s.style.height = h + 'px'; b.s.style.visibility = h < 1 ? 'hidden' : 'visible'; if (h < 1) return; glisseImage(b, h, b.pan);
        const o = part(h, ferme, Math.max(ferme + 1, V * OUVERTE)), z = mele(.42, 1, o), f = P[i].bf || (P[i].bf = $('.faits', b.s).offsetHeight + 8); b.nom.style.transform = `translate3d(0,${mele(h / 2 + b.hn * z / 2, h - 28 - f, o).toFixed(1)}px,0) translateY(-100%) scale(${z.toFixed(4)})`; b.ombre.style.opacity = 1 - o; b.voile.style.opacity = o;
      });
    }
    // au clic : la bande quitte la page et grandit jusqu'à remplir l'écran, exactement à la place de la première image de la fiche
    function ouverture(a) {
      const b = P.find((x) => x.a === a); if (!b || !bouge()) return null;
      return () => new Promise((ok) => {
        fige = true; const q = b.s.getBoundingClientRect(), d = document.createElement('div'), y0 = new DOMMatrix(getComputedStyle(b.fen).transform).m42; d.className = 'ouvrante'; d.append(b.fen.cloneNode(true), b.voile.cloneNode(true)); const v = $('.voile', d), f = $('.fen', d), l = document.createElement('div'); l.className = 'legende'; const n = document.createElement('p'); n.className = 'nom'; n.innerHTML = `<span>${typo(b.p.nom)}</span>`; l.append(n, $('.faits', b.s).cloneNode(true)); l.lastChild.style.cssText = ''; d.append(l); document.body.appendChild(d);
        const vo = +getComputedStyle(b.voile).opacity, o = part(q.height, ferme, V * OUVERTE), z = tel ? 1 : mele(.42, 1, o), r0 = b.nom.getBoundingClientRect(), t0 = performance.now(); b.s.style.visibility = 'hidden'; const r1 = n.firstChild.getBoundingClientRect(); n.style.overflow = 'visible'; n.style.transformOrigin = '0 100%';
        const pas = (t) => { const e = doux(borne((t - t0) / 780)), top = mele(q.top, 0, e), h = mele(q.height, plein0, e); d.style.top = top + 'px'; d.style.height = h + 'px'; f.style.transform = `translate3d(0,${mele(y0, 0, e)}px,0)`; v.style.opacity = mele(vo, 1, e); const dy = (r0.bottom - q.top) - (r1.bottom - r1T), zz = mele(z, 1, e); n.style.transform = `translate3d(0,${(1 - e) * dy2(dy, q.height)}px,0) scale(${zz})`; l.lastChild.style.opacity = !tel && o > .9 ? 1 : part(e, .5, 1); part0 = e; if (e < 1) requestAnimationFrame(pas); else ok(() => d.remove()); };
        const plein0 = plein(), r1T = d.getBoundingClientRect().top, hd = d.getBoundingClientRect().height, bas1 = hd - (r1.bottom - r1T); const dy2 = (dy, h) => (r0.bottom - q.top) - (h - bas1); requestAnimationFrame(pas);
      });
    }
    return {
      mesure, tic, ouverture, impose: () => (part0 != null && part0 > .45 ? 'blanc' : null),
      filtre(t) { choisi = t; $$('.filtre a', vue).forEach((a) => a.dataset.type === t ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); const n = la().length; P.forEach((b) => { b.s.hidden = tel && !la().includes(b); }); buts(); $('[role=status]', vue).textContent = n + (n > 1 ? ' projets affichés' : ' projet affiché'); }
    };
  }
  PAGES.projets = [page, vie, 'Projets'];
})();
