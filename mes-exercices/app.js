"use strict";
const PICTOS = { "Nombres et opérations": "🔢", "Grandeurs et mesures": "🕒", "Tables": "✖️", "Fractions": "🍕", "Géométrie": "📐", "Problèmes": "🤔",
  "Conjugaison": "⏳", "Grammaire": "🧩", "Orthographe": "✏️", "Vocabulaire": "💬", "Savoir lire": "📖", "Savoir écrire": "📝", "Savoir parler": "🗣️", "Savoir écouter": "👂",
  "Sciences": "🔬", "Histoire": "🏰", "Géographie": "🗺️", "Économie et société": "💶", "Arts et culture": "🎨", "Technique et numérique": "💻" };

const chapitres = CHAPITRES.split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("//"))
  .map(l => l.split("|").map(p => p.trim()))
  .map(p => p.length === 3 ? [p[0], p[1], "", p[2]] : p) // l'image est facultative
  .filter(p => p.length === 4 && /^(https:\/\/learningapps\.org\/watch\?v=)?\w+$/.test(p[3]))
  .map(([branche, titre, image, lien]) => ({ branche, titre, image: image || PICTOS[branche] || "📚", lien, id: lien.split("v=").pop() }))
  .filter(c => MAISON[c.id] || c.lien.startsWith("https")); // sans lien LearningApps, le chapitre doit exister chez nous
const branches = [...new Set(chapitres.map(c => c.branche))];
// La dictée peut aussi servir de tuile imposée.
const DICTEE = { id: "dictee", branche: "Dictée", titre: "Ma dictée", image: "✏️" };
const trouver = id => id === DICTEE.id ? DICTEE : id === REVISION.id ? REVISION : chapitres.find(c => c.id === id);
const nomJeu = id => { const c = trouver(id); return !c ? "Jeu retiré de la liste" : chapitres.filter(x => x.titre === c.titre).length > 1 ? `${c.titre} (${c.branche})` : c.titre; };

// Vrai si les exercices de l'école sont ouverts à cet instant, à l'heure belge.
// Le choix du prof (« ouvert » ou « ferme », avec une date de fin éventuelle) passe avant l'horaire.
function estOuvert(date, reglages = {}) {
  const p = {};
  for (const { type, value } of new Intl.DateTimeFormat("fr-BE", { timeZone: "Europe/Brussels", weekday: "long", year: "numeric",
    month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date)) p[type] = value;
  const jour = `${p.year}-${p.month}-${p.day}`, heure = `${p.hour}:${p.minute}`;
  const soir = reglages.soirs?.[jour];
  if (soir && heure >= "07:00" && heure < soir) return true; // « À la maison » : ouvert ce jour-là jusqu'à l'heure choisie
  if (["ouvert", "ferme"].includes(reglages.mode) && (!reglages.fin || jour <= reglages.fin)) return reglages.mode === "ouvert";
  if (CONGES.some(([debut, fin]) => jour >= debut && jour <= fin)) return false;
  const h = (reglages.horaires || HORAIRES)[p.weekday];
  return !!h && heure >= h[0] && heure < h[1];
}

let decalage = 0; // écart entre l'horloge du site et celle de la tablette
const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);
// Essais sur le PC seulement : index.html?test=2027-01-12T10:00:00+01:00
const essai = local && new URLSearchParams(location.search.replace("+", "%2B")).get("test");
const maintenant = () => essai ? new Date(essai) : new Date(Date.now() + decalage);
const ouvert = () => estOuvert(maintenant(), Verrous.reglages);

/* ---------- Petits outils ---------- */
function el(balise, attributs = {}, ...enfants) {
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(attributs)) {
    if (k.startsWith("on")) e[k] = v; else if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...enfants.filter(x => x != null));
  return e;
}
const dessin = (svg, classe) => { const d = el("div", { class: classe }); d.innerHTML = svg; return d; };
const picto = p => el("span", { class: "picto", "aria-hidden": "true" }, p);
const lien = (...m) => "#" + m.map(encodeURIComponent).join("/");
const entete = (titre, retour) => el("header", { class: "tete" },
  el("button", { class: "rond", type: "button", "aria-label": "Retour", onclick: () => { location.hash = retour; } }, "←"), el("h1", { tabindex: "-1" }, titre));
const scene = texte => el("div", { class: "scene" }, dessin(KEZAKO, "bonhomme"), el("p", { class: "bulle" }, texte));

/* ---------- Écrans de l'élève ---------- */
const motDuJour = () => { const r = Verrous.reglages; return r.mot && (!r.motFin || aujourdhui() <= r.motFin) ? r.mot : ""; };
/* En très grand : on voit tout de suite sur quel compte on joue */
const quiJoue = (titre = "Tu joues avec le compte de", retour = null) => el(retour ? "header" : "div", { class: "quiJoue" },
  retour ? el("button", { class: "rond", type: "button", "aria-label": "Retour", onclick: () => { location.hash = retour; } }, "←") : null,
  el(retour ? "h1" : "p", { tabindex: retour ? "-1" : null }, ...(Eleves.nom ? [el("small", {}, titre), Eleves.nom] : [titre])),
  Eleves.nom || Eleves.qui === "sans" && Eleves.classe() ? el("button", { type: "button", class: "btn pasMoi", onclick: () => { changerEleve(null); location.hash = "#"; afficher(); } }, "Ce n'est pas moi") : null);
