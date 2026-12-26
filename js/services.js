(function () {
  var stage = document.getElementById("service-stage");
  var room = document.getElementById("service-room").content.querySelector("svg");
  var split = document.getElementById("service-split");
  var furnish = document.getElementById("service-furnish");
  var all = function (selector) { return Array.from(document.querySelectorAll(selector)); };

  /* خطوط الأرضية بمنظور: كلها ماشية ناحية نقطة تلاشي واحدة (500, 250) */
  function project(x, y) { return (500 + (x - 500) * (y - 250) / 160).toFixed(1); }
  function floorLines(columns, rows, staggered) {
    var width = 620 / columns;
    var path = "";
    for (var i = 0; i <= columns; i++) {
      var x = 190 + i * width;
      path += "M" + x.toFixed(1) + " 410L" + project(x, 640) + " 640";
    }
    rows.forEach(function (y, row) {
      if (!staggered) { path += "M0 " + y + "H1000"; return; }
      for (var i = row % 3; i < columns; i += 3) {
        path += "M" + project(190 + i * width, y) + " " + y + "H" + project(190 + (i + 1) * width, y);
      }
    });
    return path;
  }
  room.querySelector(".floor__lines--wood").setAttribute("d", floorLines(14, [424, 442, 464, 492, 528, 572, 618], true));
  room.querySelector(".floor__lines--tile").setAttribute("d", floorLines(9, [430, 455, 487, 528, 582], false));

  /* نفس الأوضة مرتين: خطوط تحت، وملوّنة فوق */
  document.querySelectorAll(".stage__layer").forEach(function (layer) {
    layer.append.apply(layer, room.cloneNode(true).childNodes);
  });
  document.querySelector(".stage__layer--line").insertAdjacentHTML("afterbegin", '<rect class="sheet" width="1000" height="640"/>');

  function press(selector, chosen) {
    all(selector).forEach(function (button) { button.setAttribute("aria-pressed", String(button === chosen)); });
  }

  function setFurnished(on) {
    stage.classList.toggle("is-empty", !on);
    furnish.textContent = on ? "فضّي الأوضة" : "افرش الأوضة";
  }

  var replay;
  function choose(button) {
    var service = button.dataset.service;
    var changed = stage.dataset.service !== service;
    press(".pick", button);
    stage.dataset.service = service;
    all(".controls__set").forEach(function (set) { set.hidden = set.dataset.for !== service; });
    clearTimeout(replay);
    if (service === "layout" && changed) {
      setFurnished(false);
      replay = setTimeout(function () { setFurnished(true); }, 750);
    } else {
      setFurnished(true);
    }
  }

  all(".pick").forEach(function (button) { button.addEventListener("click", function () { choose(button); }); });
  furnish.addEventListener("click", function () {
    clearTimeout(replay);
    setFurnished(stage.classList.contains("is-empty"));
  });

  split.addEventListener("input", function () {
    stage.classList.add("is-dragging");
    stage.style.setProperty("--at", split.value + "%");
  });
  split.addEventListener("change", function () { stage.classList.remove("is-dragging"); });

  all("[data-wall]").forEach(function (button) {
    button.addEventListener("click", function () {
      press("[data-wall]", button);
      stage.style.setProperty("--room-wall", button.style.getPropertyValue("--c"));
    });
  });
  all("button[data-floor]").forEach(function (button) {
    button.addEventListener("click", function () { press("button[data-floor]", button); stage.dataset.floor = button.dataset.floor; });
  });
  all("button[data-light]").forEach(function (button) {
    button.addEventListener("click", function () { press("button[data-light]", button); stage.dataset.light = button.dataset.light; });
  });

  /* أول ما الأوضة تظهر على الشاشة، العفش يدخل */
  var watcher = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    watcher.disconnect();
    replay = setTimeout(function () { setFurnished(true); }, 500);
  }, { threshold: 0.4 });
  watcher.observe(stage);
})();
