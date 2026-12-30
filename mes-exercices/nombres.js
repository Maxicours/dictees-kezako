"use strict";
/* Nombres et opérations (cahier 1 à 21) et dictées de nombres.
   Presque tout repose sur une idée : un nombre a plusieurs écritures (« 3 C 4 D 5 U », « 300 + 40 + 5 », « 340 + 5 »…).
   Un niveau = val() qui tire un nombre + formes(r) qui donne ses écritures. Tous les styles de jeux en sortent. */
const ecrireNombre = n => n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
/* En lettres, comme en Belgique (septante, nonante) et avec les traits d'union partout (orthographe de 1990) */
const PETITS_MOTS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
const DIZAINES = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "septante", "quatre-vingt", "nonante"];
function enMots(n, suite = false) { // suite : suivi de « mille », donc sans s à cent et vingt
  if (n >= 1000) { const k = Math.floor(n / 1000), r = n % 1000; return (k > 1 ? enMots(k, true) + "-" : "") + "mille" + (r ? "-" + enMots(r) : ""); }
  if (n >= 100) { const c = Math.floor(n / 100), r = n % 100; return (c > 1 ? PETITS_MOTS[c] + "-" : "") + "cent" + (r ? "-" + enMots(r, suite) : c > 1 && !suite ? "s" : ""); }
  if (n < 20) return PETITS_MOTS[n];
  const d = Math.floor(n / 10), u = n % 10;
  return DIZAINES[d] + (u ? (u === 1 && d !== 8 ? "-et-un" : "-" + PETITS_MOTS[u]) : d === 8 && !suite ? "s" : "");
}
/* Pour la voix : 75 se dit « septante-cinq » (une voix de France dirait « soixante-quinze ») */
const nombresBelges = t => t.replace(/\d{1,3}(?:[ \u00a0]\d{3})+|\d+/g, x => { const n = +x.replace(/\D/g, ""), belge = k => [7, 9].includes(Math.floor(k % 100 / 10)); return n < 1e6 && (n >= 10000 || belge(n) || belge(Math.floor(n / 1000))) ? enMots(n) : x; });
/* Droite graduée : 10 intervalles, les deux bouts écrits, une flèche au rang k */
const dessinDroite = (debut, pas, k) => dessin(`<svg viewBox="0 0 220 92" role="img" aria-label="Droite de ${debut} à ${debut + 10 * pas}"><path d="M8 50H212" stroke="#25304f" stroke-width="4"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${20 + 18 * i} ${i % 5 ? 43 : 37}V${i % 5 ? 57 : 63}" stroke="#25304f" stroke-width="3"/>`).join("")}<path d="M${20 + 18 * k} 34l-10-16h7V3h6v15h7Z" fill="#e5484d"/><g font-size="24" font-weight="800" fill="#25304f"><text x="4" y="88">${debut}</text><text x="216" y="88" text-anchor="end">${debut + 10 * pas}</text></g></svg>`, "horloge forme large");

const Nombres = (() => {
  const n = ecrireNombre, al = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), unique = l => [...new Set(l)], RANGS = [[1000, "UM"], [100, "C"], [10, "D"], [1, "U"]];
  const chiffre = (r, p) => Math.floor(r / p) % 10, rangsDe = r => RANGS.filter(([p]) => p === 1000 ? r >= 1000 : chiffre(r, p)).map(([p, l]) => [p === 1000 ? Math.floor(r / 1000) : chiffre(r, p), p, l]);
  /* Écritures d'un nombre */
  const cdu = r => rangsDe(r).map(([c, , l]) => `${c} ${l}`).join(" "), somme = r => rangsDe(r).map(([c, p]) => n(c * p)).join(" + ");
  const cduMele = r => { const l = rangsDe(r).map(([c, , x]) => `${c} ${x}`); return l.length < 2 ? l[0] : [...l.slice(1), l[0]].join(" "); };
  const groupes = r => { const l = []; if (r >= 100) l.push(`${n(Math.floor(r / 10))} D` + (r % 10 ? ` ${r % 10} U` : "")); if (r >= 1000) l.push(`${Math.floor(r / 100)} C` + (r % 100 ? " " + cdu(r % 100) : "")); return l; };
  const voisins = r => [`juste après ${n(r - 1)}`, `juste avant ${n(r + 1)}`, `entre ${n(r - 1)} et ${n(r + 1)}`];
  /* Ajouter ou enlever à un seul rang, sans passage (valeur de position) */
  const parRang = (r, max) => RANGS.filter(([p]) => p * 10 <= max).flatMap(([p]) => { const c = chiffre(r, p), l = []; if (c) { const k = al(1, c) * p; if (r - k > 0) l.push(`${n(r - k)} + ${n(k)}`); } if (c < 9) { const k = al(1, 9 - c) * p; if (r + k < max) l.push(`${n(r + k)} − ${n(k)}`); } return l; });
  const autreOrdre = r => { const s = String(r).split(""); for (const i of melanger(s.slice(1).map((_, k) => k))) if (s[i] !== s[i + 1] && !(i === 0 && s[1] === "0")) { [s[i], s[i + 1]] = [s[i + 1], s[i]]; return [+s.join("")]; } return []; };
  function leurresN(r) {
    const l = r < 20 ? [1, 2, 3, 10] : r < 100 ? [1, 10, 2] : r % 100 === 0 ? [100, 10, r >= 1000 ? 1000 : 200] : r % 10 === 0 ? [10, 100, 20] : r < 1000 ? [10, 100, 1] : [100, 1000, 10, 1];
    return unique([...autreOrdre(r), ...melanger(l.flatMap(x => [r + x, r - x])), r + 4, r + 5]).filter(x => x !== r && x >= (r < 11 ? 0 : 1));
  }

  /* L'explication suit l'écriture montrée : elle est toujours calculée avec les nombres de la question */
  const lire = x => +x.replace(/\D/g, "");
  function explique(g, r) {
    let m;
    if ((m = /^([\d\u00a0]+) ([+−]) (\d{3})$/.exec(g)) && lire(m[3]) % 100) { const a = lire(m[1]), b = lire(m[3]), c = b - b % 100, x = m[2] === "+" ? a + c : a - c; return `D'abord les centaines : ${n(a)} ${m[2]} ${c} = ${n(x)}. Puis le reste : ${n(x)} ${m[2]} ${b % 100} = ${n(r)}.`; }
    if (m = /^([\d\u00a0]+) ([+−×:]) ([\d\u00a0]+)$/.exec(g)) {
      const a = lire(m[1]), b = lire(m[3]), d = b - b % 10, u = b % 10;
      if (m[2] === "+") return b < 10 && a % 10 + b > 10 && a % 10 ? `Je complète la dizaine : ${n(a)} + ${10 - a % 10} = ${n(a + 10 - a % 10)}. Puis encore ${b - 10 + a % 10} : ${n(r)}.` : u && d && b < 100 ? `D'abord les dizaines : ${n(a)} + ${d} = ${n(a + d)}. Puis les unités : ${n(a + d)} + ${u} = ${n(r)}.` : `J'ajoute seulement ${quoi(b)}.`;
      if (m[2] === "−") return b < 10 && a % 10 && b > a % 10 ? `Je descends à la dizaine : ${n(a)} − ${a % 10} = ${n(a - a % 10)}. Puis encore ${b - a % 10} : ${n(r)}.` : u && d && b < 100 ? `D'abord les dizaines : ${n(a)} − ${d} = ${n(a - d)}. Puis les unités : ${n(a - d)} − ${u} = ${n(r)}.` : `J'enlève seulement ${quoi(b)}. Je vérifie : ${n(r)} + ${n(b)} = ${n(a)}.`;
      if (m[2] === "×") { const [x, z] = /^10+$/.test(b) ? [a, b] : [b, a]; if (/^10+$/.test(z)) { const s = String(z).length - 1; return `Chaque chiffre de ${n(x)} avance de ${s} rang${s > 1 ? "s" : ""} vers la gauche : il vaut ${n(z)} fois plus.`; }
        const [p, t] = a > 10 ? [b, a] : [a, b], D = t - t % 10; return t > 10 && t % 10 ? `${p} × ${D} = ${p * D} et ${p} × ${t % 10} = ${p * (t % 10)}. Ensemble : ${p * D} + ${p * (t % 10)} = ${n(r)}.` : `${a} fois ${b}, c'est ${n(r)}.`; }
      return /^10+$/.test(b) ? `Chaque chiffre recule de ${String(b).length - 1} rang${b > 10 ? "s" : ""}. Je vérifie : ${n(r)} × ${n(b)} = ${n(a)}.` : `Je vérifie avec la table : ${n(r)} × ${b} = ${n(a)}.`;
    }
    if (m = /^\? ([+−]) (\S+) = (\S+)$/.exec(g) || /^(\S+) ([+−]) \? = (\S+)$/.exec(g)) {
      if (g[0] === "?") { const b = lire(m[2]), t = lire(m[3]); return m[1] === "+" ? `De ${b} à ${t}, il y a ${r}. Je vérifie : ${r} + ${b} = ${t}.` : `Je fais le chemin inverse, avec + : ${t} + ${b} = ${r}.`; }
      const a = lire(m[1]), t = lire(m[3]); return m[2] === "+" ? `De ${a} à ${t}, il y a ${r}. Je vérifie : ${a} + ${r} = ${t}.` : `De ${t} à ${a}, il y a ${r}. Je vérifie : ${t} + ${r} = ${a}.`;
    }
    if (/…$/.test(g)) { const [a, b] = g.split(", ").map(lire), k = Math.abs(b - a), z = lire(g.split(", ")[2]); return b > a ? `On avance de ${k} : ${z} + ${k} = ${r}.` : `On recule de ${k} : ${z} − ${k} = ${r}.`; }
    if (/bonds/.test(g)) { const [, a, k] = /(\d+) bonds de (\d+)/.exec(g), d = +(/^(\d+) \+/.exec(g)?.[1] || 0); return `${d ? `Je pars de ${d}. ` : ""}Je compte par ${k} : ${Array.from({ length: Math.min(+a, 10) }, (_, i) => d + (i + 1) * k).join(", ")}.`; }
    if (/^(juste|entre)/.test(g)) return `Je compte : ${n(r - 1)}, ${n(r)}, ${n(r + 1)}.`;
    const l = [...g.matchAll(/(\d+) (UM|C|D|U)/g)].map(x => [+x[1], x[2]]), P = { UM: 1000, C: 100, D: 10, U: 1 };
    if (l.length === 1 && l[0][0] > 9) return `10 ${l[0][1]} font 1 ${{ C: "UM", D: "C", U: "D" }[l[0][1]]}. ${g}, c'est ${l[0][1] === "D" && r % 100 === 0 && r >= 1000 ? r / 100 + " C, donc " : ""}${cdu(r)} : ${n(r)}.`;
    if (l.some(x => x[0] > 9)) return `${l.map(([c, x]) => `${c} ${x} = ${n(c * P[x])}`).join(", ")}. Ensemble : ${n(r)}.`;
    return tableau(r);
  }
  const quoi = b => { const l = rangsDe(b); return l.length === 1 ? `${l[0][0]} ${NOMS_RANGS[l[0][2]][l[0][0] > 1 ? 1 : 0]}` : n(b); };
  const NOMS_RANGS = { UM: ["unité de mille", "unités de mille"], C: ["centaine", "centaines"], D: ["dizaine", "dizaines"], U: ["unité", "unités"] };
  function tableau(r) {
    const l = rangsDe(r), haut = r >= 1000 ? 1000 : r >= 100 ? 100 : 10, trous = RANGS.filter(([p]) => p < haut && !chiffre(r, p)).map(([, x]) => NOMS_RANGS[x][0]);
    if (r < 10) return `${enMots(r)}, c'est ${r}.`;
    return (l.length > 1 ? `${l.map(([c, p, x]) => `${n(c)} ${x} = ${n(c * p)}`).join(", ")}. Ensemble : ${n(r)}.` : `${l[0][0]} ${l[0][2]} = ${n(r)}.`) + (trous.length ? ` Pas ${trous.map(x => (x === "unité" ? "d'" : "de ") + x).join(" ni ")} : j'écris 0.` : "");
  }
  const parler = g => g.replace(/ × /g, " fois ").replace(/ − /g, " moins ").replace(/ : /g, " divisé par ").replace(/ \+ /g, " plus ").replace(/\?/g, "combien").replace(/ = /g, " égale ").replace(/, …$/, ", et ensuite ?").replace(/(\d) (UM|C|D|U)\b/g, (_, c, x) => `${c} ${NOMS_RANGS[x][1]}`.replace(/^1 (\S+)s$/, (_, y) => "une " + y).replace(/^1 unités/, "une unité"));
  const phraseDe = (g, v) => { const x = typeof v === "number" ? n(v) : v; return /[?…]/.test(g) ? g.replace(/[?…]/, x) : /[a-zé]{3}/.test(g) ? `${g} → ${x}` : `${g} = ${x}`; };
  const fauteDe = (g, r) => g.length <= 26 ? g : typeof r === "number" ? n(r) : g.slice(0, 26);
  /* nb tirages différents (g et r tous différents tant que c'est possible) */
  function tirer(nb, un, memeR = false) {
    const l = [];
    for (let i = 0; l.length < nb && i < 3000; i++) { const f = un(); if (f && !l.some(x => x.g === f.g || (x.r === f.r && !(memeR && i > 300)))) l.push(f); }
    return l;
  }
  const numerique = f => typeof f.r === "number";

  /* ---------- Les types de niveau ---------- */
  /* Calculer, lire, écrire un nombre */
  function calculs({ val, formes, un, jeux = TOUT, touches = false, leurres = leurresN, tri, dictee = false, texte, dit, vf }) {
    un ||= () => { const r = val(), l = formes(r); return l.length ? { g: hasard(l), r } : null; };
    const plus = f => ({ ...f, leurres: f.leurres || leurres(f.r, f.g), aide: f.aide || { titre: phraseDe(f.g, f.r), texte: explique(f.g, f.r) }, phrase: f.phrase || (v => phraseDe(f.g, v)) });
    const faits = (nb, meme) => tirer(nb, un, meme).map(plus);
    const vraisFaux = nb => { const l = []; for (const f of faits(nb * 3, true)) { const vrai = l.length < nb / 2, x = { vrai, texte: f.phrase(vrai ? f.r : f.leurres[0]), corrige: f.phrase(f.r), faute: fauteDe(f.g, f.r) }; if (l.length < nb && !l.some(y => y.texte === x.texte)) l.push(x); } return l; };
    return {
      jeux,
      questions: () => faits(10, true).map((f, i) => {
        const [avant, apres] = f.g.split(/[?…]/), trou = /[?…]/.test(f.g);
        if (dictee) return { dictee: true, texte: texte || (touches ? "Écoute, puis touche le nombre." : "Écoute, puis écris le nombre."), dit: dit ? dit(f.r) : enMots(f.r), r: f.r, clavier: !touches, leurres: f.leurres, faute: n(f.r), aide: { titre: `${dit ? dit(f.r) : enMots(f.r)} → ${n(f.r)}`, texte: tableau(f.r) } };
        return { avant: f.avant ? f.avant : trou ? avant.trim() : f.g + (/[a-zé]{3}/.test(f.g) ? "" : " ="), apres: trou ? apres.trim() : "", dit: parler(f.avant || f.g), r: f.r, clavier: numerique(f) && !touches && i > 2, sansTrou: !numerique(f), leurres: f.leurres, faute: fauteDe(f.g, f.r), aide: f.aide };
      }),
      paires: () => faits(6).map(f => [f.g, numerique(f) ? n(f.r) : f.r]),
      vf: () => dictee ? melanger(faits(10, true).map((f, i) => { const vrai = i < 5; return { dictee: true, texte: `Tu entends ${n(vrai ? f.r : f.leurres[0])}.`, dit: enMots(f.r), vrai, corrige: `${enMots(f.r)} → ${n(f.r)}`, faute: n(f.r) }; })) : melanger(vraisFaux(10)),
      chasse: () => ({ consigne: "Touche les 5 cartes justes.", cartes: vraisFaux(10).map(x => [x.texte, x.vrai, x.faute]) }),
      ordre: () => ({ consigne: "Touche les cartes du plus petit nombre au plus grand.", cartes: faits(5).sort((a, b) => a.r - b.r).map(f => f.g) }),
      tri: tri || (() => {
        const l = tirer(3, () => { const r = val(), x = unique(formes(r)); return x.length >= 3 ? { g: melanger(x).slice(0, 3).join("|"), r } : null; }).sort((a, b) => a.r - b.r);
        return { consigne: "Glisse chaque carte vers le bon nombre.", boites: l.map(f => "= " + n(f.r)), cartes: l.flatMap((f, b) => f.g.split("|").map(x => [x, b])) };
      }),
    };
  }

  /* Comparer et ordonner */
  function compares({ val, formes, max }) {
    const autre = r => { for (;;) { const x = hasard([...autreOrdre(r), ...leurresN(r)]); if (x > 0 && x <= max) return x; } };
    const pareil = ["mille", "centaines", "dizaines", "unités"];
    const aide = (a, b) => {
      const A = String(a), B = String(b), s = a < b ? "<" : a > b ? ">" : "=", titre = `${n(a)} ${s} ${n(b)}`;
      if (s === "=") return { titre: `${n(a)} = ${n(a)}`, texte: tableau(a) + " C'est le même nombre." };
      if (A.length !== B.length) return { titre, texte: `${n(Math.max(a, b))} a plus de chiffres : c'est le plus grand.` };
      const i = [...A].findIndex((c, k) => c !== B[k]), rang = pareil[4 - A.length + i];
      return { titre, texte: `${i ? "Le début est pareil. " : ""}Je compare les ${rang === "mille" ? "unités de mille" : rang}. ${A[i]} est plus ${a < b ? "petit" : "grand"} que ${B[i]}.` };
    };
    const autour = (nb, tete) => { const s = val(), l = { p: new Set(), g: new Set() }; for (let i = 0; i < 4000 && (l.p.size < nb || l.g.size < nb); i++) { const x = i % 2 ? autre(s) : val(); if (x < s && l.p.size < nb) l.p.add(x); if (x > s && l.g.size < nb) l.g.add(x); } return l.p.size < nb || l.g.size < nb ? autour(nb) : [s, [...l.p], [...l.g]]; };
    return {
      jeux: TOUT,
      questions: () => tirer(10, () => { const r = val(); return { g: n(r), r }; }).map((f, i) => { const egal = i === 0, b = egal ? f.r : autre(f.r), d = egal ? hasard(formes(f.r)) : n(b); return { avant: n(f.r), apres: d, dit: `${f.r}, puis ${parler(d)} : plus petit, égal ou plus grand ?`, r: f.r < b ? "<" : f.r > b ? ">" : "=", fixe: SIGNES, faute: `${n(f.r)} et ${n(b)}`, aide: aide(f.r, b) }; }),
      paires: () => tirer(6, () => { const r = val(); return { g: hasard(voisins(r)), r }; }).map(f => [f.g, n(f.r)]),
      vf: () => melanger(tirer(10, () => { const r = val(); return { g: n(r), r }; }).map((f, i) => { const b = autre(f.r), vrai = i < 5, petit = (f.r < b) === vrai; return { texte: `${n(f.r)} est plus ${petit ? "petit" : "grand"} que ${n(b)}.`, vrai, corrige: `${n(f.r)} est plus ${f.r < b ? "petit" : "grand"} que ${n(b)}.`, faute: `${n(f.r)} et ${n(b)}` }; })),
      chasse: () => { const [s, p, g] = autour(5), grand = Math.random() < .5; return { consigne: `Touche les 5 nombres plus ${grand ? "grands" : "petits"} que ${n(s)}.`, cartes: [...p.map(x => [n(x), !grand]), ...g.map(x => [n(x), grand])] }; },
      tri: () => { const [s, p, g] = autour(4); return { consigne: "Glisse chaque nombre dans la bonne boîte.", boites: [`Plus petit que ${n(s)}`, `Plus grand que ${n(s)}`], cartes: [...p.map(x => [n(x), 0]), ...g.map(x => [n(x), 1])] }; },
      ordre: () => { const [s, p, g] = autour(2), l = [...p, s, ...g].sort((a, b) => a - b), monte = Math.random() < .5; return { consigne: monte ? "Touche les nombres du plus petit au plus grand." : "Touche les nombres du plus grand au plus petit.", cartes: (monte ? l : l.reverse()).map(n) }; },
    };
  }

  /* Problèmes : [image, histoire, question, conclusion, version courte], A et B = les nombres, V = la réponse */
  const HISTOIRES = {
    "+": [["🔵", "Tom a A billes. Il en gagne B.", "Combien de billes a-t-il maintenant ?", "Il a maintenant V billes.", "A billes, j'en gagne B"], ["🚆", "Il y a A personnes dans le train. B personnes montent.", "Combien de personnes y a-t-il maintenant ?", "Il y a maintenant V personnes.", "A personnes, B montent"],
      ["📖", "J'ai lu A pages hier et B pages aujourd'hui.", "Combien de pages ai-je lues en tout ?", "En tout, j'ai lu V pages.", "A pages hier, B aujourd'hui"], ["🛒", "J'achète un jeu à A € et un sac à B €.", "Combien d'euros vais-je payer ?", "Je paie V €.", "un jeu à A €, un sac à B €"]],
    "−": [["🔵", "Lina a A billes. Elle en perd B.", "Combien de billes lui reste-t-il ?", "Il lui reste V billes.", "A billes, j'en perds B"], ["🚆", "Il y a A personnes dans le train. B personnes descendent.", "Combien de personnes reste-t-il ?", "Il reste V personnes.", "A personnes, B descendent"],
      ["📖", "Mon livre a A pages. J'en ai lu B.", "Combien de pages me reste-t-il à lire ?", "Il me reste V pages.", "livre de A pages, B déjà lues"], ["🚲", "Un vélo coûte A €. J'ai déjà B €.", "Combien d'euros me manque-t-il ?", "Il me manque V €.", "un vélo à A €, j'ai B €"]],
    "×": [["📦", "Il y a A boîtes de B crayons.", "Combien de crayons y a-t-il en tout ?", "Il y a V crayons.", "A boîtes de B crayons"], ["🎟️", "J'achète A tickets à B € chacun.", "Combien d'euros vais-je payer ?", "Je paie V €.", "A tickets à B € chacun"],
      ["🌳", "On plante A rangées de B arbres.", "Combien d'arbres y a-t-il en tout ?", "Il y a V arbres.", "A rangées de B arbres"], ["🧱", "Je fais A tours de B blocs.", "Combien de blocs me faut-il ?", "Il me faut V blocs.", "A tours de B blocs"]],
    ":": [["🍪", "On partage A biscuits entre B enfants.", "Combien de biscuits reçoit chaque enfant ?", "Chaque enfant reçoit V biscuits.", "A biscuits pour B enfants"], ["🥚", "On range A œufs par B.", "Combien de paquets cela fait-il ?", "Cela fait V paquets.", "A œufs rangés par B"],
      ["📚", "Je range A livres sur B étagères, autant sur chacune.", "Combien de livres y a-t-il par étagère ?", "Il y a V livres par étagère.", "A livres sur B étagères"], ["🃏", "On distribue A cartes à B joueurs.", "Combien de cartes reçoit chaque joueur ?", "Chaque joueur reçoit V cartes.", "A cartes pour B joueurs"]],
  };
  const FAIRE = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, ":": (a, b) => a / b };
  const BOITES = { "+": "J'ajoute +", "−": "J'enlève −", "×": "Je multiplie ×", ":": "Je partage :" }, VERBES = { "+": "ajouter", "−": "enlever", "×": "multiplier", ":": "partager" };
  const SENS = { "+": "On ajoute : à la fin, il y en a plus.", "−": "On cherche ce qui reste ou ce qui manque : on enlève.", "×": "C'est plusieurs fois la même quantité.", ":": "On fait des parts égales." };
  /* nombres : { signe: () => [a, b] }. choisir : l'élève choisit le calcul au lieu de donner la réponse. */
  function problemes(nombres, choisir = false) {
    const ops = Object.keys(nombres), JX = ["entrainement", "assoc", "memory", "chasse", "vf", "tri", "course", "chrono"].filter(j => choisir || (j !== "chasse" && j !== "memory" && (j !== "tri" || ops.length > 1)));
    const un = (op, h) => { const [a, b] = nombres[op](), v = FAIRE[op](a, b), dans = (t, x = v) => t.replace(/\b[ABV]\b/g, z => n({ A: a, B: b, V: x }[z])), t = h.map((x, i) => i ? x : x), g = `${n(a)} ${op} ${n(b)}`; return { op, a, b, r: v, g, image: t[0], recit: dans(t[1]), question: dans(t[2]), fin: x => dans(t[3], x), court: dans(t[4]) }; };
    /* nb histoires, en alternant les opérations puis les modèles */
    const tire = (nb, l = ops) => { const pile = Object.fromEntries(l.map(o => [o, melanger(HISTOIRES[o])])), r = []; for (let i = 0, garde = 0; r.length < nb && garde < 3000; garde++) { const o = l[i % l.length], x = un(o, pile[o][Math.floor(i / l.length) % 4]); if (!r.some(y => y.g === x.g || y.r === x.r || y.court === x.court)) { r.push(x); i++; } } return r; };
    const calcul = x => `${x.g} = ${n(x.r)}`, aide = x => ({ titre: calcul(x), texte: `${SENS[x.op]} ${choisir ? "" : explique(x.g, x.r)}` });
    const faux = x => { const [p, g] = [Math.min(x.a, x.b), Math.max(x.a, x.b)]; return ["+", "−", "×", ":"].filter(o => o !== x.op).map(o => o === "−" || o === ":" ? `${n(g)} ${o} ${n(p)}` : `${n(x.a)} ${o} ${n(x.b)}`); };
    return {
      jeux: JX,
      questions: () => melanger(tire(8)).map(x => { const texte = `${x.recit} ${x.question}`; return { objet: x.image, texte, dit: texte, faute: x.g, aide: aide(x), ...(choisir ? { sansTrou: true, avant: "Que faut-il calculer ?", r: x.g, leurres: melanger(faux(x)) } : { r: x.r, clavier: true, calcul: calcul(x), leurres: leurresN(x.r) }) }; }),
      paires: () => tire(6).map(x => [x.court, x.g]),
      vf: () => melanger(tire(8)).map((x, i) => { const vrai = i % 2 === 0; return { objet: x.image, texte: choisir ? `${x.recit} ${x.question} Je calcule ${vrai ? x.g : hasard(faux(x))}.` : `${x.recit} ${x.fin(vrai ? x.r : leurresN(x.r).find(y => y > 1))}`, vrai, corrige: choisir ? `Il faut calculer ${x.g}` : calcul(x), faute: x.g }; }),
      tri: () => ({ consigne: "Quelle opération faut-il faire ? Glisse chaque carte dans sa boîte.", boites: ops.map(o => BOITES[o]), cartes: tire(8).map(x => [x.court, ops.indexOf(x.op)]) }),
      chasse: () => { const o = hasard(ops), autres = ops.filter(x => x !== o); return { consigne: `Touche les 4 cartes où il faut ${VERBES[o]}.`, cartes: [...tire(4, [o]).map(x => [x.court, true]), ...tire(autres.length > 1 ? 6 : 5, autres).map(x => [x.court, false])] }; },
    };
  }

  /* Lire une droite graduée */
  function droites(tire) {
    const faits = nb => { const l = tirer(nb, () => { const [d, pas, k] = tire(); return { g: `${d}/${pas}/${k}`, r: d + pas * k, d, pas, k }; }); return l; };
    const image = f => ({ droite: [f.d, f.pas, f.k] }), faux = f => unique([f.r + f.pas, f.r - f.pas, f.r + 2 * f.pas, f.r - 2 * f.pas, f.d + f.k, f.r + 3 * f.pas].filter(x => x > 0 && x !== f.r));
    const aide = f => ({ titre: `la flèche montre ${f.r}`, figure: () => dessinDroite(f.d, f.pas, f.k), texte: `De ${f.d} à ${f.d + 10 * f.pas}, il y a 10 bonds : on compte par ${f.pas}. ${f.k} bond${f.k > 1 ? "s" : ""} après ${f.d}, c'est ${f.r}.` });
    const memeDroite = nb => { const [d, pas] = tire(); return melanger([1, 2, 3, 4, 6, 7, 8, 9]).slice(0, nb).map(k => ({ d, pas, k, r: d + pas * k })); };
    return {
      jeux: sans("memory", "chasse"),
      questions: () => faits(10).map((f, i) => ({ objet: image(f), avant: "Quel nombre ?", sansTrou: i <= 3, dit: "Quel nombre montre la flèche ?", r: f.r, clavier: i > 3, leurres: melanger(faux(f)), faute: `${f.r} (droite)`, aide: aide(f) })),
      paires: () => faits(6).map(f => [image(f), n(f.r)]),
      vf: () => melanger(faits(10).map((f, i) => { const vrai = i < 5; return { objet: image(f), texte: `La flèche montre ${vrai ? f.r : hasard(faux(f))}.`, vrai, corrige: `la flèche montre ${f.r}`, faute: `${f.r} (droite)`, figure: () => dessinDroite(f.d, f.pas, f.k) }; })),
      tri: () => { const l = memeDroite(8), m = l[0].d + 5 * l[0].pas; return { consigne: "Que montre la flèche ?", boites: [`Moins que ${m}`, `Plus que ${m}`], cartes: l.map(f => [image(f), f.r < m ? 0 : 1]) }; },
      ordre: () => ({ consigne: "Touche les droites : du plus petit nombre au plus grand.", cartes: memeDroite(5).sort((a, b) => a.r - b.r).map(image) }),
    };
  }

  /* ---------- Les leçons ---------- */
  /* Un tableau de position à manipuler */
  const leconTableau = (depart, rangs) => () => {
    let r = depart;
    const zone = el("div", { class: "lecon seule" }), P = [100000, 10000, 1000, 100, 10, 1].slice(-rangs), T = { 1: "U", 10: "D", 100: "C", 1000: "UM", 10000: "DM", 100000: "CM" };
    function montrer() {
      const bouge = k => () => { r = Math.max(0, Math.min(10 ** rangs - 1, r + k)); montrer(); };
      zone.replaceChildren(el("div", { class: "tableauRangs" }, ...P.map(p => el("div", {}, el("b", {}, T[p]), bouton("+", bouge(p), "btn doux mini", { "aria-label": "Ajouter 1 " + T[p] }), el("span", {}, r >= p || p === 1 ? String(chiffre(r, p)) : ""), bouton("−", bouge(-p), "btn doux mini", { "aria-label": "Enlever 1 " + T[p] })))),
        el("div", { class: "leconTexte" }, el("p", { class: "calcul" }, n(r)), el("p", { class: "enonce" }, enMots(r)), ecouter(enMots(r))));
    }
    montrer();
    return [scene("Touche + et − et observe !"), zone];
  };
  /* Des exemples expliqués, pris dans les questions du chapitre */
  function leconExemples() {
    const zone = el("div", { class: "lecon seule" });
    let i = 0;
    const montrer = () => { const a = this.questions(1 + i++ % 3)[0].aide; zone.replaceChildren(el("div", { class: "leconTexte" }, el("p", { class: "calcul" }, a.titre), a.figure?.(), el("p", { class: "enonce" }, a.texte), ecouter(parler(a.texte)), bouton("Un autre exemple", montrer, "btn grand doux"))); };
    montrer();
    return [scene("Regarde comment je fais !"), zone];
  }

  /* Un chapitre = 3 niveaux [image, titre, type de niveau] */
  function chapitre(comp, cahier, niveaux, lecon = leconExemples, vitesse = [0, 7, 8, 9]) {
    const L = [null, ...niveaux.map(x => x[2])], c = { comp, cahier: cahier && [null, ...cahier], niveaux: [null, ...niveaux.map(x => x.slice(0, 2))], jeux: [null, ...L.slice(1).map(x => x.jeux)], vitesse, but: [0, ...vitesse.slice(1).map(v => v > 12 ? 5 : v > 8 ? 7 : 9)], titreLecon: "👀 Je regarde", lecon, nomPaire: p => estImage(p[0]) ? p[1] : fauteDe(p[0], p[1]) };
    for (const f of ["questions", "paires", "vf", "chasse", "tri", "ordre"]) c[f] = k => L[k][f]();
    return c;
  }

  /* ---------- Contenus ---------- */
  const TROU = sans("ordre");
  const plusDe = (r, k) => `${n(r - k)} + ${n(k)}`, moinsDe = (r, k) => `${n(r + k)} − ${n(k)}`;
  /* Suites par bonds de k, vers r */
  const suites = (ks, max) => r => ks.filter(k => r % k === 0).flatMap(k => [r - 3 * k >= 0 ? `${r - 3 * k}, ${r - 2 * k}, ${r - k}, …` : 0, r + 3 * k <= max ? `${r + 3 * k}, ${r + 2 * k}, ${r + k}, …` : 0]).filter(Boolean);
  const triSuites = (ks, max) => () => { const l = trois(ks, 3).sort((a, b) => a - b); return { consigne: "On compte par combien ?", boites: l.map(k => "Par " + k), cartes: l.flatMap((k, b) => melanger(Array.from({ length: Math.min(12, max / k - 1) }, (_, i) => i * k)).slice(0, 3).map(a => [`${a}, ${a + k}, ${a + 2 * k}, …`, b])) }; };
  const parmi = (ks, max) => () => { const k = hasard(ks); return k * al(1, max / k); };
  const bonds = r => [2, 5, 10].filter(k => r % k === 0 && r / k >= 2 && r / k <= 10).flatMap(k => [`${r / k} bonds de ${k}`, r / k > 3 ? `${r - 3 * k} + 3 bonds de ${k}` : 0, r / k <= 4 ? Array(r / k).fill(k).join(" + ") : 0]).filter(Boolean);
  const NB3 = () => al(101, 999), pleins = (a, b, ok) => () => { for (;;) { const r = al(a, b); if (ok(r)) return r; } }, deuxRangs = r => rangsDe(r).length > 1;
  const zeros = nb => r => String(r).split("0").length - 1 === nb && deuxRangs(r), sansPlace = r => unique([+String(r).replace("0", ""), ...autreOrdre(r), +String(r).replace("0", "00"), r * 10, ...leurresN(r)]).filter(x => x !== r && x < 100000);
  const lettres = r => [cdu(r), enMots(r), ...groupes(r)];
  const complet = r => { const t = r < 100 && r % 5 === 0 && r % 50 ? 100 : 1000; return [`${t - r} + ? = ${t}`, `? + ${t - r} = ${t}`, `${t} − ? = ${t - r}`]; };
  const addition = max => () => { for (;;) { const a = al(12, max - 12), b = al(5, max - 5); if (a !== b && a + b <= max) return [a, b]; } }, retrait = max => () => { for (;;) { const a = al(Math.max(20, max * .3), max), b = al(5, a - 5); if (a !== 2 * b) return [a, b]; } };
  const dizaines = f => () => { for (;;) { const [a, b] = f().map(x => Math.round(x / 10) * 10); if (b > 0 && a !== b && a - b > 0 && a !== 2 * b) return [a, b]; } };
  const fois = () => { const a = al(2, 9); let b; do b = al(2, 10); while (b === a); return [a, b]; }, partage = () => { for (;;) { const b = al(2, 6), v = al(3, 10); if (v !== b) return [b * v, b]; } };
  const morceaux = () => { const a = al(3, 9), b = al(12, 19), u = b - 10; if (a === u) return null; const r = `${a} × 10 + ${a} × ${u}`; return { g: `${a} × ${b}`, r, leurres: [`${a} × 10 + ${u}`, `${a} × 1 + ${a} × ${u}`, `10 × ${a} + ${a}`].filter(x => x !== r), aide: { titre: `${a} × ${b} = ${r}`, texte: `${b}, c'est 10 + ${u}. ${a} × 10 = ${10 * a} et ${a} × ${u} = ${a * u}. Ensemble : ${a * b}.` } }; };
  const triMorceaux = () => { const l = tirer(3, () => { const a = al(3, 9), b = al(12, 19); return a === b - 10 ? null : { g: `${a} × ${b}`, r: a * b, a, u: b - 10 }; }); return { consigne: "Glisse chaque carte vers le bon calcul.", boites: l.map(f => f.g), cartes: l.flatMap(({ a, u }, b) => [`${a} × 10 + ${a} × ${u}`, `${10 * a} + ${a * u}`, `${a} × ${u} + ${a} × 10`].map(x => [x, b])) }; };
  const encadre = () => { const p = hasard([10, 100]), r = pleins(p === 10 ? 21 : 101, p === 10 ? 980 : 899, x => x % 10)(), a = r - r % p, t = x => `${x} et ${x + p}`; return { g: String(r), avant: `${r} est entre…`, r: t(a), leurres: [t(a + p), ...(a >= p ? [t(a - p)] : []), t(a + 2 * p), t(a + 3 * p)], phrase: v => `${r} est entre ${v}`, aide: { titre: `${r} est entre ${t(a)}`, texte: p === 10 ? `${a} est la dizaine juste avant ${r}. ${a + 10} est la dizaine juste après.` : `${a} est la centaine juste avant ${r}. ${a + 100} est la centaine juste après.` } }; };
  const intervalles = calculs({ un: encadre, jeux: ["entrainement", "assoc", "memory", "chasse", "vf", "tri", "course", "chrono"], tri: () => { const c = al(1, 7) * 100; return { consigne: "Entre quels nombres ? Glisse chaque carte dans sa boîte.", boites: [0, 1, 2].map(i => `${c + 100 * i} et ${c + 100 * (i + 1)}`), cartes: [0, 1, 2].flatMap(i => tirer(3, () => { const r = c + 100 * i + al(3, 97); return { g: String(r), r }; }).map(f => [f.g, i])) }; } });

  const cent = pleins(21, 99, r => r % 10), mil4 = pleins(1001, 9999, deuxRangs), S = String;
  Object.assign(MAISON, {
    pipyf5fac23: chapitre(1, null, [["1 D 4 U", "Je lis les nombres", calculs({ val: () => al(11, 19), formes: r => [`10 + ${r - 10}`, `${r - 10} + 10`, `1 D ${r - 10} U`, ...voisins(r)] })],
      ["+ −", "J'ajoute et j'enlève", calculs({ val: () => al(5, 18), formes: r => [plusDe(r, al(1, 2)), plusDe(r, al(3, 4)), moinsDe(r, al(1, 20 - r))] })],
      ["8 + ?", "Je trouve le nombre caché", calculs({ val: () => al(2, 10), formes: r => { const [a, b, c] = trois([2, 3, 4, 5, 6, 7, 8, 9, 10], 3); return [`${a} + ? = ${a + r}`, `? + ${b} = ${b + r}`, `${c + r} − ? = ${c}`]; }, jeux: TROU })]]),
    p3kjqscna23: chapitre(2, ["2.1", "2.2", "2.4"], [["2 4 6", "Par 2, par 5, par 10", calculs({ val: parmi([2, 5, 10], 100), formes: suites([2, 5, 10], 100), jeux: TROU, tri: triSuites([2, 5, 10], 100) })],
      ["🐸", "Je saute par bonds", calculs({ val: parmi([2, 5, 10], 100), formes: bonds })],
      ["250", "Par 20, 25, 50… jusqu'à 1000", calculs({ val: parmi([20, 25, 50, 100, 200, 250], 1000), formes: suites([20, 25, 50, 100, 200, 250], 1000), jeux: TROU, tri: triSuites([20, 25, 50, 100, 200], 1000) })]]),
    ptp56k2q523: chapitre(3, null, [["7 D 4 U", "Je lis et j'écris", calculs({ val: cent, formes: r => [cdu(r), cduMele(r), somme(r), enMots(r)] })],
      ["+ −", "Je calcule", calculs({ val: pleins(21, 89, r => r % 10), formes: r => [plusDe(r, al(1, 9)), plusDe(r, 10), moinsDe(r, 10), moinsDe(r, al(1, 9))] })],
      ["< >", "Je compare", compares({ val: () => al(12, 98), formes: r => [cdu(r)], max: 99 })]], leconTableau(47, 2)),
    pwaj557e523: chapitre(6, null, [["34 + 5", "J'additionne", calculs({ val: pleins(32, 99, r => r % 10 > 2), formes: r => [plusDe(r, al(1, 2)), plusDe(r, 10), plusDe(r, 20), `${r % 10} + ${r - r % 10}`] })],
      ["28 + 7", "Je passe la dizaine", calculs({ val: pleins(41, 98, r => r % 10 > 0 && r % 10 < 7), formes: r => { const u = r % 10; return [plusDe(r, al(u + 1, 9)), plusDe(r, 10 + al(u + 1, 9)), plusDe(r, 20 + al(u + 1, 9))]; } })],
      ["💡", "Je résous des problèmes", problemes({ "+": addition(100) })]], leconExemples, [0, 8, 10, 15]),
    pnj7aaj9k23: chapitre(5, null, [["C D U", "Je lis et j'écris", calculs({ val: pleins(101, 999, deuxRangs), formes: r => [cdu(r), cduMele(r), somme(r), ...groupes(r)] })],
      ["< >", "Je compare", compares({ val: NB3, formes: r => [cdu(r)], max: 999 })],
      ["+ 100", "J'ajoute et j'enlève", calculs({ val: pleins(112, 989, r => r % 10 && chiffre(r, 10)), formes: r => parRang(r, 1000) })]], leconTableau(345, 3), [0, 8, 8, 10]),
    pvrhi2kq223: chapitre(8, null, [["+ −", "Ajouter ou enlever ?", problemes({ "+": addition(60), "−": retrait(60) }, true)],
      ["× :", "Multiplier ou partager ?", problemes({ "×": fois, ":": partage }, true)], ["+ − × :", "Les quatre opérations", problemes({ "+": addition(40), "−": retrait(40), "×": fois, ":": partage }, true)]], leconExemples, [0, 12, 12, 14]),
    po3zx746323: chapitre(10, null, [["450 − 30", "Je soustrais", calculs({ val: () => al(11, 80) * 10, formes: r => [2, 3, 10, 5, 12, 20].filter(k => r + 10 * k <= 1000).map(k => moinsDe(r, 10 * k)).slice(0, 5) })],
      ["✔️", "Je vérifie avec +", calculs({ val: () => al(15, 95) * 10, formes: r => trois([20, 30, 40, 50, 60, 80, 100, 110, 120], 3).map(k => `? − ${k} = ${r - k}`), jeux: TROU })], ["💡", "Je résous des problèmes", problemes({ "−": dizaines(retrait(900)) })]], leconExemples, [0, 9, 12, 15]),
    pjop83gfj23: chapitre(21, ["21.1", "21.1", "21.3"], [["0 → 100", "Je lis la droite", droites(() => [0, hasard([1, 10, 100]), al(1, 9)])],
      ["🔎", "Des droites plus précises", droites(() => { const p = hasard([1, 10, 10]); return [p === 10 ? al(1, 8) * 100 : al(3, 80) * 10, p, al(1, 9)]; })], ["⟷", "Entre quels nombres ?", intervalles]], leconExemples, [0, 8, 10, 9]),
    pgtixbnyj23: chapitre(9, ["9.1", "9.2", "9.5"], [["🔤", "Je lis et j'écris", calculs({ val: pleins(101, 999, deuxRangs), formes: r => [enMots(r), somme(r), ...groupes(r)] })],
      ["< >", "Je compare", compares({ val: () => al(105, 995), formes: r => [cdu(r), somme(r)].slice(0, 1), max: 1000 })], ["= 1000", "Je complète 100 et 1000", calculs({ val: () => hasard([al(1, 19) * 5, al(1, 19) * 50]), formes: complet, jeux: TROU })]], leconTableau(508, 3), [0, 9, 8, 11]),
    p5f5n5ebj23: chapitre("moins100", ["6.1", "6.2", "6.3"], [["38 − 5", "Je soustrais", calculs({ val: pleins(11, 69, r => r % 10 < 7 && r % 10), formes: r => [moinsDe(r, al(1, 3)), moinsDe(r, 10), moinsDe(r, 20), moinsDe(r, 30)] })],
      ["62 − 7", "Je passe la dizaine", calculs({ val: pleins(13, 69, r => r % 10 > 3), formes: r => { const u = 10 - r % 10; return [moinsDe(r, al(u, 9)), moinsDe(r, 10 + al(u, 9)), moinsDe(r, 20 + al(u, 9))]; } })],
      ["💡", "Je résous des problèmes", problemes({ "−": retrait(100) })]], leconExemples, [0, 8, 10, 15]),
    pak9cvvoa25: chapitre("mille", null, [["10 C = 1 UM", "J'échange", calculs({ val: () => hasard([al(1, 9) * 10, al(11, 99)]) * 100, formes: r => [cdu(r), `${r / 100} C`, `${r / 10} D`] })],
      ["UM C D U", "Je lis et j'écris", calculs({ val: mil4, formes: r => [cdu(r), somme(r)], jeux: sans("tri") })], ["< >", "Je compare", compares({ val: () => al(1005, 9990), formes: r => [cdu(r)], max: 9999 })]], leconTableau(1000, 4), [0, 9, 10, 9]),
    ptktxxcot25: chapitre("zeros", ["9.6", "", ""], [["4 C 7 U", "Un zéro, jusqu'à 1000", calculs({ val: pleins(101, 990, zeros(1)), formes: r => [cdu(r), cduMele(r), somme(r), enMots(r)], leurres: sansPlace })],
      ["3 UM 5 D", "Des zéros, jusqu'à 10 000", calculs({ val: pleins(1001, 9990, r => zeros(1)(r) || zeros(2)(r)), formes: r => [cdu(r), cduMele(r), somme(r)], leurres: sansPlace })],
      ["🔤", "Les nombres en lettres", calculs({ val: pleins(1001, 9909, zeros(2)), formes: r => [enMots(r)], leurres: sansPlace, jeux: sans("tri") })]], leconTableau(407, 4), [0, 9, 10, 10]),
    p1g1arn9j23: chapitre("milleCDU", null, [["12 C 5 U", "Je recompose", calculs({ val: mil4, formes: r => [cduMele(r), ...groupes(r), somme(r)] })],
      ["< >", "Je range les nombres", compares({ val: () => al(1005, 9990), formes: r => [somme(r)], max: 9999 })], ["+ 1000", "J'ajoute et j'enlève", calculs({ val: pleins(2112, 8989, r => !S(r).includes("0")), formes: r => parRang(r, 10000) })]], leconTableau(2345, 4), [0, 10, 9, 11]),
    pvwr9tjdj23: chapitre(17, null, [["10 + 4", "Je décompose", calculs({ un: morceaux, jeux: TROU, tri: triMorceaux })],
      ["6 × 14", "Je calcule", calculs({ un: () => { const a = al(3, 9), b = al(11, 19); return { g: Math.random() < .5 ? `${a} × ${b}` : `${b} × ${a}`, r: a * b }; }, jeux: sans("tri") })],
      ["💡", "Je résous des problèmes", problemes({ "×": () => [al(3, 9), al(11, 19)] })]], leconExemples, [0, 10, 14, 18]),
    pubeovcun25: chapitre(12, ["12.1", "13.1", "12.3"], [["× 10", "Fois 10, fois 100", calculs({ val: () => hasard([al(2, 99) * 10, al(2, 99) * 100]), formes: r => [`${r / 10} × 10`, `10 × ${r / 10}`, r % 100 ? 0 : `${r / 100} × 100`, r % 100 || r < 200 ? 0 : `100 × ${r / 100}`].filter(Boolean).filter(x => !x.startsWith("10 × 10") || r === 100) })],
      [": 10", "Divisé par 10, par 100, et × 1000", calculs({ val: () => hasard([al(2, 99), al(2, 9) * 10, al(2, 9) * 1000]), formes: r => r >= 1000 ? [`${r / 1000} × 1000`, `1000 × ${r / 1000}`, `${n(r * 10)} : 10`] : [`${r * 10} : 10`, `${n(r * 100)} : 100`], jeux: sans("tri") })],
      ["💡", "Je résous des problèmes", problemes({ "×": () => [al(2, 9), hasard([10, 100])], ":": () => { const b = hasard([10, 10, 100]); return [al(2, 9) * b, b]; } })]], leconTableau(45, 5), [0, 8, 9, 14]),
  });

  /* Dictées de nombres : on écoute, puis on touche, puis on écrit. Sans voix sur la tablette, le nombre s'affiche en lettres. */
  const D = sans("chasse", "tri"), dictee = (x, touches = false) => calculs({ dictee: true, touches, jeux: D, ...x });
  const petite = (comp, max) => chapitre(comp, null, [["👂", "J'écoute et je touche", dictee({ val: () => al(0, max), formes: r => [enMots(r)] }, true)], ["✏️", "J'écoute et j'écris", dictee({ val: () => al(0, max), formes: r => [enMots(r)] })],
    ["+ 1", "Le nombre juste après", { ...calculs({ dictee: true, val: () => al(1, max), formes: r => [`juste après ${enMots(r - 1)}`], texte: "Écris le nombre juste après celui que tu entends.", dit: r => enMots(r - 1) }), jeux: sans("chasse", "tri", "vf") }]], leconTableau(Math.min(7, max), 2), [0, 7, 8, 9]);
  const grande = (comp, depart, rangs, vals, formes) => chapitre(comp, null, [["👂", "J'écoute et je touche", dictee({ val: vals[0], formes }, true)], ["✏️", "J'écoute et j'écris", dictee({ val: vals[1], formes })], ["⚠️", "Les nombres pièges", dictee({ val: vals[2], formes, leurres: r => S(r).includes("0") && r > 100 ? sansPlace(r) : leurresN(r) })]], leconTableau(depart, rangs), [0, 9, 11, 12]);
  const mots100 = r => [enMots(r)];
  Object.assign(MAISON, {
    prcc6etmt25: petite("dic10", 10), pe5uxx12j25: petite("dic20", 20),
    pmeik6n9525: grande("dic100", 75, 2, [() => al(11, 69), () => al(20, 99), () => al(70, 99)], mots100),
    p1ter3d9325: grande("dic1000", 375, 3, [NB3, NB3, pleins(101, 999, r => S(r).includes("0") || r % 100 >= 70)], mots100),
    pm5g7v9qk25: grande("dic10000", 2750, 4, [mil4, mil4, pleins(1001, 9999, r => S(r).includes("0") && deuxRangs(r))], r => [cdu(r), somme(r)]),
    pex5yx06225: grande("dic100000", 12450, 5, [() => al(101, 999) * 100, () => al(1001, 9999) * 10, pleins(10001, 99999, r => S(r).includes("0") && r % 1000)], r => [`${Math.floor(r / 1000)} UM ${r % 1000 ? cdu(r % 1000) : ""}`.trim(), r % 1000 ? `${n(r - r % 1000)} + ${r % 1000}` : `${r / 100} C`]),
  });
  return { calculs, compares, problemes, chapitre, leurresN, al };
})();
