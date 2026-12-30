/* ── Golf: scenen er et videoklip på 1920 x 1080, filmet bag spilleren ── */

// Bolden set fra kameraet, når den er nået andelen s af turen. Giver [x, y, radius]
const boldVed = (s) => {
  const z = 4 + 196 * s, hoejde = 108 * s * (1 - s), side = .72 + (z - 4) * .09 + 42 * s * (1 - s);
  return [960 + 1000 * side / z, 470 - 1000 * (hoejde - 1.6) / z, Math.max(3.4, 44 / z)];
};
// Tiden siden slaget i sekunder. Bolden er i luften i FLUGT sekunder
const FLUGT = 3;
const turVed = (t) => Math.min(1, Math.max(0, t / FLUGT)) ** 1.3;

// Hvide bolde på banen og i kurven, som modellen kan forveksle med den rigtige
const ANDRE = Array.from({ length: 26 }, (_, i) => { const d = spredt(i + 3); return [240 + 1500 * spredt(i + 40), 505 + 250 * d * d, 2.4 + 3.4 * d * d]; });
const KURV = Array.from({ length: 9 }, (_, i) => [1322 + (i % 5) * 21 + (i > 4 ? 10 : 0), i > 4 ? 860 : 876, 11]);

// Sætter lærredet op, så klippet fylder det ud med bolden i syne. zoom og (cx, cy) bruges til nærbilleder
const klip = (ctx, w, h, zoom = 1, cx = 1060, cy = 540) => {
  const s = Math.max(w / 1920, h / 1080) * zoom;
  const x = Math.min(1920 - w / 2 / s, Math.max(w / 2 / s, cx)), y = Math.min(1080 - h / 2 / s, Math.max(h / 2 / s, cy));
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (w / 2 - x * s), dpr * (h / 2 - y * s));
  return s;
};

function tegnBane(ctx, t) {
  let g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, "#090f2c");
  g.addColorStop(1, "#22366f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1920, 472);
  ctx.fillStyle = "#0b1a26";
  ctx.beginPath(); ctx.moveTo(0, 480);
  for (let i = 0; i <= 80; i++) ctx.lineTo(i * 24, 440 - 26 * spredt(i) - 22 * Math.sin(i * .21) ** 2);
  ctx.lineTo(1920, 480); ctx.fill();
  g = ctx.createLinearGradient(0, 470, 0, 830);
  g.addColorStop(0, "#3f9a63");
  g.addColorStop(1, "#1d5a3c");
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, 1920, 400);
  ctx.fillStyle = "rgb(255 255 255 / .07)";
  for (const [x, y, r] of [[1010, 512, 130], [600, 560, 190], [1500, 590, 220]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * .13, 0, 0, 7); ctx.fill(); }
  // Træerne til venstre og båsen, der slås fra
  ctx.fillStyle = "#0b1f1c";
  ctx.beginPath(); ctx.moveTo(0, 0);
  for (let i = 0; i <= 24; i++) ctx.lineTo(430 - i * 7 + 46 * spredt(i + 7), i * 26);
  ctx.lineTo(0, 640); ctx.fill();
  ctx.fillStyle = "#232b47";
  ctx.beginPath(); ctx.moveTo(420, 800); ctx.lineTo(1560, 800); ctx.lineTo(1920, 1080); ctx.lineTo(0, 1080); ctx.fill();
  ctx.fillStyle = "#151b33";
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(420, 700); ctx.lineTo(420, 800); ctx.lineTo(0, 1080); ctx.moveTo(1920, 560); ctx.lineTo(1560, 700); ctx.lineTo(1560, 800); ctx.lineTo(1920, 1080); ctx.fill();
  ctx.fillStyle = "#2a7d52";
  ctx.beginPath(); ctx.moveTo(740, 838); ctx.lineTo(1230, 838); ctx.lineTo(1290, 950); ctx.lineTo(690, 950); ctx.fill();

  ctx.fillStyle = "#e9efe9";
  for (const [x, y, r] of [...ANDRE, ...KURV]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#1c9a5b";
  ctx.beginPath(); ctx.moveTo(1300, 876); ctx.lineTo(1430, 876); ctx.lineTo(1414, 960); ctx.lineTo(1316, 960); ctx.fill();

  const [arm, klub] = sving(t, [1.2, .72], [-1.3, -2.9], [-1.9, -.7]);
  tegnGolfer(ctx, 880, 905, 560, arm, klub, mix(262, 190, mellem(1.2 - arm, 0, 2)), ["#e6e8f6", "#7c87b4", "#a3acd2"], .12);
}
const tegnBold = (ctx, [x, y, r], mindst = 0) => { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, Math.max(r, mindst), 0, 7); ctx.fill(); };
const ring = (ctx, x, y, r, farve, tyk) => { ctx.strokeStyle = farve; ctx.lineWidth = tyk; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); };
const faerdig = (ctx) => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; };