/* L'espace prof s'ouvre depuis un ordinateur : le bouton n'apparaît pas sur les tablettes ni les téléphones */
const surOrdinateur = () => Verrous.connecte || (!Eleves.partagee() && matchMedia("(hover: hover) and (pointer: fine)").matches);
/* Les nouveaux écrans (accueil, jeux libres, records) sont dessinés par libres.js */
const libreOuvert = id => !Verrous.reglages.libresOff.includes(id);
const niveauLibre = {}; // dernier niveau choisi dans chaque jeu libre
function recordsLibres() {
  const r = memoire(casier("libres"), {});
  return Object.fromEntries(Object.entries(r).filter(([k, v]) => /^[a-z]+-[123]$/.test(k) && Array.isArray(v)).map(([k, v]) => [k, [Math.min(3, Math.max(0, +v[0] || 0)), Math.max(0, +v[1] || 0)]]));
}
const aller = h => { location.hash = h; };
function pasMoi() { changerEleve(null); aller("#"); afficher(); }
/* Les tuiles de l'accueil, dans l'état où l'élève peut les ouvrir */
function tuilesAccueil(etat) {
  const r = Verrous.reglages, l = lignesDuJour(), fini = l.length > 0 && l.every(ligneFinie), attend = r.apres && !Eleves.invite && l.length > 0 && !fini;
  return Libres.TUILES.map(t => t[0]).filter(id => !r.tuilesOff.includes(id) && (id !== "revision" || accessible(REVISION.id))).map(id => {
    if (id === "dictee" || id === "records") return { id };
    if (!etat) return { id, ferme: true, texte: "Ouvre à l'école" };
    if (id === "ecole") { const n = l.filter(x => !ligneFinie(x)).length; return { id, fini, texte: fini ? "Fini pour aujourd'hui !" : n ? `Encore ${n} activité${n > 1 ? "s" : ""}` : "" }; }
    return id === "libre" && attend ? { id, ferme: true, texte: "Quand ton travail est fini" } : { id };
  });
}
const libreFerme = () => tuilesAccueil(true).find(t => t.id === "libre")?.ferme !== undefined || Verrous.reglages.tuilesOff.includes("libre");
const soir = () => +maintenant().toLocaleTimeString("fr-BE", { timeZone: "Europe/Brussels", hour: "2-digit", hourCycle: "h23" }).slice(0, 2) >= 18;
const accueil = etat => [Libres.accueil({ nom: Eleves.nom, mot: motDuJour(), voix: !!voix(), soir: soir(), prof: surOrdinateur(), changer: Eleves.qui !== null && (!!Eleves.nom || !!Eleves.classe()), tuiles: tuilesAccueil(etat) },
  { dire: t => dire(t), sortir: pasMoi, prof: () => aller("#prof"), tuile: id => id === "dictee" ? location.assign(LIEN_DICTEES) : aller({ ecole: "#ecole", libre: "#libre", revision: lien("jeu", REVISION.id), records: "#records" }[id]) })];
function surpriseLibre() {
  const l = Libres.JEUX.filter(j => libreOuvert(j.id) && j.id !== surpriseLibre.avant), j = l[Math.floor(Math.random() * l.length)] || Libres.JEUX.find(x => libreOuvert(x.id));
  surpriseLibre.avant = j.id; aller(lien("libre", j.id));
}
const ecranBiblio = () => [Libres.biblio({ nom: Eleves.nom, ouverts: libreOuvert, rec: recordsLibres() }, { retour: () => aller("#"), surprise: surpriseLibre, jeu: id => aller(lien("libre", id)) })];
const ecranRecords = () => [Libres.records({ nom: Eleves.nom, rec: recordsLibres() }, { retour: () => aller("#") })];
const ecranLibre = (id, retour) => [Libres.jeu({ id, niveau: niveauLibre[id] || 1, voix: !!voix(), rec: recordsLibres(), garder: rec => { if (retour === "#libre") retenir(casier("libres"), rec); } },
  { dire: t => dire(t), retour: () => aller(retour), niveau: n => { niveauLibre[id] = +n; dernier = ""; afficher(); } })];
/* ---------- Réussites, retenues sur cette tablette seulement ----------
   LearningApps envoie « AppSolved|identifiant|… » à chaque jeu réussi, et le même message
   avec l'identifiant de la collection quand tout est terminé. */
