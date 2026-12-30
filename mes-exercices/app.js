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
const GROUPES = [["🔵", "bleu"], ["🟢", "vert"], ["🟠", "orange"]];

// Vrai si les exercices de l'école sont ouverts à cet instant, à l'heure belge.
// Le choix du prof (« ouvert » ou « ferme », avec une date de fin éventuelle) passe avant l'horaire.
function estOuvert(date, reglages = {}) {
  const p = {};
  for (const { type, value } of new Intl.DateTimeFormat("fr-BE", { timeZone: "Europe/Brussels", weekday: "long", year: "numeric",
    month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date)) p[type] = value;
  const jour = `${p.year}-${p.month}-${p.day}`, heure = `${p.hour}:${p.minute}`;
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
function accueil(etat) {
  choisirGroupe(null); // l'élève suivant choisira le sien
  const mot = motDuJour(), nom = Eleves.nom;
  const ecole = etat ? el("a", { class: "tuile grande c-bleu", href: "#ecole" }, picto("🏫"), el("b", {}, "Exercices de l'école"))
    : el("div", { class: "tuile grande ferme" }, picto("🔒"), el("b", {}, "Exercices de l'école"), el("small", {}, "À faire en classe"));
  const heros = el("div", { class: "heros" }, dessin(DECOR, "fond"), dessin(KEZAKO, "bonhomme danse"), el("div", { class: "bulle" + (mot.length > 70 ? " longue" : "") }, mot || "Que veux-tu faire ?", mot ? ecouter(mot) : null));
  return [heros, el("h1", { class: "centre", tabindex: "-1" }, "Les exercices de Prof Kézako"),
    el("div", { class: "deux" }, ecole, el("a", { class: "tuile grande c-orange", href: LIEN_DICTEES }, picto("✏️"), el("b", {}, "Je prépare ma dictée"))),
    nom ? el("p", { class: "quiJoue" }, "👤 " + nom, el("button", { type: "button", class: "btn doux mini", onclick: () => { changerEleve(null); afficher(); } }, "Ce n'est pas moi")) : null,
    el("a", { class: "lien", href: "#prof" }, "Espace prof")].filter(Boolean);
}
/* ---------- Réussites, retenues sur cette tablette seulement ----------
   LearningApps envoie « AppSolved|identifiant|… » à chaque jeu réussi, et le même message
   avec l'identifiant de la collection quand tout est terminé. */
const memoire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) || defaut; } catch { return defaut; } };
const retenir = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch { /* stockage refusé */ } };
// Chaque carte a ses propres réussites sur la tablette
const suffixe = () => Eleves.code && "-" + Eleves.code, garderScores = () => retenir("jeux-scores" + suffixe(), scores), garderSerie = () => retenir("jeux-serie" + suffixe(), serie);
let scores = memoire("jeux-scores" + suffixe(), {});        // depuis toujours : { collection: [jeux réussis] }
/* Groupe choisi, oublié au retour à l'accueil (il survit au passage par les dictées) */
let groupe = null;
try { groupe = { 0: 0, 1: 1, 2: 2 }[sessionStorage.getItem("jeux-groupe")] ?? null; } catch { /* stockage refusé */ }
function choisirGroupe(g) { groupe = g; try { g === null ? sessionStorage.removeItem("jeux-groupe") : sessionStorage.setItem("jeux-groupe", g); } catch { /* idem */ } }
/* Les tuiles d'aujourd'hui pour ce groupe ; à défaut, celles de « tous les jours » */
function liste() {
  const r = Verrous.reglages, g = r.groupes > 1 ? groupe ?? 0 : 0, jour = `${aujourdhui()}-${g}`, cle = r.listes[jour] ? jour : "tous-" + g;
  return { cle, duJour: cle === jour, ids: [], n: 0, ...r.listes[cle] };
}
let serie = memoire("jeux-serie" + suffixe(), { n: -1, faits: {} }); // réussites des tuiles imposées, une case par liste
function changerEleve(q) {
  Eleves.quitter();
  const p = Eleves.choisir(q);
  scores = memoire("jeux-scores" + suffixe(), {}); serie = memoire("jeux-serie" + suffixe(), { n: -1, faits: {} });
  return p;
}
function faitsImposes() {
  const n = Verrous.reglages.serie, l = liste(), cle = l.cle + "@" + l.n, jour = aujourdhui();
  if (serie.n !== n) serie = { n, faits: {} };
  if (!serie.faits[cle]) {
    // Une nouvelle liste repart de zéro ; on oublie les autres jours et les versions remplacées.
    for (const k of Object.keys(serie.faits)) if (!(k.startsWith("tous-") || k.startsWith(jour)) || k.split("@")[0] === l.cle) delete serie.faits[k];
    serie.faits[cle] = {};
  }
  return serie.faits[cle];
}
function recommencer() { const f = faitsImposes(); for (const k of Object.keys(f)) delete f[k]; garderSerie(); dernier = ""; afficher(); }
const ajouter = (o, id, jeu) => { const l = Array.isArray(o[id]) ? o[id] : []; if (!l.includes(jeu)) o[id] = [...l, jeu]; };
const compte = (o, id) => (o[id] || []).filter(x => x !== id).length;
const objectif = id => id === DICTEE.id || id === REVISION.id ? 1 : Math.min(Verrous.reglages.objectif, MAISON[id] ? 5 : PETITS[id] || 5);
const atteint = (o, id) => (o[id] || []).includes(id) || compte(o, id) >= objectif(id);

