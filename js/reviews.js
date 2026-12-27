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

  function load() {
    return Store.list("reviews", MOST).then(function (items) { reviews = items; render(); });
  }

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
    Store.add("reviews", review).then(function () {
      form.reset();
      thanks.textContent = "شكرًا يا " + review.name + "، رأيك نزل.";
      reviews.unshift({ name: review.name, text: review.text, at: new Date().toISOString() });
      render();
      list.firstElementChild.classList.add("is-new");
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
