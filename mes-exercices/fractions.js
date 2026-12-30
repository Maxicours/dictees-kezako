"use strict";
/* Les fractions (cahier 41 à 45). Une fraction = [n, d]. Un dessin = { dessin: [forme, n, d] }, forme = rond, barre, segment ou inegal.
   Dans un texte, « 3/4 » s'affiche avec sa barre (voir riche() dans jeux.js). */
const DS = [2, 3, 4, 6, 8];
const NOMS = { 2: ["demi", "demis"], 3: ["tiers", "tiers"], 4: ["quart", "quarts"], 6: ["sixième", "sixièmes"], 8: ["huitième", "huitièmes"] };
const LETTRES = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize"];
const ecrit = ([n, d]) => `${n}/${d}`;
const enLettres = ([n, d]) => `${LETTRES[n]} ${NOMS[d][n > 1 ? 1 : 0]}`;
const partsSur = ([n, d]) => `${n} part${n > 1 ? "s" : ""} sur ${d}`;
const oral = t => t.replace(/(\d+)\/(\d+)/g, (_, n, d) => NOMS[d] && n < 14 ? enLettres([+n, d]) : `${n} sur ${d}`);
const valeur = ([n, d]) => n / d;
const dess = (f, type) => ({ dessin: [type || hasard(["rond", "barre"]), ...f] });

/* Le dessin : n parts coloriées sur d ; au-delà de l'unité, on dessine un deuxième entier de même taille */
function forme(type, n, d) {
  const entiers = Math.max(1, Math.ceil(n / d)), L = type === "rond" ? 100 : 120, H = type === "rond" ? 100 : type === "segment" ? 34 : 50, cote2 = type === "rond", plein = "#f59a3d", trait = 'stroke="#25304f" stroke-width="3" stroke-linejoin="round"';
  const un = (pris, x) => {
    const c = i => i < pris ? plein : "#fff";
    if (type === "rond") {
      const pt = k => { const a = (k / d - .25) * 2 * Math.PI; return `${(50 + 46 * Math.cos(a)).toFixed(1)} ${(50 + 46 * Math.sin(a)).toFixed(1)}`; };
      return Array.from({ length: d }, (_, i) => `<path d="M50 50L${pt(i)}A46 46 0 0 1 ${pt(i + 1)}Z" fill="${c(i)}" ${trait}/>`).join("");
    }
    if (type === "segment") {
      const p = i => 6 + 108 * i / d;
      return `<path d="M6 17H114" ${trait}/>${pris ? `<path d="M6 17H${p(pris)}" stroke="${plein}" stroke-width="9"/>` : ""}${Array.from({ length: d + 1 }, (_, i) => `<path d="M${p(i)} ${i % d ? 9 : 4}V${i % d ? 25 : 30}" ${trait}/>`).join("")}`;
    }
    const bords = type === "inegal" ? INEGAUX[d] : Array.from({ length: d + 1 }, (_, i) => i / d);
    return Array.from({ length: d }, (_, i) => `<path d="M${4 + 112 * bords[i]} 4H${4 + 112 * bords[i + 1]}V46H${4 + 112 * bords[i]}Z" fill="${c(i)}" ${trait}/>`).join("");
  };
  return dessin(`<svg viewBox="0 0 ${cote2 ? L * entiers + 8 * (entiers - 1) : L} ${cote2 ? H : H * entiers + 6 * (entiers - 1)}" role="img" aria-label="${partsSur([n, d])}">${Array.from({ length: entiers }, (_, k) => `<g transform="translate(${cote2 ? k * (L + 8) : 0} ${cote2 ? 0 : k * (H + 6)})">${un(Math.min(d, n - k * d), k)}</g>`).join("")}</svg>`, "horloge forme" + (type === "rond" && entiers === 1 ? "" : " large"));
}
const INEGAUX = { 2: [0, .28, 1], 3: [0, .18, .7, 1], 4: [0, .12, .5, .62, 1] };

