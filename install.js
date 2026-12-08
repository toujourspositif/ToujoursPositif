/* Bouton « Installer l'app » : tout élément avec l'attribut data-install devient un bouton d'installation.
 * - Navigateur qui le permet (Chrome, Edge, Android) : ouvre la fenêtre d'installation.
 * - Sinon (iPhone, Firefox, Safari…) : affiche une petite aide adaptée.
 * - App déjà installée / ouverte en mode application : le bouton disparaît. */
(function () {
  "use strict";
  var buttons = [].slice.call(document.querySelectorAll("[data-install]"));
  if (!buttons.length) return;

  var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (standalone) return;

  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isFirefox = /Firefox|FxiOS/.test(ua);
  var isAndroid = /Android/.test(ua);
  var deferred = null;

  function show(on) {
    buttons.forEach(function (b) { b.style.display = on ? "" : "none"; });
  }
  show(true);

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
  });

  window.addEventListener("appinstalled", function () {
    deferred = null;
    show(false);
  });

  function helpSteps() {
    if (isIOS) {
      return ['Touche le bouton <b>Partager</b> (le carré avec la flèche vers le haut) dans la barre du navigateur.',
        'Choisis <b>Sur l’écran d’accueil</b>.',
        'Touche <b>Ajouter</b>.'];
    }
    if (isFirefox && isAndroid) {
      return ['Ouvre le menu <b>⋮</b> de Firefox.', 'Choisis <b>Installer</b>.'];
    }
    if (isFirefox) {
      return ['Firefox sur ordinateur ne permet pas d’installer l’app.', 'Ouvre le site avec <b>Chrome</b> ou <b>Edge</b> pour l’installer, ou utilise-le simplement dans l’onglet.'];
    }
    if (isAndroid) {
      return ['Ouvre le menu <b>⋮</b> du navigateur.', 'Choisis <b>Installer l’application</b> (ou <b>Ajouter à l’écran d’accueil</b>).'];
    }
    return ['Cherche l’icône d’installation <b>⊕</b> dans la barre d’adresse, à droite.',
      'Sinon, ouvre le menu du navigateur et choisis <b>Installer Toujours Positif</b> (Safari : <b>Fichier › Ajouter au Dock</b>).'];
  }

  function help() {
    var d = document.getElementById("install-help");
    if (d) d.remove();
    d = document.createElement("dialog");
    d.id = "install-help";
    d.style.cssText = "border:0;border-radius:18px;padding:22px 22px 18px;max-width:min(380px,90vw);background:#E8EEF3;color:#0E1B2C;font:500 16px/1.5 Figtree,system-ui,sans-serif";
    d.innerHTML =
      '<h2 style="font:900 1.05rem/1.2 Unbounded,system-ui,sans-serif;margin:0 0 12px">Installer Toujours Positif</h2>' +
      '<ol style="margin:0 0 16px;padding-left:20px">' +
      helpSteps().map(function (s) { return "<li>" + s + "</li>"; }).join("") +
      '</ol><button type="button" style="font:inherit;font-weight:700;border:0;border-radius:999px;padding:10px 20px;background:#0E1B2C;color:#fff;cursor:pointer">Compris</button>';
    d.querySelector("button").addEventListener("click", function () { d.close(); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });
    document.body.appendChild(d);
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      if (deferred) {
        var p = deferred;
        deferred = null;
        p.prompt();
        p.userChoice.then(function (c) { if (c.outcome === "accepted") show(false); else deferred = p; });
      } else {
        help();
      }
    });
  });
})();
