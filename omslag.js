/* ── Fælles tegneredskaber ── */
const glid = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const mellem = (t, fra, til) => glid((t - fra) / (til - fra));
const mix = (a, b, p) => a + (b - a) * p;

// Dronen set forfra med midten i (x, y) og bredden b
function tegnDrone(ctx, x, y, b) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(b, b);
  ctx.fillStyle = "#0a0d24";
  ctx.beginPath();
  ctx.ellipse(0, .02, .15, .095, 0, 0, 7);
  ctx.fill();
  ctx.fillRect(-.4, -.05, .8, .06);
  for (const s of [-1, 1]) {
    ctx.fillRect(s * .38 - .03, -.13, .06, .16);
    ctx.fillRect(s * .36 - .14, -.165, .28, .035);
    ctx.fillRect(s * .2 - .015, .04, .03, .16);
  }
  ctx.fillRect(-.05, .09, .1, .07);
  ctx.restore();
}

const tegnRamme = (ctx, x, y, b, tykkelse) => {
  const k = b * .3;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = tykkelse;
  ctx.beginPath();
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    ctx.moveTo(x + sx * b / 2, y + sy * (b / 2 - k));
    ctx.lineTo(x + sx * b / 2, y + sy * b / 2);
    ctx.lineTo(x + sx * (b / 2 - k), y + sy * b / 2);
  }
  ctx.stroke();
};

/* ── Støj: bølger med den hældning, støjtypen har i rapporten ── */
const LAG = Array.from({ length: 34 }, (_, i) => ({ f: 2.1 * 1.105 ** i, fase: i * i * 1.93 + i * .7 }));
const styrker = (b) => {
  const a = LAG.map(({ f }) => f ** (b / 6.0206 + .5));
  const s = Math.sqrt(a.reduce((sum, x) => sum + x * x / 2, 0));
  return a.map((x) => x / s);
};
const stoejVed = (a, u) => LAG.reduce((sum, { f, fase }, i) => sum + a[i] * Math.sin(2 * Math.PI * f * u + fase), 0);
// Holder de højeste toppe inden for billedet
const daempet = (x) => 1.7 * Math.tanh(x / 1.7);
const taleVed = (u) => Math.max(0, Math.sin(2 * Math.PI * 2.1 * u) + .35 * Math.sin(2 * Math.PI * 5.3 * u)) ** .8 * Math.sin(2 * Math.PI * 17 * u);
const TALE = "#f3f1f7";

const boelge = (ctx, x0, x1, midte, y, farve, tyk) => {
  ctx.strokeStyle = farve;
  ctx.lineWidth = tyk;
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 1.25) ctx.lineTo(x, midte - y(x));
  ctx.stroke();
};

// db: så meget bedre blev forholdet mellem tale og støj i de sværeste klip (tabel 4.8)
const STOEJTYPER = [
  { navn: "Violet støj", b: 6, db: 19.41, farve: "#b48cff" }, { navn: "Brun støj", b: -6, db: 15.51, farve: "#c98f5a" },
  { navn: "Hvid støj", b: 0, db: 10.7, farve: "#9fb0ff" }, { navn: "Pink støj", b: -3, db: 4.35, farve: "#ec8fc8" },
  { navn: "Blå støj", b: 3, db: 17.41, farve: "#4f86f7" },
].map((x) => ({ ...x, a: styrker(x.b), rest: 10 ** (-x.db / 20) }));

/* ── Projekternes omslag: det samme billede på forsiden, i toppen af projektet og ved "Næste projekt" ──
   Hvert omslag får feltet (x, y, b, h), hvor motivet må bevæge sig. Resten er ro til teksten. */
const lysplet = (ctx, w, h, x, y, r, farve) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgb(${farve} / 1)`);
  g.addColorStop(.5, `rgb(${farve} / .36)`);
  g.addColorStop(1, `rgb(${farve} / 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
};
const spredt = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

