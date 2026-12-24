/* Prof Kézako (dessin original créé pour cette app) et sa garde-robe */
const et = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 5 * i - Math.PI / 2, q = i % 2 ? r * .45 : r; return (x + q * Math.cos(a)).toFixed(1) + ',' + (y + q * Math.sin(a)).toFixed(1); }).join(' ');
const T = 'stroke="#1d1d28" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const coeur = (x, y) => `<path d="M${x} ${y + 40}C${x - 70} ${y - 5} ${x - 38} ${y - 52} ${x} ${y - 18}C${x + 38} ${y - 52} ${x + 70} ${y - 5} ${x} ${y + 40}Z" fill="#ff6f91" fill-opacity=".9" ${T}/>`;
const OBJETS = {
  fete: { type: 'chapeau', nom: 'Chapeau de fête', prix: 5, svg: `<path d="M222 -58L152 116Q222 140 292 116Z" fill="#7bdcb5" ${T}/><g fill="#ff8fa3"><circle cx="215" cy="30" r="11"/><circle cx="192" cy="88" r="12"/><circle cx="248" cy="82" r="12"/></g><circle cx="222" cy="-56" r="15" fill="#ffd166" ${T}/>` },
  casquette: { type: 'chapeau', nom: 'Casquette', prix: 10, svg: `<path d="M116 124C112 30 326 30 326 120Q222 98 116 124Z" fill="#ff6b6b" ${T}/><path d="M288 112Q382 104 414 138Q340 152 280 124Z" fill="#d94848" ${T}/><circle cx="222" cy="50" r="8" fill="#d94848" ${T}/>` },
  diplome: { type: 'chapeau', nom: 'Chapeau de diplômé', prix: 15, svg: `<path d="M142 60v58q80 24 160 0V60Z" fill="#3b4a7a" ${T}/><path d="M222 4L384 56 222 106 60 56Z" fill="#52659f" ${T}/><path d="M222 56L346 72v44" fill="none" stroke="#ffc531" stroke-width="7" stroke-linecap="round"/><circle cx="346" cy="124" r="11" fill="#ffc531" ${T}/>` },
  chef: { type: 'chapeau', nom: 'Toque de chef', prix: 20, svg: `<path d="M152 76C84 66 104 -12 164 4C182 -56 262 -56 282 4C342 -12 360 66 292 76Z" fill="#fff" ${T}/><path d="M152 66h140v52q-70 22-140 0Z" fill="#fff" ${T}/>` },
  noel: { type: 'chapeau', nom: 'Bonnet de Noël', prix: 20, svg: `<path d="M124 108C140 -30 300 -40 384 74Q330 60 316 108Z" fill="#e5383b" ${T}/><rect x="104" y="92" width="232" height="36" rx="18" fill="#fff" ${T}/><circle cx="386" cy="86" r="21" fill="#fff" ${T}/>` },
  pirate: { type: 'chapeau', nom: 'Tricorne de pirate', prix: 30, svg: `<path d="M70 122C96 60 140 -20 222 -14C304 -20 350 60 374 122Q222 86 70 122Z" fill="#2f3247" ${T}/><circle cx="222" cy="42" r="23" fill="#fff"/><rect x="210" y="58" width="24" height="16" rx="4" fill="#fff"/><g fill="#2f3247"><circle cx="213" cy="42" r="6"/><circle cx="231" cy="42" r="6"/></g>` },
  magicien: { type: 'chapeau', nom: 'Chapeau de magicien', prix: 35, svg: `<path d="M82 116Q128 106 150 88L250 -66 294 88Q316 106 362 116Q222 160 82 116Z" fill="#5b6ee1" ${T}/><polygon points="${et(224, 62, 22)}" fill="#ffd166"/><polygon points="${et(246, 8, 13)}" fill="#ffd166"/>` },
  couronne: { type: 'chapeau', nom: 'Couronne', prix: 50, svg: `<path d="M138 118L120 22 176 68 222 0 268 68 324 22 306 118Q222 96 138 118Z" fill="#ffc531" ${T}/><circle cx="222" cy="76" r="11" fill="#ff6b6b"/><circle cx="172" cy="88" r="8" fill="#74b9ff"/><circle cx="272" cy="88" r="8" fill="#74b9ff"/>` },
  soleil: { type: 'lunettes', nom: 'Lunettes de soleil', prix: 15, svg: `<g fill="#1f2438"><circle cx="168" cy="162" r="33"/><circle cx="268" cy="160" r="33"/></g><g stroke="#8ea2d8" stroke-width="6" stroke-linecap="round"><path d="M150 164l18-20M250 162l18-20"/></g>` },
  coeurs: { type: 'lunettes', nom: 'Lunettes cœur', prix: 20, svg: coeur(168, 164) + coeur(268, 162) },
  stars: { type: 'lunettes', nom: 'Lunettes de star', prix: 25, svg: [168, 268].map(x => `<polygon points="${et(x, 162, 54)}" fill="#ffd166" ${T}/><polygon points="${et(x, 162, 34)}" fill="#3b4a7a"/>`).join('') },
  noeud: { type: 'cou', nom: 'Nœud papillon', prix: 10, svg: `<path d="M219 332L166 304v56ZM219 332L272 304v56Z" fill="#74b9ff" ${T}/><circle cx="219" cy="332" r="13" fill="#3d8bdb" ${T}/>` },
  echarpe: { type: 'cou', nom: 'Écharpe', prix: 15, svg: `<path d="M262 326l22 98 40-8-24-100Z" fill="#ffa94d" ${T}/><path d="M96 302Q218 348 338 302v30Q218 382 96 332Z" fill="#ff8fa3" ${T}/>` },
  medaille: { type: 'cou', nom: 'Médaille d’or', prix: 30, svg: `<path d="M176 316L219 362 262 316" fill="none" stroke="#3d8bdb" stroke-width="13"/><circle cx="219" cy="376" r="25" fill="#ffc531" ${T}/><polygon points="${et(219, 377, 14)}" fill="#fff"/>` },
  cape: { type: 'cou', nom: 'Cape de héros', prix: 40, derriere: `<path d="M104 300C70 370 34 420 14 462Q216 506 418 462C398 420 360 370 332 300Z" fill="#e5383b" ${T}/>`, svg: '' },
  etoile: { type: 'baguette', nom: 'Baguette magique', prix: 10, svg: `<polygon points="${et(530, 118, 40)}" fill="#ffd166" ${T}/>` },
  drapeau: { type: 'baguette', nom: 'Drapeau belge', prix: 15, svg: `<path d="M534 122l-34 72-30-14 34-72Z" fill="#ed2939"/><path d="M504 108l-34 72-30-14 34-72Z" fill="#fae042"/><path d="M474 94l-34 72-30-14 34-72Z" fill="#22222b"/><path d="M534 122l-34 72-90-42 34-72Z" fill="none" ${T}/>` },
  sucette: { type: 'baguette', nom: 'Sucette géante', prix: 20, svg: `<circle cx="528" cy="112" r="38" fill="#ff8fa3" ${T}/><path d="M528 112c8-10 22 2 12 14s-34 4-30-16 34-26 46-6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` },
  poussin: { type: 'ami', nom: 'Piou le poussin', prix: 20, svg: `<g transform="translate(388 384)"><ellipse cx="46" cy="50" rx="42" ry="38" fill="#ffe066" ${T}/><circle cx="58" cy="38" r="5" fill="#1d1d28"/><path d="M84 40l20 8-20 9Z" fill="#ffa94d" ${T}/><path d="M22 54q14 18 28 0" fill="none" ${T}/><path d="M36 88v12M56 88v12" ${T}/></g>` },
  chat: { type: 'ami', nom: 'Mistigri le chat', prix: 35, svg: `<g transform="translate(384 358)"><path d="M90 104c40 0 34-52 20-60" fill="none" stroke="#1d1d28" stroke-width="16" stroke-linecap="round"/><path d="M90 104c40 0 34-52 20-60" fill="none" stroke="#ffb26b" stroke-width="8" stroke-linecap="round"/><ellipse cx="58" cy="90" rx="38" ry="28" fill="#ffb26b" ${T}/><path d="M20 46L16 6l26 14h28L96 6l-4 40q-36 48-72 0Z" fill="#ffc48a" ${T}/><circle cx="42" cy="40" r="5" fill="#1d1d28"/><circle cx="70" cy="40" r="5" fill="#1d1d28"/><path d="M50 52l6 6 6-6" fill="none" ${T}/></g>` },
  robot: { type: 'ami', nom: 'Bip le robot', prix: 45, svg: `<g transform="translate(394 356)"><path d="M46 8v-18" ${T}/><circle cx="46" cy="-14" r="8" fill="#ff6b6b" ${T}/><rect x="10" y="8" width="72" height="50" rx="14" fill="#a5d8ff" ${T}/><circle cx="33" cy="32" r="8" fill="#1d1d28"/><circle cx="60" cy="32" r="8" fill="#1d1d28"/><rect x="18" y="64" width="56" height="42" rx="10" fill="#74b9ff" ${T}/><path d="M34 110v8M58 110v8" ${T}/><rect x="34" y="76" width="24" height="10" rx="5" fill="#ffd166"/></g>` },
  plage: { type: 'decor', nom: 'La plage', prix: 25 },
  foret: { type: 'decor', nom: 'La forêt', prix: 25 },
  chateau: { type: 'decor', nom: 'Le château', prix: 40 },
  espace: { type: 'decor', nom: 'L’espace', prix: 40 },
};
const TYPES = { chapeau: 'Chapeaux', lunettes: 'Lunettes', cou: 'Cou et cape', baguette: 'Baguette', ami: 'Compagnons', decor: 'Décors' };
const sapin = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0L34 56H16L44 104H-44L-16 56H-34Z" fill="${c}"/>`;
const DECORS = {
  base: `<rect width="800" height="400" fill="#d6ecff"/><circle cx="660" cy="80" r="46" fill="#fff1b8"/><g fill="#fff"><ellipse cx="150" cy="90" rx="70" ry="24"/><ellipse cx="190" cy="74" rx="44" ry="26"/><ellipse cx="520" cy="130" rx="60" ry="18"/></g><path d="M0 320Q200 230 420 310T800 290V400H0Z" fill="#c9efd6"/><path d="M0 360Q240 300 460 350T800 340V400H0Z" fill="#aee3c1"/>`,
  plage: `<rect width="800" height="400" fill="#c4eaff"/><circle cx="650" cy="80" r="50" fill="#ffd97a"/><rect y="230" width="800" height="90" fill="#7cc8ee"/><path d="M0 250q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/><path d="M0 310Q300 280 800 316V400H0Z" fill="#ffe7b3"/>`,
  foret: `<rect width="800" height="400" fill="#dff5e3"/>${[60, 200, 340, 480, 620, 760].map(x => sapin(x, 90, 2, '#a9dcb8')).join('')}${[0, 130, 560, 700].map(x => sapin(x, 170, 1.7, '#74bd8d')).join('')}<path d="M0 340Q300 310 800 345V400H0Z" fill="#93cfa5"/>`,
  chateau: `<rect width="800" height="400" fill="#ffe3ec"/><g fill="#e7c6e8"><rect x="500" y="150" width="200" height="190"/><rect x="470" y="100" width="56" height="240"/><rect x="674" y="100" width="56" height="240"/><path d="M462 100l36-70 36 70ZM666 100l36-70 36 70Z" fill="#c793c9"/><path d="M570 340v-60a30 30 0 0160 0v60Z" fill="#a874ab"/></g><path d="M0 330Q300 290 800 335V400H0Z" fill="#c9efd6"/>`,
  espace: `<rect width="800" height="400" fill="#39417f"/>${[[80, 60], [180, 150], [300, 50], [420, 120], [560, 40], [700, 190], [740, 70], [60, 240], [600, 240]].map(([x, y], i) => `<polygon points="${et(x, y, 6 + i % 3 * 3)}" fill="#fff6c9"/>`).join('')}<circle cx="650" cy="120" r="44" fill="#ffb38a"/><ellipse cx="650" cy="124" rx="76" ry="14" fill="none" stroke="#ffe0b8" stroke-width="8"/><path d="M0 340Q400 280 800 340V400H0Z" fill="#c9cbe8"/>`,
};
const decor = nom => `<svg class="decor" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${DECORS[nom] || DECORS.base}</svg>`;

