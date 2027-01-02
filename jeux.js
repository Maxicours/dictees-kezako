/* Les petits jeux. Chacun reçoit l'identifiant d'une dictée et finit par finJeu(). */
const JEUX = [
  { id: 'lettres', nom: 'Lettres mêlées', lancer: id => Exo.lancer({ id, niveau: 2, mode: 'lettres', mots: piocher(id).filter(m => m.mot.length > 2).slice(0, 8) }),
    svg: '<g font-weight="800" font-size="30" fill="#25304f"><text x="14" y="44">t</text><text x="40" y="30">m</text><text x="70" y="48">o</text></g>' },
  { id: 'pendu', nom: 'Les ballons', lancer: id => lancerPendu(id),
    svg: '<ellipse cx="26" cy="24" rx="13" ry="16" fill="#ff8fa3"/><ellipse cx="50" cy="18" rx="13" ry="16" fill="#ffd166"/><ellipse cx="74" cy="25" rx="13" ry="16" fill="#74b9ff"/><path d="M26 40L50 58 74 41M50 34v24" fill="none" stroke="#6d7599" stroke-width="2"/>' },
  { id: 'grille', nom: 'Mots mêlés', lancer: id => lancerGrille(id),
    svg: '<rect x="20" y="4" width="60" height="52" rx="8" fill="#fff"/><rect x="24" y="22" width="52" height="16" rx="8" fill="#7bdcb5"/><g fill="#6d7599"><circle cx="32" cy="14" r="3"/><circle cx="50" cy="14" r="3"/><circle cx="68" cy="14" r="3"/><circle cx="32" cy="30" r="3"/><circle cx="50" cy="30" r="3"/><circle cx="68" cy="30" r="3"/><circle cx="32" cy="46" r="3"/><circle cx="50" cy="46" r="3"/><circle cx="68" cy="46" r="3"/></g>' },
  { id: 'attrape', nom: 'Attrape-lettres', lancer: id => lancerAttrape(id),
    svg: '<path d="M28 34h44l-6 22H34Z" fill="#ffb26b" stroke="#25304f" stroke-width="3" stroke-linejoin="round"/><path d="M32 44h36M44 35l2 20M57 35l-2 20" stroke="#25304f" stroke-width="2"/><g font-weight="800" font-size="20" fill="#25304f"><text x="24" y="18">a</text><text x="46" y="28">b</text><text x="68" y="16">c</text></g>' },
  { id: 'flash', nom: 'Mot éclair', lancer: id => Exo.lancer({ id, niveau: 3, mode: 'flash', mots: piocher(id).slice(0, 8) }),
    svg: '<path d="M56 2L30 34h16l-6 24 30-34H53Z" fill="#ffd166" stroke="#25304f" stroke-width="3" stroke-linejoin="round"/>' },
  { id: 'memory', nom: 'Memory', lancer: id => lancerMemory(id),
    svg: '<rect x="16" y="10" width="30" height="42" rx="7" fill="#fff" stroke="#25304f" stroke-width="3" transform="rotate(-9 31 31)"/><rect x="54" y="8" width="30" height="42" rx="7" fill="#74b9ff" stroke="#25304f" stroke-width="3" transform="rotate(8 69 29)"/><text x="24" y="38" font-weight="800" font-size="20" fill="#25304f" transform="rotate(-9 31 31)">a</text>' },
  { id: 'abc', nom: 'Dans l’ordre', lancer: id => lancerAbc(id),
    svg: '<g stroke="#25304f" stroke-width="3"><circle cx="22" cy="40" r="15" fill="#ff8fa3"/><circle cx="50" cy="28" r="15" fill="#ffd166"/><circle cx="78" cy="17" r="15" fill="#7bdcb5"/></g><g font-weight="800" font-size="17" fill="#25304f" text-anchor="middle"><text x="22" y="46">a</text><text x="50" y="34">b</text><text x="78" y="22">c</text></g>' },
  { id: 'tri', nom: 'Range les mots', lancer: id => lancerTri(id),
    svg: '<g stroke="#25304f" stroke-width="3" stroke-linejoin="round"><path d="M6 28h26l-4 28H10Z" fill="#cde6ff"/><path d="M37 28h26l-4 28H41Z" fill="#ffd6e2"/><path d="M68 28h26l-4 28H72Z" fill="#cdf0dc"/></g><g font-weight="800" font-size="16" fill="#25304f" text-anchor="middle"><text x="19" y="48">ll</text><text x="50" y="48">é</text><text x="81" y="48">a</text></g>' },
  { id: 'croises', nom: 'Mots croisés', lancer: id => lancerCroises(id),
    svg: '<g fill="#fff" stroke="#25304f" stroke-width="3"><path d="M8 22h84v17H8Z"/><path d="M41 4h17v52H41Z"/><path d="M25 22v17M41 22v17M58 22v17M75 22v17"/></g><g font-weight="800" font-size="13" fill="#25304f" text-anchor="middle"><text x="16.500" y="35">m</text><text x="33" y="35">o</text><text x="49.500" y="35">t</text><text x="49.500" y="18">a</text></g>' },
];
const teteJeu = (titre, compte) => `<header class="barre-exo"><button class="rond" data-q aria-label="Quitter">${I.croix}</button><b class="titre-jeu">${titre}</b><b class="compte">${compte}</b></header>`;
const brancherQuitter = (id, commence) => { $('[data-q]').onclick = async () => { if (!commence() || await confirmer('Tu veux arrêter ?', 'Cette partie ne sera pas enregistrée.', 'Arrêter', 'Continuer')) { Voix.stop(); Actif.touche = null; dictee(id, 'jeux'); } }; };

