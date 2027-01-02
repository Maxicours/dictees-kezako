"use strict";
/* Prof Kézako : ses images (kezako-images.js), ses vêtements et ses animations.
   Partagé par les dictées et par les exercices. Humeurs (classes CSS) : danse, joie, saute, oups, pense, dort. */
const ProfKezako = (() => {
  const adresses = Object.fromEntries(Object.entries(IMAGES_KEZAKO).map(([n, b]) => [n, URL.createObjectURL(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))], { type: "image/webp" }))]));
  const pretes = Object.values(adresses).map(a => { const i = new Image(); i.src = a; i.decode?.().catch(() => {}); return i; }); // gardées en mémoire : elles s'affichent tout de suite
  const g = (t, contenu) => contenu ? `<g transform="${t}">${contenu}</g>` : "";
  const POSE = { derriere: "translate(20 14) scale(1.35 1)", baguette: "translate(113 8)", lunettes: "translate(81.800 -2) scale(1.06)", chapeau: "translate(81 14) scale(1.05)", cou: "translate(82 0) scale(1.07)", ami: "translate(88 8)" };
  const cadre = v => v.chapeau ? [100, -66, 570, 588] : [100, 70, 570, 452];
  /* Chaque morceau est une image à part, que la puce graphique fait bouger : fluide même sur une petite tablette.
     vetements = { chapeau, lunettes, cou, derriere, baguette, ami } : des morceaux de dessin */
  function html(classe = "", v = {}) {
    const [x, y, l, h] = cadre(v), im = (n, c = "") => `<img class="${c}" src="${adresses[n]}" alt="" draggable="false">`, habit = k => v[k] ? `<svg viewBox="0 0 706 522">${g(POSE[k], v[k])}</svg>` : "";
    return `<kz-n class="kezako ${classe}" role="img" aria-label="Prof Kézako" style="--r:${(l / h).toFixed(4)}"><kz-n class="kz-cadre"><kz-n class="kz-toile" style="left:${(-x / l * 100).toFixed(2)}%;top:${(-y / h * 100).toFixed(2)}%;width:${(70600 / l).toFixed(2)}%;height:${(52200 / h).toFixed(2)}%">${im("ombre")}<kz-n class="kz-saut"><kz-n class="kz-resp">${habit("derriere")}${im("cou")}<kz-n class="kz-bras">${im("bras")}${habit("baguette")}</kz-n><kz-n class="kz-tete">${im("tete")}${im("yeux", "kz-yeux")}${habit("lunettes")}${habit("chapeau")}</kz-n>${im("corps")}${habit("cou")}</kz-n></kz-n>${habit("ami")}<kz-n class="kz-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></kz-n></kz-n></kz-n></kz-n>`;
  }
  /* Le même, immobile, à poser dans un autre dessin */
  function svg(classe = "", v = {}) {
    const im = n => `<image width="706" height="522" href="${adresses[n]}"/>`, habit = k => g(POSE[k], v[k]);
    return `<svg class="kezakoFixe ${classe}" viewBox="${cadre(v).join(" ")}" overflow="visible" role="img" aria-label="Prof Kézako">${im("ombre")}${habit("derriere")}${im("cou")}${im("bras")}${habit("baguette")}${im("tete")}${habit("lunettes")}${habit("chapeau")}${im("corps")}${habit("cou")}${habit("ami")}</svg>`;
  }
  const css = `
.kezako{display:inline-block;vertical-align:bottom;width:100%;aspect-ratio:var(--r);container-type:size;position:relative;overflow:visible;transform-origin:50% 90%}
.kz-cadre{position:absolute;inset:0;margin:auto;width:min(100cqw,calc(100cqh*var(--r)));height:min(100cqh,calc(100cqw/var(--r)));display:block;container-type:size}.kz-toile,.kz-saut,.kz-resp,.kz-tete,.kz-bras,.kz-toile img,.kz-toile svg{position:absolute;display:block;max-width:none;max-height:none}.kz-saut,.kz-resp,.kz-tete,.kz-bras,.kz-toile img,.kz-toile svg{left:0;top:0;width:100%;height:100%;margin:0;overflow:visible;filter:none;border-radius:0;pointer-events:none}
.kz-saut,.kz-resp,.kz-tete,.kz-bras{will-change:transform}.kezako.danse,.kezako.flotte{animation:none}
.kz-tete{transform-origin:44.76% 63.6%;animation:kz-tete 5.2s ease-in-out infinite}.kz-bras{transform-origin:63.3% 66.3%;animation:kz-bras 6.4s ease-in-out infinite}
.kz-resp{transform-origin:44.76% 95.2%;animation:kz-resp 3.4s ease-in-out infinite}.kz-saut{transform-origin:44.76% 95.2%}.kz-yeux{opacity:0;animation:kz-yeux 4.6s linear infinite}.kz-zzz{display:none;position:absolute;left:66%;top:2%;width:20%;height:24%;color:#1f6fd0;font-weight:800;line-height:1;text-shadow:0 0 3px #fff,0 0 3px #fff}.kz-zzz i{position:absolute;font-style:normal;left:0;bottom:0;font-size:9cqw}.kz-zzz i:nth-child(2){left:30%;bottom:25%;font-size:11cqw}.kz-zzz i:nth-child(3){left:66%;bottom:55%;font-size:14cqw}
.danse .kz-saut{animation:kz-saut 2.8s ease-out infinite}.danse .kz-bras{animation:kz-coucou 2.8s ease-in-out infinite}
.joie .kz-saut{animation:kz-hop .7s ease-out 2}.joie .kz-bras{animation:kz-salut .45s ease-in-out 3}
.oups .kz-tete{animation:kz-non .5s ease-in-out 3}.oups .kz-bras{animation:none;transform:rotate(9deg)}
.pense .kz-tete{animation:none;transform:rotate(-7deg);transition:transform .3s}.pense .kz-bras{animation:kz-tape .9s ease-in-out 3}
.dort .kz-tete{animation:kz-dort 3.6s ease-in-out infinite}.dort .kz-yeux{animation:none;opacity:1}.dort .kz-bras{animation:none;transform:rotate(14deg);transition:transform .6s}.dort .kz-zzz{display:block}
.dort .kz-zzz i{animation:kz-zzz 3s ease-in-out infinite}.dort .kz-zzz i:nth-child(2){animation-delay:.5s}.dort .kz-zzz i:nth-child(3){animation-delay:1s}
.piste .kezako *,.objet .kezako *,.carte-eleve .kezako *{animation:none!important;will-change:auto!important}
@keyframes kz-tete{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.7deg) translateY(.3%)}}
@keyframes kz-resp{50%{transform:scale(.996,1.014)}}
@keyframes kz-bras{0%,48%,82%,100%{transform:none}24%{transform:rotate(-2.5deg)}56%,68%{transform:rotate(-7deg)}62%,74%{transform:rotate(3deg)}}
@keyframes kz-yeux{0%,46%,49.5%,91%,94%,96%,99%,100%{opacity:0}47%,48.8%,91.8%,93.3%,96.8%,98.3%{opacity:1}}
@keyframes kz-saut{0%,24%,48%,100%{transform:none}4%,28%{transform:scale(1.04,.94)}12%,36%{transform:translateY(-5%) scale(.98,1.03)}20%,44%{transform:scale(1.03,.96)}}
@keyframes kz-hop{0%,100%{transform:none}15%{transform:scale(1.04,.94)}45%{transform:translateY(-5.8%) scale(.98,1.03)}80%{transform:scale(1.03,.96)}}
@keyframes kz-coucou{0%,16%,32%,48%,100%{transform:none}8%,24%,40%{transform:rotate(-12deg)}}
@keyframes kz-salut{50%{transform:rotate(-12deg)}}@keyframes kz-tape{50%{transform:rotate(-9deg)}}
@keyframes kz-non{25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}
@keyframes kz-dort{0%,100%{transform:rotate(4deg) translateY(.6%)}50%{transform:rotate(6deg) translateY(1.3%)}}
@keyframes kz-zzz{0%{opacity:0;transform:translateY(40%)}40%,70%{opacity:1}100%{opacity:0;transform:translateY(-40%)}}
@media (prefers-reduced-motion:reduce){.kezako *{animation:none!important}}`;
  document.head.append(Object.assign(document.createElement("style"), { textContent: css }));
  const tous = () => [document, ...[...document.querySelectorAll(".avecOmbre")].map(h => h.shadowRoot)].flatMap(r => [...r.querySelectorAll(".kezako")]);
  /* Une humeur passagère */
  function humeur(e, nom, ms = 1500) {
    if (!e) return;
    e.classList.remove("joie", "oups", "pense", "dort"); void e.getBoundingClientRect();
    if (nom) e.classList.add(nom);
    clearTimeout(e.fin); if (nom && ms) e.fin = setTimeout(() => e.classList.remove(nom), ms);
  }
  /* Personne ne touche la tablette : il s'endort. On la touche : il se réveille. */
  let geste = Date.now();
  addEventListener("pointerdown", e => {
    geste = Date.now(); const k = e.composedPath().find(x => x.classList?.contains("kezako"));
    for (const x of tous()) if (x.classList.contains("dort")) humeur(x, "joie"); else if (x === k && !x.closest("[data-kez]")) humeur(x, "joie");
  }, true);
  setInterval(() => { if (Date.now() - geste > 45000) for (const x of tous()) if (!x.closest(".piste,.objet,.danse,.visite") && !x.classList.contains("danse")) x.classList.add("dort"); }, 5000);
  return { html, svg, css, humeur, pretes };
})();
