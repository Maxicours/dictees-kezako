"use strict";
/* Espace prof commun aux exercices et aux dictées : 4 espaces, les mêmes onglets des deux côtés (voir ../prof.js).
   Une adresse qui commence par # est une page d'ici ; les autres ouvrent les dictées, sans nouvelle connexion. */
const ESPACES = [
  ["📅", "Programmer", { "#prof": "Ma semaine", dates: "Calendrier des dictées", revisions: "Mots des révisions", classe: "Tablette d'aide" }],
  ["📊", "Résultats", { "#suivi": "Jeux", suivi: "Dictées" }],
  ["👥", "Élèves", { cartes: "Prénoms et cartes", qr: "QR code des dictées" }],
  ["⚙️", "Réglages", { "#prof/reglages": "École et jeux", reglages: "Dictées" }],
];
const pageProf = k => k[0] === "#" ? k : LIEN_DICTEES + "#prof=" + k;
const onglets = ici => [el("nav", { class: "espaces", "aria-label": "Espace prof" }, ...ESPACES.map(([i, t, p]) => el("a", { href: pageProf(Object.keys(p)[0]), "aria-current": ici in p ? "true" : null }, el("i", { "aria-hidden": "true" }, i), t))),
  el("nav", { class: "sous", "aria-label": "Pages" }, ...Object.entries(ESPACES.find(e => ici in e[2])[2]).map(([k, t]) => el("a", { href: pageProf(k), "aria-current": k === ici ? "page" : null }, t)))];
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const dateFr = j => new Date(j + "T12:00:00Z").toLocaleDateString("fr-BE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Brussels" });
const plusJours = (j, n) => new Date(Date.parse(j + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const aujourdhui = () => maintenant().toLocaleDateString("sv-SE", { timeZone: "Europe/Brussels" });
function ecranProf(page) { return Verrous.connecte ? reglages(page) : formulaire(); }

function formulaire() {
  const message = el("p", { class: "erreur", role: "alert" });
  const bouton = el("button", { class: "btn grand" }, "Me connecter");
  const mail = el("input", { type: "email", autocomplete: "username", required: true });
  const mdp = el("input", { type: "password", autocomplete: "current-password", required: true });
  const retenir = el("input", { type: "checkbox" });
  return [entete("Espace prof", "#"), el("form", { class: "carte", onsubmit: async e => {
    e.preventDefault(); bouton.disabled = true; message.textContent = "";
    try { await Verrous.connexion(mail.value.trim(), mdp.value, retenir.checked); mdp.value = ""; afficher(); }
    catch (x) { message.textContent = x.status === 400 ? "Connexion refusée. Vérifie l'adresse et le mot de passe." : "Pas de connexion à la base. Réessaie dans un instant."; }
    bouton.disabled = false;
  } }, el("p", {}, "Une seule connexion pour les exercices et les dictées."),
    el("label", {}, "Adresse e-mail", mail), el("label", {}, "Mot de passe", mdp),
    el("label", { class: "choix" }, retenir, el("span", {}, "C'est mon appareil : rester connecté", el("small", {}, "À ne pas cocher sur une tablette d'élève."))),
    message, bouton),
    el("a", { class: "lien", href: LIEN_DICTEES + "#prof=classe" }, "Juste une tablette d'aide pour la dictée (avec ton code)")];
}

/* ---------- Les dictées : le menu relit les fichiers des dictées (mêmes dates, mêmes règles), sans les recopier ---------- */
const Dictees = {
  site: null, erreur: false, ouverte: null,
  async charger() {
    this.erreur = false;
    try {
      if (!this.site) {
        const t = await Promise.all(["config", "mots", "outils", "stock"].map(async f => { const r = await fetch(new URL(f + ".js", new URL(LIEN_DICTEES, location.href)), { cache: "no-cache" }); if (!r.ok) throw new Error(f); return r.text(); }));
        const s = new Function(t.join("\n;\n") + "\nreturn { Reglages, Ligne, DICTEES, ORDRE };")();
        if (!s.Ligne.classe) await s.Ligne.trouverClasse();
        await this.relire(s); this.site = s;
      } else await this.relire(this.site);
    } catch { this.site = null; this.erreur = true; }
  },
  async relire(s) { const d = s.Ligne.classe && s.Ligne.lit(await s.Ligne.appel("/classes/" + s.Ligne.classe)); if (!d) throw new Error("classe"); s.Reglages.data = JSON.parse(d.data) || {}; },
  /* Relit d'abord ce qui est en ligne, pour ne jamais écraser un autre réglage des dictées */
  async enregistrer(modif) { await this.relire(this.site); modif(this.site.Reglages); await this.site.Reglages.sauver(); },
  semaine(lundi) { const { Reglages: g, ORDRE: o } = this.site, f = plusJours(lundi, 6); return o.filter(id => g.date(id) >= lundi && g.date(id) <= f); },
};

/* ---------- Les pages ---------- */
const PAGES_PROF = { reglages: "Réglages", libres: "Les autres jeux", groupes: "Groupes, ordre et nombre de jeux", ouverture: "Ouverture et fermeture", mot: "Le mot de Kézako" };
/* Gardé d'une page à l'autre */
const R = { voulu: null, lu: 0, enCours: false, aRefaire: false, dessiner() {}, jour: null, groupe: 0, lundi: null, choix: null, cherche: "", matiere: "", brouillons: null, mot: null, ouverts: new Set(), statut: null };

function direStatut(texte, rate = false) { R.statut.className = "statut" + (rate ? " rate" : ""); R.statut.textContent = texte; }
// Un seul envoi à la fois ; si tu cliques pendant l'envoi, le dernier état repart ensuite.
async function envoyerReglages() {
  if (R.enCours) { R.aRefaire = true; return; }
  R.enCours = true; direStatut("Enregistrement…");
  try {
    do { R.aRefaire = false; await Verrous.enregistrer(R.voulu); } while (R.aRefaire);
    R.enCours = false; R.dessiner();
    direStatut("✅ Enregistré. Les tablettes suivent en une minute environ.");
  } catch (e) {
    R.voulu = Verrous.reglages; R.enCours = false;
    if (e.status === 401 || e.status === 403) { Verrous.deconnexion(); dernier = null; afficher(); document.querySelector(".erreur").textContent = "Ta connexion n'est plus valable. Reconnecte-toi."; }
    else { R.dessiner(); direStatut("⚠️ Pas enregistré : vérifie internet, puis recommence.", true); }
  }
  R.enCours = false;
}
function changer(modif) { Object.assign(R.voulu, modif); R.dessiner(); envoyerReglages(); }
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "x" : ""}`;
const nomJeu = id => { const c = trouver(id); return !c ? "Jeu retiré de la liste" : chapitres.filter(x => x.titre === c.titre).length > 1 ? `${c.titre} (${c.branche})` : c.titre; };
const groupesActifs = () => GROUPES.slice(0, R.voulu.groupes).map((g, n) => n);
const cadenasForce = () => R.voulu.mode !== "auto" && (!R.voulu.fin || aujourdhui() <= R.voulu.fin);

const sansDates = ids => Object.fromEntries(Object.entries(R.voulu.ouvertures).filter(([k]) => !ids.includes(k)));
const verrouiller = (ids, fermer) => changer({ ouvertures: sansDates(ids),
  verrous: fermer ? [...new Set([...R.voulu.verrous, ...ids])] : R.voulu.verrous.filter(x => !ids.includes(x)),
  // Verrouiller retire le jeu du tableau de « chaque jour », pas des jours préparés.
  listes: !fermer ? R.voulu.listes : Object.fromEntries(Object.entries(R.voulu.listes).map(([k, l]) => [k, k[0] === "t" ? { ...l, ids: l.ids.filter(x => !ids.includes(x)), ...(l.lignes && { lignes: l.lignes.map(x => ({ ...x, j: x.j.filter(y => !ids.includes(y)) })) }) } : l]).filter(([, l]) => l.ids.length || l.lignes)) });
const programmer = (id, jour) => changer({ ouvertures: jour ? { ...R.voulu.ouvertures, [id]: jour } : sansDates([id]) });
const volet = (cle, attributs) => ({ ...attributs, open: R.ouverts.has(cle), ontoggle: e => { e.target.open ? R.ouverts.add(cle) : R.ouverts.delete(cle); } });
/* Interrupteur Oui / Non : on le touche ou on le glisse */
function interrupteur(id, oui, c, action, { bloque = false, note = null } = {}) {
  let x0 = null, glisse = false;
  return el("button", { type: "button", role: "switch", "aria-checked": String(oui), "data-id": id, class: "inter", disabled: bloque && !oui,
    onpointerdown: e => { x0 = e.clientX; glisse = false; },
    onpointerup: e => { const dx = e.clientX - x0; if (x0 === null || Math.abs(dx) < 15) return; glisse = true; setTimeout(() => { glisse = false; }, 50); if (dx > 0 !== oui) action(); },
    onclick: () => { if (!glisse) action(); } }, el("i", { "aria-hidden": "true" }, oui ? "Oui" : "Non"), el("b", {}, c.titre, note ? el("small", {}, note) : null));
}
const puce = (id, choisi, texte, onclick) => el("button", { type: "button", class: "puce", "data-id": id, "aria-pressed": String(choisi), onclick }, ...texte);
const radios = (nom, cle, valeur, choix, choisir = v => changer({ [cle]: v })) => el("fieldset", { class: "modes", "aria-label": nom }, ...choix.map(([v, titre, aide]) => el("label", {}, el("input", { type: "radio", name: cle, "data-id": cle + v, checked: v === valeur, onchange: () => choisir(v) }),
  el("span", {}, titre, aide ? el("small", {}, aide) : null))));
const boutonVoir = c => el("a", { class: "voir", href: lien("essai", c.id), onclick: MAISON[c.id] || c === REVISION ? null : grandEcran, "aria-label": "Voir " + c.titre }, "Voir");
const tuilesCachees = () => R.voulu.vue === "libre" && Object.keys(R.voulu.listes).length ? el("section", { class: "carte cadenas" }, el("p", { class: "erreur" }, "⚠️ Les élèves ne voient pas ton tableau."), bouton("Les montrer aux élèves", () => changer({ vue: "deux" }), "btn mini seul")) : null;

const rubrique = (adresse, image, titre, resume) => el("a", { class: "rubrique", href: adresse }, picto(image), el("span", {}, el("b", {}, titre), ...[resume].flat().filter(Boolean).map(x => el("small", {}, x))), el("i", { "aria-hidden": "true" }, "›"));
const jourCourt = j => new Date(j + "T12:00:00Z").toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });
const enCongeLe = j => CONGES.some(([a, b]) => j >= a && j <= b);

/* La dictée de la semaine : ses deux dates se changent ici */
function carteDictee() {
  const s = Dictees.site;
  const cadre = (...x) => el("section", { class: "carte cadenas dicteeSemaine" }, ...x);
  if (!s) return cadre(el("h2", {}, "✏️ La dictée"), Dictees.erreur ? el("p", {}, "Impossible de lire les dates des dictées pour l'instant.") : el("p", {}, "Chargement…"), Dictees.erreur ? bouton("Réessayer", chargerDictees, "btn doux mini seul") : null);
  const g = s.Reglages, l = Dictees.semaine(R.lundi), auj = aujourdhui();
  if (!l.length) {
    const p = s.ORDRE.filter(id => g.date(id) > R.lundi).sort((a, b) => g.date(a).localeCompare(g.date(b)))[0];
    return cadre(el("h2", {}, "✏️ Pas de dictée cette semaine"), p ? el("p", {}, `La prochaine : ${s.DICTEES[p].titre}, ${dateFr(g.date(p))}.`) : null);
  }
  return cadre(...l.flatMap(id => {
    const D = s.DICTEES[id], o = g.debut(id), d = g.date(id), ferme = g.acces(id) === "f", champ = (v, k) => el("input", { type: "date", value: v, "data-id": k + id });
    const debut = champ(o, "o"), fin = champ(d, "d");
    const garder = async (modif, texte) => { direStatut("Enregistrement…"); try { await Dictees.enregistrer(modif); direStatut(texte); } catch { direStatut("⚠️ Pas enregistré : vérifie internet, puis recommence.", true); } R.dessiner(); };
    return [el("h2", {}, `✏️ ${D.titre} : dictée ${dateFr(d)}`),
      interrupteur("dictee" + id, !ferme, { titre: ferme ? "Fermée : les élèves ne la voient pas" : auj >= o ? `Les élèves s'entraînent depuis ${dateFr(o)}` : `Les élèves pourront s'entraîner dès ${dateFr(o)}` },
        () => garder(r => { r.data.acces = { ...r.data.acces }; if (ferme) delete r.data.acces[id]; else r.data.acces[id] = "f"; }, "✅ Enregistré pour toute la classe.")),
      el("details", volet("dates" + id), el("summary", {}, el("b", {}, "Changer les dates")),
        el("div", { class: "deuxDates" }, el("label", {}, "Les élèves s'entraînent dès le", debut), el("label", {}, "Dictée le", fin)),
        bouton("Enregistrer les dates", () => {
          if (!debut.value || !fin.value) return direStatut("Il faut les deux dates.", true);
          if (debut.value > fin.value) return direStatut("L'entraînement doit commencer au plus tard le jour de la dictée.", true);
          const a = debut.value, b = fin.value; R.ouverts.delete("dates" + id); R.lundi = lundiSimple(b); garder(r => r.poser(id, a, b, true), `✅ ${D.titre} : dictée ${dateFr(b)}.`);
        }, "btn mini seul")),
      D.revision ? el("a", { class: "lienSimple", href: pageProf("revisions") }, "Choisir les mots de cette révision →") : null];
  }));
}
const lundiSimple = j => plusJours(j, -((new Date(j + "T12:00:00Z").getUTCDay() + 6) % 7));
async function chargerDictees() { Dictees.erreur = false; await Dictees.charger(); R.dessiner(); }

/* ---------- Mon tableau ---------- */
const cleTableau = () => R.jour + "-" + R.groupe;
const horaireDe = j => (R.voulu.horaires || HORAIRES)[JOURS[(new Date(j + "T12:00:00Z").getUTCDay() + 6) % 7]];
const jourDeClasse = j => !!horaireDe(j) && !enCongeLe(j);
/* Le jour à préparer : aujourd'hui, ou le prochain jour de classe quand l'école est finie */
function prochainJour() {
  const auj = aujourdhui(), heure = maintenant().toLocaleTimeString("fr-BE", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  for (let n = 0; n < 100; n++) { const j = plusJours(auj, n); if (jourDeClasse(j) && (n || heure < horaireDe(j)[1])) return j; }
  return "tous";
}
const ecritLe = j => groupesActifs().some(g => R.voulu.listes[j + "-" + g]);
/* Ce qui est écrit mais pas encore envoyé reste sur cet ordinateur, même si on change de page */
function garderBrouillons() { try { sessionStorage.setItem("jeux-brouillons", JSON.stringify(R.brouillons)); } catch { /* stockage refusé */ } }
function brouillon() {
  if (!R.brouillons) { try { R.brouillons = JSON.parse(sessionStorage.getItem("jeux-brouillons")) || {}; } catch { R.brouillons = {}; } }
  const k = cleTableau();
  if (R.brouillons[k] && !R.enCours && envoye()) delete R.brouillons[k];
  return R.brouillons[k] ??= Tableau.ecrire(R.voulu.listes[k]);
}
/* Vrai si les élèves ont déjà exactement ce qui est écrit */
function envoye() { const k = cleTableau(); return JSON.stringify(Tableau.lire(R.brouillons[k])) === JSON.stringify(Tableau.lire(Tableau.ecrire(R.voulu.listes[k]))); }
/* Jour vide : repartir de la suite du dernier tableau, sinon de ce tableau, sinon de l'autre groupe */
function aReprendre() {
  const L = R.voulu.listes, autre = groupesActifs().find(g => g !== R.groupe && L[R.jour + "-" + g]);
  if (autre !== undefined) return { titre: "Copier le groupe " + GROUPES[autre][0], b: Tableau.ecrire(L[R.jour + "-" + autre]) };
  if (R.jour === "tous") return null;
  const k = Object.keys(L).filter(x => x[0] !== "t" && x.endsWith("-" + R.groupe) && x.slice(0, 10) < R.jour).sort().pop();
  if (!k) return null;
  const suite = L[k].lignes?.filter(x => x.s).map(({ t, j }) => ({ t, j })), jour = dateFr(k.slice(0, 10));
  return suite?.length ? { titre: `Reprendre la suite de ${jour}`, b: Tableau.ecrire({ lignes: suite }) } : { titre: `Copier le tableau de ${jour}`, b: Tableau.ecrire(L[k]) };
}
/* Depuis « Ce qui coince » : ajoute une ligne au prochain tableau, sans l'envoyer */
async function ajouterAuTableau(id, g) {
  if (!R.voulu) { await Verrous.charger(); R.voulu = Verrous.reglages; R.lu = Date.now(); }
  R.jour = prochainJour(); R.lundi = lundiSimple(R.jour === "tous" ? aujourdhui() : R.jour); R.groupe = g; R.choix = null;
  let b = brouillon(); const k = cleTableau();
  // Un jour encore vide affiche « Chaque jour » : on part de là pour ne rien faire disparaître.
  if (!b.texte.trim() && !b.suite.trim() && !R.voulu.listes[k]) b = R.brouillons[k] = Tableau.ecrire(R.voulu.listes["tous-" + g]);
  const l = Tableau.lire(b);
  if (!l.some(x => x.j.includes(id))) {
    const t = nomJeu(id) + " - tablette";
    b.choix[Tableau.cle(t)] = [id]; b.texte = [b.texte.trimEnd(), `${l.filter(x => !x.s).length + 1}. ${t}`].filter(Boolean).join("\n");
  }
  garderBrouillons(); location.hash = "#prof";
}
function envoyerTableau() {
  const k = cleTableau(), lignes = Tableau.lire(R.brouillons[k]), ids = [...new Set(lignes.flatMap(x => x.j))], listes = { ...R.voulu.listes };
  if (lignes.length) listes[k] = { ids, n: listes[k]?.n || Date.now(), lignes }; else delete listes[k];
  R.choix = null;
  // Un jeu écrit pour « chaque jour » s'ouvre ; pour un jour précis, il s'ouvre seulement ce jour-là.
  changer({ listes, ...(R.voulu.vue === "libre" && { vue: "deux" }), ...(R.jour === "tous" && { verrous: R.voulu.verrous.filter(x => !ids.includes(x) || R.voulu.ouvertures[x]) }) });
}
/* À côté du texte : ce que les élèves verront, avec les jeux reconnus */
function montrerApercu(zone) {
  const b = R.brouillons[cleTableau()], lignes = Tableau.lire(b), nb = lignes.filter(x => !x.s).length, ok = envoye(), encore = () => montrerApercu(zone);
  const poser = (x, j) => { b.choix[Tableau.cle(x.t)] = j; garderBrouillons(); encore(); };
  const ajouter = (x, id) => { if (x.j.includes(id)) return; if (lignes.flatMap(y => y.j).length >= 12) return direStatut("12 jeux au maximum sur un tableau.", true); R.choix = null; poser(x, [...x.j, id]); };
  const ligne = (x, n) => {
    const vu = Tableau.reconnaitre(x.t), idees = x.j.length ? [] : vu.idees.filter(id => trouver(id)), cle = Tableau.cle(x.t), ouvert = R.choix === n;
    const manque = !x.j.length && vu.tablette && !b.choix[cle];
    return el("li", { class: x.j.length ? "avecJeu" : manque ? "manque" : "" }, el("b", { class: "rangLigne" }, String(n + 1)), el("div", {}, el("span", {}, (x.j.length ? "" : manque ? "" : "📓 ") + x.t),
      ...x.j.map(id => el("span", { class: "jeuLigne" }, el("b", {}, "🎮 " + nomJeu(id)), id === DICTEE.id ? null : boutonVoir(trouver(id)), el("button", { type: "button", "aria-label": "Retirer " + nomJeu(id), onclick: () => poser(x, x.j.filter(y => y !== id)) }, "✕"))),
      manque ? el("small", { class: "erreur" }, idees.length ? "Quel jeu ?" : "Je ne trouve pas le jeu. Choisis-le :") : null,
      el("span", { class: "idees" }, ...(manque || (!vu.papier && !b.choix[cle]) ? idees : []).map(id => el("button", { type: "button", onclick: () => ajouter(x, id) }, "＋ " + nomJeu(id))),
        el("button", { type: "button", class: "autreJeu", "aria-expanded": String(ouvert), onclick: () => { R.choix = ouvert ? null : n; R.cherche = ""; R.matiere = ""; encore(); if (!ouvert) zone.querySelector(".chercheur input")?.focus(); } }, x.j.length ? "＋ Un autre jeu" : "＋ Choisir un jeu")),
      ouvert ? chercheur(id => ajouter(x, id)) : null));
  };
  zone.replaceChildren(el("section", { class: "carte cadenas" }, el("h2", {}, "👀 Les élèves verront"),
    lignes.length ? el("ol", { class: "lignesProf" }, ...lignes.slice(0, nb).map(ligne)) : el("p", {}, R.jour !== "tous" && R.voulu.listes["tous-" + R.groupe] ? "Rien d'écrit : ils verront le tableau de « Chaque jour »." : "Rien d'écrit pour l'instant."),
    lignes.length > nb ? el("h3", {}, "La suite (s'ouvre quand tout le reste est fini)") : null,
    lignes.length > nb ? el("ol", { class: "lignesProf" }, ...lignes.slice(nb).map((x, i) => ligne(x, nb + i))) : null,
    ok ? (lignes.length ? el("p", { class: "etatEcole" }, "✅ Envoyé aux élèves.") : null) : bouton(lignes.length ? "📤 Envoyer aux élèves" : "Effacer ce tableau", envoyerTableau, "btn grand", { "data-id": "envoyer" })));
}
/* Trouver un jeu : quelques lettres, ou une matière */
function chercheur(choisir) {
  const res = el("div", { class: "resultats" });
  const montrer = () => {
    const q = Tableau.cle(R.cherche), l = q ? [...new Set([...chapitres.filter(c => Tableau.cle(c.titre).includes(q)), ...Tableau.chercher(R.cherche).map(x => x.c)])].filter(c => !R.matiere || c.branche === R.matiere).slice(0, 12) : R.matiere ? chapitres.filter(c => c.branche === R.matiere) : [];
    res.replaceChildren(...(l.length ? l.map(c => el("div", {}, el("button", { type: "button", onclick: () => choisir(c.id) }, `${PICTOS[c.branche] || c.image} ${c.titre}`), c === DICTEE ? null : boutonVoir(c))) : [el("small", {}, q ? "Aucun jeu trouvé." : "Écris un mot ou choisis une matière.")]));
  };
  const champ = el("input", { type: "search", placeholder: "Chercher : heure, révision…", "aria-label": "Chercher un jeu", oninput: e => { R.cherche = e.target.value; montrer(); } });
  champ.value = R.cherche;
  montrer();
  return el("div", { class: "chercheur" }, champ, el("select", { "aria-label": "Matière", onchange: e => { R.matiere = e.target.value; montrer(); } }, el("option", { value: "" }, "Toutes les matières"), ...branches.map(b => el("option", { value: b, selected: b === R.matiere }, b))), res);
}

const VUES_PROF = {
  /* Ma semaine : le tableau de chaque jour, écrit comme en classe */
  "": () => {
    const v = R.voulu, auj = aujourdhui(), o = estOuvert(maintenant(), v);
    if (!R.jour) { R.jour = prochainJour(); R.lundi = lundiSimple(R.jour); }
    if (R.groupe >= v.groupes) R.groupe = 0;
    const b = brouillon(), nomDuJour = R.jour === "tous" ? "chaque jour" : dateFr(R.jour), rien = !b.texte.trim() && !b.suite.trim();
    const aller = j => { R.jour = j; R.choix = null; R.dessiner(); };
    const bouger = n => { R.lundi = plusJours(R.lundi, n); const l = [0, 1, 2, 3, 4].map(k => plusJours(R.lundi, k)); aller(l.find(j => j >= auj && jourDeClasse(j)) || "tous"); };
    const dictees = j => Dictees.site ? Dictees.semaine(R.lundi).filter(id => Dictees.site.Reglages.date(id) === j) : [];
    const jours = [0, 1, 2, 3, 4].map(n => { const j = plusJours(R.lundi, n), b = puce("j" + j, j === R.jour, [el("b", {}, JOURS[n]), el("small", {}, enCongeLe(j) ? "🌴 congé" : (j === auj ? "aujourd'hui" : jourCourt(j)) + (dictees(j).length ? " ✏️" : "") + (ecritLe(j) ? " ✓" : ""))], () => aller(j)); b.disabled = j < auj || enCongeLe(j); return b; });
    const apercu = el("div", { class: "apercu" });
    const champ = (cle, lignes, exemple) => { const t = el("textarea", { "data-id": "ecrit" + cle, rows: lignes, maxlength: 1600, placeholder: exemple, spellcheck: "true", oninput: e => { Tableau.suivre(b, cle, e.target.value); garderBrouillons(); R.choix = null; montrerApercu(apercu); } }); t.value = b[cle]; return t; };
    montrerApercu(apercu);
    const modele = rien && aReprendre();
    return [el("p", { class: "etatEcole" + (o ? "" : " non") }, o ? "🔓 L'école est ouverte en ce moment." : "🔒 L'école est fermée en ce moment.", " ", el("a", { href: "#prof/ouverture" }, "Changer")),
      tuilesCachees(),
      el("section", { class: "carte cadenas" },
        el("div", { class: "semaine" }, el("button", { type: "button", class: "btn doux mini", "data-id": "avant", "aria-label": "Semaine précédente", disabled: R.lundi <= lundiSimple(auj), onclick: () => bouger(-7) }, "◀"),
          el("b", {}, "Semaine du " + jourCourt(R.lundi)), el("button", { type: "button", class: "btn doux mini", "data-id": "apres", "aria-label": "Semaine suivante", onclick: () => bouger(7) }, "▶")),
        el("div", { class: "puces joursTableau" }, ...jours, puce("jtous", R.jour === "tous", [el("b", {}, "Chaque jour"), el("small", {}, "par défaut")], () => aller("tous"))),
        v.groupes > 1 ? el("div", { class: "puces" }, ...groupesActifs().map(g => puce("g" + g, g === R.groupe, [`${GROUPES[g][0]} Groupe ${GROUPES[g][1]}`], () => { R.groupe = g; R.choix = null; R.dessiner(); }))) : null),
      v.listes[`${auj}-${R.groupe}`]?.lignes || v.listes["tous-" + R.groupe]?.lignes ? rubrique("#suivi", "👀", "La classe en direct", "Qui a fini, qui joue, qui n'a pas commencé") : null,
      el("div", { class: "deuxPans" },
        el("section", { class: "carte cadenas" }, el("h2", {}, `✍️ Mon tableau : ${nomDuJour}`),
          modele ? bouton(modele.titre, () => { R.brouillons[cleTableau()] = modele.b; garderBrouillons(); R.dessiner(); }, "btn doux mini seul") : null,
          el("label", {}, "Écris une ligne par travail, comme en classe", champ("texte", 6, "1. Carnet la table de 2 - jusqu'à P8\n2. Table de 2 - tablette")),
          el("label", {}, "La suite, pour ceux qui ont fini (facultatif)", champ("suite", 3, "3. Lire une histoire - tablette")),
          el("p", { class: "astuce" }, "Écris « tablette » dans une ligne : le jeu se choisit tout seul. « Révision - tablette » donne à chaque élève 5 questions sur ce qu'il a déjà vu. N'écris aucun prénom.")),
        apercu),
      el("section", { class: "carte cadenas" }, interrupteur("autres", v.vue !== "impose", { titre: "Les élèves peuvent aussi choisir d'autres jeux" }, () => changer({ vue: v.vue === "impose" ? "deux" : "impose" }))),
      carteDictee()];
  },

  /* Ce qu'on règle une fois, puis qu'on oublie */
  reglages: () => {
    const v = R.voulu, libres = chapitres.filter(c => !Verrous.ferme(c.id, v)).length, mot = v.mot && (!v.motFin || aujourdhui() <= v.motFin) ? v.mot : "";
    return [rubrique("#prof/ouverture", "🕗", PAGES_PROF.ouverture, !cadenasForce() ? "Suit l'horaire de l'école" : (v.mode === "ouvert" ? "Laissé ouvert" : "Laissé fermé") + (v.fin ? ` jusqu'au ${dateFr(v.fin)}` : " jusqu'à ce que tu changes")),
      rubrique("#prof/libres", "🎲", PAGES_PROF.libres, v.vue === "impose" ? "Non : les élèves voient seulement ton tableau" : `Oui : ${pluriel(libres, "jeu")} au choix sur ${chapitres.length}`),
      rubrique("#prof/groupes", "👥", PAGES_PROF.groupes, `${v.groupes > 1 ? v.groupes + " groupes" : "Toute la classe ensemble"} · ${v.ordre ? "dans l'ordre" : "ordre libre"} · ${pluriel(v.objectif, "jeu")} à gagner par chapitre`),
      rubrique("#prof/mot", "💬", PAGES_PROF.mot, mot ? `« ${mot.length > 60 ? mot.slice(0, 60) + "…" : mot} »` : "Aucun mot pour l'instant")];
  },

  groupes: () => {
    const v = R.voulu;
    return [el("section", { class: "carte cadenas" }, el("h2", {}, "Des jeux différents selon le groupe ?"), radios("Groupes", "groupes", v.groupes, [[1, "Toute la classe", "Les mêmes jeux pour tous"], [2, "🔵 🟢 2 groupes", "L'élève touche sa couleur"], [3, "🔵 🟢 🟠 3 groupes", "L'élève touche sa couleur"]])),
      el("section", { class: "carte cadenas" }, el("h2", {}, "Dans quel ordre ?"), radios("Ordre", "ordre", v.ordre, [[false, "Dans n'importe quel ordre", ""], [true, "Dans l'ordre : 1, puis 2, puis 3", "Le suivant s'ouvre quand le précédent est réussi"]])),
      el("section", { class: "carte cadenas" }, el("h2", {}, "Combien de jeux ?"), el("label", {}, "Pour réussir un chapitre, l'élève doit gagner", el("select", { "data-id": "objectif", onchange: e => changer({ objectif: +e.target.value }) }, ...[1, 2, 3, 4, 5].map(n => el("option", { value: n, selected: n === v.objectif }, pluriel(n, "jeu"))))),
        el("p", {}, "Les ✓ « Réussi » restent sur les tablettes. Ce bouton les efface pour recommencer."), bouton("↺ Effacer les « Réussi »", () => changer({ serie: Date.now() }), "btn doux mini seul"))];
  },

  libres: () => {
    const v = R.voulu;
    return [el("section", { class: "carte cadenas" }, el("h2", {}, "Les élèves peuvent-ils choisir d'autres jeux ?"),
      radios("Autres jeux", "vue", v.vue === "impose" ? "impose" : "deux", [["deux", "Oui", "Ils voient d'abord ton tableau, puis un bouton « Voir tous les jeux »"], ["impose", "Non", "Ils voient seulement ton tableau"]])), tuilesCachees(),
      ...(v.vue === "impose" ? [] : [el("h2", {}, "Quels jeux peuvent-ils ouvrir ?"), ...branches.map(b => {
        const l = chapitres.filter(c => c.branche === b), n = l.filter(c => !Verrous.ferme(c.id, v)).length, ids = l.map(c => c.id);
        return el("details", volet(b, { class: "carte" }), el("summary", {}, picto(PICTOS[b] || "📚"), el("b", {}, b), el("span", { class: "compte" }, n === l.length ? "Tout est ouvert" : n ? `${n} sur ${l.length}` : "Tout est fermé")),
          el("div", { class: "rangee" }, bouton("Tout sur Oui", () => verrouiller(ids, false), "btn doux mini"), bouton("Tout sur Non", () => verrouiller(ids, true), "btn doux mini")),
          ...l.map(c => { const f = Verrous.ferme(c.id, v); return el("div", { class: "ligne" },
            interrupteur(c.id, !f, c, () => verrouiller([c.id], !f)),
            f ? el("label", { class: "programme" }, "Ouvrir le", el("input", { type: "date", "data-id": "d" + c.id, min: aujourdhui(), value: v.ouvertures[c.id] || "", "aria-label": "Date d'ouverture : " + c.titre,
              onchange: e => { if (!e.target.value || e.target.value >= aujourdhui()) programmer(c.id, e.target.value); } })) : null, boutonVoir(c)); }));
      })])];
  },

  /* Le cadenas général : quand les élèves peuvent-ils entrer ? */
  ouverture: () => {
    const v = R.voulu, o = estOuvert(maintenant(), v), force = cadenasForce(), horaire = v.horaires || HORAIRES;
    return [el("section", { class: "carte cadenas" }, el("h2", {}, "Le cadenas de l'école"),
      el("p", { class: "etatEcole" + (o ? "" : " non") }, o ? "🔓 En ce moment : ouvert." : "🔒 En ce moment : fermé."),
      radios("Mode du cadenas", "mode", force ? v.mode : "auto", [["auto", "🕗 Suivre l'horaire", ""], ["ouvert", "🔓 Laisser ouvert", ""], ["ferme", "🔒 Laisser fermé", ""]], m => changer({ mode: m, fin: "" })),
      force ? el("label", {}, "Jusqu'au (facultatif)", el("input", { type: "date", "data-id": "fin", min: aujourdhui(), value: v.fin, onchange: e => { if (!e.target.value || e.target.value >= aujourdhui()) changer({ fin: e.target.value }); } })) : null),
      el("section", { class: "carte cadenas" }, el("h2", {}, "L'horaire"), el("p", {}, "Laisse les deux cases vides pour un jour fermé. Pendant les congés, c'est fermé aussi."),
        ...JOURS.map(j => {
          const champ = (n, nom) => el("input", { type: "time", value: horaire[j]?.[n] || "", "aria-label": `${j}, ${nom}`, "data-id": j + n, onchange: valider });
          const debut = champ(0, "ouverture"), arret = champ(1, "fermeture");
          function valider() {
            const a = debut.value, b = arret.value, h = { ...(R.voulu.horaires || HORAIRES) }, bon = (!a && !b) || (a && b && a < b);
            arret.setCustomValidity(a && b && !bon ? "La fermeture doit venir après l'ouverture." : "");
            if (!bon) { if (a && b) arret.reportValidity(); return; }
            if (a) h[j] = [a, b]; else delete h[j];
            changer({ horaires: h });
          }
          return el("div", { class: "jour" }, el("b", {}, j), debut, "à", arret);
        }))];
  },

  mot: () => {
    const v = R.voulu, zoneMot = el("textarea", { "data-id": "mot", maxlength: 160, rows: 2, placeholder: "Bonne semaine à tous !", oninput: e => { R.mot = e.target.value; } });
    zoneMot.value = R.mot ?? v.mot;
    const garder = mot => { R.mot = null; changer({ mot: mot.trim(), ...(!mot.trim() && { motFin: "" }) }); };
    return [el("section", { class: "carte cadenas" },
      el("label", {}, "Ta phrase (160 lettres au maximum)", zoneMot),
      el("p", {}, "Elle s'affiche sur la page d'accueil, à l'école comme à la maison. N'y mets aucun prénom : tout le monde peut la lire."),
      el("div", { class: "rangee serre" }, bouton("Enregistrer le mot", () => garder(zoneMot.value), "btn mini", { "data-id": "motOk" }), v.mot ? bouton("Effacer", () => garder(""), "btn doux mini") : null),
      v.mot ? el("label", {}, "Afficher jusqu'au (facultatif)", el("input", { type: "date", "data-id": "motFin", min: aujourdhui(), value: v.motFin, onchange: e => { if (!e.target.value || e.target.value >= aujourdhui()) changer({ motFin: e.target.value }); } })) : null)];
  },
};

