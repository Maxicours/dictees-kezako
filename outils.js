/* Petits outils : affichage, sons, voix, confettis, QR code */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hasard = a => a[Math.floor(Math.random() * a.length)];
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem('dk-' + k)) ?? d; } catch { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem('dk-' + k, JSON.stringify(v)); } catch {} };
const oublier = k => { try { localStorage.removeItem('dk-' + k); } catch {} };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dateFr = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(s + 'T12:00').toLocaleDateString('fr-BE', o);

const I = {
  etoile: '<svg class="ic" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.5 7.1 1-5.200 4.900 1.300 7.100L12 17.900l-6.300 3.400 1.300-7.100-5.200-4.900 7.100-1z" fill="#ffc531" stroke="#e39a00" stroke-width="1.200" stroke-linejoin="round"/></svg>',
  son: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500z" fill="currentColor"/><path d="M16.500 9a4.200 4.200 0 010 6M19 6.500a8 8 0 010 11"/></svg>',
  lent: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l-3 2"/></svg>',
  bulle: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M4 5h16v11h-9l-4.500 4V16H4z"/><path d="M8 9.500h8M8 12.500h5"/></svg>',
  cadenas: '<svg class="ic" viewBox="0 0 24 24"><rect x="4.500" y="10.500" width="15" height="10.500" rx="3" fill="currentColor"/><path d="M8 10.500V8a4 4 0 018 0v2.500" fill="none" stroke="currentColor" stroke-width="2.400"/></svg>',
  retour: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  croix: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  roue: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/></svg>',
  chapeau: '<svg class="ic" viewBox="0 0 24 24"><path d="M12 2l6.500 15h-13z" fill="#ff8fa3" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3 19.500h18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  ok: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7"/></svg>',
};
const etoiles = n => `<span class="etoiles" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[1, 2, 3].map(i => `<span class="${i <= n ? '' : 'vide'}">${I.etoile}</span>`).join('')}</span>`;

/* ---------- Fenêtres ---------- */
function fenetre(html, { fermable = true } = {}) {
  const avant = document.activeElement;
  const f = document.createElement('div');
  f.className = 'voile';
  f.innerHTML = `<div class="fenetre" role="dialog" aria-modal="true">${fermable ? `<button class="rond fermer" aria-label="Fermer">${I.croix}</button>` : ''}${html}</div>`;
  document.body.append(f);
  f.fermer = () => { f.remove(); avant?.focus?.(); };
  if (fermable) {
    $('.fermer', f).onclick = f.fermer;
    f.onclick = e => { if (e.target === f) f.fermer(); };
    f.onkeydown = e => { if (e.key === 'Escape') f.fermer(); };
  }
  ($('input,select', f) || $('button', f))?.focus();
  return f;
}
const confirmer = (titre, texte, oui = 'Oui', non = 'Annuler') => new Promise(res => {
  const f = fenetre(`<h2>${titre}</h2><p>${texte}</p><div class="rangee"><button class="btn doux" data-n>${non}</button><button class="btn" data-o>${oui}</button></div>`, { fermable: false });
  $('[data-n]', f).onclick = () => { f.fermer(); res(false); };
  $('[data-o]', f).onclick = () => { f.fermer(); res(true); };
});
function info(txt) {
  $('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = txt;
  document.body.append(t); setTimeout(() => t.remove(), 3500);
}

/* ---------- Bruitages ---------- */
const Son = {
  ctx: null,
  note(f, t, d = .14, type = 'sine', v = .12) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(), n = this.ctx.currentTime + t;
    o.type = type; o.frequency.value = f; o.connect(g); g.connect(this.ctx.destination);
    g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + .012); g.gain.exponentialRampToValueAtTime(.0001, n + d);
    o.start(n); o.stop(n + d + .02);
  },
  jouer(nom) {
    if (!lire('bruitages', true)) return;
    try {
      this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const n = (...a) => this.note(...a);
      if (nom === 'pop') n(520, 0, .08, 'triangle');
      if (nom === 'ok') { n(660, 0); n(880, .09); n(1320, .18, .22); }
      if (nom === 'non') { n(260, 0, .16, 'triangle'); n(200, .13, .22, 'triangle'); }
      if (nom === 'boum') { n(180, 0, .12, 'square', .07); n(90, .04, .16, 'triangle'); }
      if (nom === 'fete') [523, 659, 784, 1047, 1319].forEach((f, i) => n(f, i * .1, .28, 'triangle'));
    } catch {}
  },
};

