"use strict";
/* Le programme du jour : une ligne par activité, et la recherche d'un jeu d'après quelques mots. */
const Tableau = (() => {
  const VIDES = new Set("le la les l de du des d un une et ou a au aux en sur dans avec par pour jusqu jusque puis que qu c est ce faire fais mon ma mes je on niveau exercice exercices chapitre".split(" "));
  const TABLETTE = /\b(tablettes?|ordi|ordinateurs?|jeux?|ecran|kezako)\b/, PAPIER = /\b(carnets?|cahiers?|livres?|feuilles?|fardes?|classeurs?|ardoises?|fiches?|pages?|pg?\d+)\b/;
  const lisse = t => t.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, "$1").replace(/[^a-z0-9]+/g, " ").trim();
  const racine = m => m.length > 3 ? m.replace(/[sx]$/, "") : m;
  const mots = t => [...new Set(lisse(t).split(" ").filter(m => m && !VIDES.has(m)).map(racine))];
  const pareil = (a, b) => a === b || (a.length > 5 && b.length > 5 && !/\d/.test(a) && a.slice(0, 6) === b.slice(0, 6));
  let index = null;
  function preparer() {
    if (index) return index;
    const l = [DICTEE, REVISION, ...chapitres].map(c => ({ c, mots: mots(c.titre), titre: lisse(c.titre) })), n = {};
    for (const x of l) for (const m of x.mots) n[m] = (n[m] || 0) + 1;
    return index = { l, poids: m => Math.log(1 + l.length / (n[m] || 2)) };
  }
  const somme = (l, f) => l.reduce((s, x) => s + f(x), 0);
  /* Les chapitres qui ressemblent à la phrase, du plus proche au moins proche */
  function chercher(phrase) {
    const { l, poids } = preparer(), entier = lisse(phrase).replace(/ tablettes?$/, ""), p = lisse(phrase).replace(/\b(pages?|pg?) ?\d+( ?(a|et) ?\d+)?\b/g, " ").replace(new RegExp(TABLETTE, "g"), " ").replace(new RegExp(PAPIER, "g"), " ").replace(/\s+/g, " ").trim(), q = mots(p);
    return l.map(x => {
      if (p && p === x.titre || entier === x.titre) return { c: x.c, s: 2 };
      const vus = x.mots.filter(m => q.some(y => pareil(m, y))), s = somme(vus, poids);
      return { c: x.c, s: s ? 2 * s / (somme(q, poids) + somme(x.mots, poids)) : 0 };
    }).filter(x => x.s >= .25).sort((a, b) => b.s - a.s);
  }
  /* Une liste enregistrée (même ancienne) → une activité par ligne : un seul jeu, ou un travail au cahier */
  function lignes(l) {
    const v = l?.lignes || (l?.ids || []).map(id => ({ t: id, j: [id] }));
    return v.flatMap(x => { const j = x.j.filter(trouver); return j.length ? j.map(id => ({ t: nomJeu(id), j: [id], ...(x.n && { n: x.n }) })) : x.j.length ? [] : [{ t: x.t, j: [] }]; });
  }
  /* Une ligne est reconnue par son texte : si le prof change l'ordre, l'avancée des élèves reste juste */
  const empreinte = t => { let h = 5381; for (const c of lisse(t)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return "l" + h.toString(36); };
  return { empreinte, chercher, lignes, cle: lisse };
})();
