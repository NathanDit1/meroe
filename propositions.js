/* propositions.js : le sélecteur commun aux trois propositions. Un outil de maquette, absent du vrai site.
   On passe de l'une à l'autre en restant sur la même page, quand elle existe des deux côtés.
   Chaque proposition le charge avec : <script src="../propositions.js" data-ici="1"></script> (son numéro). */
(function () {
  'use strict';
  const DOSSIERS = ['site', 'site-2', 'site-3'], ici = +document.currentScript.dataset.ici - 1;
  // une ligne par page : son adresse dans les propositions 1, 2 et 3
  const PAGES = [
    ['accueil', 'accueil', 'accueil'], ['projets', 'projets', 'projets'], ['agence', 'agence', 'agence'],
    ['contact', 'contact', 'confier'], ['actualites', 'journal', 'accueil'],
    ['p031', 'p031', 'projet/pierre-fendue'], ['p026', 'p026', 'projet/verrerie'], ['p021', 'p021', 'projet/canal'],
    ['p018', 'p018', 'projets'], ['projets', 'projets', 'projet/haut-verger']
  ];
  const lien = (k) => {
    if (k > 2) return '../index.html';
    let p = 'accueil'; try { p = decodeURIComponent(location.hash.slice(1)) || p; } catch (e) { /* adresse illisible : on part de l'accueil */ }
    const l = PAGES.find((r) => r[ici] === p) || PAGES.find((r) => r[ici] === p.split('/')[0]) || PAGES[0];
    return `../${DOSSIERS[k]}/index.html${l[k] === 'accueil' ? '' : '#' + l[k]}`;
  };
  // le lien « Voir les trois propositions » des pieds de page est toujours visible
  try { sessionStorage.setItem('meroe-choix', '1'); } catch (e) { /* le sélecteur suffit */ }

  const boite = document.createElement('div'); boite.id = 'propositions';
  const page = document.createElement('style');
  page.textContent = `
#propositions { position: fixed; z-index: 75; left: 0; top: var(--selecteur, 40%); translate: 0 -50%; }
.visio:not([hidden]) ~ #propositions, .menu:not([hidden]) ~ #propositions { display: none; }
@media (max-width: 900px), (hover: none) and (pointer: coarse) {
  #propositions { left: auto; right: 12px; top: auto; bottom: max(12px, env(safe-area-inset-bottom)); translate: none; transition: opacity .25s, visibility .25s; }
  #propositions.cache { opacity: 0; visibility: hidden; }
  .reglage { right: auto; left: 12px; bottom: max(12px, env(safe-area-inset-bottom)); transition: opacity .25s, visibility .25s; }   /* proposition 1 : son panneau laisse la droite au sélecteur, et s'efface avec lui */
  .reglage.plie.cache { opacity: 0; visibility: hidden; }
}
@media (prefers-reduced-motion: reduce) { #propositions { transition: none; } }
@media print { #propositions { display: none; } }`;
  const coin = boite.attachShadow({ mode: 'open' });
  coin.innerHTML = `<style>
:host { font: 600 14px/1 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; color: #000; -webkit-text-size-adjust: 100%; }
nav { display: grid; width: 28px; background: #fff; border: 1px solid #000; border-left: 0; outline: 1px solid #fff; }
a { display: grid; place-items: center; height: 34px; color: inherit; text-decoration: none; }
a:first-child { height: auto; padding: 11px 0; font-size: 13px; writing-mode: vertical-rl; rotate: 180deg; border-top: 1px solid #000; }
a[aria-current] { background: #000; color: #fff; }
a:focus-visible { outline: 2px solid #000; outline-offset: -4px; }
a[aria-current]:focus-visible { outline-color: #fff; }
@media (hover: hover) { a:not([aria-current]):hover { background: #000; color: #fff; } }
label { display: none; position: relative; align-items: center; gap: 9px; height: 36px; padding: 0 10px 0 12px; background: #fff; border: 1px solid #000; outline: 1px solid #fff; box-sizing: border-box; }
label:focus-within:has(select:focus-visible) { outline: 2px solid #000; outline-offset: 2px; }
/* la vraie liste, invisible, déborde un peu : le doigt a 46 pixels de haut */
select { position: absolute; inset: -6px; width: calc(100% + 12px); height: 46px; margin: 0; border: 0; opacity: 0; font-size: 16px; cursor: pointer; }
@media (max-width: 900px), (hover: none) and (pointer: coarse) { nav { display: none; } label { display: flex; } }
</style>
<nav aria-label="Les trois propositions"><a href="../index.html" title="Voir les trois propositions">Propositions</a>${DOSSIERS.map((d, k) => `<a data-k="${k}" title="Proposition ${k + 1}" aria-label="Proposition ${k + 1}"${k === ici ? ' aria-current="page"' : ''}>${k + 1}</a>`).join('')}</nav>
<label><span aria-hidden="true">Proposition ${ici + 1}</span><svg width="9" height="14" viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M1 6l4-4 4 4M1 10l4 4 4-4"/></svg><select aria-label="Changer de proposition">${DOSSIERS.map((d, k) => `<option value="${k}">Proposition ${k + 1}</option>`).join('')}<option value="3">Voir les trois</option></select></label>`;
  document.head.append(page); document.body.append(boite);

  const liens = coin.querySelectorAll('a[data-k]'), choix = coin.querySelector('select');
  const marque = () => { liens.forEach((a) => { a.href = lien(+a.dataset.k); }); choix.value = ici; };
  marque(); addEventListener('hashchange', marque); addEventListener('pageshow', marque);
  choix.addEventListener('change', () => { if (+choix.value !== ici) location.href = lien(+choix.value); });
  // les touches frappées ici ne font pas défiler la page
  boite.addEventListener('keydown', (e) => e.stopPropagation());

  // sur téléphone, il s'efface dès qu'on descend et revient un instant quand on remonte
  let y0 = scrollY, t = 0; const montre = (v) => document.querySelectorAll('#propositions, .reglage').forEach((e) => e.classList.toggle('cache', !v));
  addEventListener('scroll', () => {
    const y = scrollY; if (y < 80) { clearTimeout(t); montre(true); } else if (y > y0 + 3) { clearTimeout(t); montre(false); } else if (y < y0 - 3) { montre(true); clearTimeout(t); t = setTimeout(() => montre(false), 2600); }
    y0 = y;
  }, { passive: true });
})();
