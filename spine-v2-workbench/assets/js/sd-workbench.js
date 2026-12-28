/* Spine Design V2 Interactive Workbench: Original spinedesignchiro.com animations + live variant switchers + hideable review bar */
(function () {
  "use strict";

  var STORAGE_KEY = "le_spine_v2_workbench_v1";
  var VARIANT_LABELS = {
    "0": "0 · Baseline",
    "1": "1 · Refined Craft",
    "2": "2 · Studio Wow"
  };

  /* 1. Mobile Menu Toggle (from V2 base) */
  var menuBtn = document.querySelector(".menu-btn");
  var siteNav = document.getElementById("site-nav");
  if (menuBtn && siteNav) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!open));
      siteNav.classList.toggle("is-open", !open);
    });
  }

  /* 2. Original spinedesignchiro.com Sticky Dark-to-White Header (BreakdanceHeaderBuilder) */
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

  /* 3. Original spinedesignchiro.com BreakdanceEntrance Scroll & Load Reveals */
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
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });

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

  /* 4. Services Variant 2 (Studio Wow): Expanding Photo Pillar Strip */
  var svcCards = Array.prototype.slice.call(document.querySelectorAll("#services .svc"));
  function activateService(card) {
    svcCards.forEach(function (c) { c.classList.toggle("is-expanded", c === card); });
  }
  svcCards.forEach(function (card) {
    card.addEventListener("mouseenter", function () {
      var sec = document.getElementById("services");
      if (sec && sec.getAttribute("data-variant") === "2") activateService(card);
    });
    card.addEventListener("click", function (e) {
      var sec = document.getElementById("services");
      if (sec && sec.getAttribute("data-variant") === "2") {
        if (e.target && e.target.closest("a.more")) return;
        activateService(card);
      }
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        var sec = document.getElementById("services");
        if (sec && sec.getAttribute("data-variant") === "2") {
          e.preventDefault();
          activateService(card);
        }
      }
    });
  });

  /* 5. Conditions Variant 2 (Studio Wow): Split Explorer with Blur-Fade Cross-Transition */
  var condCards = Array.prototype.slice.call(document.querySelectorAll("#conditions .cond"));
  var stageCard = document.querySelector(".cond-stage__card");
  var stageImg = document.getElementById("cond-stage-img");
  var stageIdx = document.getElementById("cond-stage-idx");
  var stageTitle = document.getElementById("cond-stage-title");
  var stageDesc = document.getElementById("cond-stage-desc");
  var stageApproach = document.getElementById("cond-stage-approach");
  var swapTimer = null;

  function activateCondition(card, idx) {
    condCards.forEach(function (c) { c.classList.toggle("is-active", c === card); });
    if (!stageCard) return;
    var detail = card.querySelector(".cond__detail");
    var p = card.querySelector("p");
    if (!detail) return;
    var nextImg = detail.getAttribute("data-img") || "";
    var nextTitle = detail.getAttribute("data-title") || "";
    var nextApproach = detail.getAttribute("data-approach") || "";
    var nextDesc = p ? p.textContent : "";

    stageCard.classList.add("is-swapping");
    clearTimeout(swapTimer);
    swapTimer = setTimeout(function () {
      if (stageImg) { stageImg.src = nextImg; stageImg.alt = nextTitle + " care"; }
      if (stageIdx) stageIdx.textContent = String(idx + 1).padStart(2, "0") + " / 06";
      if (stageTitle) stageTitle.textContent = nextTitle;
      if (stageDesc) stageDesc.textContent = nextDesc;
      if (stageApproach) stageApproach.textContent = nextApproach;
      stageCard.classList.remove("is-swapping");
    }, 110);
  }

  condCards.forEach(function (card, idx) {
    card.addEventListener("click", function () {
      var sec = document.getElementById("conditions");
      if (sec && sec.getAttribute("data-variant") === "2") activateCondition(card, idx);
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        var sec = document.getElementById("conditions");
        if (sec && sec.getAttribute("data-variant") === "2") {
          e.preventDefault();
          activateCondition(card, idx);
        }
      }
    });
  });

  /* 6. Review UI State (persisted in localStorage) */
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return {
          variants: parsed.variants || { hero: "0", services: "0", conditions: "0" },
          statuses: parsed.statuses || {},
          notes: parsed.notes || {},
          hidden: Boolean(parsed.hidden)
        };
      }
    } catch (e) {}
    return { variants: { hero: "0", services: "0", conditions: "0" }, statuses: {}, notes: {}, hidden: false };
  }

  var state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-wb-section]"));

  function applyVariant(secId, variantVal) {
    var sec = document.querySelector('[data-wb-section="' + secId + '"]');
    if (!sec) return;
    sec.setAttribute("data-variant", variantVal);
    state.variants[secId] = variantVal;

    if (secId === "hero") {
      document.body.classList.toggle("hero-v2-wow", variantVal === "2");
      var vid = sec.querySelector(".hero__vid");
      if (vid && (variantVal === "1" || variantVal === "2")) {
        vid.play().catch(function () {});
      }
    }
    var seg = sec.querySelector(".wb-seg");
    if (seg) {
      Array.prototype.forEach.call(seg.querySelectorAll("button"), function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-val") === variantVal);
      });
    }
    saveState();
  }

  function updateCount() {
    var countEl = document.getElementById("wb-count");
    if (!countEl) return;
    var reviewed = sections.filter(function (s) {
      var id = s.getAttribute("data-wb-section");
      return Boolean(state.statuses[id] || (state.notes[id] && state.notes[id].trim()));
    }).length;
    countEl.textContent = reviewed + " / " + sections.length + " sections reviewed";
  }

  /* Build sleek per-section review strip */
  sections.forEach(function (sec) {
    var id = sec.getAttribute("data-wb-section");
    var label = sec.getAttribute("data-wb-label") || id;
    var hasVariants = sec.getAttribute("data-wb-variants") === "true";

    var wrap = document.createElement("div");
    wrap.className = "wb-strip-wrap";
    var strip = document.createElement("div");
    strip.className = "wb-strip";
    strip.setAttribute("role", "region");
    strip.setAttribute("aria-label", label + " review controls");

    var nameEl = document.createElement("span");
    nameEl.className = "wb-strip__name";
    nameEl.textContent = label;
    strip.appendChild(nameEl);

    if (hasVariants) {
      var seg = document.createElement("div");
      seg.className = "wb-seg";
      ["0", "1", "2"].forEach(function (v) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("data-val", v);
        btn.textContent = VARIANT_LABELS[v];
        if ((state.variants[id] || "0") === v) btn.classList.add("is-active");
        btn.addEventListener("click", function () { applyVariant(id, v); });
        seg.appendChild(btn);
      });
      strip.appendChild(seg);
    }

    var statusGroup = document.createElement("div");
    statusGroup.className = "wb-status-group";

    var approveBtn = document.createElement("button");
    approveBtn.type = "button";
    approveBtn.className = "wb-btn-status" + (state.statuses[id] === "Approved" ? " is-approved" : "");
    approveBtn.textContent = "Approve";

    var tweaksBtn = document.createElement("button");
    tweaksBtn.type = "button";
    tweaksBtn.className = "wb-btn-status" + (state.statuses[id] === "Needs Tweaks" ? " is-tweaks" : "");
    tweaksBtn.textContent = "Needs Tweaks";

    approveBtn.addEventListener("click", function () {
      state.statuses[id] = state.statuses[id] === "Approved" ? "" : "Approved";
      approveBtn.classList.toggle("is-approved", state.statuses[id] === "Approved");
      tweaksBtn.classList.remove("is-tweaks");
      saveState();
      updateCount();
    });
    tweaksBtn.addEventListener("click", function () {
      state.statuses[id] = state.statuses[id] === "Needs Tweaks" ? "" : "Needs Tweaks";
      tweaksBtn.classList.toggle("is-tweaks", state.statuses[id] === "Needs Tweaks");
      approveBtn.classList.remove("is-approved");
      saveState();
      updateCount();
    });

    statusGroup.appendChild(approveBtn);
    statusGroup.appendChild(tweaksBtn);
    strip.appendChild(statusGroup);

    var noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.className = "wb-note";
    noteInput.placeholder = "Quick note...";
    noteInput.value = state.notes[id] || "";
    noteInput.setAttribute("aria-label", "Note for " + label);
    noteInput.addEventListener("input", function () {
      state.notes[id] = noteInput.value;
      saveState();
      updateCount();
    });
    strip.appendChild(noteInput);

    wrap.appendChild(strip);
    sec.insertBefore(wrap, sec.firstChild);
  });

  /* Build Bottom Floating Dock, Show UI Pill, Toast, and Fallback Copy Modal */
  var dock = document.createElement("div");
  dock.className = "wb-dock";
  dock.setAttribute("role", "region");
  dock.setAttribute("aria-label", "Workbench review dock");
  dock.innerHTML =
    '<button type="button" id="wb-hide-btn">Hide Review UI</button>' +
    '<span class="wb-dock__count" id="wb-count">0 / ' + sections.length + ' sections reviewed</span>' +
    '<button type="button" id="wb-reset-btn">Reset</button>' +
    '<button type="button" class="wb-copy-btn" id="wb-copy-btn">Copy My Picks &amp; Notes</button>';
  document.body.appendChild(dock);

  var showPill = document.createElement("button");
  showPill.type = "button";
  showPill.className = "wb-show-pill";
  showPill.id = "wb-show-btn";
  showPill.textContent = "Show Review UI";
  document.body.appendChild(showPill);

  var toast = document.createElement("div");
  toast.className = "wb-toast";
  toast.id = "wb-toast";
  toast.textContent = "Copied your picks & notes!";
  document.body.appendChild(toast);

  var modal = document.createElement("div");
  modal.className = "wb-modal";
  modal.id = "wb-modal";
  modal.innerHTML =
    '<div class="wb-modal__box" role="dialog" aria-modal="true" aria-labelledby="wb-modal-title">' +
    '<div class="wb-modal__head"><h3 id="wb-modal-title">Your Spine Design V2 Picks &amp; Notes</h3>' +
    '<button type="button" class="wb-modal__close" id="wb-modal-close">Close</button></div>' +
    '<textarea id="wb-modal-text" readonly></textarea></div>';
  document.body.appendChild(modal);

  function setHidden(flag) {
    state.hidden = flag;
    document.body.classList.toggle("wb-hidden", flag);
    saveState();
  }

  function buildSummary() {
    var lines = ["## Spine Design V2 Workbench Review", ""];
    lines.push("### Variant Picks");
    ["hero", "services", "conditions"].forEach(function (id) {
      var sec = document.querySelector('[data-wb-section="' + id + '"]');
      var label = sec ? sec.getAttribute("data-wb-label") : id;
      var v = state.variants[id] || "0";
      lines.push("- **" + label + ":** " + (VARIANT_LABELS[v] || v));
    });
    lines.push("", "### Section Feedback");
    var anyFeedback = false;
    sections.forEach(function (sec) {
      var id = sec.getAttribute("data-wb-section");
      var label = sec.getAttribute("data-wb-label") || id;
      var st = state.statuses[id] || "";
      var nt = (state.notes[id] || "").trim();
      if (st || nt) {
        anyFeedback = true;
        var parts = [];
        if (st) parts.push("[" + st + "]");
        if (nt) parts.push(nt);
        lines.push("- **" + label + ":** " + parts.join(" "));
      }
    });
    if (!anyFeedback) {
      lines.push("- No section notes added yet.");
    }
    return lines.join("\n");
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-shown");
    setTimeout(function () { toast.classList.remove("is-shown"); }, 2200);
  }

  document.getElementById("wb-hide-btn").addEventListener("click", function () { setHidden(true); });
  showPill.addEventListener("click", function () { setHidden(false); });

  document.getElementById("wb-reset-btn").addEventListener("click", function () {
    state = { variants: { hero: "0", services: "0", conditions: "0" }, statuses: {}, notes: {}, hidden: false };
    saveState();
    ["hero", "services", "conditions"].forEach(function (id) { applyVariant(id, "0"); });
    sections.forEach(function (sec) {
      Array.prototype.forEach.call(sec.querySelectorAll(".wb-btn-status"), function (b) {
        b.classList.remove("is-approved", "is-tweaks");
      });
      var inp = sec.querySelector(".wb-note");
      if (inp) inp.value = "";
    });
    updateCount();
    showToast("Reset to Baseline (0)");
  });

  document.getElementById("wb-copy-btn").addEventListener("click", function () {
    var summary = buildSummary();
    var ta = document.getElementById("wb-modal-text");
    if (ta) ta.value = summary;
    window.__wbLastSummary = summary;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(function () {
        showToast("Copied your picks & notes!");
      }).catch(function () {
        modal.classList.add("is-open");
        if (ta) ta.select();
      });
    } else {
      modal.classList.add("is-open");
      if (ta) ta.select();
    }
  });

  document.getElementById("wb-modal-close").addEventListener("click", function () {
    modal.classList.remove("is-open");
  });
  modal.addEventListener("click", function (e) {
    if (e.target === modal) modal.classList.remove("is-open");
  });

  /* Apply initial saved state */
  ["hero", "services", "conditions"].forEach(function (id) {
    applyVariant(id, state.variants[id] || "0");
  });
  setHidden(state.hidden);
  updateCount();
})();
