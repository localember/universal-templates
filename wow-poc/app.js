// Apex Spine & Chiropractic: Restrained, purpose-built interactions
(() => {
  document.documentElement.classList.add("js-ready");

  // 1. Header scroll polish
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 28);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Mobile menu toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // 3. Interactive 4-Pillar Care Strip
  const carePanels = Array.from(document.querySelectorAll(".care-panel"));
  const activateCare = (target) => {
    carePanels.forEach((p) => p.classList.toggle("is-active", p === target));
  };
  carePanels.forEach((panel) => {
    panel.addEventListener("mouseenter", () => {
      if (window.innerWidth > 1080) activateCare(panel);
    });
    panel.addEventListener("focus", () => activateCare(panel));
    panel.addEventListener("click", () => activateCare(panel));
  });

  // 4. Interactive "Where does it hurt?" Condition Explorer
  const condTabs = Array.from(document.querySelectorAll(".cond-row"));
  const condPanels = Array.from(document.querySelectorAll(".cond-detail"));
  const selectCondition = (key) => {
    condTabs.forEach((tab) => {
      const active = tab.dataset.cond === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    condPanels.forEach((panel) => {
      const active = panel.dataset.condPanel === key;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
  };
  condTabs.forEach((tab) => {
    tab.addEventListener("click", () => selectCondition(tab.dataset.cond));
  });

  // 5. Calm scroll reveal (single pass, 14px rise)
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 6. Slide-Over Booking Sheet
  const sheet = document.getElementById("bookingSheet");
  const backdrop = document.getElementById("bookingBackdrop");
  const closeBtn = document.getElementById("closeBooking");
  const resetBtn = document.getElementById("resetBooking");
  const reasonInput = document.getElementById("bookingReason");
  const form = document.getElementById("bookingForm");
  const successBox = document.getElementById("bookingSuccess");
  const successText = document.getElementById("bookingSuccessText");
  let lastTrigger = null;

  const openSheet = (reason, trigger) => {
    lastTrigger = trigger || null;
    if (reasonInput && reason) reasonInput.value = reason;
    if (form) form.hidden = false;
    if (successBox) successBox.hidden = true;
    backdrop.hidden = false;
    sheet.hidden = false;
    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      sheet.classList.add("is-open");
    });
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  };

  const closeSheet = () => {
    backdrop.classList.remove("is-open");
    sheet.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => {
      backdrop.hidden = true;
      sheet.hidden = true;
      lastTrigger?.focus();
    }, 240);
  };

  document.querySelectorAll("[data-open-booking]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openSheet(btn.dataset.openBooking, btn);
    });
  });

  closeBtn?.addEventListener("click", closeSheet);
  resetBtn?.addEventListener("click", closeSheet);
  backdrop?.addEventListener("click", closeSheet);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sheet && !sheet.hidden) closeSheet();
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const reason = String(data.get("reason") || "your visit").trim();
    if (successText) {
      successText.textContent = "Thank you" + (name ? ", " + name : "") + ". Our Cedar Ridge front desk will call you shortly to confirm your " + reason.toLowerCase() + " and verify any insurance benefits.";
    }
    form.hidden = true;
    successBox.hidden = false;
  });
})();