function reglages(page) {
  const zone = el("div", { class: "blocs" }, el("p", {}, "Chargement…"));
  R.statut ??= el("p", { class: "statut", role: "status" });
  if (!R.enCours) R.statut.textContent = "";
  R.dessiner = () => {
    if (!R.voulu) return; // réglages pas encore reçus : charger() dessinera la page
    const champ = document.activeElement, actif = champ?.dataset?.id, ou = champ?.tagName === "TEXTAREA" ? [champ.selectionStart, champ.selectionEnd] : null;
    zone.replaceChildren(...VUES_PROF[page]().filter(Boolean));
    if (actif) zone.querySelector(`[data-id="${CSS.escape(actif)}"]`)?.focus({ preventScroll: true });
    if (ou && document.activeElement?.tagName === "TEXTAREA") document.activeElement.setSelectionRange(...ou);
  };
  async function charger() {
    try { await Verrous.charger(); R.voulu = Verrous.reglages; R.lu = Date.now(); R.dessiner(); }
    catch { zone.replaceChildren(el("p", {}, "Impossible de lire les réglages actuels."), bouton("Réessayer", charger, "btn")); }
  }
  // D'une page à l'autre, on ne relit pas la base (et surtout pas pendant un enregistrement).
  if (R.voulu && (R.enCours || Date.now() - R.lu < 60000)) R.dessiner(); else charger();
  if (!page) chargerDictees();
  if (page && page !== "reglages") return [entete(PAGES_PROF[page], "#prof/reglages"), R.statut, zone];
  if (!page) return [entete("Espace prof", "#"), ...onglets("#prof"), R.statut, zone];
  return [entete("Espace prof", "#"), ...onglets("#prof/reglages"), R.statut, zone, bouton("Me déconnecter", () => { Verrous.deconnexion(); R.voulu = null; afficher(); }, "lien")];
}
