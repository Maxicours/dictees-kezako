/* Kézako suit du regard et fait une petite animation quand on le touche. Il ne parle que pendant la visite guidée. */
const TICS = ['saute', 'tourne', 'gigote'];
function reagir(el) {
  const svg = $('.kezako', el), tic = hasard(TICS); if (!svg) return;
  svg.classList.remove(...TICS); void svg.getBoundingClientRect(); svg.classList.add(tic, 'joie');
  clearTimeout(svg.fin); svg.fin = setTimeout(() => svg.classList.remove(tic, 'joie'), 1100); Son.jouer('pop');
}
document.addEventListener('click', e => { const k = e.target.closest('[data-kez]'); if (k) reagir(k); });
let regard = 0;
addEventListener('pointermove', e => {
  if (regard) return;
  regard = requestAnimationFrame(() => { regard = 0; for (const g of $$('#app .k-regard').slice(0, 3)) { const r = g.ownerSVGElement.getBoundingClientRect(), dx = e.clientX - r.x - r.width * .37, dy = e.clientY - r.y - r.height * .47, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 80); g.setAttribute('transform', `translate(${(dx / d * 11 * f).toFixed(1)} ${(dy / d * 10 * f).toFixed(1)})`); } });
}, { passive: true });

/* ---------- Visite guidée, à la première connexion ---------- */
const Visite = {
  lancer() {
    const c = Reglages.proposee(), ici = e => $(e) && !$(e).closest('.visite');
    this.finir(false);
    this.etapes = [
      { ecran: accueil, txt: `Bonjour ${esc(P.nom)} ! Je suis Prof Kézako. Je te montre comment préparer tes dictées.` },
      ...(c ? [{ cible: '.appel .btn', txt: 'Ce grand bouton bleu t’emmène à la dictée que tu dois travailler.' }] : []),
      { cible: '.cartes', txt: 'Ici, tu vois toutes les dictées de l’année. Avec un cadenas, la dictée n’est pas encore ouverte.' },
      { cible: '[data-mots]', txt: 'Ici, tu peux lire et écouter tous les mots.' },
      ...(c ? [
        { ecran: () => dictee(c), cible: '.monde', txt: 'Suis le chemin : observe d’abord les mots, puis passe les quatre niveaux.' },
        { ecran: () => { Exo.lancer({ id: c, niveau: 1, mode: 'visite', mots: motsSeance(P, c) }); Voix.stop(); Actif.touche = null; }, cible: '.ecoute', txt: 'Pendant un exercice, touche « Écouter » pour entendre le mot.' },
        { cible: '.zone', txt: 'Ensuite, glisse les lettres dans les cases vides. Tu peux aussi simplement les toucher.' },
        { ecran: () => { Exo.o = {}; dictee(c, 'jeux'); }, cible: '.jeux', txt: 'Ici, il y a des jeux avec les mots de la dictée. Les niveaux et les jeux te font gagner des étoiles.' },
      ] : []),
      { ecran: accueil, cible: '.pastille.vet', txt: 'Avec tes étoiles, tu peux m’acheter des chapeaux et des lunettes !' },
      { txt: 'C’est tout ! Maintenant, à toi de jouer.' },
    ];
    this.i = 0; this.v = document.createElement('div'); this.v.className = 'visite voile'; document.body.append(this.v);
    $('#app').inert = true; this.redim = () => this.placer(); addEventListener('resize', this.redim); this.montrer();
  },
  montrer() {
    const e = this.etapes[this.i], n = this.etapes.length, der = this.i === n - 1; e.ecran?.();
    this.v.innerHTML = `<div class="trou-lumiere"></div><div class="guide" role="dialog" aria-modal="true" aria-label="Visite guidée">${kezako(P.equipe, 'petit')}<div class="bulle"><p aria-live="polite">${e.txt}</p>
      <div class="points" aria-label="Étape ${this.i + 1} sur ${n}">${this.etapes.map((_, k) => `<i class="${k === this.i ? 'la' : ''}"></i>`).join('')}</div>
      <div class="rangee"><button class="rond" data-relire aria-label="Réécouter">${I.son}</button>${der ? '' : '<button class="lien" data-passer>Passer</button>'}<button class="btn" data-suite>${der ? 'C’est parti !' : 'Suivant'}</button></div></div></div>`;
    const lire = () => Voix.dire($('.guide p').textContent.replace(/[«»]/g, ''), .95);
    $('[data-relire]').onclick = lire; $('[data-suite]').onclick = () => der ? this.finir(true) : (this.i++, this.montrer());
    if (!der) $('[data-passer]').onclick = () => this.finir(true);
    this.placer(); $('[data-suite]').focus(); lire();
  },
  /* Éclaire la zone expliquée et pose Kézako là où il y a de la place */
  placer() {
    if (!this.v) return;
    const e = this.etapes[this.i], g = $('.guide', this.v), t = $('.trou-lumiere', this.v), c = e.cible && $('#app ' + e.cible), h = g.offsetHeight, H = innerHeight;
    if (!c) { t.style.cssText = 'left:50%;top:50%;width:0;height:0'; g.style.top = (H - h) / 2 + 'px'; return; }
    const r = c.getBoundingClientRect(), m = 6; t.style.cssText = `left:${r.x - m}px;top:${r.y - m}px;width:${r.width + 2 * m}px;height:${r.height + 2 * m}px`;
    g.style.top = (H - r.bottom >= h + 24 ? r.bottom + 16 : r.top >= h + 24 ? r.top - h - 16 : r.top + r.height / 2 > H / 2 && r.top > h * .6 ? 8 : H - h - 8) + 'px';
  },
  finir(vue) {
    if (!this.v) return; this.v.remove(); this.v = null; removeEventListener('resize', this.redim); $('#app').inert = false; Voix.stop(); Actif.touche = null;
    if (vue) { P.visite = true; Profils.sauver(P); accueil(); }
  },
};
