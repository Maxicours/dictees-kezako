"use strict";
/* Le moteur de nos jeux, commun à toutes les matières.
   Une matière remplit MAISON : { identifiant LearningApps : chapitre }. Le chapitre remplace alors la collection
   du même identifiant ; pour retrouver LearningApps, il suffit de retirer sa ligne dans le fichier de sa matière.
   Un chapitre : comp (numéro du cahier), niveaux, jeux (liste par niveau), lecon(), et ses contenus :
   questions(n), paires(n), tri(n), chasse(n), vf(n). */
const MAISON = {};
const JEUX = {
  entrainement: ["✏️", "Je m'entraîne"], assoc: ["🔗", "Les paires"], memory: ["🃏", "Memory"], chasse: ["🔍", "La chasse"],
  vf: ["👍", "Vrai ou faux"], ordre: ["🪜", "Dans l'ordre"], tri: ["🧺", "Je range"], course: ["🐎", "La course"], chrono: ["⏱️", "Le chrono"],
};
const REUSSI = 60; // % pour conseiller le niveau suivant
const hasard = l => l[Math.floor(Math.random() * l.length)];
function melanger(l) { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; }
const nbEtoiles = pc => pc === 100 ? 3 : pc >= 80 ? 2 : pc >= REUSSI ? 1 : 0;
const cleDe = x => typeof x === "object" ? JSON.stringify(x) : String(x);
/* Un contenu de carte est un texte, un nombre, une horloge { horloge: [h, m] } ou une fraction dessinée { dessin: [forme, n, d] } */
/* Des phrases plutôt que des mots : les cartes deviennent plus larges */
const longues = l => l.some(x => !estImage(x) && String(x).length > 16) ? " longues" : "";
const estImage = x => typeof x === "object" && x !== null;
const voir = x => x?.horloge ? horloge(...x.horloge) : x?.dessin ? forme(...x.dessin) : x?.droite ? dessinDroite(...x.droite) : x?.fig ? dessinFig(...x.fig) : riche(typeof x === "number" ? ecrireNombre(x) : x);
const nomDe = x => x?.nom ? x.nom : x?.dessin ? `${x.dessin[1]}/${x.dessin[2]}` : x?.horloge ? mots(...x.horloge) : x?.droite ? String(x.droite[0] + x.droite[1] * x.droite[2]) : String(x);
/* « 3/4 » dans un texte s'affiche comme au cahier : 3 au-dessus de 4 */
function riche(x) {
  const l = String(x).split(/(\d+\/\d+)/);
  if (l.length === 1) return l[0];
  return el("span", { class: "riche" }, ...l.map((t, i) => { if (!(i % 2)) return t; const [n, d] = t.split("/"); return el("span", { class: "fr" }, el("span", {}, n), el("i", {}, "/"), el("span", {}, d)); }));
}
/* La bonne réponse et 3 mauvaises, toutes différentes */
function choixDe(q) {
  if (q.fixe) return q.fixe; // toujours le même ordre : <, =, >
  const vus = new Set([cleDe(q.r)]), faux = [];
  for (const x of q.leurres) if (faux.length < 3 && !vus.has(cleDe(x))) { vus.add(cleDe(x)); faux.push(x); }
  return melanger([q.r, ...faux]);
}

const rangEtoiles = n => el("span", { class: "etoiles", role: "img", "aria-label": `${n} étoile${n > 1 ? "s" : ""} sur 3` }, ...[1, 2, 3].map(i => el("i", { class: i <= n ? "" : "vide" }, "⭐")));
const bravo = () => hasard(["Bravo !", "Super !", "Bien joué !", "Oui !"]);
const bouton = (texte, onclick, classe = "btn grand", plus = {}) => el("button", { type: "button", class: classe, onclick, ...plus }, texte);

