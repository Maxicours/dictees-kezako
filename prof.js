/* Espace prof : dictée en classe, suivi, calendrier, QR code et réglages */
function demanderCode(texte, ok) {
  const f = fenetre(`<h2>Code du prof</h2><p>${texte}</p><form><input id="code" type="password" inputmode="numeric" autocomplete="off" aria-label="Code du prof"><button class="btn">Ouvrir</button></form>`);
  $('form', f).onsubmit = e => { e.preventDefault(); if ($('#code', f).value.trim() === Reglages.code) { f.fermer(); ok(); } else { $('#code', f).value = ''; $('#code', f).focus(); Son.jouer('non'); info('Ce n’est pas le bon code.'); } };
}
/* Sur l'appareil où le prof reste connecté, le code n'est plus demandé */
/* Le bouton « Espace prof » n'apparaît que sur un ordinateur, jamais sur une tablette ou un téléphone */
const surOrdinateur = () => !!Ligne.jeton || (!localStorage.getItem('jeux-partagee') && matchMedia('(hover: hover) and (pointer: fine)').matches);
const ouvrirProf = () => Ligne.jeton ? prof() : demanderCode('Espace réservé au prof.', prof);
const VERSION = '31 décembre 2026';
/* Les 4 espaces du prof, communs avec le menu : les mêmes onglets que dans mes-exercices/prof.js.
   Une adresse qui commence par # est une page du menu ; les autres sont ici. */
const ESPACES = [
  ['📅', 'Ma journée', { '#prof': 'Ma journée' }],
  ['📊', 'Résultats', { '#suivi': 'Jeux', suivi: 'Dictées' }],
  ['👥', 'Élèves', { cartes: 'Prénoms et cartes', classe: 'Tablettes d’aide', qr: 'QR code du site' }],
  ['⚙️', 'Réglages', { '#prof/reglages': 'École et jeux', dates: 'Calendrier des dictées', revisions: 'Mots des révisions', reglages: 'Dictées' }],
];
const ONGLETS = Object.fromEntries(ESPACES.flatMap(e => Object.entries(e[2])).filter(([k]) => k[0] !== '#'));
let onglet = 'cartes';
const lienProf = (k, t, ici) => k[0] === '#' ? `<a href="${CONFIG.menu}${k}" ${ici ? 'aria-current="true"' : ''}>${t}</a>` : `<button data-t="${k}" ${ici ? 'aria-current="page"' : ''}>${t}</button>`;
function prof(o = onglet) {
  onglet = typeof o === 'string' ? o : onglet;
  page(`${entete('Espace prof', () => P ? accueil() : connexion())}
    <nav class="espaces" aria-label="Espace prof">${ESPACES.map(([i, t, p]) => lienProf(Object.keys(p)[0], `<i aria-hidden="true">${i}</i><span>${t}</span>`, onglet in p)).join('')}</nav>
    <nav class="sous" aria-label="Pages">${Object.entries(ESPACES.find(e => onglet in e[2])[2]).map(([k, t]) => lienProf(k, t, k === onglet)).join('')}</nav><div id="volet"></div><p class="version">Version du ${VERSION}</p>`, 'prof');
  $$('[data-t]').forEach(b => b.onclick = () => prof(b.dataset.t));
  ({ classe: voletClasse, suivi: voletSuivi, cartes: voletCartes, dates: voletDates, revisions: voletRevisions, qr: voletQr, reglages: voletReglages })[onglet]($('#volet'));
}