/* ---------- Voix de l'appareil ---------- */
const Voix = {
  liste: [],
  charger() {
    if (!('speechSynthesis' in window)) return;
    const maj = () => {
      const note = v => (/be/i.test(v.lang.slice(3)) ? 2 : /fr/i.test(v.lang.slice(3)) ? 3 : 0) + (/natural|premium|enhanced|améliorée|google|siri|audrey|aurélie/i.test(v.name) ? 5 : 0) - (/eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|compact/i.test(v.name) ? 6 : 0);
      this.liste = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)).sort((a, b) => note(b) - note(a));
    };
    maj(); speechSynthesis.addEventListener?.('voiceschanged', maj);
  },
  get choisie() { const n = lire('voix'); return this.liste.find(v => v.name === n) || this.liste[0]; },
  dire(textes, vitesse = .85) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    clearTimeout(this.t);
    // Un court délai évite que Chrome « avale » la phrase juste après cancel()
    this.t = setTimeout(() => [].concat(textes).forEach(t => {
      const u = new SpeechSynthesisUtterance(t.replace(/’/g, "'"));
      u.lang = this.choisie?.lang || 'fr-FR'; if (this.choisie) u.voice = this.choisie;
      u.rate = vitesse; speechSynthesis.speak(u); this.u = u;
    }), 60);
  },
  mot(m) { this.dire(m.auto ? [m.dire, m.phrase, m.dire] : [m.dire]); },
  lentement(m) { this.dire(m.dire, .45); },
  phrase(m) { this.dire([m.phrase, m.dire]); },
  stop() { clearTimeout(this.t); window.speechSynthesis?.cancel(); },
};

/* ---------- Confettis ---------- */
function confettis(n = 90) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'); c.className = 'confettis';
  c.width = innerWidth; c.height = innerHeight; document.body.append(c);
  const x = c.getContext('2d'), cols = ['#ff8fa3', '#ffd166', '#7bdcb5', '#74b9ff', '#c3a6ff', '#ffa94d'];
  const p = Array.from({ length: n }, () => ({ x: c.width / 2 + (Math.random() - .5) * 200, y: c.height * .45, vx: (Math.random() - .5) * 15, vy: -Math.random() * 15 - 4, r: Math.random() * 6, s: 6 + Math.random() * 7, c: hasard(cols) }));
  let t = 0;
  (function pas() {
    x.clearRect(0, 0, c.width, c.height);
    for (const q of p) { q.x += q.vx; q.y += q.vy; q.vy += .42; q.vx *= .985; q.r += .15; x.save(); x.translate(q.x, q.y); x.rotate(q.r); x.fillStyle = q.c; x.fillRect(-q.s / 2, -q.s / 3, q.s, q.s * .66); x.restore(); }
    if (++t < 130) requestAnimationFrame(pas); else c.remove();
  })();
}

