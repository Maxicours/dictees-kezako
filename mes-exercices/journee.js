"use strict";
/* « Ma journée » : la semaine en haut, les jeux à gauche, ce que voient les élèves au centre.
   Un programme = { l: [{ j: jeu, n: [niveaux] } ou { t: travail au cahier }], o: dans l'ordre, k: jeux à réussir, g: numéro }.
   Un jour = { c: programme de la classe, v: [programmes de quelques élèves, avec leurs codes dans q] }. */
const DELAI_ENVOI = 20; // secondes sans changement avant l'envoi automatique
const JO = { modifs: {}, pile: [], pour: -1, choix: null, detail: null, eleves: null, panne: false, lu: 0, touche: Date.now(), lecture: false, reste: 0, minuterie: 0, envoi: false, glisse: null, vientDeGlisser: false, texte: "", rate: false, haut: 0 };
const SPECIAUX = "Pour chaque élève";

/* ---------- Lire et écrire un jour ---------- */
function lireProg(l) {
  return { l: Tableau.lignes(l).map(x => x.j.length ? { j: x.j[0], n: x.n || [1, 2, 3] } : { t: x.t }), o: l?.o ?? R.voulu.ordre, k: l?.k || R.voulu.objectif, g: l?.n || l?.g || 0 };
}
function lireJour(j) {
  const L = R.voulu.listes, v = {};
  for (const e of JO.eleves || []) { const p = e.r.p[j]; if (p?.lignes) (v[p.g] ??= { ...lireProg(p), g: p.g, q: [] }).q.push(e.code); }
  return { c: lireProg(L[j + "-0"] || L["tous-0"]), v: Object.values(v), herite: !L[j + "-0"] && !!L["tous-0"] };
}
const jourVu = (j = R.jour) => JO.modifs[j] || lireJour(j);
const progVu = d => d.v[JO.pour] || d.c;
const versLignes = p => p.l.filter(x => x.j || x.t.trim()).map(x => x.j ? { t: nomJeu(x.j), j: [x.j], ...(x.n.length < 3 && { n: x.n }) } : { t: x.t.trim(), j: [] });
const enAttente = () => Object.keys(JO.modifs).length > 0;

