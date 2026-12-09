/* Page d'accueil : affichage du contenu de content.js et animations propres à cette page. */
(function () {
  "use strict";
  const PF = window.PF;
  const { D, T, DRAFT, $, $$, esc, txt, has, h, keep, safeUrl, youtubeId, icon, tags, ctxLabel, ctxBadge, fullName, reduceMotion, finePointer } = PF;
  const root = document.documentElement;
  const p = D.profil;
  const num = (i) => String(i + 1).padStart(2, "0");

  /* ================= Accueil ================= */
  document.title = `${fullName} — ${txt(p.titre)}`;

  // Nom : un mot par ligne, chaque lettre monte l'une après l'autre
  const nameEl = $("#heroNom");
  let li = 0;
  nameEl.setAttribute("aria-label", fullName);
  nameEl.innerHTML = fullName
    .split(/\s+/)
    .map((w) => `<span class="w" aria-hidden="true">${[...w].map((c) => `<span class="l" style="--i:${li++}">${esc(c)}</span>`).join("")}</span>`)
    .join("");

  const dispo = $("#heroDispo");
  if (has(p.disponibilite)) dispo.innerHTML = h(p.disponibilite);
  else dispo.parentElement.hidden = true;
  $("#heroAccroche").innerHTML = h(p.accroche);
  if (safeUrl(p.cv)) Object.assign($("#heroCv"), { href: p.cv, hidden: false });

  // Portrait
  const avStyle = root.dataset.avatar;
  const avSrc = ["illustration", "pochoir", "crayon"].includes(avStyle) ? `assets/avatar-${avStyle}.png` : safeUrl(p.photo);
  const frame = $("#avatar");
  if (avStyle === "gravure") {
    frame.innerHTML = `<div class="portrait__art" role="img" aria-label="${T("Portrait gravé de", "Engraved portrait of")} ${esc(fullName)}"></div>`;
  } else if (avSrc) {
    const alt = avSrc === p.photo ? T("Photo de", "Photo of") : T("Portrait dessiné de", "Illustrated portrait of");
    frame.innerHTML = `<img src="${esc(avSrc)}" alt="${alt} ${esc(fullName)}" width="480" height="480" decoding="async" />`;
  } else {
    $("#portrait").hidden = true;
  }
  $("#portraitLoc").textContent = txt(p.localisation);

  // Titres qui se relaient
  const roles = keep(p.titresAnimes);
  const roleList = roles.length ? roles : [txt(p.titre)];
  $("#heroTitre").textContent = roleList.join(" · ");
  const roleEl = $("#role");
  roleEl.innerHTML = roleList.map((r, i) => `<span${i === 0 ? ' class="is-on"' : ""}>${h(r)}</span>`).join("");
  if (roleList.length > 1 && !reduceMotion) {
    const spans = $$("span", roleEl);
    let cur = 0;
    setInterval(() => {
      if (document.hidden) return;
      const prev = spans[cur];
      cur = (cur + 1) % spans.length;
      prev.classList.remove("is-on");
      prev.classList.add("is-out"); // sort par le haut
      spans[cur].classList.add("is-on"); // entre par le bas
      setTimeout(() => prev.classList.remove("is-out"), 900);
    }, 2800);
  }

  // Lieu et heure locale
  const loc = txt(p.localisation);
  $("#heroLoc").textContent = loc;
  const timeEl = $("#heroTime");
  const clock = () => {
    try {
      const hm = new Intl.DateTimeFormat(window.LANG === "en" ? "en-GB" : "fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }).format(new Date());
      timeEl.textContent = (loc ? " · " : "") + hm;
    } catch (e) {}
  };
  clock();
  setInterval(clock, 30000);

  // Bandeau défilant (quatre copies pour une boucle sans raccord, même sur un très grand écran)
  const band = keep(D.bandeau && D.bandeau.length ? D.bandeau : (D.competences || []).flatMap((c) => c.items).slice(0, 14));
  const marquee = $("#marquee");
  if (band.length) {
    const unit = (hidden) => band.map((t) => `<span${hidden ? ' aria-hidden="true"' : ""}>${h(t)}</span>`).join("");
    marquee.innerHTML = unit(false) + unit(true) + unit(true) + unit(true);
  } else {
    marquee.parentElement.hidden = true;
  }

  /* ================= À propos ================= */
  const sigEl = $("#aboutSig");
  if (has(p.signature)) sigEl.innerHTML = h(p.signature).replace(/\*([^*]+)\*/g, "<em>$1</em>"); // *mots* mis en couleur
  else sigEl.remove();
  $("#aboutText").innerHTML = keep(D.apropos).map((t) => `<p>${h(t)}</p>`).join("");
  $("#stats").innerHTML = (D.chiffres || [])
    .filter((c) => has(c.valeur))
    .map((c) => {
      const m = /^(\d+)\s*(.*)$/.exec(txt(c.valeur)); // « 10 ans » → nombre animé + unité
      const v = m ? `<span data-count="${m[1]}">${m[1]}</span>${m[2] ? `<small>${esc(m[2])}</small>` : ""}` : h(c.valeur);
      return `<li class="stat"><strong class="stat__v">${v}</strong><span class="stat__l">${h(c.label)}</span></li>`;
    })
    .join("");

  /* ================= Compétences ================= */
  $("#skills").innerHTML = (D.competences || [])
    .filter((c) => has(c.categorie))
    .map((c, i) => `<div class="spec__row" data-reveal><span class="spec__n" aria-hidden="true">${num(i)}</span><h3 class="spec__name">${h(c.categorie)}</h3>${tags(c.items)}</div>`)
    .join("");

  /* ================= Réalisations ================= */
  const ref = D.referentiel || [];
  const all = PF.projects();
  const ficheUrl = (pr) => `realisation.html?id=${encodeURIComponent(pr.id)}`;

  $("#projLead").textContent = T(
    `${all.length} réalisations, en formation et en entreprise. Chaque fiche détaille le contexte, la mise en œuvre et les compétences mobilisées.`,
    `${all.length} projects, from coursework and the workplace. Each sheet details the context, the implementation and the skills involved.`
  );

  /* ----- Tableau de synthèse E5 ----- */
  if (ref.length && all.length) {
    const titles = {
      formation: T("Réalisations en cours de formation", "Projects completed during coursework"),
      "pro-1": T("Réalisations en milieu professionnel en cours de première année", "Projects in a professional setting — first year"),
      "pro-2": T("Réalisations en milieu professionnel en cours de seconde année", "Projects in a professional setting — second year"),
    };
    const head = `<thead><tr><th scope="col">${T("Réalisation", "Project")}</th><th scope="col">${T("Période", "Period")}</th>${ref
      .map((r, i) => `<th scope="col" aria-label="C${i + 1} — ${esc(txt(r.nom))}"><span class="code" title="${esc(txt(r.nom))}">C${i + 1}</span></th>`)
      .join("")}</tr></thead>`;
    $("#legendE5").innerHTML = ref.map((r, i) => `<li><span class="code">C${i + 1}</span><span>${h(r.nom)}</span></li>`).join("");
    const body = ["formation", "pro-1", "pro-2"]
      .map((g) => {
        const rows = all.filter((pr) => (pr.contexte || "formation") === g);
        if (!rows.length) return "";
        return `<tr class="grp"><th colspan="${ref.length + 2}" scope="rowgroup">${titles[g]}</th></tr>${rows
          .map(
            (pr) => `<tr><th scope="row"><a href="${ficheUrl(pr)}">${h(pr.titre)}</a></th><td class="when">${h(pr.periode) || "—"}</td>${ref
              .map((r, i) => ((pr.competences || []).includes(i + 1) ? `<td><span class="ok">${icon("check")}</span><span class="sr-only">${T("oui", "yes")}</span></td>` : "<td></td>"))
              .join("")}</tr>`
          )
          .join("")}`;
      })
      .join("");
    $("#synthese").innerHTML = head + `<tbody>${body}</tbody>`;
  } else {
    $("#syntheseWrap").hidden = true;
  }

  /* ----- Liste des réalisations ----- */
  const list = $("#projects");
  list.innerHTML = all
    .map((pr, i) => {
      const yt = youtubeId(pr.video);
      const vid = !yt && safeUrl(pr.video);
      const poster = safeUrl(pr.image) || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : "");
      const media = vid
        ? `<video src="${esc(pr.video)}"${poster ? ` poster="${esc(poster)}"` : ""} muted loop playsinline preload="metadata"></video>`
        : poster
          ? `<img src="${esc(poster)}" alt="" loading="lazy" onerror="this.parentElement.remove()" />`
          : "";
      const comps = (pr.competences || [])
        .filter((n) => ref[n - 1])
        .map((n) => `<li class="comp" title="${esc(txt(ref[n - 1].nom))}">C${n}</li>`)
        .join("");
      const nDocs = (pr.documents || []).filter((d) => safeUrl(d.url)).length;
      return `<li class="row${media ? " row--media" : ""}" id="r-${esc(pr.id)}" data-ctx="${esc(pr.contexte || "")}" data-reveal>
        <a class="row__link" href="${ficheUrl(pr)}">
          <span class="row__n" aria-hidden="true">${num(i)}</span>
          <div class="row__main">
            <h4 class="row__title">${h(pr.titre)}</h4>
            ${has(pr.description) ? `<p class="row__desc">${h(pr.description)}</p>` : ""}
            ${tags(pr.tags)}
          </div>
          <div class="row__meta">
            ${ctxBadge(pr.contexte)}
            ${has(pr.periode) ? `<span class="row__when">${h(pr.periode)}</span>` : ""}
            ${comps ? `<ul class="comps" aria-label="${T("Compétences du référentiel", "Framework skills")}">${comps}</ul>` : ""}
            ${nDocs ? `<span class="row__docs">${icon("clip")}${nDocs} ${T(nDocs > 1 ? "documents joints" : "document joint", nDocs > 1 ? "attached documents" : "attached document")}</span>` : ""}
          </div>
          ${media ? `<div class="row__media">${media}</div>` : ""}
          <span class="row__arrow" aria-hidden="true">${icon("arrow")}</span>
        </a>
        ${vid || yt ? `<button class="play" type="button" data-video="${esc(pr.video)}" aria-label="${T("Lire la vidéo :", "Play video:")} ${esc(txt(pr.titre))}">${icon("play")}<span>${T("Lire", "Play")}</span></button>` : ""}
      </li>`;
    })
    .join("");
  const rows = $$(".row", list);

  /* ----- Filtres par contexte ----- */
  const filters = $("#filters");
  const countEl = $("#listCount");
  const setCount = (n) => (countEl.textContent = String(n).padStart(2, "0"));
  setCount(all.length);
  const ctxs = [...new Set(all.map((pr) => pr.contexte).filter(Boolean))];
  if (ctxs.length > 1) {
    const count = (c) => all.filter((pr) => !c || pr.contexte === c).length;
    filters.innerHTML =
      `<span class="seg__thumb" aria-hidden="true"></span>` +
      [["", T("Toutes", "All")], ...ctxs.map((c) => [c, ctxLabel(c)])]
        .map(([v, l], i) => `<button type="button" aria-pressed="${i === 0}" data-ctx="${esc(v)}">${esc(l)}<sup>${count(v)}</sup></button>`)
        .join("");
    const thumb = $(".seg__thumb", filters);
    const place = () => {
      const b = $('button[aria-pressed="true"]', filters);
      thumb.style.setProperty("--x", b.offsetLeft + "px");
      thumb.style.setProperty("--w", b.offsetWidth + "px");
    };
    filters.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn || btn.getAttribute("aria-pressed") === "true") return;
      $$("button", filters).forEach((b) => b.setAttribute("aria-pressed", b === btn));
      place();
      const ctx = btn.dataset.ctx;
      let n = 0;
      rows.forEach((row) => {
        const show = !ctx || row.dataset.ctx === ctx;
        row._show = show;
        if (show) {
          n++;
          if (row.hidden) {
            row.hidden = false;
            row.classList.add("is-out");
            requestAnimationFrame(() => requestAnimationFrame(() => row.classList.remove("is-out")));
          } else {
            row.classList.remove("is-out");
          }
        } else if (!row.hidden) {
          row.classList.add("is-out");
          setTimeout(() => {
            if (!row._show) row.hidden = true;
          }, 280);
        }
      });
      setCount(n);
      setTimeout(() => PF.scan(list), 320);
    });
    place();
    addEventListener("resize", place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  } else {
    filters.hidden = true;
  }

  /* ----- Vidéos : aperçu au survol, lecteur en grand ----- */
  rows.forEach((row) => {
    const v = $(".row__media video", row);
    if (!v || reduceMotion || !finePointer) return;
    row.addEventListener("mouseenter", () => v.play().catch(() => {}));
    row.addEventListener("mouseleave", () => {
      v.pause();
      v.currentTime = 0;
    });
  });
  if (!finePointer && !reduceMotion && "IntersectionObserver" in window) {
    // Sur écran tactile : l'aperçu se lance quand la ligne est bien visible
    const vio = new IntersectionObserver(
      (entries) => entries.forEach((en) => (en.isIntersecting ? en.target.play().catch(() => {}) : en.target.pause())),
      { threshold: 0.6 }
    );
    $$(".row__media video", list).forEach((v) => vio.observe(v));
  }
  const modal = $("#videoModal");
  const modalBody = $("#modalBody");
  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".play");
    if (!btn) return;
    const src = btn.dataset.video;
    const yt = youtubeId(src);
    modalBody.innerHTML = yt
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0" title="${T("Vidéo YouTube", "YouTube video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
      : `<video src="${esc(src)}" controls autoplay playsinline></video>`;
    modal.showModal();
  });
  $("#modalClose").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => e.target === modal && modal.close()); // clic à côté de la vidéo
  modal.addEventListener("close", () => (modalBody.innerHTML = "")); // arrête la lecture

  /* ----- Transition vers la fiche : le titre cliqué devient le titre de la fiche ----- */
  list.addEventListener("click", (e) => {
    const a = e.target.closest(".row__link");
    if (!a) return;
    $$(".row__title", list).forEach((t) => (t.style.viewTransitionName = ""));
    $(".row__title", a).style.viewTransitionName = "fiche-title";
  });
  // Retour depuis une fiche (index.html#r-<id>) : on retrouve la ligne, brièvement mise en avant
  const back = /^#r-(.+)$/.exec(location.hash);
  const backRow = back && document.getElementById("r-" + decodeURIComponent(back[1]));
  if (backRow) {
    backRow.removeAttribute("data-reveal");
    backRow.classList.add("is-flash");
    const t = $(".row__title", backRow);
    t.style.viewTransitionName = "fiche-title";
    setTimeout(() => (t.style.viewTransitionName = ""), 1500);
    setTimeout(() => backRow.classList.remove("is-flash"), 2600); // rend son survol normal à la ligne
  }

  /* ----- Documents de l'épreuve ----- */
  const docsE5 = (D.documentsE5 || []).filter((d) => safeUrl(d.url) && has(d.label));
  if (docsE5.length) {
    $("#docsE5").innerHTML = docsE5
      .map((d) => `<li><a class="btn btn--sm" href="${esc(d.url)}" target="_blank" rel="noopener">${icon("download")}<span>${h(d.label)}</span></a></li>`)
      .join("");
  } else {
    $("#docsE5Wrap").hidden = true;
  }

  /* ================= Épreuve E6 ================= */
  const picks = ((D.epreuveE6 || {}).realisations || []).map((id) => all.find((pr) => pr.id === id)).filter(Boolean);
  $("#e6Selection").innerHTML = picks.length
    ? `<div class="e6">${picks
        .map(
          (pr, i) => `<article class="e6__card">
            <span class="e6__num" aria-hidden="true">${i + 1}</span>
            ${ctxBadge(pr.contexte)}
            <h3><a href="${ficheUrl(pr)}">${h(pr.titre)}</a></h3>
            ${has(pr.description) ? `<p>${h(pr.description)}</p>` : ""}
            ${tags(pr.tags)}
            <span class="link" aria-hidden="true">${T("Voir la fiche", "View details")}${icon("arrow")}</span>
          </article>`
        )
        .join("")}</div>`
    : `<p class="e6__empty">${icon("clock")}<span>${T("Les deux réalisations présentées à l'épreuve sont en cours de sélection.", "The two projects presented at the exam are being selected.")}</span></p>`;

  /* ================= Veille ================= */
  const vl = D.veille || {};
  if (has(vl.sujet)) {
    const tools = keep(vl.outils);
    const arts = (vl.articles || []).filter((a) => has(a.titre));
    const artHtml = (a) => {
      const inner = `<strong>${h(a.titre)}</strong><span class="when">${esc([txt(a.source), txt(a.date)].filter(Boolean).join(" · "))}</span>`;
      return `<li class="art">${safeUrl(a.url) ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">${inner}${icon("ext")}</a>` : `<div>${inner}<span></span></div>`}</li>`;
    };
    const empty = !tools.length && !arts.length;
    $("#veilleBox").innerHTML = `
      <div class="veille__topic" data-reveal>
        <p class="kicker">${T("Sujet de veille", "Watch topic")}</p>
        <h3>${h(vl.sujet)}</h3>
        ${has(vl.description) ? `<p>${h(vl.description)}</p>` : ""}
      </div>
      <div class="veille__side" data-reveal>
        ${tools.length ? `<p class="kicker">${T("Outils et sources", "Tools and sources")}</p>${tags(tools)}` : ""}
        ${empty ? `<p class="kicker">${T("Outils et sources", "Tools and sources")}</p><p class="veille__note">${T("Sources et articles en cours de sélection.", "Sources and articles are being selected.")}</p>` : ""}
      </div>
      ${arts.length ? `<div class="veille__arts" data-reveal><p class="kicker">${T("Articles récents", "Recent articles")}</p><ul>${arts.map(artHtml).join("")}</ul></div>` : ""}`;
  } else {
    $("#veille").hidden = true;
    $$('a[href="#veille"]').forEach((a) => (a.hidden = true));
  }

  /* ================= Parcours ================= */
  const NOW = /aujourd|present|présent|en cours/i;
  const tlItem = (it) => {
    const now = NOW.test(it.periode || "");
    return `<li class="tl__item${now ? " is-now" : ""}" data-reveal>
      ${has(it.periode) ? `<p class="tl__when">${h(it.periode)}${now ? `<b>${T("En cours", "Ongoing")}</b>` : ""}</p>` : ""}
      <h4 class="tl__title">${h(it.titre)}</h4>
      ${has(it.lieu) ? `<p class="tl__where">${h(it.lieu)}</p>` : ""}
      ${has(it.details) ? `<p class="tl__what">${h(it.details)}</p>` : ""}
      ${it.lien && safeUrl(it.lien.url) ? `<a class="link tl__link" href="${esc(it.lien.url)}">${h(String(it.lien.label || "").replace(/\s*[→↗]\s*$/, ""))}${icon("arrow")}</a>` : ""}
    </li>`;
  };
  const steps = (D.parcours || []).filter((it) => has(it.titre));
  $("#tlExp").innerHTML = steps.filter((it) => it.type !== "formation").map(tlItem).join("");
  $("#tlForm").innerHTML = steps.filter((it) => it.type === "formation").map(tlItem).join("");

  const certs = (D.certifications || []).filter((c) => has(c.nom));
  if (certs.length) {
    $("#certs").innerHTML = certs
      .map((c) => {
        const nom = safeUrl(c.lien) ? `<a class="link" href="${esc(c.lien)}" target="_blank" rel="noopener">${h(c.nom)}${icon("ext")}</a>` : h(c.nom);
        return `<li class="cert" data-reveal><span class="cert__name">${nom}</span><span class="cert__date">${h(c.annee)}</span><span class="cert__org">${h(c.organisme)}</span></li>`;
      })
      .join("");
  } else {
    $("#certsWrap").hidden = true;
  }

  /* ================= Contact ================= */
  const ct = D.contact || {};
  const status = $("#copied");
  // L'adresse n'apparaît jamais dans la page : elle est assemblée au moment du clic
  const emailAddr = () => (Array.isArray(ct.email) ? ct.email.join("@") : String(ct.email || ""));
  $("#emailLink").addEventListener("click", (e) => {
    e.preventDefault();
    const url = "mailto:" + emailAddr();
    if (window.top !== window.self) {
      // Dans un cadre (aperçu intégré), un lien mailto direct affiche une page blanche
      const w = window.open(url, "_blank", "noopener");
      if (!w) status.textContent = T("Utilise « Copier l'adresse » pour m'écrire.", "Use “Copy address” to write to me.");
    } else {
      location.href = url;
    }
  });
  $("#copyEmail").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(emailAddr());
      status.textContent = T("Adresse copiée", "Address copied");
    } catch (e) {
      status.textContent = T("Copie impossible sur ce navigateur.", "Copying is not possible in this browser.");
    }
    setTimeout(() => (status.textContent = ""), 2600);
  });

  const handle = (u) => {
    try {
      const x = new URL(u);
      return (x.hostname.replace(/^www\./, "") + x.pathname).replace(/\/$/, "");
    } catch (e) {
      return "";
    }
  };
  const socials = [
    ct.github && { url: ct.github, label: "GitHub", ico: "github" },
    ct.linkedin && { url: ct.linkedin, label: "LinkedIn", ico: "linkedin" },
    ct.autre && ct.autre.url && { url: ct.autre.url, label: txt(ct.autre.label) || T("Lien", "Link"), ico: "link" },
  ].filter((s) => s && safeUrl(s.url));
  $("#socials").innerHTML = socials
    .map(
      (s) => `<li class="social" data-reveal><a href="${esc(s.url)}" target="_blank" rel="noopener">${icon(s.ico)}<span class="social__name">${esc(s.label)}</span><span class="social__handle">${esc(handle(s.url))}</span>${icon("ext", "ico--ext")}</a></li>`
    )
    .join("");

  /* ================= Animations de la page ================= */

  /* ----- Chiffres clés : comptage à l'apparition ----- */
  const statsEl = $("#stats");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        cio.disconnect();
        $$("[data-count]", statsEl).forEach((el) => {
          const end = +el.dataset.count;
          const t0 = performance.now();
          const step = (now) => {
            const k = Math.min(1, (now - t0) / 1300);
            el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
            if (k < 1) requestAnimationFrame(step);
          };
          el.textContent = "0";
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.4 }
    );
    cio.observe(statsEl);
  }

  /* ----- Lien actif du menu selon la section visible ----- */
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) PF.setActive(en.target.id === "hero" ? "" : "#" + en.target.id);
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    $$("main > section[id]").forEach((s) => spy.observe(s));
  }

  /* ----- Portrait : léger effet de profondeur quand la souris bouge ----- */
  const hero = $("#hero");
  const pin = $(".portrait__in");
  if (finePointer && !reduceMotion && pin) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      pin.style.transform = `translate(${(-x * 18).toFixed(1)}px, ${(-y * 14).toFixed(1)}px)`;
    });
    hero.addEventListener("pointerleave", () => (pin.style.transform = ""));
  }

  /* ----- Outils communs aux animations dessinées (canvas) ----- */
  const accent = () => getComputedStyle(root).getPropertyValue("--accent").trim() || "#11656f";
  // Lance une animation qui se met en pause hors de l'écran ou quand l'onglet est caché
  function animate(canvas, scene) {
    const ctx = canvas.getContext("2d");
    let w = 0, h2 = 0, running = false, onScreen = false, last = 0;
    const paint = (dt) => scene.frame(ctx, w, h2, dt, accent());
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h2 = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h2 * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (scene.setup) scene.setup(w, h2);
      paint(0);
    };
    const loop = (ts) => {
      if (!running) return;
      const dt = last ? Math.min(50, ts - last) : 16;
      last = ts;
      paint(dt);
      requestAnimationFrame(loop);
    };
    const sync = () => {
      const should = !reduceMotion && onScreen && !document.hidden;
      if (should && !running) {
        running = true;
        last = 0;
        requestAnimationFrame(loop);
      } else if (!should) running = false;
    };
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync(); }).observe(canvas);
    else onScreen = true;
    document.addEventListener("visibilitychange", sync);
    new MutationObserver(() => paint(0)).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-palette", "style"] });
    let rt;
    addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(resize, 150);
    });
    resize();
    sync();
    return { paint: () => paint(0), canvas };
  }

  /* ----- Illustration « du son au réseau » -----
     Un signal audio (onde) est échantillonné, découpé en paquets, puis distribué par un
     commutateur : c'est le principe de l'audio sur IP (Dante), mon point d'entrée dans les réseaux. */
  function signalScene() {
    let t = 0, spawn = 0, lane = 0, sw = 0;
    const packets = []; // sur le câble principal : { x }
    const flights = []; // sur une branche : { lane, k } avec k de 0 à 1
    const pulses = [0, 0, 0];
    const TAU = Math.PI * 2;
    const geo = (w, hh) => {
      const cy = hh / 2;
      const xA = w * 0.34, xS = w * 0.66, xE = w - 16;
      return { cy, xA, xS, xE, ends: [0.17, 0.5, 0.83].map((k) => hh * k), xQ: xA - Math.min(120, w * 0.13), lambda: Math.max(64, Math.min(132, w * 0.13)) };
    };
    // Sinusoïde pure dont l'intensité varie lentement (modulation d'amplitude) :
    // chaque oscillation reste régulière, et l'enveloppe défile à la même vitesse que l'onde.
    const wave = (x, g, hh) => {
      const ph = (x * TAU) / g.lambda - t * 2.4;
      const env = 0.64 + 0.36 * Math.sin(ph / 4.5 + 1.2);
      return g.cy + hh * 0.3 * env * Math.sin(ph);
    };
    const bez = (g, i, k) => {
      const x0 = g.xS + 17, y0 = g.cy, x1 = g.xE - 9, y1 = g.ends[i], mx = (x0 + x1) / 2, u = 1 - k;
      return [u * u * u * x0 + 3 * u * u * k * mx + 3 * u * k * k * mx + k * k * k * x1, u * u * u * y0 + 3 * u * u * k * y0 + 3 * u * k * k * y1 + k * k * k * y1];
    };
    const rr = (ctx, x, y, w, hh, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + hh, r);
      ctx.arcTo(x + w, y + hh, x, y + hh, r);
      ctx.arcTo(x, y + hh, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };
    return {
      setup(w, hh) {
        if (!reduceMotion) return;
        // Image fixe représentative quand les animations sont désactivées
        const g = geo(w, hh);
        packets.length = flights.length = 0;
        for (let k = 0.15; k < 1; k += 0.3) packets.push({ x: g.xA + 14 + (g.xS - 22 - g.xA - 14) * k });
        flights.push({ lane: 0, k: 0.55 }, { lane: 2, k: 0.3 });
      },
      frame(ctx, w, hh, dt, color) {
        const g = geo(w, hh);
        const sec = dt / 1000;
        // --- mise à jour ---
        t += sec;
        spawn += dt;
        if (!reduceMotion && spawn > 520) {
          spawn = 0;
          packets.push({ x: g.xA + 14 });
        }
        const v = Math.max(64, w * 0.085);
        for (let i = packets.length - 1; i >= 0; i--) {
          packets[i].x += v * sec;
          if (packets[i].x >= g.xS - 22) {
            packets.splice(i, 1);
            flights.push({ lane: lane++ % 3, k: 0 });
            sw = 1;
          }
        }
        for (let i = flights.length - 1; i >= 0; i--) {
          flights[i].k += sec / 0.95;
          if (flights[i].k >= 1) {
            pulses[flights[i].lane] = 1;
            flights.splice(i, 1);
          }
        }
        sw = Math.max(0, sw - sec / 0.5);
        for (let i = 0; i < 3; i++) pulses[i] = Math.max(0, pulses[i] - sec / 0.8);

        // --- dessin ---
        ctx.clearRect(0, 0, w, hh);
        ctx.lineCap = ctx.lineJoin = "round";
        ctx.strokeStyle = ctx.fillStyle = color;

        // axe du signal
        ctx.globalAlpha = 0.16;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, g.cy);
        ctx.lineTo(g.xA - 6, g.cy);
        ctx.stroke();
        // onde continue
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= g.xQ; x += 1.5) {
          const y = wave(x, g, hh);
          if (x) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.lineTo(g.xQ, wave(g.xQ, g, hh));
        ctx.stroke();
        // fondu au bord gauche : l'onde arrive de l'extérieur du dessin sans être coupée net
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "destination-out";
        const fw = Math.min(48, w * 0.06);
        const fade = ctx.createLinearGradient(0, 0, fw, 0);
        fade.addColorStop(0, "rgba(0,0,0,1)");
        fade.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, fw, hh);
        ctx.restore();
        // onde estompée dans la zone d'échantillonnage
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = g.xQ; x <= g.xA - 6; x += 3) {
          const y = wave(x, g, hh);
          if (x === g.xQ) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        // échantillons : une tige et un point par mesure
        for (let x = g.xQ + 5; x < g.xA - 8; x += 11) {
          const y = wave(x, g, hh);
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x, g.cy);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(x, y, 2.6, 0, TAU);
          ctx.fill();
        }
        // convertisseur
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(g.xA + 3, g.cy, 8, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(g.xA + 3, g.cy, 2.6, 0, TAU);
        ctx.fill();

        // câble principal et paquets
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(g.xA + 13, g.cy);
        ctx.lineTo(g.xS - 19, g.cy);
        ctx.stroke();
        for (const pk of packets) {
          ctx.globalAlpha = 0.95 * Math.min(1, (pk.x - g.xA - 12) / 16);
          rr(ctx, pk.x - 8, g.cy - 4, 16, 8, 3);
          ctx.fill();
        }

        // branches vers les équipements
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 3; i++) {
          const x0 = g.xS + 17, x1 = g.xE - 9, mx = (x0 + x1) / 2;
          ctx.globalAlpha = 0.28;
          ctx.beginPath();
          ctx.moveTo(x0, g.cy);
          ctx.bezierCurveTo(mx, g.cy, mx, g.ends[i], x1, g.ends[i]);
          ctx.stroke();
        }
        for (const f of flights) {
          const [x, y] = bez(g, f.lane, f.k);
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, TAU);
          ctx.fill();
        }

        // commutateur
        ctx.globalAlpha = 0.1 + sw * 0.25;
        rr(ctx, g.xS - 16, g.cy - 16, 32, 32, 8);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.8;
        rr(ctx, g.xS - 16, g.cy - 16, 32, 32, 8);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          ctx.globalAlpha = 0.45 + 0.55 * (i === lane % 4 ? sw : 0);
          ctx.beginPath();
          ctx.arc(g.xS - 6 + (i % 2) * 12, g.cy - 6 + (i > 1 ? 12 : 0), 2, 0, TAU);
          ctx.fill();
        }

        // équipements
        for (let i = 0; i < 3; i++) {
          const y = g.ends[i], pz = pulses[i];
          if (pz > 0) {
            ctx.globalAlpha = pz * 0.45;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(g.xE, y, 7 + (1 - pz) * 13, 0, TAU);
            ctx.stroke();
          }
          ctx.globalAlpha = 0.14 + pz * 0.7;
          ctx.beginPath();
          ctx.arc(g.xE, y, 7, 0, TAU);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(g.xE, y, 7, 0, TAU);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    };
  }
  const signalCanvas = $("#signalCanvas");
  if (signalCanvas) animate(signalCanvas, signalScene());

  /* ----- Fond de l'accueil : vidéo, particules interactives ou autres scènes ----- */
  const heroVideo = $("#heroVideo");
  const heroCanvas = $("#heroCanvas");
  const hint = $("#heroHint");
  if (safeUrl(p.videoFond)) {
    heroVideo.src = p.videoFond;
    heroVideo.hidden = false;
    heroCanvas.hidden = true;
    hint.style.visibility = "hidden";
    if (reduceMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    }
  } else {
    const fond = root.dataset.fond;
    if (fond === "particules") initParticles(heroCanvas);
    else if (fond === "reseau") animate(heroCanvas, networkScene());
    else if (fond === "ondes") animate(heroCanvas, wavesScene());
    else heroCanvas.hidden = true; // grille, degrade, aucun : fonds en CSS
  }

  /* Fond « réseau » : topologie fixe, des paquets circulent lentement entre les nœuds */
  function networkScene() {
    let nodes = [], edges = [], packets = [];
    return {
      setup(w, hh) {
        const step = Math.max(110, Math.min(w, hh) / 4.5);
        nodes = [];
        for (let y = step / 2; y < hh; y += step)
          for (let x = step / 2; x < w; x += step)
            if (Math.random() < 0.72)
              nodes.push({ x: x + (Math.random() - 0.5) * step * 0.6, y: y + (Math.random() - 0.5) * step * 0.6, hub: Math.random() < 0.12, glow: 0 });
        edges = [];
        nodes.forEach((a, i) => {
          nodes
            .map((b, j) => [j, Math.hypot(a.x - b.x, a.y - b.y)])
            .filter(([j]) => j > i)
            .sort((m, n) => m[1] - n[1])
            .slice(0, 2)
            .forEach(([j, d]) => d < step * 1.7 && edges.push({ a: i, b: j, d }));
        });
        packets = [];
      },
      frame(ctx, w, hh, dt, color) {
        ctx.clearRect(0, 0, w, hh);
        ctx.strokeStyle = ctx.fillStyle = color;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.16;
        ctx.beginPath();
        for (const e of edges) {
          ctx.moveTo(nodes[e.a].x, nodes[e.a].y);
          ctx.lineTo(nodes[e.b].x, nodes[e.b].y);
        }
        ctx.stroke();
        if (edges.length && packets.length < Math.max(3, edges.length / 8) && Math.random() < dt / 260) {
          packets.push({ e: edges[(Math.random() * edges.length) | 0], k: 0, fwd: Math.random() < 0.5 });
        }
        for (let i = packets.length - 1; i >= 0; i--) {
          const pk = packets[i], A = nodes[pk.fwd ? pk.e.a : pk.e.b], B = nodes[pk.fwd ? pk.e.b : pk.e.a];
          pk.k += (dt * 0.07) / pk.e.d;
          if (pk.k >= 1) {
            B.glow = 1;
            packets.splice(i, 1);
            continue;
          }
          const x = A.x + (B.x - A.x) * pk.k, y = A.y + (B.y - A.y) * pk.k;
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.15;
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        for (const n of nodes) {
          n.glow = Math.max(0, n.glow - dt / 900);
          ctx.globalAlpha = 0.35 + n.glow * 0.6;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.hub ? 3.4 : 2, 0, Math.PI * 2);
          ctx.fill();
          if (n.hub) {
            ctx.globalAlpha = 0.25;
            ctx.beginPath();
            ctx.arc(n.x, n.y, 7, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
      },
    };
  }

  /* Fond « ondes » : formes d'onde sonores qui ondulent lentement */
  function wavesScene() {
    let t = 0;
    return {
      frame(ctx, w, hh, dt, color) {
        t += dt;
        ctx.clearRect(0, 0, w, hh);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        for (let k = 0; k < 4; k++) {
          const amp = hh * (0.05 + k * 0.022), f = 0.0042 + k * 0.0011, ph = t * 0.00035 * (k + 1), y0 = hh * (0.62 + k * 0.045);
          ctx.globalAlpha = 0.1 + k * 0.06;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 4) {
            const y = y0 + (Math.sin(x * f + ph) + 0.35 * Math.sin(x * f * 2.4 - ph * 1.6)) * amp * Math.sin((x / w) * Math.PI);
            if (x) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    };
  }

  /* Fond « particules » : un réseau vivant. La souris attire les nœuds ; un clic lance un « ping »
     dont l'onde allume les nœuds qu'elle traverse. */
  function initParticles(canvas) {
    const ctx = canvas.getContext("2d");
    const LINK = 124, MOUSE_R = 180, MAX = 150, PING_R = 300, PING_MS = 1500;
    let w = 0, hh = 0, pts = [], color = accent(), running = false, onScreen = true, lastTs = 0;
    const mouse = { x: -1e4, y: -1e4 };
    const waves = [];
    const spawn = (x, y) => ({
      x: x ?? Math.random() * w,
      y: y ?? Math.random() * hh,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 1.6 + 0.8,
      glow: 0, // 0 → 1 : nœud « touché » par l'onde du ping
    });
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      hh = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(hh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: Math.round(Math.min(120, (w * hh) / 10500)) }, () => spawn());
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, hh);
      ctx.fillStyle = ctx.strokeStyle = color;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const g = Math.max(a.glow, b.glow);
            ctx.globalAlpha = (1 - Math.sqrt(d2) / LINK) * (0.35 + g * 0.55);
            ctx.lineWidth = 1 + g * 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < MOUSE_R) {
          ctx.globalAlpha = (1 - md / MOUSE_R) * 0.7;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r * (1 + a.glow * 1.2), 0, Math.PI * 2);
        ctx.fill();
        if (a.glow > 0.05) {
          ctx.globalAlpha = a.glow * 0.25; // halo du nœud touché
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r + 6 + (1 - a.glow) * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Ping : trois anneaux qui s'élargissent en ralentissant, et un point central qui s'éteint
      for (const wv of waves) {
        for (let k = 0; k < 3; k++) {
          const t = wv.t - k * 0.12;
          if (t <= 0 || t >= 1) continue;
          ctx.globalAlpha = (1 - t) * (0.55 - k * 0.15);
          ctx.lineWidth = 2 - k * 0.5;
          ctx.beginPath();
          ctx.arc(wv.x, wv.y, (1 - Math.pow(1 - t, 3)) * PING_R, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = Math.max(0, 1 - wv.t * 3) * 0.8;
        ctx.beginPath();
        ctx.arc(wv.x, wv.y, 3 + wv.t * 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function update(dt) {
      // Avancée des pings : un nœud s'allume quand le front de l'onde le dépasse
      for (let i = waves.length - 1; i >= 0; i--) {
        const wv = waves[i];
        wv.t += dt / PING_MS;
        const front = (1 - Math.pow(1 - Math.min(wv.t, 1), 3)) * PING_R;
        for (const a of pts) {
          if (wv.hit.has(a)) continue;
          const dx = a.x - wv.x, dy = a.y - wv.y, d = Math.hypot(dx, dy) || 1;
          if (d <= front) {
            wv.hit.add(a);
            const f = 1 - d / PING_R;
            a.glow = Math.max(a.glow, 0.4 + f * 0.6);
            a.vx += (dx / d) * f * 1.1; // légère poussée, sans éparpiller
            a.vy += (dy / d) * f * 1.1;
          }
        }
        if (wv.t > 1.3) waves.splice(i, 1);
      }
      for (const a of pts) {
        a.glow = Math.max(0, a.glow - dt / 900);
        const dx = mouse.x - a.x, dy = mouse.y - a.y, d = Math.hypot(dx, dy);
        if (d < MOUSE_R && d > 1) {
          a.vx += (dx / d) * 0.02; // attirée par la souris
          a.vy += (dy / d) * 0.02;
        }
        a.vx += (Math.random() - 0.5) * 0.03;
        a.vy += (Math.random() - 0.5) * 0.03;
        a.vx *= 0.985;
        a.vy *= 0.985;
        const sp = Math.hypot(a.vx, a.vy);
        if (sp > 2.5) {
          a.vx *= 2.5 / sp;
          a.vy *= 2.5 / sp;
        }
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) {
          a.vx *= -1;
          a.x = Math.min(Math.max(a.x, 0), w);
        }
        if (a.y < 0 || a.y > hh) {
          a.vy *= -1;
          a.y = Math.min(Math.max(a.y, 0), hh);
        }
      }
    }
    function loop(ts) {
      if (!running) return;
      const dt = lastTs ? Math.min(50, ts - lastTs) : 16;
      lastTs = ts;
      update(dt);
      draw();
      requestAnimationFrame(loop);
    }
    const sync = () => {
      const should = !reduceMotion && onScreen && !document.hidden;
      if (should && !running) {
        running = true;
        lastTs = 0;
        requestAnimationFrame(loop);
      } else if (!should) running = false;
    };

    const zone = canvas.parentElement; // toute la zone d'accueil
    const at = (e) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    zone.addEventListener("pointermove", (e) => {
      [mouse.x, mouse.y] = at(e);
      if (reduceMotion) draw();
    });
    zone.addEventListener("pointerleave", () => {
      mouse.x = mouse.y = -1e4;
      if (reduceMotion) draw();
    });
    zone.addEventListener("click", (e) => {
      if (e.target.closest("a, button") || String(getSelection()).length) return;
      const [x, y] = at(e);
      // « Ping » : un nouveau nœud rejoint le réseau et une onde se propage
      if (pts.length < MAX) {
        const q = spawn(x, y);
        q.vx = q.vy = 0;
        q.glow = 1;
        pts.push(q);
      }
      if (waves.length < 4) waves.push({ x, y, t: 0, hit: new Set() });
      if (reduceMotion) {
        for (const a of pts) if (Math.hypot(a.x - x, a.y - y) < PING_R) a.glow = 1;
        draw();
        for (const a of pts) a.glow = 0;
      }
    });

    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync(); }).observe(canvas);
    document.addEventListener("visibilitychange", sync);
    new MutationObserver(() => {
      color = accent();
      draw();
    }).observe(root, { attributes: true, attributeFilter: ["data-theme", "data-palette", "style"] });
    let rt;
    addEventListener("resize", () => {
      clearTimeout(rt);
      rt = setTimeout(resize, 150);
    });
    resize();
    sync();
  }

  /* ================= Mise en place finale ================= */
  // Arrivée sur une ancre (#projets, #r-…) : position exacte dès le premier affichage
  if (location.hash.length > 1) {
    let target = null;
    try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
    if (target) target.scrollIntoView({ behavior: "instant", block: target.classList.contains("row") ? "center" : "start" });
  }
  PF.finish();
})();