const memoire = (cle, defaut) => { try { return JSON.parse((Eleves.invite ? sessionStorage : localStorage).getItem(cle)) || defaut; } catch { return defaut; } };
const retenir = (cle, v) => { try { (Eleves.invite ? sessionStorage : localStorage).setItem(cle, JSON.stringify(v)); } catch { /* stockage refusé */ } };
// Chaque carte a ses propres réussites sur la tablette
const casier = nom => Eleves.invite ? "jeux-invite-" + nom : "jeux-" + nom + (Eleves.code && "-" + Eleves.code), garderScores = () => retenir(casier("scores"), scores), garderSerie = () => retenir(casier("serie"), serie);
let scores = memoire(casier("scores"), {});        // depuis toujours : { collection: [jeux réussis] }
/* Le programme d'aujourd'hui : celui préparé pour cet élève, sinon celui de la classe */
function liste() {
  const r = Verrous.reglages, auj = aujourdhui(), moi = Eleves.code && Eleves.resultats.p[auj], jour = auj + "-0";
  if (moi?.lignes) return { cle: auj + "-moi", duJour: true, n: moi.g, o: moi.o, k: moi.k, lignes: Tableau.lignes(moi) };
  const cle = r.listes[jour] ? jour : "tous-0", l = r.listes[cle];
  return { cle, duJour: cle === jour, n: l?.n || 0, o: l?.o, k: l?.k, lignes: Tableau.lignes(l) };
}
let serie = memoire(casier("serie"), { n: -1, faits: {} }); // réussites des tuiles imposées, une case par liste
function changerEleve(q) {
  Eleves.quitter();
  const p = Eleves.choisir(q);
  scores = memoire(casier("scores"), {}); serie = memoire(casier("serie"), { n: -1, faits: {} });
  return p;
}
function faitsImposes() {
  const n = Verrous.reglages.serie, l = liste(), cle = l.cle + "@" + l.n, jour = aujourdhui();
  if (serie.n !== n) serie = { n, faits: {} };
  if (!serie.faits[cle]) {
    // Une nouvelle liste repart de zéro ; on oublie les autres jours et les versions remplacées.
    for (const k of Object.keys(serie.faits)) if (!(k.startsWith("tous-") || k.startsWith(jour)) || k.split("@")[0] === l.cle) delete serie.faits[k];
    // L'élève passe du programme de la classe au sien pendant la journée : il garde ce qu'il a déjà fait.
    const autre = l.duJour && Object.keys(serie.faits).find(k => k.startsWith(jour));
    serie.faits[cle] = autre ? structuredClone(serie.faits[autre]) : {};
  }
  return serie.faits[cle];
}
function recommencer() { const f = faitsImposes(); for (const k of Object.keys(f)) delete f[k]; garderSerie(); dernier = ""; afficher(); }
const ajouter = (o, id, jeu) => { const l = Array.isArray(o[id]) ? o[id] : []; if (!l.includes(jeu)) o[id] = [...l, jeu]; };
const compte = (o, id) => (o[id] || []).filter(x => x !== id).length;
const objectif = id => id === DICTEE.id || id === REVISION.id ? 1 : Math.min(liste().k || Verrous.reglages.objectif, MAISON[id] ? niveauxOuverts(id).reduce((s, n) => s + MAISON[id].jeux[n].length, 0) : PETITS[id] || 5);
const atteint = (o, id) => (o[id] || []).includes(id) || compte(o, id) >= objectif(id);

// Un jeu prévu pour un jour précis s'ouvre ce jour-là, même s'il est verrouillé le reste du temps.
/* Un invité choisit librement parmi les jeux ouverts : le programme du jour est celui de la classe */
const vueEleve = () => Eleves.invite ? "libre" : Verrous.reglages.vue;
function lignesDuJour() {
  if (vueEleve() === "libre") return [];
  const l = liste();
  return l.lignes.filter(x => !x.j.length || l.duJour || !Verrous.ferme(x.j[0]));
}
const ligneFinie = x => { const f = faitsImposes(); return x.j.length ? atteint(f, x.j[0]) : !!f["p:" + x.t]; };
/* Dans l'ordre : une activité attend que toutes les précédentes soient finies */
const ligneFermee = (l, n) => (liste().o ?? Verrous.reglages.ordre) && l.slice(0, n).some(x => !ligneFinie(x));
const estImpose = id => lignesDuJour().some(x => x.j.includes(id));
const accessible = id => { const l = lignesDuJour(), n = l.findIndex(x => x.j.includes(id)); return n >= 0 ? !ligneFermee(l, n) : !Verrous.ferme(id) && vueEleve() !== "impose"; };
const niveauxOuverts = id => lignesDuJour().find(x => x.j.includes(id))?.n || [1, 2, 3];
/* Le prof voit la classe en direct : chaque activité commencée ou finie, et le jeu ouvert */
function noterAvancee(ouvert = "", exact = null) {
  if (!Eleves.code) return;
  const t = lignesDuJour();
  if (!t.length) return Eleves.quitter();
  const f = faitsImposes(), i = t.some(x => x.j.includes(ouvert)) ? ouvert : "";
  Eleves.avancee(aujourdhui(), 0, Object.fromEntries(t.map(x => [Tableau.empreinte(x.t), ligneFinie(x) ? 2 : x.j.some(id => id === i || compte(f, id)) ? 1 : 0])), i, exact && Tableau.empreinte(exact));
}
/* Le site des dictées écrit « fait » quand une activité est terminée */
function retourDictee() {
  let etat = null;
  try { etat = sessionStorage.getItem("jeux-dictee"); sessionStorage.removeItem("jeux-dictee"); } catch { /* stockage refusé */ }
  if (etat !== "fait" || !estImpose(DICTEE.id)) return;
  ajouter(faitsImposes(), DICTEE.id, DICTEE.id); garderSerie(); dernier &&= "retour";
}
const versDictee = () => { try { sessionStorage.setItem("jeux-dictee", "cours"); } catch { /* idem */ } };

