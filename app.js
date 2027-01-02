/* Écrans de l'élève */
let P = null;
function page(html, cls = '') {
  $('#app').className = cls; $('#app').innerHTML = html;
  $$('.confettis').forEach(c => c.remove());
  scrollTo(0, 0);
}
let suiteRetour = null;
const entete = (titre, retour) => { suiteRetour = retour; return `<header class="tete"><button class="rond" data-retour aria-label="Retour">${I.retour}</button><h2>${esc(titre)}</h2></header>`; };
document.addEventListener('click', e => { if (e.target.closest('[data-retour]')) { Voix.stop(); suiteRetour?.(); } });
const ecran = (html, cls = '') => page(html, 'ecran ' + cls); // écran d'élève : tient sans défiler
const ouvert = (id, n) => n <= 1 || Reglages.libre || (P.d[id]?.n[n - 1] || 0) >= 60;
const niveauEtoiles = pc => pc === 100 ? 3 : pc >= 80 ? 2 : pc >= 60 ? 1 : 0;
const progres = (p, id) => { const n = p.d[id]?.n || []; return [1, 2, 3, 4].reduce((s, i) => s + niveauEtoiles(n[i] || 0), 0) / 12; };

/* Flèche vers le menu principal (ou vers « Mes jeux » si l'élève vient d'une tuile) */
const versMenu = () => `<a class="rond menu" href="${CONFIG.menu}${Tuile.etat ? '#ecole' : ''}" aria-label="Retour au menu principal">${I.retour}</a>`;

/* ---------- Prénom ---------- */
function connexion() {
  P = null; for (const k of ['dk-invite', 'jeux-invite-res', 'jeux-invite-scores', 'jeux-invite-serie']) sessionStorage.removeItem(k);
  const partagee = !!localStorage.getItem('jeux-partagee'), l = Profils.tous(), enLigne = Ligne.active && Ligne.classe;
  ecran(`<div class="heros">${decor()}${kezako({}, 'danse')}${versMenu()}</div>
    <div class="carte"><h1>Les dictées de Prof Kézako</h1>
    ${l.length ? `<div class="prenoms">${l.map(p => `<button class="btn doux mini" data-id="${p.id}">${esc(p.nom)}</button>`).join('')}</div>` : ''}
    ${partagee ? '<button class="btn mini" data-invite>👋 Invité : je viens d’une autre classe</button>' : ''}
    <form><label>${l.length ? 'Ou écris ton prénom' : 'Comment t’appelles-tu ?'}<input id="prenom" maxlength="24" placeholder="Ton prénom" autocomplete="off" autocapitalize="words" spellcheck="false"></label>
    ${enLigne ? `<label>Ton code secret (sur ta carte)<input id="secret" maxlength="20" placeholder="renard-1234" autocomplete="off" autocapitalize="none" spellcheck="false"></label>` : ''}
    <button class="btn grand">C’est parti !</button></form>
    <p class="aide">${enLigne ? 'Ton prénom reste sur cet appareil. Pas de carte ? Laisse le code vide.' : 'Ton prénom reste sur cet appareil.'}</p>
    ${surOrdinateur() ? '<button class="lien" data-prof>Espace prof</button>' : ''}</div>`, 'entree');
  $$('[data-id]').forEach(b => b.onclick = () => entrer(l.find(p => p.id === b.dataset.id)));
  if ($('[data-invite]')) $('[data-invite]').onclick = () => entrer(Profils.invite());
  if ($('[data-prof]')) $('[data-prof]').onclick = () => ouvrirProf();
  $('form').onsubmit = async e => {
    e.preventDefault(); const brut = $('#prenom').value.trim().replace(/\s+/g, ' '), id = slug(brut), nom = brut && brut[0].toUpperCase() + brut.slice(1);
    if (!id) return $('#prenom').focus();
    const saisi = $('#secret')?.value.trim(), code = lireCode(saisi), sans = l.find(p => p.id === id);
    if (saisi && !code) { info('Un code ressemble à « renard-1234 ». Regarde ta carte.'); return $('#secret').focus(); }
    if (!code) return entrer(sans || normaliser({ id, nom }));
    const connu = l.find(p => p.code === code); if (connu) return entrer(connu);
    const b = $('form .btn'); b.disabled = true;
    let d; try { d = await Ligne.lireEleve(code); } catch { b.disabled = false; return info('Pas d’internet ? Réessaie, ou laisse le code vide.'); }
    b.disabled = false;
    if (!d) { info('Ce code n’existe pas. Regarde bien ta carte.'); return $('#secret').focus(); }
    const p = sans && !sans.code ? sans : normaliser({ id: id + '-' + code, nom });
    fusionner(p, d); p.code = code; entrer(p);
  };
}
function entrer(p) { P = p; p.id === INVITE ? oublier('dernier') : ecrire('dernier', p.id); try { p.id === INVITE ? sessionStorage.setItem('jeux-qui', 'sans') : p.code ? sessionStorage.setItem('jeux-qui', p.code) : sessionStorage.removeItem('jeux-qui'); } catch {} Profils.sauver(p); Son.jouer('ok'); accueil(); if (!P.visite) Visite.lancer(); }

