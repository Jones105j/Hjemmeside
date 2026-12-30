/* ── Menuen viser, hvilken del af projektet man læser ── */
{
  const links = [...document.querySelectorAll(".kapitelnav a")];
  const dele = links.map((a) => document.querySelector(a.hash));
  const opdater = () => {
    const nu = dele.filter((d) => d.getBoundingClientRect().top < innerHeight * .45).length - 1;
    links.forEach((a, i) => (i === nu ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  addEventListener("scroll", opdater, { passive: true });
  addEventListener("resize", opdater);
  opdater();
}

/* ── Testresultatet: 176 prikker à 100 personer, som sorteres, mens man scroller ── */
if (document.querySelector(".felt")) {
  const felt = document.querySelector(".felt");
  const canvas = felt.querySelector("canvas");
  const maerker = felt.querySelector(".maerker");
  const kapitler = [...document.querySelectorAll(".kapitler > div")];

  // Forvekslingsmatricen fra rapporten: 6687, 2996, 3733 og 4232 personer
  const grupper = [
    { antal: 67, syg: true, markeret: true },
    { antal: 30, syg: true, markeret: false },
    { antal: 37, syg: false, markeret: true },
    { antal: 42, syg: false, markeret: false },
  ];
  const prikker = grupper.flatMap((g, gruppe) => Array.from({ length: g.antal }, () => ({ ...g, gruppe, farve: 0, fyld: 1 })));
  // Fast blanding, så skyen altid ser ens ud
  prikker.map((p, i) => [(i * 73) % 176, p]).sort((a, b) => a[0] - b[0]).forEach(([, p], i) => { p.nr = i; });

  let flade, afstand, trin = -1, synlig = false, koerer = false, sidst = 0;

  // Pakker n prikker i et sekskantet net omkring (x, y), de inderste pladser først
  const net = [];
  for (let r = -12; r <= 12; r++) for (let k = -12; k <= 12; k++) net.push([(k + (r & 1) / 2) * 1.88 + .3, r * 1.88 * Math.sqrt(3) / 2 + .2]);
  net.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  const sky = (n, x, y) => net.slice(0, n).map(([dx, dy]) => [x + dx * afstand, y + dy * afstand]);
  const maerke = (n, x, y, tal, tekst, t) => `<div data-trin="${t}" style="left:${x}px;top:${y - afstand * (Math.sqrt(n) + 1) - 12}px"><b>${tal}</b>${tekst}</div>`;

  const byg = () => {
    flade = tilpas(canvas);
    const { w, h } = flade;
    afstand = Math.min(w, h * .92) * .0215;
    const v = w * .26, r = w * .74, o = h * .34, n = h * .77;
    const samlet = sky(176, w / 2, h / 2);
    const syge = sky(97, v, h * .54), raske = sky(79, r, h * .54);
    const slut = [sky(67, v, o), sky(30, r, o), sky(37, v, n), sky(42, r, n)];
    const taeller = [0, 0, 0, 0];
    let s = 0, k = 0;
    for (const p of prikker) p.maal = [samlet[p.nr], p.syg ? syge[s++] : raske[k++], slut[p.gruppe][taeller[p.gruppe]++]];
    maerker.innerHTML =
      maerke(97, v, h * .54, "9.683", "med diabetes", 1) + maerke(79, r, h * .54, "7.965", "uden diabetes", 1) +
      maerke(67, v, o, "6.687", "sandt positive", 2) + maerke(30, r, o, "2.996", "falsk negative", 2) +
      maerke(37, v, n, "3.733", "falsk positive", 2) + maerke(42, r, n, "4.232", "sandt negative", 2);
    for (const p of prikker) if (p.x === undefined || roligt) [p.x, p.y] = p.maal[Math.max(trin, 0)];
    vis();
    start();
  };

  const vis = () => maerker.querySelectorAll("div").forEach((m) => m.classList.toggle("vis", +m.dataset.trin === trin));

  const HVID = [233, 230, 255], SYG = [217, 95, 203], RASK = [91, 138, 245];
  const tegn = (nu) => {
    const { ctx, w, h } = flade;
    // Tiden, ikke antallet af billeder, styrer farten, så den er ens på alle skærme
    const dt = Math.min(.1, (nu - sidst) / 1000);
    sidst = nu;
    ctx.clearRect(0, 0, w, h);
    const radius = afstand * .62;
    ctx.lineWidth = Math.max(1.4, radius * .28);
    let bevaeger = false;
    for (const p of prikker) {
      const [mx, my] = p.maal[trin];
      const farve = trin ? 1 : 0, fyld = trin === 2 && !p.markeret ? 0 : 1;
      const fart = roligt ? 1 : 1 - Math.exp(-dt * (4.5 + (p.nr % 9) * .4));
      p.x += (mx - p.x) * fart;
      p.y += (my - p.y) * fart;
      p.farve += (farve - p.farve) * fart;
      p.fyld += (fyld - p.fyld) * fart;
      if (Math.abs(mx - p.x) + Math.abs(my - p.y) > .2 || Math.abs(farve - p.farve) + Math.abs(fyld - p.fyld) > .01) bevaeger = true;
      const til = p.syg ? SYG : RASK;
      const rgb = HVID.map((c, i) => Math.round(c + (til[i] - c) * p.farve)).join(" ");
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, 7);
      ctx.fillStyle = `rgb(${rgb} / ${p.fyld})`;
      ctx.fill();
      ctx.strokeStyle = `rgb(${rgb})`;
      ctx.stroke();
    }
    koerer = synlig && bevaeger;
    if (koerer) requestAnimationFrame(tegn);
  };
  const start = () => { if (!koerer) { koerer = true; sidst = performance.now(); requestAnimationFrame(tegn); } };

  const opdater = () => {
    const linje = innerHeight * (innerWidth < 900 ? .8 : .6);
    const nyt = Math.max(0, kapitler.filter((k) => k.getBoundingClientRect().top < linje).length - 1);
    if (nyt === trin) return;
    trin = nyt;
    vis();
    start();
  };

  opdater();
  byg();
  new ResizeObserver(byg).observe(felt);
  new IntersectionObserver(([e]) => { synlig = e.isIntersecting; if (synlig) start(); }).observe(felt);
  addEventListener("scroll", opdater, { passive: true });
}

/* ── Droner: hvor mange pixels fylder dronen på en given afstand? ── */
if (document.querySelector(".simulator")) {
  const boks = document.querySelector(".simulator");
  const canvas = boks.querySelector("canvas");
  const afstand = boks.querySelector("#afstand");
  const B = 64, H = 30, DRONE = .28, FART = 21, OPLOESNING = 1920, VINKEL = 28.7;
  canvas.width = B;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const komma = (x) => (x < 9.95 ? x.toFixed(1) : x.toFixed(0)).replace(".0", "").replace(".", ",");

  const skriv = (id, tekst) => { boks.querySelector(id).textContent = tekst; };

  const tegn = (r) => {
    // Formel 2.6 i rapporten
    const px = DRONE * OPLOESNING / (2 * r * Math.tan(VINKEL * Math.PI / 360));

    const himmel = ctx.createLinearGradient(0, 0, 0, H);
    himmel.addColorStop(0, "#5468b8");
    himmel.addColorStop(1, "#aab8ee");
    ctx.fillStyle = himmel;
    ctx.fillRect(0, 0, B, H);
    tegnDrone(ctx, B / 2, H / 2, px);

    skriv("#sim-m", `${Math.round(r)} meter`);
    skriv("#sim-px", `${komma(px)} pixels`);
    skriv("#sim-s", `${komma(r / FART)} sekunder`);
    afstand.setAttribute("aria-valuetext", `${Math.round(r)} meter, ${komma(px)} pixels`);
  };

  // Flyver fra 210 til 25 meter med 21 meter i sekundet
  const knap = boks.querySelector("#flyv"), linje = boks.querySelector("[aria-live]");
  let tur = 0;
  const land = () => {
    cancelAnimationFrame(tur);
    tur = 0;
    knap.setAttribute("aria-pressed", "false");
    knap.textContent = "Se dronen nærme sig i realtid";
    linje.setAttribute("aria-live", "polite");
  };
  knap.addEventListener("click", () => {
    if (tur) return land();
    const start = performance.now();
    linje.setAttribute("aria-live", "off");
    knap.setAttribute("aria-pressed", "true");
    knap.textContent = "Stop";
    const flyv = (nu) => {
      const r = Math.max(25, 210 - FART * Math.max(0, nu - start) / 1000);
      afstand.value = r;
      tegn(r);
      if (r > 25) tur = requestAnimationFrame(flyv);
      else land();
    };
    tur = requestAnimationFrame(flyv);
  });
  afstand.addEventListener("input", () => { if (tur) land(); tegn(+afstand.value); });
  tegn(+afstand.value);
}

/* ── Støj: fem støjtyper, som kan høres med og uden rapportens filtre ── */
if (document.querySelector(".lytter")) {
  const boks = document.querySelector(".lytter");
  const canvas = boks.querySelector("canvas");
  const status = boks.querySelector("#lyt-status");
  const filterKnap = boks.querySelector("#filter");
  const stopKnap = boks.querySelector("#stop");
  const knapper = [...boks.querySelectorAll("[data-stoej]")];
  const FS = 48000, N = 2 ** 17;

  // b: hældning i dB pr. oktav. Filtrene er tabel 4.7 i rapporten
  const TYPER = {
    violet: { navn: "Violet", b: 6, farve: "#b48cff", filter: ["lav", 97, 4000], om: "De høje frekvenser dominerer i violet støj. Filteret dæmper frekvenser over 4.000 Hz." },
    blaa: { navn: "Blå", b: 3, farve: "#4f86f7", filter: ["lav", 97, 2500], om: "Blå støj lyder skarp, fordi de høje frekvenser dominerer. Filteret dæmper frekvenser over 2.500 Hz." },
    hvid: { navn: "Hvid", b: 0, farve: "#f3f1f7", filter: ["snit", 21], om: "I hvid støj er energien jævnt fordelt over frekvenserne. Filteret udjævner signalet med et glidende gennemsnit." },
    pink: { navn: "Pink", b: -3, farve: "#ec8fc8", filter: ["hoej", 481, 120], om: "Pink støj overlapper med talens frekvenser og er derfor svær at dæmpe. Filteret dæmper frekvenser under 120 Hz." },
    brun: { navn: "Brun", b: -6, farve: "#b9804c", filter: ["hoej", 481, 120], om: "Brun støj lyder som en dyb rumlen. Filteret dæmper frekvenser under 120 Hz." },
  };

  // FIR-koefficienter: glidende gennemsnit eller en vinduesvægtet sinc
  const koefficienter = ([slags, n, hz]) => {
    if (slags === "snit") return new Float64Array(n).fill(1 / n);
    const m = (n - 1) / 2, f = hz / FS;
    const h = Float64Array.from({ length: n }, (_, i) => {
      const x = i - m, v = 2 * Math.PI * i / (n - 1);
      const vindue = slags === "lav" ? .42 - .5 * Math.cos(v) + .08 * Math.cos(2 * v) : .54 - .46 * Math.cos(v);
      return (x ? Math.sin(2 * Math.PI * f * x) / (Math.PI * x) : 2 * f) * vindue;
    });
    const sum = h.reduce((a, b) => a + b);
    h.forEach((x, i) => { h[i] = x / sum; });
    if (slags === "hoej") { h.forEach((x, i) => { h[i] = -x; }); h[m] += 1; }
    return h;
  };
  for (const t of Object.values(TYPER)) t.h = koefficienter(t.filter);
  const respons = (h, hz) => {
    let re = 0, im = 0;
    h.forEach((x, i) => { const v = 2 * Math.PI * hz / FS * i; re += x * Math.cos(v); im -= x * Math.sin(v); });
    return Math.hypot(re, im);
  };

  let valgt = null, filter = false, lyd = null, kilde = null, styrke = null;

  const tegn = () => {
    const { ctx, w, h } = tilpas(canvas);
    const F0 = 60, F1 = 16000, top = 26, bund = h - 44, hoejre = w - 74;
    const x = (hz) => Math.log(hz / F0) / Math.log(F1 / F0) * hoejre;
    const y = (db) => (top + bund) / 2 - db / 27 * (bund - top) / 2;
    ctx.font = `16px "Host Grotesk", Arial, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#b4b3c9";
    ctx.fillText("Dybe toner", 0, h - 14);
    ctx.textAlign = "right";
    ctx.fillText("Lyse toner", hoejre, h - 14);
    ctx.textAlign = "left";
    ctx.lineJoin = "round";

    const linje = (t, medFilter) => {
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const hz = F0 * (F1 / F0) ** (i / 160);
        const db = t.b * Math.log2(hz / 980) + (medFilter ? 20 * Math.log10(respons(t.h, hz) + 1e-6) : 0);
        if (y(db) > bund + 8) { ctx.stroke(); ctx.beginPath(); continue; }
        ctx.lineTo(x(hz), y(db));
      }
      ctx.stroke();
    };
    for (const [id, t] of Object.entries(TYPER)) {
      const aktiv = id === valgt;
      ctx.globalAlpha = !valgt || aktiv ? 1 : .28;
      ctx.strokeStyle = t.farve;
      ctx.lineWidth = aktiv ? 4 : 2.5;
      if (aktiv && filter) {
        ctx.globalAlpha = .45; ctx.lineWidth = 2; ctx.setLineDash([3, 7]);
        linje(t, false);
        ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.setLineDash([]);
      }
      linje(t, aktiv && filter);
      ctx.globalAlpha = !valgt || aktiv ? 1 : .55;
      ctx.fillStyle = "#f3f1f7";
      ctx.fillText(t.navn, hoejre + 14, y(t.b * Math.log2(F1 / 980)));
    }
    ctx.globalAlpha = 1;
  };

  // Invers FFT på stedet (radix 2)
  const ifft = (re, im) => {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let b = n >> 1;
      for (; j & b; b >>= 1) j ^= b;
      j ^= b;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let l = 2; l <= n; l <<= 1) {
      const v = 2 * Math.PI / l, cr = Math.cos(v), ci = Math.sin(v);
      for (let i = 0; i < n; i += l) {
        let a = 1, b = 0;
        for (let k = i, m = i + l / 2; k < i + l / 2; k++, m++) {
          const tr = re[m] * a - im[m] * b, ti = re[m] * b + im[m] * a;
          re[m] = re[k] - tr; im[m] = im[k] - ti; re[k] += tr; im[k] += ti;
          [a, b] = [a * cr - b * ci, a * ci + b * cr];
        }
      }
    }
  };

  // Støjen bygges i frekvensdomænet, så den passer præcis til hældningen og kan gentages uden klik
  const lavStoej = (t) => {
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let k = 1; k < N / 2; k++) {
      const hz = k * FS / N;
      if (hz < 30 || hz > 20000) continue;
      const a = hz ** (t.b / 6.0206), fase = Math.random() * 2 * Math.PI;
      re[k] = re[N - k] = a * Math.cos(fase);
      im[k] = a * Math.sin(fase);
      im[N - k] = -im[k];
    }
    ifft(re, im);
    const rms = Math.sqrt(re.reduce((s, v) => s + v * v, 0) / N);
    const toer = Float32Array.from(re, (v) => v / rms * .07);
    const vaad = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      let s = 0;
      for (let k = 0; k < t.h.length; k++) s += t.h[k] * toer[(i - k + N) % N];
      vaad[i] = s;
    }
    return [toer, vaad].map((d) => { const b = lyd.createBuffer(1, N, FS); b.copyToChannel(d, 0); return b; });
  };

  const stop = () => {
    if (!kilde) return;
    styrke.gain.setTargetAtTime(0, lyd.currentTime, .03);
    kilde.stop(lyd.currentTime + .2);
    kilde = null;
  };
  const spil = () => {
    lyd ??= new AudioContext();
    lyd.resume();
    const t = TYPER[valgt];
    t.lyde ??= lavStoej(t);
    stop();
    kilde = new AudioBufferSourceNode(lyd, { buffer: t.lyde[+filter], loop: true });
    styrke = new GainNode(lyd, { gain: 0 });
    styrke.gain.setTargetAtTime(1, lyd.currentTime, .05);
    kilde.connect(styrke).connect(lyd.destination);
    kilde.start();
  };
  const opdater = () => {
    knapper.forEach((k) => k.setAttribute("aria-pressed", k.dataset.stoej === valgt));
    filterKnap.setAttribute("aria-pressed", filter);
    filterKnap.textContent = filter ? "Filter til" : "Filter fra";
    stopKnap.disabled = !kilde;
    if (valgt) status.textContent = TYPER[valgt].om;
    tegn();
  };
  knapper.forEach((k) => k.addEventListener("click", () => { valgt = k.dataset.stoej; spil(); opdater(); }));
  filterKnap.addEventListener("click", () => { filter = !filter; if (kilde) spil(); opdater(); });
  stopKnap.addEventListener("click", () => { stop(); opdater(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { stop(); opdater(); } });

  filterKnap.textContent = "Filter fra";
  new ResizeObserver(tegn).observe(canvas);
  document.fonts.ready.then(tegn);
}
