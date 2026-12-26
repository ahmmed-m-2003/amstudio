/* عينات الدهان: بتغيّر data-theme على الصفحة، والألوان نفسها في css/theme.css */
(function () {
  var root = document.documentElement;
  var cards = Array.from(document.querySelectorAll("[data-paint]"));
  var meta = document.querySelector('meta[name="theme-color"]');

  function sync() {
    cards.forEach(function (card) {
      card.setAttribute("aria-pressed", String(card.dataset.paint === root.dataset.theme));
    });
  }

  // لون شريط المتصفح في الموبايل يمشي مع لون الحيطة
  function syncBrowserBar() {
    meta.content = getComputedStyle(document.querySelector(".hero")).backgroundColor;
  }

  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      root.dataset.theme = card.dataset.paint;
      sync();
      setTimeout(syncBrowserBar, 950);
    });
  });

  sync();
  syncBrowserBar();
})();
