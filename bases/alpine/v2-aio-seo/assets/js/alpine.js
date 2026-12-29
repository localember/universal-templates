/* Alpine V2 behaviour: header scroll-flip, lazy Ken Burns rotation, mobile menu. */
(function () {
  var header = document.querySelector('.alp-header');
  if (header) {
    var on = false;
    function update() {
      var should = window.scrollY > 8;
      if (should === on) return;
      on = should;
      header.classList.toggle('alp-header--scrolled', on);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  var toggle = document.querySelector('.alp-menu-toggle');
  var list = document.querySelector('.alp-nav__list');
  if (toggle && list) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      list.classList.toggle('alp-nav__list--open', !open);
    });
  }

  var stack = document.getElementById('le-hero-slides');
  if (stack) {
    var slides = stack.children;
    function hydrateSlides() {
      for (var k = 0; k < slides.length; k++) {
        var bg = slides[k].getAttribute('data-bg');
        if (bg) {
          slides[k].style.backgroundImage = 'url(' + bg + ')';
          slides[k].removeAttribute('data-bg');
        }
      }
    }
    if (slides.length >= 2 && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var i = 0, timer = null;
      function show(n) {
        hydrateSlides();
        for (var k = 0; k < slides.length; k++) slides[k].classList.toggle('is-active', k === n);
      }
      function start() { if (!timer) timer = setInterval(function () { i = (i + 1) % slides.length; show(i); }, 6000); }
      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      start();
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    }
  }
})();
