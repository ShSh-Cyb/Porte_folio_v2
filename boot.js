/*
 * Démarrage — chargé dans <head>, avant le premier affichage, pour éviter tout « flash » :
 * thème clair / sombre, palette, options d'apparence et mode brouillon.
 *
 * Réglages possibles par l'adresse de la page (pratique pour un aperçu) :
 *   ?theme=light|dark
 *   ?palette=petrole|encre|taupe|prune|framboise|violet      ?accent=%23rrggbb
 *   ?fond=particules|reseau|ondes|grille|degrade|aucun
 *   ?avatar=gravure|crayon|illustration|pochoir|photo
 *   ?brouillon=1   affiche les champs « [ … ] » encore à compléter (0 pour revenir au site public)
 */
(function () {
  "use strict";
  var r = document.documentElement;
  var a = (window.PORTFOLIO && window.PORTFOLIO.apparence) || {};
  var q = new URLSearchParams(location.search);

  // Valeur lue dans l'adresse, mémorisée le temps de la visite, sinon valeur de content.js
  function pick(k, def) {
    var v = q.get(k);
    try {
      if (q.has(k)) sessionStorage.setItem("apercu-" + k, v);
      else v = sessionStorage.getItem("apercu-" + k);
    } catch (e) {}
    return v || def;
  }

  r.classList.add("js");
  r.dataset.palette = pick("palette", a.palette || "petrole");

  // Couleur personnalisée (#rrggbb) : déclinée automatiquement en version claire et sombre
  var mt = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(pick("accent", a.accent || ""));
  if (mt) {
    var c = mt.slice(1).map(function (x) { return parseInt(x, 16) / 255; });
    var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]), L = (mx + mn) / 2, D = mx - mn;
    var S = D ? D / (1 - Math.abs(2 * L - 1)) : 0;
    var H = !D ? 0 : mx === c[0] ? ((c[1] - c[2]) / D + 6) % 6 : mx === c[1] ? (c[2] - c[0]) / D + 2 : (c[0] - c[1]) / D + 4;
    var h = Math.round(H * 60), s = Math.round(S * 100), l = Math.round(L * 100);
    r.dataset.palette = "perso";
    r.style.setProperty("--acc-l", "hsl(" + h + " " + Math.min(s, 85) + "% " + Math.min(Math.max(l, 26), 42) + "%)");
    r.style.setProperty("--acc-d", "hsl(" + h + " " + Math.min(s, 90) + "% " + Math.min(Math.max(l, 62), 76) + "%)");
  }

  r.dataset.fond = pick("fond", a.fond || "particules");
  r.dataset.avatar = pick("avatar", a.avatar || "gravure");

  // Police adaptée à la dyslexie : choix du visiteur (bouton « Aa »), sinon réglage de content.js
  var dys = a.police === "opendyslexic";
  try {
    var sd = localStorage.getItem("dys");
    if (sd === "1") dys = true;
    else if (sd === "0") dys = false;
  } catch (e) {}
  if (dys) r.dataset.dys = "1";

  // Thème : choix mémorisé du visiteur, sinon réglage de son appareil
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function stored() {
    var t = q.get("theme");
    try { t = t || localStorage.getItem("theme"); } catch (e) {}
    return t === "dark" || t === "light" ? t : "";
  }
  function setTheme(t) { r.dataset.theme = t; r.style.colorScheme = t; }
  setTheme(stored() || (mq.matches ? "dark" : "light"));
  var onSys = function (e) { if (!stored()) setTheme(e.matches ? "dark" : "light"); };
  if (mq.addEventListener) mq.addEventListener("change", onSys);
  else if (mq.addListener) mq.addListener(onSys);

  // Mode brouillon : montre ce qui reste à compléter
  var d = q.get("brouillon");
  try {
    if (d !== null) sessionStorage.setItem("brouillon", d);
    else d = sessionStorage.getItem("brouillon");
  } catch (e) {}
  window.DRAFT = d === "1";
  if (window.DRAFT) r.dataset.brouillon = "1";

  // Navigation d'une page du site à l'autre : pas de nouvelle entrée en scène
  // (elle ne se joue qu'à l'arrivée sur le site ou quand on recharge la page)
  try {
    var nav = performance.getEntriesByType("navigation")[0];
    if (document.referrer && new URL(document.referrer).origin === location.origin && (!nav || nav.type !== "reload")) r.classList.add("ready");
  } catch (e) {}

  // Sécurité : si le reste du code ne démarre pas, tout s'affiche quand même (sans animation)
  setTimeout(function () {
    if (!window.PF) r.classList.remove("js");
    r.classList.add("ready");
  }, 4000);
})();