/* ---------- Accueil ---------- */
const barre = () => `<header class="tete">${versMenu()}<button class="joueur" data-changer aria-label="Changer d’élève"><i>${esc(P.nom[0])}</i><span>${esc(P.nom)}</span></button>${serie(P) > 1 ? `<span class="bourse serie" aria-label="${serie(P)} jours d’affilée">${serie(P)} <svg class="ic" viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2.500-7 1.500 1 2 2 2 3 1.500-2 2-5 1.500-8z" fill="#ff7a59" stroke="#d94f2b" stroke-width="1.300" stroke-linejoin="round"/></svg></span>` : ''}<span class="bourse" aria-label="${solde(P)} étoiles">${solde(P)} ${I.etoile}</span><button class="rond" data-reglages aria-label="Réglages">${I.roue}</button></header>`;
function accueil() {
  if (!P) return connexion();
  const c = Reglages.proposee(), d = DICTEES[c], j = c && Reglages.date(c), auj = iso(new Date()), pr = Reglages.prochaine();
  const quand = !c ? 'Les dictées ouvrent bientôt.' : j === auj ? 'La dictée, c’est aujourd’hui !' : j > auj ? `Dictée ${dateFr(j)}.` : pr ? `${DICTEES[pr].titre} ouvre ${dateFr(Reglages.ouverture(pr))}. En attendant, révise les mots déjà vus.` : 'Toutes les dictées sont passées. Bravo !';
  ecran(`${barre()}
    <section class="heros">${decor(P.equipe.decor)}<div class="habiller"><button class="kez" data-kez aria-label="Prof Kézako">${kezako(P.equipe, 'flotte')}</button><button class="pastille vet" data-vest>${I.chapeau} Habiller</button></div>
      <div class="appel"><div class="bulle">${quand}</div>
      ${c ? `<button class="btn grand" data-d="${c}">${j >= auj ? 'Je prépare' : 'Je révise'} : ${d.titre}</button>` : ''}</div></section>
    <div class="cartes">${ORDRE.map((id, i) => { const q = progres(P, id), o = Reglages.ouverte(id); return `<button class="dictee h${i % 6} ${id === c ? 'encours' : ''} ${DICTEES[id].revision ? 'rev' : ''} ${o ? '' : 'verrou'}" data-d="${id}" aria-label="${DICTEES[id].titre}, ${o ? Math.round(q * 100) + ' % réussi' : 'pas encore ouverte'}"><small>${DICTEES[id].revision ? 'Révis.' : 'VOB'}</small><b>${DICTEES[id].court}</b>${o ? `<span class="jauge"><i style="width:${q * 100}%"></i></span>` : I.cadenas}</button>`; }).join('')}
    <button class="dictee tous" data-mots><small>Tous les</small><b>mots</b></button></div>`, 'accueil');
  $$('[data-d]').forEach(b => b.onclick = () => dictee(b.dataset.d));
  $('[data-mots]').onclick = () => c ? listeMots(c, accueil) : info('Aucune dictée n’est encore ouverte.');
  $('[data-vest]').onclick = () => vestiaire();
  $('[data-changer]').onclick = connexion;
  $('[data-reglages]').onclick = reglagesSon;
}
const fermee = id => { if (Reglages.ouverte(id)) return false; Son.jouer('non'); info(Reglages.acces(id) === 'f' ? 'Cette dictée est fermée pour le moment.' : `${DICTEES[id].titre} ouvre ${dateFr(Reglages.ouverture(id))}.`); return true; };

