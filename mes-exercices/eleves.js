"use strict";
/* Qui joue, et ses résultats. En ligne : seulement le code secret de la carte, jamais de prénom.
   Les cartes, les prénoms et la classe sont ceux du site des dictées (clés « dk-… »). */
const Eleves = (() => {
  /* Invité (élève d'une autre classe, sur une tablette de l'école) : ses jeux ne sont gardés que le temps de sa visite */
  const ou = k => k.startsWith("jeux-invite") ? sessionStorage : localStorage;
  const lire = (k, d) => { try { return JSON.parse(ou(k).getItem(k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { ou(k).setItem(k, JSON.stringify(v)); } catch { /* stockage refusé */ } };
  const RACINE = `https://firestore.googleapis.com/v1/projects/${BASE.projet}/databases/(default)/documents`;
  const CODE = /^[a-z]+-\d{4}$/, CLE = /^[\w.-]{1,24}$/;
  const lireCode = s => /^([a-z]+)[ -]*(\d{4})$/.exec(String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim())?.slice(1).join("-") || "";
  const classe = () => { const c = lire("dk-code-classe", ""); return /^[a-z0-9]{6,20}$/.test(c) ? c : ""; };
  const profils = () => Object.values(lire("dk-profils", {})).filter(p => p && CODE.test(p.code) && p.nom).map(p => ({ id: String(p.id), code: p.code, nom: String(p.nom).slice(0, 24) })).sort((a, b) => a.nom.localeCompare(b.nom));

  /* Résultats : h = parties, m = meilleur score par compétence, s = jeux LearningApps réussis, a = avis du prof,
     v = révision (case, date), d = le tableau du jour { j: jour, g: groupe, l: { ligne: [0 rien, 1 commencé, 2 fini ; date] }, i: jeu ouvert, t: date },
     p = programmes préparés par le prof pour cet élève seulement { jour: { t: date, g: numéro du petit groupe, o, k, lignes } } ; sans lignes = comme la classe */
  const nombre = x => Number.isFinite(+x) ? Math.max(0, +x) : 0;
  const paires = (o, f) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([k]) => CLE.test(k)).map(([k, v]) => [k, f(v)]).filter(([, v]) => v != null));
  /* Les 200 dernières parties, et toujours les 2 dernières qui comptent pour chaque compétence */
  function tailler(h) {
    return h.filter((x, i, l) => i >= l.length - 200 || (quiCompte(x) && l.slice(i + 1).filter(y => y.c === x.c && quiCompte(y)).length < 2));
  }
  function programmes(p) {
    const vieux = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10);
    return Object.fromEntries(Object.entries(p && typeof p === "object" ? p : {}).filter(([j, x]) => /^\d{4}-\d\d-\d\d$/.test(j) && j >= vieux && x && typeof x === "object").map(([j, x]) => {
      const lignes = lignesPropres(x.lignes);
      return [j, { t: nombre(x.t), ...(lignes.length && { g: nombre(x.g), ...reglesPropres(x), lignes }) }];
    }));
  }
  function propre(r) {
    return {
      h: tailler((Array.isArray(r?.h) ? r.h : []).filter(x => x && CLE.test(x.c) && x.n > 0).map(x => ({ t: nombre(x.t), c: x.c, b: Math.min(nombre(x.b), nombre(x.n)), n: nombre(x.n), f: (Array.isArray(x.f) ? x.f : []).map(y => String(y).slice(0, 28)).slice(0, 6), ...(typeof x.j === "string" && CLE.test(x.j) && { j: x.j }) }))),
      m: paires(r?.m, v => Math.min(100, nombre(v))),
      s: paires(r?.s, v => Array.isArray(v) ? [nombre(v[0]), nombre(v[1])] : null),
      a: paires(r?.a, v => Array.isArray(v) && [0, 1, 2, 3, 4].includes(v[0]) ? [v[0], nombre(v[1])] : null),
      v: paires(r?.v, v => Array.isArray(v) && [0, 1, 2, 3, 4].includes(v[0]) ? [v[0], nombre(v[1])] : null),
      d: /^\d{4}-\d\d-\d\d$/.test(r?.d?.j) ? { j: r.d.j, g: [1, 2].includes(r.d.g) ? r.d.g : 0, l: Object.fromEntries(Object.entries(paires(r.d.l, v => Array.isArray(v) && [0, 1, 2].includes(v[0]) ? [v[0], nombre(v[1])] : null)).slice(0, 40)), i: CLE.test(r.d.i) ? String(r.d.i) : "", t: nombre(r.d.t) } : null,
      p: programmes(r?.p),
    };
  }
  /* Le même jour sur deux tablettes : pour chaque ligne, le dernier changement compte */
  function fusionJour(a, b) {
    if (!a || !b || a.j !== b.j) return !a || (b && b.j > a.j) ? b : a;
    const [vieux, neuf] = a.t <= b.t ? [a, b] : [b, a], l = { ...vieux.l };
    for (const k in neuf.l) if (!l[k] || neuf.l[k][1] >= l[k][1]) l[k] = neuf.l[k];
    return { ...neuf, l };
  }
  function fusion(a, b) {
    const r = { d: fusionJour(a.d, b.d), v: { ...a.v }, h: tailler([...new Map([...a.h, ...b.h].map(x => [x.t + x.c, x])).values()].sort((x, y) => x.t - y.t)), m: { ...a.m }, s: { ...a.s }, a: { ...a.a }, p: { ...a.p } };
    for (const j in b.p) if (!r.p[j] || b.p[j].t > r.p[j].t) r.p[j] = b.p[j];
    for (const k in b.m) r.m[k] = Math.max(r.m[k] || 0, b.m[k]);
    for (const k in b.s) if (!r.s[k] || b.s[k][0] > r.s[k][0]) r.s[k] = b.s[k];
    for (const k in b.a) if (!r.a[k] || b.a[k][1] > r.a[k][1]) r.a[k] = b.a[k];
    for (const k in b.v) if (!r.v[k] || b.v[k][1] > r.v[k][1]) r.v[k] = b.v[k];
    return r;
  }

  /* Tablette de l'école : la liste de la classe a été scannée. À la maison, il n'y a que la carte de l'enfant. */
  const REPOS = 10 * 60000;
  const partagee = () => lire("jeux-partagee", false) === true;
  const repose = (duree = REPOS) => partagee() && Date.now() - lire("jeux-actif", 0) > duree;

  let qui = null; // code de la carte, « sans » (joue sans carte) ou null (pas encore demandé)
  try { const q = sessionStorage.getItem("jeux-qui"); if (q === "sans" || CODE.test(q)) qui = q; } catch { /* stockage refusé */ }
  if (repose()) qui = null;
  if (!partagee() && qui === null && profils().length === 1) qui = profils()[0].code; // à la maison : un seul enfant, pas de question
  const invite = () => qui === "sans" && partagee();
  const coffre = (code = qui) => code === "sans" && invite() ? "jeux-invite-res" : "jeux-res-" + (CODE.test(code) ? code : "sans");
  const garde = code => { const d = lire(coffre(code), {}); return { ...propre(d), attente: !!d.attente }; };
  let res = garde();

  const adresse = (code, plus = "") => `${RACINE}/classes/${classe()}/eleves/${code}?key=${BASE.cle}${plus}`;
  async function appel(url, options) {
    const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(12000), ...options });
    if (r.status === 404) return null;
    if (!r.ok) throw Object.assign(new Error("Erreur " + r.status), { status: r.status });
    return r.json();
  }
  const contenu = d => { try { return JSON.parse(d.fields.data.stringValue) || {}; } catch { return {}; } };
  /* Relit la fiche en ligne, y ajoute nos résultats, la renvoie. Le reste de la fiche (dictées) n'est pas touché. */
  async function envoyer(code, mien, entetes = {}) {
    for (let essai = 0; ; essai++) {
      const doc = await appel(adresse(code));
      if (!doc) return null; // carte effacée par le prof
      const data = contenu(doc);
      data.jx = fusion(propre(data.jx), mien);
      // Si le prof et la tablette écrivent au même moment, le deuxième relit la fiche et recommence : rien n'est perdu.
      const seulement = doc.updateTime ? "updateTime=" + encodeURIComponent(doc.updateTime) : "exists=true";
      try {
        await appel(adresse(code, "&currentDocument." + seulement), { method: "PATCH", headers: { "Content-Type": "application/json", ...entetes },
          body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(data) }, maj: { stringValue: doc.fields.maj?.stringValue || "" } } }) });
        return data.jx;
      } catch (e) { if (essai >= 4 || ![400, 409, 412].includes(e.status)) throw e; await new Promise(f => setTimeout(f, 200 + Math.random() * 600)); }
    }
  }
  let file = Promise.resolve(); // un envoi à la fois
  function synchroniser(code = qui) {
    if (!CODE.test(code) || !classe()) return file;
    return file = file.then(async () => {
      try { const d = await envoyer(code, garde(code)); if (d) { const tout = fusion(garde(code), d); ecrire(coffre(code), tout); if (code === qui) res = tout; } }
      catch { ecrire(coffre(code), { ...garde(code), attente: true }); }
    });
  }
  /* Plusieurs changements d'affilée partent en un seul envoi ; « attente » les garde si la tablette se ferme avant */
  const bientot = {};
  function changer(f) {
    const code = qui;
    f(res); res.attente = true; ecrire(coffre(), res);
    clearTimeout(bientot[code]); bientot[code] = setTimeout(() => synchroniser(code), 1000);
  }
  const renvoyer = () => profils().filter(p => garde(p.code).attente).forEach(p => synchroniser(p.code));
  addEventListener("online", renvoyer);

  return {
    classe, profils, lireCode, renvoyer, partagee, repose,
    actif() { if (partagee()) ecrire("jeux-actif", Date.now()); },
    /* Liste scannée par le prof : « Prénom~renard1234!Prénom~loup5678 ». Elle remplace la liste précédente. */
    installer(texte) {
      const l = texte.split("!").map(x => x.split("~")).map(([n, c]) => { try { return [decodeURIComponent(n).trim().slice(0, 24), lireCode(c)]; } catch { return []; } }).filter(([n, c]) => n && c);
      if (!l.length) return 0;
      const t = lire("dk-profils", {}), avant = lire("jeux-liste", []), codes = l.map(([, c]) => c);
      for (const [id, p] of Object.entries(t)) if (avant.includes(p?.code) && !codes.includes(p.code)) delete t[id]; // élève parti
      ecrire("dk-profils", t);
      for (const [nom, code] of l) {
        const connu = Object.entries(t).find(([, p]) => p?.code === code);
        if (connu) { t[connu[0]].nom = nom; ecrire("dk-profils", t); } else { this.ajouterProfil(nom, code); Object.assign(t, lire("dk-profils", {})); }
      }
      ecrire("jeux-liste", codes); ecrire("jeux-partagee", true); ecrire("jeux-actif", Date.now());
      return codes.length;
    },
    get qui() { return qui; },
    get code() { return CODE.test(qui) ? qui : ""; },
    get invite() { return invite(); },
    get nom() { return invite() ? "Invité" : profils().find(p => p.code === qui)?.nom || ""; },
    get resultats() { return res; },
    garderClasse(c) { ecrire("dk-code-classe", c); },
    choisir(q) {
      qui = q;
      try { for (const k of ["jeux-invite-res", "jeux-invite-scores", "jeux-invite-serie", "jeux-invite-libres", "dk-invite"]) sessionStorage.removeItem(k); } catch { /* stockage refusé */ }
      try { q === null ? sessionStorage.removeItem("jeux-qui") : sessionStorage.setItem("jeux-qui", q); } catch { /* idem */ }
      const p = profils().find(x => x.code === q);
      if (p) ecrire("dk-dernier", p.id); // les dictées s'ouvrent au même nom
      else if (classe()) { try { localStorage.removeItem("dk-dernier"); } catch { /* idem */ } }
      res = garde();
      return synchroniser();
    },
    /* Le prof vient de changer un programme : on relit la fiche, sans rien écrire */
    async relire() {
      const code = qui;
      if (!CODE.test(code) || !classe()) return;
      const doc = await appel(adresse(code));
      if (!doc) return;
      const d = garde(code), tout = { ...fusion(d, propre(contenu(doc).jx)), attente: d.attente };
      ecrire(coffre(code), tout); if (code === qui) res = tout;
    },
    async existe(code) { return !!await appel(adresse(code)); },
    ajouterProfil(nom, code) {
      const id = (nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "eleve") + "-" + code;
      ecrire("dk-profils", { ...lire("dk-profils", {}), [id]: { id, nom, code, maj: "" } });
    },
    /* m garde le meilleur % de la compétence (il ouvre le niveau suivant) et les étoiles de chaque jeu */
    partie(c, b, n, f, j, etoiles) { changer(r => {
      const x = { t: Date.now(), c, b, n, f: f.slice(0, 6), j }, k = c + "-" + j;
      r.h = tailler([...r.h, x]); r.m[k] = Math.max(r.m[k] || 0, etoiles);
      if (quiCompte(x)) r.m[c] = Math.max(r.m[c] || 0, Math.round(b / n * 100));
    }); },
    jeu(id, nb) { changer(r => { r.s[id] = [Math.max(nb, r.s[id]?.[0] || 0), Date.now()]; }); },
    /* Où en est l'élève dans le tableau du jour. Une ligne finie le reste, sauf « exact » (il a décoché « J'ai fini »). N'écrit que si quelque chose change. */
    avancee(jour, g, etats, ouvert, exact = null) {
      if (!CODE.test(qui)) return;
      const d = res.d?.j === jour ? res.d : { j: jour, g, l: {}, i: "", t: 0 };
      const neuf = Object.entries(etats).filter(([k, n]) => k === exact ? n !== d.l[k]?.[0] : n > (d.l[k]?.[0] || 0));
      if (!neuf.length && d.i === ouvert && d.g === g) return;
      const t = Date.now();
      changer(r => { r.d = { j: jour, g, l: { ...d.l, ...Object.fromEntries(neuf.map(([k, n]) => [k, [n, t]])) }, i: ouvert, t }; });
    },
    quitter() { if (CODE.test(qui) && res.d?.i) changer(r => { r.d = { ...r.d, i: "", t: Date.now() }; }); },
    /* notes = [[compétence, juste]] : tout juste, on la reverra plus tard ; une seule erreur, bientôt */
    reviser(notes) { changer(r => { const t = Date.now(); for (const c of new Set(notes.map(x => x[0]))) r.v[c] = [notes.every(x => x[0] !== c || x[1]) ? Math.min(4, (r.v[c]?.[0] ?? 0) + 1) : 0, t]; }); },
    /* ----- Côté prof ----- */
    async liste() {
      const h = { Authorization: "Bearer " + await Verrous.jeton() };
      if (!classe()) {
        const r = await appel(`${RACINE}:runQuery?key=${BASE.cle}`, { method: "POST", headers: { ...h, "Content-Type": "application/json" }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "classes" }],
          where: { fieldFilter: { field: { fieldPath: "owner" }, op: "EQUAL", value: { stringValue: Verrous.uid } } }, limit: 5 } }) });
        const c = r?.map(x => x.document?.name.split("/").pop()).find(x => x && !x.startsWith("zzzzzzzz"));
        if (!c) return null;
        ecrire("dk-code-classe", c);
      }
      const noms = lire("dk-noms", {}), l = [];
      let page = "";
      do {
        const r = await appel(`${RACINE}/classes/${classe()}/eleves?key=${BASE.cle}&pageSize=100${page && "&pageToken=" + encodeURIComponent(page)}`, { headers: h });
        for (const d of r?.documents || []) { const code = d.name.split("/").pop(); l.push({ code, nom: noms[code] || code, r: propre(contenu(d).jx) }); }
        page = r?.nextPageToken || "";
      } while (page);
      return l.sort((a, b) => a.nom.localeCompare(b.nom));
    },
    /* prog = { g, o, k, lignes }, ou null pour faire comme la classe */
    async programme(code, jour, prog) {
      return envoyer(code, propre({ p: { [jour]: { t: Date.now(), ...prog } } }), { Authorization: "Bearer " + await Verrous.jeton() });
    },
    async avis(code, comp, statut) {
      return envoyer(code, propre({ a: { [comp]: [statut, Date.now()] } }), { Authorization: "Bearer " + await Verrous.jeton() });
    },
  };
})();

/* Les mots du cahier de suivi. Le site propose d'après les deux dernières parties ; l'avis du prof passe avant. */
/* Seuls l'entraînement, la course et le chrono comptent : dans les autres jeux, on peut réussir au hasard. */
function quiCompte(x) { return x.n >= 5 && ["entrainement", "course", "chrono", undefined].includes(x.j); }
const STATUTS = ["Non travaillé", "Non acquis", "À retravailler", "Acquis"];
function statut(r, comp) {
  const a = r.a[comp]?.[0];
  if (a) return { n: a - 1, prof: true }; // 1 à 4 = avis du prof, 0 = laisser le site proposer
  const l = r.h.filter(x => x.c === comp && quiCompte(x)).slice(-2);
  if (!l.length) return { n: 0, prof: false };
  const pc = l.reduce((s, x) => s + x.b, 0) / l.reduce((s, x) => s + x.n, 0) * 100;
  return { n: pc >= 80 ? 3 : pc >= 60 ? 2 : 1, prof: false };
}
