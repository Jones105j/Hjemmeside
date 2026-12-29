/* Afspiller en tegning, mens den kan ses. Knappen sætter den på pause.
   Har man bedt om mindre bevægelse, står den stille på tidspunktet "stille". */
function afspil(figur, tegn, stille = 0) {
  const flader = [...figur.querySelectorAll("canvas")].map((canvas) => ({ canvas, ...tilpas(canvas) }));
  let t = roligt ? stille : 0, sidst = 0, synlig = false, pause = roligt, koerer = false;

  const billede = (nu) => {
    // Skærmens ur kan være en anelse bagud i det første billede
    t += Math.min(.1, Math.max(0, nu - sidst) / 1000);
    sidst = nu;
    tegn(t, ...flader);
    koerer = synlig && !pause;
    if (koerer) requestAnimationFrame(billede);
  };
  const start = () => { if (!koerer && synlig && !pause) { koerer = true; sidst = performance.now(); requestAnimationFrame(billede); } };

  const knap = document.createElement("button");
  knap.type = "button";
  knap.className = "pause";
  const navngiv = () => { knap.textContent = pause ? "Afspil" : "Pause"; };
  knap.addEventListener("click", () => { pause = !pause; navngiv(); start(); });
  navngiv();
  figur.querySelector("figcaption").before(knap);

  const maal = new ResizeObserver(() => { flader.forEach((f) => Object.assign(f, tilpas(f.canvas))); tegn(t, ...flader); });
  flader.forEach((f) => maal.observe(f.canvas));
  new IntersectionObserver(([e]) => { synlig = e.isIntersecting; start(); }).observe(figur);
  return () => { if (!koerer) tegn(t, ...flader); };
}

/* Markerer det trin under billedet, som animationen er nået til */
const markerTrin = (figur) => {
  const trin = [...figur.querySelectorAll(".trin-nu li")];
  let foer = -1;
  return (nr) => { if (nr !== foer) { trin.forEach((li, i) => li.classList.toggle("aktiv", i === nr)); foer = nr; } };
};

// Lille skilt i almindelige skærmmål, holdt inden for billedet
const maerkat = (ctx, w, tekst, x, y, synlig = 1) => {
  if (synlig <= 0) return;
  const skrift = Math.max(14, Math.min(19, w * .03));
  ctx.save();
  ctx.globalAlpha = synlig;
  ctx.font = `500 ${skrift}px "Host Grotesk", Arial, sans-serif`;
  const b = ctx.measureText(tekst).width + skrift * 1.6;
  x = Math.min(w - b / 2 - 8, Math.max(b / 2 + 8, x));
  ctx.fillStyle = "#f3f1f7";
  ctx.beginPath(); ctx.roundRect(x - b / 2, y - skrift, b, skrift * 2, skrift); ctx.fill();
  ctx.fillStyle = "#05060f";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(tekst, x, y + skrift * .06);
  ctx.restore();
};

/* Grafer med klassen "vis-ind" bevæger sig på plads, første gang man ser dem */
if (!roligt) {
  const set = new IntersectionObserver((ind) => ind.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.remove("vent"); set.unobserve(e.target); }
  }), { threshold: .35 });
  document.querySelectorAll(".vis-ind").forEach((e) => { e.classList.add("vent"); set.observe(e); });
}

/* ── Himlen, som dronesystemet ser den ── */

const HIMMEL = { klart: ["#4a61b8", "#aebdf2"], regn: ["#39425f", "#7d87a4"], taage: ["#8087a0", "#aeb4c6"], sne: ["#626c90", "#bcc4db"] };

