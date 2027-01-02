"use strict";
/* Espace prof commun aux exercices et aux dictées : 4 espaces, les mêmes onglets des deux côtés (voir ../prof.js).
   Une adresse qui commence par # est une page d'ici ; les autres ouvrent les dictées, sans nouvelle connexion. */
const ESPACES = [
  ["📅", "Ma journée", { "#prof": "Ma journée" }],
  ["📊", "Résultats", { "#suivi": "Jeux", suivi: "Dictées" }],
  ["👥", "Élèves", { cartes: "Prénoms et cartes", classe: "Tablettes d'aide", qr: "QR code du site" }],
  ["⚙️", "Réglages", { "#prof/reglages": "École et jeux", dates: "Calendrier des dictées", revisions: "Mots des révisions", reglages: "Dictées" }],
];
const pageProf = k => k[0] === "#" ? k : LIEN_DICTEES + "#prof=" + k;
const onglets = ici => [el("nav", { class: "espaces", "aria-label": "Espace prof" }, ...ESPACES.map(([i, t, p]) => el("a", { href: pageProf(Object.keys(p)[0]), "aria-current": ici in p ? "true" : null }, el("i", { "aria-hidden": "true" }, i), el("span", {}, t)))),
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
    message, bouton)];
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
const PAGES_PROF = { reglages: "Réglages", libres: "Les autres jeux", accueil: "L'accueil et les jeux libres", dictee: "La dictée de la semaine", ouverture: "Ouverture et fermeture", mot: "Le mot de Kézako" };
/* Gardé d'une page à l'autre */
const R = { voulu: null, lu: 0, enCours: false, promesse: null, aRefaire: false, dessiner() {}, jour: null, lundi: null, cherche: "", mot: null, ouverts: new Set(["catTables"]), statut: null };

