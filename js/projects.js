/* نافذة المشروع: كل مشروع بيقلّب في صوره هو بس.
   الصور بتتقري من index.html: الغلاف + الصور اللي جوه <template> في كارت المشروع */
(function (AM) {
  var SWIPE_DISTANCE = 45;

  var viewer = document.getElementById("viewer");
  var part = function (name) { return viewer.querySelector("[data-viewer='" + name + "']"); };
  var image = part("image");
  var thumbs = part("thumbs");
  var photos = [];
  var current = 0;

  function readPhotos(card) {
    var extra = card.querySelector("template").content.querySelectorAll("img");
    return [card.querySelector(".project__frame img")].concat(Array.from(extra)).map(function (img) {
      return { src: img.getAttribute("src"), alt: img.alt, name: img.dataset.name || "" };
    });
  }

  function countLabel(count) {
    if (count === 1) return "صورة واحدة";
    if (count === 2) return "صورتين";
    return count + (count <= 10 ? " صور" : " صورة");
  }

  // الصورة اللي ليها data-name بيظهر اسمها
  function photoLabel(photo, i, total) {
    return (photo.name ? photo.name + " · " : "صورة ") + (i + 1) + " من " + total;
  }

  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    image.src = photos[current].src;
    image.alt = photos[current].alt;
    image.classList.remove("is-changing");
    void image.offsetWidth; // بيعيد تشغيل الأنيميشن مع كل صورة
    image.classList.add("is-changing");
    part("count").textContent = photoLabel(photos[current], current, photos.length);
    Array.from(thumbs.children).forEach(function (thumb, i) {
      thumb.setAttribute("aria-current", String(i === current));
    });
  }

  function buildThumbs() {
    thumbs.replaceChildren.apply(thumbs, photos.map(function (photo, i) {
      var button = document.createElement("button");
      var img = document.createElement("img");
      button.type = "button";
      button.setAttribute("aria-label", photo.name || "صورة " + (i + 1));
      img.src = photo.src;
      img.alt = "";
      button.appendChild(img);
      button.addEventListener("click", function () { showPhoto(i); });
      return button;
    }));
  }

  function openProject(card) {
    photos = readPhotos(card);
    part("title").textContent = card.querySelector("h3").textContent;
    part("caption").textContent = card.querySelector(".project__about").textContent;
    var facts = card.querySelector(".project__facts"); // كارت البيانات اختياري
    part("facts").innerHTML = facts ? facts.innerHTML : "";
    buildThumbs();
    showPhoto(0);
    viewer.showModal();
    viewer.scrollTop = 0;
    AM.lockScroll();
  }

  document.querySelectorAll(".project").forEach(function (card) {
    var cue = card.querySelector(".project__cue");
    cue.querySelector("[data-photo-count]").textContent = countLabel(readPhotos(card).length);
    cue.hidden = false;
    card.querySelector(".project__open").addEventListener("click", function () { openProject(card); });
  });

  function next() { showPhoto(current + 1); }
  function previous() { showPhoto(current - 1); }

  part("close").addEventListener("click", function () { viewer.close(); });
  part("next").addEventListener("click", next);
  part("prev").addEventListener("click", previous);
  viewer.addEventListener("close", AM.unlockScroll);
  viewer.addEventListener("click", function (event) { if (event.target === viewer) viewer.close(); });

  // الموقع من اليمين للشمال، فالسهم الشمال هو "التالي"
  viewer.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") next();
    if (event.key === "ArrowRight") previous();
  });

  // السحب بالصباع على الموبايل
  var startX = 0;
  image.addEventListener("touchstart", function (event) { startX = event.changedTouches[0].clientX; }, { passive: true });
  image.addEventListener("touchend", function (event) {
    var distance = event.changedTouches[0].clientX - startX;
    if (distance > SWIPE_DISTANCE) next();
    if (distance < -SWIPE_DISTANCE) previous();
  });
})(window.AM);
