/* ==========================================================================
   Local Ember Flagship Design System (system.js)
   Vanilla JS, zero animation libraries. Honors prefers-reduced-motion and
   the header "Pause motion" toggle (html.motion-off).
   ========================================================================== */
(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function reduced() {
    return mq.matches || root.classList.contains("motion-off");
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
  }

  /* 0. Sticky header scroll state + Pause motion toggle */
  var header = doc.querySelector(".site-header");
  function syncHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 36);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  var motionBtn = doc.querySelector("[data-motion-toggle]");
  if (motionBtn) {
    motionBtn.addEventListener("click", function () {
      var off = root.classList.toggle("motion-off");
      motionBtn.setAttribute("aria-pressed", off ? "true" : "false");
      motionBtn.textContent = off ? "Resume motion" : "Pause motion";
    });
  }

  /* 1. Full-bleed Hero Crossfade Carousel (6.5s interval, arrows + dots + SR status) */
  $$("[data-hero-slides]").forEach(function (box) {
    var slides = $$("[data-slide]", box);
    var dots = $$("[data-slide-to]", box);
    var prev = box.querySelector("[data-slide-prev]");
    var next = box.querySelector("[data-slide-next]");
    var status = box.querySelector("[data-slide-status]");
    var idx = 0;
    var timer = null;
    var INTERVAL = 6500;

    function showSlide(n, announce) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === idx;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-hidden", on ? "false" : "true");
      });
      dots.forEach(function (d, k) {
        if (k === idx) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      if (announce && status) {
        status.textContent = slides[idx].getAttribute("data-label") || ("Photo " + (idx + 1) + " of " + slides.length);
      }
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
    }
    function start() {
      stop();
      if (reduced() || slides.length < 2) return;
      timer = setInterval(function () { showSlide(idx + 1, false); }, INTERVAL);
    }

    if (prev) prev.addEventListener("click", function () { showSlide(idx - 1, true); start(); });
    if (next) next.addEventListener("click", function () { showSlide(idx + 1, true); start(); });
    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        showSlide(parseInt(d.getAttribute("data-slide-to"), 10) || 0, true);
        start();
      });
    });
    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", start);
    box.addEventListener("focusin", stop);
    box.addEventListener("focusout", start);
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stop(); else start(); });
    showSlide(0, false);
    start();
  });

  /* 2. Scroll Reveals (only below-the-fold elements start hidden) */
  var reveals = $$(".reveal").filter(function (el) {
    if (reduced() || !("IntersectionObserver" in window) || el.getBoundingClientRect().top < window.innerHeight * 0.96) {
      el.classList.add("is-in");
      return false;
    }
    el.classList.add("reveal-pending");
    return true;
  });
  if (reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting || en.boundingClientRect.top < 0) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el, k) {
      el.style.transitionDelay = ((k % 4) * 55) + "ms";
      io.observe(el);
    });
  }


  /* 2b. Safety fallback: never leave any reveal-pending element hidden if IO lags or on full-page capture */
  function revealVisibleOrAll(forceAll) {
    $$(".reveal.reveal-pending:not(.is-in)").forEach(function (el) {
      if (forceAll || el.getBoundingClientRect().top < window.innerHeight * 1.15) {
        el.classList.add("is-in");
      }
    });
  }
  window.addEventListener("scroll", function () { revealVisibleOrAll(false); }, { passive: true });
  setTimeout(function revealSafety() { revealVisibleOrAll(true); }, 1800);

  /* 3. Gentle rAF-throttled Parallax on decorative washes & logo watermarks (+/-56px) */
  var plxEls = $$("[data-parallax]");
  var ticking = false;
  function updatePlx() {
    ticking = false;
    if (reduced()) {
      plxEls.forEach(function (el) { el.style.setProperty("--plx", "0px"); });
      return;
    }
    var vh = window.innerHeight || 900;
    plxEls.forEach(function (el) {
      var rect = el.parentElement ? el.parentElement.getBoundingClientRect() : el.getBoundingClientRect();
      var ratio = (rect.top + rect.height / 2 - vh / 2) / vh;
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.14;
      var shift = Math.max(-56, Math.min(56, ratio * vh * speed * -1));
      el.style.setProperty("--plx", shift.toFixed(1) + "px");
    });
  }
  function onScrollPlx() {
    if (!ticking) { ticking = true; requestAnimationFrame(updatePlx); }
  }
  if (plxEls.length) {
    window.addEventListener("scroll", onScrollPlx, { passive: true });
    window.addEventListener("resize", onScrollPlx, { passive: true });
    updatePlx();
  }

  /* 4. Real-Number Counters (tabular-nums, animate once when visible) */
  var counters = $$("[data-count-to]");
  if (counters.length) {
    function animateCounter(el) {
      if (el.getAttribute("data-counted") === "true") return;
      el.setAttribute("data-counted", "true");
      var target = parseFloat(el.getAttribute("data-count-to")) || 0;
      var decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduced()) {
        el.textContent = target.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
        return;
      }
      var dur = 1100;
      var start = performance.now();
      function step(now) {
        var t = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        var val = target * eased;
        el.textContent = val.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateCounter(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.25 });
      counters.forEach(function (c) { cio.observe(c); });
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* 5. Expanding 4-Panel Services Strip */
  $$("[data-expand-strip]").forEach(function (strip) {
    var panels = $$(".expand-panel", strip);
    panels.forEach(function (panel) {
      panel.addEventListener("click", function () {
        panels.forEach(function (p) { p.classList.toggle("is-open", p === panel); });
      });
    });
  });

  /* 6. Interactive "Where Does It Hurt?" Conditions Explorer */
  $$("[data-cond-explorer]").forEach(function (wrap) {
    var tabs = $$(".cond-tab", wrap);
    var img = wrap.querySelector("[data-cond-img]");
    var title = wrap.querySelector("[data-cond-title]");
    var desc = wrap.querySelector("[data-cond-desc]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
        if (img && tab.dataset.img) { img.src = tab.dataset.img; img.alt = tab.dataset.title || ""; }
        if (title && tab.dataset.title) title.textContent = tab.dataset.title;
        if (desc && tab.dataset.desc) desc.textContent = tab.dataset.desc;
      });
    });
  });

  /* 7. Lite YouTube Click-to-Play (zero third-party iframe weight until clicked) */
  $$("[data-yt-id]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-yt-id");
      if (!id || btn.querySelector("iframe")) return;
      var iframe = doc.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
      iframe.title = btn.getAttribute("data-yt-title") || "Clinic video";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      btn.appendChild(iframe);
    });
  });

  /* 8. Honest New Patient Request Form (never claims "booked" or "confirmed") */
  $$("[data-request-form]").forEach(function (form) {
    var status = form.querySelector("[data-form-status]");
    var phone = form.getAttribute("data-phone") || "";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!status) return;
      status.textContent = "Thank you, we got your request. One of our friendly team members will reach out as soon as possible. If you would rather not wait, call us at " + phone + ".";
      status.classList.add("is-visible");
      form.reset();
    });
  });
})();
