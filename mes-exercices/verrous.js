"use strict";
/* Un programme (de la classe ou d'un élève) : une ligne par activité { t: texte, j: [jeux], n: [niveaux ouverts, si pas tous] } */
function lignesPropres(l) {
  const texte = x => typeof x === "string";
  return (Array.isArray(l) ? l : []).filter(x => x && texte(x.t) && x.t.trim() && Array.isArray(x.j)).slice(0, 24).map(x => {
    const n = [1, 2, 3].filter(k => Array.isArray(x.n) && x.n.includes(k));
    return { t: x.t.trim().slice(0, 120), j: x.j.filter(texte).slice(0, 12), ...(n.length && n.length < 3 && { n }) };
  });
}
/* o = dans l'ordre, k = nombre de jeux à réussir par chapitre */
const reglesPropres = l => ({ ...(typeof l.o === "boolean" && { o: l.o }), ...(Number.isInteger(l.k) && l.k >= 1 && l.k <= 5 && { k: l.k }) });
/* Seul fichier qui parle à la base en ligne : verrous, cadenas de l'école et connexion du prof. */
const Verrous = (() => {
  // Commence par « zzzzzzzz » exprès : le site des dictées prend la PREMIÈRE classe du prof par ordre
  // alphabétique. Ce document doit donc toujours venir après la vraie classe.
  const DOC = `https://firestore.googleapis.com/v1/projects/${BASE.projet}/databases/(default)/documents/classes/zzzzzzzz-jeux-p3?key=${BASE.cle}`;
  const lire = (k, d) => { try { return JSON.parse(localStorage.getItem("jeux-" + k)) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem("jeux-" + k, JSON.stringify(v)); } catch { /* stockage refusé */ } };
  // Les données en ligne ne sont jamais crues sur parole : on ne garde que ce qui a la bonne forme.
  const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;
  function propre(d) {
    const r = { verrous: Array.isArray(d?.verrous) ? d.verrous.filter(x => typeof x === "string") : [], mode: "auto", fin: "", horaires: null, ouvertures: {}, soirs: {}, listes: {}, perso: 0, mot: "", motFin: "", vue: "deux", ordre: false, objectif: 3, serie: 0, tuilesOff: [], libresOff: [], apres: false };
    // Le programme de la classe : « 2027-01-12-0 » = ce jour-là ; « tous-0 » = ancien programme de chaque jour.
    const vieux = new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10); // les jours passés s'effacent après deux semaines
    const listes = d?.listes && typeof d.listes === "object" ? d.listes : { "tous-0": { ids: d?.impose, n: d?.serie } }; // ancien format
    for (const [k, l] of Object.entries(listes)) {
      if (!/^(tous|\d{4}-\d\d-\d\d)-0$/.test(k) || (k[0] !== "t" && k.slice(0, 10) < vieux) || !Array.isArray(l?.ids)) continue;
      const lignes = lignesPropres(l.lignes), ids = [...new Set(lignes.length ? lignes.flatMap(x => x.j) : l.ids.filter(x => typeof x === "string"))].slice(0, 24);
      if (ids.length || lignes.length) r.listes[k] = { ids, n: Number.isFinite(l.n) ? l.n : 0, ...reglesPropres(l), ...(lignes.length && { lignes }) };
    }
    if (Number.isFinite(d?.perso)) r.perso = d.perso; // dernière fois qu'un programme d'élève a changé
    if (typeof d?.mot === "string") r.mot = d.mot.trim().slice(0, 160);
    if (r.mot && /^\d{4}-\d\d-\d\d$/.test(d.motFin)) r.motFin = d.motFin;
    if (["impose", "libre"].includes(d?.vue)) r.vue = d.vue;
    r.ordre = d?.ordre === true;
    if (Number.isInteger(d?.objectif) && d.objectif >= 1 && d.objectif <= 5) r.objectif = d.objectif;
    if (Number.isFinite(d?.serie)) r.serie = d.serie;
    // L'accueil des élèves : tuiles cachées, jeux libres fermés, jeux libres seulement après le travail du jour
    for (const k of ["tuilesOff", "libresOff"]) if (Array.isArray(d?.[k])) r[k] = [...new Set(d[k].filter(x => /^[a-z]{2,12}$/.test(x)))].slice(0, 40);
    r.apres = d?.apres === true;
    if (d?.ouvertures && typeof d.ouvertures === "object") r.ouvertures = Object.fromEntries(Object.entries(d.ouvertures).filter(([, j]) => /^\d{4}-\d\d-\d\d$/.test(j)));
    // Ouvert aussi à la maison ce jour-là, jusqu'à cette heure : { "2027-01-12": "20:00" }
    if (d?.soirs && typeof d.soirs === "object") r.soirs = Object.fromEntries(Object.entries(d.soirs).filter(([j, h]) => /^\d{4}-\d\d-\d\d$/.test(j) && j >= vieux && HEURE.test(h)));
    if (["ouvert", "ferme"].includes(d?.mode)) r.mode = d.mode;
    if (r.mode !== "auto" && /^\d{4}-\d\d-\d\d$/.test(d.fin)) r.fin = d.fin;
    if (d?.horaires && typeof d.horaires === "object") r.horaires = Object.fromEntries(Object.entries(d.horaires)
      .filter(([, h]) => Array.isArray(h) && h.length === 2 && h.every(x => HEURE.test(x)) && h[0] < h[1]));
    return r;
  }
  let reglages = propre(lire("reglages", {}));

  // La connexion est partagée avec le site des dictées (mêmes clés « dk-… », même format) : on se connecte une seule fois.
  const lireAcces = () => { try { return JSON.parse(sessionStorage.getItem("dk-acces")) || JSON.parse(localStorage.getItem("dk-acces-prof")); } catch { return null; } };
  const retenu = () => { try { return !!localStorage.getItem("dk-acces-prof"); } catch { return false; } };
  let acces = lireAcces();

  function garder(a, retenir) {
    acces = a;
    try { sessionStorage.removeItem("dk-acces"); localStorage.removeItem("dk-acces-prof"); if (a) retenir ? localStorage.setItem("dk-acces-prof", JSON.stringify(a)) : sessionStorage.setItem("dk-acces", JSON.stringify(a)); } catch { /* idem */ }
  }
  async function demander(url, options) {
    const r = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(12000), ...options });
    if (!r.ok && r.status !== 404) throw Object.assign(new Error("Erreur " + r.status), { status: r.status });
    return r;
  }
  async function jeton() {
    acces = lireAcces();
    if (!acces) throw Object.assign(new Error("session"), { status: 401 });
    if (acces.fin < Date.now() + 60000) {
      let d;
      try {
        d = await (await demander("https://securetoken.googleapis.com/v1/token?key=" + BASE.cle, { method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(acces.cle) })).json();
      } catch (e) { if (e.status === 400) e.status = 401; throw e; }
      garder({ jeton: d.id_token, cle: d.refresh_token, uid: d.user_id, fin: Date.now() + d.expires_in * 1000 }, retenu());
    }
    return acces.jeton;
  }
  return {
    get connecte() { return !!acces; },
    get uid() { return acces?.uid; },
    jeton,
    get reglages() { return structuredClone(reglages); },
    /* Verrouillé, sauf si la date d'ouverture programmée est arrivée */
    ferme: (id, r = reglages) => r.verrous.includes(id) && !(r.ouvertures[id] && r.ouvertures[id] <= aujourdhui()),
    /* Relit les réglages en ligne. Sans réseau : les derniers connus restent valables. */
    async charger() {
      const r = await demander(DOC);
      const d = r.status === 404 ? {} : JSON.parse((await r.json()).fields?.data?.stringValue || "{}");
      reglages = propre(d);
      ecrire("reglages", reglages);
    },
    async enregistrer(nouveau) {
      const d = propre(nouveau);
      const t = await jeton();
      const r = await demander(DOC, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t },
        body: JSON.stringify({ fields: { owner: { stringValue: acces.uid }, data: { stringValue: JSON.stringify(d) } } }) });
      if (!r.ok) throw new Error("Erreur " + r.status);
      reglages = d;
      ecrire("reglages", reglages);
    },
    async connexion(email, mdp, retenir) {
      const d = await (await demander("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + BASE.cle, { method: "POST",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: mdp, returnSecureToken: true }) })).json();
      garder({ jeton: d.idToken, cle: d.refreshToken, uid: d.localId, fin: Date.now() + d.expiresIn * 1000 }, retenir);
    },
    deconnexion() { garder(null); },
  };
})();
