"use strict";
/* L'atelier : on écrit seulement le contenu, il fabrique les jeux.
   C(question, { boîte: [cartes] }, { boîte: explication })         ranger
   P(question, [[a, b, explication]])                                associer
   T(question, [["phrase avec _", réponse, (mauvaises), explication]], choix communs, { réponse: explication })   compléter
   Q([[question, réponse, mauvaises, explication]])                  répondre
   L([[texte, [[question, réponse, mauvaises, explication]]]], oral) lire (ou écouter)
   O(consigne, [[cartes dans le bon ordre]])                         mettre dans l'ordre
   G(tirage, options)                                                calculé à chaque fois : tirage() → { objet, texte, avant, apres, r, leurres, expl }
   M(a, b, …)                                                        plusieurs types dans le même niveau */
const Atelier = (() => {
  const long = x => estImage(x) ? 0 : String(x).length, court = (x, n = 28) => { const s = String(x); return s.length <= n ? s : s.slice(0, n - 1) + "…"; };
  const prendre = (l, n) => melanger(l).slice(0, n), ordreJeux = l => Object.keys(JEUX).filter(j => l.includes(j));
  const dire = (f, v) => typeof v === "number" ? ecrireNombre(v) : v;
  /* Phrase complète avec la réponse v */
  const complete = (f, v) => f.phrase ? f.phrase(dire(f, v)) : f.trou ? `${f.avant} ${dire(f, v)} ${f.apres}`.replace(/ +/g, " ").replace(/(['’(]) /g, "$1").replace(/ ([.,)])/g, "$1").trim() : `${f.avant ? f.avant + " → " : ""}${dire(f, v)}`;
  const faux = f => hasard((f.fixe || f.leurres).filter(x => cleDe(x) !== cleDe(f.r)));
  const nomFaute = f => court(f.nom || (f.avant && !estImage(f.avant) ? f.trou ? complete(f, f.r) : f.avant : `${dire(f, f.r)}`));
  const aide = f => ({ titre: f.titre || (estImage(f.r) ? f.texte : complete(f, f.r)), texte: f.expl || "", figure: f.figure || (f.objet && estImage(f.objet) ? () => voir(f.objet) : null) });
  /* Autant de cartes différentes que possible */
  function choisir(source, n, cle = f => (f.lecture || "") + cleDe(f.objet ?? "") + (f.texte || "") + (f.avant || "") + (f.apres || "")) {
    const vus = new Set(), l = [];
    for (let i = 0; i < 60 && l.length < n; i++) { const t = source(); for (const f of t) if (l.length < n && !vus.has(cle(f))) { vus.add(cle(f)); l.push(f); } if (!source.hasard) break; }
    return l;
  }
  function type(source, jeux, plus = {}) {
    const vfDe = (f, vrai) => ({ objet: f.objet, lecture: f.lecture, oral: f.oral, texte: f.trou ? plus.consigneVf || "Cette phrase est-elle juste ?" : f.texte, avant: (f.avant || f.trou ? "" : "→ ") + complete(f, vrai ? f.r : faux(f)), vrai, corrige: complete(f, f.r), faute: nomFaute(f), expl: f.expl });
    return {
      jeux: ordreJeux(jeux), source,
      questions: () => choisir(source, 10).map(f => ({ ...f, sansTrou: !f.trou && !f.clavier, dit: f.dit || [f.texte, f.avant && f.avant + (f.trou ? " …" : ""), f.apres].filter(Boolean).join(" ").replace(/ +([.,])/g, "$1"), faute: nomFaute(f), aide: aide(f) })),
      vf: () => { const l = choisir(source, 8); return (l[0]?.lecture ? l : melanger(l)).map((f, i) => vfDe(f, i % 2 === 0)).map(q => ({ ...q, dit: [q.texte, q.avant].filter(Boolean).join(" ") })); },
      chasse: () => { const l = choisir(source, 10), n = Math.floor(l.length / 2); return { consigne: `Touche les ${n} cartes justes.`, cartes: l.map((f, i) => [complete(f, i < n ? f.r : faux(f)), i < n, nomFaute(f)]) }; },
      paires: () => { const r = new Set(), a = new Set(), l = []; for (let i = 0; i < 80 && l.length < 6; i++) for (const f of melanger(source())) { const x = f.carte ?? f.objet ?? f.avant; if (l.length < 6 && !r.has(cleDe(f.r)) && !a.has(cleDe(x))) { r.add(cleDe(f.r)); a.add(cleDe(x)); l.push([x, dire(f, f.r)]); } } return l; },
      ...plus,
    };
  }
  const liste = l => () => melanger(typeof l === "function" ? l() : l);

  function C(q, boites, pourquoi = {}, options = {}) {
    const noms = Object.keys(boites), carte = x => Array.isArray(x) ? x : [x, ""];
    const un = (x, b) => { const [c, e] = carte(x); return { ...(estImage(c) ? { objet: c, nom: c.nom || b } : { avant: String(c) }), carte: c, texte: q, r: b, fixe: noms, expl: e || pourquoi[b] || "" }; };
    const source = () => { const l = noms.map(b => melanger(boites[b])), r = []; for (let i = 0; r.length < 10 && i < 12; i++) for (const k of melanger(noms.map((_, j) => j))) if (l[k][i] !== undefined) r.push(un(l[k][i], noms[k])); return melanger(r.slice(0, 10)); };
    const parBoite = noms.length > 3 ? 2 : noms.length === 3 ? 3 : 4;
    return type(source, ["entrainement", "vf", ...(noms.reduce((s, b) => s + boites[b].length, 0) < 8 ? [] : ["chasse"]), "tri", "course", "chrono"], {
      vf: () => melanger(source().slice(0, 8)).map((f, i) => { const v = i % 2 ? hasard(noms.filter(b => b !== f.r)) : f.r; return { objet: f.objet, texte: q, avant: (f.avant ? "" : "→ ") + complete(f, v), vrai: v === f.r, corrige: complete(f, f.r), faute: nomFaute(f), expl: f.expl, dit: `${q} ${complete(f, v)}` }; }),
      tri: () => ({ consigne: options.tri || q, boites: noms, cartes: noms.flatMap((b, i) => prendre(boites[b], Math.max(parBoite, Math.ceil(6 / noms.length))).map(x => [carte(x)[0], i])) }),
      chasse: () => { const b = hasard(noms), bons = prendre(boites[b], 5), autres = prendre(noms.filter(x => x !== b).flatMap(x => boites[x]), 10 - bons.length); return { consigne: `Touche les ${bons.length} cartes de la boîte « ${b} ».`, cartes: [...bons.map(x => [carte(x)[0], true, estImage(carte(x)[0]) ? b : 0]), ...autres.map(x => [carte(x)[0], false, estImage(carte(x)[0]) ? "intrus" : 0])] }; },
    });
  }
  function P(q, l, options = {}) {
    const toutes = [...new Set(l.map(x => x[1]))], uniques = toutes.length >= 6, memo = uniques && l.every(x => long(x[0]) <= 18 && long(x[1]) <= 18), images = l.some(x => estImage(x[0]) || estImage(x[1]));
    return type(liste(() => l.map(([a, b, e]) => ({ ...(estImage(a) ? { objet: a } : { avant: String(a) }), carte: a, texte: q, r: b, leurres: melanger(toutes.filter(x => cleDe(x) !== cleDe(b))), expl: e || "" }))),
      ["entrainement", ...(uniques ? ["assoc"] : []), ...(memo ? ["memory"] : []), ...(l.length < 6 || l.some(x => estImage(x[1])) ? [] : ["vf"]), ...(images || l.length < 9 ? [] : ["chasse"]), "course", "chrono"], options);
  }
  function T(q, l, choix = null, pourquoi = {}, options = {}) {
    const faits = l.map(x => { const nu = / → _$/.test(x[0]), [av, ap] = nu ? [x[0].slice(0, -4), ""] : x[0].split("_"), [r, a, b] = x.slice(1), mauvais = choix ? choix.filter(c => c !== r) : a;
      return { texte: q, avant: av.trim(), apres: ap.trim(), trou: !nu, r, ...(choix && choix.length < 5 ? { fixe: choix } : { leurres: mauvais }), expl: (choix ? a : b) || pourquoi[r] || "", carte: x[0].replace("_", "…"), colle: !nu && /\p{L}_|_\p{L}/u.test(x[0]), phrase: v => { const t = x[0].replace("_", v).replace(/ ([.,])/g, "$1"); return / /.test(t) ? t.replace(/^./, c => c.toUpperCase()) : t; } }; });
    const rs = new Set(l.map(x => x[1])), parBoite = choix ? Math.max(choix.length > 3 ? 2 : choix.length === 3 ? 3 : 4, 2) : 0, triable = choix && choix.length < 5 && choix.every(c => l.filter(x => x[1] === c).length >= Math.ceil(6 / choix.length));
    return type(liste(faits), ["entrainement", ...(rs.size >= 6 && !options.sansPaires ? ["assoc"] : []), ...(l.length < 6 ? [] : ["vf"]), ...(l.length >= 9 ? ["chasse"] : []), ...(triable ? ["tri"] : []), "course", "chrono"], {
      ...(triable ? { tri: () => ({ consigne: q, boites: choix, cartes: choix.flatMap((c, i) => prendre(faits.filter(f => f.r === c), parBoite).map(f => [f.carte, i])) }) } : {}), ...options });
  }
  /* Trouver un mot dans une phrase : « Le chat |boit| du lait. » ; avec des / on découpe en groupes */
  const mot = (q, l) => T(q, l.map(([t, e]) => { const [a, r, b] = t.split("|"), net = t.replace(/[|/]/g, "").replace(/ +/g, " "), autres = (/\//.test(t) ? (a + "/" + b).split("/") : (a + " " + b).split(" ")).map(x => x.replace(/[.,!?:]/g, "").trim()).filter(x => x && x !== r.trim());
    return [`${net} → _`, r.trim(), [...new Set(autres)], e]; }), null, {}, { sansPaires: true });
  const Q = (l, options = {}) => type(liste(l.map(([t, r, leurres, e]) => ({ texte: t, r, leurres, expl: e || "", nom: String(r), titre: String(dire(0, r)) }))), ["entrainement", ...(l.length >= 6 ? ["vf", "course", "chrono"] : [])], options);
  /* Un texte, puis ses questions à la suite. Oral : le texte est lu à voix haute et reste caché. */
  const L = (l, oral = false) => {
    const source = () => { const r = []; for (const [t, qs] of melanger(l)) if (r.length < 8) r.push(...qs.map(([q, v, leurres, e], i) => ({ lecture: t, oral, premier: i === 0, texte: q, r: v, leurres, expl: e || "", nom: String(v), titre: String(dire(0, v)) }))); return r; };
    return type(source, ["entrainement", ...(l.flatMap(x => x[1]).length < 6 ? [] : ["vf"])], { questions: () => source().slice(0, 10).map(f => ({ ...f, sansTrou: true, dit: f.texte, faute: nomFaute(f), aide: aide(f) })) });
  };
  function O(consigne, l) {
    const tire = () => hasard(l), max = Math.min(...l.map(x => x.length)), pos = l.every(x => x.length >= 4);
    const un = () => { const c = tire(), i = Math.floor(Math.random() * (c.length - 1)); return { texte: "Qu'est-ce qui vient juste après ?", avant: c[i], r: c[i + 1], leurres: melanger(c.filter((_, k) => k !== i + 1 && k !== i)), expl: "Dans l'ordre : " + c.join(" → ") }; };
    const source = () => Array.from({ length: 12 }, un); source.hasard = true;
    return type(source, [...(pos && max >= 5 && l.length > 1 ? ["entrainement", "vf"] : []), "ordre"], { ordre: () => ({ consigne, cartes: tire() }) });
  }
  /* Tirages calculés. clavier : la réponse (un nombre) s'écrit au clavier après quelques choix */
  function G(un, { clavier = false, jeux = ["entrainement", "vf", "course", "chrono"], ...options } = {}) {
    const source = () => { const l = []; for (let i = 0; i < 200 && l.length < 12; i++) { const f = un(); if (f) l.push({ avant: "", apres: "", ...f, trou: !!(f.apres || f.trou), ...(clavier && typeof f.r === "number" && i > 3 ? { clavier: true } : {}) }); } return l; }; source.hasard = true;
    return type(source, jeux, options);
  }
  /* Plusieurs types : les questions alternent, chaque jeu vient d'un type qui le connaît */
  function M(...t) {
    const jeux = ordreJeux([...new Set(t.flatMap(x => x.jeux))]), r = { jeux };
    const avec = j => hasard(t.filter(x => x.jeux.includes(j)));
    r.questions = () => { const l = t.filter(x => x.jeux.includes("entrainement")).map(x => x.questions()), s = []; const textes = l.filter(x => x[0]?.lecture), reste = l.filter(x => !x[0]?.lecture); const part = Math.ceil(10 / l.length); for (let i = 0; i < part; i++) for (const x of reste) if (x[i]) s.push(x[i]); return [...textes.flatMap(x => x.slice(0, part)), ...melanger(s)].slice(0, 10); };
    for (const j of ["vf", "chasse", "tri", "ordre"]) if (jeux.includes(j)) r[j] = () => avec(j)[j]();
    r.paires = () => avec("assoc").paires();
    r.memo = jeux.includes("memory");
    if (r.memo) r.paires = () => t.find(x => x.jeux.includes("memory")).paires();
    return r;
  }

  /* Un chapitre : numéro du cahier, règles de la leçon, puis 3 niveaux [image, titre, type] */
  function faire(id, comp, regles, ...n) {
    const [cahier, niveaux] = typeof n[0][2] === "string" ? [n[0], n.slice(1)] : [null, n];
    const N = [null, ...niveaux.map(x => x[2])];
    const rythme = t => { const l = t.questions(), m = l.reduce((s, q) => s + long(q.avant || "") + long(q.apres || "") + (q.choix || q.fixe || [q.r, ...(q.leurres || []).slice(0, 3)]).reduce((a, x) => a + long(x), 0) / 2 + (l.some(z => z.texte !== q.texte) ? long(q.texte || "") : 0), 0) / l.length; return Math.round(Math.min(20, 6 + m / 9)); };
    const vitesse = [0, ...N.slice(1).map(rythme)];
    const c = { comp, cahier: cahier && [null, ...cahier], niveaux: [null, ...niveaux.map(x => x.slice(0, 2))], jeux: [null, ...N.slice(1).map(x => x.jeux)], vitesse, but: [0, ...vitesse.slice(1).map((v, i) => Math.max(4, Math.round((i === 2 ? 90 : 60) / v * .8)))],
      titreLecon: "👀 Je regarde", atelier: true, nomPaire: p => court(estImage(p[0]) ? nomDe(p[1]) : p[0]),
      lecon() {
        const zone = el("div", { class: "lecon seule" }); let i = 0;
        const montrer = () => { const q = hasard(N[1 + i++ % 3].jeux.includes("entrainement") ? N[1 + (i - 1) % 3].questions() : N[1].questions()), a = q.aide;
          zone.replaceChildren(el("div", { class: "leconTexte" }, ...regles.map(r => el("p", { class: "regle" }, riche(r))), ecouter(regles.join(" ")), el("p", { class: "calcul phrase" }, riche("Exemple : " + (q.lecture || (q.trou || q.avant) ? "" : q.texte + " ") + a.titre)), a.figure?.(), a.texte ? el("p", { class: "enonce" }, riche(a.texte)) : null, bouton("Un autre exemple", montrer, "btn grand doux"))); };
        montrer();
        return [scene("Lis la règle, puis regarde l'exemple !"), zone];
      } };
    for (const f of ["questions", "paires", "vf", "chasse", "tri", "ordre"]) c[f] = k => N[k][f]();
    MAISON[id] = c;
  }
  return { C, P, T, Q, mot, L, O, G, M, faire, prendre };
})();
