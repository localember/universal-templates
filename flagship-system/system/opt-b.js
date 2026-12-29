/* ==========================================================================
   Local Ember Flagship System - Option B Interactions (opt-b.js)
   Sticky-scroll 3-step story, Ken Burns hero cycler, vertical editorial
   single-quote ticker. Vanilla JS, zero libraries, honors reduced motion.
   ========================================================================== */
(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  function reduced() { return mq.matches || root.classList.contains("motion-off"); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* 1. Ken Burns framed photo cycler (for clinics using framed photos in Option B hero) */
  $$("[data-kb-frame]").forEach(function (frame) {
    var slides = $$(".ed-kb-slide", frame);
    if (slides.length < 2) return;
    var idx = 0;
    setInterval(function () {
      if (reduced() || doc.hidden) return;
      idx = (idx + 1) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle("is-active", k === idx); });
    }, 6800);
  });

  /* 2. Sticky-Scroll 3-Step Story ("Your First Visit") */
  $$("[data-sticky-story]").forEach(function (wrap) {
    var steps = $$("[data-story-step]", wrap);
    var slides = $$("[data-story-slide]", wrap);
    if (!steps.length || !slides.length) return;

    function activate(i) {
      var idx = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function (st, k) {
        st.classList.toggle("is-active", k === idx);
        st.setAttribute("aria-pressed", k === idx ? "true" : "false");
      });
      slides.forEach(function (sl, k) {
        sl.classList.toggle("is-active", k === idx);
        sl.setAttribute("aria-hidden", k === idx ? "false" : "true");
      });
    }

    steps.forEach(function (st, k) {
      st.addEventListener("click", function () { activate(k); });
    });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            var idx = steps.indexOf(en.target);
            if (idx >= 0) activate(idx);
          }
        });
      }, { rootMargin: "-32% 0px -45% 0px", threshold: 0.1 });
      steps.forEach(function (st) { io.observe(st); });
    }
    activate(0);
  });

  /* 3. Large Single-Quote Vertical Editorial Ticker */
  $$("[data-quote-ticker]").forEach(function (box) {
    var items = $$("[data-quote-item]", box);
    var dots = $$("[data-quote-dot]", box);
    var prev = box.querySelector("[data-quote-prev]");
    var next = box.querySelector("[data-quote-next]");
    var status = box.querySelector("[data-quote-status]");
    if (!items.length) return;
    var idx = 0;
    var timer = null;

    function show(n) {
      idx = (n + items.length) % items.length;
      items.forEach(function (it, k) {
        it.classList.toggle("is-active", k === idx);
        it.setAttribute("aria-hidden", k === idx ? "false" : "true");
      });
      dots.forEach(function (d, k) {
        if (k === idx) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      if (status) status.textContent = "Review " + (idx + 1) + " of " + items.length;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (reduced() || items.length < 2) return;
      timer = setInterval(function () { show(idx + 1); }, 6200);
    }

    if (prev) prev.addEventListener("click", function () { show(idx - 1); start(); });
    if (next) next.addEventListener("click", function () { show(idx + 1); start(); });
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); start(); }); });
    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", start);
    box.addEventListener("focusin", stop);
    box.addEventListener("focusout", start);
    show(0);
    start();
  });
})();