/* ---------- Attrape-lettres : Kézako rattrape les lettres du mot, dans l'ordre ---------- */
function lancerAttrape(id) {
  const mots = piocher(id).filter(m => !/[ ,!]/.test(m.mot) && m.mot.length > 2 && m.mot.length < 9).slice(0, 4), COEURS = 5;
  let i = 0, k = 0, coeurs = COEURS, x = 50, cible = 50, lettres = [], avant = 0, prochain = 0, colonne = -1, pause = true; const perdus = [];
  ecran(`${teteJeu('Attrape-lettres', '')}<div class="cases" id="mot"></div>
    <section class="pluie" aria-label="Zone de jeu">${decor(P.equipe.decor)}<div class="porteur">${kezako(P.equipe)}<svg class="panier" viewBox="0 0 100 46" aria-hidden="true"><path d="M4 6h92L84 44H16Z" fill="#ffb26b" stroke="#25304f" stroke-width="5" stroke-linejoin="round"/><path d="M11 22h78M34 8l5 34M66 8l-5 34" stroke="#25304f" stroke-width="3"/></svg></div></section>
    <div class="ecoute"><button class="btn ecouter" data-v>${I.son} Écouter</button></div><p class="aide centre-txt">Glisse Kézako à gauche et à droite.</p>`, 'exo');
  const z = $('.pluie'), pt = $('.porteur'), cur = () => [...mots[i].mot];
  const maj = () => { $('#mot').style.setProperty('--n', cur().length); $('#mot').innerHTML = cur().map((c, j) => `<span class="case ${j < k ? 'donnee' : 'trou'} ${j === k ? 'vise' : ''}">${j < k ? c : ''}</span>`).join(''); $('.compte').innerHTML = `<span class="coeurs" role="img" aria-label="${coeurs} vies">${'<i></i>'.repeat(Math.max(0, coeurs))}</span> ${i + 1}/${mots.length}`; };
  const fin = () => { Actif.touche = null; const n = i + (k >= cur().length ? 1 : 0); for (let j = n; j < mots.length; j++) perdus.push(mots[j].mot); finJeu(id, 'attrape', n === mots.length ? (coeurs >= 4 ? 3 : 2) : n >= 2 ? 1 : 0, perdus, () => lancerAttrape(id), mots.length); };
  const debut = () => { k = 0; lettres.forEach(l => l.el.remove()); lettres = []; prochain = 0; pause = false; maj(); Voix.mot(mots[i]); };
  const suivre = e => { const r = z.getBoundingClientRect(); cible = Math.max(8, Math.min(92, (e.clientX - r.x) / r.width * 100)); };
  z.onpointerdown = e => { e.preventDefault(); suivre(e); try { z.setPointerCapture(e.pointerId); } catch {} }; z.onpointermove = suivre;
  Actif.touche = e => { if (e.key === 'ArrowLeft') cible = Math.max(8, cible - 14); if (e.key === 'ArrowRight') cible = Math.min(92, cible + 14); };
  $('[data-v]').onclick = () => Voix.mot(mots[i]); brancherQuitter(id, () => i || k);
  const attrape = l => {
    if (l.c === cur()[k]) {
      k++; Son.jouer('pop'); pt.classList.remove('hop'); void pt.offsetWidth; pt.classList.add('hop'); maj();
      if (k >= cur().length) { pause = true; Son.jouer('ok'); z.classList.add('joie'); setTimeout(() => { if (!z.isConnected) return; z.classList.remove('joie'); if (i === mots.length - 1) return fin(); i++; debut(); }, 1100); }
    } else { coeurs--; Son.jouer('non'); z.classList.add('oups'); setTimeout(() => z.classList.remove('oups'), 500); maj(); if (coeurs <= 0) { pause = true; setTimeout(() => z.isConnected && fin(), 700); } }
  };
  const pas = t => {
    if (!z.isConnected) return;
    const dt = Math.min(50, t - avant); avant = t; x += (cible - x) * Math.min(1, dt / 90); pt.style.left = x + '%';
    if (!pause && !$('.voile')) {
      prochain -= dt;
      if (prochain <= 0) {
        // la bonne lettre tombe au moins une fois sur trois
        const bonne = cur()[k], dehors = lettres.some(l => l.c === bonne), c = !dehors && (Math.random() < .7 || lettres.length > 1) ? bonne : hasard([...cur(), ...'aeinorstlué']);
        let co; do co = Math.floor(Math.random() * 5); while (co === colonne); colonne = co;
        const el = document.createElement('span'); el.className = `goutte t${co}`; el.textContent = c; el.style.left = 10 + co * 20 + '%'; z.append(el);
        lettres.push({ c, x: 10 + co * 20, y: -8, el }); prochain = 850;
      }
      for (const l of [...lettres]) {
        l.y += dt * .029; l.el.style.top = l.y + '%';
        if (pause) break;
        if (l.y > 62 && l.y < 78 && Math.abs(l.x - x) < 11) { l.el.remove(); lettres = lettres.filter(q => q !== l); attrape(l); } else if (l.y > 100) { l.el.remove(); lettres = lettres.filter(q => q !== l); }
      }
    }
    requestAnimationFrame(pas);
  };
  debut(); requestAnimationFrame(t => { avant = t; pas(t); });
}