/* ---------- Écrans d'un chapitre : les niveaux, puis les jeux du niveau, puis le jeu ---------- */
function ecranChapitre(c, [niveau, jeu], retour, essai) {
  const m = MAISON[c.id], ici = [essai ? "essai" : "jeu", c.id];
  const score = n => Eleves.resultats.m[`${m.comp}.${n}`] || 0, ferme = n => !essai && !niveauxOuverts(c.id).includes(n); // tout est ouvert, sauf si le prof choisit des niveaux
  const etoiles = (n, j) => Eleves.resultats.m[`${m.comp}.${n}-${j}`] || 0, gagnes = n => m.jeux[n].filter(j => etoiles(n, j)).length;
  if (niveau === "0") return [entete(c.titre, lien(...ici)), ...m.lecon(c), el("div", { class: "pied" }, el("a", { class: "btn grand", href: lien(...ici, "1") }, "Je joue !"))];
  if (["1", "2", "3"].includes(niveau) && !ferme(+niveau)) {
    const n = +niveau;
    if (m.jeux[n].includes(jeu)) return partie(c, n, jeu, ici, essai);
    return [entete(`${c.titre} · niveau ${n}`, lien(...ici)), scene(gagnes(n) === m.jeux[n].length ? "Tu as tout gagné ici !" : "Choisis un jeu !"),
      el("div", { class: "cartes choixJeu " + couleur(c.branche) }, ...m.jeux[n].map(j => el("a", { class: "carteJeu", href: lien(...ici, String(n), j) },
        el("span", { class: "vignette", "aria-hidden": "true" }, JEUX[j][0]), el("b", {}, JEUX[j][1]), rangEtoiles(etoiles(n, j)))))];
  }
  const suivant = [1, 2, 3].find(n => !ferme(n) && score(n) < REUSSI);
  return [entete(c.titre, retour), scene(suivant ? !score(suivant) && ![1, 2, 3].some(n => score(n) >= REUSSI) ? `Commence par le niveau ${suivant} !` : `Bravo ! Essaie le niveau ${suivant} !` : "Bravo, tu connais ce chapitre !"),
    el("div", { class: "tuiles n3" }, ...[1, 2, 3].map(n => {
      const f = ferme(n), dedans = [el("span", { class: "numero" }, String(n)), el("span", { class: "vignette", "aria-hidden": "true" }, m.niveaux[n][0]), el("b", {}, m.niveaux[n][1]),
        el("span", { class: "gagnes" }, `⭐ ${gagnes(n)} sur ${m.jeux[n].length}`), el("span", { class: "jouer" }, f ? "🔒 Pas encore" : "Je joue !")];
      return el("div", { class: `impose e${n}` + (f ? " attend" : "") + (n === suivant ? " ici" : "") }, f ? el("div", { class: "dedans" }, ...dedans) : el("a", { class: "dedans", href: lien(...ici, String(n)) }, ...dedans), ecouter(`Niveau ${n}. ${m.niveaux[n][1]}`));
    })), el("div", { class: "pied" }, el("a", { class: "btn doux grand", href: lien(...ici, "0") }, m.titreLecon))];
}

let toucheClavier = null;
addEventListener("keydown", e => { if (!e.ctrlKey && !e.metaKey && !e.altKey) toucheClavier?.(e); });

function partie(c, niveau, jeu, ici, essai) {
  const m = MAISON[c.id], zone = el("div", { class: "partie" }), chapitre = lien(...ici, String(niveau));
  const debut = () => { toucheClavier = null; STYLES[jeu](zone, m, niveau, fin); scrollTo(0, 0); };
  function fin(bons, n, fautes, { etoiles = nbEtoiles(Math.round(bons / Math.max(n, 1) * 100)), titre, detail } = {}) {
    if (!zone.isConnected) return;
    toucheClavier = null;
    fautes = [...new Set(fautes)];
    if (!essai && n) { Eleves.partie(`${m.comp}.${niveau}`, bons, n, fautes, jeu, etoiles); if (etoiles) reussite(c.id, `${niveau}-${jeu}`); }
    const boutons = [], ouvre = niveau < 3 && (essai || niveauxOuverts(c.id).includes(niveau + 1)) && (essai || (Eleves.resultats.m[`${m.comp}.${niveau}`] || 0) >= REUSSI);
    if (!essai && estImpose(c.id) && atteint(faitsImposes(), c.id)) boutons.push(["Mes jeux →", "#ecole"]);
    boutons.push(["Un autre jeu", chapitre]);
    if (ouvre) boutons.push([`Niveau ${niveau + 1}`, lien(...ici, String(niveau + 1))]);
    boutons.push([etoiles ? "Rejouer" : "Je réessaie", debut]);
    zone.replaceChildren(el("section", { class: "finTable" }, dessin(KEZAKO, "bonhomme" + (etoiles ? " danse" : "")),
      el("h2", {}, titre || (etoiles === 3 ? "Sans faute !" : etoiles ? "Bien joué !" : "Continue, tu progresses !")), rangEtoiles(etoiles), el("p", {}, detail || `${bons} sur ${n} du premier coup.`),
      fautes.length ? el("p", {}, "À revoir : ", el("b", {}, riche(fautes.slice(0, 6).join("  ·  ")))) : null,
      el("div", { class: "pied" }, ...boutons.map(([x, f], k) => bouton(x, typeof f === "string" ? () => { location.hash = f; } : f, "btn grand" + (k ? " doux" : ""))))));
    scrollTo(0, 0);
  }
  debut();
  return [entete(`${JEUX[jeu][1]} · niveau ${niveau}`, chapitre), zone];
}

