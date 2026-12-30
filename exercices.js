/* Le moteur des 4 niveaux (sert aussi à deux jeux et à la visite guidée) */
const NIVEAUX = [
  { titre: 'J’observe les mots', desc: 'Écoute chaque mot et repère ses pièges.' },
  { titre: 'Lettres à compléter', desc: 'Il manque des lettres : glisse-les au bon endroit.' },
  { titre: 'Lettres en désordre', desc: 'Toutes les lettres sont là, remets-les dans l’ordre.' },
  { titre: 'J’écris tout seul', desc: 'Écoute et écris, dans l’ordre de la liste.' },
  { titre: 'Comme en vrai', desc: 'Écoute et écris, les mots arrivent dans le désordre !' },
];
const BRAVOS = ['Bravo !', 'Super !', 'Génial !', 'Quelle mémoire !', 'Parfait !', 'Extra !', 'Dans le mille !', 'Magnifique !'];
const OUPS = ['Presque ! Regarde bien.', 'Pas tout à fait. Observe le mot.', 'Ce mot est rusé ! Regarde.'];
const ponct = c => /[ ,!]/.test(c);
const norme = s => s.toLowerCase().replace(/['’]/g, '’').replace(/œ/g, 'oe').replace(/[,!?.]/g, ' ').replace(/\s+/g, ' ').trim();
const Actif = { touche: null };
addEventListener('keydown', e => { if (Actif.touche && !$('.voile') && !e.ctrlKey && !e.metaKey && !e.altKey || Actif.touche && !$('.voile') && e.getModifierState?.('AltGraph')) Actif.touche(e); });

/* Lettres intéressantes à cacher en premier : accents, doubles, traits d'union, finales muettes */
function trous(mot) {
  const c = [...mot], idx = c.map((_, i) => i).filter(i => !ponct(c[i]));
  const pieges = idx.filter(i => /[^a-z]/.test(c[i]) || c[i] === c[i - 1] || c[i] === c[i + 1] || (i === c.length - 1 && /[^aeioufrlc]/.test(c[i])));
  const n = Math.min(idx.length - 1, Math.max(2, Math.ceil(idx.length / 2)));
  return new Set([...melange(pieges), ...melange(idx.filter(i => !pieges.includes(i)))].slice(0, n || 1));
}
function preparer(m, niveau) {
  const c = [...m.mot], w = { mot: m.mot, saisie: '', essai: 0 };
  if (niveau > 2) return w;
  const t = niveau === 1 ? trous(m.mot) : new Set(c.map((_, i) => i).filter(i => !ponct(c[i])));
  w.cases = c.map((l, i) => t.has(i) ? { trou: true, v: null } : { l });
  const lettres = [...t].map(i => c[i]);
  let k = 0, mel; do mel = melange(lettres); while (mel.join('') === lettres.join('') && new Set(lettres).size > 1 && ++k < 20);
  w.tuiles = mel.map((l, id) => ({ id, l }));
  return w;
}
const reponse = w => w.cases ? w.cases.map(c => c.trou ? (c.v === null ? '_' : w.tuiles[c.v].l) : c.l).join('') : w.saisie;
const complet = w => w.cases ? w.cases.every(c => !c.trou || c.v !== null) : !!w.saisie.trim();
const juste = w => norme(reponse(w)) === norme(w.mot);

/* Compare deux mots lettre à lettre et marque les différences */
function compare(a, b) {
  const x = [...a], y = [...b], L = Array.from({ length: x.length + 1 }, () => Array(y.length + 1).fill(0));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ga = Array(x.length).fill(false), gb = Array(y.length).fill(false);
  for (let i = 0, j = 0; i < x.length && j < y.length;) { if (x[i] === y[j]) { ga[i++] = gb[j++] = true; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  const h = (t, g, cl) => t.map((c, i) => g[i] || c === ' ' ? esc(c) : `<mark class="${cl}">${esc(c)}</mark>`).join('');
  return { eleve: h(x, ga, 'faux'), bon: h(y, gb, 'bon') };
}

const CLAVIER = ['azertyuiop', 'qsdfghjklm', 'wxcvbn’-', 'éèêàâçùûôî'];
const clavier = ({ espace = true, efface = espace, grise = {} } = {}) => `<div class="clavier">${CLAVIER.map((r, i) => `<div class="rang ${i === 3 ? 'accents' : ''}">${[...r].map(l => `<button class="touche ${grise[l] || ''}" data-l="${l}" ${grise[l] ? 'disabled' : ''}>${l}</button>`).join('')}${i === 2 && efface ? '<button class="touche large" data-l="Backspace" aria-label="Effacer">⌫</button>' : ''}</div>`).join('')}${espace ? '<div class="rang"><button class="touche espace" data-l=" ">espace</button></div>' : ''}</div>`;

/* ---------- Moteur commun aux niveaux ----------
   mode : 'niveau' | 'erreurs' | 'visite' | 'lettres' (jeu) | 'flash' (jeu) */
const Exo = {
  lancer(o) {
    this.o = { i: 0, W: [], faux: [], serie: 0, indices: 0, ...o };
    this.o.W = this.o.W.length ? this.o.W : this.o.mots.map(m => preparer(m, this.o.niveau));
    this.montrer(true);
  },
  get m() { return this.o.mots[this.o.i]; },
  get w() { return this.o.W[this.o.i]; },
  montrer(parler) {
    const o = this.o, n = o.mots.length;
    page(`
      <header class="barre-exo">
        <button class="rond" data-quitter aria-label="Quitter">${I.croix}</button>
        <div class="piste" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${o.i}" aria-label="Avancement"><i style="width:${o.i / n * 100}%"></i><span style="left:${o.i / n * 100}%">${kezako(P?.equipe)}</span></div>
        <b class="compte">${o.i + 1}/${n}</b>
      </header>
      <section class="scene">
        <button class="kez" data-kez aria-label="Prof Kézako">${kezako(P?.equipe, 'petit')}</button>
        <div class="bulle" aria-live="polite">${{ lettres: 'Quel mot se cache ici ?', flash: 'Photographie le mot dans ta tête, puis écris-le.' }[o.mode] || NIVEAUX[o.niveau].desc}</div>
      </section>
      <div class="ecoute">
        <button class="btn ecouter" data-v="${o.mode === 'lettres' ? 'indice' : 'mot'}">${I.son} ${o.mode === 'lettres' ? 'Un indice' : 'Écouter'}</button>
        ${o.mode === 'lettres' ? '' : `<button class="btn doux" data-v="lentement">${I.lent} Lentement</button><button class="btn doux" data-v="phrase">${I.bulle} Phrase</button>`}
      </div>
      <section class="zone"></section>
      <footer class="actions"><button class="btn grand" data-ok disabled>Valider</button></footer>`, 'ecran exo');
    $('[data-quitter]').onclick = () => this.quitter();
    $$('[data-v]').forEach(b => b.onclick = () => { if (b.dataset.v === 'indice') { o.indices++; Voix.mot(this.m); } else Voix[b.dataset.v](this.m); });
    $('[data-ok]').onclick = () => this.valider();
    Actif.touche = e => this.touche(e);
    if (o.mode === 'flash') this.eclair(); else this.zone();
    if (parler && o.mode !== 'lettres') Voix.mot(this.m);
  },
  /* Mot éclair : le mot s'affiche un instant, puis disparaît */
  eclair() {
    const o = this.o, i = o.i, z = $('.zone'); this.bloque = true;
    z.innerHTML = `<div class="flash"><b>${pieges(this.m.mot)}</b><i style="animation-duration:${1.6 + this.m.mot.length * .18}s"></i></div>`;
    setTimeout(() => { if (this.o === o && o.i === i && z.isConnected) { this.bloque = false; this.zone(); } }, 1600 + this.m.mot.length * 180);
  },
  zone() {
    const w = this.w, z = $('.zone'), len = [...w.mot].length;
    if (w.cases) {
      const pris = new Set(w.cases.filter(c => c.trou).map(c => c.v));
      z.innerHTML = `<div class="cases" style="--n:${len}">${w.cases.map((c, i) => c.trou ? `<button class="case trou ${c.v !== null ? 'pleine' : ''}" data-case="${i}" ${c.v !== null ? `data-id="${c.v}"` : ''} aria-label="${c.v !== null ? w.tuiles[c.v].l : 'case vide'}">${c.v !== null ? w.tuiles[c.v].l : ''}</button>` : `<span class="case ${ponct(c.l) ? 'ponct' : 'donnee'}">${c.l === ' ' ? '' : c.l}</span>`).join('')}</div>
        <div class="tuiles">${w.tuiles.map(t => `<button class="tuile t${t.id % 5} ${pris.has(t.id) ? 'prise' : ''}" data-id="${t.id}" ${pris.has(t.id) ? 'disabled' : ''}>${t.l}</button>`).join('')}</div>`;
      this.glisser(z);
    } else {
      z.innerHTML = `<div class="saisie" aria-label="Ta réponse" aria-live="off">${esc(w.saisie).replace(/ /g, '&nbsp;')}<i class="curseur"></i></div>${clavier()}`;
      $('.clavier', z).onclick = e => { const l = e.target.closest('[data-l]')?.dataset.l; if (l) this.ecrire(l); };
    }
    const ok = $('[data-ok]'); if (ok) ok.disabled = !complet(w);
  },
  ecrire(l) {
    const w = this.w; if (this.bloque) return;
    if (l === 'Backspace') w.saisie = w.saisie.slice(0, -1);
    else if (w.saisie.length < 22) { w.saisie += l; Son.jouer('pop'); }
    $('.saisie').innerHTML = esc(w.saisie).replace(/ /g, '&nbsp;') + '<i class="curseur"></i>';
    const ok = $('[data-ok]'); if (ok) ok.disabled = !complet(w);
  },
  touche(e) {
    if (e.key === 'Enter') { const s = $('[data-continuer]') || $('[data-ok]:not(:disabled)'); if (s) { e.preventDefault(); s.click(); } return; }
    if (this.bloque) return;
    const l = e.key === "'" ? '’' : e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const w = this.w;
    if (l === 'Backspace') { e.preventDefault(); if (!w.cases) return this.ecrire(l); const c = w.cases.findLast(c => c.trou && c.v !== null); if (c) { c.v = null; this.zone(); } return; }
    if (!/^[a-zà-ÿœ’ -]$/.test(l)) return;
    e.preventDefault();
    if (!w.cases) return this.ecrire(l);
    const pris = new Set(w.cases.filter(c => c.trou).map(c => c.v)), t = w.tuiles.find(t => t.l === l && !pris.has(t.id));
    if (t) this.poser(t.id);
  },
  poser(id, i) {
    const w = this.w; if (this.bloque) return;
    const de = w.cases.findIndex(c => c.trou && c.v === id);
    i ??= w.cases.findIndex(c => c.trou && c.v === null);
    if (i < 0) return;
    const avant = w.cases[i].v; w.cases[i].v = id;
    if (de >= 0 && de !== i) w.cases[de].v = avant;
    Son.jouer('pop'); this.zone();
  },
  /* Glisser-déposer au doigt ou à la souris ; un simple toucher marche aussi */
  glisser(z) {
    $$('[data-id]:not(:disabled)', z).forEach(el => {
      const id = +el.dataset.id, pleine = 'case' in el.dataset;
      const tape = () => { if (this.bloque) return; if (pleine) { this.w.cases[+el.dataset.case].v = null; Son.jouer('pop'); this.zone(); } else this.poser(id); };
      el.onclick = e => { if (e.detail === 0) tape(); };
      el.onpointerdown = e => {
        if (e.button || this.bloque) return; e.preventDefault();
        const x0 = e.clientX, y0 = e.clientY; let f = null;
        try { el.setPointerCapture(e.pointerId); } catch {}
        el.onpointermove = v => {
          if (!f && Math.hypot(v.clientX - x0, v.clientY - y0) > 8) { f = el.cloneNode(true); f.classList.add('vole'); f.style.width = el.offsetWidth + 'px'; f.style.height = el.offsetHeight + 'px'; document.body.append(f); el.classList.add('fantome'); }
          if (f) { f.style.left = v.clientX + 'px'; f.style.top = v.clientY + 'px'; const c = this.proche(v); $$('.vise').forEach(q => q !== c && q.classList.remove('vise')); c?.classList.add('vise'); }
        };
        const fin = v => {
          el.onpointermove = el.onpointerup = el.onpointercancel = null;
          if (!f) return v.type === 'pointerup' && tape();
          f.remove(); const c = v.type === 'pointerup' && this.proche(v);
          if (c) this.poser(id, +c.dataset.case);
          else { if (pleine && v.type === 'pointerup') this.w.cases[+el.dataset.case].v = null; this.zone(); }
        };
        el.onpointerup = fin; el.onpointercancel = fin;
      };
    });
  },
  proche(v) {
    let b = null, d = 65;
    $$('.case.trou').forEach(c => { const r = c.getBoundingClientRect(), q = Math.hypot(v.clientX - r.x - r.width / 2, v.clientY - r.y - r.height / 2); if (q < d) { d = q; b = c; } });
    return b;
  },
  aller(n) { Voix.stop(); this.o.i += n; this.bloque = false; this.montrer(true); },
  valider() {
    const o = this.o, w = this.w; if (this.bloque || !complet(w)) return;
    this.bloque = true;
    if (juste(w)) {
      if (!w.essai) o.serie++;
      Son.jouer('ok'); $('.zone').classList.add('gagne'); $('.scene').classList.add('saute', 'joie');
      $('.bulle').textContent = !w.essai && o.serie > 2 ? `${hasard(BRAVOS)} ${o.serie} d’affilée !` : hasard(BRAVOS);
      $('.piste i').style.width = $('.piste span').style.left = (o.i + 1) / o.mots.length * 100 + '%';
      $('[data-ok]').disabled = true;
      setTimeout(() => { if (this.o === o && $('.exo')) this.suivant(); }, 1200);
    } else {
      if (!w.essai) o.faux.push(w.mot);
      o.serie = 0; w.essai++; Son.jouer('non');
      const c = compare(norme(reponse(w)), norme(w.mot));
      $('.bulle').textContent = hasard(OUPS); $('.scene').classList.add('oups');
      $('.zone').innerHTML = `<div class="correction"><p>Tu as écrit</p><div class="mot">${c.eleve}</div><p>Le mot s’écrit</p><div class="mot juste">${norme(w.mot) === w.mot ? c.bon : esc(w.mot)}</div></div>`;
      $('.actions').innerHTML = `<button class="btn grand" data-continuer>${w.essai < 2 ? 'J’ai bien regardé, je réessaie' : 'Je continue'}</button>`;
      if (o.mode !== 'lettres') Voix.dire(this.m.dire);
      $('[data-continuer]').onclick = () => {
        this.bloque = false;
        if (w.essai >= 2) return this.suivant();
        o.W[o.i] = { ...preparer(this.m, o.niveau), essai: w.essai }; this.montrer(true);
      };
    }
  },
  suivant() { this.bloque = false; if (this.o.i < this.o.mots.length - 1) this.aller(1); else this.fin(); },
  fin() {
    const o = this.o, n = o.mots.length, bons = n - o.faux.length, pc = Math.round(bons / n * 100);
    Actif.touche = null; Voix.stop();
    if (o.mode === 'lettres' || o.mode === 'flash') { const f = o.faux.length + o.indices; return finJeu(o.id, o.mode, f <= 1 ? 3 : f <= 4 ? 2 : 1, o.faux, () => JEUX.find(j => j.id === o.mode).lancer(o.id), n); }
    const et = pc === 100 ? 3 : pc >= 80 ? 2 : pc >= 60 ? 1 : 0, gain = o.mode === 'erreurs' ? 2 : et * o.niveau;
    if (o.mode === 'niveau') { const d = dossier(P, o.id); d.n[o.niveau] = Math.max(d.n[o.niveau], pc); }
    noter(o.id, o.mode === 'erreurs' ? 'e' : 'n' + o.niveau, bons, n, o.faux, o.mode === 'erreurs' || DICTEES[o.id].revision ? o.mots.map(m => m.mot) : null, gain);
    const suite = o.mode === 'niveau' && o.niveau < 4 && ouvert(o.id, o.niveau + 1);
    ecranFin({
      titre: pc === 100 ? 'Sans faute !' : et ? 'Bien joué !' : 'Continue, tu progresses !',
      texte: o.mode === 'niveau' && !et ? `${bons} mots sur ${n}. Il en faut ${Math.ceil(n * .6)} pour passer au niveau suivant.` : `${bons} mot${bons > 1 ? 's' : ''} sur ${n} du premier coup.`,
      et: o.mode === 'erreurs' ? null : et, gain, faux: o.faux, id: o.id,
      boutons: [
        o.faux.length && ['Retravailler mes erreurs', () => lancerErreurs(o.id, o.faux)],
        suite && [`Niveau ${o.niveau + 1}`, () => lancerNiveau(o.id, o.niveau + 1)],
        ['Rejouer', () => o.mode === 'erreurs' ? lancerErreurs(o.id, o.mots.map(m => m.mot)) : lancerNiveau(o.id, o.niveau)],
      ],
    });
  },
  async quitter() {
    if (this.o.i && !await confirmer('Tu veux arrêter ?', 'Cette partie ne sera pas enregistrée.', 'Arrêter', 'Continuer')) return;
    const id = this.o.id; this.mode = this.o.mode; this.o = {}; this.bloque = false; Voix.stop(); Actif.touche = null; this.retour(id);
  },
  retour(id) { JEUX.some(j => j.id === this.mode) ? dictee(id, 'jeux') : dictee(id); },
};

/* ---------- Lancements ---------- */
const lancerNiveau = (id, niveau) => niveau === 0 ? observer(id) : Exo.lancer({ id, niveau, mode: 'niveau', mots: niveau === 4 ? melange(motsSeance(P, id)) : motsSeance(P, id) });
const lancerErreurs = (id, mots) => Exo.lancer({ id, niveau: 2, mode: 'erreurs', mots: DICTEES[id].mots.filter(m => mots.includes(m.mot)).slice(0, DICTEES[id].revision ? 15 : 20) });

/* La dictée peut être une tuile du menu principal : une activité terminée la valide */
const Tuile = {
  get etat() { try { return sessionStorage.getItem('jeux-dictee'); } catch { return null; } },
  valider() { if (this.etat) sessionStorage.setItem('jeux-dictee', 'fait'); },
};
function noter(id, k, b, n, f, m, gain) {
  Tuile.valider();
  P.hist.push({ t: Date.now(), d: id, k, b, n, f: [...new Set(f)], ...(m && { m }) });
  P.hist = P.hist.slice(-150); P.etoiles += gain; dossier(P, id); Profils.sauver(P);
}
function ecranFin({ titre, texte, et, gain, faux = [], id, boutons, jeu }) {
  if (Tuile.etat) boutons = [['Retour à mes jeux', () => { location.href = CONFIG.menu + '#ecole'; }], ...boutons];
  page(`<section class="centre fin">${kezako(P.equipe, 'danse')}<h1>${titre}</h1>${et === null ? '' : etoiles(et)}<p>${texte}</p>
    ${gain ? `<p class="gain">+${gain} ${I.etoile}</p>` : ''}
    ${faux.length ? `<div class="mots-rates"><h2>À revoir</h2>${faux.map(m => `<button class="mot-son" data-m="${esc(m)}">${I.son} ${esc(m)}</button>`).join('')}</div>` : ''}
    <div class="pile">${boutons.filter(Boolean).map((b, i) => `<button class="btn ${i ? 'doux' : 'grand'}" data-b="${i}">${b[0]}</button>`).join('')}<button class="btn doux" data-r>Retour à la dictée</button></div></section>`, 'ecran exo');
  if (gain) { confettis(et === 3 ? 160 : 80); Son.jouer('fete'); }
  boutons.filter(Boolean).forEach((b, i) => $(`[data-b="${i}"]`).onclick = b[1]);
  $('[data-r]').onclick = () => dictee(id, jeu ? 'jeux' : 'parcours');
  $$('[data-m]').forEach(b => b.onclick = () => Voix.dire(b.dataset.m));
}
function finJeu(id, jeu, et, faux, rejouer, n) {
  const d = dossier(P, id); d.j[jeu] = Math.max(d.j[jeu] || 0, et);
  noter(id, jeu, n - faux.length, n, faux, null, et);
  ecranFin({ titre: et === 3 ? 'Champion du jeu !' : et ? 'Bien joué !' : 'La prochaine sera la bonne !', texte: et === 3 ? 'Trois étoiles, c’est le maximum !' : 'Rejoue pour décrocher trois étoiles.', et, gain: et, faux, id, jeu, boutons: [['Rejouer', rejouer]] });
}

/* ---------- Pièges des mots ---------- */
function pieges(mot) {
  const c = [...mot];
  return c.map((l, i) => /[a-z]/.test(l) && (l === c[i - 1] || l === c[i + 1]) ? `<u>${l}</u>` : /[a-z ,!]/.test(l) ? l : `<em>${l}</em>`).join('');
}
const observer = id => listeMots(id, () => dictee(id));

