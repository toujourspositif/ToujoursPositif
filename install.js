/* Bouton « Installer l'app » : tout élément avec l'attribut data-install devient un bouton d'installation.
 * - Android / Chrome / Edge : ouvre la fenêtre d'installation du navigateur.
 * - iPhone / iPad : affiche une petite aide (Partager > Sur l'écran d'accueil).
 * - Déjà installée, ou navigateur incompatible : le bouton reste caché. */
(function () {
  "use strict";
  var buttons = [].slice.call(document.querySelectorAll("[data-install]"));
  if (!buttons.length) return;

  var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (standalone) return;

  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var deferred = null;

  function show(on) {
    buttons.forEach(function (b) { b.style.display = on ? "" : "none"; });
  }
  show(false);

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    show(true);
  });

  window.addEventListener("appinstalled", function () {
    deferred = null;
    show(false);
  });

  if (isIOS) show(true);

  function iosHelp() {
    var d = document.getElementById("install-help");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "install-help";
      d.style.cssText = "border:0;border-radius:18px;padding:22px 22px 18px;max-width:min(360px,90vw);background:#E8EEF3;color:#0E1B2C;font:500 16px/1.5 Figtree,system-ui,sans-serif";
      d.innerHTML =
        '<h2 style="font:900 1.05rem/1.2 Unbounded,system-ui,sans-serif;margin:0 0 12px">Installer Toujours Positif</h2>' +
        '<ol style="margin:0 0 16px;padding-left:20px">' +
        '<li>Touche le bouton <b>Partager</b> (le carré avec la flèche vers le haut) dans la barre de Safari.</li>' +
        '<li>Choisis <b>Sur l’écran d’accueil</b>.</li>' +
        '<li>Touche <b>Ajouter</b>.</li></ol>' +
        '<button type="button" style="font:inherit;font-weight:700;border:0;border-radius:999px;padding:10px 20px;background:#0E1B2C;color:#fff;cursor:pointer">Compris</button>';
      d.querySelector("button").addEventListener("click", function () { d.close(); });
      d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
      document.body.appendChild(d);
    }
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      if (deferred) {
        var p = deferred;
        deferred = null;
        p.prompt();
        p.userChoice.then(function (c) { if (c.outcome === "accepted") show(false); else { deferred = p; } });
      } else if (isIOS) {
        iosHelp();
      }
    });
  });
})();
