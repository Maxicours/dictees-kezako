"use strict";
/* Les tables. ts = les tables travaillées dans le chapitre ; comp = numéro du cahier (38 = table de 4) ou un nom si le cahier n'en parle pas. */
const astuce = (t, k) => ({
  2: `C'est le double : ${k} + ${k} = ${2 * k}.`,
  3: `Le double de ${k}, c'est ${2 * k}. Encore une fois ${k} : ${3 * k}.`,
  4: `Le double du double : ${k} + ${k} = ${2 * k}, puis ${2 * k} + ${2 * k} = ${4 * k}.`,
  5: `C'est la moitié de ${k} × 10. La moitié de ${10 * k}, c'est ${5 * k}.`,
  6: `5 fois ${k}, c'est ${5 * k}. Encore une fois ${k} : ${6 * k}.`,
  7: `5 fois ${k}, c'est ${5 * k}. 2 fois ${k}, c'est ${2 * k}. Ensemble : ${7 * k}.`,
  8: `Le double de 4 fois ${k} : ${4 * k} + ${4 * k} = ${8 * k}.`,
  9: `10 fois ${k}, c'est ${10 * k}. J'enlève ${k} : ${9 * k}.`,
  10: `${k} ${k > 1 ? "unités deviennent" : "unité devient"} ${k} dizaine${k > 1 ? "s" : ""} : ${10 * k}.`,
})[t];

/* Problèmes. Multiplication : k groupes de t. Division : t × k à partager ou à regrouper. */
const OBJETS_VRAIS = {
  2: k => ["🚲", `Il y a ${k} vélos dans la cour. Combien de roues y a-t-il en tout ?`],
  3: k => ["🔺", `Tu dessines ${k} triangles. Combien de côtés traces-tu en tout ?`],
  4: k => ["🚗", `Il y a ${k} voitures sur le parking. Combien de roues touchent le sol ?`],
  5: k => ["✋", `${k} mains sont levées, bien ouvertes. Combien de doigts vois-tu ?`],
  6: k => ["🥚", `Une boîte contient 6 œufs. Combien d'œufs y a-t-il dans ${k} boîtes ?`],
  10: k => ["💶", `Tu as ${k} billets de 10 €. Combien d'euros as-tu ?`],
};
const PAR = [
  (t, k) => ["🛍️", `Il y a ${t} billes dans chaque sachet. Combien de billes y a-t-il dans ${k} sachets ?`],
  (t, k) => ["📚", `Un livre coûte ${t} €. Combien d'euros coûtent ${k} livres ?`],
  (t, k) => ["🧒", `Les élèves forment ${k} rangs de ${t}. Combien d'élèves y a-t-il ?`],
  (t, k) => ["🌷", `Tu prépares ${k} bouquets de ${t} fleurs. Combien de fleurs te faut-il ?`],
  (t, k) => ["🏃", `Tu cours ${t} tours chaque jour. Combien de tours fais-tu en ${k} jours ?`],
];
const DIVISE = [
  (t, k) => ["🍪", `Tu partages ${t * k} biscuits entre ${t} amis. Chacun en reçoit autant. Combien de biscuits reçoit chaque ami ?`],
  (t, k) => ["✏️", `Tu ranges ${t * k} crayons dans des boîtes de ${t}. Combien de boîtes remplis-tu ?`],
  (t, k) => ["🍦", `Une glace coûte ${t} €. Tu as ${t * k} €. Combien de glaces peux-tu acheter ?`],
  (t, k) => ["⚽", `${t * k} enfants forment des équipes de ${t}. Combien d'équipes y a-t-il ?`],
  (t, k) => ["🃏", `Tu fais ${t} tas égaux avec ${t * k} cartes. Combien de cartes y a-t-il dans un tas ?`],
];

const points = (k, t) => el("div", { class: "groupesPoints", role: "img", "aria-label": `${k} groupes de ${t}` }, ...Array.from({ length: k }, () => el("span", {}, ...Array.from({ length: t }, () => el("i", {})))));
const aideTable = (titre, t, k) => ({ titre, figure: () => points(k, t), texte: `${k} × ${t} = ${k * t}. ${astuce(t, k)}` });
const proches = (r, t) => melanger([r + t, r - t, r + 1, r - 1, r + 2, r + 10].filter(x => x > 0 && x !== r));
const FACTEURS = [2, 3, 4, 5, 6, 7, 8, 9, 10];

/* Situations courtes : multiplier (k groupes de t) ou partager (p = t × k) */
const SIT_FOIS = [(t, k) => `${k} sachets de ${t} billes`, (t, k) => `${k} boîtes de ${t} œufs`, (t, k) => `${k} rangs de ${t} élèves`, (t, k) => `${k} bouquets de ${t} fleurs`, (t, k) => `${k} livres à ${t} €`];
const SIT_DIVISE = [(t, p) => `${p} billes partagées entre ${t} amis`, (t, p) => `${p} œufs rangés par ${t}`, (t, p) => `${p} élèves en équipes de ${t}`, (t, p) => `${p} fleurs partagées dans ${t} vases`, (t, p) => `${p} € pour des livres à ${t} €`];
const VF_FOIS = [["sachets", "billes"], ["boîtes", "œufs"], ["rangs", "élèves"], ["bouquets", "fleurs"], ["paquets", "biscuits"]];