/* ---------- Tirages ---------- */
const parValeur = l => { const vu = new Set(); return l.filter(f => !vu.has(valeur(f)) && vu.add(valeur(f))); };
const petites = (ds = DS) => ds.flatMap(d => Array.from({ length: d - 1 }, (_, i) => [i + 1, d]));
const grandes = (ds = DS) => ds.flatMap(d => [1, 2, 3].filter(k => k < d).map(k => [d + k, d]));
/* nb fractions de valeurs toutes différentes */
const tirerF = (nb, l = petites()) => parValeur(melanger(l)).slice(0, nb);
/* Des réponses fausses mais plausibles, de valeurs différentes de la bonne */
const leurresF = (f, l = petites()) => { const [n, d] = f; return parValeur([...melanger([[d - n, d], [n - 1, d], [n + 1, d], ...l.filter(x => x[0] === n && x[1] !== d)]).filter(x => x[0] > 0 && (x[0] <= x[1] || n > d)), ...melanger(l)]).filter(x => valeur(x) !== valeur(f)).slice(0, 6); };
const signe = (a, b) => valeur(a) < valeur(b) ? "<" : valeur(a) > valeur(b) ? ">" : "=";
const SIGNES = ["<", "=", ">"];
const cote = (...l) => el("div", { class: "deuxHorloges" }, ...l.map(x => typeof x === "string" ? x : forme("barre", ...x)));
const dessus = f => ({ titre: `${ecrit(f)}, c'est ${enLettres(f)}`, figure: () => forme("barre", ...f), texte: `En bas, ${f[1]} : le nombre de parts égales. En haut, ${f[0]} : les parts coloriées.` });
const aUn = ([n, d]) => ({ titre: `${n}/${d} ${n < d ? "est plus petit que" : n > d ? "est plus grand que" : "est égal à"} 1`, figure: () => forme("barre", n, d), texte: n === d ? `${d} parts sur ${d} : on a tout l'entier.` : n < d ? `Il faut ${d} parts pour faire 1. On en a seulement ${n}.` : `Il faut ${d} parts pour faire 1. On en a ${n} : c'est plus qu'un entier.` });
const comparer = (a, b) => ({ titre: `${ecrit(a)} ${signe(a, b)} ${ecrit(b)}`, figure: () => cote(a, b), texte: a[1] === b[1] ? "Les parts ont la même taille : on compare le nombre de parts." : signe(a, b) === "=" ? "Les parts sont différentes, mais la partie coloriée est la même." : "Plus on fait de parts, plus chaque part est petite." });
const manque = ([n, d]) => ({ titre: `${n}/${d} + ${d - n}/${d} = 1`, figure: () => forme("barre", n, d), texte: `Il y a ${d} parts. ${n} ${n > 1 ? "sont coloriées" : "est coloriée"}, il en reste ${d - n}.` });
const complements = () => melanger([[1, 2], [1, 3], [1, 4], [1, 6], [1, 8], [3, 8]]).map(([n, d]) => Math.random() < .5 ? [n, d] : [d - n, d]);
const QUOI = ["Quelle fraction est coloriée ?", "Touche le bon dessin."];
const versFraction = (f, type) => ({ objet: dess(f, type), avant: QUOI[0], dit: QUOI[0], sansTrou: true, r: ecrit(f), leurres: leurresF(f).map(ecrit), faute: ecrit(f), aide: dessus(f) });
function versDessin(f, type = hasard(["rond", "barre"]), nom = ecrit(f)) { return { avant: nom, texte: QUOI[1], dit: `Touche le dessin qui montre ${nom}`, sansTrou: true, r: dess(f, type), leurres: leurresF(f).map(x => dess(x, type)), faute: ecrit(f), aide: dessus(f) }; }
const avecSigne = (a, b, objet) => ({ objet, avant: ecrit(a), apres: Array.isArray(b) ? ecrit(b) : "1", dit: "Plus petit, égal ou plus grand ?", r: signe(a, Array.isArray(b) ? b : [1, 1]), fixe: SIGNES, faute: `${ecrit(a)} et ${Array.isArray(b) ? ecrit(b) : 1}`, aide: Array.isArray(b) ? comparer(a, b) : aUn(a) });
/* Cinq fractions de même dénominateur, ou des fractions d'une seule part */
const rangees = (d = hasard([6, 8])) => melanger(Array.from({ length: d }, (_, i) => [i + 1, d])).slice(0, 5).sort((a, b) => a[0] - b[0]);
const UNITAIRES = [[1, 8], [1, 6], [1, 4], [1, 3], [1, 2]];
const deuxDe = (l, k = 2) => melanger(l).slice(0, k);
const memeDen = () => { const d = hasard([4, 6, 8]), [a, b] = deuxDe(Array.from({ length: d - 1 }, (_, i) => i + 1)); return [[a, d], [b, d]]; };
const bonsEtFaux = (l, bon, nb) => [...melanger(l.filter(bon)).slice(0, nb).map(x => [x, true]), ...melanger(l.filter(x => !bon(x))).slice(0, 10 - nb).map(x => [x, false])];
/* Fractions égales, par famille */
const FAMILLES = [[[1, 2], [2, 4], [3, 6], [4, 8]], [[1, 3], [2, 6]], [[2, 3], [4, 6]], [[1, 4], [2, 8]], [[3, 4], [6, 8]]];
const TOUT = ["entrainement", "assoc", "memory", "chasse", "vf", "tri", "ordre", "course", "chrono"], sans = (...x) => TOUT.filter(j => !x.includes(j));

/* La leçon : on choisit le nombre de parts, puis on colorie */
function leconFraction(types, d, n, max = 1) {
  return () => {
    const zone = el("div", { class: "lecon" });
    let t = types[0];
    function montrer() {
      const f = [n, d], texte = enLettres(f);
      zone.replaceChildren(forme(t, n, d), el("div", { class: "leconTexte" }, el("p", { class: "calcul" }, riche(ecrit(f))), el("p", { class: "enonce" }, texte + (n === d ? " = 1 entier" : "")), ecouter(texte),
        el("div", { class: "pied" }, bouton("−", () => { n = Math.max(1, n - 1); montrer(); }, "btn grand doux", { "aria-label": "Une part de moins" }), bouton("+", () => { n = Math.min(d * max, n + 1); montrer(); }, "btn grand doux", { "aria-label": "Une part de plus" }),
          ...(types.length > 1 ? types.map(x => bouton({ rond: "Rond", barre: "Rectangle", segment: "Segment" }[x], () => { t = x; montrer(); }, "btn mini" + (x === t ? "" : " doux"))) : [])),
        el("div", { class: "pied" }, ...DS.map(x => bouton(String(x), () => { d = x; n = Math.min(n, d * max); montrer(); }, "btn mini" + (x === d ? "" : " doux"), { "aria-label": `${x} parts` }))),
        el("p", {}, "En bas, le dénominateur : le nombre de parts égales. En haut, le numérateur : les parts coloriées.")));
    }
    montrer();
    return [scene("Change le nombre de parts, puis colorie !"), zone];
  };
}
const SOCLE = { vitesse: [0, 7, 8, 10], but: [0, 8, 8, 6], titreLecon: "🍕 Je regarde", nomPaire: p => nomDe(p[0]) };
const trois = (l, k = 3) => melanger(l).slice(0, k);

