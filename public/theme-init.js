/* Aplica tema e idioma salvos antes de desenhar a página (evita "piscar"). */
(function () {
  try {
    var t = localStorage.getItem("bb-theme");
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    var l = localStorage.getItem("bb-lang");
    if (l === "en") document.documentElement.lang = "en";
  } catch (e) {}
})();
