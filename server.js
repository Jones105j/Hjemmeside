/* ── AI-serveren: små figurer, som går igen i alle tegningerne ── */
const LYS = "#f3f1f7", SVAR = "#9be7f5";

// Bærbar computer med midten af skærmen i (x, y) og bredden b
const tegnComputer = (ctx, x, y, b, farve = LYS) => {
  ctx.strokeStyle = ctx.fillStyle = farve;
  ctx.lineWidth = Math.max(1.6, b * .035);
  ctx.beginPath(); ctx.roundRect(x - b * .38, y - b * .28, b * .76, b * .5, b * .05); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x - b * .5, y + b * .25, b, b * .07, b * .035); ctx.fill();
};
const skriv = (ctx, tekst, x, y, px, farve = LYS, just = "center", vaegt = 400) => {
  ctx.font = `${vaegt} ${px}px "Host Grotesk", Arial, sans-serif`;
  ctx.fillStyle = farve;
  ctx.textAlign = just;
  ctx.textBaseline = "middle";
  ctx.fillText(tekst, x, y);
};
const boksen = (ctx, x, y, b, h, a = .6) => {
  ctx.strokeStyle = `rgb(214 244 250 / ${a})`;
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.roundRect(x - b / 2, y - h / 2, b, h, 12); ctx.stroke();
  ctx.setLineDash([]);
};
const lille = (w) => Math.max(13, Math.min(17, w * .026));

/* ── Problemet: først går det fint, så kommer der for meget på én gang ── */
{
  const figur = document.querySelector("#pres"), trin = markerTrin(figur), RUNDE = 10.4;
  const bunke = Array.from({ length: 34 }, (_, i) => ({ fra: i % 3, start: 3 + i * .085, galt: spredt(i) > .62, slags: spredt(i + 9) > .5 ? "besked" : "billede", y: spredt(i + 20) - .5, stop: spredt(i + 31) }));
  afspil(figur, (tid, { ctx, w, h }) => {
    const t = tid % RUNDE, ned = mellem(t, 6.6, 6.9), pres = mellem(t, 3.6, 6.4);
    trin(t < 2.9 ? 0 : t < 6.6 ? 1 : 2);
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = mellem(t, 0, .3) * (1 - mellem(t, RUNDE - .4, RUNDE));
    const grund = ctx.globalAlpha, midt = h * .5, C = Math.min(w * .17, h * .3), s = Math.min(w * .062, h * .1), sx = w * .82, H = h * .62, B = Math.min(w * .22, H * .9), kant = sx - B * .62;
    const steder = [midt, h * .17, h * .83], cx = w * .11;
    steder.forEach((y, i) => { ctx.globalAlpha = grund * (i ? mellem(t, 2.6, 3) : 1); tegnComputer(ctx, cx, y, C); });
    ctx.globalAlpha = grund;

    const ryst = (mellem(t, 5.6, 6.5) - mellem(t, 6.9, 7.1)) * 2.6 * Math.sin(t * 60);
    const glimt = mellem(t, 1.1, 1.3) * (1 - mellem(t, 1.6, 2.1));
    tegnStak(ctx, sx + ryst, midt, B, H, 5, (i) => (ned ? .02 : Math.max(glimt, pres * (4 - i < pres * 5 ? 1 : .1), .2)), ned || pres > .75 ? "255 143 138" : "214 244 250");

    if (t < 2.7) {
      if (t < 1.2) tegnPakke(ctx, mix(cx + C * .7, sx - B * .3, mellem(t, .2, 1.2)), midt - s, s, "besked");
      if (t > 1.6) tegnPakke(ctx, mix(sx - B * .6, cx + C * .7, mellem(t, 1.6, 2.6)), midt + s, s, "besked", SVAR);
    }
    for (const p of bunke) {
      const u = t - p.start;
      if (u < 0) continue;
      const frem = mellem(u, 0, 1), fald = Math.max(0, t - 6.7 - p.stop * .3);
      const x = mix(cx + C * .6, kant - s * (.6 + p.stop * 4.4), frem) + pres * 1.4 * Math.sin(t * 31 + p.stop * 40), y = mix(steder[p.fra], midt + p.y * H * 1.05, frem) + fald * fald * h * 1.4;
      ctx.globalAlpha = grund * mellem(u, 0, .2) * (1 - mellem(fald, .5, .9));
      tegnPakke(ctx, x, y, s, p.galt && p.slags === "billede" ? "oedelagt" : p.slags, p.galt ? AFVIST : LYS);
    }
    ctx.globalAlpha = grund * ned;
    if (ned) {
      kryds(ctx, sx, midt, B * .2, "#fff", Math.max(4, B * .05));
      maerkat(ctx, w, "Intet svar", w * .45, midt, ned * grund);
    }
    ctx.globalAlpha = 1;
  }, 5.8);
}