/* ---------- 41 · Une fraction, c'est quoi ? ---------- */
const cestQuoi = { ...SOCLE, comp: 41, niveaux: [null, ["🍕", "Des parts égales"], ["✏️", "Je lis et j'écris"], ["⚖️", "Qui a le plus ?"]], jeux: [null, TOUT, sans("ordre"), sans("memory")],
  lecon: leconFraction(["rond", "barre"], 4, 3),
  questions(niveau) {
    if (niveau === 1) return tirerF(10).map((f, i) => {
      const [n, d] = f, sur = `${partsSur(f)}`, commun = { sansTrou: true, faute: sur, aide: { titre: sur, figure: () => forme("barre", n, d), texte: `La forme a ${d} parts égales. ${n > 1 ? `${n} parts sont coloriées` : "Une part est coloriée"}.` } };
      if (i % 3 === 0) return { ...commun, objet: dess(f), avant: "Combien de parts sont coloriées ?", dit: "Combien de parts sont coloriées ?", r: sur, leurres: leurresF(f).map(partsSur) };
      if (i % 3 === 1) return { ...versDessin(f, undefined, sur), ...commun };
      return { ...commun, objet: dess(f), avant: "Il y a combien de parts en tout ?", dit: "Il y a combien de parts en tout ?", r: d, leurres: melanger([2, 3, 4, 5, 6, 8].filter(x => x !== d)) };
    });
    if (niveau === 2) return tirerF(10).map((f, i) => {
      const [n, d] = f;
      if (i % 4 === 0) return versFraction(f);
      if (i % 4 === 1) return { avant: enLettres(f), texte: "Touche la bonne fraction.", dit: enLettres(f), sansTrou: true, r: ecrit(f), leurres: [...(n > 1 ? [`${d}/${n}`] : []), ...leurresF(f).map(ecrit)], faute: ecrit(f), aide: dessus(f) };
      const haut = i % 4 === 2, quoi = `Quel est le ${haut ? "numérateur" : "dénominateur"} ?`;
      return { avant: ecrit(f), texte: quoi, dit: quoi, sansTrou: true, r: haut ? n : d, leurres: [haut ? d : n, ...melanger([1, 2, 3, 4, 5, 6, 8, 9].filter(x => x !== n && x !== d))], faute: `${haut ? "numérateur" : "dénominateur"} de ${ecrit(f)}`, aide: { titre: `le ${haut ? "numérateur est en haut" : "dénominateur est en bas"}`, texte: `Dans ${ecrit(f)}, le numérateur est ${n} et le dénominateur est ${d}.` } };
    });
    return Array.from({ length: 8 }, (_, i) => {
      const [a, b] = i % 4 < 2 ? memeDen() : deuxDe(UNITAIRES);
      if (i % 2) { const l = i % 4 === 1 ? trois(Array.from({ length: a[1] - 1 }, (_, k) => [k + 1, a[1]]), 4) : trois(UNITAIRES, 4);
        if (l.length === 4) { const plus = i < 4, m = [...l].sort((x, y) => valeur(x) - valeur(y))[plus ? 3 : 0], quoi = `Quelle est la plus ${plus ? "grande" : "petite"} part de tarte ?`; return { objet: "🥧", texte: quoi, dit: quoi, r: ecrit(m), leurres: l.filter(x => x !== m).map(ecrit), faute: `la plus ${plus ? "grande" : "petite"} : ${ecrit(m)}`, aide: { titre: `${ecrit(m)} est la plus ${plus ? "grande" : "petite"}`, figure: () => forme("rond", ...m), texte: comparer(l[0], l[1]).texte } }; } }
      const [image, quoi] = hasard([["🍕", "de la pizza"], ["🥧", "de la tarte"], ["🍫", "du chocolat"]]), t = `La souris mange ${ecrit(a)} ${quoi}. Le lapin mange ${ecrit(b)} ${quoi}. Qui mange le plus ?`;
      return { objet: image, texte: t, dit: t, r: signe(a, b) === ">" ? "🐭 La souris" : "🐰 Le lapin", fixe: ["🐭 La souris", "🐰 Le lapin", "Autant l'un que l'autre"], faute: `${ecrit(a)} et ${ecrit(b)}`, aide: comparer(a, b) };
    });
  },
  paires: niveau => tirerF(6).map(f => niveau === 2 ? [ecrit(f), enLettres(f)] : [dess(f), niveau === 1 ? partsSur(f) : ecrit(f)]),
  tri(niveau) {
    if (niveau === 3) return { consigne: "Est-ce plus ou moins que la moitié ?", boites: ["Moins que 1/2", "La moitié", "Plus que 1/2"], cartes: [[petites().filter(f => valeur(f) < .5), 0], [FAMILLES[0], 1], [petites().filter(f => valeur(f) > .5), 2]].flatMap(([l, b]) => trois(l).map(f => [dess(f, "barre"), b])) };
    const ds = trois(DS.slice(1)).sort((a, b) => a - b);
    return { consigne: niveau === 1 ? "Il y a combien de parts en tout ?" : "Range chaque fraction.", boites: ds.map(d => niveau === 1 ? `${d} parts` : `Des ${NOMS[d][1]}`), cartes: ds.flatMap((d, b) => niveau === 1 ? trois([...petites([d]).map(f => dess(f, "rond")), ...petites([d]).map(f => dess(f, "barre"))]).map(x => [x, b]) : [[ecrit([1, d]), b], [ecrit([d - 1, d]), b], [dess(hasard(petites([d]))), b]]) };
  },
  chasse(niveau) {
    if (niveau === 1) { const bonnes = trois([2, 3, 4, 6].flatMap(d => [{ dessin: ["rond", 0, d] }, { dessin: ["barre", 0, d] }]), 6); return { consigne: "Touche les 6 formes partagées en parts égales.", cartes: [...bonnes.map(x => [x, true, "parts égales"]), ...[2, 3, 4].map(d => [{ dessin: ["inegal", 0, d] }, false, "parts pas égales"])] }; }
    if (niveau === 2) { const d = hasard([6, 8]), haut = Math.random() < .5, n = hasard([1, 3]); return { consigne: haut ? `Touche les 4 fractions qui ont ${n} au numérateur.` : `Touche les 4 fractions qui ont ${d} au dénominateur.`, cartes: bonsEtFaux(petites(), f => haut ? f[0] === n && f[1] !== 0 : f[1] === d, 4).map(([f, b]) => [ecrit(f), b]) }; }
    return { consigne: "Touche les 5 dessins où plus de la moitié est coloriée.", cartes: bonsEtFaux(petites([3, 4, 6, 8]).filter(f => valeur(f) !== .5), f => valeur(f) > .5, 5).map(([f, b]) => [dess(f, "rond"), b]) };
  },
  vf(niveau) {
    if (niveau === 3) return melanger(Array.from({ length: 8 }, (_, i) => { const p = i % 2 ? memeDen() : deuxDe(UNITAIRES), [a, b] = p.sort((x, y) => (valeur(y) - valeur(x)) * (i < 4 ? 1 : -1)); return { objet: "🍕", texte: `${ecrit(a)} de pizza, c'est plus que ${ecrit(b)}.`, vrai: i < 4, corrige: comparer(a, b).titre, faute: `${ecrit(a)} et ${ecrit(b)}`, figure: () => cote(a, b) }; }));
    return melanger(tirerF(10).map((f, i) => {
      const vrai = i < 5, x = vrai ? f : leurresF(f)[0], [n, d] = f;
      if (niveau === 2 && i % 2 && n !== d) return { texte: `Dans ${ecrit(f)}, le numérateur est ${vrai ? n : d}.`, vrai, corrige: `dans ${ecrit(f)}, le numérateur est ${n}`, faute: `numérateur de ${ecrit(f)}` };
      const dire = niveau === 1 ? partsSur : ecrit;
      return { objet: dess(f), texte: niveau === 1 ? `On a colorié ${dire(x)}.` : `La partie coloriée, c'est ${dire(x)}.`, vrai, corrige: `c'est ${dire(f)}`, faute: dire(f) };
    }));
  },
  ordre(niveau) {
    if (niveau === 1) { const t = hasard(["rond", "barre"]); return { consigne: "Touche les dessins, du moins colorié au plus colorié.", cartes: rangees().map(f => dess(f, t)) }; }
    return Math.random() < .5 ? { consigne: "Touche les parts, de la plus petite à la plus grande.", cartes: UNITAIRES.map(ecrit) } : { consigne: "Touche les parts, de la plus petite à la plus grande.", cartes: rangees().map(ecrit) };
  },
};