/* ---------- Tous les mots, une dictée par page ---------- */
function listeMots(id, retour, page = 0) {
  const ouvertes = ORDRE.filter(x => Reglages.ouverte(x)), D = DICTEES[id], liste = D.revision ? DICTEES[D.sources[page]].mots : D.mots, i = ouvertes.indexOf(id), aller = n => { Voix.stop(); listeMots(ouvertes[n], retour); };
  ecran(`${entete('Les mots', retour)}
    <nav class="choix-liste"><button class="rond" data-av ${i ? '' : 'disabled'} aria-label="Dictée précédente">${I.retour}</button><select aria-label="Choisir une dictée">${ouvertes.map(x => `<option value="${x}" ${x === id ? 'selected' : ''}>${DICTEES[x].titre}</option>`).join('')}</select><button class="rond suivante" data-ap ${i < ouvertes.length - 1 ? '' : 'disabled'} aria-label="Dictée suivante">${I.retour}</button></nav>
    ${D.revision ? `<div class="pages" role="tablist">${D.sources.map((s, k) => `<button role="tab" aria-selected="${k === page}" data-page="${k}">VOB ${s}</button>`).join('')}</div>` : ''}
    <div class="liste-mots" style="--m:${liste.length}">${liste.map((m, k) => `<button data-i="${k}">${I.son}<span>${pieges(m.mot)}</span></button>`).join('')}</div>
    <p class="legende">Touche un mot pour l’écouter. <em>Accents et traits</em> en rose, <u>lettres doubles</u> soulignées.</p>
    <button class="btn" data-go>Je m’entraîne : ${D.titre}</button>`, 'mots');
  const vu = () => { if (!P) return; const d = dossier(P, id); if (!d.n[0]) { d.n[0] = 100; Profils.sauver(P); } };
  $$('[data-i]').forEach(b => b.onclick = () => { $$('.lu').forEach(x => x.classList.remove('lu')); b.classList.add('lu'); const m = liste[b.dataset.i]; Voix.dire([m.dire, m.phrase]); vu(); });
  $$('[data-page]').forEach(b => b.onclick = () => { Voix.stop(); listeMots(id, retour, +b.dataset.page); });
  $('.choix-liste select').onchange = e => { Voix.stop(); listeMots(e.target.value, retour); };
  $('[data-av]').onclick = () => aller(i - 1); $('[data-ap]').onclick = () => aller(i + 1);
  $('[data-go]').onclick = () => { Voix.stop(); vu(); dictee(id); };
}
function reglagesSon() {
  const f = fenetre(`<h2>Réglages</h2>
    <label class="ligne"><input type="checkbox" id="br" ${lire('bruitages', true) ? 'checked' : ''}> Bruitages du jeu</label>
    ${Voix.liste.length ? `<label class="ligne">Voix qui lit les mots<select id="vx">${Voix.liste.map(v => `<option ${v === Voix.choisie ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select></label>` : '<p>Aucune voix française trouvée sur cet appareil. Un adulte peut en ajouter une dans les réglages de synthèse vocale.</p>'}
    <button class="btn" data-t>${I.son} Essayer la voix</button>${P ? '<button class="btn doux" data-visite>Revoir la visite guidée</button>' : ''}${surOrdinateur() ? '<button class="lien" data-prof>Espace prof</button>' : ''}`);
  if (P) $('[data-visite]', f).onclick = () => { f.fermer(); Visite.lancer(); };
  if ($('[data-prof]', f)) $('[data-prof]', f).onclick = () => { f.fermer(); ouvrirProf(); };
  $('#br', f).onchange = e => ecrire('bruitages', e.target.checked);
  if ($('#vx', f)) $('#vx', f).onchange = e => { ecrire('voix', e.target.value); Voix.dire('Voici la voix qui lit les mots.'); };
  $('[data-t]', f).onclick = () => Voix.dire('Voici la voix qui lit les mots.');
}

/* ---------- Une dictée : la carte au trésor et les jeux ---------- */
const ETAPES = ['J’observe', 'À compléter', 'En désordre', 'J’écris', 'Comme en vrai'];
const LIEUX = [[24, 87, 10, 66], [60, 69, 30, 36], [24, 50, 50, 66], [60, 31, 70, 36], [24, 12, 90, 66]]; // x, y debout puis couché
function dictee(id, vue = 'parcours') {
  if (fermee(id)) return $('.accueil') || accueil();
  const D = DICTEES[id], d = P.d[id] || { n: [0, 0, 0, 0, 0], j: {} }, fr = fragiles(P, id), fini = progres(P, id) === 1;
  const prochain = [0, 1, 2, 3, 4].find(i => i ? d.n[i] < 60 : !d.n[0]) ?? [1, 2, 3, 4].find(i => d.n[i] < 100) ?? 4;
  const conseil = fini ? 'Tu connais tout par cœur, chapeau !' : fr.length > 2 ? 'Quelques mots te résistent. Retravaille-les.' : ['Commence par bien observer les mots.', 'Complète les mots avec les bonnes lettres.', 'Remets toutes les lettres dans l’ordre.', 'Maintenant, écris les mots sans aide.', 'Dernière étape : comme le jour de la dictée !'][prochain];
  const pose = i => `--px:${LIEUX[i][0]}%;--py:${LIEUX[i][1]}%;--lx:${LIEUX[i][2]}%;--ly:${LIEUX[i][3]}%`;
  ecran(`${entete(D.titre, accueil)}
    <div class="onglets deux" role="tablist"><button role="tab" aria-selected="${vue === 'parcours'}" data-vue="parcours">Mon parcours</button><button role="tab" aria-selected="${vue === 'jeux'}" data-vue="jeux">Les jeux</button></div>
    ${vue === 'jeux' ? `<div class="jeux">${JEUX.map((j, i) => `<button class="jeu h${i % 6}" data-j="${j.id}"><svg viewBox="0 0 100 60" aria-hidden="true">${j.svg}</svg><b>${j.nom}</b>${etoiles(d.j[j.id] || 0)}</button>`).join('')}</div>` : `
    <section class="monde">${decor(P.equipe.decor)}
      <svg class="route debout" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M24 87C24 76 60 81 60 69S24 62 24 50 60 43 60 31 24 24 24 12"/><path class="pointille" d="M24 87C24 76 60 81 60 69S24 62 24 50 60 43 60 31 24 24 24 12"/></svg>
      <svg class="route couche" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M10 66C20 66 20 36 30 36S40 66 50 66 60 36 70 36 80 66 90 66"/><path class="pointille" d="M10 66C20 66 20 36 30 36S40 66 50 66 60 36 70 36 80 66 90 66"/></svg>
      ${ETAPES.map((t, i) => { const o = ouvert(id, i), ok = i ? d.n[i] >= 60 : d.n[0]; return `<button class="stop ${o ? '' : 'ferme'} ${ok ? 'fait' : ''} ${i === prochain ? 'ici' : ''}" style="${pose(i)}" data-n="${i}" aria-label="${NIVEAUX[i].titre}${o ? i && d.n[i] ? `, ${d.n[i]} %` : '' : ', fermé'}"><span class="num">${o ? (i || I.son) : I.cadenas}</span><span class="nom"><b>${t}</b>${i ? etoiles(niveauEtoiles(d.n[i])) : ok ? I.ok : ''}</span></button>`; }).join('')}
      <button class="kez marcheur" data-kez aria-label="Prof Kézako" style="--px:${LIEUX[prochain][0] < 40 ? 83 : 20}%;--py:${LIEUX[prochain][1]}%;--lx:${LIEUX[prochain][2]}%;--ly:${LIEUX[prochain][3]}%">${kezako(P.equipe, fini ? 'danse' : 'flotte')}</button></section>`}
    <p class="bulle seule" aria-live="polite">${vue === 'jeux' ? 'Choisis un jeu. Tous se jouent avec les mots de cette dictée.' : conseil}</p>
    <footer class="actions pied"><button class="btn grand" data-n="${prochain}">${prochain ? `Niveau ${prochain}` : 'J’observe les mots'}</button>${fr.length ? `<button class="btn fr" data-fr>${fr.length} mot${fr.length > 1 ? 's' : ''} à revoir</button>` : `<button class="btn doux" data-liste>Voir les mots</button>`}</footer>`, 'dico');
  $$('[data-vue]').forEach(b => b.onclick = () => dictee(id, b.dataset.vue));
  $$('[data-n]').forEach(b => b.onclick = () => ouvert(id, +b.dataset.n) ? lancerNiveau(id, +b.dataset.n) : (Son.jouer('non'), info(`Réussis 60 % du niveau ${b.dataset.n - 1} pour l’ouvrir.`)));
  if ($('[data-fr]')) $('[data-fr]').onclick = () => lancerErreurs(id, fr);
  if ($('[data-liste]')) $('[data-liste]').onclick = () => listeMots(id, () => dictee(id));
  $$('[data-j]').forEach(b => b.onclick = () => JEUX.find(j => j.id === b.dataset.j).lancer(id));
}

/* ---------- Vestiaire ---------- */
function vestiaire(type = 'chapeau') {
  ecran(`${entete('Le vestiaire', accueil)}
    <section class="heros vest">${decor(P.equipe.decor)}<button class="kez" data-kez aria-label="Prof Kézako">${kezako(P.equipe, 'flotte')}</button><span class="bourse">${solde(P)} ${I.etoile}</span></section>
    <div class="onglets" role="tablist">${Object.entries(TYPES).map(([k, t]) => `<button role="tab" aria-selected="${k === type}" data-t="${k}">${t}</button>`).join('')}</div>
    <div class="objets">${Object.entries(OBJETS).filter(([, o]) => o.type === type).map(([id, o]) => { const a = P.objets.includes(id), m = P.equipe[type] === id, peut = solde(P) >= o.prix; return `<button class="objet ${m ? 'mis' : ''} ${a || peut ? '' : 'cher'}" data-o="${id}">${type === 'decor' ? decor(id) : kezako({ [type]: id })}<b>${o.nom}</b><small>${m ? 'Porté' : a ? 'À toi' : `${o.prix} ${I.etoile}`}</small></button>`; }).join('')}</div>`, 'vestiaire');
  $$('[data-t]').forEach(b => b.onclick = () => vestiaire(b.dataset.t));
  $$('[data-o]').forEach(b => b.onclick = async () => {
    const id = b.dataset.o, o = OBJETS[id];
    if (!P.objets.includes(id)) {
      if (solde(P) < o.prix) return Son.jouer('non'), info(`Encore ${o.prix - solde(P)} étoiles à gagner !`);
      if (!await confirmer(o.nom, `Tu l’échanges contre ${o.prix} étoiles ?`, 'Oui !', 'Non')) return;
      P.depense += o.prix; P.objets.push(id); P.equipe[type] = id; confettis(60); Son.jouer('fete');
    } else { if (P.equipe[type] === id) delete P.equipe[type]; else P.equipe[type] = id; Son.jouer('pop'); }
    Profils.sauver(P); vestiaire(type);
  });
}

/* ---------- Tablette partagée de la classe : on oublie l'élève après 10 minutes sans rien toucher ---------- */
if (localStorage.getItem('jeux-partagee')) {
  const REPOS = 10 * 60000, dernierGeste = () => +localStorage.getItem('jeux-actif') || 0;
  const verifier = () => {
    if (Date.now() - dernierGeste() < REPOS || Aide.o || !P || $('.prof')) return false;
    sessionStorage.removeItem('jeux-qui'); oublier('dernier'); location.replace(CONFIG.menu); return true;
  };
  localStorage.setItem('jeux-actif', Date.now());
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { if (!verifier()) localStorage.setItem('jeux-actif', Date.now()); }, true);
  setInterval(verifier, 20000);
}

/* Nouvelle version envoyée sur GitHub : la page se recharge seule, jamais pendant un jeu ni pendant qu'on écrit */
const Maj = {
  page: +/v=(\d+)/.exec(document.querySelector('script[src^="app.js"]').src)?.[1] || 0, neuve: 0, vu: Date.now(), geste: Date.now(),
  async chercher() {
    if (document.hidden || Date.now() - this.vu < 5 * 60000) return;
    this.vu = Date.now();
    try { const r = await fetch(location.pathname + '?maj=' + Date.now(), { cache: 'no-store' }); if (r.ok) this.neuve = +/app\.js\?v=(\d+)/.exec(await r.text())?.[1] || 0; } catch { /* hors ligne */ }
    this.appliquer();
  },
  appliquer() {
    if (this.neuve <= this.page || Date.now() - this.geste < 8000 || !(document.querySelector('.accueil, .entree') && !document.querySelector('.voile') && !Visite.v && ![...document.querySelectorAll('input')].some(i => i.value))) return;
    // Un seul essai toutes les 10 minutes : le site peut encore servir l'ancienne page quelques minutes.
    try { if (Date.now() - (+sessionStorage.getItem('jeux-maj') || 0) < 10 * 60000) return; sessionStorage.setItem('jeux-maj', Date.now()); } catch { return; }
    location.reload();
  },
};
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { Maj.geste = Date.now(); }, true);
document.addEventListener('visibilitychange', () => Maj.chercher());
setInterval(() => Maj.chercher(), 60000); setInterval(() => Maj.appliquer(), 5000);

/* ---------- Démarrage ---------- */
addEventListener('hashchange', () => { if (/[#&]c=/.test(location.hash)) location.reload(); }); // QR code scanné alors que la page est déjà ouverte
(async () => {
  const c = /[#&]c=([a-z0-9]{6,20})\b/.exec(location.hash)?.[1]; if (c) ecrire('code-classe', c);
  const aide = +(/[#&]aide=([1-4])\b/.exec(location.hash)?.[1] || 0); // QR code d'aide scanné par le prof
  if (aide) { Voix.charger(); history.replaceState(null, '', location.pathname + location.search); oublier('classe'); await Reglages.charger(); return departAide(aide); }
  if (c) return location.replace(CONFIG.menu + location.hash); // carte d'élève (même ancienne) : on entre par le menu principal
  Voix.charger();
  const enCours = lire('classe'), dernier = lire('dernier');
  if (enCours?.aide && enCours.n) { P = Profils.tous().find(p => p.id === dernier) || null; Aide.o = enCours; Aide.montrer(false); return Reglages.charger(); }
  P = Profils.tous().find(p => p.id === dernier) || (localStorage.getItem('jeux-partagee') && sessionStorage.getItem('jeux-qui') === 'sans' ? Profils.invite() : null);
  // Arrivée depuis l'espace prof commun : #prof ou #prof=suivi
  const voulu = /^#prof(?:=(\w+))?$/.exec(location.hash);
  if (voulu) {
    if (ONGLETS[voulu[1]]) onglet = voulu[1];
    if (Ligne.jeton && !Ligne.classe) try { await Ligne.trouverClasse(); } catch {}
    await Reglages.charger();
    accueil(); ouvrirProf(); return;
  }
  accueil();
  await Reglages.charger();
  if ($('.accueil') && P && !Visite.v) accueil();
  if ($('.accueil') && P && !P.visite && !Visite.v) Visite.lancer();
  const renvoyer = () => Profils.tous().filter(p => p.attente && p.id !== P?.id).concat(P || []).forEach(p => Ligne.envoyer(p));
  renvoyer(); addEventListener('online', renvoyer);
})();