function modifier(f) {
  const avant = jourVu(), d = structuredClone(avant);
  JO.pile.push([R.jour, avant]); if (JO.pile.length > 40) JO.pile.shift();
  f(progVu(d), d); d.herite = false; JO.modifs[R.jour] = d; JO.detail = null; JO.texte = "";
  compteRebours(); R.dessiner();
}
function annulerModif() {
  const [j, d] = JO.pile.pop();
  JO.modifs[j] = d; allerJour(j, false); compteRebours(); R.dessiner();
}
function allerJour(j, dessiner = true) { R.jour = j; R.lundi = lundiSimple(j); JO.pour = -1; JO.choix = null; JO.detail = null; JO.texte = ""; if (dessiner) R.dessiner(); }
function compteRebours() {
  JO.reste = DELAI_ENVOI; JO.rate = false; clearInterval(JO.minuterie);
  JO.minuterie = setInterval(() => { if (JO.glisse) return; if (--JO.reste <= 0) envoyerJour(true); else etatEnvoi(); }, 1000);
}
async function envoyerJour(auto = false) {
  clearInterval(JO.minuterie); JO.reste = 0;
  const lot = Object.entries(JO.modifs);
  if (JO.envoi || !lot.length) return;
  JO.envoi = true; etatEnvoi();
  try {
    if (R.enCours) await R.promesse;
    await Verrous.charger(); // un autre appareil a peut-être changé un réglage entre-temps
    const voulu = Verrous.reglages, ecrits = [];
    for (const [j, d] of lot) {
      const lignes = versLignes(d.c), cle = j + "-0";
      if (lignes.length) voulu.listes[cle] = { ids: [...new Set(lignes.flatMap(x => x.j))], n: d.c.g || Date.now(), o: d.c.o, k: d.c.k, lignes }; else delete voulu.listes[cle];
      const veut = {};
      for (const v of d.v) { const l = versLignes(v); if (l.length) for (const code of v.q) veut[code] = { g: v.g, o: v.o, k: v.k, lignes: l }; }
      for (const e of JO.eleves || []) {
        const { t, ...a } = e.r.p[j] || {}, w = veut[e.code] || {};
        if (JSON.stringify(a) !== JSON.stringify(w)) ecrits.push([e.code, j, w]);
      }
    }
    // Les fiches d'abord, puis les réglages : leur nouvelle date dit aux tablettes de relire leur fiche.
    const parEleve = {};
    for (const [code, j, w] of ecrits) (parEleve[code] ??= []).push([j, w]);
    await Promise.all(Object.entries(parEleve).map(async ([code, l]) => { for (const [j, w] of l) { const r = await Eleves.programme(code, j, w), e = JO.eleves.find(x => x.code === code); if (r && e) e.r = r; } }));
    if (ecrits.length) voulu.perso = Date.now();
    if (voulu.vue === "libre") voulu.vue = "deux";
    await Verrous.enregistrer(voulu);
    R.voulu = Verrous.reglages; R.lu = Date.now();
    for (const [j, d] of lot) if (JO.modifs[j] === d) delete JO.modifs[j];
    JO.texte = auto ? "✓ Envoyé automatiquement aux élèves." : "✓ Envoyé. Les tablettes suivent en une minute environ.";
    JO.envoi = JO.rate = false;
    if (enAttente()) compteRebours();
  } catch (e) {
    JO.envoi = false;
    if (e.status === 401 || e.status === 403) { Verrous.deconnexion(); dernier = null; afficher(); const m = document.querySelector(".erreur"); if (m) m.textContent = "Ta connexion n'est plus valable. Reconnecte-toi : tes changements sont gardés."; return; }
    compteRebours(); JO.rate = true;
  }
  if (document.activeElement?.closest?.(".cahierProf")) etatEnvoi(); else R.dessiner();
}
/* La barre du bas, sans redessiner la page */
function etatEnvoi() {
  const z = document.getElementById("envoi");
  if (!z) return;
  const p = enAttente();
  z.className = "carte envoi" + (JO.rate ? " rate" : p ? " attente" : " bon");
  z.querySelector("p").textContent = JO.envoi ? "Envoi…" : JO.rate ? `⚠️ Pas envoyé : vérifie internet. Nouvel essai dans ${JO.reste} s.` : p ? `Pas encore envoyé. Envoi automatique dans ${JO.reste} s.` : JO.texte || (versLignes(jourVu().c).length ? "✓ Les élèves ont ce programme." : "Rien de prévu ce jour-là.");
  z.querySelector("[data-id=valider]").disabled = !p || JO.envoi;
  z.querySelector("[data-id=annuler]").disabled = !JO.pile.length || JO.envoi;
}
/* On quitte la page ou l'onglet : ce qui attend part tout de suite */
addEventListener("hashchange", () => { if (location.hash !== "#prof" && enAttente()) envoyerJour(true); });
document.addEventListener("visibilitychange", () => { if (document.hidden && enAttente() && Verrous.connecte) envoyerJour(true); });
addEventListener("beforeunload", e => { if (enAttente() || JO.envoi) e.preventDefault(); });

