/* ── Forsidens studie: de tre projekter udspiller sig rundt om portrættet ──
   Lærredet .bag ligger mellem fotoet og den fritlagte person, så ting kan passere bag hovedet.
   Alt tegnes i fotoets egne mål, 1269 x 1240. Hovedet fylder ca. x 540-920, og ørerne sidder i y 425. */
{
  const hero = document.querySelector(".hero"), foto = hero.querySelector(".foto"), navn = hero.querySelector("h1");
  const laerred = [hero.querySelector(".bag"), hero.querySelector(".foran")];
  const links = [...hero.querySelectorAll(".akter a")], knap = hero.querySelector(".akter button");
  const staaende = matchMedia("(max-width: 820px), (max-aspect-ratio: 11/10)");
  const HOVED = 728, OERE = 425, VENSTRE_SIDE = 530, HOEJRE_SIDE = 932;
  let flader, m;

  // Hvor ligger fotoet, og hvor meget plads er der mellem navnet og hovedet?
  const maal = () => {
    flader = laerred.map(tilpas);
    const f = foto.getBoundingClientRect(), o = hero.getBoundingClientRect();
    const s = Math.max(f.width / 1269, f.height / 1240), x = f.left - o.left + (f.width - 1269 * s) * .78;
    const kant = (px) => (px - x) / s;
    m = { s, x, y: f.top - o.top, hoejre: kant(flader[0].w) - 20 / s, venstre: staaende.matches ? kant(18) : kant(navn.getBoundingClientRect().right - o.left + 24) };
    // På mobil står navnet under ansigtet, og alt skal holde sig over det
    m.staar = staaende.matches;
    m.bund = m.staar ? (navn.getBoundingClientRect().top - o.top - m.y) / s : 1240;
    m.midtV = (m.venstre + VENSTRE_SIDE) / 2;
    m.midtH = (HOEJRE_SIDE + m.hoejre) / 2;
  };

  // Lille skilt med tekst. Er der ikke plads ved siden af ansigtet, bruges den korte tekst
  const skilt = (ctx, tekst, x, y, synlig, fyldt = true, kort = tekst) => {
    if (synlig <= 0) return;
    const skrift = Math.max(13, Math.min(17, 21 * m.s)) / m.s;
    ctx.save();
    ctx.globalAlpha *= synlig;
    ctx.font = `500 ${skrift}px "Host Grotesk", Arial, sans-serif`;
    const bredde = () => ctx.measureText(tekst).width + skrift * 1.7, h = skrift * 2.1;
    if (bredde() > VENSTRE_SIDE - m.venstre) tekst = kort;
    const b = bredde();
    x = Math.min(m.hoejre - b / 2, Math.max(m.venstre + b / 2, x));
    ctx.beginPath();
    ctx.roundRect(x - b / 2, y - h / 2, b, h, h / 2);
    ctx.fillStyle = fyldt ? "#f3f1f7" : "rgb(5 6 15 / .5)";
    ctx.fill();
    if (!fyldt) { ctx.strokeStyle = "rgb(255 255 255 / .6)"; ctx.lineWidth = 1.5 / m.s; ctx.stroke(); }
    ctx.fillStyle = fyldt ? "#05060f" : "#f3f1f7";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tekst, x, y + skrift * .06);
    ctx.restore();
  };

  // Blød bane gennem punkterne [tid, x, y, størrelse]
  const bane = (p, t) => {
    const i = Math.max(0, Math.min(p.length - 2, p.findIndex((q) => q[0] > t) - 1)), [a, b] = [p[i], p[i + 1]];
    const L = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / L)), u2 = u * u, u3 = u2 * u;
    const fart = (j, k) => { const f = p[Math.max(0, j - 1)], e = p[Math.min(p.length - 1, j + 1)]; return (e[k] - f[k]) / (e[0] - f[0]); };
    return [1, 2, 3].map((k) => (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * L * fart(i, k) + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * L * fart(i + 1, k));
  };

  const akter = [
    // Dronen flyver bag om hovedet, bliver fundet og stryger forbi foran
    { laengde: 8.6, stille: 4.9, lys: "62 104 255", tegn(bag, foran, t) {
      const plads = VENSTRE_SIDE - m.venstre, b = Math.min(230, plads * .7), hx = m.midtV;
      const p = [[0, m.hoejre + 60, 150, .8], [1, 1010, 190, .84], [2, 700, 235, .9], [3, hx + 30, 300, .96], [3.9, hx - 6, 390, 1], [5.6, hx + 6, 415, 1], [6.5, hx + 100, 720, 1.08], [7.4, 780, 985, 1.16], [8.6, m.hoejre + 280, 990, 1.2]];
      if (m.staar) p.splice(-3, 3, [6.6, 700, 235, .9], [7.6, 1020, 190, .84], [8.6, m.hoejre + 200, 150, .8]);
      const [x, y, k] = bane(p, t), [x2] = bane(p, t + .05), [rx, ry] = bane(p, Math.max(0, t - .07));
      const ctx = t < 2.7 || (m.staar && t > 5.9) ? bag : foran;
      tegnStorDrone(ctx, x, y + 7 * Math.sin(t * 3.1), b * k, Math.max(-.3, Math.min(.3, (x2 - x) / 75)), t, ["#eceeff", "#33448f", "#0b1138"]);
      const ramme = b * k * mix(1.9, 1.38, mellem(t, 2.9, 3.5));
      foran.save();
      foran.globalAlpha *= mellem(t, 2.8, 3.1) * (m.staar ? 1 - mellem(t, 5.5, 5.8) : 1);
      tegnRamme(foran, rx, ry, ramme, 2.5 / m.s);
      foran.restore();
      skilt(foran, "Drone fundet", rx, ry + ramme / 2 + 34 / m.s, mellem(t, 3.5, 3.8) * (1 - mellem(t, 5.5, 5.8)));
    } },

    // Støjen kommer ind fra højre, passerer hovedet og bliver dæmpet af filteret
    { laengde: 7.8, stille: 2, lys: "104 62 236", tegn(bag, foran, t, runde) {
      const SKIFT = 2.6, u = t % SKIFT, type = STOEJTYPER[(Math.floor(t / SKIFT) + runde * 3) % 5];
      const til = mellem(u, .8, 1.3), ind = mellem(u, 0, .25) * (1 - mellem(u, SKIFT - .25, SKIFT));
      const lyd = (x) => x / 640 + t * .14, slut = m.hoejre + 40 / m.s;
      const toning = (rgb) => {
        const g = bag.createLinearGradient(m.venstre, 0, VENSTRE_SIDE, 0);
        g.addColorStop(0, `rgb(${rgb} / 0)`);
        g.addColorStop(.7, `rgb(${rgb})`);
        return g;
      };
      const rgb = [1, 3, 5].map((i) => parseInt(type.farve.slice(i, i + 2), 16)).join(" "), tyk = Math.max(1.6, 3.4 * m.s) / m.s;
      bag.save();
      const fuld = bag.globalAlpha;
      bag.globalAlpha = fuld * ind;
      boelge(bag, HOVED, slut, OERE, (x) => 84 * daempet(stoejVed(type.a, lyd(x))), type.farve, tyk);
      boelge(bag, m.venstre, HOVED, OERE, (x) => 84 * mix(1, type.rest, til) * daempet(stoejVed(type.a, lyd(x))), toning(rgb), tyk);
      bag.globalAlpha = fuld;
      boelge(bag, HOVED, slut, OERE, (x) => 112 * taleVed(lyd(x)), "#fff", tyk * 1.35);
      boelge(bag, m.venstre, HOVED, OERE, (x) => 112 * taleVed(lyd(x)), toning("255 255 255"), tyk * 1.35);
      bag.restore();
      skilt(foran, type.navn, m.midtH, OERE - 205, ind);
      skilt(foran, "Filter fra", m.midtV, OERE - 205, ind * (1 - til), false);
      skilt(foran, "Filter til", m.midtV, OERE - 205, ind * til);
    } },

    // Bolden bliver slået bag om hovedet, og banen tegnes efter den
    { laengde: 8, stille: 5.5, lys: "46 176 104", tegn(bag, foran, t) {
      const jord = Math.min(600, m.bund - 80 / m.s), plads = Math.min(VENSTRE_SIDE - m.venstre, m.hoejre - HOEJRE_SIDE), H = Math.min(330, plads * 1.05);
      const gx = m.midtV - H * .1, tee = gx + H * .06, hul = m.midtH + H * .12, top = m.staar ? 84 : 40, r = Math.max(8, 5 / m.s);
      bag.fillStyle = "#2c8f5d";
      for (const x of [m.midtV, m.midtH]) { bag.beginPath(); bag.ellipse(x, jord, plads * .42, H * .045, 0, 0, 7); bag.fill(); }
      bag.strokeStyle = bag.fillStyle = "#fff";
      bag.lineWidth = Math.max(4, 2 / m.s);
      bag.beginPath(); bag.moveTo(hul, jord); bag.lineTo(hul, jord - H * .62); bag.stroke();
      const vift = Math.sin(t * 2.4) * H * .02;
      bag.beginPath(); bag.moveTo(hul, jord - H * .62); bag.lineTo(hul + H * .24, jord - H * .53 + vift); bag.lineTo(hul, jord - H * .43); bag.fill();
      const [arm, klub] = sving(t - 1.6, [1.5, 1.46], [3.85, 5.3], [-.75, -2.4]);
      tegnGolfer(bag, gx, jord, H, arm, klub, H * .45, ["#eef3ee", "#a9c6b5", "#74a38a"]);

      const p = 1 - (1 - Math.min(1, Math.max(0, (t - 1.6) / 2.9))) ** 1.3;
      const sted = (q) => [mix(tee, hul - H * .2, q), jord - r - 4 * (jord - r - top) * q * (1 - q)];
      bag.lineCap = bag.lineJoin = "round";
      for (const [tyk, a] of [[16, .14], [9, .3], [3.6, 1]]) {
        bag.strokeStyle = `rgb(${SPOR} / ${a})`;
        bag.lineWidth = Math.max(tyk, tyk * .6 / m.s);
        bag.beginPath();
        if (p) for (let i = 0; i <= 80; i++) bag.lineTo(...sted(p * i / 80));
        bag.stroke();
      }
      const [x, y] = sted(p);
      bag.fillStyle = "#fff";
      bag.beginPath(); bag.arc(x, y, r, 0, 7); bag.fill();
      bag.strokeStyle = `rgb(255 255 255 / ${mellem(t, 1.7, 2)})`;
      bag.lineWidth = 2 / m.s;
      bag.beginPath(); bag.arc(x, y, r * 2.8, 0, 7); bag.stroke();
      skilt(foran, "Boldens bane", m.midtH, jord + H * .045 + 34 / m.s, mellem(t, 4.6, 4.9));
    } },
  ];

  let nr = 0, runde = 0, t = 0, pause = roligt, synlig = false, koerer = false, sidst = 0;

  const tegn = () => {
    const akt = akter[nr], tid = roligt && pause ? akt.stille : t;
    const [bag, foran] = flader.map(({ ctx, w, h }) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.setTransform(dpr * m.s, 0, 0, dpr * m.s, dpr * m.x, dpr * m.y);
      ctx.globalAlpha = mellem(tid, 0, .4) * (1 - mellem(tid, akt.laengde - .4, akt.laengde));
      return ctx;
    });
    // Lyset i studiet skifter farve med projektet
    const fuld = bag.globalAlpha, g = bag.createRadialGradient(HOVED, 380, 0, HOVED, 380, 760);
    [[0, .62], [.45, .26], [1, 0]].forEach(([sted, a]) => g.addColorStop(sted, `rgb(${akt.lys} / ${a})`));
    bag.fillStyle = g;
    bag.fillRect(HOVED - 760, -400, 1520, 1700);
    bag.globalAlpha = fuld;
    akt.tegn(bag, foran, tid, runde);
    links.forEach((a, i) => { a.classList.toggle("aktiv", i === nr); a.style.setProperty("--p", i === nr ? Math.min(1, tid / akt.laengde) : 0); });
  };
  const billede = (nu) => {
    t += Math.min(.05, Math.max(0, nu - sidst) / 1000);
    sidst = nu;
    if (t >= akter[nr].laengde) { t = 0; nr = (nr + 1) % akter.length; if (!nr) runde++; }
    tegn();
    koerer = synlig && !pause;
    if (koerer) requestAnimationFrame(billede);
  };
  const start = () => { if (!koerer && synlig && !pause) { koerer = true; sidst = performance.now(); requestAnimationFrame(billede); } };
  const navngiv = () => { knap.textContent = pause ? "Afspil" : "Pause"; };

  knap.addEventListener("click", () => { pause = !pause; navngiv(); start(); });
  // Peger man på et projekt, spiller det med det samme
  links.forEach((a, i) => ["pointerenter", "focus"].forEach((h) => a.addEventListener(h, (e) => {
    if (e.pointerType === "touch" || i === nr) return;
    nr = i;
    t = pause ? akter[i].stille : 0;
    if (!koerer) tegn();
  })));
  knap.hidden = false;
  navngiv();
  maal();
  tegn();
  new ResizeObserver(() => { maal(); tegn(); }).observe(hero);
  // Navnet skifter bredde, når skrifttypen er hentet
  document.fonts?.ready.then(() => { maal(); tegn(); });
  foto.decode?.().catch(() => {}).then(() => { maal(); tegn(); });
  new IntersectionObserver(([e]) => { synlig = e.isIntersecting; start(); }, { threshold: .2 }).observe(hero);
}