/* ---------- Dictée en classe ---------- */
function ordreFixe(a, graine) { // même mélange sur toutes les tablettes
  a = [...a]; let s = graine * 7919 + a.length;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = Math.floor(s / 2147483648 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const AIDES = {
  1: ['Mot affiché', 'La tablette montre tout le mot et le dicte. Pour un élève qui ne parle pas encore français : il se lève pour aller le lire, puis revient l’écrire.'],
  2: ['Mot affiché 5 secondes', 'La tablette montre tout le mot et le dicte, puis le cache. Il peut le revoir autant de fois qu’il veut, mais après une attente.'],
  3: ['Lettres difficiles', 'La tablette dicte le mot et montre seulement ses lettres difficiles. Les autres cases restent vides.'],
  4: ['Cases vides', 'La tablette dicte le mot et montre seulement le nombre de lettres.'],
};
/* Un QR code par niveau : la tablette ouvre l'aide de la dictée de la semaine, sans connexion */
const lienAide = n => `${location.origin.replace('null', 'file://') + location.pathname.replace(/index\.html$/, '')}#c=${Ligne.classe}&aide=${n}`;
function lancerAide(id, n, attente, liste) { Aide.o = { aide: true, n, attente, i: 0, pret: {}, titre: DICTEES[id].titre, mots: liste.map(({ mot, dire }) => ({ mot, dire })) }; Aide.montrer(true); }
/* Après le scan : un bouton, car Chrome ne laisse parler la tablette qu'après un premier geste */
function departAide(n) {
  const id = Reglages.courante();
  ecran(`<section class="centre">${kezako({}, 'danse')}<h1>${esc(DICTEES[id].titre)}</h1><p>Aide ${n} : ${AIDES[n][0].toLowerCase()}. Écris ta dictée sur ta feuille.</p><button class="btn grand" data-go>Commencer</button></section>`, 'exo');
  $('[data-go]').onclick = () => lancerAide(id, n, 15, motsDictes(id));
}
function qrAides(v) {
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname) || location.protocol === 'file:';
  v.insertAdjacentHTML('beforeend', !Ligne.classe ? '<p class="carte">Crée d’abord ta classe dans « QR code du site » pour avoir les QR codes d’aide.</p>' : `<section class="carte"><h1>Les 4 QR codes d’aide</h1><p>Imprime-les une seule fois. Scanne celui du bon niveau avec la tablette : l’aide s’ouvre sur la prochaine dictée du calendrier, sans adresse mail ni mot de passe. Garde la feuille avec toi.</p>${local ? '<p class="note">La page n’est pas en ligne ici : imprime-les depuis l’adresse publique.</p>' : ''}
    <div class="qr-aides">${Object.entries(AIDES).map(([k, [t]]) => `<div class="qr-aide"><div data-qa="${k}"></div><b>Aide ${k}</b><span>${t}</span></div>`).join('')}</div><button class="btn" data-ia>Imprimer les 4 QR codes</button></section>`);
  if (!Ligne.classe) return;
  const qr = Object.keys(AIDES).map(k => { const c = qrCanvas(lienAide(k), 6); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'QR code de l’aide ' + k); $(`[data-qa="${k}"]`, v).append(c); return c; });
  $('[data-ia]', v).onclick = () => imprimer(`<h2>Aide à la dictée</h2>${$('.qr-aides', v).outerHTML}`, ...qr);
}
function voletClasse(v) {
  v.innerHTML = ''; qrAides(v);
  const z = document.createElement('details'); z.className = 'carte'; z.innerHTML = '<summary><b>Choisir une autre dictée ou un autre ordre</b></summary><div></div>'; v.append(z); formulaireAide(z.lastChild);
}
function formulaireAide(v) {
  const ch = { n: 1, o: 0, attente: 15, ...lire('choix-classe', {}) }, c = Reglages.courante();
  v.innerHTML = `<form class="formulaire"><p>L’aide se lance sur cet appareil. L’élève écrit sa dictée <b>sur sa feuille</b>. Prévois un casque : la tablette dit chaque mot, mais ne lit aucune phrase.</p>
    <label>Dictée<select id="di">${ORDRE.map(id => `<option value="${id}" ${id === c ? 'selected' : ''}>${DICTEES[id].titre}</option>`).join('')}</select></label>
    <fieldset><legend>Niveau d’aide</legend>${Object.entries(AIDES).map(([k, [t, s]]) => `<label class="choix"><input type="radio" name="n" value="${k}" ${k === String(ch.n) ? 'checked' : ''}><span><b>${k}. ${t}</b><small>${s}</small></span></label>`).join('')}</fieldset>
    <label id="att">Attente avant de pouvoir revoir le mot<select id="at">${[10, 15, 20, 30, 45, 60].map(s => `<option value="${s}" ${s === ch.attente ? 'selected' : ''}>${s} secondes</option>`).join('')}</select></label>
    <label>Ordre des mots<select id="or">${['Ordre de la liste', 'Mélange A', 'Mélange B', 'Mélange C'].map((t, i) => `<option value="${i}" ${i === ch.o ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <div class="apercu"></div><div class="ordre"></div>
    <button class="btn grand">Lancer l’aide</button></form>`;
  const mots = () => { const m = motsDictes($('#di').value), g = +$('#or').value; return g ? ordreFixe(m, g) : m; }, niveau = () => +$('[name=n]:checked').value;
  const maj = () => {
    const m = mots(), n = niveau(); $('#att').hidden = n !== 2;
    $('.ordre').innerHTML = `<p>${n === 3 ? 'Les lettres soulignées seront affichées. ' : ''}Ordre des mots sur la tablette :</p><ol>${m.map(x => { const d = n === 3 && difficiles(x.mot); return `<li>${[...x.mot].map((l, i) => d && d.has(i) && !ponct(l) ? `<u>${esc(l)}</u>` : esc(l)).join('')}</li>`; }).join('')}</ol>`;
    $('.apercu').innerHTML = `<p>Ce que verra l’élève pour « ${esc(m[0].mot)} » :</p>${Aide.dessin(m[0], n)}`;
  };
  $('form', v).onchange = maj; maj();
  $('form', v).onsubmit = e => {
    e.preventDefault(); const n = niveau(), attente = +$('#at').value; ecrire('choix-classe', { n, attente, o: +$('#or').value });
    lancerAide($('#di').value, n, attente, mots());
  };
}
/* Position des lettres difficiles d'un mot, de la plus piégeuse à la moins piégeuse.
   On en montre un peu plus de la moitié au maximum, pour qu'il reste des lettres à trouver. */
const DIFFICULTES = [
  /[^a-z ,!]/g, /([a-z])\1/g, /(?:[pdt]s|gt|pt)$/g, /[dtspxzq]$/g, /(?<=[nr])[gc]$/g, /h/g, /y/g, /oeu/g, /oe/g, /eau/g, /au/g, /[ae]in|[ae]im/g, /ai|ei/g, /qu/g, /gu(?=[ei])/g, /g(?=[ei])/g, /c(?=[eiy])/g,
  /ph/g, /(?<=m)p(?=t)/g, /e[nm](?=[bcdfgjklpqrstvz])/g, /er$/g,
];
const DIFFICULTES_LEGERES = [/il(?=l|$)/g, /[zxkw]/g, /e$/g, /a[nm](?=[bcdfgjklpqrstvz])/g, /oi/g, /ou/g, /on|in|un/g]; // seulement s'il y a peu d'autres pièges
const LETTRES_CHOISIES = { femme: 'emm', monsieur: 'onr', gentil: 'genl', fusil: 'sl', outil: 'oul' }; // mots où la règle ne suffit pas
function difficiles(mot) {
  const long = [...mot].filter(c => !ponct(c)).length, max = Math.max(1, Math.min(long - 1, Math.ceil(long * .55))), s = new Set();
  if (LETTRES_CHOISIES[mot]) { let i = -1; for (const c of LETTRES_CHOISIES[mot]) s.add(i = c === 'r' || c === 'l' ? mot.lastIndexOf(c) : mot.indexOf(c, i + 1)); return s; }
  const montrer = (r, limite) => { for (const m of mot.matchAll(r)) { const neuf = [...m[0]].map((_, k) => m.index + k).filter(i => !s.has(i)); if (s.size < limite && s.size + neuf.length <= max) neuf.forEach(i => s.add(i)); } };
  DIFFICULTES.forEach(r => montrer(r, 99)); DIFFICULTES_LEGERES.forEach(r => montrer(r, 2));
  if (!s.size) s.add(0);
  return s;
}
/* Panneau d'aide : rien à écrire ni à déplacer, seulement passer d'un mot à l'autre */
const Aide = {
  dessin(m, n) {
    const c = [...m.mot];
    if (n < 3) return `<div class="mot-entier" style="--n:${c.length}">${esc(m.mot)}</div>`;
    const d = n === 3 ? difficiles(m.mot) : new Set();
    return `<div class="cases" style="--n:${c.length}">${c.map((l, i) => ponct(l) ? `<span class="case ponct">${l === ' ' ? '' : l}</span>` : `<span class="case ${d.has(i) ? 'donnee' : 'trou'}">${d.has(i) ? l : ''}</span>`).join('')}</div>`;
  },
  montrer(parler) {
    const o = this.o, n = o.mots.length, m = o.mots[o.i], minute = o.n === 2; ecrire('classe', o); Actif.touche = null; clearTimeout(this.t);
    if (o.fini) {
      ecran(`<section class="centre">${kezako(P?.equipe, 'danse')}<h1>C’est fini !</h1><p>Relis bien ta feuille, puis rends la tablette à ton prof.</p><div class="pile"><button class="btn doux" data-re>Revoir les mots</button><button class="btn doux" data-c>Prof : fermer l’aide</button></div></section>`, 'exo');
      $('[data-re]').onclick = () => { o.fini = false; o.i = 0; this.montrer(false); }; $('[data-c]').onclick = () => this.fermer(); return;
    }
    ecran(`<header class="barre-exo"><button class="rond" data-c aria-label="Fermer (prof)">${I.cadenas}</button><b class="titre-jeu">${esc(o.titre)}</b><b class="compte">${o.i + 1}/${n}</b></header>
      <section class="mot-aide"><p>Mot</p><strong>${o.i + 1}</strong></section>
      <section class="zone">${minute ? '' : this.dessin(m, o.n)}</section>
      ${minute ? '' : `<p class="consigne">${o.n === 1 ? 'Regarde et écoute le mot, puis écris-le sur ta feuille.' : 'Écoute, puis écris le mot sur ta feuille.'}</p>
      <div class="ecoute"><button class="btn ecouter" data-v="mot">${I.son} Réécouter</button><button class="btn doux" data-v="lentement">${I.lent} Lentement</button></div>`}
      <footer class="actions pied"><button class="btn doux" data-prec ${o.i ? '' : 'disabled'}>Mot d’avant</button><button class="btn grand" data-suiv>${o.i === n - 1 ? 'J’ai fini' : 'Mot suivant'}</button></footer>`, 'exo aide-classe');
    $$('[data-v]').forEach(b => b.onclick = () => Voix[b.dataset.v](m));
    const aller = k => { Voix.stop(); if (o.i + k >= n) o.fini = true; else o.i += k; this.montrer(true); };
    $('[data-prec]').onclick = () => aller(-1); $('[data-suiv]').onclick = () => aller(1); $('[data-c]').onclick = () => this.fermer();
    if (minute) this.cache(); else if (parler) Voix.mot(m);
  },
  /* Aide 2 : le mot est caché ; on ne peut le revoir qu'après l'attente, le temps de l'écrire à sa place */
  cache() {
    const o = this.o, z = $('.zone'), reste = Math.ceil(((o.pret[o.i] || 0) - Date.now()) / 1000), vu = o.i in o.pret;
    z.innerHTML = `<p class="consigne">${reste > 0 ? 'Retourne à ta place et écris le mot sur ta feuille.' : vu ? 'Tu as oublié ? Tu peux revoir le mot.' : 'Prêt ? Le mot reste affiché 5 secondes.'}</p><button class="btn grand voir" ${reste > 0 ? 'disabled' : ''}>${reste > 0 ? `Attends encore ${Math.min(reste, o.attente)} s` : vu ? 'Revoir le mot' : 'Voir le mot'}</button>`;
    $('.voir').onclick = () => this.eclair();
    if (reste > 0) this.t = setTimeout(() => z.isConnected && this.cache(), 500);
  },
  eclair() {
    const o = this.o, z = $('.zone'), m = o.mots[o.i]; o.pret[o.i] = Date.now() + 5000 + o.attente * 1000; ecrire('classe', o);
    z.innerHTML = `${this.dessin(m, 2)}<div class="sablier"><i></i></div>`; Voix.dire([m.dire]);
    clearTimeout(this.t); this.t = setTimeout(() => z.isConnected && this.cache(), 5000);
  },
  fermer() { demanderCode('Pour fermer l’aide, il faut le code du prof.', () => { clearTimeout(this.t); Voix.stop(); oublier('classe'); this.o = null; Ligne.jeton ? prof('classe') : location.replace(CONFIG.menu); }); },
};
/* Après correction des feuilles : le prof touche les mots ratés, ils deviennent « à revoir » pour l'élève */
function encoder(p, id, apres) {
  const mots = motsDictes(id), faux = new Set();
  const f = fenetre(`<h2>${esc(p.nom)} : ${DICTEES[id].titre}</h2><p>Touche les mots ratés sur sa feuille. Il les retrouvera dans « mots à revoir ».</p>
    <div class="encodage">${mots.map((m, i) => `<button aria-pressed="false" data-i="${i}">${esc(m.mot)}</button>`).join('')}</div>
    <label class="ligne">Aide reçue<select id="ai"><option value="0">Aucune</option>${Object.entries(AIDES).map(([k, [t]]) => `<option value="${k}">${k}. ${t}</option>`).join('')}</select></label>
    <button class="btn" data-ok2>Enregistrer <b>${mots.length}/${mots.length}</b></button>`);
  $$('[data-i]', f).forEach(b => b.onclick = () => { const m = mots[b.dataset.i].mot; faux.has(m) ? faux.delete(m) : faux.add(m); b.setAttribute('aria-pressed', faux.has(m)); $('[data-ok2] b', f).textContent = `${mots.length - faux.size}/${mots.length}`; });
  $('[data-ok2]', f).onclick = async e => {
    e.currentTarget.disabled = true; const h = { t: Date.now(), d: id, k: 'c' + $('#ai', f).value, b: mots.length - faux.size, n: mots.length, f: [...faux], ...(DICTEES[id].revision && { m: mots.map(m => m.mot) }) }; p.hist.push(h);
    try { if (Ligne.active) { if (!await Ligne.pousser(p)) throw 0; } else Profils.sauver(p); f.fermer(); info('Résultat enregistré.'); apres(); }
    catch { p.hist = p.hist.filter(x => x !== h); $('[data-ok2]', f).disabled = false; info('Pas enregistré. Vérifie la connexion et réessaie.'); }
  };
}

/* ---------- Suivi ---------- */
async function voletSuivi(v) {
  if (Ligne.active && !Ligne.jeton) return formConnexion(v);
  let l;
  if (Ligne.active) {
    v.innerHTML = '<p class="carte">Chargement…</p>';
    try { if (!Ligne.classe) await Ligne.trouverClasse(); l = Ligne.classe ? await Ligne.eleves() : []; }
    catch (e) { if (!v.isConnected) return; if (e.status === 401 || e.status === 403) { Ligne.deconnexion(); return formConnexion(v, 'Ta session a expiré, reconnecte-toi.'); } v.innerHTML = '<p class="carte">Impossible de joindre la base en ligne. Vérifie la connexion internet, puis rouvre cet onglet.</p>'; return; }
    if (!v.isConnected) return;
    if (!Ligne.classe) { v.innerHTML = '<p class="carte">Ta classe n’existe pas encore. Crée-la dans « Élèves », puis « QR code du site ».</p>'; return; }
  } else l = Profils.tous();
  let id = Reglages.courante();
  const dessin = () => {
    const rates = {}; l.forEach(p => fragiles(p, id).forEach(m => (rates[m] ??= []).push(p.nom)));
    const top = Object.entries(rates).sort((a, b) => b[1].length - a[1].length).slice(0, 10);
    v.innerHTML = `${Ligne.active ? '' : '<p class="carte note">Le suivi en ligne n’est pas activé : tu vois seulement les élèves qui ont joué sur cet appareil. Le fichier GUIDE.md explique comment l’activer.</p>'}
      <section class="carte"><label class="ligne">Dictée<select id="sd">${ORDRE.map(x => `<option value="${x}" ${x === id ? 'selected' : ''}>${DICTEES[x].titre}</option>`).join('')}</select></label>
      ${l.length ? `<div class="defile"><table class="tableau"><thead><tr><th>Élève</th><th>Niv. 1</th><th>Niv. 2</th><th>Niv. 3</th><th>Niv. 4</th><th>Sur feuille</th><th>Mots fragiles</th><th>Dernière activité</th></tr></thead><tbody>${[...l].sort((a, b) => a.nom.localeCompare(b.nom, 'fr')).map(p => { const n = p.d[id]?.n || [], h = p.hist.filter(h => h.d === id), c = h.findLast(h => h.k[0] === 'c'), der = p.hist.at(-1); return `<tr><td><button class="lien" data-e="${p.id}">${esc(p.nom)}</button></td>${[1, 2, 3, 4].map(i => `<td class="${n[i] >= 80 ? 'vert' : n[i] >= 60 ? 'jaune' : n[i] ? 'rouge' : ''}">${n[i] ? n[i] + ' %' : '—'}</td>`).join('')}<td><button class="lien" data-enc="${p.id}">${c ? `${c.b}/${c.n}${+c.k[1] ? ` (aide ${esc(c.k[1])})` : ''}` : 'Encoder'}</button></td><td class="long">${fragiles(p, id).map(esc).join(', ') || '—'}</td><td>${der ? new Date(der.t).toLocaleDateString('fr-BE', { day: 'numeric', month: 'short' }) : '—'}</td></tr>`; }).join('')}</tbody></table></div>` : '<p>Aucun élève n’a encore joué.</p>'}</section>
      ${top.length ? `<section class="carte"><h2>Mots les plus ratés</h2><ul class="top">${top.map(([m, n]) => `<li><b>${esc(m)}</b> ${n.length} élève${n.length > 1 ? 's' : ''} : ${n.map(esc).join(', ')}</li>`).join('')}</ul></section>` : ''}
      ${Ligne.active ? '<button class="lien" data-dec>Me déconnecter</button>' : ''}`;
    $('#sd').onchange = e => { id = e.target.value; dessin(); };
    if ($('[data-dec]')) $('[data-dec]').onclick = () => { Ligne.deconnexion(); prof(); };
    $$('[data-enc]').forEach(b => b.onclick = () => encoder(l.find(p => p.id === b.dataset.enc), id, dessin));
    $$('[data-e]').forEach(b => b.onclick = () => ficheEleve(l.find(p => p.id === b.dataset.e), () => { l = l.filter(p => p.id !== b.dataset.e); dessin(); }));
  };
  dessin();
}
function ficheEleve(p, apres) {
  const faits = ORDRE.filter(id => p.hist.some(h => h.d === id) || p.d[id]?.n.some(x => x));
  const f = fenetre(`<h2>${esc(p.nom)}</h2><p>${p.etoiles} étoiles gagnées, ${p.hist.length} activité${p.hist.length > 1 ? 's' : ''} récente${p.hist.length > 1 ? 's' : ''}</p>
    <div class="defile"><table class="tableau"><thead><tr><th>Dictée</th><th>Niv. 1</th><th>Niv. 2</th><th>Niv. 3</th><th>Niv. 4</th><th>Mots fragiles</th></tr></thead><tbody>${faits.map(id => `<tr><td>${DICTEES[id].titre}</td>${[1, 2, 3, 4].map(i => `<td>${p.d[id]?.n[i] ? p.d[id].n[i] + ' %' : '—'}</td>`).join('')}<td class="long">${fragiles(p, id).map(esc).join(', ') || '—'}</td></tr>`).join('') || '<tr><td colspan="6">Rien pour l’instant</td></tr>'}</tbody></table></div>
    <button class="btn doux danger" data-x>Effacer cet élève</button>`);
  $('[data-x]', f).onclick = async () => {
    if (!await confirmer(`Effacer ${esc(p.nom)} ?`, `Tous ses résultats seront supprimés définitivement.${Ligne.active ? ' Son code ne marchera plus. Sa tablette garde sa propre copie.' : ''}`, 'Effacer')) return;
    try { if (Ligne.active) await Ligne.supprimer(p.id); Profils.oublier(p.id); if (P?.id === p.id) { P = null; oublier('dernier'); } Noms.oublier(p.id); f.fermer(); apres(); } catch { info('La suppression a échoué. Réessaie.'); }
  };
}
function formConnexion(v, msg = 'Connecte-toi avec le compte prof créé dans Firebase.') {
  v.innerHTML = `<form class="carte formulaire"><h1>Connexion prof</h1><p>${msg}</p><label>Adresse e-mail<input id="em" type="email" autocomplete="username" required></label><label>Mot de passe<input id="mp" type="password" autocomplete="current-password" required></label><label class="choix"><input type="checkbox" id="rc"><span><b>C’est mon appareil : rester connecté</b><small>Ni mot de passe ni code la prochaine fois. À ne pas cocher sur une tablette d’élève.</small></span></label><button class="btn grand">Me connecter</button></form>`;
  $('form', v).onsubmit = async e => { e.preventDefault(); $('.btn', v).disabled = true; try { await Ligne.connexion($('#em').value.trim(), $('#mp').value, $('#rc').checked); try { await Ligne.trouverClasse(); await Reglages.charger(); } catch {} prof(); } catch { info('Connexion refusée. Vérifie l’adresse et le mot de passe.'); $('.btn', v).disabled = false; } };
}

/* ---------- Élèves et cartes ---------- */
/* Les QR codes des élèves ouvrent le menu principal : exercices de l'école et dictées */
const adresse = code => new URL(CONFIG.menu, location.href).href.replace(/index\.html$/, '') + (Ligne.active && Ligne.classe ? '#c=' + Ligne.classe + (code ? '&e=' + code : '') : '');
function imprimer(html, ...canvas) { // un <canvas> copié est vide : on le remplace par son image
  const d = document.createElement('div'); d.id = 'impression'; d.innerHTML = html;
  $$('canvas', d).forEach((c, i) => { const im = new Image(); im.src = canvas[i].toDataURL(); im.alt = ''; c.replaceWith(im); });
  document.body.append(d); Promise.all($$('img', d).map(i => i.decode?.().catch(() => {}))).then(() => { addEventListener('afterprint', () => d.remove(), { once: true }); print(); });
}
async function voletCartes(v) {
  if (!Ligne.active) { v.innerHTML = '<section class="carte"><h1>Élèves et cartes</h1><p>Les cartes à code secret servent au suivi en ligne. Il n’est pas encore activé : le fichier GUIDE.md explique comment faire.</p></section>'; return; }
  if (!Ligne.jeton) return formConnexion(v);
  if (!Ligne.classe) { v.innerHTML = '<p class="carte">Crée d’abord ta classe dans « QR code du site », juste au-dessus.</p>'; return; }
  v.innerHTML = '<p class="carte">Chargement…</p>';
  let l; try { l = await Ligne.eleves(); } catch (e) { if (!v.isConnected) return; if (e.status === 401 || e.status === 403) { Ligne.deconnexion(); return formConnexion(v, 'Ta session a expiré, reconnecte-toi.'); } v.innerHTML = '<p class="carte">Impossible de joindre la base en ligne.</p>'; return; }
  if (!v.isConnected) return;
  l.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  v.innerHTML = `<form class="carte formulaire"><h1>Ajouter des élèves</h1><p>Écris un prénom par ligne. L’app donne à chacun un code secret. Les prénoms restent sur cet appareil : en ligne, il n’y a que les codes.</p>
    <label>Prénoms<textarea id="ns" rows="5" placeholder="Léa&#10;Noah"></textarea></label><button class="btn">Créer les codes</button></form>
    <section class="carte"><h1>${l.length} élève${l.length > 1 ? 's' : ''}</h1>${l.some(p => !Noms.liste[p.code]) ? '<p class="note">Certains prénoms sont inconnus sur cet appareil. Recharge ta liste sauvegardée, ou écris-les ici.</p>' : ''}
    <ul class="codes">${l.map(p => `<li><code>${esc(p.code)}</code><input data-c="${esc(p.code)}" maxlength="24" value="${esc(Noms.liste[p.code] || '')}" placeholder="Prénom" aria-label="Prénom pour ${esc(p.code)}"></li>`).join('')}</ul>
    <div class="rangee"><button class="btn" data-pc ${l.length ? '' : 'disabled'}>Imprimer les cartes</button><button class="btn doux" data-sv ${l.length ? '' : 'disabled'}>Sauvegarder la liste</button><label class="btn doux">Recharger une liste<input type="file" id="fi" accept=".json" hidden></label></div>
    <p class="aide">Sauvegarde la liste sur ton ordinateur : sans elle, impossible de savoir quel code appartient à qui.</p></section>
    <section class="carte"><h1>Tablettes de la classe</h1><p>Affiche ce QR code sur ton écran et scanne-le une fois avec chaque tablette de l’école. Les élèves n’auront plus qu’à toucher leur prénom. À refaire si la liste change.</p>
    <button class="btn" data-tab ${l.some(p => Noms.liste[p.code]) ? '' : 'disabled'}>Préparer les tablettes</button></section>`;
  $('form', v).onsubmit = async e => {
    e.preventDefault(); const ns = $('#ns').value.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean).slice(0, 40); if (!ns.length) return $('#ns').focus();
    $('form .btn', v).disabled = true; let n = 0;
    try { for (const x of ns) { await Ligne.creerEleve(x); n++; } info(`${n} code${n > 1 ? 's' : ''} créé${n > 1 ? 's' : ''}. Pense à sauvegarder la liste.`); } catch { info(`${n} créé(s) sur ${ns.length}. Vérifie la connexion, puis ajoute les autres.`); }
    if (v.isConnected) voletCartes(v);
  };
  $$('[data-c]', v).forEach(i => i.onchange = () => i.value.trim() ? Noms.mettre(i.dataset.c, i.value.trim()) : Noms.oublier(i.dataset.c));
  $('[data-pc]').onclick = () => {
    const qr = l.map(p => qrCanvas(adresse(p.code), 6));
    imprimer(`<div class="planche">${l.map(p => `<div class="carte-eleve"><canvas></canvas><div>${kezako()}<b>${esc(Noms.liste[p.code] || '')}</b><span>Mon code secret</span><code>${esc(p.code)}</code></div></div>`).join('')}</div>`, ...qr);
  };
  $('[data-tab]').onclick = () => {
    const connus = l.filter(p => Noms.liste[p.code]), local = !/^https:/.test(location.protocol);
    // Tout est après le « # » : cette partie d'une adresse n'est jamais envoyée au site.
    const liste = connus.map(p => encodeURIComponent(Noms.liste[p.code].replace(/[~!]/g, ' ')) + '~' + p.code.replace('-', '')).join('!');
    const f = fenetre(`<h2>Scanne avec chaque tablette</h2>${local ? '<p class="note">La page n’est pas encore en ligne : ce QR code ne marchera pas sur les tablettes.</p>' : ''}<div class="qr-liste"></div><p>${connus.length} prénom${connus.length > 1 ? 's' : ''}${connus.length < l.length ? ` sur ${l.length} : complète d’abord les prénoms manquants` : ''}. <b>Réservé à l’école :</b> ce code contient toute la classe. Ne l’imprime pas et ne l’envoie pas aux familles ; elles reçoivent la carte de leur enfant.</p>`);
    try { const c = qrCanvas(new URL(CONFIG.menu, location.href).href + '#c=' + Ligne.classe + '&l=' + liste, 6); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'QR code des tablettes'); $('.qr-liste', f).append(c); }
    catch { $('.qr-liste', f).textContent = 'La liste est trop longue pour un QR code.'; }
  };
  $('[data-sv]').onclick = () => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(Noms.liste, null, 1)], { type: 'application/json' })); a.href = u; a.download = 'codes-eleves-CONFIDENTIEL.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
  $('#fi').onchange = async e => { try { const o = JSON.parse(await e.target.files[0].text()); let n = 0; for (const [c, nom] of Object.entries(o)) if (lireCode(c) === c && typeof nom === 'string') { Noms.mettre(c, nom); n++; } info(`${n} prénom${n > 1 ? 's' : ''} rechargé${n > 1 ? 's' : ''}.`); voletCartes(v); } catch { info('Ce fichier n’est pas une liste de codes.'); } };
}

/* ---------- Calendrier ---------- */
function semaineSuivante(s) { const d = new Date(s + 'T12:00'); do d.setDate(d.getDate() + 7); while (enConge(iso(d))); return iso(d); }
const porteeLocale = () => !(Ligne.active && Ligne.classe && Ligne.jeton);
async function sauverReglages() {
  try { await Reglages.sauver(); info(porteeLocale() ? 'Enregistré sur cet appareil.' : 'Enregistré pour toute la classe.'); }
  catch { info('Enregistré ici, mais pas en ligne. Reconnecte-toi dans « Résultats », puis « Dictées ».'); }
}
const notePortee = () => porteeLocale() ? `<p class="note">Ces changements ne valent que pour cet appareil. ${Ligne.active ? 'Connecte-toi dans « Résultats », puis « Dictées », pour les appliquer à toute la classe.' : 'Pour toute la classe, active le suivi en ligne ou modifie les fichiers (voir GUIDE.md).'}</p>` : '';

/* ---------- Choix des mots des grosses dictées de révision ---------- */
const PAR_DICTEE = 3;
let revVue = null; const brouillons = {}; // choix en cours, pas encore enregistrés
function voletRevisions(v) {
  const revs = ORDRE.filter(id => DICTEES[id].revision), auj = iso(new Date());
  const id = revVue ??= revs.find(r => Reglages.date(r) >= auj) || revs.at(-1), D = DICTEES[id], garde = D.choisis.map(m => m.mot);
  const choix = new Set(brouillons[id] || garde), total = D.sources.length * PAR_DICTEE, compte = s => DICTEES[s].mots.filter(m => choix.has(m.mot)).length;
  v.innerHTML = `<section class="carte"><h1>Mots des grosses dictées</h1><p>Choisis ${PAR_DICTEE} mots dans chacune des ${D.sources.length} dictées déjà vues. Ce sont les mots de l’aide pendant la dictée. Les exercices et les jeux reprennent tous les mots, et ceux que tu choisis y reviennent bien plus souvent, sans que les élèves le sachent.</p>${notePortee()}
    <div class="onglets revs" role="tablist">${revs.map(r => `<button role="tab" aria-selected="${r === id}" data-r="${r}">${DICTEES[r].titre}</button>`).join('')}</div>
    <p class="aide">Dictée ${dateFr(Reglages.date(id))}.</p>
    ${D.sources.map(s => `<fieldset class="source" data-s="${s}"><legend>${DICTEES[s].titre} <b></b></legend><div class="encodage choisir">${DICTEES[s].mots.map(m => `<button type="button" data-m="${esc(m.mot)}">${esc(m.mot)}</button>`).join('')}</div></fieldset>`).join('')}
    <div class="barre-choix"><button class="btn" data-g></button><button class="btn doux" data-h>Tirer au hasard</button><button class="lien" data-z>Revenir aux mots de départ</button></div></section>`;
  const maj = () => {
    $$('[data-m]', v).forEach(b => b.setAttribute('aria-pressed', choix.has(b.dataset.m)));
    $$('.source', v).forEach(f => { const n = compte(f.dataset.s); $('legend b', f).textContent = `${n}/${PAR_DICTEE}`; f.classList.toggle('complet', n === PAR_DICTEE); });
    const pareil = choix.size === garde.length && garde.every(m => choix.has(m)), b = $('[data-g]', v);
    if (pareil) delete brouillons[id]; else brouillons[id] = [...choix];
    b.disabled = pareil || D.sources.some(s => compte(s) !== PAR_DICTEE); b.textContent = pareil ? 'Choix enregistré' : `Enregistrer (${choix.size}/${total})`;
  };
  $$('[data-r]', v).forEach(b => b.onclick = () => { revVue = b.dataset.r; voletRevisions(v); });
  $$('[data-m]', v).forEach(b => b.onclick = () => {
    const m = b.dataset.m; if (choix.has(m)) choix.delete(m); else if (compte(b.closest('.source').dataset.s) >= PAR_DICTEE) return info(`Tu as déjà ${PAR_DICTEE} mots de cette dictée. Retire d’abord un mot.`); else choix.add(m);
    maj();
  });
  const remplacer = l => { choix.clear(); l.forEach(m => choix.add(m)); maj(); };
  $('[data-h]', v).onclick = () => remplacer(D.sources.flatMap(s => melange(DICTEES[s].mots).slice(0, PAR_DICTEE).map(m => m.mot)));
  $('[data-z]', v).onclick = () => remplacer(D.depart.map(m => m.mot));
  $('[data-g]', v).onclick = async e => { e.currentTarget.disabled = true; Reglages.data.revisions = { ...Reglages.data.revisions, [id]: [...choix] }; delete brouillons[id]; await sauverReglages(); if (onglet === 'revisions' && v.isConnected && revVue === id) voletRevisions(v); };
  maj();
}

/* Chaque dictée est une barre : elle commence le jour où elle s'ouvre aux élèves et finit le jour de la dictée */
let moisVu = null;
const plusJours = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };
const ecart = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const nomCourt = id => DICTEES[id].titre.replace('Révision', 'Rév.');
const debutBarre = id => Reglages.debut(id), poserBarre = (...x) => Reglages.poser(...x);
function voletDates(v) {
  const auj = iso(new Date()), c = Reglages.courante(); moisVu ??= Reglages.date(c).slice(0, 7);
  let essai = null; // barre en train d'être étirée : { id, o, d }
  v.innerHTML = `<section class="carte"><div class="mois"><button class="rond" data-m="-1" aria-label="Mois précédent">${I.retour}</button><h1></h1><button class="rond suivante" data-m="1" aria-label="Mois suivant">${I.retour}</button></div>
    ${notePortee()}
    <p class="aide">La barre commence le jour où la dictée <b>s’ouvre aux élèves</b> et finit le <b>jour de la dictée</b>. Tire un bout pour l’allonger ou la raccourcir, ou glisse le milieu pour tout déplacer. Touche-la pour écrire les dates.</p>
    <div class="agenda"><div class="noms">${['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map(x => `<b>${x}</b>`).join('')}</div><div class="semaines"></div></div>
    <div class="rangee"><label class="ligne">Par défaut, ouvrir<select id="ja">${[0, 1, 2, 3, 4, 5, 6, 7, 10, 14].map(n => `<option value="${n}" ${n === Reglages.jours ? 'selected' : ''}>${n ? `${n} jour${n > 1 ? 's' : ''} avant` : 'le jour même'}</option>`).join('')}</select></label></div>
    <p class="aide">Si l’ouverture tombe pendant un congé, elle est avancée au vendredi d’avant. Les barres que tu as étirées gardent ton choix.</p>
    <button class="lien" data-z>Revenir aux dates de départ</button></section>`;
  const zone = $('.semaines', v);
  const bouts = id => essai?.id === id ? essai : { o: debutBarre(id), d: Reglages.date(id) };
  const dessiner = () => {
    const [a, m] = moisVu.split('-').map(Number), un = new Date(a, m - 1, 1, 12), sem = [];
    let l = plusJours(iso(un), -((un.getDay() + 6) % 7)); do { sem.push(l); l = plusJours(l, 7); } while (l.slice(0, 7) === moisVu);
    $('.mois h1', v).textContent = un.toLocaleDateString('fr-BE', { month: 'long', year: 'numeric' });
    // chaque barre garde la même ligne d'une semaine à l'autre
    const vues = ORDRE.map(id => ({ id, ...bouts(id) })).filter(b => b.d >= sem[0] && b.o < l).sort((x, y) => x.o.localeCompare(y.o) || x.d.localeCompare(y.d)), libres = [];
    for (const b of vues) { let i = libres.findIndex(f => f < b.o); if (i < 0) i = libres.length; libres[i] = b.d; b.rang = i; }
    zone.innerHTML = sem.map(s => {
      const f = plusJours(s, 6), la = vues.filter(b => b.d >= s && b.o <= f), n = Math.max(1, ...la.map(b => b.rang + 1));
      return `<div class="semaine" style="grid-template-rows:auto repeat(${n},auto) 6px">${[0, 1, 2, 3, 4, 5, 6].map(i => { const j = plusJours(s, i); return `<div class="jour ${+j.slice(5, 7) === m ? '' : 'autre'} ${enConge(j) ? 'conge' : ''} ${j === auj ? 'auj' : ''}" data-j="${j}" style="grid-column:${i + 1}"><span>${+j.slice(8)}</span></div>`; }).join('')}${la.map(b => {
        const deb = b.o >= s, fin = b.d <= f, x = deb ? ecart(s, b.o) : 0, y = fin ? ecart(s, b.d) : 6, L = y - x + 1, D = DICTEES[b.id], ferme = Reglages.acces(b.id) === 'f', nom = nomCourt(b.id);
        return `<button class="barre-d ${D.revision ? 'rev' : ''} ${b.id === c ? 'prochaine' : ''} ${ferme ? 'fermee' : ''} ${deb ? 'deb' : ''} ${fin ? 'fin' : ''} ${essai?.id === b.id ? 'tenue' : ''}" data-p="${b.id}" ${deb || b.o < sem[0] && s === sem[0] ? '' : 'tabindex="-1"'} style="grid-column:${x + 1}/${y + 2};grid-row:${b.rang + 2};--n:${L}" aria-label="${D.titre}, ${ferme ? 'fermée' : 'ouvre ' + dateFr(b.o)}, dictée ${dateFr(b.d)}">${deb ? '<i class="bout" data-b="o"></i>' : ''}<span class="corps">${L > 1 || !fin ? `${ferme ? I.cadenas : ''}<em>${fin ? (deb ? 'ouvre' : '') : nom}</em>` : ''}</span>${fin ? `<span class="jourd" data-b="d">${nom}</span>` : ''}</button>`;
      }).join('')}</div>`;
    }).join('');
  };
  dessiner();
  const garder = async () => { await sauverReglages(); if (onglet === 'dates' && v.isConnected && !essai) voletDates(v); };
  const changerMois = n => { const [a, m] = moisVu.split('-').map(Number); moisVu = iso(new Date(a, m - 1 + n, 1, 12)).slice(0, 7); dessiner(); };
  $$('[data-m]', v).forEach(b => b.onclick = () => changerMois(+b.dataset.m));
  $('#ja', v).onchange = e => { Reglages.data.jours = +e.target.value; garder(); };
  $('[data-z]', v).onclick = async () => { if (await confirmer('Revenir aux dates de départ ?', 'Tes changements de dates et d’ouverture seront perdus.', 'Revenir')) { delete Reglages.data.dates; delete Reglages.data.acces; delete Reglages.data.ouvertures; delete Reglages.data.jours; garder(); } };

  const regler = id => {
    const f = fenetre(`<h2>${DICTEES[id].titre}</h2><label class="ligne">S’ouvre aux élèves le<input type="date" id="od" value="${debutBarre(id)}"></label><label class="ligne">Dictée le<input type="date" id="dd" value="${Reglages.date(id)}"></label>
      <label class="choix"><input type="checkbox" id="fe" ${Reglages.acces(id) === 'f' ? 'checked' : ''}><span><b>Garder fermée</b><small>Les élèves ne la voient pas, même après la date d’ouverture</small></span></label>
      <div class="rangee"><button class="btn" data-g>Enregistrer</button>${Reglages.ouverte(id) ? '' : '<button class="btn doux" data-now>Ouvrir maintenant</button>'}<button class="btn doux" data-s>Décaler d’une semaine, avec les suivantes</button></div>${DICTEES[id].revision ? '<button class="lien" data-ch>Choisir les mots de cette révision</button>' : ''}`);
    if (DICTEES[id].revision) $('[data-ch]', f).onclick = () => { f.fermer(); revVue = id; prof('revisions'); };
    $('[data-g]', f).onclick = () => {
      const o = $('#od', f).value, d = $('#dd', f).value, fe = $('#fe', f).checked;
      if (!o || !d) return info('Il faut les deux dates.');
      if (o > d) return info('L’ouverture doit être au plus tard le jour de la dictée.');
      f.fermer(); poserBarre(id, o, d, true); if (fe) Reglages.data.acces = { ...Reglages.data.acces, [id]: 'f' }; moisVu = d.slice(0, 7); garder();
    };
    if ($('[data-now]', f)) $('[data-now]', f).onclick = () => { const d = Reglages.date(id), o = debutBarre(id); f.fermer(); poserBarre(id, o < auj ? o : auj, d, true); garder(); };
    $('[data-s]', f).onclick = () => { const d0 = Reglages.date(id); f.fermer(); moisVu = semaineSuivante(d0).slice(0, 7); Reglages.data.dates = { ...Reglages.data.dates, ...Object.fromEntries(ORDRE.filter(x => Reglages.date(x) >= d0).map(x => [x, semaineSuivante(Reglages.date(x))])) }; garder(); };
  };

  /* Étirer ou déplacer. Le doigt est suivi par la zone entière, car les barres sont redessinées à chaque jour franchi. */
  zone.onclick = e => { const b = e.target.closest('.barre-d'); if (b && e.detail === 0) regler(b.dataset.p); }; // clavier
  zone.onpointerdown = e => {
    const el = e.target.closest('.barre-d'); if (!el || e.button || essai) return; e.preventDefault();
    const id = el.dataset.p, bout = e.target.closest('[data-b]')?.dataset.b || 'tout', o0 = debutBarre(id), d0 = Reglages.date(id), auto = o0 === Reglages.ouvertureAuto(id), mois0 = moisVu;
    const jourSous = (x, y) => document.elementsFromPoint(x, y).find(n => n.classList?.contains('jour') && zone.contains(n))?.dataset.j;
    const x0 = e.clientX, y0 = e.clientY, pris = jourSous(x0, y0); let px = x0, py = y0, bulle = null, depuis = 0; if (!pris) return;
    try { zone.setPointerCapture(e.pointerId); } catch {}
    const suivre = () => {
      const j = jourSous(px, py); if (j) {
        let { o, d } = { o: o0, d: d0 }; const n = ecart(pris, j);
        if (bout === 'o') { o = plusJours(o0, n); if (o > d0) o = d0; }
        else if (bout === 'd') { d = plusJours(d0, n); if (d < o0) d = o0; }
        else { d = plusJours(d0, n); o = auto ? Reglages.ouvertureAuto(id, d) : plusJours(o0, n); }
        if (o !== essai.o || d !== essai.d) { essai = { id, o, d }; dessiner(); }
      }
      const court = { weekday: 'short', day: 'numeric', month: 'short' };
      bulle.innerHTML = `<b>${nomCourt(id)}</b>${bout === 'd' ? '' : `<span>ouvre ${dateFr(essai.o, court)}</span>`}${bout === 'o' ? '' : `<span>dictée ${dateFr(essai.d, court)}</span>`}`;
      bulle.style.left = Math.max(90, Math.min(innerWidth - 90, px)) + 'px'; bulle.style.top = Math.max(76, py - 24) + 'px';
    };
    // au-dessus ou en dessous du mois : la page défile, puis le mois change
    const horloge = setInterval(() => {
      if (!essai) return; const r = zone.getBoundingClientRect(), haut = py < Math.max(r.top, 30), bas = py > Math.min(r.bottom, innerHeight - 30);
      if (!haut && !bas) return depuis = 0;
      if (haut && r.top < 0 || bas && r.bottom > innerHeight) { depuis = 0; scrollBy(0, haut ? -24 : 24); return suivre(); }
      if ((depuis += 60) >= 600) { depuis = -300; changerMois(haut ? -1 : 1); }
    }, 60);
    zone.onpointermove = q => { if (q.pointerId !== e.pointerId) return; px = q.clientX; py = q.clientY; if (!essai) { if (Math.hypot(px - x0, py - y0) < 6) return; essai = { id, o: o0, d: d0 }; bulle = document.createElement('div'); bulle.className = 'bulle-date'; document.body.append(bulle); dessiner(); } suivre(); };
    const fin = q => {
      if (q.pointerId !== e.pointerId) return;
      clearInterval(horloge); zone.onpointermove = zone.onpointerup = zone.onpointercancel = null; bulle?.remove(); const t = essai; essai = null;
      if (q.type !== 'pointerup') { moisVu = mois0; return dessiner(); }
      if (!t) return regler(id);
      if (t.o === o0 && t.d === d0) return dessiner();
      poserBarre(id, t.o, t.d, bout === 'o'); garder();
    };
    zone.onpointerup = fin; zone.onpointercancel = fin;
  };
}

/* ---------- QR code ---------- */
function voletQr(v) {
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname) || location.protocol === 'file:';
  const url = adresse();
  const manque = Ligne.active && !Ligne.classe;
  v.innerHTML = `<section class="carte qr"><h1>Le QR code du site</h1><p>Il ouvre le menu principal : les exercices de l’école et les dictées. Le même pour tous les élèves.</p>
    ${local ? '<p class="note">La page n’est pas encore en ligne : ce QR code ne marchera pas chez les élèves. Reviens ici depuis l’adresse publique.</p>' : ''}
    ${manque ? `<p class="note">Crée d’abord ta classe : le QR code doit contenir son code pour que le suivi fonctionne.</p>${Ligne.jeton ? '<button class="btn" data-cree>Créer ma classe</button>' : '<button class="btn" data-co>Me connecter</button>'}` : `<div class="a-imprimer"><h2>Entraîne-toi avec Prof Kézako !</h2><div class="code"></div>${kezako()}<p>Scanne ce code, puis écris ton prénom${Ligne.active ? ' et le code secret de ta carte' : ''}.</p></div><p class="adresse">${esc(url)}</p><div class="rangee"><button class="btn" data-dl>Télécharger l’image</button><button class="btn doux" data-im>Imprimer l’affiche</button></div>`}</section>`;
  if (!manque) {
    try { const c = qrCanvas(url); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'QR code'); $('.code', v).append(c);
      $('[data-dl]').onclick = () => { const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'qr-prof-kezako.png'; a.click(); };
    } catch { $('.code', v).textContent = 'Adresse trop longue pour un QR code.'; }
    $('[data-im]').onclick = () => imprimer($('.a-imprimer', v).outerHTML, $('.code canvas', v));
  }
  if ($('[data-co]')) $('[data-co]').onclick = () => prof('suivi');
  if ($('[data-cree]')) $('[data-cree]').onclick = async e => { e.target.disabled = true; try { await Ligne.trouverClasse() || await Ligne.creerClasse(); prof(); } catch { info('Création impossible. Vérifie les règles Firestore.'); e.target.disabled = false; } };
}

/* ---------- Réglages des dictées ---------- */
function voletReglages(v) {
  v.innerHTML = `<form class="carte formulaire"><h1>Réglages des dictées</h1>${notePortee()}
    <label>Code de l’espace prof<input id="cp" inputmode="numeric" maxlength="12" autocomplete="off" placeholder="Nouveau code"></label>
    <label class="choix"><input type="checkbox" id="li" ${Reglages.libre ? 'checked' : ''}><span><b>Ouvrir tous les niveaux</b><small>Sinon, il faut 60 % à un niveau pour ouvrir le suivant.</small></span></label>
    <button class="btn">Enregistrer</button></form>`;
  $('form', v).onsubmit = async e => { e.preventDefault(); const c = $('#cp').value.trim(); if (c && c.length < 4) return info('Choisis un code d’au moins 4 caractères.'); if (c) Reglages.data.codeProf = c; Reglages.data.libre = $('#li').checked; await sauverReglages(); $('#cp').value = ''; };
}
