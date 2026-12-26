/* السكرول الناعم + الحركة المرتبطة بيه */
window.AM = window.AM || {};

(function (AM) {
  // قلّل lerp لو عايز السكرول أنعم وأبطأ، وزوّده لو عايزه أسرع في الاستجابة
  var SMOOTHNESS = { lerp: 0.075, wheelMultiplier: 1 };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lenis = null;
  var listeners = [];
  var queued = false;

  function notify() {
    queued = false;
    var y = window.scrollY;
    var vh = window.innerHeight;
    listeners.forEach(function (fn) { fn(y, vh); });
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(notify);
  }

  /** بيشغّل fn(scrollY, viewportHeight) مع كل حركة سكرول أو تغيير مقاس. */
  AM.onScroll = function (fn) { listeners.push(fn); queue(); };
  AM.reduceMotion = reduceMotion;

  AM.lockScroll = function () {
    if (lenis) lenis.stop();
    document.documentElement.style.overflow = "hidden";
  };
  AM.unlockScroll = function () {
    document.documentElement.style.overflow = "";
    if (lenis) lenis.start();
  };

  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis(SMOOTHNESS);
    requestAnimationFrame(function frame(time) {
      lenis.raf(time);
      requestAnimationFrame(frame);
    });
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  window.addEventListener("load", queue);

  // روابط القائمة بتتحرك بنعومة لحد القسم المطلوب
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link || !lenis || event.metaKey || event.ctrlKey) return;
    var target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    history.pushState(null, "", link.getAttribute("href"));
    lenis.scrollTo(target, {
      duration: 1.5,
      easing: function (t) { return 1 - Math.pow(1 - t, 4); },
      onComplete: function () { target.focus({ preventScroll: true }); }
    });
  });

  if (reduceMotion) return;

  // عناصر الأوضة بتتحرك بسرعات مختلفة فيبان فيها عمق
  var hero = document.querySelector(".hero");
  var layers = Array.from(document.querySelectorAll(".room [data-depth]"));
  // الصور بتتحرك جوه إطارها مع السكرول
  var images = Array.from(document.querySelectorAll(".project__frame img"));

  AM.onScroll(function (y, vh) {
    if (y < hero.offsetHeight) {
      layers.forEach(function (el) {
        el.style.transform = "translateY(" + (y * el.dataset.depth).toFixed(1) + "px)";
      });
    }
    images.forEach(function (img) {
      var box = img.parentElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > vh) return;
      img.style.setProperty("--shift", ((vh - box.top) / (vh + box.height)).toFixed(4));
    });
  });
})(window.AM);