// Un jeu prévu pour un jour précis s'ouvre ce jour-là, même s'il est verrouillé le reste du temps.
function imposes() {
  if (Verrous.reglages.vue === "libre") return [];
  const l = liste();
  return l.ids.map(trouver).filter(c => c && (l.duJour || !Verrous.ferme(c.id)));
}
/* Le tableau écrit par le prof ; « la suite » s'ouvre quand toutes les autres lignes sont finies */
const tableau = () => Verrous.reglages.vue !== "libre" && liste().lignes || null;
const jeuxLigne = x => x.j.filter(estImpose);
const ligneFinie = x => { const f = faitsImposes(), j = jeuxLigne(x); return j.length ? j.every(id => atteint(f, id)) : !!f["p:" + x.t]; };
const debutFini = () => tableau().filter(x => !x.s).every(ligneFinie);
const suiteFermee = id => { const t = tableau(); return !!t && !t.some(x => !x.s && x.j.includes(id)) && !debutFini(); };
/* Le prof voit la classe en direct : chaque ligne commencée ou finie, et le jeu ouvert */
function noterAvancee(ouvert = "", exact = null) {
  const t = tableau(), choisi = !(Verrous.reglages.groupes > 1) || groupe !== null;
  if (!Eleves.code) return;
  if (!t || !choisi) return Eleves.quitter();
  const f = faitsImposes(), i = t.some(x => x.j.includes(ouvert)) ? ouvert : "";
  Eleves.avancee(aujourdhui(), Verrous.reglages.groupes > 1 ? groupe : 0, Object.fromEntries(t.map(x => [Tableau.empreinte(x.t), ligneFinie(x) ? 2 : x.j.some(id => id === i || compte(f, id)) ? 1 : 0])), i, exact && Tableau.empreinte(exact));
}
/* Dans l'ordre : un jeu imposé attend que tous les précédents soient réussis */
const attend = id => { if (suiteFermee(id)) return true; if (!Verrous.reglages.ordre) return false; const l = imposes(), n = l.findIndex(c => c.id === id); return n > 0 && l.slice(0, n).some(c => !atteint(faitsImposes(), c.id)); };
const estImpose = id => imposes().some(c => c.id === id);
const accessible = id => estImpose(id) ? !attend(id) : !Verrous.ferme(id) && Verrous.reglages.vue !== "impose";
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
function dire(texte) {
  const v = voix();
  if (!v) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(nombresBelges(texte));
  u.voice = v; u.lang = v.lang; u.rate = 0.9;
  speechSynthesis.speak(u);
}
const ecouter = texte => el("button", { type: "button", class: "ecouter", "aria-label": "Écouter : " + texte, onclick: () => dire(texte) }, "🔊");
const majVoix = () => document.body.classList.toggle("sans-voix", !voix());
window.speechSynthesis?.addEventListener?.("voiceschanged", majVoix);