/* Lecture à voix haute : une voix française installée sur l'appareil si possible */
const voix = () => { const l = (window.speechSynthesis?.getVoices() || []).filter(v => /^fr/i.test(v.lang)); return l.find(v => v.localService) || l[0]; };
/* Kézako parle comme un vieux savant : voix d'homme si la tablette en a une, plus grave et plus lente.
   « claire » = la voix normale, quand il faut bien entendre pour répondre (dictée de nombres, texte à écouter). */
const HOMME = /\b(paul|thomas|henri|nicolas|jacques|daniel|guillaume|antoine|claude|alain|male|homme)\b/i;
function voixKezako() {
  const l = (window.speechSynthesis?.getVoices() || []).filter(v => /^fr/i.test(v.lang) && HOMME.test(v.name)), ici = l.filter(v => v.localService);
  return ici.find(v => /^fr.(BE|FR)/i.test(v.lang)) || ici[0];
}
function dire(texte, claire = false) {
  const papy = !claire && voixKezako(), v = papy || voix();
  if (!v) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(nombresBelges(texte));
  u.voice = v; u.lang = v.lang; u.rate = claire ? 0.9 : 0.8; u.pitch = claire ? 1 : papy ? 0.65 : 0.45;
  speechSynthesis.speak(u);
}
const ecouter = (texte, claire = false) => el("button", { type: "button", class: "ecouter", "aria-label": "Écouter : " + texte, onclick: () => dire(texte, claire) }, "🔊");
const majVoix = () => document.body.classList.toggle("sans-voix", !voix());
window.speechSynthesis?.addEventListener?.("voiceschanged", majVoix);

const vignette = c => el("span", { class: "vignette" + (c.image.length > 6 ? " longue" : ""), "aria-hidden": "true" }, c.image);
const couleur = b => "e" + (b === DICTEE.branche || b === REVISION.branche ? 5 : branches.indexOf(b) % 6);

/* ---------- Qui joue ? La même carte que pour les dictées ---------- */
let codeCarte = "";
let autreCarte = false; // à la maison : ajouter une carte alors qu'il y a déjà des prénoms
const quiManque = () => Eleves.qui === null;
function ecranQui() {
  const message = el("p", { class: "erreur", role: "alert" }), bouton = el("button", { class: "btn grand" }, "C'est parti !");
  const prenom = el("input", { maxlength: 24, autocomplete: "off", required: true }), code = el("input", { maxlength: 20, placeholder: "renard-1234", autocomplete: "off", autocapitalize: "none", spellcheck: "false", required: true });
  code.value = codeCarte;
  const entrer = q => { codeCarte = ""; autreCarte = false; const p = changerEleve(q); if (location.hash === "#carte") location.hash = "#"; afficher(); p?.then(() => { if (dernier?.startsWith("table") && !document.querySelector(".partie")) dernier = ""; afficher(); }); };
  const l = Eleves.profils(), prof = surOrdinateur();
  const haut = el("header", { class: "tete" }, l.length ? el("button", { class: "rond", type: "button", "aria-label": "Retour", onclick: () => { codeCarte = ""; autreCarte = false; dernier = ""; aller("#"); afficher(); } }, "←") : null, el("h1", { tabindex: "-1" }, "Qui joue ?"));
  if (l.length && !codeCarte && !autreCarte) return [Libres.qui({ noms: l.map(p => [p.code, p.nom]), invite: Eleves.partagee(), sans: !Eleves.partagee(), soir: soir(), prof },
    { qui: entrer, prof: () => aller("#prof"), carte: () => { autreCarte = true; dernier = ""; afficher(); } })];
  // Sans la classe (QR code de la carte jamais scanné), on ne peut pas vérifier un code.
  if (!Eleves.classe()) return [haut, scene("Scanne le QR code de ta carte !"), el("section", { class: "carte" }, el("p", {}, "Ouvre l'appareil photo de la tablette et montre-lui ta carte. Ensuite, le site te reconnaîtra tout seul.")),
    el("div", { class: "pied" }, el("button", { type: "button", class: "btn doux grand", onclick: () => entrer("sans") }, "Jouer sans carte")), prof ? el("a", { class: "lien", href: "#prof" }, "Espace prof") : null].filter(Boolean);
  return [haut, scene(l.length ? "Touche ton prénom !" : "Prends ta carte !"),
    l.length ? el("div", { class: "prenoms" + (l.length > 6 ? " classe" : "") }, ...l.map(p => el("button", { type: "button", class: "btn doux grand", onclick: () => entrer(p.code) }, p.nom))) : null,
    Eleves.partagee() && !codeCarte ? null : el("form", { class: "carte", onsubmit: async e => {
      e.preventDefault(); message.textContent = "";
      const c = Eleves.lireCode(code.value), nom = prenom.value.trim();
      if (!c) { message.textContent = "Un code ressemble à « renard-1234 ». Regarde ta carte."; return; }
      if (Eleves.profils().some(p => p.code === c)) return entrer(c);
      bouton.disabled = true;
      try { if (await Eleves.existe(c)) { Eleves.ajouterProfil(nom, c); entrer(c); } else message.textContent = "Ce code n'existe pas. Regarde bien ta carte."; }
      catch { message.textContent = "Pas d'internet ? Réessaie, ou joue sans carte."; }
      bouton.disabled = false;
    } }, el("label", {}, "Ton prénom", prenom), el("label", {}, "Ton code secret", code), message, bouton),
    Eleves.partagee() ? el("button", { type: "button", class: "btn invite", onclick: () => entrer("sans") }, picto("👋"), el("span", {}, "Invité", el("small", {}, "Je viens d'une autre classe")))
      : el("button", { type: "button", class: "lien", onclick: () => entrer("sans") }, "Jouer sans carte"), prof ? el("a", { class: "lien", href: "#prof" }, "Espace prof") : null].filter(Boolean);
}
/* Après le scan de la liste par le prof */
const ecranPrete = () => [entete("Tablette prête !", "#"), scene(`${Eleves.profils().length} prénoms sont sur cette tablette.`),
  el("section", { class: "carte" }, el("p", {}, Eleves.profils().map(p => p.nom).join("  ·  "))), el("div", { class: "pied" }, el("a", { class: "btn grand", href: "#" }, "C'est bon"))];