/* ---------- Memory ---------- */
function lancerMemory(id) {
  const mots = piocher(id).filter(m => m.mot.length < 13).slice(0, 6), cartes = melange([...mots, ...mots]); let vues = [], trouvees = 0, essais = 0, attente = false;
  ecran(`${teteJeu('Memory', '0/6')}<div class="memory">${cartes.map((m, i) => `<button data-i="${i}" aria-label="Carte ${i + 1}, cachée"><span class="dos"><b>K</b></span><span class="face" style="--n:${m.mot.length}">${esc(m.mot)}</span></button>`).join('')}</div><p class="bulle seule" aria-live="polite">Retrouve les deux cartes avec le même mot.</p>`, 'exo');
  brancherQuitter(id, () => essais);
  $$('[data-i]').forEach(b => b.onclick = () => {
    if (attente || b.classList.contains('vue')) return;
    b.classList.add('vue'); b.setAttribute('aria-label', cartes[b.dataset.i].mot); vues.push(b); Son.jouer('pop');
    if (vues.length < 2) return;
    essais++; const [a, c] = vues, m = cartes[a.dataset.i]; vues = [];
    if (m === cartes[c.dataset.i]) {
      a.classList.add('paire'); c.classList.add('paire'); trouvees++; $('.compte').textContent = trouvees + '/6'; Son.jouer('ok'); Voix.dire(m.dire); $('.bulle').textContent = hasard(BRAVOS);
      if (trouvees === 6) setTimeout(() => a.isConnected && finJeu(id, 'memory', essais <= 11 ? 3 : essais <= 16 ? 2 : 1, [], () => lancerMemory(id), 6), 1200);
    } else { attente = true; setTimeout(() => { [a, c].forEach(q => { q.classList.remove('vue'); q.setAttribute('aria-label', `Carte ${+q.dataset.i + 1}, cachée`); }); attente = false; }, 1100); }
  });
}

/* ---------- Dans l'ordre alphabétique ---------- */
function lancerAbc(id) {
  const tous = piocher(id).filter(m => !/[ ,!]/.test(m.mot)), N = 5, manches = [tous.slice(0, N), tous.slice(N, 2 * N), tous.slice(2 * N, 3 * N)].filter(l => l.length === N); let r = 0, fautes = 0;
  const jouer = () => {
    const ordre = [...manches[r]].sort((a, b) => a.mot.localeCompare(b.mot, 'fr')); let k = 0;
    ecran(`${teteJeu('Dans l’ordre', `${r + 1}/${manches.length}`)}<section class="scene"><button class="kez" data-kez aria-label="Prof Kézako">${kezako(P.equipe, 'petit')}</button><div class="bulle" aria-live="polite">Touche les mots dans l’ordre alphabétique.</div></section>
      <div class="bulles-mots">${manches[r].map((m, i) => `<button class="h${i % 6}" data-m="${esc(m.mot)}">${esc(m.mot)}</button>`).join('')}</div><ol class="ranges" style="--k:${N}">${ordre.map((_, i) => `<li>${i + 1}</li>`).join('')}</ol>`, 'exo');
    brancherQuitter(id, () => r || k);
    $$('[data-m]').forEach(b => b.onclick = () => {
      if (b.disabled) return;
      if (b.dataset.m !== ordre[k].mot) { fautes++; Son.jouer('non'); b.classList.remove('secoue'); void b.offsetWidth; b.classList.add('secoue'); const a = ordre[k].mot, c = b.dataset.m; let p = 0; const nu = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); while (nu(a)[p] && nu(a)[p] === nu(c)[p]) p++; $('.bulle').textContent = p ? `Un autre mot passe avant. Regarde la ${p + 1}e lettre.` : 'Un autre mot passe avant. Regarde la première lettre.'; return; }
      b.disabled = true; const li = $$('.ranges li')[k]; li.textContent = b.dataset.m; li.classList.add('ok'); k++; Son.jouer('pop'); $('.bulle').textContent = 'Oui ! Et ensuite ?';
      if (k === N) { Son.jouer('ok'); $('.bulle').textContent = hasard(BRAVOS); $('.scene').classList.add('saute', 'joie'); setTimeout(() => { if (!b.isConnected) return; if (++r < manches.length) jouer(); else finJeu(id, 'abc', fautes <= 1 ? 3 : fautes <= 4 ? 2 : 1, [], () => lancerAbc(id), manches.length * N); }, 1200); }
    });
  };
  jouer();
}