// Drone set forfra: b er afstanden mellem de yderste propeller
function tegnStorDrone(ctx, x, y, b, haeld, t, [krop, rude, linse] = ["#090d2b", "#26327a", "#9fb4ff"]) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(haeld);
  ctx.scale(b, b);
  ctx.lineCap = "round";
  ctx.strokeStyle = ctx.fillStyle = krop;
  for (const s of [-1, 1]) {
    ctx.lineWidth = .045;
    ctx.beginPath(); ctx.moveTo(s * .08, 0); ctx.quadraticCurveTo(s * .24, -.015, s * .37, -.055); ctx.stroke();
    ctx.lineWidth = .02;
    ctx.beginPath(); ctx.moveTo(s * .1, .05); ctx.lineTo(s * .17, .17); ctx.moveTo(s * .12, .17); ctx.lineTo(s * .22, .17); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(s * .37 - .032, -.12, .064, .1, .015); ctx.fill();
    ctx.globalAlpha = .28;
    ctx.beginPath(); ctx.ellipse(s * .37, -.13, .19, .016, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    const blad = .19 * Math.abs(Math.cos(t * 23 + s));
    ctx.lineWidth = .013;
    ctx.beginPath(); ctx.moveTo(s * .37 - blad, -.13); ctx.lineTo(s * .37 + blad, -.13); ctx.stroke();
  }
  ctx.beginPath(); ctx.roundRect(-.13, -.075, .26, .13, .055); ctx.fill();
  ctx.fillStyle = rude;
  ctx.beginPath(); ctx.roundRect(-.095, -.058, .19, .035, .017); ctx.fill();
  ctx.fillStyle = krop;
  ctx.beginPath(); ctx.arc(0, .085, .042, 0, 7); ctx.fill();
  ctx.fillStyle = linse;
  ctx.beginPath(); ctx.arc(0, .087, .019, 0, 7); ctx.fill();
  ctx.restore();
}

// Hoved og skuldre med midten i (x, y)
const personSti = (ctx, x, y, s) => {
  ctx.beginPath();
  ctx.arc(x, y - s * .24, s * .2, 0, 7);
  ctx.moveTo(x - s * .36, y + s * .48);
  ctx.lineTo(x - s * .36, y + s * .34);
  ctx.arc(x, y + s * .38, s * .36, Math.PI, 0);
  ctx.lineTo(x + s * .36, y + s * .48);
  ctx.closePath();
};

// Golfspiller med fødderne omkring (x, y). Arme og kølle er vinkler, 0 peger mod højre og positive tal nedad.
// laen er, hvor langt kroppen bøjer sig frem mod bolden
function tegnGolfer(ctx, x, y, H, arm, klub, laengde, [krop, ben, aerme], laen = 0) {
  const hofte = [x - H * laen * .35, y - H * .45], skulder = [x + H * laen, y - H * .75];
  const hx = skulder[0] + Math.cos(arm) * H * .28, hy = skulder[1] + Math.sin(arm) * H * .28;
  const streg = (farve, tyk, ...p) => { ctx.strokeStyle = farve; ctx.lineWidth = tyk; ctx.beginPath(); for (const q of p) ctx.lineTo(...q); ctx.stroke(); };
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  streg(ben, H * .085, [x - H * .12, y - H * .04], [hofte[0] - H * .035, hofte[1]], [hofte[0] + H * .035, hofte[1]], [x + H * .12, y - H * .04]);
  streg(krop, H * .19, [hofte[0], hofte[1] - H * .02], [skulder[0], skulder[1] + H * .04]);
  ctx.fillStyle = krop;
  ctx.beginPath(); ctx.arc(skulder[0] + H * laen * .45, skulder[1] - H * .17, H * .078, 0, 7); ctx.fill();
  streg("#fff", Math.max(1.6, H * .014), [hx, hy], [hx + Math.cos(klub) * laengde, hy + Math.sin(klub) * laengde]);
  streg(aerme, H * .06, [skulder[0], skulder[1] + H * .01], [hx, hy]);
  ctx.restore();
}
// Svinget: tid i forhold til slaget, som rammer bolden ved 0. Hver stilling er [arm, kølle]
const sving = (t, start, top, slut) => {
  const p = t < -.42 ? mellem(t, -1.25, -.5) : t < 0 ? 1 - ((t + .42) / .42) ** 2 : 0, q = mellem(t, 0, .5);
  return start.map((v, i) => (t < 0 ? mix(v, top[i], p) : mix(v, slut[i], q)));
};
const SPOR = "255 226 122";