/* ---------- Mon travail : les activités du jour ---------- */
function ecranTravail() {
  const l = lignesDuJour(), r = Verrous.reglages, f = faitsImposes(), fini = l.length && l.every(ligneFinie), ordre = liste().o ?? r.ordre, ici = l.find(x => !ligneFinie(x));
  const cocher = x => { const k = "p:" + x.t, y = document.querySelector(".tableau")?.scrollTop || 0, z = scrollY; f[k] ? delete f[k] : f[k] = [k]; garderSerie(); noterAvancee("", x.t); document.getElementById("app").replaceChildren(...ecranTravail()); document.querySelector(".tableau").scrollTop = y; scrollTo(0, z); };
  const ligne = (x, n) => {
    const ok = ligneFinie(x), c = trouver(x.j[0]), ferme = !ok && ligneFermee(l, n);
    let action;
    if (!c) action = ferme ? el("span", { class: "versJeu attente" }, "🔒 Pas encore") : el("button", { type: "button", class: "cocher", "aria-pressed": String(ok), onclick: () => cocher(x) }, ok ? "✓ Fini !" : "J'ai fini");
    else {
      const but = objectif(c.id), nb = Math.min(compte(f, c.id), but);
      const dedans = [el("b", {}, ferme ? "🔒 Pas encore" : ok ? "✓ Réussi !" : c === DICTEE ? "Je m'entraîne !" : "Je joue !"), el("span", { class: "points", role: "img", "aria-label": ok ? "Réussi" : nb + " sur " + but }, ...Array.from({ length: but }, (_, k) => el("i", { class: ok || k < nb ? "plein" : "" })))];
      action = ferme ? el("span", { class: "versJeu attente" }, ...dedans) : el("a", { class: "versJeu" + (ok ? " bon" : ""), ...(c === DICTEE ? { href: LIEN_DICTEES, onclick: versDictee } : { href: lien("jeu", c.id), onclick: MAISON[c.id] || c === REVISION ? null : grandEcran }) }, ...dedans);
    }
    return el("li", { class: (c ? couleur(c.branche) + " " : "") + (ok ? "fini " : "") + (ferme ? "ferme " : "") + (ordre && x === ici ? "ici" : "") }, el("span", { class: "rangLigne" }, ok ? "✓" : ordre ? String(n + 1) : "•"),
      el("span", { class: "texteLigne" }, picto(c ? PICTOS[c.branche] || c.image : "📓"), el("span", {}, x.t, x.n ? el("small", {}, x.n.length > 1 ? `Niveaux ${x.n.join(" et ")}` : `Niveau ${x.n[0]}`) : null), ecouter(x.t)), el("span", { class: "actions" }, action));
  };
  const s = scene(!l.length ? "Pas de travail pour l'instant. Reviens plus tard !" : fini ? "Bravo, tu as tout fini !" : ordre ? "Fais ton travail dans l'ordre : 1, 2, 3…" : "Choisis par quoi commencer !");
  if (fini) s.firstChild.classList.add("danse");
  return [quiJoue("Mon travail", "#"), s, el("div", { class: "tableau" }, el("ol", {}, ...l.map(ligne))),
    el("div", { class: "pied" }, r.vue === "deux" ? el("a", { class: "btn doux", href: "#tous" }, "Voir tous les jeux") : null, fini ? el("button", { type: "button", class: "btn doux", onclick: recommencer }, "↺ Recommencer") : null)];
}