/* ---------- Les élèves : leurs programmes et où ils en sont ---------- */
async function chargerEleves() {
  if (JO.lecture || JO.envoi) return;
  JO.lecture = true;
  try { const l = await Eleves.liste(); if (!JO.envoi) { JO.eleves = l || []; JO.panne = false; JO.lu = Date.now(); } }
  catch { JO.panne = !JO.eleves; }
  JO.lecture = false;
  if (!JO.glisse && !document.activeElement?.closest?.(".cahierProf")) R.dessiner();
}
const nomEleve = code => JO.eleves?.find(e => e.code === code)?.nom || code;
const membres = d => { const v = d.v[JO.pour]; return (JO.eleves || []).filter(e => v ? v.q.includes(e.code) : !d.v.some(x => x.q.includes(e.code))); };
/* [ont fini, y travaillent, pas commencé] pour une activité déjà envoyée aujourd'hui */
function avancement(x, d) {
  if (R.jour !== aujourdhui() || !JO.eleves?.length) return null;
  const envoye = lireJour(R.jour), [ici] = versLignes({ l: [x] }), v = d.v[JO.pour], p = v ? envoye.v.find(y => y.g === v.g) : envoye.c;
  if (!ici || !p || !versLignes(p).some(y => y.t === ici.t)) return null;
  const r = [[], [], []], cle = Tableau.empreinte(ici.t);
  for (const e of membres(d)) { const s = e.r.d?.j === R.jour ? e.r.d : null, n = s?.l[cle]?.[0] || 0; r[n === 2 ? 0 : n === 1 || (s?.i && s.i === x.j) ? 1 : 2].push(e.nom); }
  return r;
}

