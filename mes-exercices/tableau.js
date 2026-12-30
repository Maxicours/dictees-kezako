"use strict";
/* Le tableau de la classe : le prof écrit une ligne par travail, comme au tableau ; les jeux sont reconnus d'après la phrase.
   Une ligne enregistrée : { t: texte, j: [jeux], s: 1 si elle fait partie de « la suite » }. */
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
  /* Une phrase → le ou les jeux à ouvrir (seulement si elle parle de tablette) et des idées à proposer */
  function reconnaitre(phrase) {
    const p = lisse(phrase), tablette = TABLETTE.test(p), papier = PAPIER.test(p), sansPages = p.replace(/\b(pages?|pg?) ?\d+( ?(a|et) ?\d+)?\b/g, " ");
    // « Tables de 2, 3 et 5 » : un jeu par table
    const apres = /\btables? (?:d[eu]s? )?((?:\d+(?: |$)|et |d[eu] )+)/.exec(sansPages), nombres = apres && !/\brecap/.test(p) ? [...new Set(apres[1].match(/\d+/g))] : [];
    const tables = nombres.map(n => chapitres.find(c => lisse(c.titre) === "la table de " + n)).filter(Boolean);
    const l = chercher(phrase), idees = tables.length ? tables.map(c => c.id) : l.slice(0, 4).map(x => x.c.id);
    const sur = tables.length ? idees : l.length && l[0].s >= .55 && !(l[1]?.s > l[0].s * .92) ? [l[0].c.id] : [];
    return { jeux: tablette ? sur : [], idees, tablette, papier };
  }
  const NUMERO = /^\s*(?:\d{1,2}\s*[.):°]+|\d{1,2}\s+[-–]|[-–•*])\s*/;
  const lignes = texte => texte.split(/\n|\s+[-–]\s+(?=\d{1,2}[.)]\s)/).map(t => t.replace(NUMERO, "").trim().slice(0, 120)).filter(Boolean).slice(0, 12);
  /* Brouillon { texte, suite, choix: { phrase: [jeux] } } → lignes à enregistrer */
  function lire(b) {
    let reste = 12;
    const une = (t, s) => { const j = (b.choix[lisse(t)] || reconnaitre(t).jeux).filter(id => trouver(id)).slice(0, reste); reste -= j.length; return { t, j, ...(s && { s: 1 }) }; };
    return [...lignes(b.texte).map(t => une(t, false)), ...lignes(b.suite).map(t => une(t, true))];
  }
  /* L'inverse : une liste enregistrée (même ancienne, sans phrases) → brouillon */
  function ecrire(l) {
    const v = l?.lignes || (l?.ids || []).filter(trouver).map(id => ({ t: trouver(id).titre + " - tablette", j: [id] })), b = { texte: "", suite: "", choix: {} };
    const n = v.filter(x => !x.s).length;
    b.texte = v.filter(x => !x.s).map((x, i) => `${i + 1}. ${x.t}`).join("\n"); b.suite = v.filter(x => x.s).map((x, i) => `${n + i + 1}. ${x.t}`).join("\n");
    for (const x of v) if (String(x.j) !== String(reconnaitre(x.t).jeux)) b.choix[lisse(x.t)] = [...x.j];
    return b;
  }
  /* Le prof corrige une phrase : le jeu choisi à la main la suit, sauf si la phrase parle maintenant d'autre chose */
  function suivre(b, cle, texte) {
    const a = lignes(b[cle]), n = lignes(texte);
    if (a.length === n.length) a.forEach((t, i) => { const c = b.choix[lisse(t)]; if (c && t !== n[i] && !b.choix[lisse(n[i])] && String(reconnaitre(t).idees[0]) === String(reconnaitre(n[i]).idees[0])) b.choix[lisse(n[i])] = c; });
    b[cle] = texte;
  }
  /* Une ligne est reconnue par son texte : si le prof change l'ordre, l'avancée des élèves reste juste */
  const empreinte = t => { let h = 5381; for (const c of lisse(t)) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return "l" + h.toString(36); };
  return { empreinte, chercher, reconnaitre, lire, ecrire, suivre, cle: lisse };
})();
