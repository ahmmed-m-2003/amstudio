/* آراء الناس: اللي يكتب رأيه بينزل كومنت على طول، والمسح من صفحة الإدارة */
(function (Store) {
  var FIRST = 5;    // عدد الآراء اللي بتظهر الأول
  var MOST = 200;

  var section = document.getElementById("reviews");
  // الموقع مرفوع ولسه ماتوصلش بالتخزين: القسم مايظهرش بدل ما يبقى مكسور
  if (Store.mode === "off") {
    section.remove();
    document.querySelector('.nav a[href="#reviews"]').remove();
    return;
  }

  var form = section.querySelector("form");
  var list = section.querySelector("[data-reviews]");
  var state = section.querySelector("[data-reviews-state]");
  var more = section.querySelector("[data-reviews-more]");
  var error = document.getElementById("review-error");
  var thanks = section.querySelector("[data-review-thanks]");
  var button = form.querySelector("[type='submit']");
  var reviews = [];
  var showAll = false;

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text; // نص بس، فمحدش يقدر يحط كود في الكومنت
    return node;
  }

  function comment(review) {
    var item = make("li", "comment");
    var body = make("div");
    var head = make("p", "comment__head");
    var time = make("time", "", Store.day(review.at));
    var face = make("span", "comment__face", Array.from(review.name)[0]);
    time.dateTime = review.at;
    face.setAttribute("aria-hidden", "true");
    head.append(make("strong", "", review.name), time);
    body.append(head, make("p", "comment__text", review.text));
    item.append(face, body);
    return item;
  }

  function render() {
    var visible = showAll ? reviews : reviews.slice(0, FIRST);
    list.replaceChildren.apply(list, visible.map(comment));
    more.hidden = visible.length === reviews.length;
    state.hidden = reviews.length > 0;
    state.textContent = "لسه مفيش آراء. اكتب أول رأي.";
  }

  var round = 0;
  var lastLoad = 0;
  var loaded = false;

  // الرأي اللي لسه نازل من الصفحة دي مالوش id، فبيتحسب مختلف لحد ما ييجي من التخزين
  function ids(items) { return items.map(function (review) { return review.id || "new"; }).join(); }

  function load() {
    var mine = ++round;
    lastLoad = Date.now();
    return Store.list("reviews", MOST).then(function (items) {
      if (mine !== round) return; // فيه تحميل أحدث، أو رأي جديد نزل في النص
      var same = loaded && ids(items) === ids(reviews);
      loaded = true;
      reviews = items;
      if (!same) render();
    });
  }

  // لما ترجع للصفحة بنجيب الآراء من جديد، عشان اللي اتمسح من الإدارة يختفي من غير تحديث
  function comeBack() {
    if (document.hidden || button.disabled || Date.now() - lastLoad < 2000) return;
    load().catch(function () { /* الآراء اللي ظاهرة تفضل زي ما هي */ });
  }
  document.addEventListener("visibilitychange", comeBack);
  window.addEventListener("focus", comeBack);
  window.addEventListener("pageshow", function (event) { if (event.persisted) comeBack(); });

  function showError(text, field) {
    error.textContent = text;
    ["name", "text"].forEach(function (name) { form.elements[name].removeAttribute("aria-invalid"); });
    if (!field) return;
    form.elements[field].setAttribute("aria-invalid", "true");
    form.elements[field].focus();
  }

  form.addEventListener("input", function () { showError(""); thanks.textContent = ""; });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (button.disabled) return;
    var review = { name: form.elements.name.value.trim(), text: form.elements.text.value.trim() };
    if (!review.name) return showError("اكتب اسمك.", "name");
    if (!review.text) return showError("اكتب رأيك الأول.", "text");
    if (form.elements.website.value) return form.reset();

    showError("");
    button.disabled = true;
    button.textContent = "بنزّل رأيك…";
    round++; // أي تحميل شغال دلوقتي مش هيكون فيه الرأي الجديد
    Store.add("reviews", review).then(function () {
      form.reset();
      thanks.textContent = "شكرًا يا " + review.name + "، رأيك نزل.";
      reviews.unshift({ name: review.name, text: review.text, at: new Date().toISOString() });
      render();
      list.firstElementChild.classList.add("is-new");
      if (!loaded) load().catch(function () { /* الرأي الجديد ظاهر، والباقي هييجي بعدين */ });
    }, function (problem) {
      showError(problem.code === "offline" ? "مفيش إنترنت دلوقتي. جرّب تاني." : "رأيك مانزلش. جرّب تاني بعد شوية.");
    }).then(function () {
      button.disabled = false;
      button.textContent = "انشر رأيي";
    });
  });

  more.addEventListener("click", function () {
    showAll = true;
    render();
    var next = list.children[FIRST];
    next.tabIndex = -1;
    next.focus();
  });

  load().catch(function () { state.hidden = false; state.textContent = "الآراء مش بتحمّل دلوقتي. جرّب تفتح الصفحة تاني."; });
})(window.Store);