/* ---------- Dessin ---------- */
function barreJours() {
  const auj = aujourdhui(), dictee = j => { try { return !!Dictees.site && Dictees.semaine(R.lundi).some(id => Dictees.site.Reglages.date(id) === j); } catch { return false; } };
  const bouger = n => allerJour(plusJours(R.jour, n));
  return el("section", { class: "carte semaineJours" }, el("button", { type: "button", class: "btn doux mini", "data-id": "avant", "aria-label": "Semaine précédente", disabled: plusJours(R.lundi, -7) < plusJours(auj, -14), onclick: () => bouger(-7) }, "◀"),
    el("div", { class: "jours7" }, ...JOURS.map((nom, k) => {
      const j = plusJours(R.lundi, k), n = versLignes(jourVu(j).c).length;
      return el("button", { type: "button", "data-id": "j" + k, class: (j === auj ? "auj " : "") + (jourDeClasse(j) ? "" : "sansEcole"), "aria-pressed": String(j === R.jour), onclick: () => allerJour(j) }, el("b", {}, nom),
        el("small", {}, j === auj ? "Aujourd'hui" : (enCongeLe(j) ? "🌴 " : "") + jourCourt(j)), el("small", {}, (n ? `${n} activité${n > 1 ? "s" : ""}` : "—") + (dictee(j) ? " · ✏️ dictée" : "")));
    })), el("button", { type: "button", class: "btn doux mini", "data-id": "apres", "aria-label": "Semaine suivante", onclick: () => bouger(7) }, "▶"));
}
function catalogue(mis) {
  const zone = el("div", { class: "catListe" });
  const jeuCat = c => el("button", { type: "button", class: "jeuCat" + (mis.has(c.id) ? " mis" : ""), "data-jeu": c.id, onclick: () => { if (!JO.vientDeGlisser) ajouterJeu(c.id); } }, c.titre);
  const montrer = () => {
    const q = Tableau.cle(R.cherche), vus = q && new Set([...chapitres, DICTEE, REVISION].filter(c => Tableau.cle(c.titre + " " + c.branche).includes(q)).concat(Tableau.chercher(R.cherche).slice(0, 8).map(x => x.c)).map(c => c.id));
    zone.replaceChildren(...[[SPECIAUX, "⭐", [DICTEE, REVISION]], ...branches.map(b => [b, PICTOS[b] || "📚", chapitres.filter(c => c.branche === b)])].map(([b, p, l]) => {
      if (vus) l = l.filter(c => vus.has(c.id));
      return l.length ? el("details", { class: b === SPECIAUX ? "e5" : couleur(b), open: !!q || R.ouverts.has("cat" + b), ontoggle: e => { if (!R.cherche) e.target.open ? R.ouverts.add("cat" + b) : R.ouverts.delete("cat" + b); } }, el("summary", {}, picto(p), el("b", {}, b)), el("div", {}, ...l.map(jeuCat))) : null;
    }).filter(Boolean));
    if (!zone.children.length) zone.append(el("p", {}, "Aucun jeu trouvé."));
  };
  const champ = el("input", { type: "search", placeholder: "Chercher un jeu…", "aria-label": "Chercher un jeu", "data-id": "cherche", oninput: e => { R.cherche = e.target.value; montrer(); } });
  champ.value = R.cherche; montrer();
  return el("aside", { class: "carte catalogue", "aria-label": "Les jeux", onscroll: e => { JO.haut = e.target.scrollTop; } }, champ, zone);
}
function ajouterJeu(id, ou = 99) {
  const p = progVu(jourVu());
  if (p.l.some(x => x.j === id)) { JO.texte = `« ${nomJeu(id)} » est déjà dans le programme.`; return direStatut(JO.texte); }
  if (p.l.length >= 24) return direStatut("24 activités au maximum.", true);
  direStatut(""); modifier(q => q.l.splice(ou, 0, { j: id, n: [1, 2, 3] }));
}
/* Pour qui ? La classe, ou quelques élèves avec leur propre programme */
function pourQui(d) {
  const nom = v => v.q.slice(0, 3).map(nomEleve).join(", ") + (v.q.length > 3 ? ` +${v.q.length - 3}` : ""), redessiner = f => () => { f(); R.dessiner(); };
  const reste = (JO.eleves?.length || 0) - d.v.reduce((s, v) => s + v.q.length, 0);
  const onglet = (i, texte) => el("button", { type: "button", "data-id": "pour" + i, "aria-pressed": String(i === JO.pour), onclick: redessiner(() => { JO.pour = i; JO.choix = null; JO.detail = null; }) }, texte);
  const valider = () => { const { q, i } = JO.choix; JO.choix = null; modifier((_, x) => {
    let v = x.v[i];
    if (!v) x.v.push(v = { ...structuredClone(x.c), g: Date.now(), q: [] });
    v.q = JO.eleves.map(e => e.code).filter(c => q.includes(c));
    for (const y of x.v) if (y !== v) y.q = y.q.filter(c => !q.includes(c));
    x.v = x.v.filter(y => y.q.length); JO.pour = x.v.indexOf(v);
  }); };
  return el("section", { class: "carte pourQui" }, el("b", {}, "Pour qui ?"), onglet(-1, `👥 ${d.v.length ? "Les autres" : "Toute la classe"}${JO.eleves?.length ? ` (${reste})` : ""}`), ...d.v.map((v, i) => onglet(i, "👤 " + nom(v))),
    JO.eleves?.length ? el("button", { type: "button", class: "plus", "data-id": "neuf", onclick: redessiner(() => { JO.choix = { q: [], i: -1 }; }) }, "＋ Quelques élèves") : JO.eleves ? el("a", { class: "lienSimple", href: pageProf("cartes") }, "Ajouter les prénoms de la classe") : el("small", {}, JO.panne ? "Liste des élèves indisponible pour l'instant." : "Chargement des élèves…"),
    JO.pour >= 0 && !JO.choix ? el("button", { type: "button", "data-id": "modifQui", onclick: redessiner(() => { JO.choix = { q: [...d.v[JO.pour].q], i: JO.pour }; }) }, "Changer les élèves") : null,
    JO.pour >= 0 && !JO.choix ? el("button", { type: "button", "data-id": "commeAutres", onclick: () => { const i = JO.pour; JO.pour = -1; modifier((_, x) => { x.v.splice(i, 1); }); } }, "✕ Comme les autres") : null,
    JO.choix ? el("div", { class: "choixEleves" }, el("b", {}, `Touche les élèves qui auront leur propre programme ${dateFr(R.jour)}`),
      el("div", {}, ...JO.eleves.map(e => el("button", { type: "button", "data-id": "e" + e.code, "aria-pressed": String(JO.choix.q.includes(e.code)), onclick: redessiner(() => { const q = JO.choix.q; JO.choix.q = q.includes(e.code) ? q.filter(c => c !== e.code) : [...q, e.code]; }) }, e.nom))),
      el("span", {}, bouton("C'est bon", valider, "btn mini", JO.choix.q.length ? { "data-id": "okQui" } : { "data-id": "okQui", disabled: true }), bouton("Annuler", redessiner(() => { JO.choix = null; }), "btn doux mini"))) : null);
}
function tuileProf(x, n, p, d) {
  const c = x.j && trouver(x.j), m = x.j && MAISON[x.j], r = avancement(x, d), ouvert = JO.detail === n;
  const niveau = k => modifier(q => { const y = q.l[n]; y.n = !k ? [1, 2, 3] : y.n.length === 3 ? [k] : y.n.includes(k) ? y.n.filter(z => z !== k) : [...y.n, k].sort(); if (!y.n.length) y.n = [1, 2, 3]; });
  const deplacer = s => modifier(q => { const [y] = q.l.splice(n, 1); if (s) q.l.splice(n + s, 0, y); });
  const champ = c ? null : el("input", { type: "text", class: "cahierProf", "data-id": "cahier" + n, maxlength: 120, placeholder: "Carnet : la table de 2, p. 8", "aria-label": "Travail au cahier", oninput: e => { const j = structuredClone(jourVu()); progVu(j).l[n].t = e.target.value; j.herite = false; JO.modifs[R.jour] = j; JO.texte = ""; compteRebours(); etatEnvoi(); } });
  if (champ) champ.value = x.t;
  const nb = r && r.flat().length;
  return el("li", { class: "tuileProf " + (c ? couleur(c.branche) : ""), "data-n": n }, el("span", { class: "poignee", "aria-hidden": "true" }, "⠿"), el("b", { class: "rangLigne" }, p.o ? String(n + 1) : "•"),
    el("div", { class: "quoiProf" }, champ || el("b", {}, `${PICTOS[c.branche] || c.image} ${nomJeu(c.id)}`),
      m ? el("div", { class: "niveaux" }, el("button", { type: "button", "data-id": `n${n}-0`, "aria-pressed": String(x.n.length === 3), onclick: () => niveau(0) }, "Tous"),
        ...[1, 2, 3].map(k => el("button", { type: "button", "data-id": `n${n}-${k}`, title: m.niveaux[k][1], "aria-label": `Niveau ${k} : ${m.niveaux[k][1]}`, "aria-pressed": String(x.n.length < 3 && x.n.includes(k)), onclick: () => niveau(k) }, String(k))),
        el("small", {}, x.n.length === 3 ? "Tous les niveaux" : x.n.length === 1 ? `Niveau ${x.n[0]} seulement : ${m.niveaux[x.n[0]][1]}` : `Niveaux ${x.n.join(" et ")}`), boutonVoir(c)) : c === REVISION ? el("small", {}, "5 questions sur ce que chaque élève a déjà vu") : c === DICTEE ? el("small", {}, "L'élève prépare la dictée de la semaine") : null),
    r ? el("button", { type: "button", class: "direct1", "data-id": "live" + n, "aria-expanded": String(ouvert), onclick: () => { JO.detail = ouvert ? null : n; R.dessiner(); } }, `👀 ${r[0].length} sur ${nb} ${r[0].length > 1 ? "ont" : "a"} fini`, el("i", { "aria-hidden": "true" }, el("i", { style: `width:${nb ? r[0].length / nb * 100 : 0}%` }))) : el("span", {}),
    el("span", { class: "gestes" }, el("button", { type: "button", "data-id": "haut" + n, "aria-label": "Monter", disabled: !n, onclick: () => deplacer(-1) }, "↑"), el("button", { type: "button", "data-id": "bas" + n, "aria-label": "Descendre", disabled: n === p.l.length - 1, onclick: () => deplacer(1) }, "↓"), el("button", { type: "button", "aria-label": "Retirer", onclick: () => deplacer(0) }, "✕")),
    r && ouvert ? el("div", { class: "detailDirect" }, ...["✓ Ont fini", "▶ Y travaillent", "○ Pas commencé"].map((t, i) => el("p", {}, el("b", {}, `${t} (${r[i].length})`), ...(r[i].length ? r[i].map(e => el("span", {}, e)) : ["—"])))) : null);
}
/* Reprend le dernier programme de la classe avant ce jour */
function reprendreVeille() {
  for (let k = 1; k <= 14; k++) { const d = jourVu(plusJours(R.jour, -k)); if (!d.herite && d.c.l.length) return modifier(p => { const { l, o, k: nb } = structuredClone(d.c); Object.assign(p, { l, o, k: nb }); }); }
  direStatut("Aucun programme dans les deux dernières semaines.", true);
}
const choixProf = (nom, valeur, l, choisir) => el("div", { class: "choixProf", role: "group", "aria-label": nom }, ...l.map(([v, t]) => el("button", { type: "button", "data-id": nom + v, "aria-pressed": String(v === valeur), onclick: () => choisir(v) }, t)));
/* Les exercices restent ouverts à la maison ce jour-là, puis se referment tout seuls. Enregistré tout de suite. */
function soirProf() {
  const h = R.voulu.soirs[R.jour] || "", jour = R.jour === aujourdhui() ? "aujourd'hui" : dateFr(R.jour);
  const choisir = x => { const { [R.jour]: _, ...soirs } = R.voulu.soirs; changer({ soirs: x ? { ...soirs, [R.jour]: x } : soirs }); };
  return el("section", { class: "carte reglesProf" }, el("b", {}, "🏠 À la maison, ouvert jusqu'à"),
    choixProf("soir", h, [["", "Non"], ["18:00", "18 h"], ["19:00", "19 h"], ["20:00", "20 h"], ["21:00", "21 h"]], choisir),
    el("small", {}, h ? `Les exercices sont ouverts ${jour} jusqu'à ${+h.slice(0, 2)} h, puis se ferment tout seuls.` : `Les exercices suivent l'horaire de l'école ${jour}.`));
}
function vueJournee() {
  if (!R.jour) { const j = prochainJour(); R.jour = j === "tous" ? aujourdhui() : j; R.lundi = lundiSimple(R.jour); }
  const d = jourVu(); if (JO.pour >= d.v.length) JO.pour = -1;
  const p = progVu(d), v = d.v[JO.pour], noms = v && v.q.slice(0, 3).map(nomEleve).join(", ") + (v.q.length > 3 ? "…" : ""), nomJour = R.jour === aujourdhui() ? "aujourd'hui" : dateFr(R.jour);
  const liste = el("ol", { class: "listeProf" }, ...(p.l.length ? p.l.map((x, n) => tuileProf(x, n, p, d)) : [el("li", { class: "videProf" }, "Glisse un jeu ici, ou clique dessus dans la liste.")]));
  const cat = catalogue(new Set(p.l.map(x => x.j)));
  setTimeout(() => { cat.scrollTop = JO.haut; etatEnvoi(); });
  return [barreJours(), el("div", { class: "atelierProf" }, cat, el("div", { class: "centreProf" }, pourQui(d),
    el("section", { class: "tabletteProf" }, el("div", {}, el("header", {}, el("h2", {}, v ? `Ce que ${noms} ${v.q.length > 1 ? "voient" : "voit"} ${nomJour}` : `Ce que les élèves voient ${nomJour}`),
      bouton("＋ 📓 Travail au cahier", () => { modifier(q => q.l.push({ t: "" })); [...document.querySelectorAll(".cahierProf")].at(-1)?.focus(); }, "btn doux mini", { "data-id": "cahier" }), bouton("↺ Reprendre la veille", reprendreVeille, "btn doux mini", { "data-id": "veille" })),
      d.herite && p.l.length ? el("p", { class: "noteProf" }, "Ceci vient de ton ancien tableau « Chaque jour ». ", bouton("Effacer « Chaque jour »", () => { const { ["tous-0"]: _, ...listes } = R.voulu.listes; changer({ listes }); }, "lienSimple")) : null,
      !jourDeClasse(R.jour) ? el("p", { class: "noteProf" }, "Ce jour-là, l'école est fermée. Pour un travail à la maison, choisis une heure ci-dessous, à côté de 🏠.") : null, liste)),
    el("section", { class: "carte reglesProf" }, choixProf("ordre", p.o, [[true, "1 → 2 → 3 Dans l'ordre"], [false, "Dans l'ordre qu'on veut"]], o => modifier(q => { q.o = o; })),
      el("div", {}, el("b", {}, "Réussir"), choixProf("nombre", p.k, [1, 2, 3, 4, 5].map(k => [k, String(k)]), k => modifier(q => { q.k = k; })), el("b", {}, (p.k > 1 ? "jeux" : "jeu") + (p.o ? " avant de passer au suivant" : " pour terminer un chapitre")))),
    R.jour >= aujourdhui() ? soirProf() : null,
    el("section", { class: "carte envoi", id: "envoi" }, bouton("Valider", () => envoyerJour(), "btn grand", { "data-id": "valider" }), el("p", { role: "status" }), bouton("Annuler le dernier changement", annulerModif, "btn doux mini", { "data-id": "annuler" }))))];
}
/* En direct : toutes les 30 secondes si la page est visible ; après une heure sans rien toucher, on s'arrête (la base gratuite a une limite par jour) */
setInterval(() => { if (document.querySelector(".atelierProf") && Verrous.connecte && !document.hidden && R.jour === aujourdhui() && Date.now() - JO.touche < 3600000 && Date.now() - JO.lu > 29000) chargerEleves(); }, 10000);

