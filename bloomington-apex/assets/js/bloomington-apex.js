(function () {
  "use strict";

  /* 1. Mobile navigation toggle */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* 2. Sticky dark-to-white shrinking header */
  var header = document.querySelector(".site-header");
  var mobileBar = document.querySelector(".mobile-bar");
  function updateStickyHeader() {
    if (header) {
      if (window.scrollY > 48) {
        header.classList.add("is-sticky-light");
      } else {
        header.classList.remove("is-sticky-light");
      }
    }
    if (mobileBar) {
      if (window.scrollY > 360) {
        mobileBar.classList.add("is-shown");
      } else {
        mobileBar.classList.remove("is-shown");
      }
    }
  }
  window.addEventListener("scroll", updateStickyHeader, { passive: true });
  updateStickyHeader();

  /* 3. Progressive-enhancement scroll & load reveals */
  var entranceEls = Array.prototype.slice.call(document.querySelectorAll("[data-entrance]"));
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced && "IntersectionObserver" in window && entranceEls.length) {
    document.body.classList.add("sd-anim-ready");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -24px 0px" });

    entranceEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        requestAnimationFrame(function () {
          el.classList.add("is-in");
        });
      } else {
        io.observe(el);
      }
    });
  } else {
    entranceEls.forEach(function (el) { el.classList.add("is-in"); });
  }
})();