/* ── Slaget to gange: først som på videoen, så med banen tegnet op ── */
{
  const figur = document.querySelector("#slag"), trin = markerTrin(figur), RUNDE = 11.4, IGEN = 5.2;
  afspil(figur, (tid, { ctx, w, h }) => {
    const t = tid % RUNDE, anden = t >= IGEN, siden = t - (anden ? IGEN + 1.3 : 1.4), s = turVed(siden);
    trin(anden ? 2 : siden < .25 ? 0 : 1);
    klip(ctx, w, h);
    const px = 1 / Math.max(w / 1920, h / 1080);
    tegnBane(ctx, siden);
    if (anden && s > 0) {
      ctx.lineCap = ctx.lineJoin = "round";
      for (const [tyk, a] of [[11, .16], [6, .32], [2.6, 1]]) {
        ctx.strokeStyle = `rgb(${SPOR} / ${a})`;
        ctx.lineWidth = tyk * px;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) ctx.lineTo(...boldVed(s * i / 120).slice(0, 2));
        ctx.stroke();
      }
      const [x, y] = boldVed(s);
      ring(ctx, x, y, 11 * px, "#fff", 2 * px);
    }
    tegnBold(ctx, boldVed(s));
    faerdig(ctx);
    // Sort mellem de to gennemspilninger
    const moerk = Math.max(mellem(t, IGEN - .35, IGEN) * (t < IGEN), 1 - mellem(t, IGEN, IGEN + .35) - (t < IGEN), mellem(t, RUNDE - .35, RUNDE), 1 - mellem(t, 0, .3));
    ctx.fillStyle = `rgb(15 16 26 / ${Math.max(0, moerk)})`;
    ctx.fillRect(0, 0, w, h);
  }, 9.4);
}

