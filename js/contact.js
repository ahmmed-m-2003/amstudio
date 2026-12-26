/* التواصل: اختيار الزائر بيجهّز رسالة الواتساب، ويفتح الباب على المساحة */
(function () {
  var form = document.querySelector("[data-brief]");
  var link = document.querySelector("[data-whatsapp]");
  var door = document.querySelector("[data-door]");
  var spaces = door.querySelectorAll("[data-space]");
  var baseUrl = link.href;
  var timer;

  function update() {
    var space = new FormData(form).get("space");
    var lines = ["أهلًا أحمد، شفت موقعك وممكن نتكلم عن مساحة عندي؟"];
    if (space) lines.push("المساحة: " + space);
    link.href = baseUrl + "?text=" + encodeURIComponent(lines.join("\n"));
    if (space) openOn(space);
  }

  /* أول مرة الباب بيفتح على طول، وبعد كده بيقفل ويفتح على المساحة الجديدة */
  function openOn(name) {
    clearTimeout(timer);
    if (!door.querySelector(".is-here")) return swap(name);
    door.classList.remove("is-open");
    door.classList.add("is-closed");
    timer = setTimeout(swap, 420, name);
  }
  function swap(name) {
    spaces.forEach(function (space) { space.classList.toggle("is-here", space.dataset.space === name); });
    door.classList.remove("is-closed");
    door.classList.add("is-open");
  }

  form.addEventListener("change", update);
  update();
})();
