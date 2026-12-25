/* Via Group Investment — site behaviour.
   Language switch (English default, Arabic toggle), mobile menu, reveal on scroll.
   No dependencies, no build step. */
(function () {
  var root = document.documentElement;
  var KEY = 'via-lang';

  var TITLES = {
    index: { en: 'Via Group Investment — Contracting and development in Cairo', ar: 'مجموعة ڤيا الاستثمارية — مقاولات وتطوير عقاري في القاهرة' },
    about: { en: 'About — Via Group Investment', ar: 'من نحن — مجموعة ڤيا الاستثمارية' },
    services: { en: 'Our Services — Via Group Investment', ar: 'خدماتنا — مجموعة ڤيا الاستثمارية' },
    projects: { en: 'Projects — Via Group Investment', ar: 'المشروعات — مجموعة ڤيا الاستثمارية' },
    sectors: { en: 'Sectors — Via Group Investment', ar: 'القطاعات — مجموعة ڤيا الاستثمارية' },
    insights: { en: 'Insights — Via Group Investment', ar: 'رؤى — مجموعة ڤيا الاستثمارية' },
    contact: { en: 'Contact — Via Group Investment', ar: 'تواصل — مجموعة ڤيا الاستثمارية' },
    execution: { en: 'How we work — Via Group Investment', ar: 'طريقة التنفيذ — مجموعة ڤيا الاستثمارية' }
  };

  var page = document.body.getAttribute('data-page') || 'index';

  function setLang(lang, store) {
    if (lang !== 'ar') lang = 'en';
    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });
    if (TITLES[page]) document.title = TITLES[page][lang];
    if (store) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
  }

  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); });
  });

  var asked = null;
  try { asked = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  setLang((asked === 'ar' || asked === 'en') ? asked : (saved === 'ar' ? 'ar' : 'en'), false);

  /* mobile menu */
  var menu = document.querySelector('.mnav');
  var openBtn = document.querySelector('.mnav-toggle');
  var closeBtn = document.querySelector('.mnav-close');
  if (menu && openBtn) {
    var open = function () { menu.classList.add('open'); document.body.style.overflow = 'hidden'; };
    var close = function () { menu.classList.remove('open'); document.body.style.overflow = ''; };
    openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* reveal + header state */
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  if (!reduce && 'IntersectionObserver' in window) {
    var items = [].slice.call(document.querySelectorAll('[data-reveal]'));
    items.forEach(function (el) {
      var i = 0, s = el.previousElementSibling;
      while (s) { if (s.hasAttribute && s.hasAttribute('data-reveal')) i++; s = s.previousElementSibling; }
      if (i) el.style.transitionDelay = (Math.min(i, 5) * 0.06).toFixed(2) + 's';
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  var queued = false;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    document.body.classList.toggle('scrolled', y > 12);
    queued = false;
  }
  window.addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
})();