/* ── Hvert felt får en score, og det bedste område bliver til et punkt ── */
{
  const figur = document.querySelector("#score"), trin = markerTrin(figur), RUNDE = 8.6, FELT = 40, steder = [.5, .07, .8];
  afspil(figur, (tid, { ctx, w, h }) => {
    const t = tid % RUNDE, bold = boldVed(steder[Math.floor(tid / RUNDE) % steder.length]), [bx, by] = bold;
    trin(t < 1.7 ? 0 : t < 5 ? 1 : 2);
    const s = klip(ctx, w, h);
    tegnBane(ctx, 9);
    tegnBold(ctx, bold, 5);
    const gitter = mellem(t, 1.5, 2), front = mix(-100, 2220, mellem(t, 1.7, 3.8)), sikker = mellem(t, 4.2, 5.2);
    ctx.fillStyle = `rgb(5 8 22 / ${.62 * gitter})`;
    ctx.fillRect(0, 0, 1920, 1080);
    const kilder = [[bx, by, 1], [1364, 868, .5 * (1 - sikker)], [640, 520, .26 * (1 - sikker)], [1430, 560, .3 * (1 - sikker)], [880, 440, .2 * (1 - sikker)], [380, 610, .16 * (1 - sikker)]];
    for (let r = 0; r < 27; r++) for (let k = 0; k < 48; k++) {
      const x = (k + .5) * FELT, y = (r + .5) * FELT;
      if (x > front) continue;
      let score = .05 * spredt(r * 48 + k) * (1 - sikker);
      for (const [kx, ky, styrke] of kilder) score += styrke * Math.exp(-((x - kx) ** 2 + (y - ky) ** 2) / (2 * mix(46, 26, sikker) ** 2));
      const ny = 1 - Math.min(1, (front - x) / 260);
      ctx.fillStyle = `rgb(${SPOR} / ${Math.min(.95, score + .3 * ny)})`;
      ctx.fillRect(x - FELT / 2 + 2, y - FELT / 2 + 2, FELT - 4, FELT - 4);
    }
    const punkt = mellem(t, 5, 5.5);
    if (punkt) {
      ctx.globalAlpha = punkt;
      ctx.strokeStyle = "rgb(255 255 255 / .75)";
      ctx.lineWidth = 1.5 / s;
      ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(bx - 34, by); ctx.moveTo(bx, by + 34); ctx.lineTo(bx, 1080); ctx.stroke();
      ring(ctx, bx, by, mix(80, 34, punkt), "#fff", 2.5 / s);
      ctx.globalAlpha = 1;
    }
    const m = ctx.getTransform();
    faerdig(ctx);
    maerkat(ctx, w, "Her er bolden", (bx * m.a + m.e) / dpr + w * .16, (by * m.d + m.f) / dpr, mellem(t, 5.4, 5.8));
    ctx.fillStyle = `rgb(15 16 26 / ${Math.max(1 - mellem(t, 0, .3), mellem(t, RUNDE - .35, RUNDE))})`;
    ctx.fillRect(0, 0, w, h);
  }, 7);
}

