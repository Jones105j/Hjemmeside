/* ── Årstallet tæller, mens man scroller gennem tidslinjen ── */
{
  const liste = document.querySelector(".trin-liste");
  const trin = [...liste.children];
  const tal = document.querySelector(".aarstal");
  let vist = 2018, maal = 2018, ur = 0;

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

  const opdater = () => {
    const midt = innerHeight * .48;
    const afstand = (t) => { const r = t.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - midt); };
    const her = trin.reduce((a, b) => (afstand(b) < afstand(a) ? b : a));
    trin.forEach((t) => t.classList.toggle("her", t === her));
    if (+her.dataset.aar !== maal) taelTil(+her.dataset.aar);
  };
  liste.classList.add("levende");
  addEventListener("scroll", opdater, { passive: true });
  addEventListener("resize", opdater);
  opdater();
}

/* ── Semesterringen ── */
{
  const ring = document.querySelector(".ring");
  const semestre = [...ring.querySelectorAll(".sem")];
  const nu = new Date();
  const starter = semestre.map((s) => { const [y, m] = s.dataset.start.split("-"); return new Date(y, m - 1, 1); });
  starter.push(new Date(2029, 1, 1));

  // Hvor mange semestre er der gået, inklusive brøkdelen af det nuværende?
  let naaet = 0;
  semestre.forEach((s, i) => {
    const del = Math.min(1, Math.max(0, (nu - starter[i]) / (starter[i + 1] - starter[i])));
    naaet += del;
    if (del === 1) s.classList.add("done");
    else if (nu >= starter[i]) {
      s.classList.add("igang");
      s.querySelector(".sem-hoved span").append(", i gang");
    }
  });

  ring.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="ringlys" x1="0" x2="1"><stop stop-color="#c64fc0"/><stop offset="1" stop-color="#5f8bff"/></linearGradient></defs>
    <circle cx="50" cy="50" r="50"/>
    <circle class="naaet" cx="50" cy="50" r="50" pathLength="7" stroke-dasharray="${naaet.toFixed(3)} 7" transform="rotate(-90 50 50)"/>
  </svg>`);

  const vaelg = (valgt) => semestre.forEach((s) => {
    s.classList.toggle("valgt", s === valgt);
    s.querySelector("button").setAttribute("aria-expanded", s === valgt);
  });
  semestre.forEach((s) => s.querySelector("button").addEventListener("click", () => {
    ring.classList.add("skiftet");
    vaelg(s);
  }));
  ring.classList.add("klar");
  vaelg(ring.querySelector(".igang") ?? semestre[nu < starter[0] ? 0 : 6]);
}
