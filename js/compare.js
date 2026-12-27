/* السحّاب بين الاسكتش والشكل النهائي */
(function () {
  document.querySelectorAll("[data-compare]").forEach(function (frame) {
    var range = frame.querySelector("input");
    function update() { frame.style.setProperty("--split", range.value + "%"); }
    range.addEventListener("input", update);
    update();
  });
})();