// En forespørgsel på vej til AI-serveren: et billede eller en besked
function tegnPakke(ctx, x, y, s, slags = "billede", bund = "#f3f1f7", streg = "#0a3a48") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = bund;
  ctx.beginPath(); ctx.roundRect(-.5, -.5, 1, 1, .2); ctx.fill();
  ctx.strokeStyle = ctx.fillStyle = streg;
  ctx.lineWidth = .075;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.beginPath();
  if (slags === "besked" || slags === "tom") {
    ctx.roundRect(-.3, -.27, .6, .42, .1);
    ctx.moveTo(-.14, .15); ctx.lineTo(-.14, .3); ctx.lineTo(.02, .15);
    if (slags === "besked") { ctx.moveTo(-.16, -.12); ctx.lineTo(.16, -.12); ctx.moveTo(-.16, .01); ctx.lineTo(.06, .01); }
    ctx.stroke();
  } else {
    ctx.roundRect(-.3, -.27, .6, .54, .07);
    ctx.moveTo(-.28, .18); ctx.lineTo(-.08, -.03); ctx.lineTo(.07, .12); ctx.lineTo(.15, .04); ctx.lineTo(.28, .17);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(.12, -.12, .055, 0, 7); ctx.fill();
    if (slags === "oedelagt") {
      ctx.strokeStyle = bund; ctx.lineWidth = .11;
      ctx.beginPath(); ctx.moveTo(.06, -.42); ctx.lineTo(-.07, -.12); ctx.lineTo(.07, .06); ctx.lineTo(-.05, .42); ctx.stroke();
    }
  }
  ctx.restore();
}
// Serveren som en stabel lag. lys(i) giver hvert lags lysstyrke fra 0 til 1
function tegnStak(ctx, x, y, b, h, antal, lys, farve = "214 244 250") {
  const lag = h / antal;
  for (let i = 0; i < antal; i++) {
    const ly = y - h / 2 + i * lag, a = lys(i);
    ctx.fillStyle = `rgb(${farve} / ${.16 + .5 * a})`;
    ctx.beginPath(); ctx.roundRect(x - b / 2, ly + lag * .09, b, lag * .82, lag * .16); ctx.fill();
    ctx.fillStyle = `rgb(255 255 255 / ${.35 + .65 * a})`;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x - b / 2 + lag * (.42 + k * .34), ly + lag / 2, lag * .085, 0, 7); ctx.fill(); }
    ctx.fillStyle = `rgb(255 255 255 / ${.14 + .3 * a})`;
    ctx.beginPath(); ctx.roundRect(x + b * .06, ly + lag * .43, b * .34, lag * .14, lag * .07); ctx.fill();
  }
}
const kryds = (ctx, x, y, r, farve, tyk) => {
  ctx.strokeStyle = farve; ctx.lineWidth = tyk; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke();
};
const AFVIST = "#ff8f8a";