/* ── De fem modeller: cirklen er deres gennemsnitlige fejl (tabel 1.5 i rapporten) ── */
{
  const figur = document.querySelector("#fejl"), canvas = figur.querySelector("canvas"), knapper = [...figur.querySelectorAll("[data-model]")];
  const modeller = [
    { fejl: 158.8, taet: 8.9, om: "Vi trænede modellen fra bunden på vores egne billeder." },
    { fejl: 109.2, taet: 22.6, om: "Modellen var i forvejen trænet til at genkende motiver på andre billeder." },
    { fejl: 145.4, taet: 3.1, om: "Vi bevarede flere oplysninger om placeringen i billedet, men afvigelsen steg." },
    { fejl: 17.2, taet: 93.2, om: "Modellen beregner boldens position ud fra de enkelte felters score." },
    { fejl: 3.4, taet: 98.1, om: "Modellen inddrager også et større område omkring bolden i beregningen." },
  ];
  const tal = (x) => x.toFixed(1).replace(".", ",");
  let flade = tilpas(canvas), nr = 0, fra = modeller[0].fejl, r = fra, start = 0, ur = 0, set;
  const bold = boldVed(.5);

  const tegn = () => {
    const { ctx, w, h } = flade;
    const s = klip(ctx, w, h, 2, bold[0], bold[1] + 40);
    tegnBane(ctx, 9);
    ctx.fillStyle = "rgb(255 143 138 / .16)";
    ctx.beginPath(); ctx.arc(bold[0], bold[1], r, 0, 7); ctx.fill();
    ring(ctx, bold[0], bold[1], r, "#fff", 2.5 / s);
    tegnBold(ctx, bold);
    const gx = bold[0] + r * Math.cos(.62), gy = bold[1] + r * Math.sin(.62);
    ctx.fillStyle = AFVIST;
    if (r > 8) { ctx.beginPath(); ctx.arc(gx, gy, 5.5 / s, 0, 7); ctx.fill(); }
    const m = ctx.getTransform(), sk = (x, y) => [(x * m.a + m.e) / dpr, (y * m.d + m.f) / dpr];
    faerdig(ctx);
    const [bx, by] = sk(...bold), [kx, ky] = sk(gx, gy);
    maerkat(ctx, w, r < 10 ? "Bolden og gættet" : "Bolden", bx, by - 30);
    maerkat(ctx, w, "Gættet", kx + 48, ky + 22, mellem(r, 60, 95));
  };
  const glide = (nu) => {
    const p = roligt ? 1 : mellem(nu - start, 0, 700);
    r = mix(fra, modeller[nr].fejl, p);
    tegn();
    if (p < 1) requestAnimationFrame(glide);
  };
  const vaelg = (i) => {
    nr = i;
    fra = r;
    start = performance.now();
    knapper.forEach((k, j) => k.setAttribute("aria-pressed", j === i));
    figur.querySelector("#model-om").textContent = modeller[i].om;
    figur.querySelector("#model-fejl").textContent = `${tal(modeller[i].fejl)} pixels`;
    const linje = figur.querySelector(".maaler p");
    linje.style.setProperty("--v", modeller[i].taet);
    linje.querySelector("b").textContent = `${tal(modeller[i].taet)} %`;
    requestAnimationFrame(glide);
  };
  knapper.forEach((k, i) => k.addEventListener("click", () => {
    clearInterval(ur);
    set?.disconnect();
    figur.querySelector("[aria-live]").setAttribute("aria-live", "polite");
    vaelg(i);
  }));
  new ResizeObserver(() => { flade = tilpas(canvas); tegn(); }).observe(canvas);
  document.fonts?.ready.then(tegn);
  // Første gang man ser figuren, løber den selv de fem modeller igennem
  if (roligt) vaelg(4);
  else {
    set = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      set.disconnect();
      ur = setInterval(() => { vaelg(nr + 1); if (nr === 4) clearInterval(ur); }, 1200);
    }, { threshold: .6 });
    set.observe(canvas);
  }
}

/* ── Model 2 gætter midt i billedet, model 5 følger bolden ── */
{
  const figur = document.querySelector("#midten"), RUNDE = 9.4, SLAG = 3.4;
  // Så langt nede på et billede ligger de to modellers gæt til tiden t
  const gaet = [
    (t) => { const [x, y] = boldVed(turVed(t - SLAG)), p = mellem(t, SLAG, SLAG + .5); return [mix(1050, x, .5 * p) + 26 * Math.sin(t * 5.1) + 12 * Math.sin(t * 11), mix(520, y + 90, .8 * p) + 24 * Math.sin(t * 6.3 + 1)]; },
    (t) => boldVed(turVed(t - SLAG)),
  ];
  afspil(figur, (tid, ...flader) => {
    const t = tid % RUNDE;
    flader.forEach(({ ctx, w, h }, i) => {
      const s = klip(ctx, w, h, 1.1, 1080, 510), farve = i ? `rgb(${SPOR})` : AFVIST;
      tegnBane(ctx, t - SLAG);
      ctx.fillStyle = farve;
      for (let k = 1; k <= 60; k++) {
        const u = t - k * .055;
        if (u < .3) break;
        const [x, y] = gaet[i](u);
        ctx.globalAlpha = .55 * (1 - k / 61);
        ctx.beginPath(); ctx.arc(x, y, 3 / s, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      tegnBold(ctx, boldVed(turVed(t - SLAG)), 3.2 / s);
      const [x, y] = gaet[i](t);
      ring(ctx, x, y, 11 / s, farve, 2.6 / s);
      faerdig(ctx);
      ctx.fillStyle = `rgb(15 16 26 / ${Math.max(1 - mellem(t, 0, .3), mellem(t, RUNDE - .35, RUNDE))})`;
      ctx.fillRect(0, 0, w, h);
    });
  }, 2.4);
}
