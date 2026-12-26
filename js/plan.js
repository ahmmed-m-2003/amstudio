/* مخطط الشقة: بيترسم، يتفرش، يتلوّن، وبعدين يطلع 3D مع السكرول */
(function (AM) {
  var stage = document.querySelector(".process__stage");
  var plan = stage.querySelector(".plan");
  var steps = Array.from(document.querySelectorAll(".step"));
  var phases = ["--draw", "--furnish", "--paint", "--lift"]; // مرحلة لكل خطوة بالترتيب
  var isPhone = window.matchMedia("(max-width: 860px)");

  // كل مرحلة بتبدأ لما الخطوة توصل للنسبة دي من الشاشة، وبتاخد المسافة دي من السكرول
  var DESKTOP = { start: 0.8, length: 0.62 };
  var PHONE = { start: 0.95, length: 0.42 };

  // طبقات أقل على الموبايل عشان السكرول يفضل خفيف. sill: نسبة ارتفاع الحيطة تحت الشباك
  var WALL = isPhone.matches ? { layers: 9, height: 32, sill: 0.4 } : { layers: 20, height: 42, sill: 0.4 };
  var FURNITURE = isPhone.matches ? { layers: 2, height: 7 } : { layers: 5, height: 12 };

  /** بيكرر الطبقة فوق نفسها عشان تاخد ارتفاع. */
  function extrude(source, options, extraClass) {
    for (var i = 1; i <= options.layers; i++) {
      var clone = source.cloneNode(true);
      clone.classList.add("plan__layer--clone");
      if (extraClass) clone.classList.add(extraClass);
      if (i === options.layers) clone.classList.add("plan__layer--top");
      if (options.sill && i / options.layers > options.sill) clone.classList.add("is-above-sill");
      clone.style.setProperty("--z", (options.height * i) / options.layers);
      plan.appendChild(clone);
    }
  }

  var furniture = plan.querySelector("[data-layer='furniture']");
  var walls = plan.querySelector("[data-layer='walls']");
  extrude(furniture, FURNITURE, "is-furniture");
  extrude(walls, WALL);
  furniture.style.setProperty("--z", FURNITURE.height + 1);

  // الطبقة الأعلى بتترسم فوق اللي أوطى منها
  Array.from(plan.children)
    .sort(function (a, b) { return height(a) - height(b); })
    .forEach(function (layer) { plan.appendChild(layer); });

  function height(layer) { return parseFloat(layer.style.getPropertyValue("--z")) || 0; }
  function clamp(n) { return Math.min(1, Math.max(0, n)); }
  function ease(n) { return n * n * (3 - 2 * n); }

  AM.onScroll(function (y, vh) {
    var bounds = stage.parentElement.getBoundingClientRect();
    if (bounds.top > vh || bounds.bottom < 0) return;

    var timing = isPhone.matches ? PHONE : DESKTOP;
    var active = 0;
    steps.forEach(function (step, i) {
      var box = step.getBoundingClientRect();
      var progress = clamp((vh * timing.start - box.top) / (vh * timing.length));
      if (progress > 0.3) active = i;
      stage.style.setProperty(phases[i], ease(progress).toFixed(4));
      if (phases[i] === "--lift") stage.classList.toggle("is-lifted", progress > 0);
    });
    steps.forEach(function (step, i) { step.classList.toggle("is-active", i === active); });
  });
})(window.AM);
