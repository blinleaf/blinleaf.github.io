// Side table of contents of a blog post (_layouts/post.liquid, front matter "toc: sidebar: left"): marks the
// heading being read and lists only the subsections of its section.
(function () {
  var nav = document.querySelector(".post-toc-side nav");
  if (!nav) {
    return;
  }
  var items = [];
  nav.querySelectorAll('a[href^="#"]').forEach(function (a) {
    var h = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
    if (h) {
      items.push({ a: a, h: h });
    }
  });
  if (!items.length) {
    return;
  }
  nav.classList.add("js");

  var current = null;
  function update() {
    // the last heading that has reached the top of the window, just below the fixed navbar
    var line = 100;
    var next = null;
    for (var i = 0; i < items.length; i++) {
      if (items[i].h.getBoundingClientRect().top - line > 0) {
        break;
      }
      next = items[i];
    }
    // at the end of the page the last headings may never reach that line
    var doc = document.documentElement;
    if (window.scrollY > 0 && window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
      next = items[items.length - 1];
    }
    if (next === current) {
      return;
    }
    if (current) {
      current.a.classList.remove("current");
    }
    nav.querySelectorAll("li.open").forEach(function (li) {
      li.classList.remove("open");
    });
    current = next;
    if (!current) {
      return;
    }
    current.a.classList.add("current");
    for (var li = current.a.parentElement; li && li !== nav; li = li.parentElement) {
      if (li.tagName === "LI") {
        li.classList.add("open");
      }
    }
    // keep the marked entry in view when the list is taller than the window
    var top = current.a.getBoundingClientRect().top - nav.getBoundingClientRect().top + nav.scrollTop;
    if (top < nav.scrollTop || top > nav.scrollTop + nav.clientHeight - 40) {
      nav.scrollTop = top - nav.clientHeight / 3;
    }
  }

  var queued = false;
  window.addEventListener(
    "scroll",
    function () {
      if (!queued) {
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          update();
        });
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", update);
  update();
})();