/* ---------- Tous les jeux : les matières d'un côté, leurs jeux de l'autre ---------- */
let matiere = null; // dernière matière choisie
function ecranTous(retour) {
  const tous = chapitres.filter(c => c.branche === matiere), l = tous.filter(c => accessible(c.id)), plusTard = tous.filter(c => !accessible(c.id));
  return [el("header", { class: "tete" }, ...entete("Tous les jeux", retour).childNodes),
    el("div", { class: "salle" },
      el("nav", { class: "matieres", "aria-label": "Matières" }, ...branches.map(b => {
        const n = chapitres.filter(c => c.branche === b && accessible(c.id)).length;
        return el("a", { class: "matiere " + couleur(b) + (n ? "" : " vide"), href: lien("tous", b), "aria-current": b === matiere ? "true" : null }, picto(PICTOS[b] || "📚"), el("b", {}, b));
      })),
      el("section", { class: "jeux " + couleur(matiere) },
        el("div", { class: "titreJeux" }, el("h2", {}, matiere), ecouter(matiere)),
        l.length ? el("div", { class: "cartes" }, ...l.map(c => el("a", { class: "carteJeu", href: lien("jeu", c.id), onclick: grandEcran }, vignette(c), el("b", {}, c.titre),
          atteint(scores, c.id) ? el("span", { class: "vu etoileVue" }, "⭐", el("span", { class: "invisible" }, " réussi")) : scores[c.id] ? el("span", { class: "vu" }, "✓", el("span", { class: "invisible" }, " déjà joué")) : null)))
          : el("p", {}, "Rien d'ouvert ici pour l'instant."),
        plusTard.length ? el("h3", {}, "🔒 Pas encore ouverts") : null,
        plusTard.length ? el("ul", { class: "plusTard" }, ...plusTard.map(c => el("li", {}, c.titre))) : null))];
}

/* ---------- Le jeu en grand écran ---------- */
function grandEcran() { document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => { /* refusé : le jeu remplit quand même la page */ }); }
const quitterGrandEcran = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
let enCours = null; // { id, impose, info } pendant qu'un élève joue
function jeu(c, retour, essai = false) {
  const info = el("span", { class: "avancee", role: "status" });
  enCours = essai ? null : { id: c.id, impose: estImpose(c.id), info, retour };
  if (enCours) { if (!scores[c.id]) { scores[c.id] = []; garderScores(); Eleves.jeu(c.id, 0); } avancee(); }
  return [el("div", { class: "jeu" },
    el("div", { class: "barre" }, el("button", { type: "button", class: "btn mini", onclick: () => { location.hash = retour; } }, "← Retour"), el("b", {}, c.titre), info),
    el("iframe", { src: c.lien, title: c.titre, allow: "fullscreen; autoplay", allowfullscreen: true }))];
}
function avancee() {
  const { id, impose, info, retour } = enCours;
  if (!impose) return;
  const f = faitsImposes(), n = objectif(id);
  info.replaceChildren(atteint(f, id) ? el("button", { type: "button", class: "btn mini bravo", onclick: () => { location.hash = retour; } }, "⭐ Bravo ! Continuer →") : `⭐ ${compte(f, id)} / ${n}`);
}
addEventListener("message", e => {
  if (!enCours || e.origin !== "https://learningapps.org" || typeof e.data !== "string") return;
  const [type, id] = e.data.split("|");
  if (type !== "AppSolved" || !/^\w{1,20}$/.test(id)) return;
  ajouter(scores, enCours.id, id); garderScores(); Eleves.jeu(enCours.id, compte(scores, enCours.id));
  if (enCours.impose) { ajouter(faitsImposes(), enCours.id, id); garderSerie(); avancee(); noterAvancee(enCours.id); }
});
/* Un de nos jeux est gagné : « 2-course » = la course du niveau 2 */
function reussite(id, jeu) {
  ajouter(scores, id, jeu); garderScores();
  if (estImpose(id)) { ajouter(faitsImposes(), id, jeu); garderSerie(); noterAvancee(id); }
}