const motiver = {
  // Aftenhimmel over en lufthavn. Rammen finder dronen og følger den
  droner(ctx, w, h, t, f) {
    const bred = f.x > 0, jord = bred ? h * .9 : f.y + f.h, enhed = Math.min(f.b, f.h);
    const g = ctx.createLinearGradient(0, 0, 0, jord);
    g.addColorStop(0, "#131d5a");
    g.addColorStop(1, "#3950a8");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    lysplet(ctx, w, h, f.x + f.b * .56, jord, bred ? w * .5 : w * .85, "158 178 250");

    // Fjern ås, så tårnet, så skoven
    ctx.fillStyle = "#2c3c8c";
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let i = 0; i <= 60; i++) ctx.lineTo(i / 60 * w, jord - enhed * (.03 + .025 * Math.sin(i * .16 + 1) + .012 * Math.sin(i * .41)));
    ctx.lineTo(w, h); ctx.fill();

    ctx.fillStyle = "#0b1138";
    const tx = f.x + f.b * .86, th = enhed * .27, tb = enhed * .032;
    ctx.beginPath();
    ctx.moveTo(tx - tb * .75, jord + 4); ctx.lineTo(tx - tb * .5, jord - th * .72); ctx.lineTo(tx + tb * .5, jord - th * .72); ctx.lineTo(tx + tb * .75, jord + 4);
    ctx.moveTo(tx - tb * .9, jord - th * .7); ctx.lineTo(tx - tb * 1.5, jord - th * .92); ctx.lineTo(tx + tb * 1.5, jord - th * .92); ctx.lineTo(tx + tb * .9, jord - th * .7);
    ctx.rect(tx - tb * 1.2, jord - th * .97, tb * 2.4, th * .05);
    ctx.rect(tx - 1, jord - th * 1.12, 2, th * .16);
    ctx.fill();

    // Graner i klynger med lysninger imellem, og fri plads omkring tårnet
    ctx.fillRect(0, jord, w, h - jord);
    ctx.beginPath();
    for (let i = 0, x = 0; x <= w + enhed * .05; i++, x += enhed * (.014 + .016 * spredt(i + 90))) {
      const klynge = .5 + .5 * Math.sin(x / enhed * 4.6 + 2), fri = Math.min(1, Math.abs(x - tx) / (enhed * .16));
      const top = enhed * (.018 + .062 * klynge * (.55 + .45 * spredt(i))) * fri, b = top * .27;
      ctx.moveTo(x - b, jord + 1);
      ctx.lineTo(x - b * .55, jord - top * .4); ctx.lineTo(x - b * .72, jord - top * .4);
      ctx.lineTo(x, jord - top);
      ctx.lineTo(x + b * .72, jord - top * .4); ctx.lineTo(x + b * .55, jord - top * .4);
      ctx.lineTo(x + b, jord + 1);
    }
    ctx.fill();

    const sted = (s) => [f.x + f.b * (.45 + .2 * Math.sin(s * .62 - 1.9)), f.y + (jord - f.y) * (.47 + .09 * Math.sin(s * 1.05))];
    const [x, y] = sted(t), [rx, ry] = sted(t - .16), b = enhed * .3;
    tegnStorDrone(ctx, x, y, b, .16 * Math.cos(t * .62 - 1.9), t);
    const fundet = mellem(t, .9, 1.6);
    ctx.globalAlpha = mellem(t, .7, 1.1);
    tegnRamme(ctx, rx, ry, b * mix(1.9, 1.38, fundet), Math.max(2, enhed * .006));
    ctx.globalAlpha = 1;
  },

  // Støjen kommer ind fra venstre, og efter filteret er talen tydelig
  stoej(ctx, w, h, t, f) {
    ctx.fillStyle = "#130d33";
    ctx.fillRect(0, 0, w, h);
    lysplet(ctx, w, h, f.x + f.b * .5, f.y + f.h * .5, Math.max(f.b, f.h) * .85, "72 44 158");
    const SKIFT = 3.4, nr = Math.floor(t / SKIFT), p = mellem(t % SKIFT, SKIFT - .7, SKIFT);
    const fra = STOEJTYPER[nr % 5], til = STOEJTYPER[(nr + 1) % 5];
    const a = fra.a.map((v, i) => mix(v, til.a[i], p)), rest = mix(1, mix(fra.rest, til.rest, p), mellem(t, .7, 1.7));
    const rgb = [1, 3, 5].map((i) => Math.round(mix(parseInt(fra.farve.slice(i, i + 2), 16), parseInt(til.farve.slice(i, i + 2), 16), p)));
    const bred = f.x > 0, start = bred ? f.x : 0, port = f.x + f.b * .48, midte = f.y + f.h * (bred ? .5 : .54);
    const H = Math.min(f.h, f.b), udsving = H * .125, enhed = 1 / (H * 1.5), tyk = Math.max(2, H * .0062);
    // På de brede omslag toner lyden frem ved siden af teksten
    const strog = (farve, x0, x1) => {
      if (!bred || x0 > start) return `rgb(${farve})`;
      const g = ctx.createLinearGradient(x0, 0, mix(x0, x1, .5), 0);
      g.addColorStop(0, `rgb(${farve} / 0)`); g.addColorStop(1, `rgb(${farve})`);
      return g;
    };
    const luft = H * .028;
    for (const [x0, x1, styrke] of [[start, port - luft, 1], [port + luft, w, rest]]) {
      boelge(ctx, x0, x1, midte, (x) => udsving * styrke * stoejVed(a, (x - f.x) * enhed - t * .12), strog(rgb.join(" "), x0, x1), tyk);
      boelge(ctx, x0, x1, midte, (x) => H * .15 * taleVed((x - f.x) * enhed - t * .12), strog("255 255 255", x0, x1), tyk * 1.35);
    }
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.roundRect(port - tyk, midte - H * .34, tyk * 2, H * .68, tyk);
    ctx.fill();
  },

  // 100 syge, og de 69 programmet finder
  diabetes(ctx, w, h, t, f) {
    ctx.fillStyle = "#34103a";
    ctx.fillRect(0, 0, w, h);
    lysplet(ctx, w, h, f.x + f.b * .5, f.y + f.h * .5, Math.max(f.b, f.h) * .9, "150 44 140");
    const bred = f.x > 0, celle = Math.min(f.b * .84, f.h * (bred ? .72 : .8)) / 10;
    const x0 = bred ? f.x + f.b - celle * 10 - Math.max(0, f.b - celle * 10) * .4 : (w - celle * 10) / 2, y0 = f.y + (f.h - celle * 10) * .58;
    ctx.lineWidth = Math.max(1.2, celle * .045);
    for (let i = 0; i < 100; i++) {
      const k = i % 10, r = Math.floor(i / 10), fundet = i < 69;
      const boelgen = Math.max(0, Math.sin(t * 1.7 - (k + r) * .38)) ** 6 * mellem(t, 3, 4);
      const x = x0 + (k + .5) * celle, y = y0 + (r + .5) * celle - boelgen * celle * .13;
      const s = celle * .74, frem = fundet ? mellem(t, .4 + i * .034, .75 + i * .034) : 0;
      personSti(ctx, x, y, s);
      ctx.strokeStyle = `rgb(255 205 246 / ${mix(.5, 1, frem)})`;
      ctx.stroke();
      if (frem) { ctx.fillStyle = `rgb(255 ${Math.round(mix(205, 240, boelgen))} ${Math.round(mix(246, 252, boelgen))} / ${frem})`; ctx.fill(); }
    }
  },

  // Bolden slås, og banen tegnes efter den som på tv
  golf(ctx, w, h, t, f) {
    const bred = f.x > 0, jord = bred ? h * .84 : f.y + f.h * .98, enhed = Math.min(f.b, f.h), u = t % 8;
    const g = ctx.createLinearGradient(0, 0, 0, jord);
    g.addColorStop(0, "#06201a");
    g.addColorStop(1, "#12553a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    lysplet(ctx, w, h, f.x + f.b * .6, jord, bred ? w * .46 : w * .8, "92 190 122");
    ctx.fillStyle = "#1b6a48";
    ctx.beginPath(); ctx.moveTo(0, h);
    for (let i = 0; i <= 60; i++) ctx.lineTo(i / 60 * w, jord - enhed * (.05 + .03 * Math.sin(i * .13 + 2) + .012 * Math.sin(i * .37)));
    ctx.lineTo(w, h); ctx.fill();
    ctx.fillStyle = "#082a1d";
    ctx.fillRect(0, jord, w, h - jord);

    const H = enhed * .34, gx = f.x + f.b * .13, tee = gx + H * .06, hul = f.x + f.b * .87;
    ctx.fillStyle = "#2c8f5d";
    ctx.beginPath(); ctx.ellipse(hul - enhed * .02, jord, enhed * .15, enhed * .017, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = ctx.fillStyle = "#fff";
    ctx.lineWidth = Math.max(1.5, enhed * .006);
    ctx.beginPath(); ctx.moveTo(hul, jord); ctx.lineTo(hul, jord - enhed * .2); ctx.stroke();
    const vift = Math.sin(t * 2.4) * enhed * .006;
    ctx.beginPath(); ctx.moveTo(hul, jord - enhed * .2); ctx.lineTo(hul + enhed * .085, jord - enhed * .172 + vift); ctx.lineTo(hul, jord - enhed * .14); ctx.fill();

    const [arm, klub] = sving(u - 1.2, [1.5, 1.46], [3.85, 5.3], [-.75, -2.4]);
    tegnGolfer(ctx, gx, jord, H, arm, klub, H * .45, ["#eef3ee", "#a9c6b5", "#74a38a"]);

    const top = (jord - f.y) * .76, sted = (p) => [mix(tee, hul - enhed * .05, p), jord - enhed * .012 - 4 * top * p * (1 - p) * (1.12 - .24 * p)];
    const q = Math.min(1, Math.max(0, (u - 1.2) / 2.8)), p = 1 - (1 - q) ** 1.35;
    ctx.save();
    ctx.globalAlpha = 1 - mellem(u, 7.3, 7.9);
    ctx.lineCap = ctx.lineJoin = "round";
    for (const [tyk, a] of [[.03, .14], [.016, .3], [.0075, 1]]) {
      ctx.strokeStyle = `rgb(${SPOR} / ${a})`;
      ctx.lineWidth = Math.max(2, enhed * tyk);
      ctx.beginPath();
      if (p) for (let i = 0; i <= 60; i++) ctx.lineTo(...sted(p * i / 60));
      ctx.stroke();
    }
    ctx.restore();
    const [x, y] = u > 7.9 ? sted(0) : sted(p);
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x, y, Math.max(3, enhed * .013), 0, 7); ctx.fill();
    ctx.strokeStyle = `rgb(255 255 255 / ${mellem(u, 1.3, 1.6) * (1 - mellem(u, 7.3, 7.9))})`;
    ctx.lineWidth = Math.max(1.5, enhed * .005);
    ctx.beginPath(); ctx.arc(x, y, enhed * .042, 0, 7); ctx.stroke();
  },

  // Forespørgsler kommer til serveren. De gode får svar, de forkerte bliver afvist i døren
  server(ctx, w, h, t, f) {
    ctx.fillStyle = "#04202a";
    ctx.fillRect(0, 0, w, h);
    const bred = f.x > 0, sx = f.x + f.b * .74, midt = f.y + f.h * (bred ? .5 : .56);
    lysplet(ctx, w, h, sx, midt, Math.max(f.b, f.h) * .8, "28 122 146");
    const H = Math.min(f.h * (bred ? .62 : .72), f.b * .72), B = Math.min(f.b * .36, H * .86), s = H * .15;
    const doer = sx - B * .72, start = bred ? f.x - f.b * .04 : -s, ind = midt - H * .17, ud = midt + H * .17, TAKT = 1.25;
    let glimt = 0;
    const pakker = [];
    for (let i = Math.floor(t / TAKT) - 4; i <= t / TAKT; i++) {
      const u = t - i * TAKT, galt = ((i % 4) + 4) % 4 === 2, slags = i % 2 ? "besked" : "billede", frem = Math.min(1, u / 1.7);
      if (galt) {
        const fald = Math.max(0, u - 1.5);
        if (fald < 1) pakker.push([mix(start, doer - s * .8, Math.min(1, u / 1.5)) - fald * s * .9, ind + fald * fald * H * .5, slags, fald ? AFVIST : "#f3f1f7", 1 - fald, fald > 0]);
      } else {
        if (frem < 1) pakker.push([mix(start, sx - B * .3, frem), ind, slags, "#f3f1f7", 1 - mellem(frem, .8, .97)]);
        glimt = Math.max(glimt, mellem(u, 1.5, 1.8) * (1 - mellem(u, 2.1, 2.9)));
        if (u > 2 && u < 3.9) pakker.push([mix(sx - B * .3, start, (u - 2) / 1.9), ud, "besked", "#9be7f5", mellem(u, 2.05, 2.4)]);
      }
    }
    ctx.lineWidth = Math.max(1.5, H * .006);
    ctx.strokeStyle = "rgb(214 244 250 / .55)";
    ctx.setLineDash([H * .028, H * .022]);
    ctx.beginPath(); ctx.roundRect(sx - B * .62, midt - H * .57, B * 1.24, H * 1.14, H * .06); ctx.stroke();
    ctx.setLineDash([]);
    for (const [x, y, slags, farve, a, x_] of pakker) {
      ctx.globalAlpha = a * (bred ? mellem(x, start, start + f.b * .2) : 1);
      tegnPakke(ctx, x, y, s, slags, farve);
      if (x_) kryds(ctx, x + s * .5, y - s * .5, s * .13, "#fff", s * .08);
    }
    ctx.globalAlpha = 1;
    tegnStak(ctx, sx, midt, B, H, 5, (i) => Math.max(glimt * (i === 1 || i === 2 ? 1 : .35), .16 + .12 * Math.sin(t * 2 + i * 1.7)));
  },
};