/* ---------- Range les mots selon leur piège ---------- */
const PANIERS = [['Lettre double', m => /([a-z])\1/.test(m)], ['Accent ou cédille', m => /[à-ÿ]/.test(m)], ['Aucun des deux', m => !/([a-z])\1/.test(m) && !/[à-ÿ]/.test(m)]];
function motsATrier(id) { // seulement les mots qui vont dans un seul panier, en mélangeant les genres
  const p = PANIERS.map(() => []); for (const m of piocher(id)) { const c = PANIERS.map(([, f], i) => f(m.mot) ? i : -1).filter(i => i >= 0); if (c.length === 1 && !/[ ,!-]/.test(m.mot)) p[c[0]].push({ m, c: c[0] }); }
  const l = []; for (let i = 0; l.length < 10 && p.some(q => q[i]); i++) p.forEach(q => q[i] && l.length < 10 && l.push(q[i])); return melange(l);
}
function lancerTri(id) {
  const l = motsATrier(id), rates = []; let i = 0, bloque = false;
  const jouer = () => {
    bloque = false; const { m, c } = l[i];
    ecran(`${teteJeu('Range les mots', `${i + 1}/${l.length}`)}<section class="scene"><button class="kez" data-kez aria-label="Prof Kézako">${kezako(P.equipe, 'petit')}</button><div class="bulle" aria-live="polite">Quel piège se cache dans ce mot ?</div></section>
      <div class="a-ranger"><b>${esc(m.mot)}</b></div><div class="paniers">${PANIERS.map(([t], k) => `<button class="h${[3, 4, 2][k]}" data-k="${k}"><svg viewBox="0 0 100 70" aria-hidden="true"><path d="M8 14h84L82 66H18Z" fill="#fff" fill-opacity=".7" stroke="#25304f" stroke-width="4" stroke-linejoin="round"/><text x="50" y="52" text-anchor="middle" font-size="32" font-weight="800" fill="#25304f">${['ll', 'éç', 'ab'][k]}</text></svg><b>${t}</b></button>`).join('')}</div>`, 'exo');
    brancherQuitter(id, () => i);
    $$('[data-k]').forEach(b => b.onclick = () => {
      if (bloque) return; bloque = true; const bon = +b.dataset.k === c;
      $('.a-ranger b').innerHTML = pieges(m.mot); $$('[data-k]')[c].classList.add('juste');
      Son.jouer(bon ? 'ok' : 'non'); $('.scene').classList.add(...(bon ? ['saute', 'joie'] : ['oups'])); $('.bulle').textContent = bon ? hasard(BRAVOS) : `Regarde : ${PANIERS[c][0].toLowerCase()} !`; if (!bon) rates.push(m.mot); Voix.dire(m.dire);
      setTimeout(() => { if (!b.isConnected) return; if (++i < l.length) jouer(); else finJeu(id, 'tri', rates.length <= 1 ? 3 : rates.length <= 3 ? 2 : 1, [], () => lancerTri(id), l.length); }, bon ? 1100 : 2200);
    });
  };
  jouer();
}