/* ---------- Morceaux communs ---------- */
const piste = (file, i) => el("div", { class: "piste", role: "img", "aria-label": `Question ${i + 1}` }, ...file.map((x, k) => el("i", { class: (k < i ? "fait" : k === i ? "ici" : "") + (x.revue ? " revue" : "") })));
/* La question : un objet (image ou horloge), un texte, un calcul avec un trou */
function carteQuestion(q, trou) {
  const etendu = String(q.avant || "").length + String(q.apres || "").length > 14;
  return el("section", { class: "question" + (q.lecture ? " avecTexte" : "") }, q.lecture ? q.oral ? el("div", { class: "aEcouter" }, bouton("🔊 Écouter", () => dire(q.lecture, true), "btn grand"), el("p", { class: "secours" }, q.lecture)) : el("div", { class: "aLire" }, ...q.lecture.split("\n").map(x => el("p", {}, x)), ecouter(q.lecture)) : null, q.objet != null ? el("div", { class: "objet" + (estImage(q.objet) ? "" : " vignette"), "aria-hidden": "true" }, voir(q.objet)) : null, q.texte ? el("p", { class: "enonce" }, riche(q.texte)) : null,
    q.avant || q.apres || (trou && q.clavier) ? el("p", { class: "calcul" + (etendu ? " phrase" : "") }, q.avant && riche(q.avant), q.colle ? "" : " ", q.sansTrou ? null : trou, q.colle ? "" : " ", q.apres && riche(q.apres)) : null, q.dictee ? el("p", { class: "secours" }, q.dit) : null, q.dit ? ecouter(oral(q.dit), !!q.dictee) : null);
}
/* Dictée de nombres : le nombre est dit tout seul quand la question arrive */
const dicter = q => { if (q.dictee) dire(q.dit, true); else if (q.oral && q.premier) dire(q.lecture, true); };
const boutonsChoix = (q, repondre) => el("div", { class: "choixTable" + (q.choix.some(estImage) ? " horloges" : "") + (q.choix.some(x => String(x).length > 12) ? " longs" : "") }, ...q.choix.map(x => el("button", { type: "button", "data-c": cleDe(x), onclick: () => repondre(x) }, voir(x))));
const explication = (a, suite) => el("section", { class: "aideTable", role: "status" }, el("b", {}, riche("Regarde : " + a.titre)), a.figure?.(), a.texte ? el("p", {}, riche(a.texte)) : null, bouton("J'ai compris", suite));

/* Départ : la course et le chrono ne commencent que quand l'élève est prêt */
const depart = (zone, texte, ...choix) => zone.replaceChildren(el("section", { class: "finTable" }, dessin(KEZAKO, "bonhomme"), el("h2", {}, texte), el("div", { class: "pied" }, ...choix)));

/* Questions à la chaîne, à choix multiples. pas(juste) est appelé après chaque réponse. */
function chaine(m, niveau, place, pas) {
  let file = [];
  const vus = { bons: 0, n: 0, fautes: [], pause: false };
  function poser() {
    if (!place.isConnected) return;
    if (!file.length) file = m.questions(niveau);
    const q = file.shift(); q.choix = choixDe(q); vus.pause = false;
    const trou = el("span", { class: "reponse question" }, "?"), choix = boutonsChoix(q, x => {
      if (vus.pause) return;
      const juste = cleDe(x) === cleDe(q.r);
      vus.pause = true; vus.n++; juste ? vus.bons++ : vus.fautes.push(q.faute);
      for (const b of choix.children) { b.disabled = true; if (b.dataset.c === cleDe(q.r)) b.classList.add("bon"); else if (b.dataset.c === cleDe(x)) b.classList.add("mauvais"); }
      if (pas(juste) !== false) setTimeout(poser, juste ? 450 : 1700);
    });
    place.replaceChildren(carteQuestion(q, trou), choix); dicter(q);
  }
  poser();
  return vus;
}

