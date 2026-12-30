"use strict";
/* Les heures (cahier 23 à 26). Une heure = { h: 0 à 23, m }.
   mins = minutes travaillées ; durees = durées en minutes ; pas = réglage de l'horloge de la leçon. */
const pad = n => String(n).padStart(2, "0");
const norme = (h, m) => { const t = ((h * 60 + m) % 1440 + 1440) % 1440; return [Math.floor(t / 60), t % 60]; };
const h12 = h => h % 12 || 12;
const nHeures = n => `${n} heure${n > 1 ? "s" : ""}`;
function mots(h, m) {
  if (m > 30 && m % 5 === 0) return `${nHeures(h12(h + 1))} moins ${m === 45 ? "le quart" : 60 - m}`;
  return nHeures(h12(h)) + (m === 0 ? "" : m === 30 ? " et demie" : m === 15 ? " et quart" : " " + m);
}
const digital = (h, m) => `${pad(h)}:${pad(m)}`;
const aHorloge = (h, m) => ({ horloge: [h12(h), m] });
const instant = t => { const [h, m] = norme(0, t); return `${h}\u00a0h${m ? "\u00a0" + pad(m) : ""}`; };
const duree = d => d < 60 ? `${d}\u00a0min` : `${Math.floor(d / 60)}\u00a0h${d % 60 ? "\u00a0" + pad(d % 60) : ""}`; // espaces insécables
const dureeDite = d => [d >= 60 ? nHeures(Math.floor(d / 60)) : "", d % 60 ? `${d % 60} minutes` : ""].filter(Boolean).join(" ");