function tegnHimmel(ctx, w, h, vejr = "klart", krum = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, HIMMEL[vejr][0]);
  g.addColorStop(1, HIMMEL[vejr][1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Trægrænsen. Et fiskeøjeobjektiv krummer horisonten
  ctx.fillStyle = "#1b2347";
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let i = 0; i <= 90; i++) {
    const u = i / 90, bue = krum * h * (1 - (2 * u - 1) ** 2);
    const top = .035 * h * (.6 * Math.sin(i * 1.7) + .5 * Math.sin(i * .61 + 1) + .5 * Math.sin(i * 3.1));
    ctx.lineTo(u * w, h * (krum ? 1.02 : .86) - bue + top);
  }
  ctx.lineTo(w, h);
  ctx.fill();
}

// Nedbøren falder foran dronen, tågen lægger sig over det hele
function tegnVejr(ctx, w, h, vejr, t) {
  const brok = (x) => x - Math.floor(x);
  // Hver dråbe og hvert fnug har sin egen fart, så de aldrig falder i takt
  const held = (i) => brok(Math.sin(i * 12.9898 + 4.1) * 43758.5453);
  if (vejr === "taage") {
    for (let i = 0; i < 4; i++) {
      const x = brok(i * .37 + t * .02 * (1 + i * .3)) * w * 1.8 - w * .4, y = h * (.25 + .2 * i);
      const g = ctx.createRadialGradient(x, y, 0, x, y, w * .5);
      g.addColorStop(0, "rgb(200 205 218 / .62)");
      g.addColorStop(1, "rgb(200 205 218 / 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = "rgb(190 196 211 / .38)";
    ctx.fillRect(0, 0, w, h);
  }
  const antal = Math.round(w * h / (vejr === "regn" ? 1100 : 1300));
  if (vejr === "regn") {
    ctx.strokeStyle = "rgb(225 232 255 / .5)";
    ctx.lineWidth = Math.max(1, w / 520);
    ctx.beginPath();
    for (let i = 0; i < antal; i++) {
      const l = h * (.05 + .05 * held(i)), y = brok(i * .56984 + t * (1.5 + held(i))) * (h + l) - l, x = brok(i * .75488) * w * 1.15 - y * .12;
      ctx.moveTo(x, y);
      ctx.lineTo(x - l * .14, y + l);
    }
    ctx.stroke();
  }
  if (vejr === "sne") {
    ctx.fillStyle = "#fff";
    for (let i = 0; i < antal; i++) {
      const r = (.8 + held(i)) * Math.max(1.1, w / 420);
      const y = brok(i * .56984 + t * (.1 + .09 * held(i))) * (h + 8) - 4, x = brok(i * .75488 + .012 * Math.sin(t + i)) * w;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.fill();
    }
  }
}

/* ── Droner: billedet deles i de samme 15 udsnit som i rapporten ── */
if (document.querySelector("#udsnit")) {
  const figur = document.querySelector("#udsnit");
  const trin = markerTrin(figur);
  const BREDE = 1920, HOEJDE = 1080, FELT = 512, DRONE = 62, RUNDE = 10, FOTO = 2.2;
  // 512 x 512 pixels med 20 % overlap, afsnit 5.2 i rapporten
  const udsnit = [0, 409, 568].flatMap((y, r) => [0, 409, 818, 1227, 1408].map((x, k) => ({ x, y, r, k })));
  const steder = [[640, 235], [1090, 190], [225, 270]];

  const foto = document.createElement("canvas");
  foto.width = BREDE / 2;
  foto.height = HOEJDE / 2;
  const f = foto.getContext("2d");

  afspil(figur, (tid, { ctx, w, h }) => {
    const t = tid % RUNDE, [slutX, slutY] = steder[Math.floor(tid / RUNDE) % steder.length];
    const foer = Math.max(0, FOTO - t);
    const dx = slutX - 210 * foer, dy = slutY + 26 * Math.sin(foer * 2.4);
    trin(t < FOTO ? 0 : t < 5.7 ? 1 : 2);

    f.setTransform(.5, 0, 0, .5, 0, 0);
    tegnHimmel(f, BREDE, HOEJDE);
    tegnDrone(f, dx, dy, DRONE);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = mellem(t, 0, .5) * (1 - mellem(t, RUNDE - .6, RUNDE));
    const skala = w / BREDE, top = (h - HOEJDE * skala) / 2;
    if (t < FOTO) {
      ctx.drawImage(foto, 0, top, w, HOEJDE * skala);
      ctx.restore();
      return;
    }

    const luft = Math.max(4, w * .012), s = Math.min((w - 4 * luft) / 5, (h - 2 * luft) / 3);
    const x0 = (w - 5 * s - 4 * luft) / 2, y0 = (h - 3 * s - 2 * luft) / 2;
    const synlig = ctx.globalAlpha, STOR = Math.min(h * .86, w * .5);
    const alene = mellem(t, 3.9, 4.7), stor = mellem(t, 4.7, 5.6);
    const med = (u) => slutX > u.x && slutX < u.x + FELT && slutY > u.y && slutY < u.y + FELT;
    const vis = (u, stoerre) => {
      const p = mellem(t, FOTO + .1 + (u.k + u.r) * .06, FOTO + 1 + (u.k + u.r) * .06);
      let x = mix(u.x * skala, x0 + u.k * (s + luft), p), y = mix(top + u.y * skala, y0 + u.r * (s + luft), p), b = mix(FELT * skala, s, p);
      if (stoerre) { x = mix(x, w * .06, stoerre); y = mix(y, (h - STOR) / 2, stoerre); b = mix(b, STOR, stoerre); }
      ctx.drawImage(foto, u.x / 2, u.y / 2, FELT / 2, FELT / 2, x, y, b, b);
      return { x, y, b };
    };
    for (const u of udsnit) if (!med(u)) { ctx.globalAlpha = synlig * mix(1, mix(.3, .1, stor), alene); vis(u, 0); }
    ctx.globalAlpha = synlig;
    const fundet = udsnit.find(med), { x, y, b } = vis(fundet, stor);
    if (alene) { ctx.globalAlpha = synlig * alene; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(x, y, b, b); }

    // Rammen lukker sig om dronen
    const p = mellem(t, 5.7, 6.2);
    if (p) {
      ctx.globalAlpha = synlig * p;
      const k = b / FELT;
      tegnRamme(ctx, x + (slutX - fundet.x) * k, y + (slutY - fundet.y) * k, mix(210, 104, p) * k, 2.5);
    }
    // Beskeden til vagten
    const q = mellem(t, 6.5, 6.9);
    if (q) {
      const bx = w * .1 + STOR, bb = Math.min(w - bx - 2, 250), bh = bb * .36, by = h * .5 - bh / 2;
      ctx.globalAlpha = synlig * q;
      ctx.translate(bx, by + bh / 2);
      ctx.scale(mix(.85, 1, q), mix(.85, 1, q));
      ctx.fillStyle = "#f3f1f7";
      ctx.beginPath();
      ctx.roundRect(0, -bh / 2, bb, bh, bh * .22);
      ctx.moveTo(1, -bh * .14); ctx.lineTo(-bh * .2, 0); ctx.lineTo(1, bh * .14);
      ctx.fill();
      ctx.fillStyle = "#05060f";
      ctx.font = `500 ${bb * .125}px "Host Grotesk", Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Drone fundet", bb / 2, 1);
    }
    ctx.restore();
  }, 8);
}

/* ── Droner: sådan ser de tre test ud ── */
if (document.querySelector("#proever")) {
  const VEJR = ["klart", "regn", "taage", "sne"];
  afspil(document.querySelector("#proever"), (t, sted, klip, computer) => {
    const flyv = (w, h, fart, forskudt) => [w * (.5 + .3 * Math.sin(t * fart + forskudt)), h * (.38 + .13 * Math.sin(t * fart * 1.7 + forskudt))];
    {
      const { ctx, w, h } = sted;
      ctx.clearRect(0, 0, w, h);
      tegnHimmel(ctx, w, h, "klart", .3);
      const [x, y] = flyv(w, h, .5, 0);
      tegnDrone(ctx, x, y, w * .085);
      // Fiskeøjets mørke hjørner
      const g = ctx.createRadialGradient(w / 2, h / 2, w * .44, w / 2, h / 2, w * .56);
      g.addColorStop(0, "rgb(5 6 15 / 0)");
      g.addColorStop(1, "rgb(5 6 15)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    {
      const { ctx, w, h } = klip;
      ctx.clearRect(0, 0, w, h);
      tegnHimmel(ctx, w, h);
      tegnDrone(ctx, ...flyv(w, h, .32, 2), w * .045);
    }
    {
      const { ctx, w, h } = computer, vejr = VEJR[Math.floor(t / 3) % 4];
      ctx.clearRect(0, 0, w, h);
      tegnHimmel(ctx, w, h, vejr);
      tegnDrone(ctx, ...flyv(w, h, .42, 4), w * .085);
      tegnVejr(ctx, w, h, vejr, t);
    }
  }, 10);
}

/* ── Droner: hvor sikker er modellen, og hvor tit har den ret? ── */
if (document.querySelector("#tvivl")) {
  const figur = document.querySelector("#tvivl");
  // Tabel 6.4 i rapporten, RF-DETR mod himlen: sikkerhed og andel rigtige fund
  const TAL = { klart: [60.5, 44.5], regn: [56.5, 56.2], taage: [59, 48.7], sne: [62.1, 34.7] };
  const knapper = [...figur.querySelectorAll("[data-vejr]")], linjer = [...figur.querySelectorAll(".maaler p")];
  let vejr = "sne";
  const tegnIgen = afspil(figur, (t, { ctx, w, h }) => {
    ctx.clearRect(0, 0, w, h);
    tegnHimmel(ctx, w, h, vejr);
    const x = w * (.5 + .3 * Math.sin(t * .35)), y = h * (.4 + .12 * Math.sin(t * .6));
    tegnDrone(ctx, x, y, Math.max(26, w * .055));
    tegnVejr(ctx, w, h, vejr, t);
    tegnRamme(ctx, x, y, Math.max(44, w * .09), 2);
  }, 1);
  knapper.forEach((k) => k.addEventListener("click", () => {
    vejr = k.dataset.vejr;
    knapper.forEach((a) => a.setAttribute("aria-pressed", a === k));
    linjer.forEach((p, i) => {
      p.style.setProperty("--v", TAL[vejr][i]);
      p.querySelector("b").textContent = `${TAL[vejr][i].toFixed(1).replace(".", ",")} %`;
    });
    tegnIgen();
  }));
}

/* ── Støj: Eriks tur gennem byen ── */
if (document.querySelector("#erik")) {
  const figur = document.querySelector("#erik"), trin = markerTrin(figur);
  const lyde = [styrker(-7), styrker(-2), styrker(4)], STED = 6;
  const boks = (ctx, x, y, b, h, r, a) => { ctx.fillStyle = `rgb(190 198 255 / ${a})`; ctx.beginPath(); ctx.roundRect(x, y, b, h, r); ctx.fill(); };

  // Hvert sted tegnes fra (0, jord) og B bredt
  const metro = (ctx, B, jord, h) => {
    const H = h * .36, top = jord - H - h * .035;
    boks(ctx, B * .06, top, B * .88, H, h * .05, .13);
    for (let i = 0; i < 6; i++) boks(ctx, B * (.1 + i * .138), top + H * .18, B * .1, H * .36, 5, .2);
    for (const x of [.17, .3, .7, .83]) { ctx.fillStyle = "rgb(190 198 255 / .2)"; ctx.beginPath(); ctx.arc(B * x, jord - h * .03, h * .03, 0, 7); ctx.fill(); }
  };
  const gade = (ctx, B, jord, h) => {
    [[.03, .17, .4], [.21, .13, .3], [.35, .2, .46], [.56, .14, .34], [.71, .24, .42]].forEach(([x, b, hh]) => {
      boks(ctx, B * x, jord - h * hh, B * b, h * hh, 3, .11);
      for (let r = 0; r < Math.floor(hh * 9); r++) for (let k = 0; k < 3; k++) boks(ctx, B * (x + b * (.16 + k * .27)), jord - h * hh + h * (.035 + r * .1), B * b * .14, h * .045, 2, .16);
    });
    boks(ctx, B * .6, jord - h * .15, B * .27, h * .13, 8, .3);
    for (const x of [.65, .82]) { ctx.fillStyle = "#0f1020"; ctx.beginPath(); ctx.arc(B * x, jord - h * .02, h * .026, 0, 7); ctx.fill(); }
    for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgb(15 16 32 / .55)"; ctx.fillRect(B * (.62 + i * .06), jord - h * .13, B * .045, h * .05); }
  };
  const cafe = (ctx, B, jord, h) => {
    boks(ctx, B * .1, jord - h * .42, B * .8, h * .42, 4, .11);
    boks(ctx, B * .16, jord - h * .27, B * .3, h * .2, 4, .16);
    boks(ctx, B * .74, jord - h * .27, B * .1, h * .27, 4, .16);
    for (let i = 0; i < 9; i++) boks(ctx, B * (.08 + i * .0933), jord - h * .42, B * .0933, h * .085, [0, 0, 9, 9], i % 2 ? .16 : .34);
    // Bord og kop
    boks(ctx, B * .52, jord - h * .15, B * .15, h * .014, 3, .5);
    boks(ctx, B * .59, jord - h * .14, B * .01, h * .14, 0, .5);
    boks(ctx, B * .565, jord - h * .195, h * .05, h * .042, [0, 0, 7, 7], .7);
  };
  const steder = [metro, gade, cafe];

  const gaa = (ctx, x, jord, H, t) => {
    const sving = Math.sin(t * 5.2), hop = Math.abs(Math.cos(t * 5.2)) * H * .02;
    ctx.save();
    ctx.translate(x, jord - hop);
    ctx.strokeStyle = ctx.fillStyle = "#f3f1f7";
    ctx.lineCap = "round";
    ctx.lineWidth = H * .1;
    ctx.beginPath();
    for (const s of [1, -1]) { ctx.moveTo(0, -H * .4); ctx.lineTo(s * sving * H * .14, -H * .05); }
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-H * .115, -H * .77, H * .23, H * .43, H * .1);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(H * .02, -H * .895, H * .1, 0, 7);
    ctx.fill();
    // Høreapparatet
    ctx.fillStyle = "#c13fb4";
    ctx.beginPath();
    ctx.ellipse(-H * .085, -H * .885, H * .024, H * .048, .25, 0, 7);
    ctx.fill();
    ctx.restore();
  };

  afspil(figur, (t, { ctx, w, h }) => {
    ctx.clearRect(0, 0, w, h);
    const jord = h * .95, B = Math.max(w, h * 1.5), kamera = t / STED + .02;
    const nr = Math.floor(kamera) % 3, rest = kamera % 1, over = mellem(rest, .88, 1);
    trin(rest > .94 ? (nr + 1) % 3 : nr);

    // Stedet glider forbi bag Erik
    const midt = w * .5;
    for (const d of [-1, 0, 1]) {
      const n = Math.floor(kamera) + d;
      if (n < 0) continue;
      ctx.save();
      ctx.translate(midt + (n - kamera) * B, 0);
      steder[n % 3](ctx, B, jord, h);
      ctx.restore();
    }
    ctx.fillStyle = "rgb(190 198 255 / .3)";
    ctx.fillRect(0, jord, w, 2);
    gaa(ctx, midt, jord, h * .3, t);

    // Tale og støj oven i hinanden
    const a = lyde[nr].map((x, i) => mix(x, lyde[(nr + 1) % 3][i], over)), midte = h * .235, enhed = 1 / Math.max(w, 480), start = Math.min(86, w * .2);
    boelge(ctx, start, w, midte, (x) => h * .08 * daempet(stoejVed(a, x * enhed - t * .12)), "#d95fcb", 2);
    boelge(ctx, start, w, midte, (x) => h * .085 * taleVed(x * enhed - t * .12), TALE, 2.5);
    ctx.font = `16px "Host Grotesk", Arial, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = TALE;
    ctx.fillText("Tale", 0, midte - 13);
    ctx.fillStyle = "#ec8fe0";
    ctx.fillText("Støj", 0, midte + 13);
  }, 2);
}

/* ── Støj: programmet lytter, genkender og skifter filter ── */
if (document.querySelector("#genkend")) {
  const figur = document.querySelector("#genkend"), trin = markerTrin(figur), RUNDE = 6.5;
  afspil(figur, (tid, { ctx, w, h }) => {
    const t = tid % RUNDE, type = STOEJTYPER[Math.floor(tid / RUNDE) % 5];
    trin(t < 1.8 ? 0 : t < 3.2 ? 1 : 2);
    ctx.clearRect(0, 0, w, h);
    const midte = h * .56, port = w * .5, enhed = 1 / Math.max(w, 480);
    const ind = mellem(t, 0, .5) * (1 - mellem(t, RUNDE - .4, RUNDE));
    const kendt = mellem(t, 1.8, 2.3), daemp = mellem(t, 3.2, 4.2);
    const udsving = h * .1;

    // Vinduet, programmet lytter i
    const vb = w * .2, vx = port - vb - w * .06;
    ctx.globalAlpha = ind * mix(1, .35, kendt);
    ctx.fillStyle = "rgb(255 255 255 / .07)";
    ctx.beginPath();
    ctx.roundRect(vx, midte - h * .27, vb, h * .54, 10);
    ctx.fill();
    ctx.globalAlpha = ind;

    boelge(ctx, 0, port - w * .02, midte, (x) => udsving * stoejVed(type.a, x * enhed - t * .1), type.farve, 2);
    boelge(ctx, port + w * .02, w, midte, (x) => udsving * mix(1, type.rest, daemp) * stoejVed(type.a, x * enhed - t * .1), type.farve, 2);
    ctx.globalAlpha = 1;
    for (const [a, b] of [[0, port - w * .02], [port + w * .02, w]]) boelge(ctx, a, b, midte, (x) => h * .115 * taleVed(x * enhed - t * .1), TALE, 2.5);

    // Filteret midt i lyden
    ctx.fillStyle = "#f3f1f7";
    ctx.globalAlpha = mix(.45, 1, daemp * ind);
    ctx.beginPath();
    ctx.roundRect(port - 3, midte - h * .3, 6, h * .6, 3);
    ctx.fill();

    const skrift = Math.max(15, Math.min(22, w * .033));
    ctx.font = `500 ${skrift}px "Host Grotesk", Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (kendt * ind) {
      const b = ctx.measureText(type.navn).width + skrift * 1.7;
      ctx.globalAlpha = kendt * ind;
      ctx.beginPath();
      ctx.roundRect(port - b / 2, h * .07 + (1 - kendt) * 8, b, skrift * 2.1, skrift * 1.05);
      ctx.fill();
      ctx.fillStyle = "#05060f";
      ctx.fillText(type.navn, port, h * .07 + (1 - kendt) * 8 + skrift * 1.1);
    }
    ctx.globalAlpha = 1;
    ctx.font = `16px "Host Grotesk", Arial, sans-serif`;
    ctx.fillStyle = "#b4b3c9";
    ctx.textAlign = "left";
    ctx.fillText("Før filteret", 0, h - 10);
    ctx.textAlign = "right";
    ctx.fillText("Efter filteret", w, h - 10);
    ctx.textAlign = "left";
  }, 5);
}
