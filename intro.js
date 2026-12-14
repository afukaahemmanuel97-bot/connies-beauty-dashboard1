(function () {
  "use strict";
  var splash = document.getElementById("welcomeIntro");
  if (!splash) return;

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(function () {
    splash.classList.add("is-leaving");
    window.setTimeout(function () {
      splash.hidden = true;
      document.body.classList.remove("intro-active");
    }, reducedMotion ? 120 : 320);
  }, reducedMotion ? 120 : 1680);
})();
