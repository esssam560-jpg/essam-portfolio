/* Essam Ghanem portfolio: behaviour for every page.
   No dependencies. Each block checks that its elements exist, so the same file serves all pages. */
(function () {
  'use strict';
  var root = document.querySelector('.site');
  if (!root) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Intro: shown once per browser session ---------- */
  var loader = document.querySelector('.loader');
  if (loader) {
    var seen = false;
    try { seen = sessionStorage.getItem('intro-seen') === '1'; } catch (e) {}
    if (seen || reduce) {
      loader.remove();
    } else {
      try { sessionStorage.setItem('intro-seen', '1'); } catch (e) {}
      setTimeout(function () { loader.remove(); }, 3600);
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var canObserve = 'IntersectionObserver' in window && !reduce;
  var counted = false;
  function count() {
    if (counted) return;
    counted = true;
    var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    var start = performance.now();
    nodes.forEach(function (n) { n.textContent = '0'; });
    (function tick(now) {
      var t = Math.min(1, (now - start) / 3000);
      var k = t === 1 ? 1 : 1 - Math.exp(-9.23 * t) * (1 + 9.23 * t);
      nodes.forEach(function (n) { n.textContent = Math.round(Number(n.getAttribute('data-count')) * k); });
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }
  if (canObserve) {
    root.classList.add('js');
    var observers = {};
    var targets = document.querySelectorAll('.a, .h2[data-th]');
    Array.prototype.forEach.call(targets, function (el) {
      var th = el.hasAttribute('data-th') ? Number(el.getAttribute('data-th')) / 100 : 0.12;
      var key = String(th);
      if (!observers[key]) {
        observers[key] = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            e.target.setAttribute('data-in', '');
            if (e.target.classList.contains('counters')) count();
            observers[key].unobserve(e.target);
          });
        }, { threshold: th });
      }
      observers[key].observe(el);
    });
    var grids = document.querySelectorAll('.pgrid');
    if (grids.length) {
      var gio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.setAttribute('data-spread', '');
          gio.unobserve(e.target);
        });
      }, { rootMargin: '0px 0px -40% 0px' });
      Array.prototype.forEach.call(grids, function (g) { gio.observe(g); });
    }
  }

  /* ---------- Marquee durations from real widths ---------- */
  function sizeTickers() {
    Array.prototype.forEach.call(document.querySelectorAll('.track[data-speed]'), function (t) {
      var half = t.scrollWidth / 2;
      if (half) t.style.animationDuration = (half / Number(t.getAttribute('data-speed'))) + 's';
    });
  }
  sizeTickers();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeTickers);
  window.addEventListener('load', sizeTickers);

  /* ---------- Decode images ahead of time, one at a time, while the browser is idle ---------- */
  function warmImages() {
    var imgs = Array.prototype.slice.call(document.images).filter(function (i) { return i.decode; });
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
    (function next() {
      var img = imgs.shift();
      if (!img) return;
      img.decode().catch(function () {}).then(function () { idle(next); });
    })();
  }
  if (document.readyState === 'complete') setTimeout(warmImages, 800);
  else window.addEventListener('load', function () { setTimeout(warmImages, 800); });

  /* ---------- Pause marquees that are off screen ---------- */
  if ('IntersectionObserver' in window) {
    var mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('off', !e.isIntersecting); });
    }, { rootMargin: '100px' });
    Array.prototype.forEach.call(document.querySelectorAll('.mq'), function (m) { m.classList.add('off'); mio.observe(m); });
  }

  /* ---------- Hero stage: three cards slide together ---------- */
  var reels = Array.prototype.slice.call(document.querySelectorAll('[data-reel]'));
  if (reels.length && !reduce) {
    var SLIDES = 3;
    var glide = 'transform 1.6s linear(0,.11 3.1%,.251 6.25%,.475 12.5%,.631 18.75%,.741 25%,.818 31.25%,.873 37.5%,.911 43.75%,.937 50%,.969 62.5%,.985 75%,.993 87.5%,1)';
    var pos = 0;
    var apply = function (animated) {
      reels.forEach(function (r) {
        r.style.transition = animated ? glide : 'none';
        r.style.transform = 'translateX(' + (-100 * pos) + '%)';
      });
    };
    apply(false);
    var stageVisible = true;
    var stage = document.querySelector('.stage');
    if (stage && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { stageVisible = entries[0].isIntersecting; }).observe(stage);
    }
    (function loop() {
      setTimeout(function () {
        if (!stageVisible || document.hidden) { loop(); return; }
        pos += 1;
        apply(true);
        setTimeout(function () {
          if (pos >= SLIDES) { pos = 0; apply(false); }
          loop();
        }, 1600);
      }, 1500);
    })();
  }

  /* ---------- Testimonials slider ---------- */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.dot[data-go]'));
  if (slides.length) {
    var cur = 0, timer;
    var render = function () {
      slides.forEach(function (s, n) {
        s.setAttribute('data-state', n === cur ? 'active' : (n === (cur + slides.length - 1) % slides.length ? 'before' : 'after'));
      });
      dots.forEach(function (d, n) { d.setAttribute('aria-current', n === cur ? 'true' : 'false'); });
    };
    var restart = function () {
      clearInterval(timer);
      timer = setInterval(function () { go(cur + 1); }, 5000);
    };
    var go = function (n) {
      cur = (n + slides.length) % slides.length;
      render();
      restart();
    };
    dots.forEach(function (d) {
      d.addEventListener('click', function () { go(Number(d.getAttribute('data-go'))); });
    });
    var slider = document.getElementById('slider');
    if (slider) {
      var x0 = null;
      slider.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
      slider.addEventListener('pointerup', function (e) {
        if (x0 === null) return;
        var dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
      });
    }
    render();
    if (slides.length > 1) restart();
  }

  /* ---------- Mobile menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.hasAttribute('hidden');
      if (open) menu.removeAttribute('hidden'); else menu.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-close-menu]'), function (a) {
      a.addEventListener('click', function () {
        menu.setAttribute('hidden', '');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Smooth scrolling (1s, ease like Lenis) ---------- */
  /* Custom wheel smoothing is off by default (native scrolling is lighter on weak devices).
     Turn it on by adding the attribute data-smooth to the <html> tag. */
  if (!reduce && !window.__noSmooth && document.documentElement.hasAttribute('data-smooth') && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    var from = 0, to = 0, started = 0, running = false;
    var ease = function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); };
    var step = function () {
      var t = Math.min(1, (performance.now() - started) / 1000);
      window.scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(step); else running = false;
    };
    window.addEventListener('wheel', function (e) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (e.ctrlKey || e.defaultPrevented || max < 20 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      var inner = e.target.closest && e.target.closest('video');
      if (inner) return;
      e.preventDefault();
      var delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      to = Math.max(0, Math.min(max, (running ? to : window.scrollY) + delta));
      from = window.scrollY;
      started = performance.now();
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: false });
  }
})();
