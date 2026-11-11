/* Fiche détaillée d'une réalisation : realisation.html?id=<id> */
(function () {
  "use strict";
  const PF = window.PF;
  const { D, T, DRAFT, $, esc, txt, has, h, keep, safeUrl, ext, youtubeId, icon, tags, ctxBadge, fullName } = PF;
  const num = (i) => String(i + 1).padStart(2, "0");

  const id = new URLSearchParams(location.search).get("id");
  const list = PF.projects();
  const idx = list.findIndex((p) => p.id === id);
  const box = $("#fiche");

  if (idx === -1) {
    document.title = `${T("Réalisation introuvable", "Project not found")} — ${fullName}`;
    box.innerHTML = `<div class="fiche-empty">
      <p class="kicker">404</p>
      <h1 class="fiche-title">${T("Réalisation introuvable", "Project not found")}</h1>
      <p class="fiche-lead">${T("Cette fiche n'existe pas ou a été renommée.", "This page doesn't exist or has been renamed.")}</p>
      <a class="btn btn--primary" href="index.html#projets"><span>${T("Voir toutes les réalisations", "See all projects")}</span>${icon("arrow", "ico--move")}</a>
    </div>`;
    PF.finish();
    return;
  }

  const pr = list[idx];
  const f = pr.fiche || {};
  const ref = D.referentiel || [];
  const ficheUrl = (p) => `realisation.html?id=${encodeURIComponent(p.id)}`;
  document.title = `${txt(pr.titre)} — ${fullName}`;
  // Le lien de retour ramène sur la ligne de cette réalisation dans la liste
  $("#backLink").href = `index.html#r-${encodeURIComponent(pr.id)}`;

  /* ---------- Média ---------- */
  const yt = youtubeId(pr.video);
  let media = "";
  if (yt) {
    media = `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?rel=0" title="${T("Vidéo :", "Video:")} ${esc(txt(pr.titre))}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
  } else if (safeUrl(pr.video)) {
    media = `<video src="${esc(pr.video)}"${safeUrl(pr.image) ? ` poster="${esc(pr.image)}"` : ""} controls playsinline preload="metadata"></video>`;
  } else if (safeUrl(pr.image)) {
    media = `<img src="${esc(pr.image)}" alt="${T("Aperçu de", "Preview of")} ${esc(txt(pr.titre))}" />`;
  }

  /* ---------- Documents et productions ---------- */
  const docs = (pr.documents || []).filter((d) => safeUrl(d.url) && has(d.label));
  const previewable = (e) => ["pdf", "png", "jpg", "jpeg", "webp", "gif", "svg", "txt", "md"].includes(e);
  const docsHtml = docs.length
    ? `<ul class="docs">${docs
        .map((d, i) => {
          const e = ext(d.url);
          const web = /^https?:/.test(d.url);
          return `<li class="doc">
            <span class="doc__type" aria-hidden="true">${esc((web && !e ? "web" : e || "doc").slice(0, 4).toUpperCase())}</span>
            <span class="doc__info"><strong>${h(d.label)}</strong>${has(d.description) ? `<small>${h(d.description)}</small>` : ""}</span>
            <span class="doc__actions">
              ${previewable(e) ? `<button class="btn btn--sm" type="button" data-doc="${i}">${icon("eye")}<span>${T("Aperçu", "Preview")}</span></button>` : ""}
              <a class="btn btn--sm" href="${esc(d.url)}" target="_blank" rel="noopener"${web ? "" : " download"}>${icon(web ? "ext" : "download")}<span>${web ? T("Ouvrir", "Open") : T("Télécharger", "Download")}</span></a>
            </span>
          </li>`;
        })
        .join("")}</ul>`
    : DRAFT
      ? `<p class="docs-empty"><mark class="ph">[Aucun document : dépose tes fichiers dans docs/${esc(pr.id)}/ puis déclare-les dans content.js]</mark></p>`
      : "";

  /* ---------- Sections numérotées (seules celles qui ont du contenu sont affichées) ---------- */
  let n = 0;
  const block = (title, html, extra = "", attr = "") =>
    html ? `<section class="block"${attr} data-reveal><h2 class="block__h"><span class="n">${num(n++)}</span><span>${title}</span>${extra}</h2>${html}</section>` : "";
  const objectifs = keep(f.objectifs);
  const etapes = keep(f.etapes);
  const main = [
    block(T("Contexte", "Context"), has(f.contexte) ? `<p>${h(f.contexte)}</p>` : ""),
    block(
      T("Objectifs", "Objectives"),
      objectifs.length ? `<ul class="checks">${objectifs.map((o) => `<li><span class="ok">${icon("check")}</span><span>${h(o)}</span></li>`).join("")}</ul>` : ""
    ),
    block(T("Environnement technique", "Technical environment"), tags(f.environnement)),
    block(T("Mise en œuvre", "Implementation"), etapes.length ? `<ol class="steps">${etapes.map((e) => `<li>${h(e)}</li>`).join("")}</ol>` : ""),
    block(T("Résultats et tests", "Results and tests"), has(f.resultats) ? `<p class="callout">${h(f.resultats)}</p>` : ""),
    block(T("Documents et productions", "Documents and deliverables"), docsHtml, docs.length ? `<span class="count">${docs.length}</span>` : "", ' id="documents"'),
  ].join("");

  /* ---------- Compétences ---------- */
  const mine = (pr.competences || []).filter((k) => ref[k - 1]);
  const acc = mine
    .map(
      (k) => `<details><summary><span class="code">C${k}</span><span>${h(ref[k - 1].nom)}</span>${icon("plus")}</summary><ul>${keep(ref[k - 1].details)
        .map((d) => `<li>${h(d)}</li>`)
        .join("")}</ul></details>`
    )
    .join("");
  // Épreuve E6 : sous-compétences du bloc 2 SISR, numérotées de 1 à 17
  let k6 = 0;
  const subsE6 = (D.referentielE6 || []).flatMap((c) => c.details.map((d) => ({ num: ++k6, txt: d })));
  const e6 = (pr.competencesE6 || [])
    .map((k) => subsE6.find((x) => x.num === k))
    .filter(Boolean)
    .map((x) => `<li><span class="code">${x.num}</span><span>${h(x.txt)}</span></li>`)
    .join("");

  const rs = D.rapportStage;
  const links = [
    pr.contexte === "pro-1" && rs && safeUrl(rs.url) && `<a class="btn btn--sm btn--primary" href="${esc(rs.url)}">${icon("book")}<span>${h(rs.label)}</span></a>`,
    safeUrl(pr.lien) && `<a class="btn btn--sm" href="${esc(pr.lien)}" target="_blank" rel="noopener"><span>${T("Voir la démo", "Live demo")}</span>${icon("ext")}</a>`,
    safeUrl(pr.code) && `<a class="btn btn--sm" href="${esc(pr.code)}" target="_blank" rel="noopener">${icon("github")}<span>${T("Code source", "Source code")}</span></a>`,
  ]
    .filter(Boolean)
    .join("");

  const ctxLong = {
    formation: T("En cours de formation", "During coursework"),
    "pro-1": T("Stage — 1re année", "Internship — 1st year"),
    "pro-2": T("Alternance — 2e année", "Work-study — 2nd year"),
  };
  const prev = list[(idx - 1 + list.length) % list.length];
  const next = list[(idx + 1) % list.length];

  box.innerHTML = `
    <header class="fiche-head">
      <p class="fiche-kicker">${ctxBadge(pr.contexte)}<span class="when">${T("Réalisation", "Project")} ${num(idx)} / ${num(list.length - 1)}</span></p>
      <h1 class="fiche-title">${h(pr.titre)}</h1>
      ${has(pr.description) ? `<p class="fiche-lead">${h(pr.description)}</p>` : ""}
      ${tags(pr.tags)}
      <dl class="fiche-meta" data-reveal>
        <div><dt class="kicker">${T("Contexte", "Context")}</dt><dd>${esc(ctxLong[pr.contexte] || pr.contexte || "—")}</dd></div>
        <div><dt class="kicker">${T("Période", "Period")}</dt><dd>${h(pr.periode) || "—"}</dd></div>
        <div><dt class="kicker">${T("Compétences E5", "E5 skills")}</dt><dd>${mine.length ? `<ul class="comps">${mine.map((k) => `<li class="comp" title="${esc(txt(ref[k - 1].nom))}">C${k}</li>`).join("")}</ul>` : "—"}</dd></div>
        <div><dt class="kicker">${T("Documents", "Documents")}</dt><dd>${docs.length ? `<a class="link" href="#documents">${docs.length} ${T(docs.length > 1 ? "documents joints" : "document joint", docs.length > 1 ? "attached documents" : "attached document")}</a>` : "—"}</dd></div>
      </dl>
    </header>
    ${media ? `<div class="fiche-media" data-reveal>${media}</div>` : ""}
    <div class="fiche-body">
      <div class="fiche-main">${main}</div>
      <aside class="fiche-side">
        ${acc ? `<div class="side" data-reveal><h2 class="side__h kicker">${T("Compétences mobilisées — E5", "Skills used — E5")}</h2><div class="acc">${acc}</div></div>` : ""}
        ${e6 ? `<div class="side" data-reveal><h2 class="side__h kicker">${T("Compétences E6 — bloc 2 SISR", "E6 skills — SISR block 2")}</h2><ul class="e6list">${e6}</ul></div>` : ""}
        ${links ? `<div class="side side--links" data-reveal><h2 class="side__h kicker">${T("Liens", "Links")}</h2><div class="side__links">${links}</div></div>` : ""}
      </aside>
    </div>
    ${
      list.length > 1
        ? `<nav class="pager" aria-label="${T("Autres réalisations", "Other projects")}">
      <a href="${ficheUrl(prev)}"><small>${icon("back")}${T("Précédente", "Previous")}</small><strong>${h(prev.titre)}</strong></a>
      <a href="${ficheUrl(next)}"><small>${T("Suivante", "Next")}${icon("arrow")}</small><strong>${h(next.titre)}</strong></a>
    </nav>`
        : ""
    }`;

  /* ---------- Aperçu des documents ---------- */
  const modal = $("#docModal");
  const body = $("#docBody");
  box.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-doc]");
    if (!btn) return;
    const d = docs[+btn.dataset.doc];
    const e2 = ext(d.url);
    body.innerHTML = ["pdf", "txt", "md"].includes(e2)
      ? `<iframe src="${esc(d.url)}" title="${esc(txt(d.label))}"></iframe>`
      : `<img src="${esc(d.url)}" alt="${esc(txt(d.label))}" />`;
    modal.showModal();
  });
  $("#docClose").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => e.target === modal && modal.close());
  modal.addEventListener("close", () => (body.innerHTML = ""));

  // À l'impression, le détail de chaque compétence est déplié
  addEventListener("beforeprint", () =>
    PF.$$("details", box).forEach((d) => {
      d.dataset.was = d.open ? "1" : "";
      d.open = true;
    })
  );
  addEventListener("afterprint", () => PF.$$("details", box).forEach((d) => (d.open = d.dataset.was === "1")));

  PF.finish();
})();
