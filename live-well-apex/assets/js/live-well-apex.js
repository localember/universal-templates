/* Live Well Chiropractic - Apex baseline interactions, animations & two-office picker */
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
  function updateStickyHeader() {
    if (!header) return;
    if (window.scrollY > 48) {
      header.classList.add("is-sticky-light");
    } else {
      header.classList.remove("is-sticky-light");
    }
  }
  window.addEventListener("scroll", updateStickyHeader, { passive: true });
  updateStickyHeader();

  /* 3. Two-office picker tabs (Layton & West Haven) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[role='tab'][data-office]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[role='tabpanel'][data-office-panel]"));
  function activateOffice(officeId) {
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-office") === officeId;
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });
    panels.forEach(function (panel) {
      var active = panel.getAttribute("data-office-panel") === officeId;
      if (active) {
        panel.removeAttribute("hidden");
        var iframe = panel.querySelector("iframe[data-src]");
        if (iframe && !iframe.getAttribute("src")) {
          iframe.setAttribute("src", iframe.getAttribute("data-src"));
        }
      } else {
        panel.setAttribute("hidden", "");
      }
    });
  }
  if (tabs.length && panels.length) {
    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activateOffice(tab.getAttribute("data-office"));
      });
      tab.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          var nextIdx = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
          tabs[nextIdx].focus();
          activateOffice(tabs[nextIdx].getAttribute("data-office"));
        }
      });
    });
  }

  /* 4. Progressive-enhancement scroll & load reveals */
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
    }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });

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