function direStatut(texte, rate = false) { R.statut.className = "statut" + (rate ? " rate" : ""); R.statut.textContent = texte; }
// Un seul envoi à la fois ; si tu cliques pendant l'envoi, le dernier état repart ensuite.
function envoyerReglages() {
  if (R.enCours) { R.aRefaire = true; return R.promesse; }
  R.enCours = true;
  return R.promesse = envoi();
}
async function envoi() {
  direStatut("Enregistrement…");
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
async function chargerDictees() { Dictees.erreur = false; await Dictees.charger(); if (!JO.glisse) R.dessiner(); }

const horaireDe = j => (R.voulu.horaires || HORAIRES)[JOURS[(new Date(j + "T12:00:00Z").getUTCDay() + 6) % 7]];
const jourDeClasse = j => !!horaireDe(j) && !enCongeLe(j);
/* Le jour à préparer : aujourd'hui, ou le prochain jour de classe quand l'école est finie */
function prochainJour() {
  const auj = aujourdhui(), heure = maintenant().toLocaleTimeString("fr-BE", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  for (let n = 0; n < 100; n++) { const j = plusJours(auj, n); if (jourDeClasse(j) && (n || heure < horaireDe(j)[1])) return j; }
  return "tous";
}
/* Depuis « Ce qui coince » : ajoute le jeu au prochain jour de classe ; il part comme les autres changements */
async function ajouterAuTableau(id, niveau) {
  await Verrous.charger(); R.voulu = Verrous.reglages; R.lu = Date.now();
  if (!JO.eleves) JO.eleves = await Eleves.liste();
  const j = prochainJour(); allerJour(j === "tous" ? aujourdhui() : j, false);
  if (!jourVu().c.l.some(x => x.j === id)) { const dessiner = R.dessiner; R.dessiner = () => {}; modifier(p => p.l.push({ j: id, n: [niveau] })); R.dessiner = dessiner; }
  location.hash = "#prof";
}

const VUES_PROF = {
  "": () => vueJournee(),

  /* Ce qu'on règle une fois, puis qu'on oublie */
  reglages: () => {
    const v = R.voulu, libres = chapitres.filter(c => !Verrous.ferme(c.id, v)).length, mot = v.mot && (!v.motFin || aujourdhui() <= v.motFin) ? v.mot : "";
    return [rubrique("#prof/ouverture", "🕗", PAGES_PROF.ouverture, !cadenasForce() ? "Suit l'horaire de l'école" : (v.mode === "ouvert" ? "Laissé ouvert" : "Laissé fermé") + (v.fin ? ` jusqu'au ${dateFr(v.fin)}` : " jusqu'à ce que tu changes")),
      rubrique("#prof/libres", "🎲", PAGES_PROF.libres, v.vue === "impose" ? "Non : les élèves voient seulement ton programme" : `Oui : ${pluriel(libres, "jeu")} au choix sur ${chapitres.length}`),
      rubrique("#prof/accueil", "🏠", PAGES_PROF.accueil, `${Libres.JEUX.filter(j => !v.libresOff.includes(j.id)).length} jeux libres ouverts sur ${Libres.JEUX.length}` + (v.apres ? ", après le travail du jour" : "")),
      rubrique("#prof/dictee", "✏️", PAGES_PROF.dictee, "Ses dates, ouverte ou fermée"),
      rubrique("#prof/mot", "💬", PAGES_PROF.mot, mot ? `« ${mot.length > 60 ? mot.slice(0, 60) + "…" : mot} »` : "Aucun mot pour l'instant")];
  },

  dictee: () => { R.lundi ??= lundiSimple(aujourdhui()); return [el("div", { class: "semaine" }, bouton("◀", () => { R.lundi = plusJours(R.lundi, -7); R.dessiner(); }, "btn doux mini", { "aria-label": "Semaine précédente" }), el("b", {}, "Semaine du " + jourCourt(R.lundi)), bouton("▶", () => { R.lundi = plusJours(R.lundi, 7); R.dessiner(); }, "btn doux mini", { "aria-label": "Semaine suivante" })), carteDictee()]; },

  libres: () => {
    const v = R.voulu;
    return [el("section", { class: "carte cadenas" }, el("h2", {}, "Les élèves peuvent-ils choisir d'autres jeux ?"),
      radios("Autres jeux", "vue", v.vue === "impose" ? "impose" : "deux", [["deux", "Oui", "Ils voient d'abord ton programme, puis un bouton « Voir tous les jeux »"], ["impose", "Non", "Ils voient seulement ton programme"]])),
      ...(v.vue === "impose" ? [] : [el("h2", {}, "Quels jeux peuvent-ils ouvrir ?"), ...branches.map(b => {
        const l = chapitres.filter(c => c.branche === b), n = l.filter(c => !Verrous.ferme(c.id, v)).length, ids = l.map(c => c.id);
        return el("details", volet(b, { class: "carte" }), el("summary", {}, picto(PICTOS[b] || "📚"), el("b", {}, b), el("span", { class: "compte" }, n === l.length ? "Tout est ouvert" : n ? `${n} sur ${l.length}` : "Tout est fermé")),
          el("div", { class: "rangee" }, bouton("Tout sur Oui", () => verrouiller(ids, false), "btn doux mini"), bouton("Tout sur Non", () => verrouiller(ids, true), "btn doux mini")),
          ...l.map(c => { const f = Verrous.ferme(c.id, v); return el("div", { class: "ligne" },
            interrupteur(c.id, !f, c, () => verrouiller([c.id], !f)),
            f ? el("label", { class: "programme" }, "Ouvrir le", el("input", { type: "date", "data-id": "d" + c.id, min: aujourdhui(), value: v.ouvertures[c.id] || "", "aria-label": "Date d'ouverture : " + c.titre,
              onchange: e => { if (!e.target.value || e.target.value >= aujourdhui()) programmer(c.id, e.target.value); } })) : null, boutonVoir(c)); }));
      })]), el("section", { class: "carte cadenas" }, el("p", {}, "Les ✓ « Réussi » restent sur les tablettes. Ce bouton les efface pour recommencer."), bouton("↺ Effacer les « Réussi »", () => changer({ serie: Date.now() }), "btn doux mini seul"))];
  },

  /* Les grandes tuiles de l'élève, et ses petits jeux */
  accueil: () => {
    const v = R.voulu, bascule = (cle, id) => changer({ [cle]: v[cle].includes(id) ? v[cle].filter(x => x !== id) : [...v[cle], id] });
    return [el("section", { class: "carte cadenas" }, el("h2", {}, "Les tuiles que l'élève voit"),
      ...Libres.TUILES.map(([id, nom]) => el("div", { class: "ligne" }, interrupteur("t-" + id, !v.tuilesOff.includes(id), { titre: nom }, () => bascule("tuilesOff", id), { note: ["dictee", "records"].includes(id) ? "Tout le temps, aussi à la maison" : "Aux heures des exercices de l'école" })))),
      el("section", { class: "carte cadenas" }, el("h2", {}, "Quand peut-on ouvrir les jeux libres ?"),
        radios("Jeux libres", "apres", v.apres, [[false, "Toujours", "Aux heures des exercices de l'école"], [true, "Après le travail du jour", "Quand tout ton programme est fini"]])),
      el("section", { class: "carte cadenas" }, el("h2", {}, "Les petits jeux"), el("p", {}, "Les étoiles et les records restent sur la tablette : rien n'est envoyé en ligne."),
        ...Libres.JEUX.map(j => el("div", { class: "ligne" }, interrupteur("l-" + j.id, !v.libresOff.includes(j.id), { titre: `${j.ico} ${j.nom}` }, () => bascule("libresOff", j.id), { note: j.voit }),
          el("a", { class: "voir", href: lien("essai", "libre", j.id), "aria-label": "Voir " + j.nom }, "Voir"))))];
  },

  /* Le cadenas général : quand les élèves peuvent-ils entrer ? */
  ouverture: () => {
    const v = R.voulu, o = estOuvert(maintenant(), v), force = cadenasForce(), horaire = v.horaires || HORAIRES;
    return [el("section", { class: "carte cadenas" }, el("h2", {}, "Le cadenas de l'école"),
      el("p", { class: "etatEcole" + (o ? "" : " non") }, o ? "🔓 En ce moment : ouvert." : "🔒 En ce moment : fermé."),
      radios("Mode du cadenas", "mode", force ? v.mode : "auto", [["auto", "🕗 Suivre l'horaire", ""], ["ouvert", "🔓 Laisser ouvert", ""], ["ferme", "🔒 Laisser fermé", ""]], m => { const { [aujourdhui()]: _, ...soirs } = R.voulu.soirs; changer({ mode: m, fin: "", ...(m === "ferme" && { soirs }) }); }),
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
    if (!zone.isConnected && zone.children.length > 1) return; // une autre page est affichée
    const champ = document.activeElement, actif = champ?.dataset?.id, ecrit = c => c?.tagName === "TEXTAREA" || (c?.tagName === "INPUT" && /^(text|search)$/.test(c.type)), ou = ecrit(champ) ? [champ.selectionStart, champ.selectionEnd] : null;
    zone.replaceChildren(...VUES_PROF[page]().filter(Boolean));
    if (actif) zone.querySelector(`[data-id="${CSS.escape(actif)}"]`)?.focus({ preventScroll: true });
    if (ou && ecrit(document.activeElement)) document.activeElement.setSelectionRange(...ou);
  };
  async function charger() {
    try { await Verrous.charger(); R.voulu = Verrous.reglages; R.lu = Date.now(); R.dessiner(); }
    catch { zone.replaceChildren(el("p", {}, "Impossible de lire les réglages actuels."), bouton("Réessayer", charger, "btn")); }
  }
  // D'une page à l'autre, on ne relit pas la base (et surtout pas pendant un enregistrement).
  if (R.voulu && (R.enCours || Date.now() - R.lu < 60000)) R.dessiner(); else charger();
  if (!page || page === "dictee") chargerDictees();
  if (!page) chargerEleves();
  if (page && page !== "reglages") return [entete(PAGES_PROF[page], "#prof/reglages"), R.statut, zone];
  if (!page) return [entete("Espace prof", "#"), ...onglets("#prof"), R.statut, zone];
  return [entete("Espace prof", "#"), ...onglets("#prof/reglages"), R.statut, zone, bouton("Me déconnecter", () => { Verrous.deconnexion(); R.voulu = null; afficher(); }, "lien")];
}
