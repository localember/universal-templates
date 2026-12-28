/* V3 Expensive Layer behaviour. Progressive enhancement: without JS or with reduced motion, everything stays visible. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // grain overlays on dark editorial sections
  document.querySelectorAll('.apx-hero, .le-ambient').forEach(function (el) {
    var g = document.createElement('div');
    g.className = 'le-grain';
    g.setAttribute('aria-hidden', 'true');
    el.insertBefore(g, el.firstChild);
  });

  // scroll progress bar
  var bar = document.querySelector('.le-progress span');
  function progress() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  progress();
  window.addEventListener('scroll', progress, { passive: true });
  window.addEventListener('resize', progress);

  // hero ambient video (skipped for reduced motion or data saver)
  var hv = document.querySelector('.le-hero-video');
  var saveData = navigator.connection && navigator.connection.saveData;
  if (hv && !reduce && !saveData) {
    hv.muted = true;
    var tryPlay = function () {
      var pr = hv.play();
      if (pr && pr.then) pr.then(function () { hv.classList.add('is-playing'); }).catch(function () {});
      else hv.classList.add('is-playing');
    };
    if (hv.readyState >= 2) tryPlay(); else { hv.addEventListener('canplay', tryPlay, { once: true }); hv.preload = 'auto'; hv.load(); }
  }

  // staggered scroll reveals
  var groups = document.querySelectorAll('[data-stagger]');
  groups.forEach(function (g) {
    [].slice.call(g.children).forEach(function (child, i) {
      if (child.hasAttribute('data-reveal')) child.style.setProperty('--le-delay', (i * 90) + 'ms');
    });
  });
  var reveals = [].slice.call(document.querySelectorAll('[data-reveal]'));
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
    // safety: anything still hidden after load that is in view gets shown
    window.addEventListener('load', function () {
      setTimeout(function () {
        reveals.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible');
        });
      }, 1500);
    });
  }

  // stat counters
  function fmt(n, dec) {
    return n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  var counters = [].slice.call(document.querySelectorAll('[data-count]'));
  function runCounter(el) {
    if (el.__done) return;
    el.__done = true;
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = fmt(target, dec) + suffix; return; }
    var dur = 1600, start = null;
    function tick(ts) {
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - t, 4);
      el.textContent = fmt(target * eased, dec) + suffix;
      if (t < 1) requestAnimationFrame(tick); else el.textContent = fmt(target, dec) + suffix;
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  // pointer spotlight
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.le-step, .le-stat, .apx-condcard, .le-spot').forEach(function (card) {
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        card.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      });
    });
  }

  // clinic clip play buttons, hover preview on pointer devices
  document.querySelectorAll('.le-clip').forEach(function (clip) {
    var v = clip.querySelector('video');
    var btn = clip.querySelector('.le-clip__play');
    if (!v || !btn) return;
    v.muted = true;
    function setState() { clip.classList.toggle('is-playing', !v.paused); btn.setAttribute('aria-label', (v.paused ? 'Play ' : 'Pause ') + (v.getAttribute('aria-label') || 'video clip')); }
    btn.addEventListener('click', function () {
      if (v.paused) {
        document.querySelectorAll('.le-clip video').forEach(function (o) { if (o !== v) o.pause(); });
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      } else { v.pause(); clip.__userPaused = true; }
    });
    v.addEventListener('play', setState);
    v.addEventListener('pause', setState);
    if (window.matchMedia('(hover: hover)').matches && !reduce) {
      clip.addEventListener('mouseenter', function () { if (!clip.__userPaused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } });
      clip.addEventListener('mouseleave', function () { v.pause(); clip.__userPaused = false; });
    }
  });

  // animated details FAQ
  document.querySelectorAll('.le-faq').forEach(function (d) {
    var summary = d.querySelector('summary');
    var body = d.querySelector('.le-faq__a');
    if (!summary || !body || reduce) return;
    var anim = null;
    summary.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (anim) anim.cancel();
      var opening = !d.open;
      d.classList.add('is-animating');
      if (opening) {
        d.open = true;
        var h = body.scrollHeight;
        anim = body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      } else {
        var h0 = body.scrollHeight;
        anim = body.animate([{ height: h0 + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      }
      anim.onfinish = function () { if (!opening) d.open = false; d.classList.remove('is-animating'); anim = null; };
      anim.oncancel = function () { d.classList.remove('is-animating'); };
    });
  });
})();