function chapitreTable(comp, ...ts) {
  const seule = ts.length === 1 ? ts[0] : null, table = () => hasard(ts);
  /* nb couples [t, k] avec des k différents (et des produits différents) */
  function couples(nb, ks = FACTEURS, ok = () => true) {
    const l = [];
    for (let garde = 0; l.length < nb && garde < 900; garde++) { const t = table(), k = hasard(ks); if (ok(t, k) && !l.some(([a, b]) => b === k || a * b === t * k)) l.push([t, k]); }
    return l;
  }
  const egalite = (t, k, vrai, fois) => { const p = t * k, d = hasard(k > 1 ? [1, -1, 2] : [1, 2]); return fois ? `${k} × ${t} = ${vrai ? p : hasard(k > 1 ? [p + t, p - t, p + 1] : [p + t, p + 1])}` : `${p} : ${t} = ${vrai ? k : k + d}`; };
  return {
    comp, vitesse: [0, 6, 7, 15], but: [0, 10, 9, 5], titreLecon: "📖 Je regarde la table",
    niveaux: [null, [seule ? `× ${seule}` : "×", seule ? "Je connais la table" : "Je connais mes tables"], ["× :", "Je multiplie et je divise"], ["💡", "Je résous des problèmes"]],
    jeux: [null, ["entrainement", "memory", "chasse", "vf", "tri", "course", "chrono"], ["entrainement", "assoc", "memory", "chasse", "vf", "tri", "course", "chrono"], ["entrainement", "assoc", "vf", "tri", "course", "chrono"]],
    nomPaire: p => p[0],
    lecon(c) {
      const t = el("div", { class: "memo " + couleur(c.branche) }), montrer = x => t.replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => el("button", { type: "button", onclick: () => dire(`${k} fois ${x}, ${k * x}`) }, `${k} × ${x} = `, el("b", {}, String(k * x)))));
      montrer(ts[0]);
      return [seule ? scene(`${seule}, ${2 * seule}, ${3 * seule}… Observe bien !`) : el("div", { class: "puces" }, ...ts.map(x => bouton("× " + x, () => montrer(x), "puce"))), t];
    },
    questions(niveau) {
      if (niveau === 1) return melanger([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map((k, i) => {
        const t = table(), r = t * k, [a, b] = Math.random() < .5 ? [k, t] : [t, k];
        return { avant: `${a} × ${b} =`, r, leurres: proches(r, t), clavier: i > 3, dit: `${a} fois ${b}`, faute: `${k} × ${t}`, aide: aideTable(`${a} × ${b} = ${r}`, t, k) };
      });
      if (niveau === 2) return melanger([...FACTEURS, hasard([3, 6, 7, 8, 9])]).map((k, i) => {
        const t = table(), p = t * k, autres = melanger([k + 1, k - 1, k + 2, k + 3].filter(x => x > 0));
        if (i % 3 === 0) return { avant: `${k} × ${t} = ${p}, donc…`, sansTrou: true, r: `${p} : ${t} = ${k}`, dit: `${k} fois ${t} égale ${p}. Quelle division est juste ?`, faute: `${p} : ${t}`,
          leurres: [`${p} : ${t} = ${k + 1}`, `${p + t} : ${t} = ${k}`, `${p} : ${t + 1} = ${k}`], aide: aideTable(`${p} : ${t} = ${k}`, t, k) };
        if (i % 3 === 1) return { avant: `${p} : ${t} =`, r: k, leurres: autres, clavier: true, dit: `${p} divisé par ${t}`, faute: `${p} : ${t}`, aide: aideTable(`${p} : ${t} = ${k}`, t, k) };
        return { apres: `× ${t} = ${p}`, r: k, leurres: autres, clavier: true, dit: `Combien de fois ${t} pour faire ${p} ?`, faute: `? × ${t} = ${p}`, aide: aideTable(`${k} × ${t} = ${p}`, t, k) };
      });
      const ks = melanger(FACTEURS).slice(0, 8), par = melanger([(t, k) => (OBJETS_VRAIS[t] ? OBJETS_VRAIS[t](k) : PAR[0](t, k)), ...melanger(PAR.slice(1)).slice(0, 3)]), div = melanger(DIVISE).slice(0, 4);
      return melanger([...par.map(f => [f, true]), ...div.map(f => [f, false])]).map(([f, fois], i) => {
        const t = table(), k = ks[i], p = t * k, [image, texte] = f(t, k), calcul = fois ? `${k} × ${t} = ${p}` : `${p} : ${t} = ${k}`, r = fois ? p : k;
        return { objet: image, texte, r, clavier: true, leurres: fois ? melanger([p + t, p - t, k + t, p + 1].filter(x => x > 0 && x !== r)) : melanger([k + 1, k - 1, k + 2, p - t, k + 3].filter(x => x > 0 && x !== r)), dit: texte, calcul, faute: fois ? `${k} × ${t}` : `${p} : ${t}`, aide: aideTable(calcul, t, k) };
      });
    },
    paires(niveau) {
      if (niveau === 1) return couples(6).map(([t, k]) => [`${k} × ${t}`, String(t * k)]);
      if (niveau === 2) return couples(6).map(([t, k]) => [`${t * k} : ${t}`, String(k)]);
      const f = melanger(SIT_FOIS), d = melanger(SIT_DIVISE);
      return couples(6).map(([t, k], i) => i < 3 ? [f[i](t, k), `${k} × ${t}`] : [d[i - 3](t, t * k), `${t * k} : ${t}`]);
    },
    tri(niveau) {
      if (niveau === 3) { const f = melanger(SIT_FOIS), d = melanger(SIT_DIVISE); return { consigne: "Quel calcul faut-il faire ? Glisse chaque carte dans sa boîte.", boites: ["Je multiplie ×", "Je divise :"], cartes: couples(8).map(([t, k], i) => i < 4 ? [f[i](t, k), 0] : [d[i - 4](t, t * k), 1]) }; }
      const l = couples(3, niveau === 1 ? [3, 4, 5, 6, 7, 8, 9] : FACTEURS, (t, k) => k !== t);
      return { consigne: "Glisse chaque carte vers le bon résultat.", boites: l.map(([t, k]) => niveau === 1 ? `= ${t * k}` : `= ${k}`),
        cartes: l.flatMap(([t, k], b) => (niveau === 1 ? [`${k} × ${t}`, `${t} × ${k}`, ...(Math.min(t, k) < 5 ? [Array(Math.min(t, k)).fill(Math.max(t, k)).join(" + ")] : [])] : [`${t * k} : ${t}`, `? × ${t} = ${t * k}`, `${t} × ? = ${t * k}`]).map(x => [x, b])) };
    },
    chasse(niveau) {
      if (niveau === 1 && seule) {
        const autres = Array.from({ length: 10 * seule }, (_, i) => i + 1).filter(x => x % seule);
        return { consigne: `Touche les 6 nombres de la table de ${seule}.`, cartes: [...melanger([1, ...FACTEURS]).slice(0, 6).map(k => [String(k * seule), true]), ...melanger(autres).slice(0, 6).map(x => [String(x), false])] };
      }
      const l = [];
      for (let i = 0; l.length < 12 && i < 900; i++) { const t = table(), vrai = l.length < 6, x = egalite(t, hasard(FACTEURS), vrai, niveau === 1 || Math.random() < .4); if (!l.some(y => y[0] === x) && !(l.some(y => y[0].split(" =")[0] === x.split(" =")[0]))) l.push([x, vrai]); }
      return { consigne: "Touche les 6 calculs justes.", cartes: l };
    },
    vf(niveau) {
      return melanger(melanger([1, ...FACTEURS]).map((k, i) => {
        const t = table(), p = t * k, vrai = i < 5, fois = niveau === 1 || i % 2 === 0, figure = () => points(k, t);
        if (niveau < 3) { const texte = egalite(t, k, vrai, fois); return { texte, vrai, corrige: fois ? `${k} × ${t} = ${p}` : `${p} : ${t} = ${k}`, faute: fois ? `${k} × ${t}` : `${p} : ${t}`, figure }; }
        const [boite, objet] = VF_FOIS[i % 5], n = Math.max(k, 2), q = t * n;
        return fois ? { texte: `${n} ${boite} de ${t} ${objet}, cela fait ${vrai ? q : hasard([q + t, q - t, n + t === q ? q + 1 : n + t])} ${objet}.`, vrai, corrige: `${n} × ${t} = ${q}`, faute: `${n} × ${t}`, figure: () => points(n, t) }
          : { texte: `Je partage ${q} billes entre ${t} amis. Chacun en reçoit ${vrai ? n : n + hasard([1, 2])}.`, vrai, corrige: `${q} : ${t} = ${n}`, faute: `${q} : ${t}`, figure: () => points(n, t) };
      }));
    },
  };
}
Object.assign(MAISON, {
  pzaxze9xn23: chapitreTable(35, 2), pns1com3a23: chapitreTable(36, 5), pyo3bgz1k23: chapitreTable(37, 10),
  pmxrecia523: chapitreTable(38, 4), pndgck8ak23: chapitreTable(39, 3), p0pn6sgqc23: chapitreTable(40, 6),
  phyiyco1n23: chapitreTable("recap", 2, 5, 10, 4, 3, 6), pd3gt26at23: chapitreTable("table7", 7), pnv3n9i0523: chapitreTable("table8", 8), pybjqn01523: chapitreTable("table9", 9),
});
