/* ==========================================================================
   Local Ember Flagship System - Option C Interactions (opt-c.js)
   Horizontal-scroll services gallery with native scroll-snap, pointer drag,
   and Prev/Next arrow buttons. Vanilla JS, zero libraries.
   ========================================================================== */
(function () {
  "use strict";
  var doc = document;
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  $$("[data-hscroll]").forEach(function (wrap) {
    var track = wrap.querySelector("[data-hscroll-track]");
    var prev = wrap.querySelector("[data-hscroll-prev]");
    var next = wrap.querySelector("[data-hscroll-next]");
    var status = wrap.querySelector("[data-hscroll-status]");
    if (!track) return;

    function stepSize() {
      var card = track.querySelector(".hscroll-card");
      return card ? card.getBoundingClientRect().width + 20 : 380;
    }
    function updateStatus() {
      if (!status) return;
      var cards = $$(".hscroll-card", track);
      var idx = Math.min(cards.length, Math.max(1, Math.round(track.scrollLeft / stepSize()) + 1));
      status.textContent = idx + " / " + cards.length;
    }

    if (prev) prev.addEventListener("click", function () {
      track.scrollBy({ left: -stepSize(), behavior: "smooth" });
    });
    if (next) next.addEventListener("click", function () {
      track.scrollBy({ left: stepSize(), behavior: "smooth" });
    });
    track.addEventListener("scroll", updateStatus, { passive: true });
    updateStatus();

    /* Pointer drag-to-scroll */
    var isDown = false;
    var startX = 0;
    var startScroll = 0;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      isDown = true;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      track.classList.add("is-dragging");
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener("pointermove", function (e) {
      if (!isDown) return;
      track.scrollLeft = startScroll - (e.clientX - startX);
    });
    function endDrag() {
      isDown = false;
      track.classList.remove("is-dragging");
    }
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
  });
})();
