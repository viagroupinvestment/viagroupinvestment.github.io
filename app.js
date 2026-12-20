/* Language switch (English default) + in-page navigation. No dependencies. */
(function () {
  var root = document.documentElement;
  var KEY = 'via-lang';

  var TITLES = {
    en: 'Via Group Investment — Contracting and fit-out in Cairo',
    ar: 'مجموعة ڤيا الاستثمارية — مقاولات وتشطيبات في القاهرة'
  };

  function syncLinks(lang) {
    document.querySelectorAll('a[data-cross]').forEach(function (a) {
      var base = a.getAttribute('data-cross');
      var i = base.indexOf('#');
      var path = i < 0 ? base : base.slice(0, i);
      var hash = i < 0 ? '' : base.slice(i);
      a.setAttribute('href', path + '?lang=' + lang + hash);
    });
  }

  function setLang(lang, store) {
    if (lang !== 'ar') lang = 'en';
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.querySelectorAll('[data-page]').forEach(function (p) {
      if (p.dataset.page === lang) { p.removeAttribute('hidden'); }
      else { p.setAttribute('hidden', ''); }
    });
    document.querySelectorAll('.langswitch button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    document.title = TITLES[lang];
    syncLinks(lang);
    if (store) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
    window.scrollTo(0, 0);
  }

  document.querySelectorAll('.langswitch button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang, true); });
  });

  document.querySelectorAll('[data-scroll]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var active = document.querySelector('[data-page]:not([hidden])');
      var target = active && active.querySelector('[data-section="' + a.dataset.scroll + '"]');
      if (target) {
        ev.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ---- motion: staggered reveals, header condense, slow hero drift ---- */
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  document.documentElement.classList.add('js');

  if (!reduce && 'IntersectionObserver' in window) {
    var items = [].slice.call(document.querySelectorAll('[data-reveal]'));
    items.forEach(function (el) {
      var i = 0, s = el.previousElementSibling;
      while (s) { if (s.hasAttribute('data-reveal')) i++; s = s.previousElementSibling; }
      if (i) el.style.transitionDelay = (Math.min(i, 6) * 0.07).toFixed(2) + 's';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  }

  var figs = [].slice.call(document.querySelectorAll('[data-page] .hero-figure img'));
  var queued = false;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.body.classList.toggle('scrolled', y > 24);
    if (!reduce && figs.length && y < 900) {
      var off = Math.min(y * 0.07, 22);
      figs.forEach(function (f) { f.style.transform = 'translate3d(0,' + (-off).toFixed(1) + 'px,0)'; });
    }
    queued = false;
  }
  window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  var asked = null;
  try { asked = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var initial = (asked === 'ar' || asked === 'en') ? asked : (saved === 'ar' ? 'ar' : 'en');
  setLang(initial, false);
})();
