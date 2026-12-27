/* فورم التواصل: الرسالة بتتبعت على صفحة الإدارة (js/store.js) */
(function (Store) {
  var form = document.querySelector("[data-brief]");
  var done = document.querySelector("[data-brief-done]");
  var error = document.getElementById("brief-error");
  var button = form.querySelector("[type='submit']");
  var FIELDS = ["name", "phone", "space", "place", "area", "details"];

  function showError(text, field) {
    error.textContent = text;
    ["name", "phone"].forEach(function (name) { form.elements[name].removeAttribute("aria-invalid"); });
    if (!field) return;
    form.elements[field].setAttribute("aria-invalid", "true");
    form.elements[field].focus();
  }

  form.addEventListener("input", function () { if (error.textContent) showError(""); });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (button.disabled) return;
    var values = new FormData(form);
    var message = { read: false };
    FIELDS.forEach(function (name) { message[name] = (values.get(name) || "").trim(); });

    if (!message.name) return showError("اكتب اسمك الأول عشان أعرف بكلم مين.", "name");
    // الأرقام العربي والإنجليزي الاتنين مقبولين
    if (message.phone.replace(/[^\d٠-٩]/g, "").length < 8) return showError("اكتب رقمك صح عشان أعرف أرد عليك.", "phone");

    function finish() {
      done.querySelector("[data-brief-name]").textContent = message.name;
      form.reset();
      form.hidden = true;
      done.hidden = false;
      done.focus();
    }
    if (values.get("website")) return finish(); // خانة مخفية، مش بيملاها غير البرامج المزعجة

    showError("");
    button.disabled = true;
    button.textContent = "ببعت…";
    Store.add("messages", message).then(finish, function (problem) {
      showError(problem.code === "offline" ? "مفيش إنترنت دلوقتي. كلامك لسه موجود، جرّب تبعت تاني." : "الرسالة ماوصلتش. جرّب تاني، أو كلمني على التليفون.");
    }).then(function () {
      button.disabled = false;
      button.textContent = "ابعت الرسالة";
    });
  });

  done.querySelector("button").addEventListener("click", function () {
    done.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
  done.querySelector("[data-demo]").hidden = Store.mode !== "demo";
})(window.Store);