/* ---------- Les ballons de Kézako (pendu sans pendu) ---------- */
function lancerPendu(id) {
  const mots = piocher(id).filter(m => m.mot.length > 3).slice(0, 5), perdus = [], MAX = 7;
  const cols = ['#ff8fa3', '#ffd166', '#7bdcb5', '#74b9ff', '#c3a6ff', '#ffa94d', '#ff6b6b'];
  let i = 0, vus, rates, fini, aide;
  const debut = () => { vus = new Set(); rates = 0; fini = false; aide = false; dessin(); };
  const jouer = l => {
    if (fini || vus.has(l)) return; vus.add(l);
    if ([...mots[i].mot].includes(l)) Son.jouer('pop'); else { rates++; Son.jouer('boum'); }
    verif();
  };
  const verif = () => {
    const gagne = [...mots[i].mot].every(c => ponct(c) || vus.has(c));
    if (gagne || rates >= MAX) { fini = true; if (!gagne) perdus.push(mots[i].mot); Voix.dire(mots[i].dire); Son.jouer(gagne ? 'ok' : 'non'); }
    dessin(gagne);
  };
  const dessin = gagne => {
    const mot = mots[i].mot, g = {}; vus.forEach(l => g[l] = [...mot].includes(l) ? 'bonne' : 'ratee');
    page(`<header class="barre-exo"><button class="rond" data-q aria-label="Quitter">${I.croix}</button><b class="titre-jeu">Les ballons de Kézako</b><b class="compte">${i + 1}/${mots.length}</b></header>
      <section class="ballons"><svg viewBox="0 0 420 425" role="img" aria-label="${Math.max(0, MAX - rates)} ballons restants">
        ${cols.map((c, k) => { const x = 60 + k * 50, y = 52 + (k % 2) * 34; return k < MAX - Math.min(rates, MAX) ? `<g class="ballon" style="animation-delay:-${k * .4}s"><path d="M${x} ${y + 34}Q${(x + 331) / 2} ${y + 130} 331 272" fill="none" stroke="#8b93b5" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="27" ry="33" fill="${c}"/><ellipse cx="${x - 9}" cy="${y - 11}" rx="6" ry="9" fill="#fff" opacity=".6"/></g>` : k === MAX - rates && !fini ? `<g class="eclate" style="transform-origin:${x}px ${y}px"><polygon points="${et(x, y, 34)}" fill="${c}"/></g>` : ''; }).join('')}
      <g class="${gagne ? 'saute joie' : fini || rates > 4 ? 'oups' : ''}">${kezako(P.equipe, '', true).replace('<svg ', '<svg x="110" y="190" width="240" height="234" ')}</g></svg></section>
      <div class="cases" style="--n:${mot.length}">${[...mot].map(c => ponct(c) ? `<span class="case ponct">${c === ' ' ? '' : c}</span>` : `<span class="case ${vus.has(c) ? 'donnee' : fini ? 'manquee' : 'trou'}">${vus.has(c) || fini ? c : ''}</span>`).join('')}</div>
      <p class="bulle seule" aria-live="polite">${fini ? (gagne ? hasard(BRAVOS) : 'Pouf ! Tous les ballons ont éclaté. Retiens bien le mot.') : 'Trouve le mot avant que les ballons éclatent.'}</p>
      ${fini ? `<button class="btn grand" data-s>${i === mots.length - 1 ? 'Voir mon résultat' : 'Mot suivant'}</button>` : `${clavier({ espace: false, grise: g })}<button class="btn doux" data-a ${aide || rates > MAX - 3 ? 'disabled' : ''}>${I.son} Écouter le mot (2 ballons)</button>`}`, 'ecran exo');
    $('[data-q]').onclick = async () => { if (await confirmer('Tu veux arrêter ?', 'Cette partie ne sera pas enregistrée.', 'Arrêter', 'Continuer')) { Actif.touche = null; dictee(id, 'jeux'); } };
    if (fini) $('[data-s]').onclick = () => { if (++i < mots.length) return debut(); Actif.touche = null; const s = mots.length - perdus.length; finJeu(id, 'pendu', s === mots.length ? 3 : s >= 3 ? 2 : s ? 1 : 0, perdus, () => lancerPendu(id), mots.length); };
    else { $('.clavier').onclick = e => { const b = e.target.closest('[data-l]'); if (b) jouer(b.dataset.l); }; $('[data-a]').onclick = () => { aide = true; rates += 2; Voix.mot(mots[i]); dessin(); }; }
  };
  Actif.touche = e => { if (e.key === 'Enter') { if (fini) { e.preventDefault(); $('[data-s]')?.click(); } } else { const l = e.key === "'" ? '’' : e.key.toLowerCase(); if (CLAVIER.join('').includes(l) && l.length === 1) { e.preventDefault(); jouer(l); } } };
  debut();
}

