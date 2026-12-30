"use strict";
/* Espace prof : qui a fait quoi. Les prénoms viennent de cet appareil (« Élèves », « Prénoms et cartes »). */
let chapitreSuivi = Object.keys(MAISON)[0];
const cahier = (m, n) => m.cahier ? m.cahier[n] : typeof m.comp === "number" ? `${m.comp}.${n}` : "";
const numero = (m, n) => cahier(m, n) && cahier(m, n) + " · ";
let vueSuivi = "direct"; // « direct », « coince » ou « chapitres »
function ecranSuivi() {
  const zone = el("div", { class: "blocs" }, el("p", {}, "Chargement…"));
  let eleves = [], ouvert = null, message = "", lu = 0, touche = Date.now(), enLecture = false;
  const jour = t => new Date(t).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "Europe/Brussels" });
  const puce = s => el("span", { class: "statutEleve s" + s.n }, STATUTS[s.n], s.prof ? el("span", { title: "Ton avis" }, " ✍️") : null);
  function fiche(e, m) {
    return el("tr", { class: "fiche" }, el("td", { colspan: 5 }, ...[1, 2, 3].map(n => {
      const comp = `${m.comp}.${n}`, l = e.r.h.filter(x => x.c === comp), gagnes = m.jeux[n].filter(j => e.r.m[comp + "-" + j]).length, avis = e.r.a[comp]?.[0] || 0;
      return el("section", {}, el("h3", {}, `${numero(m, n)}${m.niveaux[n][1]}`),
        el("p", {}, l.length ? `${gagnes} jeu${gagnes > 1 ? "x" : ""} gagné${gagnes > 1 ? "s" : ""} sur ${m.jeux[n].length}. Dernières parties : ` + l.slice(-6).reverse().map(x => `${JEUX[x.j]?.[0] || "✏️"} ${x.b}/${x.n} (${jour(x.t)})`).join("  ·  ") : "Aucune partie."),
        l.some(x => x.f.length) ? el("p", {}, "Erreurs : " + [...new Set(l.slice(-5).flatMap(x => x.f))].join("  ·  ")) : null,
        el("label", {}, "Mon avis", el("select", { "data-id": comp, onchange: async x => {
          const liste = x.target; liste.disabled = true;
          try { const r = await Eleves.avis(e.code, comp, +liste.value); if (r) e.r = r; message = "✅ Enregistré."; } catch { message = "⚠️ Pas enregistré : vérifie internet, puis recommence."; }
          dessiner();
        } }, el("option", { value: 0, selected: !avis }, "Laisser le site proposer"), ...STATUTS.map((s, k) => el("option", { value: k + 1, selected: avis === k + 1 }, s)))));
    })));
  }
  const dansLaClasse = () => eleves.some(e => e.nom === e.code) ? el("p", {}, "Un code s'affiche à la place d'un prénom ? Recharge ta liste dans « Élèves » sur cet appareil.") : null;
  const choixVue = () => el("div", { class: "puces" }, ...[["direct", "👀 En direct"], ["coince", "🧩 Ce qui coince"], ["chapitres", "📋 Par chapitre"]].map(([v, t]) => el("button", { type: "button", class: "puce", "aria-pressed": String(v === vueSuivi), onclick: () => { vueSuivi = v; message = ""; dessiner(); if (v === "direct" && Date.now() - lu > 30000) charger(true); } }, t)));
  const s1 = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

  /* En direct : le tableau d'aujourd'hui, une colonne par ligne */
  function enDirect() {
    const r = Verrous.reglages, auj = aujourdhui(), groupes = GROUPES.slice(0, r.groupes).map((_, g) => g);
    const duJour = e => e.r.d?.j === auj ? e.r.d : null, reste = eleves.filter(e => !duJour(e));
    const cartes = groupes.map(g => {
      const lignes = (r.listes[`${auj}-${g}`] || r.listes["tous-" + g])?.lignes, l = eleves.filter(e => duJour(e) && (r.groupes === 1 || duJour(e).g === g));
      const total = r.groupes > 1 ? l.length : eleves.length, titre = r.groupes > 1 ? `${GROUPES[g][0]} Groupe ${GROUPES[g][1]}` : "Le tableau d'aujourd'hui";
      if (!lignes) return el("section", { class: "carte cadenas" }, el("h2", {}, titre), el("p", {}, "Aucun tableau écrit pour aujourd'hui."), el("a", { class: "btn mini seul", href: "#prof" }, "Écrire mon tableau"));
      const etat = (e, x) => { const d = duJour(e), n = d.l[Tableau.empreinte(x.t)]?.[0] || 0; return n === 2 ? 2 : d.i && x.j.includes(d.i) && Date.now() - d.t < 10 * 60000 ? "joue" : n; };
      const cases = { 0: ["", "Pas commencé"], 1: ["◐", "Commencé"], 2: ["✅", "Fini"], joue: ["🎮", "Joue en ce moment"] };
      return el("section", { class: "carte cadenas" }, el("h2", {}, titre),
        el("ol", { class: "lignesDirect" }, ...lignes.map((x, i) => { const n = l.filter(e => etat(e, x) === 2).length; return el("li", {}, el("b", { class: "rangLigne" }, String(i + 1)), el("span", {}, (x.s ? "La suite : " : "") + x.t), el("span", { class: "compte" }, `${n} sur ${total}`), el("i", { class: "jaugeLigne", "aria-hidden": "true" }, el("i", { style: `width:${total ? n / total * 100 : 0}%` }))); })),
        l.length ? el("div", { class: "defileTable" }, el("table", { class: "direct" }, el("thead", {}, el("tr", {}, el("th", {}, "Élève"), ...lignes.map((x, i) => el("th", { title: x.t }, String(i + 1))))),
          el("tbody", {}, ...l.map(e => { const tout = lignes.every(x => etat(e, x) === 2); return el("tr", { class: tout ? "toutFini" : "" }, el("th", { scope: "row" }, e.nom + (tout ? " 🎉" : "")), ...lignes.map(x => { const [i, t] = cases[etat(e, x)]; return el("td", { title: t, "aria-label": t }, i); })); })))) : null);
    });
    return [...cartes, reste.length ? el("section", { class: "carte cadenas" }, el("h2", {}, `Pas encore commencé (${reste.length})`), el("p", {}, reste.map(e => e.nom).join("  ·  "))) : null,
      el("p", { class: "aide" }, `✅ fini · 🎮 joue en ce moment · ◐ commencé. Mis à jour à ${new Date(lu).toLocaleTimeString("fr-BE", { hour: "2-digit", minute: "2-digit" })}, puis toutes les 30 secondes. Un élève qui joue sans carte n'apparaît pas. Pour le carnet, c'est l'élève qui touche « J'ai fini ».`)];
  }

  /* Ce qui coince : les niveaux que plusieurs élèves ne maîtrisent pas encore, d'après leurs dernières parties */
  function ceQuiCoince() {
    const recent = Date.now() - 45 * 864e5, l = [], r = Verrous.reglages;
    for (const c of chapitres) { const m = MAISON[c.id]; if (m) for (const n of [1, 2, 3]) {
      const comp = `${m.comp}.${n}`, joue = eleves.filter(e => e.r.h.some(x => x.c === comp && quiCompte(x) && x.t > recent)), mal = joue.filter(e => [1, 2].includes(statut(e.r, comp).n));
      if (mal.length) l.push({ c, m, n, comp, joue, mal });
    } }
    l.sort((a, b) => b.mal.length - a.mal.length || b.mal.length / b.joue.length - a.mal.length / a.joue.length);
    if (!l.length) return [el("section", { class: "carte cadenas" }, el("h2", {}, "Rien à signaler"), el("p", {}, "Aucun élève n'est sous 80 % dans ses dernières parties. Il faut d'abord que les élèves jouent avec leur carte."))];
    return [el("section", { class: "carte cadenas" }, el("h2", {}, "À retravailler, du plus fréquent au moins fréquent"), ...l.slice(0, 15).map(({ c, n, comp, m, joue, mal }) => {
      const f = {};
      for (const e of mal) for (const x of new Set(e.r.h.filter(y => y.c === comp && quiCompte(y)).slice(-2).flatMap(y => y.f))) f[x] = (f[x] || 0) + 1;
      const top = Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
      return el("div", { class: "coince" }, el("div", {}, el("b", {}, `${PICTOS[c.branche] || "📚"} ${nomJeu(c.id)} · niveau ${n}`), el("p", {}, `${s1(mal.length, "élève")} sur ${joue.length} : ${mal.map(e => e.nom).join(", ")}`), top.length ? el("small", {}, "Erreurs : " + top.join("  ·  ")) : null),
        el("div", { class: "rangee serre" }, ...(r.groupes > 1 ? GROUPES.slice(0, r.groupes).map(([i], g) => [`＋ Tableau ${i}`, g]) : [["＋ Mettre au tableau", 0]]).map(([t, g]) => bouton(t, async () => { try { await ajouterAuTableau(c.id, g); } catch { message = "⚠️ Pas ajouté : vérifie internet, puis recommence."; dessiner(); } }, "btn mini")),
          bouton("Détails", () => { chapitreSuivi = c.id; vueSuivi = "chapitres"; ouvert = null; dessiner(); scrollTo(0, 0); }, "btn doux mini")));
    })), el("p", { class: "aide" }, "D'après les 2 dernières parties d'entraînement, de course ou de chrono de chaque élève, sur 45 jours : moins de 80 % de bonnes réponses. « Mettre au tableau » prépare la ligne ; tu l'envoies ensuite toi-même.")];
  }

  function dessiner() {
    if (vueSuivi !== "chapitres") return zone.replaceChildren(...[choixVue(), message ? el("p", { role: "status", class: "erreur" }, message) : null, ...(vueSuivi === "direct" ? enDirect() : ceQuiCoince()), dansLaClasse(), el("button", { type: "button", class: "btn doux mini seul", onclick: () => charger() }, "↻ Actualiser")].filter(Boolean));
    const m = MAISON[chapitreSuivi];
    const choix = el("label", {}, "Chapitre", el("select", { onchange: e => { chapitreSuivi = e.target.value; ouvert = null; dessiner(); } },
      ...branches.map(b => [b, chapitres.filter(c => c.branche === b && MAISON[c.id])]).filter(x => x[1].length).map(([b, l]) => el("optgroup", { label: b }, ...l.map(c => el("option", { value: c.id, selected: c.id === chapitreSuivi }, c.titre)))), el("option", { value: "autres", selected: chapitreSuivi === "autres" }, "Jeux LearningApps")));
    let tableau, resume = null;
    if (!m) tableau = el("table", {}, el("tbody", {}, ...eleves.map(e => { const l = Object.entries(e.r.s).filter(([id]) => trouver(id) && !MAISON[id]).sort((a, b) => b[1][1] - a[1][1]);
      return el("tr", {}, el("th", { scope: "row" }, e.nom), el("td", {}, l.length ? l.slice(0, 8).map(([id, [n, t]]) => `${trouver(id).titre} : ${n ? `${n} jeu${n > 1 ? "x" : ""} réussi${n > 1 ? "s" : ""}` : "ouvert"} (${jour(t)})`).join("  ·  ") : "–")); })));
    else {
      const fautes = {};
      for (const e of eleves) for (const f of new Set(e.r.h.filter(x => x.c.startsWith(m.comp + ".")).slice(-6).flatMap(x => x.f))) fautes[f] = (fautes[f] || 0) + 1;
      const top = Object.entries(fautes).sort((a, b) => b[1] - a[1]).slice(0, 6);
      if (top.length) resume = el("p", { class: "etatEcole non" }, "Souvent ratés dans la classe : " + top.map(([f, n]) => `${f} (${n} élève${n > 1 ? "s" : ""})`).join("  ·  "));
      tableau = el("table", {}, el("thead", {}, el("tr", {}, el("th", {}, "Élève"), ...[1, 2, 3].map(n => el("th", {}, "Niveau " + n, el("small", {}, cahier(m, n) || "hors cahier"))), el("th", {}, "Dernière fois"))),
        el("tbody", {}, ...eleves.flatMap(e => { const d = e.r.h.filter(x => x.c.startsWith(m.comp + ".")).at(-1), o = ouvert === e.code;
          return [el("tr", {}, el("th", { scope: "row" }, el("button", { type: "button", class: "nomEleve", "aria-expanded": String(o), onclick: () => { ouvert = o ? null : e.code; message = ""; dessiner(); } }, (o ? "▾ " : "▸ ") + e.nom)),
            ...[1, 2, 3].map(n => el("td", {}, puce(statut(e.r, `${m.comp}.${n}`)))), el("td", {}, d ? jour(d.t) : "–")), ...(o ? [fiche(e, m)] : [])]; })));
    }
    zone.replaceChildren(choixVue(), el("section", { class: "carte cadenas" }, choix, message ? el("p", { role: "status" }, message) : null, resume, el("div", { class: "defileTable" }, tableau),
      el("p", { class: "aide" }, m ? "Touche un prénom pour voir ses parties et donner ton avis. Le site propose d'après les 2 dernières parties d'entraînement (✏️), de course (🐎) ou de chrono (⏱️) : Acquis dès 80 %, À retravailler dès 60 %. Les autres jeux ne comptent pas, car on peut y réussir au hasard." : "Le nombre de jeux réussis par collection."),
      dansLaClasse() || "",
      el("button", { type: "button", class: "btn doux mini seul", onclick: () => charger() }, "↻ Actualiser")));
  }
  /* discret = mise à jour automatique : l'écran reste en place, même si internet coupe un instant */
  async function charger(discret = false) {
    if (enLecture) return;
    enLecture = true;
    if (!discret) zone.replaceChildren(el("p", {}, "Chargement…"));
    try {
      const [l] = await Promise.all([Eleves.liste(), Verrous.charger()]);
      if (!zone.isConnected) return;
      if (!l?.length) { zone.replaceChildren(el("section", { class: "carte cadenas" }, el("p", {}, l ? "Aucune carte d'élève pour l'instant." : "Ta classe n'existe pas encore."), el("a", { class: "btn", href: LIEN_DICTEES + (l ? "#prof=cartes" : "#prof=qr") }, l ? "Créer les cartes" : "Créer ma classe"))); return; }
      eleves = l; lu = Date.now(); if (!discret || vueSuivi === "direct") dessiner();
    } catch (e) {
      if (e.status === 401 || e.status === 403) { Verrous.deconnexion(); dernier = null; afficher(); return; }
      if (!discret) zone.replaceChildren(el("p", {}, "Impossible de lire les résultats."), el("button", { type: "button", class: "btn", onclick: () => charger() }, "Réessayer"));
    } finally { enLecture = false; }
  }
  charger();
  // Toutes les 30 secondes, seulement si la page est visible ; après une heure sans rien toucher, on s'arrête (la base gratuite a une limite par jour).
  zone.addEventListener("pointerdown", () => { touche = Date.now(); });
  const minuterie = setInterval(() => {
    if (!zone.isConnected) return clearInterval(minuterie);
    if (vueSuivi === "direct" && !document.hidden && lu && Date.now() - touche < 3600000) charger(true);
  }, 30000);
  return [entete("Espace prof", "#"), ...onglets("#suivi"), zone];
}
