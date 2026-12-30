"use strict";
/* Les dessins des jeux : { fig: [nom, ...réglages] }. Tout est calculé, aucune image à télécharger. */
const FIGURES = (() => {
  const E = "#25304f", R = "#e5484d", B = "#1f6fd0", J = "#ffd977", V = "#9bd3b4";
  const rad = a => a * Math.PI / 180, f = x => +x.toFixed(1), pt = (x, y, a, r) => [f(x + r * Math.cos(rad(a))), f(y - r * Math.sin(rad(a)))];
  const seg = (a, b, c = E, w = 4, plus = "") => `<path d="M${a.map(f)}L${b.map(f)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${plus}/>`;
  const poly = (l, c = "#cde6ff", w = 4) => `<path d="M${l.map(p => p.map(f)).join("L")}Z" fill="${c}" stroke="${E}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const texte = (x, y, t, taille = 14, c = E, ancre = "middle") => `<text x="${f(x)}" y="${f(y)}" font-size="${taille}" font-weight="800" fill="${c}" text-anchor="${ancre}" dominant-baseline="central">${t}</text>`;
  const rond = (p, r = 4, c = R) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${c}"/>`;
  const tourner = (l, a, x = 50, y = 50) => l.map(([u, v]) => [x + (u - x) * Math.cos(rad(a)) + (v - y) * Math.sin(rad(a)), y - (u - x) * Math.sin(rad(a)) + (v - y) * Math.cos(rad(a))]);
  const milieu = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  /* Petit trait « même longueur » au milieu d'un côté */
  const marque = (a, b) => { const m = milieu(a, b), d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / d * 6, (a[0] - b[0]) / d * 6]; return seg([m[0] - n[0], m[1] - n[1]], [m[0] + n[0], m[1] + n[1]], R, 3); };
  /* Petit carré « angle droit » au sommet s, entre a et b */
  const coin = (s, a, b, k = 11) => { const u = p => { const d = Math.hypot(p[0] - s[0], p[1] - s[1]); return [(p[0] - s[0]) / d * k, (p[1] - s[1]) / d * k]; }, p = u(a), q = u(b); return `<path d="M${f(s[0] + p[0])} ${f(s[1] + p[1])}l${f(q[0])} ${f(q[1])}l${f(-p[0])} ${f(-p[1])}" fill="none" stroke="${R}" stroke-width="3"/>`; };
  const TRI = { "équilatéral": [[50, 15], [90, 84], [10, 84]], "isocèle": [[50, 6], [76, 92], [24, 92]], rectangle: [[16, 16], [16, 84], [92, 84]], quelconque: [[24, 22], [92, 60], [8, 86]] };
  const QUAD = { "carré": [[18, 18], [82, 18], [82, 82], [18, 82]], rectangle: [[6, 27], [94, 27], [94, 73], [6, 73]], losange: [[50, 6], [80, 50], [50, 94], [20, 50]], "trapèze": [[32, 24], [68, 24], [94, 78], [6, 78]], "parallélogramme": [[30, 26], [96, 26], [70, 76], [4, 76]] };
  const regulier = (n, r = 42) => Array.from({ length: n }, (_, i) => pt(50, 50, 90 + 360 / n * i, r));
  const cadre = (x, y, l, h, c = "#fff", w = 2) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" fill="${c}" stroke="${E}" stroke-width="${w}"/>`;
  const large = (h, s, l = 220) => [l, h, s];
  const COULEURS = { rouge: "#e2252b", bleu: "#1c57d6", jaune: "#ffd800", vert: "#2a9d46", orange: "#f5841f", violet: "#7b2fa8", noir: "#222", blanc: "#fff", rose: "#f58fb5", gris: "#9a9a9a" };

  const D = {
    ligne(genre, a = 0) {
      if (genre === "courbe") return `<g transform="rotate(${a} 50 50)"><path d="M8 62C28 6 50 6 54 48S80 92 92 34" fill="none" stroke="${B}" stroke-width="5" stroke-linecap="round"/></g>`;
      if (genre === "brisée") return `<g transform="rotate(${a} 50 50)"><path d="M6 66L28 26L48 72L68 28L94 62" fill="none" stroke="${B}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></g>`;
      return seg(pt(50, 50, a, 44), pt(50, 50, a, -44), B, 5);
    },
    trait(genre, a = 0) { // droite, demi-droite, segment : les bouts sont marqués par un point
      const long = genre === "segment" ? [30, 30] : genre === "demi-droite" ? [30, 75] : [75, 75], p = pt(50, 50, a, -long[0]), q = pt(50, 50, a, long[1]);
      return seg(p, q, B, 4) + (genre === "droite" ? "" : rond(p, 5)) + (genre === "segment" ? rond(q, 5) : "");
    },
    deux(genre, a = 0, ecart = 40) { // deux droites
      if (genre === "parallèles") { const g = pt(50, 50, a + 90, 17), h = pt(50, 50, a + 90, -17); return seg(pt(...g, a, 70), pt(...g, a, -70), B) + seg(pt(...h, a, 70), pt(...h, a, -70), B); }
      const e = genre === "perpendiculaires" ? 90 : ecart;
      return seg(pt(50, 50, a, 70), pt(50, 50, a, -70), B) + seg(pt(50, 50, a + e, 70), pt(50, 50, a + e, -70), B) + (e === 90 ? coin([50, 50], pt(50, 50, a, 20), pt(50, 50, a + 90, 20)) : "");
    },
    angle(deg, rot = 0) {
      const m = rot + deg / 2, s = pt(50, 50, m, -24), a = pt(...s, rot, 62), b = pt(...s, rot + deg, 62), p = pt(...s, rot, 17), q = pt(...s, rot + deg, 17);
      return `<path d="M${s}L${p}A17 17 0 0 0 ${q}Z" fill="${J}"/>` + seg(s, a, E, 5) + seg(s, b, E, 5);
    },
    triangle(genre, rot = 0) {
      const l = tourner(TRI[genre], rot), [a, b, c] = l;
      return poly(l) + (genre === "équilatéral" ? marque(a, b) + marque(b, c) + marque(c, a) : genre === "isocèle" ? marque(a, b) + marque(a, c) : genre === "rectangle" ? coin(b, a, c) : "");
    },
    quadri(genre, rot = 0, inter = "") {
      const l = tourner(QUAD[genre], rot), [a, b, c, d] = l, m = l.map((p, i) => milieu(p, l[(i + 1) % 4]));
      return poly(l, "#cdf0dc") + (inter === "diagonales" ? seg(a, c, R) + seg(b, d, R) : inter === "médianes" ? seg(m[0], m[2], R) + seg(m[1], m[3], R) : inter === "diagonale" ? seg(a, c, R) : inter === "médiane" ? seg(m[1], m[3], R)
        : (genre === "carré" || genre === "rectangle" ? l.map((p, i) => coin(p, l[(i + 1) % 4], l[(i + 3) % 4], 9)).join("") : "") + (genre === "carré" || genre === "losange" ? l.map((p, i) => marque(p, l[(i + 1) % 4])).join("") : ""));
    },
    forme(genre) {
      if (genre === "cercle") return `<circle cx="50" cy="50" r="41" fill="${J}" stroke="${E}" stroke-width="4"/>`;
      if (genre === "ovale") return `<ellipse cx="50" cy="50" rx="46" ry="27" fill="${J}" stroke="${E}" stroke-width="4"/>`;
      if (genre === "demi-cercle") return `<path d="M8 66A42 42 0 0 1 92 66Z" fill="${J}" stroke="${E}" stroke-width="4"/>`;
      if (genre === "triangle") return poly(TRI["équilatéral"], J);
      if (genre === "carré" || genre === "rectangle") return poly(QUAD[genre], J);
      if (genre === "tache") return `<path d="M30 16C54 2 88 20 84 44S96 82 64 86 14 88 16 58 8 28 30 16Z" fill="${J}" stroke="${E}" stroke-width="4"/>`;
      return poly(regulier({ pentagone: 5, hexagone: 6, octogone: 8 }[genre]), J);
    },
    rond(quoi) { // le cercle et ses parties
      return `<circle cx="50" cy="50" r="41" fill="#fff" stroke="${quoi === "cercle" ? R : E}" stroke-width="${quoi === "cercle" ? 7 : 4}"/>` + (quoi === "rayon" ? seg([50, 50], pt(50, 50, 35, 41), R, 5) : quoi === "diamètre" ? seg(pt(50, 50, 25, 41), pt(50, 50, 25, -41), R, 5) : "") + rond([50, 50], quoi === "centre" ? 7 : 3, quoi === "centre" ? R : E);
    },
    solide(genre) {
      const a = "#cde6ff", b = "#9cc4ea", c = "#e8f4ff";
      return { cube: poly([[14, 36], [64, 36], [64, 88], [14, 88]], a) + poly([[14, 36], [36, 14], [86, 14], [64, 36]], c) + poly([[64, 36], [86, 14], [86, 66], [64, 88]], b),
        "parallélépipède": poly([[4, 46], [74, 46], [74, 82], [4, 82]], a) + poly([[4, 46], [24, 26], [96, 26], [74, 46]], c) + poly([[74, 46], [96, 26], [96, 62], [74, 82]], b),
        cylindre: `<path d="M20 22V78A30 11 0 0 0 80 78V22" fill="${a}" stroke="${E}" stroke-width="4"/><ellipse cx="50" cy="22" rx="30" ry="11" fill="${c}" stroke="${E}" stroke-width="4"/>`,
        "cône": `<path d="M50 8L16 78A34 12 0 0 0 84 78Z" fill="${a}" stroke="${E}" stroke-width="4" stroke-linejoin="round"/><path d="M16 78A34 12 0 0 1 84 78" fill="none" stroke="${E}" stroke-width="2" stroke-dasharray="4 4"/>`,
        pyramide: poly([[48, 8], [8, 74], [58, 92]], a) + poly([[48, 8], [58, 92], [94, 68]], b),
        "sphère": `<circle cx="50" cy="50" r="41" fill="${a}" stroke="${E}" stroke-width="4"/><path d="M9 50A41 13 0 0 0 91 50" fill="none" stroke="${E}" stroke-width="2"/><path d="M9 50A41 13 0 0 1 91 50" fill="none" stroke="${E}" stroke-width="2" stroke-dasharray="4 4"/><ellipse cx="36" cy="28" rx="9" ry="6" fill="#fff"/>` }[genre];
    },
    /* Le cube, avec une partie en rouge */
    partie(quoi) {
      const s = D.solide("cube");
      return quoi === "face" ? s + poly([[14, 36], [64, 36], [64, 88], [14, 88]], "#f79aa0") : quoi === "arête" ? s + seg([14, 36], [64, 36], R, 7) : s + rond([64, 36], 7);
    },
    /* Cases coloriées sur un quadrillage */
    cases(l, cols, rangs, c = V) {
      const k = Math.min(94 / cols, 94 / rangs), x = (100 - k * cols) / 2, y = (100 - k * rangs) / 2;
      return Array.from({ length: cols * rangs }, (_, i) => { const u = i % cols, v = Math.floor(i / cols); return `<rect x="${f(x + u * k)}" y="${f(y + v * k)}" width="${f(k)}" height="${f(k)}" fill="${l.some(([a, b]) => a === u && b === v) ? c : "#fff"}" stroke="#8a97b5" stroke-width="1.5"/>`; }).join("");
    },
    /* Une figure et son image, de part et d'autre d'un axe */
    transfo(a, b, axe = true) {
      const g = (l, x) => Array.from({ length: 16 }, (_, i) => { const u = i % 4, v = Math.floor(i / 4); return `<rect x="${x + u * 24}" y="${6 + v * 24}" width="24" height="24" fill="${l.some(([p, q]) => p === u && q === v) ? (x < 50 ? "#7db4ee" : "#ffb36b") : "#fff"}" stroke="#8a97b5" stroke-width="1.5"/>`; }).join("");
      return large(108, g(a, 8) + g(b, 116) + (axe ? seg([110, 2], [110, 106], R, 3, 'stroke-dasharray="6 6"') : ""));
    },
    latte(debut, cm) { // un segment posé sur une latte graduée en centimètres
      const x = n => 14 + n * 16;
      return large(76, seg([x(debut), 20], [x(debut + cm), 20], R, 5) + rond([x(debut), 20], 5) + rond([x(debut + cm), 20], 5) + `<rect x="4" y="34" width="212" height="38" rx="4" fill="#fff0c4" stroke="${E}" stroke-width="2"/>` +
        Array.from({ length: 13 }, (_, i) => seg([x(i), 35], [x(i), 48], E, 2) + texte(x(i), 60, i, 13)).join("") + Array.from({ length: 12 }, (_, i) => seg([x(i + .5), 35], [x(i + .5), 42], E, 1)).join(""));
    },
    /* Quadrillage codé : colonnes A, B, C…, lignes 1, 2, 3… (de bas en haut) */
    plan(objets, n = 5) {
      const k = 86 / n;
      return Array.from({ length: n * n }, (_, i) => `<rect x="${f(13 + i % n * k)}" y="${f(1 + Math.floor(i / n) * k)}" width="${f(k)}" height="${f(k)}" fill="#fff" stroke="#8a97b5" stroke-width="1.2"/>`).join("") +
        Array.from({ length: n }, (_, i) => texte(13 + (i + .5) * k, 94, "ABCDEF"[i], 9) + texte(6, 1 + (n - i - .5) * k, i + 1, 9)).join("") + objets.map(([c, r, t]) => texte(13 + (c + .5) * k, 2 + (n - r - .5) * k, t, 12)).join("");
    },
    cotes(genre, l) { // figure avec ses mesures
      if (genre === "carré") return cadre(20, 8, 62, 62, "#cde6ff", 4) + texte(51, 84, l[0] + " cm", 13) ;
      if (genre === "rectangle") return large(100, cadre(20, 10, 130, 62, "#cde6ff", 4) + texte(85, 86, l[0] + " cm", 15) + texte(186, 41, l[1] + " cm", 15));
      return large(104, poly([[90, 6], [170, 80], [44, 80]]) + texte(107, 95, l[0] + " cm", 15) + texte(166, 34, l[1] + " cm", 15) + texte(34, 38, l[2] + " cm", 15));
    },
    argent(l) { // valeurs en centimes
      const pieces = l.filter(v => v < 500), billets = l.filter(v => v >= 500), CB = { 500: "#d9dcd8", 1000: "#f4b3a6", 2000: "#a9c9ec", 5000: "#f7c78c", 10000: "#b7dba6" };
      let x = 4, y = 4, h = 0, s = "";
      const place = (w, t) => { if (x + w > 216) { x = 4; y += h + 4; h = 0; } h = Math.max(h, t); const p = [x, y]; x += w + 5; return p; };
      for (const v of billets) { const [a, b] = place(66, 34); s += `<rect x="${a}" y="${b}" width="66" height="34" rx="3" fill="${CB[v]}" stroke="${E}" stroke-width="2"/>` + texte(a + 33, b + 18, v / 100 + " €", 16); }
      for (const v of pieces) { const [a, b] = place(34, 34), r = v >= 100 ? 16 : v >= 10 ? 14 : 12; s += `<circle cx="${a + 17}" cy="${b + 17}" r="${r}" fill="${v >= 100 ? "#dfe3ea" : v >= 10 ? "#f3cf57" : "#d98e5f"}" stroke="${E}" stroke-width="2"/>` + (v >= 100 ? `<circle cx="${a + 17}" cy="${b + 17}" r="11" fill="${v === 200 ? "#f3cf57" : "#f7f8fa"}" stroke="${E}"/>` : "") + texte(a + 17, b + 18, v >= 100 ? v / 100 + "€" : v + "c", 10.5); }
      return large(y + h + 4, s);
    },
    tableau(l) { // première ligne = titres
      const n = l[0].length, w = 212 / n, h = 26;
      return large(l.length * h + 8, l.map((r, i) => r.map((t, k) => `<rect x="${f(4 + k * w)}" y="${4 + i * h}" width="${f(w)}" height="${h}" fill="${i && k ? "#fff" : "#cde6ff"}" stroke="${E}" stroke-width="1.5"/>` + texte(4 + (k + .5) * w, 5 + (i + .5) * h, t, String(t).length > 8 ? 10 : 13)).join("")).join(""));
    },
    bandes(l, max = 10) { // diagramme à bandes
      const w = 190 / l.length, y = v => 118 - v * 110 / max;
      return large(140, Array.from({ length: max / 2 + 1 }, (_, i) => seg([26, y(2 * i)], [216, y(2 * i)], "#c9d5e8", 1) + texte(14, y(2 * i), 2 * i, 11)).join("") + l.map(([t, v], i) => `<rect x="${f(30 + i * w)}" y="${f(y(v))}" width="${f(w - 10)}" height="${f(118 - y(v))}" fill="${["#7db4ee", "#ffb36b", "#8fd3a6", "#f79aa0", "#b8afe8"][i % 5]}" stroke="${E}" stroke-width="2"/>` + texte(25 + (i + .5) * w, 130, t, 12)).join("") + seg([26, 118], [216, 118], E, 2));
    },
    ensembles(a, b, dansA, deux, dansB) {
      const col = (l, x) => l.map((t, i) => texte(x, 62 + (i - (l.length - 1) / 2) * 20, t, String(t).length > 4 ? 10 : 15)).join("");
      const t = Math.max(a.length, b.length) > 9 ? 10.5 : 12; return large(124, `<circle cx="78" cy="68" r="52" fill="#7db4ee55" stroke="${B}" stroke-width="3"/><circle cx="142" cy="68" r="52" fill="#ffb36b55" stroke="#d9731a" stroke-width="3"/>` + texte(54, 8, a, t, B) + texte(166, 8, b, t, "#b0560a") + col(dansA, 52) + col(deux, 110) + col(dansB, 168));
    },
    arbre(haut, bas) { // chaque choix du haut va avec chaque choix du bas
      const n = haut.length * bas.length, x = i => 220 / n * (i + .5);
      return large(118, haut.map((h, i) => { const m = 220 / haut.length * (i + .5); return seg([110, 12], [m, 42], E, 2) + bas.map((b, k) => seg([m, 60], [x(i * bas.length + k), 88], E, 2) + texte(x(i * bas.length + k), 102, b, 17)).join("") + texte(m, 51, h, 17); }).join("") + rond([110, 10], 5));
    },
    famille(l) { // arbre généalogique : [grand-père, grand-mère, père, mère, enfant, enfant]
      const c = (x, y, t) => `<rect x="${x - 27}" y="${y - 11}" width="54" height="22" rx="8" fill="#fff0c4" stroke="${E}" stroke-width="2"/>` + texte(x, y + 1, t, 12);
      return large(124, seg([57, 14], [57, 58], E, 2) + seg([30, 14], [84, 14], E, 2) + seg([57, 62], [160, 62], E, 2) + seg([108, 62], [108, 86], E, 2) + seg([76, 86], [140, 86], E, 2) + seg([76, 86], [76, 106], E, 2) + seg([140, 86], [140, 106], E, 2) + c(30, 14, l[0]) + c(92, 14, l[1]) + c(57, 62, l[2]) + c(160, 62, l[3]) + c(76, 109, l[4]) + c(140, 109, l[5]));
    },
    calcul(a, op, b, r = null) { // calcul écrit, chiffres alignés
      const n = Math.max(String(a).length, String(b).length, r === null ? 0 : String(r).length, 2), x = i => 78 - (n - 1 - i) * 20, ligne = (v, y, c) => [...String(v)].map((d, i, l) => texte(x(n - l.length + i), y, d, 24, c)).join("");
      return Array.from({ length: n }, (_, i) => texte(x(i), 9, ["UM", "C", "D", "U"][4 - n + i], 9, B)).join("") + ligne(a, 28, E) + texte(x(0) - 20, 54, op, 22) + ligne(b, 54, E) + seg([x(0) - 26, 69], [92, 69], E, 3) + (r === null ? "" : ligne(r, 86, B));
    },
    tapis(r) { // un morceau du tapis de 100 (lignes de 10, de 1 à 100), la case r est cachée
      const c = (r - 1) % 10, l = Math.floor((r - 1) / 10), c0 = Math.min(Math.max(c - 1, 0), 7), l0 = Math.min(Math.max(l - 1, 0), 7);
      return Array.from({ length: 9 }, (_, i) => { const v = (l0 + Math.floor(i / 3)) * 10 + c0 + i % 3 + 1; return `<rect x="${5 + i % 3 * 30}" y="${5 + Math.floor(i / 3) * 30}" width="30" height="30" fill="${v === r ? J : "#fff"}" stroke="${E}" stroke-width="2"/>` + texte(20 + i % 3 * 30, 21 + Math.floor(i / 3) * 30, v === r ? "?" : v, 14); }).join("");
    },
    verre(max, k, unite) { // récipient gradué en 10 parts
      return `<path d="M22 8V94H70V8" fill="none" stroke="${E}" stroke-width="4"/><rect x="24" y="${92 - 8 * k}" width="44" height="${8 * k}" fill="#8cc8f5"/>` + Array.from({ length: 11 }, (_, i) => seg([70, 92 - 8 * i], [i % 5 ? 64 : 58, 92 - 8 * i], E, 2)).join("") + texte(74, 13, max, 9, E, "start") + texte(74, 52, max / 2, 9, E, "start") + texte(74, 92, "0 " + unite, 9, E, "start");
    },
    frise(debut, pas, repere) { // 5 intervalles, une flèche sur l'année
      const x = a => 14 + (a - debut) / (5 * pas) * 184;
      return large(74, `<path d="M4 44H206l-8-7m8 7l-8 7" fill="none" stroke="${E}" stroke-width="4"/>` + Array.from({ length: 6 }, (_, i) => seg([x(debut + i * pas), 36], [x(debut + i * pas), 52], E, 3) + texte(x(debut + i * pas), 64, debut + i * pas, 11)).join("") + (repere == null ? "" : `<path d="M${f(x(repere))} 34l-8-12h5V6h6v16h5Z" fill="${R}"/>`));
    },
    couleurs(...l) { return l.map((c, i) => `<circle cx="${l.length === 1 ? 50 : 32 + 36 * i}" cy="50" r="${l.length === 1 ? 40 : 28}" fill="${COULEURS[c]}" stroke="${E}" stroke-width="3" ${l.length > 1 ? 'style="mix-blend-mode:multiply"' : ""}/>`).join(""); },
    melodie(l) { // hauteur des notes, de 0 (grave) à 6 (aigu)
      return large(90, [18, 32, 46, 60, 74].map(y => seg([6, y], [214, y], "#a9b8d3", 1.5)).join("") + l.map((h, i) => { const x = 24 + i * 172 / (l.length - 1), y = 76 - h * 9; return `<ellipse cx="${f(x)}" cy="${y}" rx="8" ry="6" fill="${E}" transform="rotate(-18 ${f(x)} ${y})"/>` + seg([x + 7, y - 2], [x + 7, y - 26], E, 2.5); }).join(""));
    },
    paysage(quoi) { // un paysage simple : ciel, horizon, trois plans ; quoi = ce que montre la flèche
      const y = { ciel: 18, horizon: 50, fond: 58, milieu: 76, avant: 104 }[quoi];
      return large(128, `<rect width="220" height="52" fill="#cfe9ff"/><rect y="52" width="220" height="76" fill="#cdeaa8"/><path d="M0 52L34 30L66 52L104 26L142 52Z" fill="#a9b6c9"/><path d="M0 52H220" stroke="${quoi === "horizon" ? R : "#6d7c99"}" stroke-width="${quoi === "horizon" ? 5 : 2}"/>` + texte(170, 60, "🏠", 15) + texte(196, 58, "🌳", 12) + texte(120, 82, "🌳", 28) + texte(60, 104, "🌻", 40) + (quoi === "horizon" ? "" : `<path d="M216 ${y}l-14-9v6h-14v6h14v6Z" fill="${R}"/>`));
    },
  };
  return D;
})();
/* Rend le dessin ; certains sont larges (220 × hauteur), les autres tiennent dans un carré */
function dessinFig(nom, ...p) {
  const r = FIGURES[nom](...p), [l, h, s] = Array.isArray(r) ? r : [100, 100, r];
  return dessin(`<svg viewBox="0 0 ${l} ${h}" role="img" aria-label="Dessin">${s}</svg>`, "horloge" + (l > 100 ? " forme large" : ""));
}