const vignette = c => el("span", { class: "vignette" + (c.image.length > 6 ? " longue" : ""), "aria-hidden": "true" }, c.image);
const couleur = b => "e" + (b === DICTEE.branche || b === REVISION.branche ? 5 : branches.indexOf(b) % 6);

/* ---------- Qui joue ? La même carte que pour les dictées ---------- */
let codeCarte = "";
const quiManque = () => !!Eleves.classe() && Eleves.qui === null;
function ecranQui() {
  const message = el("p", { class: "erreur", role: "alert" }), bouton = el("button", { class: "btn grand" }, "C'est parti !");
  const prenom = el("input", { maxlength: 24, autocomplete: "off", required: true }), code = el("input", { maxlength: 20, placeholder: "renard-1234", autocomplete: "off", autocapitalize: "none", spellcheck: "false", required: true });
  code.value = codeCarte;
  const entrer = q => { codeCarte = ""; const p = changerEleve(q); afficher(); p?.then(() => { if (dernier?.startsWith("table") && !document.querySelector(".partie")) { dernier = ""; afficher(); } }); };
  const l = Eleves.profils();
  return [entete("Qui joue ?", "#"), scene(l.length ? "Touche ton prénom !" : "Prends ta carte !"),
    l.length ? el("div", { class: "prenoms" + (l.length > 6 ? " classe" : "") }, ...l.map(p => el("button", { type: "button", class: "btn doux grand", onclick: () => entrer(p.code) }, p.nom))) : null,
    Eleves.partagee() ? null : el("form", { class: "carte", onsubmit: async e => {
      e.preventDefault(); message.textContent = "";
      const c = Eleves.lireCode(code.value), nom = prenom.value.trim();
      if (!c) { message.textContent = "Un code ressemble à « renard-1234 ». Regarde ta carte."; return; }
      if (Eleves.profils().some(p => p.code === c)) return entrer(c);
      bouton.disabled = true;
      try { if (await Eleves.existe(c)) { Eleves.ajouterProfil(nom, c); entrer(c); } else message.textContent = "Ce code n'existe pas. Regarde bien ta carte."; }
      catch { message.textContent = "Pas d'internet ? Réessaie, ou joue sans carte."; }
      bouton.disabled = false;
    } }, el("label", {}, "Ton prénom", prenom), el("label", {}, "Ton code secret", code), message, bouton),
    el("button", { type: "button", class: "lien", onclick: () => entrer("sans") }, Eleves.partagee() ? "Je ne trouve pas mon prénom" : "Jouer sans carte")].filter(Boolean);
}
/* Après le scan de la liste par le prof */
const ecranPrete = () => [entete("Tablette prête !", "#"), scene(`${Eleves.profils().length} prénoms sont sur cette tablette.`),
  el("section", { class: "carte" }, el("p", {}, Eleves.profils().map(p => p.nom).join("  ·  "))), el("div", { class: "pied" }, el("a", { class: "btn grand", href: "#" }, "C'est bon"))];