/* ---------- Affichage ---------- */
let dernier = null;
let retourProf = "#prof"; // page des réglages à retrouver après « Voir »
let origine = "#ecole"; // écran à retrouver après un jeu
const hauteurs = {}; // défilement de chaque matière
function afficher() {
  const etat = ouvert();
  let chemin = [];
  try { chemin = location.hash.slice(1).split("/").filter(Boolean).map(decodeURIComponent); } catch { /* adresse abîmée */ }
  let [page, choix] = chemin, contenu, cle;
  const prof = ["prof", "essai", "suivi"].includes(page);
  if (page === "carte" && !quiManque()) page = "";
  if (!prof && !etat && !["prete", "carte", "records"].includes(page)) page = "";
  if (page === "libre" && libreFerme()) page = "";
  if (!prof && !["prete", "carte"].includes(page) && quiManque()) page = "carte"; // on se connecte avant tout
  const c = (page === "jeu" || page === "essai") && (choix === REVISION.id ? REVISION : chapitres.find(x => x.id === choix));

  if (page === "essai" && c === REVISION && Verrous.connecte) { cle = "tableEssaiRevision"; contenu = () => ecranRevision(true); }
  else if (page === "essai" && c && MAISON[c.id] && Verrous.connecte) { cle = "tableEssai" + chemin.slice(1).join("/"); contenu = () => ecranChapitre(c, chemin.slice(2), retourProf, true); }
  else if (page === "essai" && choix === "libre" && Verrous.connecte && Libres.JEUX.some(j => j.id === chemin[2])) { cle = "libre" + chemin[2]; contenu = () => ecranLibre(chemin[2], retourProf); }
  else if (page === "prete" && Eleves.partagee()) { cle = "prete"; contenu = ecranPrete; }
  else if (page === "suivi" && Verrous.connecte) { cle = "suivi"; contenu = ecranSuivi; }
  else if (page === "essai" && c && Verrous.connecte) { cle = "essai" + c.id; contenu = () => jeu(c, retourProf, true); }
  else if (prof) {
    const volet = page === "prof" && Verrous.connecte && PAGES_PROF[choix] ? choix : "";
    if (page === "prof") retourProf = volet ? lien("prof", volet) : "#prof";
    cle = "prof" + Verrous.connecte + volet; contenu = () => ecranProf(volet);
  }
  else if (page === "carte") { cle = "qui"; contenu = ecranQui; }
  else if (page === "libre" && Libres.JEUX.some(j => j.id === choix && libreOuvert(choix))) { cle = "libre" + choix; contenu = () => ecranLibre(choix, "#libre"); }
  else if (page === "libre") { cle = "biblio" + Verrous.reglages.libresOff; contenu = ecranBiblio; }
  else if (page === "records") { cle = "records"; contenu = ecranRecords; }
  else if (page === "jeu" && c === REVISION && accessible(c.id)) { cle = "tableRevision"; contenu = () => ecranRevision(false); }
  else if (page === "jeu" && c && MAISON[c.id] && accessible(c.id)) { cle = "table" + chemin.slice(1).join("/") + (chemin[3] ? "" : "[" + niveauxOuverts(c.id)); contenu = () => ecranChapitre(c, chemin.slice(2), origine, false); }
  else if (page === "jeu" && c && accessible(c.id)) { cle = "jeu" + c.id; contenu = () => jeu(c, origine); }
  else if (["ecole", "tous", "jeu"].includes(page)) {
    const r = Verrous.reglages, vue = vueEleve(), etatJeux = JSON.stringify([vue, r.ordre, r.objectif, r.serie, liste(), Eleves.qui, chapitres.map(x => +accessible(x.id)).join("")]);
    const direct = vue === "libre" || (vue === "deux" && !lignesDuJour().length); // pas d'écran « Mes jeux » à montrer
    if (vue !== "impose" && (page === "tous" || direct || (page === "jeu" && origine.startsWith("#tous")))) {
      if (branches.includes(choix)) matiere = choix;
      matiere ??= branches.find(b => chapitres.some(x => x.branche === b && accessible(x.id))) || branches[0];
      origine = lien("tous", matiere);
      cle = "tous" + matiere + etatJeux; contenu = () => ecranTous(direct ? "#" : "#ecole");
    } else { origine = "#ecole"; cle = "ecole" + etatJeux; contenu = ecranTravail; }
  } else { origine = "#"; cle = "accueil" + Eleves.qui + motDuJour() + soir() + JSON.stringify(tuilesAccueil(etat)); contenu = () => accueil(etat); }

  if (cle === dernier) return;
  const joue = c && page === "jeu" && /^(table|jeu)/.test(cle) ? c.id : "";
  const premier = dernier === null, avant = dernier || "";
  if (/^(tous|biblio)/.test(avant)) hauteurs[avant.split("[")[0]] = [scrollY, document.querySelector(".jeux")?.scrollTop || 0];
  window.speechSynthesis?.cancel();
  dernier = cle;
  Libres.arreter();
  const enJeu = /^(jeu|essai)/.test(cle);
  document.body.classList.toggle("en-jeu", enJeu);
  document.body.classList.toggle("en-journee", cle === "proftrue");
  document.body.classList.toggle("en-salle", /^(tous|ecole|table|qui)/.test(cle));
  majVoix();
  if (!enJeu) { enCours = null; if (!cle.startsWith("table")) quitterGrandEcran(); }
  const ecran = contenu();
  document.body.classList.toggle("en-libre", ecran[0].classList.contains("avecOmbre"));
  document.getElementById("app").replaceChildren(...ecran);
  // Au retour d'un jeu (ou si le prof change un verrou), l'élève retrouve sa place.
  const place = /^(jeu|tous|table|libre)/.test(avant) && hauteurs[cle.split("[")[0]] || [0, 0];
  if (cle.startsWith("tous")) {
    document.querySelector(".jeux").scrollTop = place[1];
    document.querySelector(".matiere[aria-current]").scrollIntoView({ block: "nearest", inline: "center" });
  }
  if (!prof) noterAvancee(joue);
  if (!premier) { scrollTo(0, place[0]); document.querySelector("h1")?.focus({ preventScroll: true }); }
}