/* ---------- Mots mêlés ---------- */
function creerGrille(mots, N = 10) {
  const G = Array.from({ length: N }, () => Array(N).fill('')), places = [];
  for (const m of mots) {
    const s = m.mot.replace(/[^a-zà-ÿ]/g, ''); if (s.length > N || s.length < 3) continue;
    if (places.length === 8) break;
    if (places.some(p => p.s.includes(s) || s.includes(p.s))) continue;
    for (let k = 0; k < 300; k++) {
      const [dx, dy] = hasard([[1, 0], [0, 1], [1, 1], [1, 0], [0, 1]]), x = Math.floor(Math.random() * (N - dx * (s.length - 1))), y = Math.floor(Math.random() * (N - dy * (s.length - 1)));
      if ([...s].every((c, i) => !G[y + dy * i][x + dx * i] || G[y + dy * i][x + dx * i] === c)) { [...s].forEach((c, i) => G[y + dy * i][x + dx * i] = c); places.push({ m, s, x, y, dx, dy }); break; }
    }
  }
  for (const l of G) for (let i = 0; i < N; i++) l[i] ||= hasard([...'aaeeeeiioouurrssttnnllmmccddppbgfvhéèqj']);
  return { G, places };
}
function lancerGrille(id) {
  const { G, places } = creerGrille(piocher(id)), N = G.length, trouves = new Map(); let depart = null, bout = null, aides = 0;
  page(`<header class="barre-exo"><button class="rond" data-q aria-label="Quitter">${I.croix}</button><b class="titre-jeu">Mots mêlés</b><b class="compte">0/${places.length}</b></header>
    <div class="plateau"><div class="grille" style="--g:${N}">${G.map((l, y) => l.map((c, x) => `<span data-x="${x}" data-y="${y}">${c}</span>`).join('')).join('')}</div>
    <div class="marge"><div class="a-trouver">${places.map((p, i) => `<span data-p="${i}">${esc(p.m.mot)}</span>`).join('')}</div>
    <p class="aide">Glisse ton doigt de la première à la dernière lettre du mot.</p>
    <button class="btn doux" data-a>Un coup de pouce</button></div></div>`, 'ecran exo');
  const g = $('.grille'), cel = (x, y) => g.children[y * N + x];
  const ligne = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, n = Math.max(Math.abs(dx), Math.abs(dy)); if (!n) return [a]; const q = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, ux = Math.round(Math.cos(q)), uy = Math.round(Math.sin(q)), l = []; for (let i = 0; i <= n; i++) { const p = { x: a.x + ux * i, y: a.y + uy * i }; if (p.x < 0 || p.y < 0 || p.x >= N || p.y >= N) break; l.push(p); } return l; };
  const pos = e => { const r = g.getBoundingClientRect(); return { x: Math.min(N - 1, Math.max(0, Math.floor((e.clientX - r.x) / r.width * N))), y: Math.min(N - 1, Math.max(0, Math.floor((e.clientY - r.y) / r.height * N))) }; };
  const trace = l => { $$('.sel', g).forEach(c => c.classList.remove('sel')); l.forEach(p => cel(p.x, p.y).classList.add('sel')); };
  const essai = l => {
    const s = l.map(p => G[p.y][p.x]).join(''), r = [...s].reverse().join(''), i = places.findIndex((p, k) => !trouves.has(k) && (p.s === s || p.s === r));
    if (i < 0) return false;
    trouves.set(i, 1); l.forEach(p => { cel(p.x, p.y).className = 'trouve c' + i % 6; }); $(`[data-p="${i}"]`).classList.add('fait'); $('.compte').textContent = `${trouves.size}/${places.length}`;
    Son.jouer('ok'); Voix.dire(places[i].m.dire);
    if (trouves.size === places.length) setTimeout(() => { if ($('.grille') === g) finJeu(id, 'grille', aides < 2 ? 3 : aides < 5 ? 2 : 1, [], () => lancerGrille(id), places.length); }, 1100);
    return true;
  };
  let bouge = false, attente = null;
  g.onpointerdown = e => { e.preventDefault(); depart = pos(e); bouge = false; bout = depart; try { g.setPointerCapture(e.pointerId); } catch {} trace(attente ? ligne(attente, depart) : [depart]); };
  g.onpointermove = e => { if (!depart) return; bout = pos(e); if (bout.x !== depart.x || bout.y !== depart.y) { bouge = true; attente = null; } if (bouge) trace(ligne(depart, bout)); };
  g.onpointerup = () => {
    if (!depart) return;
    if (bouge) { essai(ligne(depart, bout)); attente = null; trace([]); }
    else if (attente) { essai(ligne(attente, depart)); attente = null; trace([]); }
    else { attente = depart; trace([depart]); }
    depart = null;
  };
  g.onpointercancel = () => { depart = attente = null; trace([]); };
  $('[data-a]').onclick = () => { const i = places.findIndex((_, k) => !trouves.has(k)); if (i < 0) return; aides++; const c = cel(places[i].x, places[i].y); c.classList.add('indice'); setTimeout(() => c.classList.remove('indice'), 2200); info(`Cherche « ${places[i].m.mot} »`); };
  $('[data-q]').onclick = async () => { if (!trouves.size || await confirmer('Tu veux arrêter ?', 'Cette partie ne sera pas enregistrée.', 'Arrêter', 'Continuer')) dictee(id, 'jeux'); };
}

