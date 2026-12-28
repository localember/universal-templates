/* V3 Expensive Layer interactions. Progressive enhancement only. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // mobile menu
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
  }

  // sticky header elevation + scroll progress
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".progress span");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (header) header.classList.toggle("is-scrolled", y > 12);
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // scroll reveals
  var rvs = Array.prototype.slice.call(document.querySelectorAll(".rv"));
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // counters
  function fmt(v, dec, comma) {
    var s = dec ? v.toFixed(dec) : String(Math.round(v));
    if (comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return s;
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  function run(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = parseInt(el.getAttribute("data-dec") || "0", 10);
    var comma = el.hasAttribute("data-comma");
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = fmt(target, dec, comma) + suffix; return; }
    var start = null, dur = 1600;
    function tick(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased, dec, comma) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (el) {
      if (!reduce) el.textContent = fmt(0, parseInt(el.getAttribute("data-dec") || "0", 10), false) + (el.getAttribute("data-suffix") || "");
      cio.observe(el);
    });
  }

  // hero video: play only when motion is allowed
  var hv = document.querySelector(".hero__frame video");
  if (hv) {
    if (reduce) { hv.removeAttribute("autoplay"); hv.pause(); }
    else { var p = hv.play(); if (p && p.catch) p.catch(function () {}); }
  }

  // clinic clips
  Array.prototype.slice.call(document.querySelectorAll(".clip")).forEach(function (clip) {
    var v = clip.querySelector("video");
    var b = clip.querySelector(".clip__btn");
    if (!v || !b) return;
    function sync() { clip.classList.toggle("is-playing", !v.paused); b.setAttribute("aria-label", (v.paused ? "Play" : "Pause") + " clip: " + (clip.getAttribute("data-title") || "")); }
    b.addEventListener("click", function () { if (v.paused) { v.controls = true; v.play(); } else { v.pause(); } });
    v.addEventListener("click", function () { if (!v.paused) v.pause(); });
    clip.addEventListener("mouseenter", function () { if (!reduce && v.paused && window.matchMedia("(hover:hover)").matches) { v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () {}); clip.setAttribute("data-preview", "1"); } });
    clip.addEventListener("mouseleave", function () { if (clip.getAttribute("data-preview") === "1") { v.pause(); v.currentTime = 0; v.controls = false; clip.removeAttribute("data-preview"); } });
    v.addEventListener("play", sync); v.addEventListener("pause", sync); sync();
  });

  // cursor spotlight on dark cards
  if (window.matchMedia("(hover:hover)").matches) {
    Array.prototype.slice.call(document.querySelectorAll(".spot")).forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (e.clientX - r.left) + "px");
        el.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  // animated details
  if (!reduce) {
    Array.prototype.slice.call(document.querySelectorAll(".faq details")).forEach(function (d) {
      var s = d.querySelector("summary");
      s.addEventListener("click", function (ev) {
        if (!d.animate) return;
        ev.preventDefault();
        if (d.dataset.busy) return;
        d.dataset.busy = "1";
        var startH = d.offsetHeight;
        if (d.open) {
          d.classList.add("is-animating");
          var endH = s.offsetHeight + 2;
          var a = d.animate({ height: [startH + "px", endH + "px"] }, { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
          a.onfinish = function () { d.open = false; d.classList.remove("is-animating"); delete d.dataset.busy; };
        } else {
          d.open = true;
          var target = d.offsetHeight;
          d.classList.add("is-animating");
          var b = d.animate({ height: [startH + "px", target + "px"] }, { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" });
          b.onfinish = function () { d.classList.remove("is-animating"); delete d.dataset.busy; };
        }
      });
    });
  }
})();
