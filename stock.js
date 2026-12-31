/* Profils des élèves, réglages de la classe et synchronisation en ligne */
const Ligne = {
  get active() { return !!(CONFIG.firebase.projectId && CONFIG.firebase.apiKey); },
  get classe() { return lire('code-classe', ''); },
  /* Connexion du prof : le temps de la visite, ou gardée sur son propre appareil. Le mot de passe n'est jamais retenu,
     seulement une clé de renouvellement que « Me déconnecter » efface. */
  get acces() { try { return JSON.parse(sessionStorage.getItem('dk-acces')) || lire('acces-prof', null); } catch { return lire('acces-prof', null); } },
  get jeton() { return this.acces?.jeton || null; },
  get uid() { return this.acces?.uid || null; },
  get retenu() { return !!lire('acces-prof', null); },
  garderAcces(a, retenir) { if (retenir) { ecrire('acces-prof', a); sessionStorage.removeItem('dk-acces'); } else sessionStorage.setItem('dk-acces', JSON.stringify(a)); },
  /* Le jeton ne vaut qu'une heure : on en redemande un sans déranger le prof */
  renouveler() {
    const a = this.acces; if (!a || a.fin > Date.now() + 60000) return;
    return this.attenteJeton ??= (async () => {
      const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + CONFIG.firebase.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(a.cle) });
      if (!r.ok) throw Object.assign(new Error('session'), { status: r.status === 400 ? 401 : r.status });
      const d = await r.json(); if (this.acces) this.garderAcces({ jeton: d.id_token, cle: d.refresh_token, uid: d.user_id, fin: Date.now() + d.expires_in * 1000 }, this.retenu);
    })().finally(() => { this.attenteJeton = null; });
  },
  async appel(chemin, { method = 'GET', body, prof = false, requete = '' } = {}) {
    const { projectId, apiKey } = CONFIG.firebase;
    if (prof) await this.renouveler();
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents${chemin}?key=${apiKey}${requete}`, {
      method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...(prof && { Authorization: 'Bearer ' + this.jeton }) }, body: body && JSON.stringify(body),
    });
    if (r.status === 404) return null;
    if (!r.ok) throw Object.assign(new Error('Erreur ' + r.status), { status: r.status });
    return r.json();
  },
  champs: o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { stringValue: String(v) }])) }),
  lit(doc) { return doc && Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, v.stringValue])); },
  async connexion(email, mdp, retenir) {
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + CONFIG.firebase.apiKey, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: mdp, returnSecureToken: true }),
    });
    if (!r.ok) throw new Error('connexion');
    const d = await r.json();
    this.deconnexion(); this.garderAcces({ jeton: d.idToken, cle: d.refreshToken, uid: d.localId, fin: Date.now() + d.expiresIn * 1000 }, retenir);
  },
  deconnexion() { sessionStorage.removeItem('dk-acces'); oublier('acces-prof'); },
  async trouverClasse() {
    const r = await this.appel(':runQuery', { method: 'POST', prof: true, body: { structuredQuery: { from: [{ collectionId: 'classes' }], where: { fieldFilter: { field: { fieldPath: 'owner' }, op: 'EQUAL', value: { stringValue: this.uid } } }, limit: 5 } } });
    // « zzzzzzzz-… » : réglages des exercices de l'école, ce n'est pas une classe
    const nom = r?.map(x => x.document?.name).find(n => n && !n.split('/').pop().startsWith('zzzzzzzz'));
    if (nom) ecrire('code-classe', nom.split('/').pop());
    return this.classe;
  },
  async creerClasse() {
    const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
    const code = [...crypto.getRandomValues(new Uint8Array(12))].map(b => abc[b % abc.length]).join('');
    await this.appel('/classes/' + code, { method: 'PATCH', prof: true, body: this.champs({ owner: this.uid, data: JSON.stringify(Reglages.data) }) });
    ecrire('code-classe', code);
  },
  async eleves() {
    const l = []; let page = '';
    do {
      const r = await this.appel(`/classes/${this.classe}/eleves`, { prof: true, requete: '&pageSize=100' + (page && '&pageToken=' + encodeURIComponent(page)) });
      for (const d of r?.documents || []) { try { const p = normaliser(JSON.parse(this.lit(d).data)); p.code = p.id = d.name.split('/').pop(); p.nom = Noms.de(p.code); l.push(p); } catch {} }
      page = r?.nextPageToken || '';
    } while (page);
    return l;
  },
  /* Crée un élève : seul son code secret part en ligne, jamais son prénom */
  async creerEleve(nom) {
    let code; do code = nouveauCode(); while (Noms.liste[code] || await this.appel(`/classes/${this.classe}/eleves/${code}`));
    await this.appel(`/classes/${this.classe}/eleves/${code}`, { method: 'PATCH', prof: true, body: this.champs({ data: '{}', maj: '' }) });
    Noms.mettre(code, nom);
  },
  supprimer(id) { return this.appel(`/classes/${this.classe}/eleves/${id}`, { method: 'DELETE', prof: true }); },
  async lireEleve(id) { const d = this.lit(await this.appel(`/classes/${this.classe}/eleves/${id}`)); return d ? normaliser(JSON.parse(d.data)) : null; },
  /* Fusionne avec la version en ligne puis l'enregistre. Faux si le code n'existe plus. */
  async pousser(p) {
    for (let essai = 0; ; essai++) {
      const doc = await this.appel(`/classes/${this.classe}/eleves/${p.code}`), d = this.lit(doc);
      if (!d) return false;
      fusionner(p, normaliser(JSON.parse(d.data)));
      const { nom, id, code, attente, ...anonyme } = p; // le prénom reste sur l'appareil
      try {
        await this.appel(`/classes/${this.classe}/eleves/${code}`, { method: 'PATCH', requete: doc.updateTime ? '&currentDocument.updateTime=' + encodeURIComponent(doc.updateTime) : '&currentDocument.exists=true', body: this.champs({ data: JSON.stringify(anonyme), maj: p.maj }) });
        return true;
      } catch (e) { if (essai >= 4 || ![400, 409, 412].includes(e.status)) throw e; await new Promise(f => setTimeout(f, 200 + Math.random() * 600)); }
    }
  },
  async envoyer(p) {
    if (!this.active || !this.classe || !p.code) return;
    try { await this.pousser(p); p.attente = false; } catch { p.attente = true; }
    Profils.ranger(p);
  },
};

/* Correspondance code secret -> prénom : gardée uniquement sur l'appareil du prof */
const Noms = {
  get liste() { return lire('noms', {}); },
  de(code) { return this.liste[code] || code; },
  mettre(code, nom) { ecrire('noms', { ...this.liste, [code]: String(nom).slice(0, 24) }); },
  oublier(code) { const l = this.liste; delete l[code]; ecrire('noms', l); },
};
const ANIMAUX = 'abeille agneau aigle ane baleine biche canard castor cerf chat cheval chouette cigale cygne dauphin girafe grillon hamster herisson hibou koala lapin lion loup loutre lynx marmotte mouton otarie ours panda phoque pingouin poney poulain renard requin souris tigre tortue zebre'.split(' ');
const nouveauCode = () => { const a = crypto.getRandomValues(new Uint32Array(2)); return ANIMAUX[a[0] % ANIMAUX.length] + '-' + (1000 + a[1] % 9000); };
const lireCode = s => /^([a-z]+)[ -]*(\d{4})$/.exec(String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim())?.slice(1).join('-') || '';

/* Réglages : ce que le prof a changé par rapport à config.js et mots.js */
const enConge = d => CONGES.some(([a, b]) => d >= a && d <= b);
const Reglages = {
  data: lire('reglages', {}),
  get code() { return String(this.data.codeProf || CONFIG.codeProf); },
  get libre() { return this.data.libre ?? CONFIG.niveauxLibres; },
  date(id) { return this.data.dates?.[id] || CALENDRIER[id]; },
  /* Une dictée s'ouvre quelques jours avant sa date, sauf si le prof force ou bloque */
  get jours() { const j = parseInt(this.data.jours ?? CONFIG.joursAvant); return j >= 0 ? j : 7; },
  ouvertureAuto(id, date = this.date(id)) {
    const d = new Date(date + 'T12:00'); d.setDate(d.getDate() - this.jours);
    // pendant un congé : on ouvre plutôt le vendredi qui le précède
    if (!enConge(iso(d))) return iso(d);
    const c = CONGES.find(([a, b]) => iso(d) >= a && iso(d) <= b);
    const v = new Date(c[0] + 'T12:00'); do v.setDate(v.getDate() - 1); while (v.getDay() !== 5); return iso(v);
  },
  /* Date d'ouverture choisie par le prof, jamais après la dictée elle-même */
  ouvertureChoisie(id) { const o = this.data.ouvertures?.[id]; return /^\d{4}-\d\d-\d\d$/.test(o) ? (o > this.date(id) ? this.date(id) : o) : null; },
  ouverture(id) { return this.ouvertureChoisie(id) || this.ouvertureAuto(id); },
  /* Premier jour où les élèves la voient (avancé à aujourd'hui si le prof l'a ouverte à la main) */
  debut(id) { const o = this.ouverture(id), auj = iso(new Date()); return this.acces(id) === 'o' && auj < o ? auj : o; },
  /* Retient les deux dates d'une dictée ; une ouverture égale à la règle générale reste automatique */
  poser(id, o, d, ouvrir) {
    const R = this.data;
    R.dates = { ...R.dates, [id]: d }; R.ouvertures = { ...R.ouvertures, [id]: o };
    if (o === this.ouvertureAuto(id)) delete R.ouvertures[id];
    if (R.acces && (ouvrir || R.acces[id] === 'o')) delete R.acces[id];
  },
  acces(id) { return { o: 'o', f: 'f' }[this.data.acces?.[id]] || ''; },
  ouverte(id) { const a = this.acces(id); return a ? a === 'o' : iso(new Date()) >= this.ouverture(id); },
  /* Dictée conseillée à l'élève : la prochaine déjà ouverte, sinon la dernière passée */
  proposee() {
    const j = iso(new Date()), l = ORDRE.filter(id => this.ouverte(id)).sort((a, b) => this.date(a).localeCompare(this.date(b)));
    return l.find(id => this.date(id) >= j) || l.at(-1) || null;
  },
  prochaine() { const l = ORDRE.filter(id => !this.ouverte(id) && this.acces(id) !== 'f').sort((a, b) => this.ouverture(a).localeCompare(this.ouverture(b))); return l[0] || null; },
  courante() {
    const j = iso(new Date());
    return [...ORDRE].sort((a, b) => this.date(a).localeCompare(this.date(b))).find(id => this.date(id) >= j) || ORDRE.at(-1);
  },
  async charger() {
    if (!Ligne.active || !Ligne.classe) return;
    try { const d = Ligne.lit(await Ligne.appel('/classes/' + Ligne.classe)); if (d) { this.data = JSON.parse(d.data) || {}; ecrire('reglages', this.data); } } catch {}
  },
  async sauver() {
    ecrire('reglages', this.data);
    if (Ligne.active && Ligne.classe && Ligne.jeton) await Ligne.appel('/classes/' + Ligne.classe, { method: 'PATCH', prof: true, body: Ligne.champs({ owner: Ligne.uid, data: JSON.stringify(this.data) }) });
  },
};

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
const num = x => Number.isFinite(+x) ? Math.max(0, +x) : 0;
/* Remet un profil d'aplomb (les données en ligne ne sont jamais crues sur parole) */
function normaliser(p) {
  const q = { id: slug(String(p?.id || '')), nom: String(p?.nom || '?').slice(0, 24), code: lireCode(p?.code), etoiles: num(p?.etoiles), depense: num(p?.depense), objets: [], equipe: {}, d: {}, hist: [], maj: String(p?.maj || ''), attente: !!p?.attente, visite: !!p?.visite };
  if (Array.isArray(p?.objets)) q.objets = p.objets.filter(o => OBJETS[o]);
  for (const [k, v] of Object.entries(p?.equipe || {})) if (OBJETS[v]?.type === k) q.equipe[k] = v;
  for (const id of ORDRE) { const d = p?.d?.[id]; if (d) q.d[id] = { n: [0, 1, 2, 3, 4].map(i => Math.min(100, num(d.n?.[i]))), j: Object.fromEntries(JEUX.map(({ id: k }) => [k, Math.min(3, num(d.j?.[k]))])) }; }
  if (p?.jx && typeof p.jx === 'object') q.jx = p.jx; // résultats des jeux du menu : conservés tels quels
  if (Array.isArray(p?.hist)) q.hist = p.hist.filter(h => h && DICTEES[h.d]).slice(-150).map(h => ({ t: num(h.t), d: String(h.d), k: String(h.k).slice(0, 8), b: num(h.b), n: num(h.n), f: (Array.isArray(h.f) ? h.f : []).map(String).slice(0, 20), ...(Array.isArray(h.m) && { m: h.m.map(String).slice(0, 20) }) }));
  return q;
}
function fusionner(p, q) {
  p.etoiles = Math.max(p.etoiles, q.etoiles); p.depense = Math.max(p.depense, q.depense);
  p.objets = [...new Set([...p.objets, ...q.objets])];
  p.visite ||= q.visite;
  if (q.jx) p.jx = q.jx;
  if (q.maj > p.maj) p.equipe = q.equipe;
  for (const [id, d] of Object.entries(q.d)) {
    const e = dossier(p, id);
    e.n = e.n.map((x, i) => Math.max(x, d.n[i])); for (const k in d.j) e.j[k] = Math.max(e.j[k] || 0, d.j[k]);
  }
  const h = new Map([...q.hist, ...p.hist].map(x => [x.t + x.d + x.k, x]));
  p.hist = [...h.values()].sort((a, b) => a.t - b.t).slice(-150);
}
const dossier = (p, id) => p.d[id] ??= { n: [0, 0, 0, 0, 0], j: {} };
const solde = p => Math.max(0, p.etoiles - p.depense);
/* Jours d'affilée où l'enfant s'est entraîné */
function serie(p) {
  const s = new Set(p.hist.map(h => iso(new Date(h.t)))), d = new Date(); let n = 0;
  if (!s.has(iso(d))) d.setDate(d.getDate() - 1);
  while (s.has(iso(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
/* Mots dictés en classe : toute la liste, ou les mots choisis pour une révision */
const motsDictes = id => DICTEES[id].choisis || DICTEES[id].mots;
/* Tous les mots dans le désordre ; dans une révision, ceux de la grosse dictée sortent bien plus souvent (sans que l'élève le sache) */
function piocher(id) {
  const D = DICTEES[id]; if (!D.revision) return melange(D.mots);
  const c = new Set(D.choisis); return D.mots.map(m => [Math.random() ** (1 / (c.has(m) ? 5 : 1)), m]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
}
/* Une séance d'exercices. Une révision compte 75 à 100 mots : on en tire 15 au hasard,
   10 de la grosse dictée et 5 autres, en commençant par les moins travaillés. */
function motsSeance(p, id) {
  const D = DICTEES[id]; if (!D.revision) return D.mots;
  const vus = {}; for (const h of p.hist) if (h.d === id) for (const m of h.m || []) vus[m] = (vus[m] || 0) + 1;
  const c = new Set(D.choisis), tri = l => melange(l).sort((a, b) => (vus[a.mot] || 0) - (vus[b.mot] || 0));
  const s = new Set([...tri([...c]).slice(0, 10), ...tri(D.mots.filter(m => !c.has(m))).slice(0, 5)]);
  return D.mots.filter(m => s.has(m));
}
/* Mots encore fragiles : ratés, et pas réussis depuis */
function fragiles(p, id) {
  const s = new Set(), tous = DICTEES[id].mots.map(m => m.mot);
  for (const h of p.hist) if (h.d === id) {
    // c1 et c2 : le mot était affiché, le recopier ne prouve pas qu'il est su
    if (/^(n\d|c[034]|e)$/.test(h.k)) for (const m of h.m || tous) if (!h.f.includes(m)) s.delete(m);
    h.f.forEach(m => tous.includes(m) && s.add(m));
  }
  return tous.filter(m => s.has(m));
}
const INVITE = '~invite'; // élève d'une autre classe sur une tablette de l'école : rien n'est gardé après sa visite
const Profils = {
  tous() { return Object.values(lire('profils', {})).map(normaliser).sort((a, b) => b.maj.localeCompare(a.maj)); },
  invite() { let p; try { p = JSON.parse(sessionStorage.getItem('dk-invite')); } catch {} return Object.assign(normaliser(p || { nom: 'Invité', visite: true }), { id: INVITE }); },
  ranger(p) { if (p.id === INVITE) { try { sessionStorage.setItem('dk-invite', JSON.stringify(p)); } catch {} return; } const t = lire('profils', {}); t[p.id] = p; ecrire('profils', t); },
  oublier(id) { const t = lire('profils', {}); delete t[id]; ecrire('profils', t); },
  sauver(p) { p.maj = new Date().toISOString(); this.ranger(p); Ligne.envoyer(p); },
};
