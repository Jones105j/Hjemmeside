/* ── Menuen følger med ned, når man er forbi portrættet, og viser, hvor man er ── */
{
  const nav = document.querySelector(".nav"), links = [...nav.querySelectorAll('a[href^="#"]:not(.hjemad)')];
  const dele = links.map((a) => document.querySelector(a.hash));
  new IntersectionObserver(([e]) => nav.classList.toggle("rullet", !e.isIntersecting), { rootMargin: "-80px 0px 0px" }).observe(document.querySelector(".hero"));
  const opdater = () => {
    const nu = dele.filter((d) => d.getBoundingClientRect().top < innerHeight * .45).length - 1;
    links.forEach((a, i) => (i === nu ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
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
    <circle class="idag" cx="50" cy="0" r="1.5" transform="rotate(${(naaet / 7 * 360).toFixed(1)} 50 50)"/>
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
  // Ringen tegnes op til i dag, første gang man ser den
  if (!roligt) {
    ring.classList.add("vent");
    new IntersectionObserver(([e], set) => { if (e.isIntersecting) { set.disconnect(); ring.classList.remove("vent"); } }, { threshold: .4 }).observe(ring.querySelector("svg"));
  }
  vaelg(ring.querySelector(".igang") ?? semestre[nu < starter[0] ? 0 : 6]);
}
