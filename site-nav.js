/* Shared site header: opens and closes the Menu. */
(function () {
  function init() {
    var hdr = document.getElementById("sbp-hdr");
    if (!hdr || hdr.dataset.ready) return;
    hdr.dataset.ready = "1";
    var btn = hdr.querySelector(".sbp-menu-btn");
    var menu = document.getElementById("sbp-menu");
    if (!btn || !menu) return;
    function set(open) {
      menu.hidden = !open;
      hdr.classList.toggle("sbp-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Close the menu" : "Open the menu");
      document.documentElement.classList.toggle("sbp-lock", open);
    }
    btn.addEventListener("click", function () { set(menu.hidden); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) { set(false); btn.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (!menu.hidden && !hdr.contains(e.target)) set(false);
    });
    menu.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a");
      if (a && a.getAttribute("href").charAt(0) === "#") set(false);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