const STYLES = {
  /* Une erreur est expliquée, puis la question revient à la fin (sans compter dans le score). */
  entrainement(zone, m, niveau, fin) {
    const file = m.questions(niveau).map(q => ({ ...q, choix: q.clavier ? null : choixDe(q) })), n = file.length, fautes = [];
    let i = 0, bons = 0, saisie, etat; // etat : "question", "juste" ou "faux"
    function poser() { saisie = ""; etat = "question"; dessiner(); dicter(file[i]); }
    function repondre(v) {
      if (etat !== "question" || v === "") return;
      const q = file[i], juste = cleDe(v) === cleDe(q.r);
      saisie = estImage(v) ? "" : String(v); etat = juste ? "juste" : "faux";
      if (!q.revue) { q.vu?.(juste); if (juste) bons++; else { fautes.push(q.faute); file.push({ ...q, revue: true }); } }
      dessiner();
      if (juste) { const vu = i; setTimeout(() => { if (zone.isConnected && i === vu && etat === "juste") suite(); }, q.calcul ? 1900 : 1000); }
    }
    function suite() { if (++i < file.length) poser(); else fin(bons, n, fautes); }
    const taper = x => { if (etat === "question") { saisie = x === "⌫" ? saisie.slice(0, -1) : (saisie + x).slice(0, Math.max(3, String(file[i].r).length)); dessiner(); } };
    toucheClavier = e => {
      if (!zone.isConnected) { toucheClavier = null; return; }
      if (etat === "faux" && e.key === "Enter") { e.preventDefault(); return suite(); }
      if (etat !== "question" || file[i].choix) return;
      if (/^\d$/.test(e.key)) taper(e.key); else if (e.key === "Backspace") taper("⌫"); else if (e.key === "Enter") { e.preventDefault(); repondre(saisie); }
    };
    function dessiner() {
      const q = file[i], trou = el("span", { class: "reponse " + etat }, saisie ? riche(saisie) : "?");
      const bas = etat === "faux" ? explication(q.aide, suite)
        : etat === "juste" ? el("section", { class: "aideTable bien", role: "status" }, el("b", {}, bravo()), q.calcul ? el("p", {}, q.calcul) : null)
        : q.choix ? boutonsChoix(q, repondre)
        : el("div", { class: "clavier" }, ...["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0"].map(x => bouton(x, () => taper(x), "", { "aria-label": x === "⌫" ? "Effacer" : x })), bouton("OK", () => repondre(saisie), "ok", { disabled: !saisie }));
      zone.replaceChildren(piste(file, i), el("div", { class: "plateau" }, carteQuestion(q, trou), bas));
    }
    poser();
  },

  vf(zone, m, niveau, fin) {
    const file = m.vf(niveau), fautes = [];
    let i = 0, bons = 0;
    function poser() {
      const q = file[i];
      let fait = false;
      const repondre = v => {
        if (fait) return;
        fait = true;
        const juste = v === q.vrai;
        if (juste) bons++; else fautes.push(q.faute);
        plateau.lastChild.replaceWith(juste ? el("section", { class: "aideTable bien", role: "status" }, el("b", {}, bravo()), q.vrai ? null : el("p", {}, riche(q.corrige))) : explication({ titre: q.corrige, texte: (q.vrai ? "C'était vrai." : "C'était faux.") + (q.expl ? " " + q.expl : ""), figure: q.figure }, suite));
        if (juste) setTimeout(() => { if (plateau.isConnected) suite(); }, q.vrai ? 900 : 1700);
      };
      const plateau = el("div", { class: "plateau" }, carteQuestion({ objet: q.objet, texte: q.texte, avant: q.avant, sansTrou: true, lecture: q.lecture, oral: q.oral, dit: q.dit || q.texte, dictee: q.dictee }),
        el("div", { class: "vraiFaux" }, bouton("👍 Vrai", () => repondre(true), "vrai"), bouton("👎 Faux", () => repondre(false), "faux")));
      zone.replaceChildren(piste(file, i), plateau); dicter(q);
    }
    const suite = () => { if (++i < file.length) poser(); else fin(bons, file.length, fautes); };
    poser();
  },

  /* Retourner deux cartes qui vont ensemble */
  memory(zone, m, niveau, fin) {
    const paires = m.paires(niveau).slice(0, 6), cartes = melanger(paires.flatMap((p, n) => p.map(x => ({ x, n }))));
    let ouvertes = [], trouvees = 0, essais = 0, attente = false;
    const compteur = el("p", { class: "consigne", role: "status" }, m.consignePaires?.(niveau) || "Trouve les 2 cartes qui vont ensemble.");
    const grille = el("div", { class: "memory" }, ...cartes.map((k, i) => k.e = el("button", { type: "button", class: "carteMemory", "aria-label": `Carte ${i + 1}`, onclick: () => {
      if (attente || ouvertes.includes(k) || k.ok) return;
      k.e.classList.add("vue"); k.e.replaceChildren(voir(k.x)); ouvertes.push(k);
      if (ouvertes.length < 2) return;
      const [a, b] = ouvertes; essais++; attente = true;
      if (a.n === b.n) {
        a.ok = b.ok = true; a.e.classList.add("ok"); b.e.classList.add("ok"); ouvertes = []; attente = false;
        compteur.textContent = `${++trouvees} paire${trouvees > 1 ? "s" : ""} sur ${paires.length}`;
        if (trouvees === paires.length) setTimeout(() => fin(paires.length, paires.length, [], { etoiles: essais <= 10 ? 3 : essais <= 15 ? 2 : 1, titre: "Tu as tout trouvé !", detail: `En ${essais} essais.` }), 900);
      } else setTimeout(() => { for (const y of [a, b]) { y.e.classList.remove("vue"); y.e.replaceChildren(); } ouvertes = []; attente = false; }, 1400);
    } })));
    zone.replaceChildren(compteur, grille);
  },

  /* Relier la gauche et la droite */
  assoc(zone, m, niveau, fin) {
    const paires = m.paires(niveau).slice(0, 6), rates = new Set();
    let choisi = null, faits = 0;
    const cote = (c, l) => el("div", { class: "colonne" }, ...l.map(n => {
      const b = el("button", { type: "button", onclick: () => {
        if (b.disabled) return;
        if (!choisi || choisi.c === c) { choisi?.b.classList.remove("choisi"); choisi = choisi?.b === b ? null : { c, n, b }; choisi?.b.classList.add("choisi"); return; }
        const autre = choisi; choisi = null; autre.b.classList.remove("choisi");
        if (autre.n === n) {
          faits++;
          for (const y of [b, autre.b]) { y.disabled = true; y.classList.add("lie"); y.append(el("i", {}, String(faits))); }
          if (faits === paires.length) setTimeout(() => fin(paires.length - rates.size, paires.length, [...rates].map(x => m.nomPaire(paires[x]))), 900);
        } else {
          rates.add(c ? autre.n : n);
          for (const y of [b, autre.b]) { y.classList.add("secoue"); setTimeout(() => y.classList.remove("secoue"), 600); }
        }
      } }, voir(paires[n][c]));
      return b;
    }));
    const ordre = paires.map((_, n) => n);
    zone.replaceChildren(el("p", { class: "consigne" }, m.consignePaires?.(niveau) || "Touche une carte à gauche, puis celle qui va avec à droite."), el("div", { class: "assoc" }, cote(0, melanger(ordre)), cote(1, melanger(ordre))));
  },

  /* Glisser les cartes dans les boîtes (ou toucher la carte, puis la boîte) */
  tri(zone, m, niveau, fin) {
    const { consigne, boites, cartes } = m.tri(niveau), rates = new Set(), n = cartes.length;
    let choisie = null, places = 0;
    const choisir = k => { choisie?.e.classList.remove("choisi"); choisie = k; k?.e.classList.add("choisi"); };
    function poserDans(k, b) {
      choisir(null);
      if (k.b === b) { k.e.remove(); lesBoites[b].lastChild.append(el("span", { class: "rangee1" }, voir(k.x))); if (++places === n) setTimeout(() => fin(n - rates.size, n, [...rates].map(y => y.nom)), 900); }
      else { rates.add(k); k.e.classList.add("secoue"); setTimeout(() => k.e.classList.remove("secoue"), 600); }
    }
    const lesBoites = boites.map((t, b) => el("button", { type: "button", class: "boite", "data-boite": b, onclick: () => { if (choisie) poserDans(choisie, b); } }, el("b", {}, riche(t)), el("span", { class: "dedansBoite" })));
    const l = melanger(cartes).map(([x, b]) => {
      const k = { x, b, nom: x.horloge ? boites[b] : nomDe(x) };
      let x0 = 0, y0 = 0, bouge = false;
      const lacher = () => { k.e.style.transform = ""; k.e.classList.remove("glisse"); };
      k.e = el("button", { type: "button", class: "carteTri",
        onpointerdown: e => { x0 = e.clientX; y0 = e.clientY; bouge = false; try { k.e.setPointerCapture(e.pointerId); } catch { /* idem */ } },
        onpointermove: e => {
          if (!k.e.hasPointerCapture(e.pointerId)) return;
          const dx = e.clientX - x0, dy = e.clientY - y0;
          if (!bouge && Math.hypot(dx, dy) < 8) return;
          bouge = true; k.e.classList.add("glisse"); k.e.style.transform = `translate(${dx}px,${dy}px)`;
        },
        onpointerup: e => { if (!bouge) return; const but = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-boite]"); lacher(); if (but) poserDans(k, +but.dataset.boite); },
        onpointercancel: lacher,
        onclick: () => { if (bouge) { bouge = false; return; } choisir(choisie === k ? null : k); } }, voir(x));
      return k;
    });
    zone.replaceChildren(el("p", { class: "consigne" }, riche(consigne)), el("div", { class: "aRanger" }, ...l.map(k => k.e)), el("div", { class: "boites" + (cartes.some(x => String(estImage(x[0]) ? "" : x[0]).length > 22) ? " longues" : "") }, ...lesBoites));
  },

  /* Toucher toutes les bonnes cartes, et seulement elles */
  chasse(zone, m, niveau, fin) {
    const { consigne, cartes } = m.chasse(niveau), n = cartes.filter(k => k[1]).length;
    let fini = false;
    const l = melanger(cartes).map(([x, bon, nom]) => { const k = { bon, nom: nom || nomDe(x), e: el("button", { type: "button", "aria-pressed": "false", onclick: () => { if (!fini) { k.pris = !k.pris; k.e.setAttribute("aria-pressed", String(k.pris)); } } }, voir(x)) }; return k; });
    const pied = el("div", { class: "pied" }, bouton("J'ai fini", () => {
      fini = true;
      const oublies = l.filter(k => k.bon && !k.pris), intrus = l.filter(k => !k.bon && k.pris), bons = Math.max(0, n - oublies.length - intrus.length);
      for (const k of l) k.e.classList.add(k.bon ? k.pris ? "bon" : "oubli" : k.pris ? "mauvais" : "neutre");
      const suite = () => fin(bons, n, [...oublies, ...intrus].map(k => k.nom), { detail: `${n - oublies.length} trouvé${n - oublies.length > 1 ? "s" : ""} sur ${n}${intrus.length ? `, ${intrus.length} en trop` : ""}.` });
      if (bons === n) { setTimeout(suite, 900); pied.replaceChildren(); return; }
      titre.textContent = "En vert : juste. En rouge : en trop. En pointillé : oublié.";
      pied.replaceChildren(bouton("J'ai compris", suite));
    })), titre = el("p", { class: "consigne", role: "status" }, riche(consigne));
    zone.replaceChildren(titre, el("div", { class: "chasse" + longues(cartes.map(x => x[0])) }, ...l.map(k => k.e)), pied);
  },

  /* Toucher les cartes dans l'ordre ; m.ordre(n).cartes est donné dans le bon ordre */
  ordre(zone, m, niveau, fin) {
    const { consigne, cartes } = m.ordre(niveau), rates = new Set(), rang = el("div", { class: "rang" + longues(cartes) }, ...cartes.map((_, i) => el("span", {}, String(i + 1))));
    let i = 0;
    const l = melanger(cartes.map((x, k) => ({ x, k }))).map(({ x, k }) => {
      const b = el("button", { type: "button", onclick: () => {
        if (k !== i) { rates.add(i); b.classList.add("secoue"); setTimeout(() => b.classList.remove("secoue"), 600); return; }
        b.disabled = true; b.classList.add("place"); rang.children[i].replaceChildren(voir(x)); rang.children[i].classList.add("lie");
        if (++i === cartes.length) setTimeout(() => fin(cartes.length - rates.size, cartes.length, [...rates].map(r => nomDe(cartes[r]))), 1200);
      } }, voir(x));
      return b;
    });
    zone.replaceChildren(el("p", { class: "consigne" }, riche(consigne)), rang, el("div", { class: "chasse" + longues(cartes) }, ...l));
  },

  /* 8 bonnes réponses avant l'adversaire. Il s'arrête pendant les corrections. */
  course(zone, m, niveau, fin) {
    const PAS = 8;
    const partir = (rival, coef) => {
      const secondes = m.vitesse[niveau] * coef, moi = el("i", {}, "🏇"), lui = el("i", {}, rival), place = el("div", { class: "plateau" });
      let ici = 0, la = 0, fini = false;
      const avancer = (e, x) => { e.style.left = `calc(${Math.min(x / PAS, 1) * 100}% - ${Math.min(x / PAS, 1) * 2.4}em)`; };
      const arrivee = gagne => {
        if (fini) return;
        fini = true; clearInterval(horlogeCourse);
        const pc = Math.round(vus.bons / Math.max(vus.n, 1) * 100);
        setTimeout(() => fin(vus.bons, vus.n, vus.fautes, { etoiles: gagne ? Math.max(1, nbEtoiles(pc)) : 0, titre: gagne ? "Tu as gagné la course !" : "Presque ! Il est arrivé avant toi.", detail: `${vus.bons} bonne${vus.bons > 1 ? "s" : ""} réponse${vus.bons > 1 ? "s" : ""} sur ${vus.n}.` }), 900);
      };
      zone.replaceChildren(el("div", { class: "circuit", role: "img", "aria-label": "La course" }, el("div", {}, moi), el("div", {}, lui)), place);
      const vus = chaine(m, niveau, place, juste => { if (fini) return false; if (juste) avancer(moi, ++ici); if (ici >= PAS) { arrivee(true); return false; } });
      const horlogeCourse = setInterval(() => {
        if (!zone.isConnected) return clearInterval(horlogeCourse);
        if (vus.pause || document.hidden) return;
        avancer(lui, la += .2 / secondes);
        if (la >= PAS) { vus.pause = true; for (const b of place.querySelectorAll("button")) b.disabled = true; arrivee(false); }
      }, 200);
    };
    depart(zone, "Contre qui veux-tu courir ?", bouton("🐢 Tortue", () => partir("🐢", 1.6)), bouton("🐎 Cheval", () => partir("🐎", 1)), bouton("🐆 Guépard", () => partir("🐆", .65)));
  },

  chrono(zone, m, niveau, fin) {
    const duree = niveau === 3 ? 90 : 60, but = m.but[niveau];
    depart(zone, `Trouve ${but} bonnes réponses en ${duree} secondes !`, bouton("C'est parti !", () => {
      let reste = duree, fini = false;
      const barre = el("i", {}), secondes = el("b", {}, String(duree)), points = el("b", { role: "status" }, `⭐ 0 / ${but}`), place = el("div", { class: "plateau" });
      zone.replaceChildren(el("div", { class: "chrono" }, points, el("div", { class: "jauge" }, barre), secondes), place);
      const vus = chaine(m, niveau, place, () => { if (fini) return false; points.textContent = `⭐ ${vus.bons} / ${but}`; });
      const t = setInterval(() => {
        if (!zone.isConnected) return clearInterval(t);
        if (document.hidden) return;
        reste -= .25; secondes.textContent = String(Math.max(0, Math.ceil(reste))); barre.style.width = Math.max(0, reste / duree * 100) + "%";
        if (reste > 0) return;
        clearInterval(t); fini = true;
        const b = vus.bons;
        fin(b, vus.n, vus.fautes, { etoiles: b >= but * 1.5 ? 3 : b >= but * 1.25 ? 2 : b >= but ? 1 : 0, titre: b >= but ? "Gagné !" : "Le temps est écoulé !", detail: `${b} bonne${b > 1 ? "s" : ""} réponse${b > 1 ? "s" : ""}. Il en fallait ${but}.` });
      }, 250);
    }));
  },
};
