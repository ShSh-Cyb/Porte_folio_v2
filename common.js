/*
 * Code partagé par toutes les pages.
 *  - PF : fonctions utilitaires (texte, icônes, mode brouillon, animations communes)
 *  - en-tête, menu plein écran, langue, thème clair / sombre, police « Aa »
 */
(function () {
  "use strict";
  const root = document.documentElement;
  const D = window.PORTFOLIO || {};
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const T = window.T || ((fr) => fr);
  const DRAFT = !!window.DRAFT;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Texte ---------- */
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const PH = /\[[^\]]*\]/g;
  // Texte tel qu'il est publié : sans les passages « [ … ] » encore à compléter.
  // En mode brouillon (?brouillon=1), ces passages sont conservés et surlignés.
  const txt = (s) => {
    s = String(s ?? "").trim();
    if (DRAFT || !/\[[^\]]*\]/.test(s)) return s;
    return s
      .replace(PH, " ")
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([.,])/g, "$1")
      .replace(/^[\s—–·:;,.-]+|[\s—–·:;,-]+$/g, "")
      .trim();
  };
  const has = (s) => !!txt(s);
  const h = (s) => {
    const e = esc(txt(s));
    return DRAFT ? e.replace(PH, (m) => `<mark class="ph">${m}</mark>`) : e;
  };
  const keep = (list) => (list || []).filter(has);

  /* ---------- Liens et fichiers ---------- */
  const safeUrl = (u) => (/^(https?:|\.?\/|assets\/|docs\/|[\w-]+\.html(\?|#|$)|[\w-]+\.(pdf|png|jpe?g|webp|svg|gif|mp4|webm)$)/i.test(u || "") ? u : "");
  const ext = (u) => (String(u).split(/[?#]/)[0].match(/\.(\w+)$/) || [, ""])[1].toLowerCase();
  const youtubeId = (u) => {
    const m = String(u || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    return m ? m[1] : "";
  };

  /* ---------- Icônes (trait fin, 24 × 24) ---------- */
  const ICONS = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    ext: '<path d="M7 17 17 7M8 7h9v9"/>',
    check: '<path d="M5 12.5l4.500 4.500L19 7.500"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    eye: '<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    clip: '<path d="M21 11.500l-8.600 8.600a5.500 5.500 0 0 1-7.800-7.800l8.600-8.600a3.700 3.700 0 0 1 5.200 5.200l-8.600 8.600a1.800 1.800 0 0 1-2.600-2.600l7.900-7.900"/>',
    book: '<path d="M12 6c-2-1.500-4.500-2-8-2v14c3.500 0 6 .5 8 2 2-1.500 4.500-2 8-2V4c-3.500 0-6 .5-8 2zM12 6v14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    print: '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    github: '<path d="M12 .5a12 12 0 0 0-3.800 23.400c.6.1.8-.3.8-.6v-2c-3.300.7-4-1.600-4-1.600-.6-1.400-1.400-1.800-1.400-1.800-1-.7.1-.7.1-.7 1.200.1 1.800 1.200 1.800 1.200 1 1.800 2.800 1.300 3.500 1 .1-.8.4-1.300.7-1.600-2.700-.3-5.500-1.300-5.500-6 0-1.200.5-2.300 1.300-3.100-.2-.4-.6-1.600 0-3.200 0 0 1-.3 3.300 1.200a11.500 11.500 0 0 1 6 0C17.300 4.700 18.300 5 18.300 5c.6 1.600.2 2.800 0 3.200.8.8 1.300 1.900 1.300 3.100 0 4.600-2.800 5.600-5.500 5.900.4.4.8 1.100.8 2.200v3.300c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"/>',
    linkedin: '<path d="M20.400 20.500h-3.600v-5.600c0-1.300 0-3-1.800-3s-2.100 1.400-2.100 2.900v5.700H9.300V9h3.400v1.600h.1c.5-.9 1.600-1.800 3.400-1.800 3.600 0 4.300 2.400 4.300 5.500v6.200zM5.300 7.400a2.100 2.100 0 1 1 0-4.200 2.100 2.100 0 0 1 0 4.200zM7.100 20.500H3.500V9h3.600v11.500zM22.200 0H1.800C.8 0 0 .8 0 1.700v20.600c0 .9.8 1.700 1.800 1.700h20.400c1 0 1.800-.8 1.800-1.700V1.700C24 .8 23.200 0 22.200 0z"/>',
  };
  const FILLED = { play: 1, github: 1, linkedin: 1 };
  const icon = (name, cls = "") =>
    `<svg class="ico ${FILLED[name] ? "ico--fill " : ""}${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  /* ---------- Petits composants ---------- */
  const tags = (list) => {
    const items = keep(list);
    return items.length ? `<ul class="tags">${items.map((t) => `<li class="tag">${h(t)}</li>`).join("")}</ul>` : "";
  };
  const ctxLabel = (c) =>
    ({
      formation: T("Formation", "Coursework"),
      "pro-1": T("Stage — 1re année", "Internship — 1st year"),
      "pro-2": T("Alternance — 2e année", "Work-study — 2nd year"),
    })[c] || c;
  const ctxBadge = (c) => (c ? `<span class="ctx${c !== "formation" ? " ctx--pro" : ""}">${esc(ctxLabel(c))}</span>` : "");

  const profil = D.profil || {};
  const fullName = `${profil.prenom || ""} ${profil.nom || ""}`.trim();
  // Réalisations publiées : celles qui ont un identifiant et un vrai titre.
  // Ordre d'affichage : alternance, puis stage, puis formation (l'ordre de content.js est gardé dans chaque groupe).
  const RANK = { "pro-2": 0, "pro-1": 1, formation: 2 };
  const projects = () =>
    (D.projets || [])
      .filter((p) => p.id && has(p.titre))
      .map((p, i) => [p, i])
      .sort((a, b) => (RANK[a[0].contexte] ?? 3) - (RANK[b[0].contexte] ?? 3) || a[1] - b[1])
      .map((x) => x[0]);

  /* ---------- Apparition au défilement ---------- */
  const revealed = (el) => {
    el.removeAttribute("data-reveal");
    el.classList.remove("in");
    el.style.transitionDelay = "";
  };
  let io = null;
  const scan = (scope) => {
    const els = $$("[data-reveal]:not(.in)", scope);
    if (reduceMotion || !("IntersectionObserver" in window)) return els.forEach(revealed);
    io =
      io ||
      new IntersectionObserver(
        (entries) => {
          let k = 0; // les éléments qui arrivent ensemble apparaissent en cascade
          for (const en of entries) {
            if (!en.isIntersecting) continue;
            const el = en.target;
            io.unobserve(el);
            const delay = Math.min(k++, 8) * 70;
            el.style.transitionDelay = delay + "ms";
            el.classList.add("in");
            setTimeout(() => revealed(el), delay + 1500);
          }
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
      );
    els.forEach((el) => io.observe(el));
  };

  /* ---------- Défilement : progression, en-tête, lignes de temps ---------- */
  const head = $(".head");
  const bar = $(".progress span");
  let lines = [];
  const refreshLines = () => (lines = $$(".tl, .steps"));
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`;
    if (head) head.classList.toggle("is-stuck", y > 12);
    const mark = innerHeight * 0.64; // ligne d'activation : aux deux tiers de l'écran
    for (const tl of lines) {
      const r = tl.getBoundingClientRect();
      if (r.top > innerHeight || !r.height) continue;
      tl.style.setProperty("--p", Math.max(0, Math.min(1, (mark - r.top) / r.height)).toFixed(3));
      for (const li of tl.children) li.classList.toggle("is-on", li.getBoundingClientRect().top < mark);
    }
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  /* ---------- Boutons « aimantés » ---------- */
  const magnetic = (scope) => {
    if (!finePointer || reduceMotion) return;
    $$("[data-magnetic]", scope).forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = `translate(${(x * 12).toFixed(1)}px, ${(y * 9).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  };

  /* ---------- Traduction des textes fixes de la page ---------- */
  if (window.translateDOM) window.translateDOM(document.body);

  /* ---------- Navigation : lien actif et trait qui glisse ---------- */
  const nav = $("#nav");
  const ind = $(".nav__ind");
  const placeInd = () => {
    if (!nav || !ind) return;
    const cur = $('a[aria-current="true"]', nav);
    if (!cur || !cur.offsetWidth) return ind.style.setProperty("--o", 0);
    ind.style.setProperty("--x", cur.offsetLeft + 12 + "px");
    ind.style.setProperty("--w", Math.max(0, cur.offsetWidth - 24) + "px");
    ind.style.setProperty("--o", 1);
  };
  const setActive = (href) => {
    if (!nav) return;
    $$("a", nav).forEach((a) => (a.getAttribute("href") === href ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    placeInd();
  };
  addEventListener("resize", placeInd);

  /* ---------- Menu plein écran (mobile, tablette) ---------- */
  const menu = $("#menu");
  const toggle = $("#navToggle");
  if (menu && toggle && nav) {
    menu.innerHTML = `<nav class="menu__nav" aria-label="Menu">${$$("a", nav)
      .map(
        (a, i) =>
          `<a href="${esc(a.getAttribute("href"))}" style="--i:${i}"><span class="mono">${String(i + 1).padStart(2, "0")}</span><span>${esc(a.textContent)}</span></a>`
      )
      .join("")}</nav>
      <p class="menu__foot"><span>${esc(fullName)}</span><span class="mono">${esc(txt(profil.localisation))}</span></p>`;
    const setMenu = (open) => {
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", open);
      toggle.setAttribute("aria-label", T(open ? "Fermer le menu" : "Ouvrir le menu"));
      $("span", toggle).textContent = T(open ? "Fermer" : "Menu");
    };
    toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    menu.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
    matchMedia("(min-width: 1024px)").addEventListener("change", (e) => e.matches && setMenu(false));
  }

  /* ---------- Bouton de langue FR / EN ---------- */
  const langBtn = $("#langBtn");
  if (langBtn) {
    const en = window.LANG === "en";
    langBtn.textContent = en ? "FR" : "EN";
    langBtn.title = en ? "Version française" : "English version";
    langBtn.setAttribute("aria-label", langBtn.title);
    langBtn.setAttribute("lang", en ? "fr" : "en");
    langBtn.addEventListener("click", () => {
      try { localStorage.setItem("lang", en ? "fr" : "en"); } catch (e) {}
      const u = new URL(location.href);
      u.searchParams.delete("lang");
      if (!en) u.searchParams.set("lang", "en"); // garde le choix même sans stockage local
      location.href = u.toString();
    });
  }

  /* ---------- Thème clair / sombre : révélation circulaire depuis le bouton ---------- */
  const themeBtn = $("#themeBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      const apply = () => {
        root.dataset.theme = next;
        root.style.colorScheme = next;
        try { localStorage.setItem("theme", next); } catch (e) {}
      };
      if (!document.startViewTransition || reduceMotion) return apply();
      const r = themeBtn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add("theme-vt");
      const vt = document.startViewTransition(apply);
      vt.ready
        .then(() =>
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
            { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
          )
        )
        .catch(() => {});
      vt.finished.finally(() => root.classList.remove("theme-vt"));
    });
  }

  /* ---------- Police adaptée à la dyslexie (bouton « Aa ») ---------- */
  const dysBtn = $("#dysBtn");
  if (dysBtn) {
    const sync = () => {
      const on = root.dataset.dys === "1";
      dysBtn.setAttribute("aria-pressed", on);
      dysBtn.setAttribute("aria-label", T(on ? "Désactiver la police OpenDyslexic" : "Activer la police OpenDyslexic, adaptée à la dyslexie"));
    };
    dysBtn.addEventListener("click", () => {
      if (root.dataset.dys === "1") delete root.dataset.dys;
      else root.dataset.dys = "1";
      try { localStorage.setItem("dys", root.dataset.dys === "1" ? "1" : "0"); } catch (e) {}
      sync();
      placeInd();
    });
    sync();
  }

  /* ---------- Pied de page ---------- */
  const footerTxt = $("#footerTxt");
  if (footerTxt) footerTxt.textContent = `© ${new Date().getFullYear()} ${fullName}`;

  /* ---------- Fin du rendu d'une page : à appeler quand le contenu est en place ---------- */
  const finish = () => {
    if (window.translateDOM) window.translateDOM(document.body);
    scan(document);
    magnetic(document);
    refreshLines();
    update();
    placeInd();

    if (DRAFT && !$(".draft")) {
      const n = $$("mark.ph").length;
      const u = new URL(location.href);
      u.searchParams.set("brouillon", "0");
      document.body.insertAdjacentHTML(
        "beforeend",
        `<p class="draft" data-i18n-skip><span><b>Mode brouillon</b> · ${n} passage${n > 1 ? "s" : ""} à compléter sur cette page</span><a href="${esc(u.pathname + u.search)}">Quitter</a></p>`
      );
    }

    // L'entrée en scène démarre quand les polices sont prêtes (sans attendre plus d'une seconde)
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise((res) => setTimeout(res, 1000))]).then(() =>
      requestAnimationFrame(() => {
        root.classList.add("ready");
        placeInd();
        update();
        setTimeout(() => root.classList.add("smooth"), 600);
      })
    );
  };

  window.PF = {
    D, T, DRAFT, $, $$, esc, txt, has, h, keep, safeUrl, ext, youtubeId, icon, tags, ctxLabel, ctxBadge,
    fullName, projects, reduceMotion, finePointer, scan, refreshLines, setActive, placeInd, finish,
  };
})();