/* L'horloge : la petite aiguille avance vraiment entre deux heures */
function horloge(h, m) {
  const pt = (a, r) => { const x = (a - 90) * Math.PI / 180; return [50 + r * Math.cos(x), 50 + r * Math.sin(x)].map(v => v.toFixed(1)); };
  const trait = (a, r1, r2, c) => { const [x1, y1] = pt(a, r1), [x2, y2] = pt(a, r2); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${c}/>`; };
  const d = dessin(`<svg viewBox="0 0 100 100" role="img" aria-label="Horloge"><circle cx="50" cy="50" r="47" fill="#fff" stroke="#25304f" stroke-width="4"/>${
    Array.from({ length: 60 }, (_, i) => trait(i * 6, i % 5 ? 43 : 41, 45, `stroke="#25304f" stroke-width="${i % 5 ? .5 : 1.4}"`)).join("")}${
    Array.from({ length: 12 }, (_, i) => { const [x, y] = pt((i + 1) * 30, 34.5); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="10.5" font-weight="700" fill="#25304f">${i + 1}</text>`; }).join("")}${
    trait((h % 12) * 30 + m / 2, -4, 21, 'stroke="#c42f43" stroke-width="5" stroke-linecap="round"')}${
    trait(m * 6, -6, 37, 'stroke="#1f6fd0" stroke-width="3" stroke-linecap="round"')}<circle cx="50" cy="50" r="3.4" fill="#25304f"/></svg>`, "horloge");
  return d;
}

/* Le matin, l'après-midi ou le soir ; loin des limites pour que ce soit toujours clair */
const MOMENTS = [["du matin", "le matin", [6, 7, 8, 9, 10]], ["de l'après-midi", "l'après-midi", [13, 14, 15, 16]], ["du soir", "le soir", [18, 19, 20, 21]]];
const momentDe = h => MOMENTS.findIndex(x => x[2].includes(h));
const JOURNEE = [["🥣", "Je prends mon petit déjeuner.", [7]], ["✏️", "Je suis en classe, le matin.", [9, 10]], ["🍽️", "Je mange mon repas de midi.", [12]], ["📚", "Je suis en classe, l'après-midi.", [14]],
  ["🍎", "Je goûte après l'école.", [16]], ["🍲", "Je soupe en famille.", [18]], ["🪥", "Je me brosse les dents avant d'aller au lit.", [20]], ["😴", "Il fait nuit, je dors.", [2, 3]]];
const COURTES = [["🚌", "Le trajet en bus"], ["🛝", "La récréation"], ["📖", "La lecture"], ["🎲", "Le jeu"]], LONGUES = [["🎂", "La fête"], ["🏰", "La visite du château"], ["🎭", "Le spectacle"], ["⚽", "Le tournoi"]];

function chapitreHeures(comp, { mins, durees, pas, chasse, toutes = false }) {
  const minute = () => toutes && Math.random() < .25 ? hasard([7, 12, 18, 23, 28, 33, 41, 52]) : hasard(mins);
  /* nb heures dont les heures (sur 12) sont toutes différentes */
  const tirer = (nb, hs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) => { const l = []; for (const h of melanger(hs)) if (l.length < nb && !l.some(x => h12(x[0]) === h12(h))) l.push([h, minute()]); return l; };
  const voisines = (h, m) => {
    const l = [[h + 1, m], [h - 1, m], [h, (m + 30) % 60], ...(m && m !== 30 ? [[h, 60 - m]] : [[h + 2, m]])];
    if (m % 5 === 0) l.unshift([m / 5 || 12, h12(h) * 5 % 60]); // les aiguilles inversées, l'erreur la plus fréquente
    return melanger(l.map(([a, b]) => [h12(a + 12), b]).filter(([a, b]) => a !== h12(h) || b !== m));
  };
  const explique = (h, m) => m === 0 ? `La grande aiguille est sur le 12. La petite montre ${h12(h)}.`
    : m === 30 ? `La grande aiguille est sur le 6 : et demie. La petite est entre ${h12(h)} et ${h12(h + 1)}.`
    : m === 15 ? `La grande aiguille est sur le 3 : et quart. La petite vient de passer ${h12(h)}.`
    : m === 45 ? `La grande aiguille est sur le 9 : moins le quart. La petite arrive près de ${h12(h + 1)}.`
    : `La petite aiguille a dépassé ${h12(h)}. La grande montre ${m} minutes${m > 30 && m % 5 === 0 ? ` : encore ${60 - m} minutes avant ${nHeures(h12(h + 1))}` : ""}.`;
  const aide = (h, m) => ({ titre: mots(h, m), figure: () => horloge(h, m), texte: explique(h, m) });
  const complet = (h, m, mo = momentDe(h)) => `${mots(h, m)} ${MOMENTS[mo][0]}`;
  const aide24 = (h, m) => ({ titre: `${digital(h, m)}, c'est ${complet(h, m)}`, figure: () => horloge(h, m), texte: h > 12 ? `Après midi, on ajoute 12 : ${h12(h)} + 12 = ${h}.` : "Le matin, on ne change rien." });
  /* Un trajet dans le temps : début et durée, sans dépasser 20 h */
  const debut = d => hasard([8, 9, 10, 13, 14, 15]) * 60 + (durees.every(x => x % 60 === 0) ? 0 : hasard(pas === 60 ? [0] : pas === 30 ? [0, 30] : pas === 15 ? [0, 15, 30, 45] : [0, 10, 15, 20, 30]));
  const aideDuree = (a, d) => ({ titre: `de ${instant(a)} à ${instant(a + d)}, il y a ${duree(d)}`, figure: () => el("div", { class: "deuxHorloges" }, horloge(...norme(0, a)), "→", horloge(...norme(0, a + d))),
    texte: d > 60 && d % 60 ? `${instant(a)} + ${duree(d - d % 60)} = ${instant(a + d - d % 60)}, puis encore ${d % 60} min.` : `${instant(a)} + ${duree(d)} = ${instant(a + d)}.` });
  const ecarts = d => melanger([d + pas, d - pas, d + 60, d + 30, d + 2 * pas, d + 3 * pas].filter(x => x > 0 && x !== d));
  const intervalle = (a, d) => `${instant(a)} → ${instant(a + d)}`;

  return {
    comp, vitesse: [0, 7, 8, 14], but: [0, 9, 8, 5], titreLecon: "🕒 Je regarde l'horloge",
    niveaux: [null, ["🕒", "Je lis l'heure"], ["🌞 🌙", "Le moment de la journée"], ["⏳", "Je calcule une durée"]],
    jeux: [null, ["entrainement", "assoc", "memory", ...(chasse ? ["chasse"] : []), "vf", "tri", "course", "chrono"], ["entrainement", "assoc", "memory", "chasse", "vf", "tri", "course", "chrono"], ["entrainement", "assoc", "memory", "vf", "tri", "course", "chrono"]],
    nomPaire: p => String(p[1]),
    lecon() {
      let t = 8 * 60 + mins[0];
      const zone = el("div", { class: "lecon" });
      const bouger = n => { t = (t + n + 1440) % 1440; montrer(); };
      function montrer() {
        const [h, m] = norme(0, t), texte = mots(h, m);
        zone.replaceChildren(horloge(h, m), el("div", { class: "leconTexte" }, el("p", { class: "calcul" }, digital(h, m)), el("p", { class: "enonce" }, texte), ecouter(texte),
          el("div", { class: "pied" }, bouton("◀", () => bouger(-pas), "btn grand doux", { "aria-label": "Reculer" }), bouton("▶", () => bouger(pas), "btn grand doux", { "aria-label": "Avancer" })),
          el("p", {}, "La petite aiguille rouge montre les heures. La grande aiguille bleue montre les minutes.")));
      }
      montrer();
      return [scene("Fais avancer l'horloge et observe !"), zone];
    },
    questions(niveau) {
      if (niveau === 1) return tirer(10).map(([h, m], i) => {
        const v = voisines(h, m), faute = mots(h, m), commun = { sansTrou: true, faute, aide: aide(h, m) };
        if (i % 4 === 0) return { ...commun, objet: aHorloge(h, m), avant: "Quelle heure est-il ?", dit: "Quelle heure est-il ?", r: mots(h, m), leurres: v.map(x => mots(...x)) };
        if (i % 4 === 1) return { ...commun, objet: aHorloge(h, m), avant: "Quelle heure est-il ?", dit: "Quelle heure est-il ?", r: digital(h, m), leurres: v.map(x => digital(...x)) };
        return { ...commun, avant: i % 4 === 2 ? digital(h, m) : mots(h, m), texte: "Touche la bonne horloge.", dit: `Touche l'horloge qui montre ${mots(h, m)}`, r: aHorloge(h, m), leurres: v.map(x => aHorloge(...x)) };
      });
      if (niveau === 2) {
        const hs = melanger(MOMENTS.flatMap(x => x[2])).slice(0, 7), vie = melanger(JOURNEE).slice(0, 3);
        return melanger([...hs.map((h, i) => {
          const m = minute(), mo = momentDe(h), commun = { sansTrou: true, faute: digital(h, m), aide: aide24(h, m) };
          if (i % 2) return { ...commun, avant: digital(h, m), texte: "Quelle heure est-ce ?", dit: "Quelle heure est-ce ?", r: complet(h, m), leurres: [complet(h, m, mo ? 0 : 2), ...melanger([complet(h + 1, m, mo), complet(h - 1, m, mo), ...(mo ? [complet(h - 10, m, mo)] : [complet(h + 2, m, mo)])])] };
          return { ...commun, objet: aHorloge(h, m), texte: `C'est ${MOMENTS[mo][1]}. Quelle heure est-il ?`, dit: `C'est ${MOMENTS[mo][1]}. Quelle heure est-il ?`, r: digital(h, m), leurres: [digital((h + 12) % 24, m), ...melanger([digital(h + 1, m), digital(h - 1, m), digital(h + 2, m)])] };
        }), ...vie.map(([image, texte, bonnes]) => {
          const h = hasard(bonnes), m = minute(), loin = x => bonnes.every(b => Math.min((x - b + 24) % 24, (b - x + 24) % 24) >= 5);
          return { objet: image, texte: `${texte} Quelle heure est-il ?`, dit: `${texte} Quelle heure est-il ?`, sansTrou: true, r: digital(h, m), leurres: melanger([2, 7, 10, 12, 15, 17, 20]).filter(loin).map(x => digital(x, m)), faute: digital(h, m),
            aide: { titre: digital(h, m), figure: () => horloge(h, m), texte: h > 12 ? `${h} h, c'est ${h12(h)} heures ${h > 17 ? "du soir" : "de l'après-midi"}.` : h < 5 ? `${h} h, c'est la nuit.` : h === 12 ? "12 h, c'est midi." : `${h} h, c'est le matin.` } };
        })]);
      }
      return Array.from({ length: 8 }, (_, i) => {
        const d = durees[(i + Math.floor(Math.random() * 2)) % durees.length], a = debut(d), [image, quoi] = hasard(d < 60 ? COURTES : LONGUES), commun = { objet: image, sansTrou: true, faute: intervalle(a, d), aide: aideDuree(a, d) };
        const texte = i % 2 ? `${quoi} commence à ${instant(a)}. Cela dure ${duree(d)}. À quelle heure est-ce fini ?` : `${quoi} commence à ${instant(a)} et finit à ${instant(a + d)}. Combien de temps cela dure-t-il ?`;
        return { ...commun, texte, dit: texte.replace(duree(d), dureeDite(d)), r: i % 2 ? instant(a + d) : duree(d), leurres: ecarts(d).map(x => i % 2 ? instant(a + x) : duree(x)) };
      });
    },
    paires(niveau) {
      if (niveau === 1) return tirer(6).map(([h, m], i) => [aHorloge(h, m), i % 2 ? mots(h, m) : digital(h, m)]);
      if (niveau === 2) return tirer(6, MOMENTS.flatMap(x => x[2])).map(([h, m]) => [digital(h, m), complet(h, m)]);
      return melanger(durees).slice(0, 6).map(d => [intervalle(debut(d), d), duree(d)]);
    },
    tri(niveau) {
      if (niveau === 1) { const l = tirer(3); return { consigne: "Glisse chaque carte vers la bonne heure.", boites: l.map(x => digital(...x)), cartes: l.flatMap(([h, m], b) => [[aHorloge(h, m), b], [mots(h, m), b]]) }; }
      if (niveau === 2) return { consigne: "À quel moment de la journée ?", boites: ["🌅 Le matin", "☀️ L'après-midi", "🌙 Le soir"], cartes: MOMENTS.flatMap(([, , hs], b) => melanger(hs).slice(0, 3).map(h => { const m = minute(); return [digital(h, m), b]; })) };
      const l = melanger(durees).slice(0, 3).sort((a, b) => a - b), vus = new Set();
      return { consigne: "Combien de temps cela dure-t-il ?", boites: l.map(duree), cartes: l.flatMap((d, b) => { const r = []; while (r.length < 3) { const x = intervalle(hasard([8, 9, 10, 11, 13, 14, 15, 16]) * 60 + debut(d) % 60, d); if (!vus.has(x)) { vus.add(x); r.push([x, b]); } } return r; }) };
    },
    chasse(niveau) {
      if (niveau === 2) {
        const mo = hasard([0, 1, 2]), vues = new Set();
        const prendre = (nb, hs, bon) => { const r = []; for (let i = 0; r.length < nb && i < 500; i++) { const x = digital(hasard(hs), minute()); if (!vues.has(x)) { vues.add(x); r.push([x, bon]); } } return r; };
        const bonnes = prendre(mins.length === 1 ? 4 : 5, MOMENTS[mo][2], true);
        return { consigne: `Touche les ${bonnes.length} heures ${MOMENTS[mo][0]}.`, cartes: [...bonnes, ...prendre(5, MOMENTS.flatMap((x, n) => n === mo ? [] : x[2]), false)] };
      }
      const [quoi, bons, autres] = chasse, l = tirer(10).map(([h], i) => [h, hasard(i < 5 ? bons : autres), i < 5]);
      return { consigne: `Touche les 5 horloges « ${quoi} ».`, cartes: l.map(([h, m, bon]) => [aHorloge(h, m), bon, mots(h, m)]) };
    },
    vf(niveau) {
      if (niveau === 1) return melanger(tirer(10).map(([h, m], i) => { const vrai = i < 5; return { objet: aHorloge(h, m), texte: `Il est ${vrai ? mots(h, m) : mots(...voisines(h, m)[0])}.`, vrai, corrige: `il est ${mots(h, m)}`, faute: mots(h, m) }; }));
      if (niveau === 2) return melanger(melanger(MOMENTS.flatMap(x => x[2])).slice(0, 10).map((h, i) => {
        const m = minute(), vrai = i < 5, mo = momentDe(h);
        return { texte: `${digital(h, m)}, c'est ${vrai ? complet(h, m) : hasard([complet(h + 1, m, mo), complet(h, m, mo ? 0 : 2), ...(mo ? [complet(h - 10, m, mo)] : [])])}.`, vrai, corrige: `${digital(h, m)}, c'est ${complet(h, m)}`, faute: digital(h, m), figure: () => horloge(h, m) };
      }));
      return melanger(Array.from({ length: 8 }, (_, i) => { const d = durees[i % durees.length], a = debut(d), vrai = i < 4; return { texte: `De ${instant(a)} à ${instant(a + d)}, il y a ${duree(vrai ? d : ecarts(d)[0])}.`, vrai, corrige: aideDuree(a, d).titre, faute: intervalle(a, d), figure: aideDuree(a, d).figure }; }));
    },
  };
}
const CINQ = [5, 10, 20, 25, 35, 40, 50, 55];
Object.assign(MAISON, {
  p2ai5bsft23: chapitreHeures(23, { mins: [0], durees: [60, 120, 180, 240, 300, 360], pas: 60, chasse: ["heure pleine", [0], [30]] }),
  puc25e9k523: chapitreHeures(24, { mins: [30], durees: [30, 90, 60, 150, 120, 210], pas: 30, chasse: ["et demie", [30], [0]] }),
  ps1jv9du523: chapitreHeures(25, { mins: [15, 45], durees: [15, 45, 75, 30, 105, 60], pas: 15, chasse: ["et quart", [15], [45, 30, 0]] }),
  pajtd5ua323: chapitreHeures(26, { mins: CINQ, durees: [5, 10, 20, 25, 35, 40, 50], pas: 5, toutes: true }),
  p9retee8523: chapitreHeures("heures", { mins: [0, 30, 15, 45, ...CINQ], durees: [15, 30, 60, 90, 20, 45, 120], pas: 15, chasse: ["et demie", [30], [0, 15, 45]] }),
});