async function reglerHorloge() {
  try {
    const d = Date.parse((await fetch("horaires.js", { method: "HEAD", cache: "no-store" })).headers.get("Date"));
    if (d) decalage = d - Date.now();
  } catch { /* hors ligne : on garde l'heure de la tablette */ }
  afficher();
}
// L'élève relit les verrous ; l'espace prof gère sa propre lecture.
let persoVu = ""; // la fiche n'est relue que si le prof a changé le programme de quelques élèves
async function relireVerrous() {
  if (document.hidden || /^#(prof|suivi)/.test(location.hash)) return;
  try {
    await Verrous.charger();
    const vu = Eleves.code + "@" + Verrous.reglages.perso;
    if (Eleves.code && vu !== persoVu) { await Eleves.relire(); persoVu = vu; }
  } catch { /* hors ligne : derniers réglages connus */ }
  afficher();
}

addEventListener("hashchange", () => { if (/[#&]c=/.test(location.hash)) return location.reload(); afficher(); }); // une carte peut être scannée quand la page est déjà ouverte
addEventListener("pageshow", () => { retourDictee(); afficher(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) { reglerHorloge(); relireVerrous(); } });
/* Tablette partagée : après 10 minutes sans rien toucher (30 dans un jeu LearningApps, dont on ne voit pas les gestes), on oublie l'élève */
function oublierEleve() {
  if (Eleves.qui === null || /^#(prof|suivi|essai)/.test(location.hash) || !Eleves.repose(enCours ? 30 * 60000 : undefined)) return false;
  changerEleve(null); location.hash = "#"; afficher(); return true;
}
for (const t of ["pointerdown", "keydown", "message"]) addEventListener(t, () => { oublierEleve(); Eleves.actif(); }, true);
setInterval(oublierEleve, 20000);
setInterval(afficher, 10000);
setInterval(relireVerrous, 60000);
/* Nouvelle version envoyée sur GitHub : la page se recharge seule, jamais pendant un jeu ni pendant qu'on écrit */
const Maj = {
  page: +/v=(\d+)/.exec(document.querySelector('script[src^="app.js"]').src)?.[1] || 0, neuve: 0, vu: Date.now(), geste: Date.now(),
  async chercher() {
    if (document.hidden || Date.now() - this.vu < 5 * 60000) return;
    this.vu = Date.now();
    try { const r = await fetch(location.pathname + "?maj=" + Date.now(), { cache: "no-store" }); if (r.ok) this.neuve = +/app\.js\?v=(\d+)/.exec(await r.text())?.[1] || 0; } catch { /* hors ligne */ }
    this.appliquer();
  },
  appliquer() {
    if (this.neuve <= this.page || Date.now() - this.geste < 8000 || !(/^(accueil|qui|ecole|tous|biblio|records)/.test(dernier) && ![...document.querySelectorAll("input")].some(i => i.value))) return;
    // Un seul essai toutes les 10 minutes : le site peut encore servir l'ancienne page quelques minutes.
    try { if (Date.now() - (+sessionStorage.getItem("jeux-maj") || 0) < 10 * 60000) return; sessionStorage.setItem("jeux-maj", Date.now()); } catch { return; }
    location.reload();
  },
};
for (const t of ["pointerdown", "keydown"]) addEventListener(t, () => { Maj.geste = Date.now(); }, true);
document.addEventListener("visibilitychange", () => Maj.chercher());
setInterval(() => Maj.chercher(), 60000); setInterval(() => Maj.appliquer(), 5000);
// Carte scannée : #c=classe&e=code → « Qui joue ? » si besoin, puis le menu principal, même quand l'école est fermée
{
  const c = /[#&]c=([a-z0-9]{6,20})\b/.exec(location.hash)?.[1], e = Eleves.lireCode(/[#&]e=([a-z]+-\d{4})\b/.exec(location.hash)?.[1]);
  const l = c && /[#&]l=([^&]+)/.exec(location.hash)?.[1];
  if (c) Eleves.garderClasse(c);
  if (e) { codeCarte = e; changerEleve(Eleves.profils().some(p => p.code === e) ? e : null); }
  const prete = l && Eleves.installer(l);
  if (prete) changerEleve(null);
  if (c || e) history.replaceState(null, "", location.pathname + location.search + (prete ? "#prete" : "#carte"));
}
Eleves.renvoyer();
retourDictee();
afficher();
reglerHorloge();
relireVerrous();
