/* ── Min vej hertil: den samme person ved det samme bord, mens årene går ──
   Alt tegnes i et felt på 800 x 540 med bordkanten i y 400. Lyset går fra blomme til blåt ligesom i resten af siden. */
{
  const BORD = 400;
  const rund = (ctx, x, y, b, h, r, farve) => { ctx.fillStyle = farve; ctx.beginPath(); ctx.roundRect(x, y, b, h, r); ctx.fill(); };
  const cirkel = (ctx, x, y, r, farve) => { ctx.fillStyle = farve; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.fill(); };
  const linje = (ctx, farve, tyk, ...p) => { ctx.strokeStyle = farve; ctx.lineWidth = tyk; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); for (const q of p) ctx.lineTo(...q); ctx.stroke(); };
  // Popper op i fuld størrelse omkring (x, y)
  const pop = (ctx, x, y, p, tegn) => { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(p, p); tegn(); ctx.restore(); };
  const flueben = (ctx, x, y, r, farve, tyk) => linje(ctx, farve, tyk, [x - r, y], [x - r * .25, y + r * .7], [x + r, y - r * .7]);

  const LYS = "#f3f1f7", HAAR = "#2a1420";
  const KROELLER = [[-40, 176, 17], [-34, 156, 19], [-17, 143, 20], [4, 138, 21], [24, 146, 20], [38, 161, 18], [43, 181, 14], [-8, 158, 22], [16, 160, 20]];

  // Personen bag bordet. Hænderne er punkter, hue er en funktion, der tegner det, han har på hovedet
  const person = (ctx, t, { toej, aerme, krave, haender, hue }) => {
    const ned = 1.6 * Math.sin(t * 1.7);
    ctx.save();
    ctx.translate(400, ned);
    rund(ctx, -17, 236, 34, 44, 10, "#dccfe0");
    ctx.fillStyle = toej;
    ctx.beginPath(); ctx.moveTo(-104, 420); ctx.lineTo(-104, 330); ctx.quadraticCurveTo(-104, 274, -44, 268); ctx.lineTo(44, 268); ctx.quadraticCurveTo(104, 274, 104, 330); ctx.lineTo(104, 420); ctx.fill();
    krave?.(ctx);
    for (const s of [-1, 1]) cirkel(ctx, s * 46, 208, 10, "#dccfe0");
    ctx.fillStyle = LYS;
    ctx.beginPath(); ctx.ellipse(0, 204, 45, 52, 0, 0, 7); ctx.fill();
    for (const [x, y, r] of KROELLER) cirkel(ctx, x, y, r, HAAR);
    hue?.(ctx);
    ctx.restore();
    for (const [i, s] of [[0, -1], [1, 1]]) {
      const [hx, hy] = haender[i];
      linje(ctx, aerme, 36, [400 + s * 86, 312 + ned], [400 + s * 116, 366 + ned * .5], [hx - s * 6, hy]);
      cirkel(ctx, hx, hy, 17, LYS);
    }
  };
  const baerbar = (ctx) => {
    rund(ctx, 306, 292, 188, 112, 12, "#c9cbe6");
    cirkel(ctx, 400, 348, 9, "#8f94c4");
    rund(ctx, 286, 398, 228, 9, 4, "#e7e8f7");
  };
  const taleboble = (ctx, b, h, farve, side) => {
    rund(ctx, -b / 2, -h / 2, b, h, 20, farve);
    ctx.beginPath(); ctx.moveTo(side * b * .18, h / 2 - 2); ctx.lineTo(side * b * .36, h / 2 + 22); ctx.lineTo(side * b * .4, h / 2 - 8); ctx.fill();
  };
  const tandhjul = (ctx, x, y, r, tand, vinkel, farve, hul) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(vinkel);
    ctx.fillStyle = farve;
    for (let i = 0; i < tand; i++) { ctx.rotate(2 * Math.PI / tand); ctx.beginPath(); ctx.roundRect(-r * .13, -r - 13, r * .26, 26, 4); ctx.fill(); }
    cirkel(ctx, 0, 0, r, farve);
    cirkel(ctx, 0, 0, r * .62, hul);
    for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI / 3); rund(ctx, -r * .66, -r * .08, r * 1.32, r * .16, 3, farve); }
    cirkel(ctx, 0, 0, r * .2, farve);
    ctx.restore();
  };
  const stjerne = (ctx, r, farve) => {
    ctx.fillStyle = farve;
    ctx.beginPath(); ctx.moveTo(0, -r);
    for (const [x, y] of [[r, 0], [0, r], [-r, 0], [0, -r]]) ctx.quadraticCurveTo(0, 0, x, y);
    ctx.fill();
  };

  const scener = [
    // HTX: naturvidenskab i kolben, teknologi i tandhjulene
    { bund: "#2a0b35", lys: "150 48 160", bord: "#1a0722", tegn(ctx, t) {
      const drej = t * .55;
      linje(ctx, "#8d4c9c", 12, [664, BORD], [664, 214]);
      linje(ctx, "#8d4c9c", 12, [572, BORD], [572, 296]);
      tandhjul(ctx, 664, 196, 70, 14, drej, "#e9a9e4", "#64246f");
      tandhjul(ctx, 572, 288, 45, 9, -drej * 14 / 9 + .16, LYS, "#64246f");
      person(ctx, t, { toej: "#fbf9ff", aerme: "#e2dcef", haender: [[248, 372 + 3 * Math.sin(t * 2)], [508, 388]],
        krave: (c) => { c.fillStyle = "#b85fc4"; c.beginPath(); c.moveTo(-24, 268); c.lineTo(24, 268); c.lineTo(0, 330); c.fill(); linje(c, "#d5cde4", 3, [0, 330], [0, 420]); },
        hue: (c) => { linje(c, "#7a2f88", 7, [-46, 200], [46, 200]); for (const s of [-1, 1]) { c.fillStyle = "rgb(214 160 235 / .75)"; c.strokeStyle = "#7a2f88"; c.lineWidth = 5; c.beginPath(); c.roundRect(s * 20 - 17, 187, 34, 27, 10); c.fill(); c.stroke(); } } });
      // Kolben
      const kolbe = () => { ctx.beginPath(); ctx.moveTo(148, 236); ctx.lineTo(148, 290); ctx.lineTo(98, 378); ctx.quadraticCurveTo(90, 398, 112, 398); ctx.lineTo(224, 398); ctx.quadraticCurveTo(246, 398, 238, 378); ctx.lineTo(188, 290); ctx.lineTo(188, 236); };
      ctx.save();
      kolbe(); ctx.closePath(); ctx.fillStyle = "rgb(255 255 255 / .1)"; ctx.fill(); ctx.clip();
      ctx.fillStyle = "#ff9be8";
      ctx.beginPath(); ctx.moveTo(80, 410);
      for (let x = 80; x <= 260; x += 6) ctx.lineTo(x, 330 + 4 * Math.sin(x * .06 + t * 3));
      ctx.lineTo(260, 410); ctx.fill();
      for (let i = 0; i < 9; i++) { const p = (t * .45 + spredt(i)) % 1; cirkel(ctx, 118 + 100 * spredt(i + 20), 398 - 66 * p, 3 + 5 * spredt(i + 5), "rgb(255 255 255 / .65)"); }
      ctx.restore();
      kolbe(); ctx.strokeStyle = LYS; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.stroke();
      linje(ctx, LYS, 9, [140, 234], [196, 234]);
      for (let i = 0; i < 5; i++) { const p = (t * .3 + i / 5) % 1; cirkel(ctx, 168 + 16 * Math.sin(i * 2 + t * 1.4 + p * 3), 224 - 130 * p, 5 + 9 * p, `rgb(255 200 244 / ${.6 * (1 - p)})`); }
    } },

    // McDonald's: bestillingerne kommer tæt, og bakkerne bliver ved med at køre
    { bund: "#35101f", lys: "190 62 70", bord: "#200811", tegn(ctx, t) {
      linje(ctx, "#8b3a48", 8, [96, 52], [704, 52]);
      const naaet = (t * .8 + 4) % 7;
      [130, 225, 575, 670].forEach((x, i) => {
        const klar = mellem(naaet, i + .8, i + 1.1) * (1 - mellem(naaet, 6.3, 6.8)), sving = .05 * Math.sin(t * 2.2 + i * 2);
        ctx.save(); ctx.translate(x, 52); ctx.rotate(sving);
        rund(ctx, -32, 4, 64, 104, 5, LYS);
        for (let k = 0; k < 3; k++) rund(ctx, -20, 20 + k * 14, [40, 28, 34][(k + i) % 3], 6, 3, "#d8b9c0");
        if (klar) { ctx.globalAlpha *= klar; flueben(ctx, 0, 82, 13, "#2f9e63", 7); }
        ctx.restore();
      });
      const trav = Math.sin(t * 5.2);
      person(ctx, t * 2, { toej: "#7b2434", aerme: "#692032", haender: [[292, 378 - 13 * Math.max(0, trav)], [508, 378 - 13 * Math.max(0, -trav)]],
        krave: (c) => { c.fillStyle = "#ffcf6b"; c.beginPath(); c.moveTo(-30, 268); c.lineTo(0, 296); c.lineTo(30, 268); c.lineTo(18, 266); c.lineTo(-18, 266); c.fill(); },
        hue: (c) => { c.fillStyle = "#b13a4a"; c.beginPath(); c.moveTo(-51, 168); c.bezierCurveTo(-52, 108, 52, 108, 51, 168); c.fill(); rund(c, -56, 160, 112, 16, 8, "#ffcf6b"); } });
      const vare = [
        () => { rund(ctx, -34, -14, 68, 14, 6, "#e9a860"); rund(ctx, -37, -25, 74, 11, 5, "#5a2420"); rund(ctx, -39, -32, 78, 8, 4, "#8ed07c"); ctx.fillStyle = "#f0b56b"; ctx.beginPath(); ctx.moveTo(-36, -32); ctx.bezierCurveTo(-34, -72, 34, -72, 36, -32); ctx.fill(); for (const [x, y] of [[-14, -50], [2, -56], [16, -47]]) cirkel(ctx, x, y, 2.4, "#fff3dc"); },
        () => { for (let i = 0; i < 6; i++) rund(ctx, -24 + i * 8.4, -76 + 9 * spredt(i + 2), 6.4, 50, 2, "#ffd56b"); ctx.fillStyle = LYS; ctx.beginPath(); ctx.moveTo(-30, -48); ctx.quadraticCurveTo(0, -34, 30, -48); ctx.lineTo(23, 0); ctx.lineTo(-23, 0); ctx.fill(); },
        () => { linje(ctx, "#ff9d8f", 5, [4, -74], [12, -100]); ctx.fillStyle = LYS; ctx.beginPath(); ctx.moveTo(-23, -72); ctx.lineTo(23, -72); ctx.lineTo(17, 0); ctx.lineTo(-17, 0); ctx.fill(); rund(ctx, -27, -80, 54, 10, 4, "#e4b9bf"); rund(ctx, -20, -46, 40, 18, 2, "#d9596a"); },
      ];
      for (let i = 0; i < 6; i++) {
        const x = ((t * 108 + i * 190) % 1140) - 170;
        ctx.save(); ctx.translate(x, BORD + 2);
        rund(ctx, -74, -9, 148, 9, 4, "#a34a58");
        ctx.translate(-34, -9); vare[i % 3](); ctx.translate(70, 0); ctx.scale(.86, .86); vare[(i + 1) % 3]();
        ctx.restore();
      }
    } },

    // Kundeservice: et spørgsmål ind, et svar ud
    { bund: "#1c1142", lys: "112 74 226", bord: "#100a29", tegn(ctx, t) {
      person(ctx, t, { toej: "#4b39a0", aerme: "#40308c", haender: [[300, 390], [500, 390]],
        krave: (c) => { c.fillStyle = LYS; c.beginPath(); c.moveTo(-28, 266); c.lineTo(0, 300); c.lineTo(28, 266); c.fill(); },
        hue: (c) => { c.strokeStyle = "#a99bff"; c.lineWidth = 8; c.beginPath(); c.arc(0, 196, 55, Math.PI * 1.02, -.06); c.stroke(); for (const s of [-1, 1]) rund(c, s * 52 - 9, 186, 18, 38, 9, "#a99bff"); linje(c, "#a99bff", 5, [-52, 222], [-44, 246], [-20, 250]); cirkel(c, -16, 250, 7, "#a99bff"); } });
      baerbar(ctx);
      const plads = [[130, 108], [172, 258]], hjem = [[668, 108], [628, 258]];
      for (let i = 0; i < 2; i++) {
        const u = t + 2.9 + i * 2, p = u % 4, a = plads[i], b = hjem[i];
        const ud = 1 - mellem(p, 3.6, 3.95);
        pop(ctx, a[0], a[1], mellem(p, 0, .35) * ud, () => {
          taleboble(ctx, 132, 88, "#7c67e6", 1);
          ctx.fillStyle = "#fff"; ctx.font = '500 52px "Host Grotesk", Arial, sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", 0, 4);
        });
        const vej = mellem(p, .9, 1.5);
        if (vej > 0 && vej < 1) cirkel(ctx, mix(a[0] + 80, b[0] - 80, vej), mix(a[1], b[1], vej) - 40 * Math.sin(vej * Math.PI), 7, "#cfc6ff");
        pop(ctx, b[0], b[1], mellem(p, 1.4, 1.75) * ud, () => {
          taleboble(ctx, 148, 88, LYS, -1);
          flueben(ctx, -40, 0, 14, "#2f9e63", 8);
          for (const [y, l] of [[-18, 66], [0, 52], [18, 60]]) rund(ctx, -10, y - 4, l * mellem(p, 1.7, 2.4), 8, 4, "#b7adde");
        });
      }
    } },

    // AI & M365: AI'en går fra computeren ud i dokumentet og regnearket og hjælper med arbejdet
    { bund: "#101a52", lys: "58 96 236", bord: "#0a1033", tegn(ctx, t) {
      const u = (t + 2.6) % 6.4, blad = (x, y, b, h, tegn) => { ctx.save(); ctx.translate(x, y + 5 * Math.sin(t * 1.3 + x)); rund(ctx, -b / 2, -h / 2, b, h, 14, "#e9ecff"); tegn(); ctx.restore(); };
      const ud = 1 - mellem(u, 5.9, 6.3), foerst = mellem(u, .9, 2.6) * ud, naest = mellem(u, 2.9, 4.4) * ud;
      blad(150, 196, 168, 214, () => {
        rund(ctx, -62, -86, 78, 14, 7, "#5876e8");
        [124, 112, 120, 84, 118, 98].forEach((l, i) => { rund(ctx, -62, -56 + i * 23, l, 9, 4.5, "#cbd3f6"); rund(ctx, -62, -56 + i * 23, l * mellem(foerst * 6, i, i + 1), 9, 4.5, "#5876e8"); });
      });
      blad(650, 196, 190, 192, () => {
        for (let i = 0; i < 4; i++) rund(ctx, -76, 66 - i * 44, 152, 3, 1, "#cbd3f6");
        [.42, .6, .5, .78, .95].forEach((v, i) => { const hoej = 132 * v * mix(.22, 1, mellem(naest * 5, i * .7, i * .7 + 1.6)); rund(ctx, -72 + i * 31, 67 - hoej, 21, hoej, 5, i === 4 ? "#8fd8ff" : "#5876e8"); });
      });
      person(ctx, t, { toej: "#0c1230", aerme: "#121a42", haender: [[300, 390], [500, 390]],
        krave: (c) => { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(-34, 266); c.lineTo(34, 266); c.lineTo(0, 372); c.fill(); linje(c, "#cdd3ee", 3, [-22, 268], [0, 302], [22, 268]); linje(c, "#2c3a80", 4, [-36, 268], [-16, 330], [0, 374], [16, 330], [36, 268]); } });
      baerbar(ctx);
      for (const [fra, til, x] of [[.2, .95, 150], [2.2, 2.95, 650]]) {
        const p = mellem(u, fra, til), svind = 1 - mellem(u, til + 1.5, til + 2);
        if (p > 0 && svind > 0) pop(ctx, mix(400, x + (x < 400 ? 66 : -78), p), mix(300, 104, p) - 60 * Math.sin(p * Math.PI), svind * (1 + .12 * Math.sin(t * 6)), () => stjerne(ctx, 30, "#fff"));
      }
    } },

    // Uddannelsen: koden til venstre bliver til netværket til højre
    { bund: "#06254f", lys: "30 126 226", bord: "#041731", tegn(ctx, t) {
      const u = (t + 3) % 8;
      rund(ctx, 44, 84, 224, 236, 14, "#041731");
      for (let i = 0; i < 3; i++) cirkel(ctx, 66 + i * 16, 104, 4.5, ["#7fc4ff", "#4c82bd", "#2f5b8c"][i]);
      const kode = [[0, [44, 74]], [0, [44, 52]], [0, [30, 62, 24]], [1, [52, 40]], [1, [30, 84]], [2, [66, 34]], [1, [58, 48]]];
      let rest = Math.max(0, u - .2) * 330 * (1 - mellem(u, 7.6, 8));
      kode.forEach(([ind, ord], r) => { let x = 64 + ind * 20; ord.forEach((b, i) => { const l = Math.min(b, rest); rest = Math.max(0, rest - b); if (l > 3) rund(ctx, x, 128 + r * 26, l, 11, 5.5, ["#7fc4ff", "#f3f1f7", "#ec8fe0"][(r + i) % 3]); x += b + 9; }); });
      const lag = [[566, 3], [640, 4], [714, 2]].map(([x, n]) => Array.from({ length: n }, (_, i) => [x, 196 + (i - (n - 1) / 2) * 62]));
      const puls = ((t * .7) % 1) * 2.6 - .2;
      lag.slice(0, 2).forEach((fra, k) => fra.forEach((a, i) => lag[k + 1].forEach((b, j) => {
        linje(ctx, "rgb(150 205 255 / .28)", 2, a, b);
        const p = puls - k;
        if (p > 0 && p < 1 && spredt(i * 5 + j * 3 + k + Math.floor(t * .7)) > .45) cirkel(ctx, mix(a[0], b[0], p), mix(a[1], b[1], p), 4.5, "#fff");
      })));
      lag.forEach((l, k) => l.forEach(([x, y]) => { const a = Math.max(0, 1 - Math.abs(puls - k) * 2); cirkel(ctx, x, y, 17 + 3 * a, "#0b3f7c"); cirkel(ctx, x, y, 12 + 3 * a, a > .1 ? "#fff" : "#7fc4ff"); }));
      person(ctx, t, { toej: "#2b86dd", aerme: "#2478c9", haender: [[300, 390], [500, 390]],
        krave: (c) => { c.strokeStyle = "#1c62a8"; c.lineWidth = 16; c.lineCap = "round"; c.beginPath(); c.moveTo(-40, 272); c.quadraticCurveTo(0, 318, 40, 272); c.stroke(); linje(c, LYS, 4, [-14, 298], [-14, 338]); linje(c, LYS, 4, [14, 298], [14, 332]); } });
      baerbar(ctx);
    } },
  ];

  // Tegner scene nr. i et lærred på w x h. Bordet når helt ud til kanterne
  const tegnScene = (ctx, w, h, nr, t, dybde = 540) => {
    const { bund, lys, bord, tegn } = scener[nr], s = Math.min(w / 800, h / dybde), y0 = h - dybde * s;
    ctx.fillStyle = bund;
    ctx.fillRect(0, 0, w, h);
    lysplet(ctx, w, h, w / 2, y0 + 250 * s, 560 * s, lys);
    ctx.fillStyle = bord;
    ctx.fillRect(0, y0 + BORD * s, w, h);
    ctx.save();
    ctx.translate((w - 800 * s) / 2, y0);
    ctx.scale(s, s);
    tegn(ctx, t);
    ctx.restore();
    // Bordets forkant dækker det, der er under bordpladen
    ctx.fillStyle = bord;
    ctx.fillRect(0, y0 + (BORD + 4) * s, w, h);
    ctx.fillStyle = "rgb(255 255 255 / .22)";
    ctx.fillRect(0, y0 + (BORD + 2) * s, w, Math.max(1.5, 3 * s));
  };

  /* Scenen spiller nogle sekunder, når trinnet bliver aktivt, og falder så til ro ligesom omslagene */
  const SPIL = 7, HVILE = 1.9;
  // Samme betingelse som i style.css: her står tegning, tidslinje og tekst fast sammen
  const lille = matchMedia("(max-width: 860px), (max-height: 520px)");
  const spiller = (canvas) => {
    let flade = tilpas(canvas), nr = 0, foer = -1, skift = 1, retning = 1, t = HVILE, tFoer = t, tilbage = roligt ? 0 : SPIL, fart = 1, synlig = false, koerer = false, sidst = 0;
    const tegn = () => {
      const { ctx, w, h } = flade;
      if (!w) return;
      const dybde = lille.matches ? 470 : 540;
      const midtvejs = foer >= 0 && skift < 1;
      tegnScene(ctx, w, h, midtvejs ? foer : nr, midtvejs ? tFoer : t, dybde);
      if (!midtvejs) return;
      // Den nye scene skubbes ind over den gamle, så kun tøjet og tingene skifter
      const p = glid(skift), x = retning > 0 ? w * (1 - p) : w * p;
      ctx.save();
      ctx.beginPath(); ctx.rect(retning > 0 ? x : 0, 0, retning > 0 ? w - x : x, h); ctx.clip();
      tegnScene(ctx, w, h, nr, t, dybde);
      ctx.restore();
      ctx.fillStyle = `rgb(255 255 255 / ${.7 * Math.sin(p * Math.PI)})`;
      ctx.fillRect(x - 1, 0, 2, h);
    };
    const billede = (nu) => {
      const dt = Math.min(.05, Math.max(0, nu - sidst) / 1000);
      sidst = nu;
      tilbage -= dt;
      fart += ((tilbage > 0 ? 1 : 0) - fart) * Math.min(1, dt * 4);
      t += dt * fart;
      skift = Math.min(1, skift + dt / .55);
      tegn();
      koerer = synlig && (tilbage > 0 || fart > .01 || skift < 1);
      if (koerer) requestAnimationFrame(billede);
    };
    const start = () => { if (!roligt && !koerer && synlig) { koerer = true; sidst = performance.now(); requestAnimationFrame(billede); } };
    new ResizeObserver(() => { flade = tilpas(canvas); tegn(); }).observe(canvas);
    new IntersectionObserver(([e]) => { synlig = e.isIntersecting; if (synlig && tilbage > 0) fart = 1; start(); }, { threshold: .3 }).observe(canvas);
    document.fonts?.ready.then(tegn);
    return (ny) => {
      if (ny === nr) return;
      if (skift >= 1) { foer = nr; tFoer = t; }
      t = HVILE;
      retning = ny > nr ? 1 : -1;
      nr = ny;
      skift = roligt ? 1 : 0;
      tilbage = roligt ? 0 : SPIL;
      fart = 1;
      tegn();
      start();
    };
  };

  const vej = document.querySelector(".vej"), fast = vej.querySelector(".vej-fast"), titel = vej.querySelector("h2"), trin = [...vej.querySelectorAll(".trin")], tal = vej.querySelector(".aarstal");
  const visScene = spiller(vej.querySelector("canvas"));

  /* Tidslinjen: hver bjælke går fra det ene årstal til det andet, og stregen er i dag */
  const START = 2018, SLUT = 2029, nu = new Date(), idag = Math.min(SLUT, nu.getFullYear() + (nu - new Date(nu.getFullYear(), 0, 1)) / 31557600000);
  const plads = (aar) => (aar - START) / (SLUT - START) * 100;
  const bjaelker = [...document.querySelectorAll(".tidslinje [data-fra]")];
  bjaelker.forEach((b) => {
    const fra = +b.dataset.fra, til = +b.dataset.til || idag;
    b.style.left = `${plads(fra)}%`;
    b.style.width = `${plads(til) - plads(fra)}%`;
    b.style.setProperty("--naaet", `${Math.min(100, (idag - fra) / (til - fra) * 100)}%`);
  });
  document.querySelectorAll(".tidslinje [data-ved]").forEach((a) => { a.style.left = `${plads(+a.dataset.ved || idag)}%`; });

  /* Årstallet tæller, mens man ruller gennem trinene */
  let vist = START, maal = START, ur = 0, aktiv = -1;
  const taelTil = (aar) => {
    maal = aar;
    clearInterval(ur);
    if (roligt) { vist = aar; tal.textContent = aar; return; }
    ur = setInterval(() => {
      if (vist === maal) return clearInterval(ur);
      vist += Math.sign(maal - vist);
      tal.textContent = vist;
    }, 90);
  };
  // På pc vælges det trin, der er tættest på skærmens midte
  const midterst = () => {
    const midt = innerHeight * .5;
    const afstand = (li) => { const r = li.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - midt); };
    return trin.reduce((a, b, i) => (afstand(b) < afstand(trin[a]) ? i : a), 0);
  };
  // På mobil står det hele stille, og trinnet findes ud fra, hvor langt man har rullet imens
  const rullet = () => {
    const v = vej.getBoundingClientRect(), f = fast.getBoundingClientRect(), h = titel.getBoundingClientRect(), top = parseFloat(getComputedStyle(vej).paddingTop);
    const sted = Math.min(1, Math.max(0, (f.top - v.top - top) / (v.height - top - f.height))) * (trin.length - 1);
    if (!roligt) trin.forEach((li, i) => { li.style.translate = `0 ${Math.max(-1, Math.min(1, i - sted)) * 24}px`; });
    titel.style.opacity = Math.min(1, Math.max(0, (h.bottom - 54) / h.height));
    return Math.round(sted);
  };
  const opdater = () => {
    const her = lille.matches ? rullet() : midterst();
    if (her === aktiv) return;
    aktiv = her;
    trin.forEach((li, i) => li.classList.toggle("her", i === her));
    bjaelker.forEach((b) => b.classList.toggle("her", +b.dataset.trin === her));
    visScene(her);
    if (+trin[her].dataset.aar !== maal) taelTil(+trin[her].dataset.aar);
  };
  vej.classList.add("levende");
  addEventListener("scroll", opdater, { passive: true });
  addEventListener("resize", opdater);
  lille.addEventListener("change", () => { trin.forEach((li) => { li.style.translate = ""; }); titel.style.opacity = ""; opdater(); });
  opdater();
}