/* ---------- Glisser-déposer : un jeu de la liste, ou une tuile à déplacer ---------- */
let fente = null; // le trait bleu qui montre où la tuile va tomber
addEventListener("pointerdown", e => {
  JO.touche = Date.now(); JO.vientDeGlisser = false;
  if (e.button || !e.target.closest) return;
  const c = e.target.closest(".jeuCat"), t = e.target.closest(".tuileProf"), souris = e.pointerType === "mouse";
  if (c && souris) JO.glisse = { el: c, jeu: c.dataset.jeu, x: e.clientX, y: e.clientY };
  else if (t && !e.target.closest("button,input,a,.detailDirect") && (souris || e.target.closest(".poignee"))) JO.glisse = { el: t, n: +t.dataset.n, x: e.clientX, y: e.clientY };
});
addEventListener("pointermove", e => {
  const g = JO.glisse;
  if (!g) return;
  if (!g.vol) {
    if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return;
    g.vol = g.el.cloneNode(true); g.vol.classList.add("vol"); g.vol.style.width = Math.min(g.el.offsetWidth, 420) + "px"; document.body.append(g.vol);
    g.el.classList.add("pris"); JO.vientDeGlisser = true;
  }
  g.vol.style.left = e.clientX - 30 + "px"; g.vol.style.top = e.clientY - 22 + "px";
  const liste = document.querySelector(".listeProf"), z = document.querySelector(".tabletteProf")?.getBoundingClientRect();
  if (!liste || !(e.clientX > z.left && e.clientX < z.right && e.clientY > z.top && e.clientY < z.bottom)) { fente?.remove(); g.ou = null; return; }
  const l = [...liste.querySelectorAll(".tuileProf")], i = l.findIndex(t => { const b = t.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; });
  g.ou = i < 0 ? l.length : i; fente ??= el("li", { class: "fente", "aria-hidden": "true" });
  if (g.ou < l.length) l[g.ou].before(fente); else liste.append(fente);
});
function lacher(ok) {
  const g = JO.glisse; JO.glisse = null;
  if (!g?.vol) return;
  g.vol.remove(); fente?.remove(); g.el.classList.remove("pris"); setTimeout(() => { JO.vientDeGlisser = false; });
  if (!ok || g.ou == null) return;
  if (g.jeu) ajouterJeu(g.jeu, g.ou);
  else if (g.ou !== g.n && g.ou !== g.n + 1) modifier(p => { const [x] = p.l.splice(g.n, 1); p.l.splice(g.ou > g.n ? g.ou - 1 : g.ou, 0, x); });
}
addEventListener("pointerup", () => lacher(true));
addEventListener("pointercancel", () => lacher(false));
