"use strict";
/* « Révision - tablette » : 5 questions rapides sur des chapitres que CET élève a déjà travaillés, les plus fragiles d'abord.
   Chaque niveau révisé avance d'une case quand la réponse est juste (il revient plus tard) et retourne à la case 0 après une erreur. */
const REVISION = { id: "revision", branche: "Révision", titre: "Ma révision", image: "🔁" };
const DELAIS = [0, 2, 5, 12, 30]; // jours avant de revoir, selon la case
function aRevoir(r) {
  const l = [];
  for (const c of chapitres) {
    const m = MAISON[c.id];
    if (!m?.questions) continue;
    for (const n of [1, 2, 3]) {
      const comp = `${m.comp}.${n}`, h = r.h.filter(x => x.c === comp), v = r.v[comp];
      if (!h.length && !v) continue;
      const qui = h.filter(quiCompte).slice(-2), pris = qui.length ? qui : h.slice(-1), derniere = h.at(-1)?.t || 0;
      const pc = pris.reduce((s, x) => s + x.b, 0) / Math.max(1, pris.reduce((s, x) => s + x.n, 0)) * 100;
      const boite = v && v[1] >= derniere ? v[0] : pc >= 80 ? 1 : 0, t = Math.max(derniere, v?.[1] || 0);
      l.push({ m, n, comp, boite, t, prevu: t + DELAIS[boite] * 864e5 });
    }
  }
  const auj = Date.now(), pret = x => x.prevu <= auj;
  return l.sort((a, b) => pret(b) - pret(a) || (pret(a) ? a.boite - b.boite || a.t - b.t : a.prevu - b.prevu));
}
/* Un élève sans résultats révise les chapitres des derniers tableaux, sinon les bases */
function basesRevision() {
  const ids = [...new Set(Object.values(Verrous.reglages.listes).flatMap(l => l.ids))].filter(id => MAISON[id]?.questions);
  const l = ids.length ? ids : chapitres.filter(c => ["La table de 2", "Les nombres jusqu'à 100", "Additions jusqu'à 100"].includes(c.titre)).map(c => c.id);
  return melanger(l).map(id => ({ m: MAISON[id], n: 1, comp: `${MAISON[id].comp}.1` }));
}
function questionsRevision(r) {
  const res = [], vues = new Set(), cle = q => [q.lecture, q.texte, q.avant, q.apres, cleDe(q.objet ?? ""), cleDe(q.r)].join("|");
  // Une question à écouter dépend de la voix de la tablette : pas dans une révision rapide.
  const tirer = x => { const q = melanger(x.m.questions(x.n)).find(q => !q.oral && !q.dictee && !vues.has(cle(q))); if (q) { vues.add(cle(q)); res.push({ ...q, comp: x.comp }); } };
  for (const l of [aRevoir(r), basesRevision()]) for (let tour = 0; tour < 5 && res.length < 5; tour++) for (const x of l) { if (res.length >= 5) break; tirer(x); }
  return res;
}
function ecranRevision(essai) {
  const zone = el("div", { class: "partie" }), retour = essai ? retourProf : origine;
  function debut() {
    const notes = [], file = questionsRevision(Eleves.resultats).map(q => ({ ...q, vu: juste => notes.push([q.comp, juste]) }));
    toucheClavier = null;
    STYLES.entrainement(zone, { questions: () => file }, 1, (bons, n, fautes) => {
      if (!zone.isConnected) return;
      toucheClavier = null; fautes = [...new Set(fautes)];
      const etoiles = Math.max(1, nbEtoiles(Math.round(bons / n * 100)));
      if (!essai) { Eleves.reviser(notes); Eleves.partie("revision", bons, n, fautes, "revision", etoiles); reussite(REVISION.id, "revision"); }
      zone.replaceChildren(el("section", { class: "finTable" }, dessin(KEZAKO, "bonhomme danse"), el("h2", {}, bons === n ? "Tu n'as rien oublié !" : "Bravo, tu as bien révisé !"), rangEtoiles(etoiles), el("p", {}, `${bons} sur ${n} du premier coup.`),
        fautes.length ? el("p", {}, "À revoir : ", el("b", {}, riche(fautes.join("  ·  ")))) : null,
        el("div", { class: "pied" }, bouton(estImpose(REVISION.id) ? "Mon travail →" : "J'ai terminé", () => { location.hash = retour; }), bouton("Encore 5 questions", debut, "btn grand doux"))));
      scrollTo(0, 0);
    });
    scrollTo(0, 0);
  }
  debut();
  return [entete(REVISION.titre, retour), zone];
}
