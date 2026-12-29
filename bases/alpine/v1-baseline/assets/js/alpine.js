/* Alpine behaviour. Session 1: header scroll-flip, Ken Burns rotation, mobile menu.
   Ken Burns pan is CSS (leKB1-4). This only toggles .is-active on a 6s timer,
   transcribed from write-global-code-alpine.php's "Alpine Hero Slideshow" slot. */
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
    if (slides.length >= 2 && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      var i = 0, timer = null;
      function show(n) {
        for (var k = 0; k < slides.length; k++) slides[k].classList.toggle('is-active', k === n);
      }
      function start() { if (!timer) timer = setInterval(function () { i = (i + 1) % slides.length; show(i); }, 6000); }
      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      show(0);
      start();
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    }
  }

  var faqs = document.querySelectorAll('.alp-faq__item');
  faqs.forEach(function (item) {
    var btn = item.querySelector('.alp-faq__q');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = item.classList.contains('is-open');
      faqs.forEach(function (x) { x.classList.remove('is-open'); });
      if (!open) item.classList.add('is-open');
    });
  });
})();