/* ── Løsningen: pakken bygges i lag (tabel 1.3 i rapporten), ændres øverst og flyttes ── */
{
  const figur = document.querySelector("#lag"), trin = markerTrin(figur), RUNDE = 13;
  // Nederst først, i samme rækkefølge som de bliver bygget
  const lag = ["Python", "Biblioteker", "Billedmodel", "Sprogmodel", "Vores kode"];
  const farver = ["#1f5f73", "#277489", "#3190a5", "#5cb6c8", "#f3f1f7"];
  const plade = (ctx, x, y, b, h, i, tekst, a = 1) => {
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.fillStyle = farver[i];
    ctx.beginPath(); ctx.roundRect(x - b / 2, y - h / 2, b, h, h * .2); ctx.fill();
    if (tekst) skriv(ctx, tekst, x, y + 1, Math.min(18, h * .5, b * .1), i > 2 ? "#04202a" : "#fff", "center", 500);
    ctx.restore();
  };
  const pakke = (ctx, x, y, b, h, tekst) => { const H = h * 5.75; boksen(ctx, x, y, b * 1.16, H + h * .5); lag.forEach((navn, i) => plade(ctx, x, y + H / 2 - h * (.5 + i * 1.15), b, h, i, tekst && (i < 4 ? navn : "Ny kode"))); };

  afspil(figur, (tid, { ctx, w, h }) => {
    const t = tid % RUNDE, flyt = mellem(t, 8, 8.8);
    trin(t < 4 ? 0 : t < 7.9 ? 1 : 2);
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = mellem(t, 0, .3) * (1 - mellem(t, RUNDE - .4, RUNDE));
    const B = Math.min(w * .56, 380), L = Math.min(h * .128, 54), H = L * 5.75, midt = h * .5, plads = (i) => midt + H / 2 - L * (.5 + i * 1.15);

    if (flyt < 1) {
      // Stablen bygges, og senere skiftes koden ud
      const k = 1 - .42 * flyt, x = mix(w * .5, w * .25, flyt);
      ctx.save();
      ctx.translate(x, mix(midt, h * .4, flyt));
      ctx.scale(k, k);
      ctx.translate(0, -midt);
      boksen(ctx, 0, midt, B * 1.16, H + L * .5, .6 * mellem(t, 0, .5));
      const genbrug = mellem(t, 4.4, 4.8) * (1 - mellem(t, 7.2, 7.7));
      lag.forEach((navn, i) => {
        const ned = mellem(t, .3 + i * .62, .85 + i * .62), ud = i === 4 ? mellem(t, 4.5, 5.2) : 0;
        if (ned) plade(ctx, ud * B * .8, plads(i) - (1 - ned) * h * .4, B, L, i, navn, ned * (1 - ud) * (i < 4 ? 1 - .55 * genbrug : 1));
      });
      const ny = mellem(t, 5.5, 6.1);
      if (ny) plade(ctx, 0, plads(4) - (1 - ny) * h * .4, B, L, 4, "Ny kode", ny);
      ctx.restore();
    } else {
      const kopi = mellem(t, 9, 10.2), k = .58, b = B * k, l = L * k, y = h * .4, xa = w * .25, xb = w * .75, tekst = b * .1 > 11;
      pakke(ctx, xa, y, b, l, tekst);
      ctx.save();
      ctx.globalAlpha *= kopi ? 1 : 0;
      pakke(ctx, mix(xa, xb, kopi), y - Math.sin(kopi * Math.PI) * h * .06, b, l, tekst);
      ctx.restore();
      const px = lille(w), C = Math.min(w * .2, h * .22);
      for (const [x, navn, a] of [[xa, "Vores computer", mellem(t, 8.8, 9.2)], [xb, "En anden computer", mellem(t, 8.8, 9.2)]]) {
        ctx.save();
        ctx.globalAlpha *= a;
        ctx.fillStyle = "rgb(255 255 255 / .55)";
        ctx.beginPath(); ctx.roundRect(x - C, y + l * 3.55, C * 2, 5, 2.5); ctx.fill();
        skriv(ctx, navn, x, y + l * 3.55 + 26, px, LYS);
        ctx.restore();
      }
      const koer = mellem(t, 10.3, 10.7);
      if (koer) { ctx.save(); ctx.globalAlpha *= koer; for (const x of [xa, xb]) skriv(ctx, "Kører", x, y + l * 3.55 + 26 + px * 1.55, px, SVAR, "center", 500); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
  }, 11.4);
}

/* ── Prøv serveren: seks af de otte test fra rapporten (tabel 1.4) ── */
{
  const figur = document.querySelector("#proev"), canvas = figur.querySelector("canvas"), knapper = [...figur.querySelectorAll("[data-test]")], svar = figur.querySelector("#svar");
  // stop: den kontrol, der afviser. 0 er nøglen, 1 er antallet, 2 er indholdet
  const test = {
    hest: { slags: "billede", kode: 200, tekst: "Billedmodellen genkender en fuks, en rødbrun hest, med en sikkerhed på 99,2 %." },
    spoerg: { slags: "besked", kode: 200, tekst: "»Det største dyr i verden er blåhvalen.« Testen viser, at modellen svarer. Den kontrollerer ikke, om svaret er korrekt." },
    oedelagt: { slags: "oedelagt", kode: 400, stop: 2, tekst: "Serveren kan ikke læse billedfilen og afviser den, før modellen modtager den." },
    tom: { slags: "tom", kode: 422, stop: 2, tekst: "Forespørgslen skal indeholde mindst én besked." },
    noegle: { slags: "billede", kode: 401, stop: 0, tekst: "Serveren afviser forespørgslen, fordi API-nøglen er ugyldig." },
    seks: { slags: "billede", kode: 429, stop: 1, antal: 6, tekst: "Serveren godkender de første fem forespørgsler og afviser den sjette, fordi grænsen på fem inden for 60 sekunder er nået." },
  };
  const NAVNE = ["Nøgle", "Antal", "Indhold"];
  let flade = tilpas(canvas), valgt = test.hest, t = roligt ? 99 : 0, sidst = 0, koerer = false, vist = false;
  // Kontrollerne passeres til de her tider efter afsendelsen
  const VED = [.75, 1.25, 1.75], FREMME = 2.35, SVARTID = 2.9, HJEMME = 3.8, MELLEM = .34;
  const slutVed = () => (valgt.stop === undefined ? HJEMME : VED[valgt.stop] + .9 + ((valgt.antal ?? 1) - 1) * MELLEM);

  const tegn = () => {
    const { ctx, w, h } = flade, midt = h * .46, px = lille(w), C = Math.min(w * .15, h * .34), s = Math.min(w * .066, h * .13);
    const cx = w * .1, sx = w * .87, H = h * .62, B = Math.min(w * .19, H * .85), porte = [.33, .485, .64].map((x) => x * w), fra = cx + C * .72;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgb(255 255 255 / .16)";
    ctx.fillRect(fra, midt - .75, sx - B * .62 - fra, 1.5);
    tegnComputer(ctx, cx, midt, C);
    const antal = valgt.antal ?? 1, godt = valgt.stop === undefined;
    const arbejder = godt || antal > 1 ? mellem(t, FREMME, FREMME + .2) * (1 - mellem(t, godt ? HJEMME : 4, godt ? HJEMME + .6 : 4.6)) : 0;
    boksen(ctx, sx, midt, B * 1.24, H * 1.12);
    tegnStak(ctx, sx, midt, B, H, 5, () => Math.max(.2, arbejder));

    porte.forEach((x, i) => {
      const naaet = t > VED[i] + (valgt.stop === i ? (antal - 1) * MELLEM : 0), nej = naaet && valgt.stop === i, ja = !nej && t > VED[i] && (valgt.stop === undefined || i < valgt.stop || antal > 1);
      const farve = nej ? AFVIST : ja ? SVAR : "rgb(255 255 255 / .4)";
      ctx.fillStyle = farve;
      for (const top of [midt - H * .5, midt + s * .85]) { ctx.beginPath(); ctx.roundRect(x - 2.5, top, 5, H * .5 - s * .85, 2.5); ctx.fill(); }
      skriv(ctx, NAVNE[i], x, midt + H * .5 + px * 1.3, px, nej ? AFVIST : LYS);
      if (antal > 1 && i === 1) skriv(ctx, `${Math.min(5, Math.max(0, Math.floor((t - VED[1]) / MELLEM) + 1))} af 5`, x, midt - H * .5 - px, px, nej ? AFVIST : LYS, "center", 500);
    });

    for (let i = 0; i < antal; i++) {
      const u = t - i * MELLEM, afvist = !godt && (antal === 1 || i === 5);
      if (u < 0) continue;
      const stop = afvist ? porte[valgt.stop] - s * .8 : 0;
      // Farten er den samme mellem kontrollerne, så porten åbner, når pakken er der
      const punkter = [[0, fra], [VED[0], porte[0]], [VED[1], porte[1]], [VED[2], porte[2]], [FREMME, sx - B * .3]];
      const j = Math.max(0, punkter.findIndex(([v]) => v > u) - 1), slut = u >= FREMME;
      let x = slut ? sx - B * .3 : mix(punkter[j][1], punkter[j + 1][1], (u - punkter[j][0]) / (punkter[j + 1][0] - punkter[j][0]));
      if (afvist && x > stop) x = stop;
      const nej = afvist ? mellem(u, VED[valgt.stop] - .05, VED[valgt.stop] + .1) : 0;
      if (nej) x -= mellem(u, VED[valgt.stop] + .1, VED[valgt.stop] + .5) * s * .5;
      ctx.globalAlpha = afvist ? 1 : 1 - mellem(u, FREMME - .3, FREMME);
      tegnPakke(ctx, x, midt, s, valgt.slags, nej ? AFVIST : LYS);
      if (nej) kryds(ctx, x + s * .5, midt - s * .5, s * .14, "#fff", s * .09);
    }
    ctx.globalAlpha = 1;
    if (godt && t > SVARTID) tegnPakke(ctx, mix(sx - B * .8, fra + s * .4, mellem(t, SVARTID, HJEMME)), midt, s, "besked", SVAR);
  };
  const vis = () => {
    if (vist || t < slutVed() - .35) return;
    vist = true;
    svar.innerHTML = `<b>${valgt.kode < 300 ? "Svar" : "Afvist"} (${valgt.kode})</b> `;
    svar.append(valgt.tekst);
  };
  const billede = (nu) => {
    t += Math.min(.05, Math.max(0, nu - sidst) / 1000);
    sidst = nu;
    tegn();
    vis();
    koerer = t < slutVed() + 1;
    if (koerer) requestAnimationFrame(billede);
  };
  const start = () => {
    vist = false;
    svar.textContent = "";
    if (roligt) { t = 99; tegn(); vis(); return; }
    t = 0;
    if (!koerer) { koerer = true; sidst = performance.now(); requestAnimationFrame(billede); }
  };
  knapper.forEach((k) => k.addEventListener("click", () => {
    valgt = test[k.dataset.test];
    knapper.forEach((x) => x.setAttribute("aria-pressed", x === k));
    start();
  }));
  new ResizeObserver(() => { flade = tilpas(canvas); tegn(); }).observe(canvas);
  document.fonts?.ready.then(tegn);
  if (roligt) start();
  else new IntersectionObserver(([e], set) => { if (e.isIntersecting) { set.disconnect(); if (valgt === test.hest && !vist) start(); } }, { threshold: .6 }).observe(canvas);
}

/* ── Fast eller glidende minut: de samme ti forespørgsler, to måder at tælle på ── */
{
  const figur = document.querySelector("#minut"), RUNDE = 9.6;
  const tider = [45, 48, 51, 54, 57, 62, 65, 68, 71, 74];
  afspil(figur, (tid, { ctx, w, h }) => {
    const t = tid % RUNDE, nu = Math.min(120, Math.max(0, (t - .3) * 17)), px = lille(w), x = (sek) => 2 + sek / 120 * (w - 4), r = Math.min(7.5, w * .0105 + .5);
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = mellem(t, 0, .3) * (1 - mellem(t, RUNDE - .4, RUNDE));
    [["Fast interval", h * .265, false], ["Glidende interval", h * .765, true]].forEach(([navn, y, glider]) => {
      const op = h * .115;
      skriv(ctx, navn, 0, y - op - px * 1.5, px * 1.12, LYS, "left", 500);
      // Vinduet, der tælles i
      const a = glider ? Math.max(0, nu - 60) : nu < 60 ? 0 : 60, b = glider ? nu : a + 60;
      ctx.fillStyle = "rgb(155 231 245 / .16)";
      ctx.beginPath(); ctx.roundRect(x(a), y - op, Math.max(0, x(b) - x(a)), op * 2, 8); ctx.fill();
      ctx.strokeStyle = "rgb(155 231 245 / .6)"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "rgb(255 255 255 / .3)";
      ctx.fillRect(0, y - .75, w, 1.5);
      let talt = 0, sluppet = 0;
      const ja = [];
      tider.forEach((sek) => {
        if (sek > nu) return;
        const i = glider ? ja.filter((v) => v > sek - 60).length : ja.filter((v) => Math.floor(v / 60) === Math.floor(sek / 60)).length;
        if (i < 5) {
          ja.push(sek);
          sluppet++;
          ctx.fillStyle = SVAR;
          ctx.beginPath(); ctx.arc(x(sek), y, r * (1 + .8 * (1 - mellem(nu - sek, 0, 4))), 0, 7); ctx.fill();
        } else kryds(ctx, x(sek), y, r * .8, AFVIST, r * .5);
      });
      talt = ja.filter((v) => v >= a && v <= b).length;
      skriv(ctx, `${talt} af 5 brugt`, w, y - op - px * 1.5, px, talt === 5 ? AFVIST : "#b4b3c9", "right");
      const slut = mellem(nu, 78, 86);
      if (slut) { ctx.save(); ctx.globalAlpha *= slut; skriv(ctx, glider ? "Fem får svar, fem bliver afvist" : "Alle ti godkendes", 0, y + op + px * 1.4, px, glider ? LYS : AFVIST, "left"); ctx.restore(); }
      ctx.fillStyle = "#fff";
      ctx.fillRect(x(nu) - 1, y - op - 4, 2, op * 2 + 8);
    });
    ctx.globalAlpha = 1;
  }, 7.8);
}
