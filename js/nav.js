/* الهيدر وقائمة الموبايل وتحديد القسم الحالي */
(function (AM) {
  var header = document.querySelector(".header");
  var nav = document.getElementById("nav");
  var button = document.querySelector(".menu-btn");
  var links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  var sections = links.map(function (link) { return document.querySelector(link.getAttribute("href")); });
  var isOpen = false;

  function setOpen(open) {
    if (open === isOpen) return;
    isOpen = open;
    nav.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "اقفل القائمة" : "افتح القائمة");
    if (open) AM.lockScroll(); else AM.unlockScroll();
  }

  button.addEventListener("click", function () { setOpen(!isOpen); });
  // capture: القائمة تتقفل والسكرول يرجع قبل ما ينزل للقسم
  nav.addEventListener("click", function (event) { if (event.target.closest("a")) setOpen(false); }, true);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isOpen) { setOpen(false); button.focus(); }
  });
  window.matchMedia("(min-width: 861px)").addEventListener("change", function () { setOpen(false); });

  AM.onScroll(function (y, vh) {
    header.classList.toggle("is-scrolled", y > 24);
    var current = -1;
    sections.forEach(function (section, i) {
      if (section.getBoundingClientRect().top < vh * 0.4) current = i;
    });
    links.forEach(function (link, i) {
      if (i === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  });
})(window.AM);
