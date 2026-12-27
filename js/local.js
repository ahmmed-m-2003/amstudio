/* على جهازك بس، ومالوش أي دور بعد ما الموقع يترفع.
   المتصفح بيدّي الصفحة المفتوحة من الملف (file://) تخزين غير الصفحة المفتوحة من برنامج الإدارة (localhost).
   فلو البرنامج شغال، بننقل الصفحة عنده ومعاها رسائل وآراء التجربة، عشان الموقع والإدارة يشوفوا نفس الحاجة */
(function (Store) {
  "use strict";

  var KINDS = ["messages", "reviews"];
  var MARK = "#demo=";
  var FIRST_PORT = 8765;
  var PORTS = 10;
  var WAIT = 4000;   // بعدها الزائر يكون بدأ يكتب، فمانقلش الصفحة من تحته
  var MOST = 150;

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch (error) { return []; }
  }

  /* ---------- استلام اللي جاي من الملف ---------- */
  function isItem(item) {
    return item && typeof item.id === "string" && typeof item.name === "string" && !isNaN(Date.parse(item.at)) &&
      Object.keys(item).every(function (key) { return typeof item[key] === "string" || typeof item[key] === "boolean"; });
  }

  function receive() {
    var bag = {};
    try { bag = JSON.parse(decodeURIComponent(location.hash.slice(MARK.length))) || {}; } catch (error) { /* رابط ناقص */ }
    history.replaceState(null, "", location.pathname + (/^#[\w-]+$/.test(bag.at) ? bag.at : ""));
    if (Store.mode !== "demo") return;
    KINDS.forEach(function (kind) {
      // اللي اتنقل قبل كده مايرجعش تاني، حتى لو اتمسح من الإدارة
      var seen = read("amstudio-moved-" + kind);
      var fresh = (Array.isArray(bag[kind]) ? bag[kind] : []).filter(isItem).filter(function (item) { return seen.indexOf(item.id) < 0; });
      if (!fresh.length) return;
      var all = fresh.concat(read("amstudio-demo-" + kind)).sort(function (a, b) { return Date.parse(b.at) - Date.parse(a.at); });
      localStorage.setItem("amstudio-moved-" + kind, JSON.stringify(seen.concat(fresh.map(function (item) { return item.id; }))));
      localStorage.setItem("amstudio-demo-" + kind, JSON.stringify(all));
    });
  }

  /* ---------- النقل من الملف للبرنامج ---------- */
  function handOver() {
    var path = decodeURIComponent(location.pathname);
    var isAdmin = /\/admin\/(index\.html)?$/.test(path);
    if (!isAdmin && Store.mode !== "demo") return; // بعد التوصيل بـ Firebase الموقع مش محتاج ينتقل
    var folder = path.replace(/\/(admin\/)?(index\.html)?$/, "").replace(/^\//, "");
    var started = Date.now();
    var moved = false;

    function move(base) {
      if (moved || Date.now() - started > WAIT) return;
      moved = true;
      var bag = { at: location.hash };
      if (Store.mode === "demo") KINDS.forEach(function (kind) { bag[kind] = read("amstudio-demo-" + kind).slice(0, MOST); });
      location.replace(base + (isAdmin ? "/admin/index.html" : "/index.html") + MARK + encodeURIComponent(JSON.stringify(bag)));
    }

    // الصورة دي بترجع بس من البرنامج الشغال على نفس الفولدر
    for (var i = 0; i < PORTS; i++) {
      (function (base) {
        var probe = new Image();
        probe.onload = function () { move(base); };
        probe.src = base + "/here.svg?folder=" + encodeURIComponent(folder);
      })("http://localhost:" + (FIRST_PORT + i));
    }
  }

  if (location.protocol === "file:") handOver();
  else if (location.hostname === "localhost" && location.hash.indexOf(MARK) === 0) receive();
})(window.Store);
