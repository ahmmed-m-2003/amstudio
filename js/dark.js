/* زرار الدارك مود. الألوان في css/theme.css، والاختيار بيتحفظ في متصفح الزائر.
   أول زيارة بتبدأ بالدارك مود (data-mode="dark" في أول index.html)،
   والسطر اللي تحته بيرجّع اللايت لو الزائر كان مختاره، قبل ما الصفحة تترسم */
(function () {
  var root = document.documentElement;
  var button = document.querySelector(".mode-btn");
  var meta = document.querySelector('meta[name="theme-color"]');

  function isDark() { return root.dataset.mode === "dark"; }

  function sync() {
    button.setAttribute("aria-pressed", String(isDark()));
    button.title = isDark() ? "نوّر الموقع" : "دارك مود";
    meta.content = getComputedStyle(document.body).backgroundColor;
  }

  function apply(dark) {
    if (dark) root.dataset.mode = "dark";
    else delete root.dataset.mode;
    try { localStorage.setItem("amstudio-mode", dark ? "dark" : "light"); } catch (error) { /* التخزين مقفول */ }
    sync();
  }

  button.addEventListener("click", function () {
    var dark = !isDark();
    if (document.startViewTransition && !window.AM.reduceMotion) document.startViewTransition(function () { apply(dark); });
    else apply(dark);
  });

  sync();
})();