/* ---------- QR code (mode octets ; versions 1 à 10 en correction M, 11 à 25 en correction L pour la liste de classe) ---------- */
function qrMatrice(texte) {
  const oct = [...new TextEncoder().encode(texte)];
  const TOT = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346, 404, 466, 532, 581, 655, 733, 815, 901, 991, 1085, 1156, 1258, 1364, 1474, 1588],
    EC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26], NB = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12];
  const AL = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
    [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90], [6, 28, 50, 72, 94], [6, 26, 50, 74, 98], [6, 30, 54, 78, 102], [6, 28, 54, 80, 106], [6, 32, 58, 84, 110]];
  let v = 1; while (v <= 25 && (TOT[v - 1] - EC[v - 1] * NB[v - 1]) * 8 < 4 + (v > 9 ? 16 : 8) + oct.length * 8) v++;
  if (v > 25) throw new Error('Adresse trop longue');
  const nd = TOT[v - 1] - EC[v - 1] * NB[v - 1], bits = [];
  const add = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push(val >> i & 1); };
  add(4, 4); add(oct.length, v > 9 ? 16 : 8); oct.forEach(b => add(b, 8));
  add(0, Math.min(4, nd * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0xEC; data.length < nd; p ^= 0xEC ^ 0x11) data.push(p);
  // Reed-Solomon + entrelacement
  const nb = NB[v - 1], court = Math.floor(nd / nb), nLongs = nd % nb, blocs = [], ecs = [];
  for (let i = 0, k = 0; i < nb; i++) { const l = court + (i >= nb - nLongs ? 1 : 0); blocs.push(data.slice(k, k + l)); ecs.push(qrRS(data.slice(k, k + l), EC[v - 1])); k += l; }
  const fin = [];
  for (let i = 0; i <= court; i++) blocs.forEach(b => i < b.length && fin.push(b[i]));
  for (let i = 0; i < EC[v - 1]; i++) ecs.forEach(e => fin.push(e[i]));
  // Dessin
  const N = 17 + 4 * v, M = Array.from({ length: N }, () => Array(N).fill(0)), F = Array.from({ length: N }, () => Array(N).fill(false));
  const set = (x, y, b) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = b ? 1 : 0; F[y][x] = true; } };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); }
  const A = AL[v - 1], z = A.length - 1;
  A.forEach((ax, i) => A.forEach((ay, j) => { if ((i === 0 && j === 0) || (i === 0 && j === z) || (i === z && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = m => {
    const d = v > 10 ? 8 | m : m; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = (d << 10 | r) ^ 0x5412, g = i => b >>> i & 1;
    for (let i = 0; i <= 5; i++) set(8, i, g(i));
    set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, g(i));
    for (let i = 0; i < 8; i++) set(N - 1 - i, 8, g(i));
    for (let i = 8; i < 15; i++) set(8, N - 15 + i, g(i));
    set(8, N - 8, 1);
  };
  format(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, b >>> i & 1); set(c, a, b >>> i & 1); } }
  let k = 0;
  for (let d = N - 1; d >= 1; d -= 2) { if (d === 6) d = 5; for (let h = 0; h < N; h++) for (let j = 0; j < 2; j++) { const x = d - j, y = ((d + 1) & 2) === 0 ? N - 1 - h : h; if (!F[y][x] && k < fin.length * 8) { M[y][x] = fin[k >>> 3] >>> (7 - (k & 7)) & 1; k++; } } }
  const MQ = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const applique = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && MQ[m](x, y) === 0) M[y][x] ^= 1; };
  const penalite = () => {
    let p = 0, noirs = 0;
    const lignes = [...M, ...M.map((_, i) => M.map(l => l[i]))];
    for (const l of lignes) { const s = l.join(''); for (const r of s.match(/0+|1+/g)) if (r.length >= 5) p += r.length - 2; for (const motif of ['10111010000', '00001011101']) for (let i = s.indexOf(motif); i >= 0; i = s.indexOf(motif, i + 1)) p += 40; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { noirs += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(noirs / N / N * 20 - 10)) * 10;
  };
  let best = 0, bp = Infinity;
  for (let m = 0; m < 8; m++) { applique(m); format(m); const p = penalite(); if (p < bp) { bp = p; best = m; } applique(m); }
  applique(best); format(best);
  return M;
}
function qrRS(data, n) {
  const mul = (a, b) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= (b >>> i & 1) * a; } return z; };
  const g = Array(n).fill(0); g[n - 1] = 1; let r = 1;
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { g[j] = mul(g[j], r); if (j + 1 < n) g[j] ^= g[j + 1]; } r = mul(r, 2); }
  const res = Array(n).fill(0);
  for (const b of data) { const f = b ^ res.shift(); res.push(0); g.forEach((c, i) => res[i] ^= mul(c, f)); }
  return res;
}
function qrCanvas(texte, px = 12) {
  const M = qrMatrice(texte), N = M.length + 8, c = document.createElement('canvas');
  c.width = c.height = N * px; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#1d2440';
  M.forEach((l, j) => l.forEach((b, i) => b && x.fillRect((i + 4) * px, (j + 4) * px, px, px)));
  return c;
}