/* ---------- 42 · Fraction d'une forme, d'un segment ---------- */
const formeSegment = { ...SOCLE, comp: 42, cahier: [null, "42.2", "42.4", "42.5"], niveaux: [null, ["🔷", "Fraction d'une forme"], ["📏", "Fraction d'un segment"], ["🧩", "Je refais l'unité"]], jeux: [null, TOUT, TOUT, sans("ordre")],
  lecon: leconFraction(["rond", "barre", "segment"], 6, 2),
  consignePaires: n => n === 3 ? "Trouve ce qui manque pour faire 1." : null,
  questions(niveau) {
    const t = () => niveau === 2 ? "segment" : hasard(["rond", "barre"]);
    if (niveau < 3) return tirerF(10).map((f, i) => i % 2 ? versDessin(f, t(), niveau === 2 && i % 4 === 1 ? enLettres(f) : undefined) : versFraction(f, t()));
    return trois(petites([2, 3, 4, 6, 8]), 8).map(([n, d], i) => {
      const f = [n, d], r = [d - n, d], q = { r: ecrit(r), leurres: [...(valeur(f) !== valeur(r) ? [ecrit(f)] : []), ...leurresF(r).filter(x => x + "" !== f + "").map(ecrit)], faute: `${ecrit(f)} + ${ecrit(r)}`, aide: manque(f), dit: "Que manque-t-il pour faire 1 ?" };
      return i % 2 ? { ...q, avant: `${ecrit(f)} +`, apres: "= 1" } : { ...q, objet: dess(f, hasard(["rond", "barre", "segment"])), avant: "Que manque-t-il pour faire 1 ?", sansTrou: true };
    });
  },
  paires: niveau => niveau === 3 ? complements().map(f => [dess(f), ecrit([f[1] - f[0], f[1]])]) : tirerF(6).map((f, i) => [dess(f, niveau === 2 ? "segment" : undefined), i % 2 && niveau === 2 ? enLettres(f) : ecrit(f)]),
  tri(niveau) {
    if (niveau === 3) { const ds = trois([3, 4, 6, 8]).sort((a, b) => a - b); return { consigne: "Que manque-t-il pour faire 1 ?", boites: ds.map(d => ecrit([1, d])), cartes: ds.flatMap((d, b) => [[ecrit([d - 1, d]), b], [dess([d - 1, d], "rond"), b], [dess([d - 1, d], "segment"), b]]) }; }
    const l = tirerF(3), types = niveau === 1 ? ["rond", "barre"] : ["segment", "barre"];
    return { consigne: "Glisse chaque carte vers la bonne fraction.", boites: l.map(ecrit), cartes: l.flatMap((f, b) => [...types.map(t => [dess(f, t), b]), [enLettres(f), b]]) };
  },
  chasse(niveau) {
    if (niveau === 3) {
      const add = (n, k, d) => `${n}/${d} + ${k}/${d}`, bonnes = trois(petites([3, 4, 6, 8]), 5), fausses = trois([4, 6, 8].flatMap(d => petites([d]).flatMap(([n]) => [d - n - 1, d - n + 1].filter(k => k > 0).map(k => [n, k, d]))), 5);
      return { consigne: "Touche les 5 additions qui font 1.", cartes: [...bonnes.map(([n, d]) => [add(n, d - n, d), true]), ...fausses.map(x => [add(...x), false])] };
    }
    const f = hasard([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), types = [niveau === 1 ? "rond" : "segment", "barre"], fam = FAMILLES.find(l => valeur(l[0]) === valeur(f)), bonnes = fam.flatMap(x => types.map(t => dess(x, t)));
    const nb = Math.min(4, bonnes.length), faux = trois(petites().filter(x => valeur(x) !== valeur(f)).flatMap(x => types.map(t => dess(x, t))), 10 - nb);
    return { consigne: `Touche les ${nb} dessins qui montrent ${ecrit(f)}.`, cartes: [...trois(bonnes, nb).map(x => [x, true]), ...faux.map(x => [x, false])] };
  },
  vf(niveau) {
    if (niveau === 3) return melanger(trois(petites([3, 4, 6, 8]), 8).map(([n, d], i) => { const vrai = i < 4, k = vrai ? d - n : d - n + (d - n > 1 && Math.random() < .5 ? -1 : 1); return { texte: `${n}/${d} + ${k}/${d} = 1`, vrai, corrige: manque([n, d]).titre, faute: `${n}/${d} + ${d - n}/${d}`, figure: () => forme("barre", n, d) }; }));
    return melanger(tirerF(10).map((f, i) => { const vrai = i < 5, x = vrai ? f : leurresF(f)[0]; return { objet: dess(f, niveau === 2 ? "segment" : undefined), texte: `C'est ${i % 2 ? enLettres(x) : ecrit(x)}.`, vrai, corrige: `c'est ${ecrit(f)}, ${enLettres(f)}`, faute: ecrit(f) }; }));
  },
  ordre: niveau => ({ consigne: "Touche les dessins, du moins colorié au plus colorié.", cartes: rangees().map(f => dess(f, niveau === 2 ? "segment" : "barre")) }),
};

/* ---------- 43 · Plus petit, égal ou plus grand que 1 ---------- */
const parRapportA1 = { ...SOCLE, comp: 43, cahier: [null, "43.3", "43.1", "43.2"], niveaux: [null, ["🍕", "Avec des dessins"], ["<\u00a0=\u00a0>", "Je compare à 1"], ["🧮", "En haut, en bas"]], jeux: [null, TOUT, TOUT, sans("ordre")],
  lecon: leconFraction(["barre", "rond"], 4, 4, 2),
  consignePaires: n => n === 3 ? "Trouve ce qui manque pour faire 1." : null,
  sortes(nb) { return melanger([...trois(petites(), nb), ...trois(DS.map(d => [d, d]), nb), ...trois(grandes(), nb)]); },
  questions(niveau) {
    const melange = this.sortes(3), mots = ["plus petite que 1", "égale à 1", "plus grande que 1"];
    if (niveau < 3) return melange.map((f, i) => {
      const [n, d] = f, s = SIGNES.indexOf(signe(f, [1, 1]));
      if (i % 3 !== 2) return avecSigne(f, 1, niveau === 1 ? dess(f, "rond") : undefined);
      const autres = trois([petites([d]), [[d, d]], grandes([d])].flatMap((l, k) => k === s ? [] : l), 9), quoi = niveau === 1 ? ["Touche le dessin plus petit que 1.", "Touche le dessin qui montre 1 entier.", "Touche le dessin plus grand que 1."][s] : `Quelle fraction est ${mots[s]} ?`;
      const l = [...autres, ...trois([petites(), DS.map(x => [x, x]), grandes()].flatMap((l, k) => k === s ? [] : l), 6)].filter((x, k, t) => t.findIndex(y => y + "" === x + "") === k);
      return { texte: quoi, dit: quoi, r: niveau === 1 ? dess(f, "barre") : ecrit(f), leurres: l.map(x => niveau === 1 ? dess(x, "barre") : ecrit(x)), faute: `${ecrit(f)} ${SIGNES[s]} 1`, aide: aUn(f) };
    });
    return melange.map((f, i) => {
      const d = f[1], [n] = hasard(petites([d]));
      if (i % 3 === 0) { const t = `Il faut combien de ${NOMS[d][1]} pour faire 1 ?`; return { texte: t, dit: t, r: d, leurres: melanger([1, 2, 3, 4, 5, 6, 8, 10].filter(x => x !== d)), faute: `1 = ${d}/${d}`, aide: aUn([d, d]) }; }
      if (i % 3 === 1) return { avant: `${n}/${d} +`, apres: "= 1", dit: "Que manque-t-il pour faire 1 ?", r: `${d - n}/${d}`, leurres: leurresF([d - n, d]).map(ecrit), faute: `${n}/${d} + ${d - n}/${d}`, aide: manque([n, d]) };
      const s = SIGNES.indexOf(signe(f, [1, 1])), t = `Le numérateur est ${["plus petit que le", "égal au", "plus grand que le"][s]} dénominateur. La fraction est…`;
      return { texte: t, dit: t, r: mots[s], fixe: mots, faute: `${ecrit(f)} ${SIGNES[s]} 1`, aide: aUn(f) };
    });
  },
  paires(niveau) {
    if (niveau === 3) return complements().map(([n, d]) => [`${n}/${d}`, `${d - n}/${d}`]).map(p => p[0] === p[1] ? ["1/2", "un demi"] : p);
    const l = tirerF(6, [...petites(), ...grandes(), ...trois(DS.map(d => [d, d]), 1)]);
    return l.map(f => [niveau === 1 ? dess(f) : enLettres(f), ecrit(f)]);
  },
  tri(niveau) {
    const l = [trois(petites()), trois(DS.map(d => [d, d])), trois(grandes())];
    return { consigne: "Range chaque carte.", boites: ["Plus petit que 1", "Égal à 1", "Plus grand que 1"], cartes: l.flatMap((x, b) => x.map((f, i) => [niveau === 1 ? dess(f, "barre") : niveau === 3 && i ? enLettres(f) : ecrit(f), b])) };
  },
  chasse(niveau) {
    const s = niveau === 1 ? 1 : hasard([0, 1, 2]), l = [...petites(), ...DS.map(d => [d, d]), ...grandes()], nb = s === 1 ? 4 : 5;
    return { consigne: `Touche les ${nb} ${niveau === 1 ? "dessins qui montrent 1 entier" : "fractions " + ["plus petites que 1", "égales à 1", "plus grandes que 1"][s]}.`, cartes: bonsEtFaux(l, f => SIGNES.indexOf(signe(f, [1, 1])) === s, nb).map(([f, b]) => [niveau === 1 ? dess(f, "barre") : niveau === 3 && Math.random() < .5 ? enLettres(f) : ecrit(f), b]) };
  },
  vf(niveau) {
    return melanger(this.sortes(3).map((f, i) => { const s = SIGNES.indexOf(signe(f, [1, 1])), vrai = i % 2 === 0, x = vrai ? s : (s + 1 + i % 2) % 3; return { objet: niveau === 1 ? dess(f, "barre") : undefined, texte: `${niveau === 3 ? enLettres(f)[0].toUpperCase() + enLettres(f).slice(1) : ecrit(f)} est ${["plus petit que", "égal à", "plus grand que"][x]} 1.`, vrai, corrige: aUn(f).titre, faute: `${ecrit(f)} ${SIGNES[s]} 1`, figure: aUn(f).figure }; }));
  },
  ordre(niveau) { const d = hasard([3, 4, 6]), l = trois(Array.from({ length: d + 3 - (d === 3) }, (_, i) => [i + 1, d]), 5).sort((a, b) => a[0] - b[0]); return { consigne: "Touche les cartes, de la plus petite à la plus grande.", cartes: l.map(f => niveau === 1 ? dess(f, "barre") : ecrit(f)) }; },
};

/* ---------- 44 · Ranger et reconnaître les fractions égales ---------- */
const egalesOrdre = { ...SOCLE, comp: 44, cahier: [null, "44.2", "44.1", "44.1"], niveaux: [null, ["🪜", "Je range"], ["🟰", "Les mêmes parts"], ["✏️", "Les fractions égales"]], jeux: [null, TOUT, sans("ordre"), sans("ordre")],
  lecon: leconFraction(["barre", "rond"], 8, 4),
  consignePaires: n => n === 1 ? null : "Trouve les fractions égales.",
  /* Une fraction et une autre, égale, avec un autre dénominateur */
  egales() { return hasard([0, 0, 1, 2, 3, 4].map(k => deuxDe(FAMILLES[k]))); },
  questions(niveau) {
    if (niveau === 1) return Array.from({ length: 10 }, (_, i) => {
      const [a, b] = memeDen();
      if (i % 2 === 0) return avecSigne(a, i % 10 === 8 ? a : b);
      const d = hasard([6, 8]), l = trois(petites([d]), 4).sort((x, y) => x[0] - y[0]), plus = i % 4 === 1, m = l[plus ? 3 : 0], t = `Quelle est la plus ${plus ? "grande" : "petite"} ?`;
      return { texte: t, dit: t, r: ecrit(m), leurres: l.filter(x => x !== m).map(ecrit), faute: `${plus ? "grande" : "petite"} : ${l.map(ecrit).join(" ")}`, aide: { titre: `${ecrit(m)} est la plus ${plus ? "grande" : "petite"}`, figure: () => forme("barre", ...m), texte: `Ce sont toutes des ${NOMS[d][1]} : on regarde le nombre du haut.` } };
    });
    return Array.from({ length: 8 }, (_, i) => {
      const [a, b] = this.egales(), commun = { faute: `${ecrit(a)} = ${ecrit(b)}`, aide: comparer(a, b) };
      if (niveau === 2) { const t = "Où a-t-on colorié la même quantité ?", y = i % 2 ? x => dess(x, "barre") : ecrit; return { ...commun, objet: dess(a, "barre"), avant: i % 2 ? t : "Quelle fraction est égale ?", dit: i % 2 ? t : "Quelle fraction est égale ?", sansTrou: true, r: y(b), leurres: leurresF(b).map(y) }; }
      if (i % 4 === 3) { const p = deuxDe([[1, 2], [1, 3], [1, 4], [1, 6], [1, 8]]); return avecSigne(...(i === 3 ? [a, b] : p)); }
      return { ...commun, avant: `${ecrit(a)} =`, dit: "Quelle fraction est égale ?", r: ecrit(b), leurres: [...leurresF(b).filter(x => x[1] === b[1]), ...leurresF(b)].map(ecrit) };
    });
  },
  paires(niveau) {
    if (niveau === 1) return tirerF(6).map(f => [dess(f), ecrit(f)]);
    return melanger([...FAMILLES.map(l => deuxDe(l)), deuxDe(DS.map(d => [d, d]))]).map(([a, b]) => [niveau === 2 ? dess(a, "barre") : ecrit(a), ecrit(b)]);
  },
  tri(niveau) {
    if (niveau === 1) { const d = 8, k = hasard([4, 5]); return { consigne: "Range chaque fraction.", boites: [`Plus petit que ${k}/${d}`, `Plus grand que ${k}/${d}`], cartes: [...trois([1, 2, 3, 4].filter(n => n < k)).map(n => [`${n}/${d}`, 0]), ...trois([5, 6, 7, 8].filter(n => n > k)).map(n => [`${n}/${d}`, 1])] }; }
    const l = [FAMILLES[0], ...trois(FAMILLES.slice(1), 2)];
    return { consigne: "Range les fractions égales ensemble.", boites: l.map(x => "= " + ecrit(x[0])), cartes: l.flatMap((x, b) => niveau === 2 ? trois(x.slice(1).flatMap(f => [dess(f, "barre"), dess(f, "rond")]), 2).map(y => [y, b]) : [...x.slice(1).map(f => [ecrit(f), b]), [enLettres(x[1]), b]]) };
  },
  chasse(niveau) {
    if (niveau === 1) { const k = hasard([3, 4, 5]), l = Array.from({ length: 8 }, (_, i) => [i + 1, 8]).filter(f => f[0] !== k).flatMap(f => [ecrit(f), dess(f, "barre")].map(x => ({ x, f }))); return { consigne: `Touche les 5 cartes plus grandes que ${k}/8.`, cartes: bonsEtFaux(l, o => o.f[0] > k, 5).map(([o, b]) => [o.x, b]) }; }
    if (niveau === 2) { const fam = hasard(FAMILLES), bonnes = trois(fam.flatMap(f => [dess(f, "barre"), dess(f, "rond")]), 4), v = valeur(fam[0]); return { consigne: `Touche les 4 dessins où ${ecrit(fam[0])} est colorié.`, cartes: [...bonnes.map(x => [x, true]), ...trois(petites().filter(f => valeur(f) !== v), 6).map(f => [dess(f), false])] }; }
    const bonnes = trois(FAMILLES.flatMap(l => l.slice(1).map(f => [l[0], f])), 5), fausses = trois(FAMILLES.flatMap(l => petites([4, 6, 8]).filter(f => valeur(f) !== valeur(l[0])).map(f => [l[0], f])), 5);
    return { consigne: "Touche les 5 égalités justes.", cartes: [...bonnes.map(p => [p.map(ecrit).join(" = "), true]), ...fausses.map(p => [p.map(ecrit).join(" = "), false])] };
  },
  vf(niveau) {
    return melanger(Array.from({ length: 8 }, (_, i) => {
      const vrai = i < 4;
      if (niveau === 1) { let [a, b] = memeDen(); if ((valeur(a) > valeur(b)) !== vrai) [a, b] = [b, a]; return { texte: `${ecrit(a)} est plus grand que ${ecrit(b)}.`, vrai, corrige: comparer(a, b).titre, faute: `${ecrit(a)} et ${ecrit(b)}`, figure: () => cote(a, b) }; }
      const [a, b] = this.egales(), x = vrai ? b : leurresF(b)[0];
      return { objet: niveau === 2 ? dess(a, "barre") : undefined, texte: niveau === 2 ? `C'est la même quantité que ${ecrit(x)}.` : `${ecrit(a)} = ${ecrit(x)}`, vrai, corrige: `${ecrit(a)} = ${ecrit(b)}`, faute: `${ecrit(a)} = ${ecrit(b)}`, figure: () => cote(a, "=", b) };
    }));
  },
  ordre: () => ({ consigne: "Touche les fractions, de la plus petite à la plus grande.", cartes: rangees().map(ecrit) }),
};

/* ---------- 45 · La moitié et le double ---------- */
const SITUATIONS = [
  [["🍬", n => `Un paquet contient ${n} bonbons. Combien y a-t-il de bonbons dans 2 paquets ?`], ["📖", n => `Lundi, je lis ${n} pages. Mardi, j'en lis le double. Combien de pages est-ce que je lis mardi ?`], ["🎟️", n => `Une entrée coûte ${n} €. Combien coûtent 2 entrées ?`]],
  [["🍪", n => `Il y a ${n} biscuits. On en mange la moitié. Combien de biscuits mange-t-on ?`], ["🎈", n => `On partage ${n} ballons entre 2 enfants. Combien de ballons chacun reçoit-il ?`], ["🧸", n => `Un jouet coûte ${n} €. Aujourd'hui, il est à moitié prix. Combien coûte-t-il ?`]]];
const DOUBLES = [n => `2 sacs de ${n} billes`, n => `le double de ${n} €`, n => `2 fois ${n} pas`], MOITIES = [n => `${n} billes pour 2 enfants`, n => `${n} € à moitié prix`, n => `la moitié de ${n} pas`];
const PETITS_N = [3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50];
const doubleMoitie = { ...SOCLE, comp: 45, vitesse: [0, 6, 7, 12], but: [0, 10, 9, 5], titreLecon: "👀 Je regarde", niveaux: [null, ["×2 :2", "Double et moitié"], ["½", "La moitié en fraction"], ["🎈", "Les petits problèmes"]], jeux: [null, TOUT, TOUT, sans("ordre", "chasse")],
  nomPaire: p => `${p[0]} : ${p[1]}`,
  lecon() {
    let n = 4;
    const zone = el("div", { class: "lecon" }), rang = () => el("div", { class: "billes" }, ...Array.from({ length: n }, () => el("i")));
    function montrer() {
      const t = `Le double de ${n}, c'est ${2 * n}. La moitié de ${2 * n}, c'est ${n}.`;
      zone.replaceChildren(el("div", { class: "deuxRangs" }, rang(), rang()), el("div", { class: "leconTexte" }, el("p", { class: "calcul" }, `2 × ${n} = ${2 * n}`), el("p", { class: "calcul" }, riche(`${2 * n}/2 = ${n}`)), el("p", { class: "enonce" }, t), ecouter(t),
        el("div", { class: "pied" }, bouton("−", () => { n = Math.max(1, n - 1); montrer(); }, "btn grand doux", { "aria-label": "Moins" }), bouton("+", () => { n = Math.min(10, n + 1); montrer(); }, "btn grand doux", { "aria-label": "Plus" }))));
    }
    montrer();
    return [scene("Ajoute des billes et observe !"), zone];
  },
  proches: r => melanger([r + 1, r - 1, r + 2, r + 10, r * 2, ...(r % 2 ? [] : [r / 2])]).filter(x => x > 0 && x !== r),
  aider: (n, dbl) => ({ titre: dbl ? `le double de ${n}, c'est ${2 * n}` : `la moitié de ${2 * n}, c'est ${n}`, texte: dbl ? `2 × ${n} = ${n} + ${n} = ${2 * n}` : `${2 * n} : 2 = ${n}, car ${n} + ${n} = ${2 * n}` }),
  /* Une bonne ou une mauvaise égalité */
  egalite(n, i, niveau, vrai) { const dbl = niveau === 1 && i % 2 === 0, r = dbl ? 2 * n : n, x = vrai ? r : this.proches(r)[0], g = dbl ? `double de ${n}` : niveau === 1 ? `moitié de ${2 * n}` : `${2 * n}/2`; return { texte: `${g} = ${x}`, corrige: `${g} = ${r}`, vrai, faute: g }; },
  questions(niveau) {
    return trois(PETITS_N, niveau === 3 ? 8 : 10).map((n, i) => {
      const dbl = niveau !== 2 && i % 2 === 0, r = dbl ? 2 * n : n, commun = { r, clavier: true, leurres: this.proches(r), faute: dbl ? `double de ${n}` : `moitié de ${2 * n}`, aide: this.aider(n, dbl) };
      if (niveau === 1) return { ...commun, avant: dbl ? `Le double de ${n} =` : `La moitié de ${2 * n} =`, dit: dbl ? `Quel est le double de ${n} ?` : `Quelle est la moitié de ${2 * n} ?` };
      if (niveau === 2) return i % 2 ? { ...commun, avant: `${2 * n}/2 =`, dit: `Quelle est la moitié de ${2 * n} ?` } : { avant: `La moitié de ${2 * n}`, texte: "Touche la bonne fraction.", dit: `Quelle fraction montre la moitié de ${2 * n} ?`, sansTrou: true, r: `${2 * n}/2`, leurres: [`2/${2 * n}`, ...(n === 2 ? [] : [`${n}/2`]), `${4 * n}/2`], faute: `${2 * n}/2`, aide: { titre: `la moitié de ${2 * n} = ${2 * n}/2 = ${n}`, texte: `Prendre la moitié, c'est partager en 2 : ${2 * n} : 2 = ${n}.` } };
      const [image, t] = hasard(SITUATIONS[dbl ? 0 : 1]), texte = t(dbl ? n : 2 * n);
      return { ...commun, objet: image, texte, dit: texte };
    });
  },
  paires(niveau) {
    const l = trois(PETITS_N.slice(0, 11), 11), pris = new Set(), r = [];
    for (const n of l) { const dbl = niveau !== 2 && r.length % 2 === 0, x = dbl ? 2 * n : n; if (r.length === 6 || pris.has(x)) continue; pris.add(x); r.push([niveau === 1 ? dbl ? `double de ${n}` : `moitié de ${2 * n}` : niveau === 2 ? `${2 * n}/2` : dbl ? DOUBLES[r.length / 2](n) : MOITIES[(r.length - 1) / 2](2 * n), String(x)]); }
    return r;
  },
  tri(niveau) {
    if (niveau === 3) { const l = trois(PETITS_N, 6); return { consigne: "Que faut-il calculer ?", boites: ["Le double", "La moitié"], cartes: l.map((n, i) => i % 2 ? [[n => `${n} billes à partager en 2`, n => `${n} € à moitié prix`, n => `${n} cartes pour 2 joueurs`][(i - 1) / 2](2 * n), 1] : [[n => `2 sacs de ${n} billes`, n => `2 entrées à ${n} €`, n => `2 tours de ${n} minutes`][i / 2](n), 0]) }; }
    const l = trois(niveau === 1 ? [6, 8, 10, 12, 14, 16, 20] : PETITS_N).sort((a, b) => a - b);
    return { consigne: "Glisse chaque carte vers le bon résultat.", boites: l.map(r => "= " + r), cartes: l.flatMap((r, b) => (niveau === 1 ? [`double de ${r / 2}`, `moitié de ${2 * r}`, `2 × ${r / 2}`] : [`${2 * r}/2`, `moitié de ${2 * r}`, `${2 * r} : 2`]).map(x => [x, b])) };
  },
  chasse(niveau) { return { consigne: "Touche les 5 égalités justes.", cartes: trois(PETITS_N, 10).map((n, i) => { const e = this.egalite(n, i, niveau, i < 5); return [e.texte, e.vrai, e.faute]; }) }; },
  vf(niveau) {
    if (niveau < 3) return melanger(trois(PETITS_N, 10).map((n, i) => this.egalite(n, i, niveau, i < 5)));
    return melanger(trois(PETITS_N, 8).map((n, i) => { const vrai = i < 4, dbl = i % 2 === 0, k = i >> 1 & 1, r = dbl ? 2 * n : n, x = vrai ? r : this.proches(r)[0];
      return { objet: dbl ? "🍬" : "🎈", texte: dbl ? `2 paquets de ${n} bonbons, cela fait ${x} bonbons.` : `On partage ${2 * n} ballons entre 2 enfants : chacun en reçoit ${x}.`, vrai, corrige: this.aider(n, dbl).texte.split(k ? "," : ",")[0], faute: dbl ? `double de ${n}` : `moitié de ${2 * n}` }; }));
  },
  ordre(niveau) {
    const l = trois(PETITS_N.filter(n => n % 2 === 0), 5).sort((a, b) => a - b);
    return { consigne: "Calcule, puis touche les cartes du plus petit résultat au plus grand.", cartes: l.map((n, i) => niveau === 2 ? `${2 * n}/2` : i % 2 ? `double de ${n / 2}` : `moitié de ${2 * n}`) };
  },
};

Object.assign(MAISON, { pg5t2y9en23: cestQuoi, pfwj6i42a23: formeSegment, puhf3509n23: parRapportA1, pqgbt7gij23: egalesOrdre, pmh3s403c23: doubleMoitie });