/* Omslaget spiller én gang, når man ser det, og falder så til ro.
   Peger man på det, bevæger det sig igen. */
document.querySelectorAll("[data-omslag]").forEach((omslag) => {
  const canvas = omslag.querySelector("canvas"), motiv = motiver[omslag.dataset.omslag], FORSTE = 5;
  // I toppen af projektet ligger menuen over motivet
  const menu = omslag.querySelector(".nav") ? 56 : 0;
  let flade = tilpas(canvas), t = roligt ? FORSTE : 0, fart = 0, peger = false, synlig = false, koerer = false, sidst = 0;
  const tegn = () => {
    const { ctx, w, h } = flade;
    if (!w) return;
    motiv(ctx, w, h, t, w > h * 1.15 ? { x: w * .5, y: 0, b: w * .5, h } : { x: 0, y: menu, b: w, h: h * .54 - menu });
  };
  const billede = (nu) => {
    const dt = Math.min(.05, Math.max(0, nu - sidst) / 1000);
    sidst = nu;
    fart += ((peger || t < FORSTE ? 1 : 0) - fart) * Math.min(1, dt * 4);
    t += dt * fart;
    tegn();
    koerer = synlig && (peger || fart > .01);
    if (koerer) requestAnimationFrame(billede);
  };
  const start = () => { if (!roligt && !koerer && synlig) { koerer = true; sidst = performance.now(); requestAnimationFrame(billede); } };
  for (const [navn, til] of [["pointerenter", true], ["pointerleave", false], ["focusin", true], ["focusout", false]])
    omslag.addEventListener(navn, (e) => { if (e.pointerType !== "touch") { peger = til; start(); } });
  new ResizeObserver(() => { flade = tilpas(canvas); tegn(); }).observe(canvas);
  new IntersectionObserver(([e]) => { synlig = e.isIntersecting; if (t < FORSTE) fart = 1; start(); }, { threshold: .25 }).observe(omslag);
  tegn();
});

/* Når man vælger et projekt, vokser omslaget over i toppen af den nye side */
document.querySelectorAll("a[data-omslag]").forEach((a) => a.addEventListener("click", () => {
  document.querySelectorAll("[data-omslag]").forEach((o) => { o.style.viewTransitionName = o === a ? "omslag" : "none"; });
}));
