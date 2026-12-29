(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Mobile nav menu toggle
  const navToggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Hero photo slideshow (crossfade, pause control, reduced-motion safe)
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".hero-dot"));
  const captionEl = document.getElementById("hero-caption");
  const prevBtn = document.getElementById("hero-prev");
  const nextBtn = document.getElementById("hero-next");
  const pauseBtn = document.getElementById("hero-pause");

  let activeIndex = 0;
  let slideTimer = null;
  let userPaused = prefersReduced.matches;

  const slidesWrap = document.querySelector(".hero-slides");
  function showSlide(index, animate = true) {
    if (animate && slidesWrap) slidesWrap.classList.add("is-ready");
    if (!slides.length) return;
    activeIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const isCurrent = i === activeIndex;
      slide.classList.toggle("is-active", isCurrent);
      slide.setAttribute("aria-hidden", String(!isCurrent));
    });
    dots.forEach((dot, i) => {
      const isCurrent = i === activeIndex;
      dot.classList.toggle("is-active", isCurrent);
      dot.setAttribute("aria-current", isCurrent ? "true" : "false");
    });
    if (captionEl) {
      captionEl.textContent = slides[activeIndex].dataset.caption || "";
    }
  }

  function updatePauseButton() {
    if (!pauseBtn) return;
    pauseBtn.setAttribute("aria-pressed", String(userPaused));
    pauseBtn.textContent = userPaused ? "Play" : "Pause";
  }

  function stopSlideshow() {
    if (slideTimer) {
      window.clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  function startSlideshow() {
    stopSlideshow();
    if (userPaused || prefersReduced.matches || slides.length < 2) return;
    slideTimer = window.setInterval(() => showSlide(activeIndex + 1), 5200);
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      showSlide(activeIndex - 1);
      startSlideshow();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      showSlide(activeIndex + 1);
      startSlideshow();
    });
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      showSlide(i);
      startSlideshow();
    });
  });

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      userPaused = !userPaused;
      updatePauseButton();
      if (userPaused) stopSlideshow();
      else startSlideshow();
    });
  }

  showSlide(0, false);
  updatePauseButton();
  startSlideshow();

  // Optional marquee pause control
  const marqueeBand = document.getElementById("marquee-band");
  const marqueePauseBtn = document.getElementById("marquee-pause");
  let marqueePaused = prefersReduced.matches;

  function syncMarquee() {
    if (!marqueeBand || !marqueePauseBtn) return;
    marqueeBand.classList.toggle("is-paused", marqueePaused);
    marqueePauseBtn.setAttribute("aria-pressed", String(marqueePaused));
    marqueePauseBtn.textContent = marqueePaused ? "Resume row" : "Pause row";
  }

  if (marqueePauseBtn) {
    marqueePauseBtn.addEventListener("click", () => {
      marqueePaused = !marqueePaused;
      syncMarquee();
    });
  }

  syncMarquee();

  // React if reduced-motion setting changes live
  if (typeof prefersReduced.addEventListener === "function") {
    prefersReduced.addEventListener("change", (event) => {
      if (event.matches) {
        userPaused = true;
        marqueePaused = true;
        stopSlideshow();
      }
      updatePauseButton();
      syncMarquee();
    });
  }
})();