/* ---------- Le choix du groupe, sans prénom ---------- */
const ecranGroupes = () => [entete("Mon groupe", "#"), scene("Touche la couleur de ton groupe !"),
  el("div", { class: "groupes" }, ...GROUPES.slice(0, Verrous.reglages.groupes).map(([, nom], g) =>
    el("button", { type: "button", class: "groupe " + nom, onclick: () => { choisirGroupe(g); afficher(); } }, el("i", { "aria-hidden": "true" }), el("b", {}, "Groupe " + nom))))];

/* ---------- Les jeux imposés : 1 à 4 grandes tuiles ---------- */
function ecranTableau(lignes) {
  const r = Verrous.reglages, f = faitsImposes(), pret = debutFini(), fini = lignes.every(ligneFinie), ici = lignes.find(x => !ligneFinie(x));
  const cocher = x => { const k = "p:" + x.t, y = document.querySelector(".tableau")?.scrollTop || 0, z = scrollY; f[k] ? delete f[k] : f[k] = [k]; garderSerie(); noterAvancee("", x.t); document.getElementById("app").replaceChildren(...ecranImpose()); document.querySelector(".tableau").scrollTop = y; scrollTo(0, z); };
  const ligne = (x, n) => {
    const ok = ligneFinie(x), jeux = jeuxLigne(x).map(trouver), ferme = x.s && !pret;
    return el("li", { class: (ok ? "fini " : "") + (ferme ? "ferme " : "") + (x === ici && !ferme ? "ici" : "") }, el("span", { class: "rangLigne" }, ok ? "✓" : String(n + 1)),
      el("span", { class: "texteLigne" }, el("span", {}, x.t), ecouter(x.t)),
      el("span", { class: "actions" }, ...(jeux.length ? jeux.map(c => {
        const but = objectif(c.id), nb = Math.min(compte(f, c.id), but), bon = atteint(f, c.id), attente = attend(c.id);
        const dedans = [el("b", {}, `${attente ? "🔒" : "🎮"} ${c.titre}`), el("span", { class: "points", role: "img", "aria-label": bon ? "Réussi" : nb + " sur " + but }, ...Array.from({ length: but }, (_, k) => el("i", { class: bon || k < nb ? "plein" : "" })))];
        return attente ? el("span", { class: "versJeu attente" }, ...dedans) : el("a", { class: "versJeu" + (bon ? " bon" : ""), ...(c === DICTEE ? { href: LIEN_DICTEES, onclick: versDictee } : { href: lien("jeu", c.id), onclick: grandEcran }) }, ...dedans);
      }) : ferme ? [] : [el("button", { type: "button", class: "cocher", "aria-pressed": String(ok), onclick: () => cocher(x) }, ok ? "✓ Fini !" : "📓 J'ai fini")])));
  };
  const nb = lignes.filter(x => !x.s).length, s = scene(fini ? "Bravo, tu as tout fini !" : pret && nb < lignes.length ? "Super ! Tu peux faire la suite." : "Voici ton travail !");
  if (fini) s.firstChild.classList.add("danse");
  return [entete((r.groupes > 1 ? `Mon travail ${GROUPES[groupe ?? 0][0]} ` : "Mon travail ") + Eleves.nom, "#"), s,
    el("div", { class: "tableau" }, el("ol", {}, ...lignes.slice(0, nb).map(ligne)), nb < lignes.length ? el("h2", {}, pret ? "La suite" : "🔒 La suite") : null, nb < lignes.length ? el("ol", {}, ...lignes.slice(nb).map((x, i) => ligne(x, nb + i))) : null),
    el("div", { class: "pied" }, r.vue === "deux" ? el("a", { class: "btn doux", href: "#tous" }, "Voir tous les jeux") : null, fini ? el("button", { type: "button", class: "btn doux", onclick: recommencer }, "↺ Recommencer") : null)];
}
function ecranImpose() {
  if (tableau()) return ecranTableau(tableau());
  const l = imposes(), r = Verrous.reglages, f = faitsImposes(), fini = l.length && l.every(c => atteint(f, c.id));
  const suivant = l.find(c => !atteint(f, c.id));
  const tuiles = l.map((c, n) => {
    const ok = atteint(f, c.id), ferme = attend(c.id), but = objectif(c.id), nb = Math.min(compte(f, c.id), but);
    const dedans = [r.ordre ? el("span", { class: "numero" }, String(n + 1)) : null, vignette(c), el("b", {}, c.titre),
      el("span", { class: "points", role: "img", "aria-label": ok ? "Réussi" : nb + " sur " + but }, ...Array.from({ length: but }, (_, x) => el("i", { class: ok || x < nb ? "plein" : "" }))),
      el("span", { class: "jouer" }, ferme ? "🔒 Pas encore" : ok ? "✓ Réussi !" : c === DICTEE ? "Je m'entraîne !" : "Je joue !")];
    const classe = "impose " + couleur(c.branche) + (ferme ? " attend" : "") + (ok ? " reussi" : "") + (r.ordre && c === suivant ? " ici" : "");
    return el("div", { class: classe }, ferme ? el("div", { class: "dedans" }, ...dedans) : el("a", { class: "dedans", ...(c === DICTEE ? { href: LIEN_DICTEES, onclick: versDictee } : { href: lien("jeu", c.id), onclick: grandEcran }) }, ...dedans), ecouter(c.titre));
  });
  const texte = !l.length ? "Pas de jeu pour l'instant. Reviens plus tard !" : fini ? "Bravo, tu as tout réussi !" : r.ordre ? "Joue dans l'ordre : 1, 2, 3…" : l.length > 1 ? "Choisis par quoi commencer !" : "Voici ton jeu !";
  const s = scene(texte);
  if (fini) s.firstChild.classList.add("danse");
  return [entete(r.groupes > 1 ? `Mes jeux ${GROUPES[groupe ?? 0][0]} ${Eleves.nom}` : `Mes jeux ${Eleves.nom}`, "#"), s, el("div", { class: "tuiles n" + l.length }, ...tuiles),
    el("div", { class: "pied" }, r.vue === "deux" ? el("a", { class: "btn grand", href: "#tous" }, "Voir tous les jeux") : null,
      fini ? el("button", { type: "button", class: "btn doux", onclick: recommencer }, "↺ Recommencer") : null)];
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
  if (!prof && !etat && page !== "prete") page = "";
  const c = (page === "jeu" || page === "essai") && (choix === REVISION.id ? REVISION : chapitres.find(x => x.id === choix));

  if (page === "essai" && c === REVISION && Verrous.connecte) { cle = "tableEssaiRevision"; contenu = () => ecranRevision(true); }
  else if (page === "essai" && c && MAISON[c.id] && Verrous.connecte) { cle = "tableEssai" + chemin.slice(1).join("/"); contenu = () => ecranChapitre(c, chemin.slice(2), retourProf, true); }
  else if (page === "prete" && Eleves.partagee()) { cle = "prete"; contenu = ecranPrete; }
  else if (page === "suivi" && Verrous.connecte) { cle = "suivi"; contenu = ecranSuivi; }
  else if (page === "essai" && c && Verrous.connecte) { cle = "essai" + c.id; contenu = () => jeu(c, retourProf, true); }
  else if (prof) {
    const volet = page === "prof" && Verrous.connecte && PAGES_PROF[choix] ? choix : "";
    if (page === "prof") retourProf = volet ? lien("prof", volet) : "#prof";
    cle = "prof" + Verrous.connecte + volet; contenu = () => ecranProf(volet);
  }
  else if (["ecole", "tous", "jeu"].includes(page) && quiManque()) { cle = "qui"; contenu = ecranQui; }
  else if (["ecole", "tous", "jeu"].includes(page) && Verrous.reglages.groupes > 1 && Verrous.reglages.vue !== "libre" && !(groupe < Verrous.reglages.groupes && groupe !== null)) {
    cle = "groupes" + Verrous.reglages.groupes; contenu = ecranGroupes;
  } else if (page === "jeu" && c === REVISION && accessible(c.id)) { cle = "tableRevision"; contenu = () => ecranRevision(false); }
  else if (page === "jeu" && c && MAISON[c.id] && accessible(c.id)) { cle = "table" + chemin.slice(1).join("/"); contenu = () => ecranChapitre(c, chemin.slice(2), origine, false); }
  else if (page === "jeu" && c && accessible(c.id)) { cle = "jeu" + c.id; contenu = () => jeu(c, origine); }
  else if (["ecole", "tous", "jeu"].includes(page)) {
    const r = Verrous.reglages, etatJeux = JSON.stringify([r.vue, r.ordre, r.objectif, r.serie, r.groupes, groupe, liste(), Eleves.qui, chapitres.map(x => +accessible(x.id)).join("")]);
    const direct = r.vue === "libre" || (r.vue === "deux" && !imposes().length && !tableau()); // pas d'écran « Mes jeux » à montrer
    if (r.vue !== "impose" && (page === "tous" || direct || (page === "jeu" && origine.startsWith("#tous")))) {
      if (branches.includes(choix)) matiere = choix;
      matiere ??= branches.find(b => chapitres.some(x => x.branche === b && accessible(x.id))) || branches[0];
      origine = lien("tous", matiere);
      cle = "tous" + matiere + etatJeux; contenu = () => ecranTous(direct ? "#" : "#ecole");
    } else { origine = "#ecole"; cle = "ecole" + etatJeux; contenu = ecranImpose; }
  } else { cle = "accueil" + etat + motDuJour() + Eleves.qui; contenu = () => accueil(etat); }

  if (cle === dernier) return;
  const joue = c && page === "jeu" && /^(table|jeu)/.test(cle) ? c.id : "";
  const premier = dernier === null, avant = dernier || "";
  if (avant.startsWith("tous")) hauteurs[avant.split("[")[0]] = [scrollY, document.querySelector(".jeux")?.scrollTop || 0];
  window.speechSynthesis?.cancel();
  dernier = cle;
  const enJeu = /^(jeu|essai)/.test(cle);
  document.body.classList.toggle("en-jeu", enJeu);
  document.body.classList.toggle("en-salle", /^(tous|ecole|groupes|table|qui)/.test(cle));
  majVoix();
  if (!enJeu) { enCours = null; if (!cle.startsWith("table")) quitterGrandEcran(); }
  document.getElementById("app").replaceChildren(...contenu());
  // Au retour d'un jeu (ou si le prof change un verrou), l'élève retrouve sa place.
  const place = /^(jeu|tous|table)/.test(avant) && hauteurs[cle.split("[")[0]] || [0, 0];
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
async function relireVerrous() {
  if (document.hidden || /^#(prof|suivi)/.test(location.hash)) return;
  try { await Verrous.charger(); } catch { /* hors ligne : derniers verrous connus */ }
  afficher();
}

addEventListener("hashchange", () => { afficher(); });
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
// Carte scannée : #c=classe&e=code
{
  const c = /[#&]c=([a-z0-9]{6,20})\b/.exec(location.hash)?.[1], e = Eleves.lireCode(/[#&]e=([a-z]+-\d{4})\b/.exec(location.hash)?.[1]);
  const l = c && /[#&]l=([^&]+)/.exec(location.hash)?.[1];
  if (c) Eleves.garderClasse(c);
  if (e) { codeCarte = e; changerEleve(Eleves.profils().some(p => p.code === e) ? e : null); }
  const prete = l && Eleves.installer(l);
  if (prete) changerEleve(null);
  if (c || e) history.replaceState(null, "", location.pathname + location.search + (prete ? "#prete" : "#ecole"));
}
Eleves.renvoyer();
retourDictee();
afficher();
reglerHorloge();
relireVerrous();