/* ---------- Mots croisés ---------- */
function grilleCroisee(id, max = 7, C = 9, L = 7) {
  const mots = piocher(id).filter(m => DEFINITIONS[m.mot] && m.mot.length > 1 && m.mot.length <= C && !/[^a-zà-ÿ]/.test(m.mot)).slice(0, 20); let mieux = null;
  for (let essai = 0; essai < 120; essai++) {
    const l = melange(mots), g = new Map(), pos = [], cle = (x, y) => x + ',' + y; let b = null;
    const boite = (x, y, dx, n) => ({ x0: Math.min(b?.x0 ?? x, x), y0: Math.min(b?.y0 ?? y, y), x1: Math.max(b?.x1 ?? x, x + (dx ? n - 1 : 0)), y1: Math.max(b?.y1 ?? y, y + (dx ? 0 : n - 1)) });
    const peut = (t, x, y, dx) => {
      const dy = 1 - dx, n = t.length, q = boite(x, y, dx, n); if (q.x1 - q.x0 >= C || q.y1 - q.y0 >= L) return false;
      if (g.has(cle(x - dx, y - dy)) || g.has(cle(x + dx * n, y + dy * n))) return false;
      return [...t].every((c, i) => { const X = x + dx * i, Y = y + dy * i, v = g.get(cle(X, Y)); return v ? v === c : !g.has(cle(X + dy, Y + dx)) && !g.has(cle(X - dy, Y - dx)); });
    };
    const mettre = (m, x, y, dx) => { b = boite(x, y, dx, m.mot.length); [...m.mot].forEach((c, i) => g.set(cle(x + dx * i, y + (1 - dx) * i), c)); pos.push({ m, x, y, dx }); };
    mettre(l[0], 0, 0, essai % 2);
    for (let tour = 0; tour < 2; tour++) for (const m of l) {
      if (pos.length >= max || pos.some(p => p.m === m)) continue; const o = [];
      for (const p of pos) [...p.m.mot].forEach((c, i) => [...m.mot].forEach((d, k) => { if (c !== d) return; const dx = 1 - p.dx, x = p.x + p.dx * i - dx * k, y = p.y + (1 - p.dx) * i - (1 - dx) * k; if (peut(m.mot, x, y, dx)) o.push([x, y, dx]); }));
      if (o.length) mettre(m, ...hasard(o));
    }
    const note = pos.length * 100 - (b.x1 - b.x0 + 1) * (b.y1 - b.y0 + 1);
    if (!mieux || note > mieux.note) mieux = { note, b, pos };
  }
  const { b, pos } = mieux, num = {}; let n = 0;
  pos.forEach(p => { p.x -= b.x0; p.y -= b.y0; }); pos.sort((a, c) => a.y - c.y || a.x - c.x || c.dx - a.dx);
  pos.forEach(p => { p.n = num[p.x + ',' + p.y] ??= ++n; });
  return { pos, C: b.x1 - b.x0 + 1, L: b.y1 - b.y0 + 1 };
}
function lancerCroises(id) {
  const { pos, C, L } = grilleCroisee(id), T = new Map(), faux = new Set(); let a = 0, k = 0, indices = 0, bloque = false, touche = false;
  const cle = (p, i) => (p.x + p.dx * i) + ',' + (p.y + (1 - p.dx) * i);
  pos.forEach(p => [...p.m.mot].forEach((c, i) => { const q = T.get(cle(p, i)) || { c, v: '', ok: false, mots: [] }; q.mots.push([p, i]); if (!i) q.n = p.n; T.set(cle(p, i), q); }));
  const cases = p => [...p.m.mot].map((_, i) => T.get(cle(p, i))), fini = p => cases(p).every(q => q.ok);
  ecran(`${teteJeu('Mots croisés', '')}<section class="grille-croisee" style="--c:${C};--r:${L}"><div>${Array.from({ length: L * C }, (_, i) => { const q = `${i % C},${Math.floor(i / C)}`, t = T.get(q); return t ? `<button data-q2="${q}">${t.n ? `<small>${t.n}</small>` : ''}<b></b></button>` : '<i></i>'; }).join('')}</div></section>
    <div class="definition"><button class="rond" data-av aria-label="Mot précédent">${I.retour}</button><p aria-live="polite"></p><button class="rond suivante" data-ap aria-label="Mot suivant">${I.retour}</button></div>
    <div class="ecoute"><button class="btn doux" data-lire>${I.son} Lire la définition</button><button class="btn ecouter" data-ind>Un indice</button></div>${clavier({ espace: false, efface: true })}`, 'exo croises');
  brancherQuitter(id, () => touche);
  const dessin = () => {
    const p = pos[a], ici = cle(p, k), dans = new Set(cases(p));
    $$('[data-q2]').forEach(b => { const q = T.get(b.dataset.q2); $('b', b).textContent = q.v; b.className = `${q.ok ? 'ok' : ''} ${dans.has(q) ? 'mot-actif' : ''} ${b.dataset.q2 === ici && !q.ok ? 'vise' : ''}`; b.setAttribute('aria-label', q.v || 'case vide'); });
    $('.definition p').innerHTML = `<small>${p.n} ${p.dx ? 'horizontal' : 'vertical'}, ${p.m.mot.length} lettres</small>${esc(DEFINITIONS[p.m.mot])}`;
    $('.compte').textContent = `${pos.filter(fini).length}/${pos.length}`;
  };
  const choisir = (n, i) => { a = (n + pos.length) % pos.length; const l = cases(pos[a]), v = l.findIndex(q => !q.v), o = l.findIndex(q => !q.ok); k = i ?? Math.max(0, v >= 0 ? v : o); dessin(); };
  const voisin = s => { let n = a; do n = (n + s + pos.length) % pos.length; while (fini(pos[n]) && n !== a); choisir(n); };
  $$('[data-q2]').forEach(b => b.onclick = () => { if (bloque) return; const l = T.get(b.dataset.q2).mots; let [p, i] = l.find(([p]) => p === pos[a]) || l[0]; if (l.length > 1 && p === pos[a] && i === k) [p, i] = l.find(([q]) => q !== p); choisir(pos.indexOf(p), i); });
  $('[data-av]').onclick = () => !bloque && voisin(-1); $('[data-ap]').onclick = () => !bloque && voisin(1);
  $('[data-lire]').onclick = () => Voix.dire(DEFINITIONS[pos[a].m.mot].replace(/[«»]/g, ''));
  $('[data-ind]').onclick = () => { if (fini(pos[a])) return; indices++; Voix.mot(pos[a].m); };
  const verifier = () => { // après chaque lettre : les mots complets et justes passent au vert
    const p = pos[a], avant = pos.filter(fini).length; pos.forEach(q => { const l = cases(q); if (l.every(t => t.v === t.c)) l.forEach(t => t.ok = true); });
    const n = pos.filter(fini).length; dessin();
    if (n > avant) { Son.jouer('ok'); if (n === pos.length) { bloque = true; Actif.touche = null; const f = faux.size + indices; return setTimeout(() => $('.croises') && finJeu(id, 'croises', f <= 1 ? 3 : f <= 4 ? 2 : 1, [...faux], () => lancerCroises(id), pos.length), 1200); } if (fini(p)) { bloque = true; setTimeout(() => { bloque = false; if ($('.croises')) voisin(1); }, 700); } return; }
    if (cases(p).every(t => t.v)) {
      faux.add(p.m.mot); bloque = true; Son.jouer('non'); const l = cases(p); l.forEach((t, i) => t.v !== t.c && $(`[data-q2="${cle(p, i)}"]`).classList.add('rate'));
      setTimeout(() => { bloque = false; if (!$('.croises')) return; l.forEach(t => { if (t.v !== t.c) t.v = ''; }); choisir(a); }, 1000);
    }
  };
  const ecrire = l => {
    if (bloque) return; const p = pos[a], c = cases(p), n = c.length;
    if (l === 'Backspace') { if (!c[k].v || c[k].ok) { let i = k - 1; while (i >= 0 && c[i].ok) i--; if (i >= 0) k = i; } if (!c[k].ok) c[k].v = ''; return dessin(); }
    if (!/^[a-zà-ÿ]$/.test(l) || fini(p)) return; touche = true; while (k < n && c[k].ok) k++; if (k >= n) k = c.findIndex(t => !t.ok);
    c[k].v = l; Son.jouer('pop'); let i = k + 1; while (i < n && c[i].ok) i++; if (i >= n) { i = c.findIndex(t => !t.v); if (i < 0) i = k; } k = i; verifier();
  };
  $('.clavier').onclick = e => { const l = e.target.closest('[data-l]')?.dataset.l; if (l) ecrire(l); };
  Actif.touche = e => { if (e.key === 'Backspace' || e.key.length === 1) { e.preventDefault(); ecrire(e.key.length === 1 ? e.key.toLowerCase() : e.key); } };
  choisir(0);
}
