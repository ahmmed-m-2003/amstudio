/* السكرول الناعم + كل الحركة المرتبطة بيه */
window.AM = window.AM || {};

(function (AM) {
  // قلّل lerp لو عايز السكرول أنعم وأبطأ، وزوّده لو عايزه أسرع في الاستجابة
  var SMOOTHNESS = { lerp: 0.085, wheelMultiplier: 1 };

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lenis = null;
  var listeners = [];
  var queued = false;

  function all(selector) { return Array.from(document.querySelectorAll(selector)); }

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
    root.style.overflow = "hidden";
  };
  AM.unlockScroll = function () {
    root.style.overflow = "";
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

  // الأجزاء اللي بتطلع أول ما تظهر
  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      watcher.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  all(".rise").forEach(function (el) { watcher.observe(el); });

  // الجملة الكبيرة: كل كلمة في <i> عشان تنوّر لوحدها
  var statement = document.querySelector("[data-statement]");
  statement.innerHTML = statement.textContent.trim().split(/\s+/).map(function (word) { return "<i>" + word + "</i>"; }).join(" ");
  var words = Array.from(statement.children);

  var hero = document.querySelector(".hero");
  var frames = all(".project__frame");
  var photos = all(".about__photo");
  var stage = document.querySelector(".about__stage");
  var footerWord = document.querySelector(".footer__word");

  // 0 لما العنصر يدخل من تحت، و1 لما يخرج من فوق
  function progress(box, vh) { return (vh - box.top) / (vh + box.height); }

  AM.onScroll(function (y, vh) {
    if (y < hero.offsetHeight) hero.style.setProperty("--away", (y / hero.offsetHeight).toFixed(4));

    var box = statement.getBoundingClientRect();
    if (box.bottom > -vh && box.top < vh * 1.5) {
      var lit = (vh * 0.86 - box.top) / (box.height + vh * 0.32) * words.length;
      words.forEach(function (word, i) { word.classList.toggle("is-dim", i >= lit); });
    }

    frames.forEach(function (frame) {
      var area = frame.getBoundingClientRect();
      if (area.bottom < 0 || area.top > vh) return;
      frame.style.setProperty("--shift", progress(area, vh).toFixed(4));
    });

    var room = stage.getBoundingClientRect();
    if (room.bottom > 0 && room.top < vh) {
      photos.forEach(function (photo) { photo.style.setProperty("--drift", (progress(room, vh) * -2 + 1).toFixed(4)); });
    }

    var end = footerWord.getBoundingClientRect();
    if (end.top < vh) footerWord.style.setProperty("--in", Math.min(1, (vh - end.top) / end.height).toFixed(4));
  });
})(window.AM);