const K = 'stroke="#2a2f4f" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const CORPS = `
  <g class="k-jambes"><path d="M186 412v44M256 412v44" stroke="#2f8f8b" stroke-width="34" stroke-linecap="butt"/><path d="M150 478q-2-28 30-28h24v28ZM240 478v-28h24q32 0 30 28Z" fill="#ff7a59" ${K}/><path d="M148 478h58M238 478h58" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>
  <path d="M146 326C110 338 92 372 104 402q8 14 24 8" fill="none" stroke="#2a2f4f" stroke-width="42" stroke-linecap="round"/><path d="M146 326C110 338 92 372 104 402" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/><circle cx="116" cy="410" r="17" fill="#ffcfa6" ${K}/>
  <path d="M150 300Q222 282 294 300L316 424Q222 446 128 424Z" fill="#fff" ${K}/>
  <path d="M184 296L222 372 260 296Z" fill="#ffd45e" ${K}/><path d="M222 372v62" ${K}/>
  <circle cx="240" cy="396" r="5" fill="#2a2f4f"/><circle cx="240" cy="420" r="5" fill="#2a2f4f"/>
  <rect x="146" y="368" width="48" height="40" rx="8" fill="#e6f5f4" ${K}/><path d="M160 378v20M176 378l-14 11 14 9" fill="none" stroke="#2f8f8b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const BRAS = `<g class="k-bras">
  <path d="M294 326Q352 366 420 294" fill="none" stroke="#2a2f4f" stroke-width="42" stroke-linecap="round"/><path d="M294 326Q352 366 420 294" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/>
  <g transform="translate(528 120) rotate(31)"><path d="M0 0L-15 34H15Z" fill="#ffe2b8" ${K}/><path d="M0 0L-6 14H6Z" fill="#2a2f4f"/><rect x="-15" y="34" width="30" height="178" fill="#ff9d3c" ${K}/><path d="M-5 37v172M5 37v172" stroke="#e07f1d" stroke-width="3"/><rect x="-15" y="212" width="30" height="12" fill="#c9d3e6" ${K}/><path d="M-15 224h30v12q0 12-15 12t-15-12Z" fill="#ff8fa3" ${K}/></g>
  <circle cx="434" cy="280" r="22" fill="#ffcfa6" ${K}/><path d="M424 268q14-6 24 4M422 281q14-5 26 3" fill="none" stroke="#2a2f4f" stroke-width="4" stroke-linecap="round"/></g>`;
const TETE = `
  <g fill="#dfe3fb" ${K}><path d="M136 262C96 276 72 250 84 224C48 214 48 172 80 164C68 128 108 104 134 122C150 96 180 104 178 124L150 240Z"/><path d="M308 262C348 276 372 250 360 224C396 214 396 172 364 164C376 128 336 104 310 122C294 96 264 104 266 124L294 240Z"/></g>
  <circle cx="118" cy="214" r="19" fill="#ffcfa6" ${K}/><circle cx="326" cy="214" r="19" fill="#ffcfa6" ${K}/>
  <path d="M222 98C292 98 322 148 322 206C322 272 282 314 222 314C162 314 122 272 122 206C122 148 152 98 222 98Z" fill="#ffcfa6" ${K}/>
  <path d="M212 100c-10-26 8-40 22-30M226 100c2-18 18-24 28-14" fill="none" stroke="#2a2f4f" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="146" cy="242" rx="15" ry="10" fill="#ff9d8a" opacity=".7"/><ellipse cx="298" cy="242" rx="15" ry="10" fill="#ff9d8a" opacity=".7"/>
  <g class="k-sourcils" fill="none" stroke="#b9bfe6" stroke-width="13" stroke-linecap="round"><path d="M148 142q22-16 44-4"/><path d="M252 138q22-12 44 4"/></g>
  <circle cx="174" cy="188" r="36" fill="#fff" stroke="#2f8f8b" stroke-width="9"/><circle cx="270" cy="188" r="36" fill="#fff" stroke="#2f8f8b" stroke-width="9"/><path d="M210 184q12-9 24 0" fill="none" stroke="#2f8f8b" stroke-width="9"/>
  <g class="k-regard"><g class="k-yeux"><circle cx="180" cy="190" r="14" fill="#2a2f4f"/><circle cx="264" cy="190" r="14" fill="#2a2f4f"/><circle cx="185" cy="184" r="5" fill="#fff"/><circle cx="269" cy="184" r="5" fill="#fff"/></g></g>
  <g class="k-rire" fill="none" stroke="#2a2f4f" stroke-width="8" stroke-linecap="round"><path d="M158 196q16-22 32 0M254 196q16-22 32 0"/></g>
  <path class="k-bouche" d="M188 268q34 40 68 0Z" fill="#9c2f45" ${K}/><ellipse class="k-oh" cx="222" cy="284" rx="13" ry="15" fill="#9c2f45" ${K}/>
  <path d="M222 246C200 232 172 250 160 246C152 243 148 236 150 228C132 246 146 274 172 274C194 274 212 268 222 256C232 268 250 274 272 274C298 274 312 246 294 228C296 236 292 243 284 246C272 250 244 232 222 246Z" fill="#dfe3fb" ${K}/>
  <ellipse cx="222" cy="226" rx="19" ry="16" fill="#ffb48a" ${K}/>`;
const dessin = o => `${o.map(x => x.derriere || '').join('')}${CORPS}${BRAS}${TETE}${o.map(x => x.type === 'lunettes' ? `<g transform="translate(2 27)">${x.svg}</g>` : x.svg || '').join('')}`;
function kezako(equipe = {}, cls = '') {
  const o = Object.entries(equipe).filter(([t]) => t !== 'decor').map(([, id]) => OBJETS[id]).filter(Boolean);
  return `<svg class="kezako ${cls}" viewBox="10 -78 570 568" role="img" aria-label="Prof Kézako">${dessin(o)}</svg>`;
}
