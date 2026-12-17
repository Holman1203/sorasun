(function () {
  'use strict';

  var root = document.body;

  /* ---------- Theme ---------- */
  var themeToggle = document.getElementById('themeToggle');
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { window.localStorage.setItem('srf-theme', theme); } catch (e) {}
  }
  (function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem('srf-theme'); } catch (e) {}
    if (saved === 'light' || saved === 'dark') applyTheme(saved);
  })();
  themeToggle.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  /* ---------- Hero slider (three thematic areas) ---------- */
  var heroSlider = document.getElementById('heroSlider');
  if (heroSlider) {
    var heroSlides = heroSlider.querySelectorAll('.hero-slide');
    var heroDots = document.querySelectorAll('#heroDots button');
    var heroIndexEls = document.querySelectorAll('#heroIndex span');
    var heroPrev = document.getElementById('heroPrev');
    var heroNext = document.getElementById('heroNext');
    var heroScroll = heroSlider.querySelector('.hero-scroll');
    var heroIndex = 0;
    var HERO_MS = 7000;
    var heroElapsed = 0;
    var heroLast = 0;
    var heroPaused = false;
    var heroInView = true;
    var isHome = heroSlider.classList.contains('hero--duotone');
    var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var finePointer = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

    /* Count the slide's headline number up from zero when the slide appears (e.g. 18,000+). */
    function countUp(slide) {
      var el = slide.querySelector('.hero__stat-num');
      if (!el) return;
      if (!el.getAttribute('data-final')) el.setAttribute('data-final', el.textContent);
      var final = el.getAttribute('data-final');
      var m = final.match(/^([\d,]+)(.*)$/);
      if (!m || reduceMotion) { el.textContent = final; return; }
      var target = parseInt(m[1].replace(/,/g, ''), 10);
      var suffix = m[2];
      var start = null;
      var duration = 1500;
      if (el._raf) cancelAnimationFrame(el._raf);
      function step(now) {
        if (start === null) start = now;
        var t = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
        if (t < 1) el._raf = requestAnimationFrame(step); else el.textContent = final;
      }
      el.textContent = '0' + suffix;
      el._raf = requestAnimationFrame(step);
    }

    function showHero(i) {
      heroIndex = (i + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (s, idx) { s.classList.toggle('is-active', idx === heroIndex); });
      heroDots.forEach(function (d, idx) { d.classList.toggle('is-active', idx === heroIndex); });
      heroIndexEls.forEach(function (s, idx) { s.classList.toggle('is-active', idx === heroIndex); });
      heroElapsed = 0;
      heroSlider.style.setProperty('--p', '0');
      if (isHome) countUp(heroSlides[heroIndex]);
    }

    /* Autoplay: a frame loop that advances every HERO_MS, fills the active dot, and holds while the visitor
       hovers or focuses the hero, drags, scrolls the hero out of view, switches tabs, or prefers reduced motion. */
    function heroTick(now) {
      var dt = Math.min(now - heroLast, 100);
      heroLast = now;
      if (!heroPaused && heroInView && !document.hidden && !reduceMotion) {
        heroElapsed += dt;
        if (heroElapsed >= HERO_MS) showHero(heroIndex + 1);
        else heroSlider.style.setProperty('--p', (heroElapsed / HERO_MS).toFixed(4));
      }
      requestAnimationFrame(heroTick);
    }
    heroLast = performance.now();
    requestAnimationFrame(heroTick);

    heroDots.forEach(function (d, idx) { d.addEventListener('click', function () { showHero(idx); }); });
    if (heroPrev) heroPrev.addEventListener('click', function () { showHero(heroIndex - 1); });
    if (heroNext) heroNext.addEventListener('click', function () { showHero(heroIndex + 1); });
    var heroHover = false, heroFocus = false;
    function syncHeroPause() { heroPaused = heroHover || heroFocus; }
    heroSlider.addEventListener('mouseenter', function () { heroHover = true; syncHeroPause(); });
    heroSlider.addEventListener('mouseleave', function () { heroHover = false; syncHeroPause(); });
    /* Only keyboard focus holds the slider; a mouse click on a dot or arrow must not freeze it. */
    heroSlider.addEventListener('focusin', function (e) {
      try { heroFocus = e.target.matches(':focus-visible'); } catch (err) { heroFocus = false; }
      syncHeroPause();
    });
    heroSlider.addEventListener('focusout', function () { heroFocus = false; syncHeroPause(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { heroInView = entries[0].isIntersecting; }, { threshold: 0.25 }).observe(heroSlider);
    }

    /* Keyboard: left / right arrows move between slides while focus is inside the hero. */
    heroSlider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { showHero(heroIndex - 1); }
      else if (e.key === 'ArrowRight') { showHero(heroIndex + 1); }
    });

    /* Touch: swipe left / right. */
    var swipeX = 0, swipeY = 0;
    heroSlider.addEventListener('touchstart', function (e) {
      swipeX = e.changedTouches[0].clientX; swipeY = e.changedTouches[0].clientY;
    }, { passive: true });
    heroSlider.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - swipeX;
      var dy = e.changedTouches[0].clientY - swipeY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) showHero(heroIndex + (dx < 0 ? 1 : -1));
    }, { passive: true });

    if (isHome) {
      /* Slide numbers and the scroll cue become real controls. */
      heroIndexEls.forEach(function (s, idx) {
        s.setAttribute('role', 'button');
        s.setAttribute('tabindex', '0');
        s.setAttribute('aria-label', 'Show slide ' + (idx + 1));
        s.addEventListener('click', function () { showHero(idx); });
        s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showHero(idx); } });
      });
      if (heroScroll) {
        heroScroll.setAttribute('role', 'button');
        heroScroll.setAttribute('tabindex', '0');
        heroScroll.setAttribute('aria-label', 'Scroll to the next section');
        var goNext = function () {
          var next = heroSlider.nextElementSibling;
          if (next) next.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        };
        heroScroll.addEventListener('click', goNext);
        heroScroll.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goNext(); } });
      }

      /* Depth: the photo drifts with the pointer and slowly with scroll; the text counter-drifts slightly. */
      if (!reduceMotion) {
        if (finePointer) {
          heroSlider.addEventListener('pointermove', function (e) {
            var r = heroSlider.getBoundingClientRect();
            var nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
            var ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
            heroSlider.style.setProperty('--hx', (nx * -14).toFixed(1) + 'px');
            heroSlider.style.setProperty('--hy', (ny * -10).toFixed(1) + 'px');
          });
          heroSlider.addEventListener('mouseleave', function () {
            heroSlider.style.setProperty('--hx', '0px');
            heroSlider.style.setProperty('--hy', '0px');
          });
        }
        var scrollTicking = false;
        window.addEventListener('scroll', function () {
          if (scrollTicking) return;
          scrollTicking = true;
          requestAnimationFrame(function () {
            heroSlider.style.setProperty('--hs', Math.min(30, window.scrollY * 0.1).toFixed(1) + 'px');
            scrollTicking = false;
          });
        }, { passive: true });
      }

      /* Floating particle network: drifting dots joined by faint lines; the pointer joins in. */
      if (!reduceMotion) {
        var fx = document.createElement('canvas');
        fx.className = 'hero__fx';
        fx.setAttribute('aria-hidden', 'true');
        heroSlider.insertBefore(fx, heroSlider.firstChild);
        var fctx = fx.getContext('2d');
        var dots = [], fw = 0, fh = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
        var mouse = { x: -999, y: -999 };
        var LINK = 120;
        function sizeFx() {
          fw = heroSlider.clientWidth; fh = heroSlider.clientHeight;
          fx.width = fw * dpr; fx.height = fh * dpr;
          fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          var n = Math.max(18, Math.min(60, Math.round(fw * fh / 22000)));
          dots = [];
          for (var i = 0; i < n; i++) {
            dots.push({ x: Math.random() * fw, y: Math.random() * fh, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.4 + .8 });
          }
        }
        function drawFx() {
          if (heroInView && !document.hidden) {
            fctx.clearRect(0, 0, fw, fh);
            for (var i = 0; i < dots.length; i++) {
              var a = dots[i];
              a.x += a.vx; a.y += a.vy;
              if (a.x < 0 || a.x > fw) a.vx *= -1;
              if (a.y < 0 || a.y > fh) a.vy *= -1;
              fctx.beginPath(); fctx.arc(a.x, a.y, a.r, 0, 6.2832);
              fctx.fillStyle = 'rgba(255,214,170,.75)'; fctx.fill();
              for (var j = i + 1; j < dots.length; j++) {
                var b = dots[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
                if (d < LINK * LINK) {
                  fctx.strokeStyle = 'rgba(255,255,255,' + (0.22 * (1 - Math.sqrt(d) / LINK)).toFixed(3) + ')';
                  fctx.lineWidth = 1; fctx.beginPath(); fctx.moveTo(a.x, a.y); fctx.lineTo(b.x, b.y); fctx.stroke();
                }
              }
              var mx = a.x - mouse.x, my = a.y - mouse.y, md = mx * mx + my * my;
              if (md < 160 * 160) {
                fctx.strokeStyle = 'rgba(224,110,29,' + (0.5 * (1 - Math.sqrt(md) / 160)).toFixed(3) + ')';
                fctx.beginPath(); fctx.moveTo(a.x, a.y); fctx.lineTo(mouse.x, mouse.y); fctx.stroke();
              }
            }
          }
          requestAnimationFrame(drawFx);
        }
        sizeFx();
        window.addEventListener('resize', sizeFx);
        heroSlider.addEventListener('pointermove', function (e) {
          var r = heroSlider.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        });
        heroSlider.addEventListener('mouseleave', function () { mouse.x = -999; mouse.y = -999; });
        requestAnimationFrame(drawFx);
      }

      countUp(heroSlides[0]);
    }
  }

  /* ---------- About gallery (Who We Are photo showcase) ---------- */
  var aboutGallery = document.getElementById('aboutGallery');
  if (aboutGallery) {
    var agSlides = aboutGallery.querySelectorAll('.about-gallery__slide');
    var agThumbs = document.querySelectorAll('#aboutGalleryThumbs button');
    var agCaption = document.getElementById('aboutGalleryCaption');
    var agIndex = 0;
    var agTimer = null;

    function showAboutGallery(i) {
      agIndex = (i + agSlides.length) % agSlides.length;
      agSlides.forEach(function (s, idx) { s.classList.toggle('is-active', idx === agIndex); });
      agThumbs.forEach(function (t, idx) { t.classList.toggle('is-active', idx === agIndex); });
      if (agCaption) agCaption.textContent = agSlides[agIndex].getAttribute('data-caption') || '';
    }
    function startAboutGalleryAutoplay() {
      stopAboutGalleryAutoplay();
      agTimer = setInterval(function () { showAboutGallery(agIndex + 1); }, 4000);
    }
    function stopAboutGalleryAutoplay() { if (agTimer) clearInterval(agTimer); }

    agThumbs.forEach(function (t, idx) { t.addEventListener('click', function () { showAboutGallery(idx); startAboutGalleryAutoplay(); }); });
    aboutGallery.addEventListener('mouseenter', stopAboutGalleryAutoplay);
    aboutGallery.addEventListener('mouseleave', startAboutGalleryAutoplay);
    startAboutGalleryAutoplay();
  }

  /* ---------- Loader ---------- */
  var loader = document.getElementById('loader');
  var loaderBar = document.getElementById('loaderBar');
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { loader.classList.add('is-fading'); });
  });
  setTimeout(function () { loader.style.display = 'none'; }, 1400);

  /* ---------- Header scroll state ---------- */
  var header = document.getElementById('siteHeader');
  var backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', function () {
    var y = window.scrollY || window.pageYOffset || 0;
    header.classList.toggle('is-scrolled', y > 30);
    backToTop.classList.toggle('is-visible', y > 700);
  }, { passive: true });

  /* ---------- Nav dropdowns (desktop hover) ---------- */
  ['whoWeAreDropdown', 'whatWeDoDropdown', 'highlightDropdown', 'involvedDropdown'].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('mouseenter', function () { el.classList.add('is-open'); });
    el.addEventListener('mouseleave', function () { el.classList.remove('is-open'); });
  });

  /* ---------- Search ---------- */
  var searchToggle = document.getElementById('searchToggle');
  var searchBar = document.getElementById('searchBar');
  var searchInput = document.getElementById('searchInput');
  var searchResults = document.getElementById('searchResults');
  var onIndex = /(^|\/)(index\.html)?$/.test(window.location.pathname);
  function homeAnchor(hash) { return onIndex ? hash : 'index.html' + hash; }
  var searchIndex = [
    { name: 'Health Programme', anchor: homeAnchor('#programs') }, { name: 'Education Programme', anchor: homeAnchor('#programs') },
    { name: 'Nutrition Programme', anchor: homeAnchor('#programs') }, { name: 'WASH Programme', anchor: homeAnchor('#programs') },
    { name: 'Livelihood Programme', anchor: homeAnchor('#programs') }, { name: 'Child Protection', anchor: homeAnchor('#programs') },
    { name: 'Peacebuilding', anchor: homeAnchor('#programs') }, { name: 'Youth Development', anchor: homeAnchor('#programs') },
    { name: 'Donate', anchor: homeAnchor('#donate') }, { name: 'Volunteer', anchor: homeAnchor('#involved') },
    { name: 'Our Impact', anchor: homeAnchor('#impact') }, { name: 'Success Stories', anchor: homeAnchor('#stories') },
    { name: 'Contact Us', anchor: homeAnchor('#contact') }, { name: 'FAQ', anchor: homeAnchor('#faq') },
    { name: 'About Us', anchor: 'about.html' }, { name: 'Mission', anchor: 'about.html#mission' },
    { name: 'Vision and Core Value', anchor: 'about.html#vision' }, { name: 'Our Team', anchor: 'about.html#team' },
  ];
  searchToggle.addEventListener('click', function () {
    var open = searchBar.classList.toggle('is-open');
    searchInput.value = '';
    renderSearchResults('');
    if (open) searchInput.focus();
  });
  function renderSearchResults(query) {
    var q = query.trim().toLowerCase();
    searchResults.innerHTML = '';
    if (q.length < 2) { searchResults.classList.remove('has-results'); return; }
    var matches = searchIndex.filter(function (r) { return r.name.toLowerCase().indexOf(q) !== -1; }).slice(0, 6);
    if (!matches.length) { searchResults.classList.remove('has-results'); return; }
    matches.forEach(function (r) {
      var a = document.createElement('a');
      a.href = r.anchor;
      a.textContent = r.name;
      a.addEventListener('click', function () { searchBar.classList.remove('is-open'); });
      searchResults.appendChild(a);
    });
    searchResults.classList.add('has-results');
  }
  searchInput.addEventListener('input', function () { renderSearchResults(searchInput.value); });

  /* ---------- Mobile drawer ---------- */
  var menuToggle = document.getElementById('menuToggle');
  var drawer = document.getElementById('drawer');
  var drawerScrim = document.getElementById('drawerScrim');
  var drawerClose = document.getElementById('drawerClose');
  function openDrawer() { drawer.classList.add('is-open'); drawerScrim.classList.add('is-open'); }
  function closeDrawer() { drawer.classList.remove('is-open'); drawerScrim.classList.remove('is-open'); }
  menuToggle.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', closeDrawer);
  drawerScrim.addEventListener('click', closeDrawer);
  drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeDrawer); });
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 960) closeDrawer();
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  var statsAnimated = false;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        var id = entry.target.getAttribute('data-reveal');
        if (id === 'stats' && !statsAnimated) { statsAnimated = true; animateStats(); }
        if (id === 'impact') animateBars(document.querySelectorAll('#impact .bar-fill'));
        if (id === 'projects') animateBars(document.querySelectorAll('.progress-fill'));
      }
    });
  }, { threshold: 0.2 });
  revealEls.forEach(function (el) { observer.observe(el); });

  function animateBars(bars) {
    bars.forEach(function (bar) {
      var target = bar.getAttribute('data-width');
      requestAnimationFrame(function () { bar.style.width = target + '%'; });
    });
  }

  function animateStats() {
    var stats = document.querySelectorAll('.stat__num, .stat-band__num');
    var duration = 1500;
    var start = performance.now();
    function tick(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      stats.forEach(function (el) {
        var target = parseInt(el.getAttribute('data-target'), 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var val = Math.round(target * eased);
        el.textContent = val.toLocaleString('en-US') + suffix;
      });
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Programs carousel ---------- */
  var programsCarousel = document.getElementById('programsCarousel');
  if (programsCarousel) {
    var programsPrev = document.getElementById('programsPrev');
    var programsNext = document.getElementById('programsNext');
    function programsScrollStep() {
      var card = programsCarousel.querySelector('.program-card');
      if (!card) return 300;
      var style = getComputedStyle(programsCarousel);
      var gap = parseFloat(style.columnGap || style.gap || 20);
      return card.getBoundingClientRect().width + gap;
    }
    if (programsPrev) programsPrev.addEventListener('click', function () { programsCarousel.scrollBy({ left: -programsScrollStep(), behavior: 'smooth' }); });
    if (programsNext) programsNext.addEventListener('click', function () { programsCarousel.scrollBy({ left: programsScrollStep(), behavior: 'smooth' }); });
  }

  /* ---------- Work gallery carousel (programmes page) ---------- */
  var workGalleryTrack = document.getElementById('workGalleryTrack');
  if (workGalleryTrack) {
    var workGalleryPrev = document.getElementById('workGalleryPrev');
    var workGalleryNext = document.getElementById('workGalleryNext');
    function workGalleryScrollStep() {
      var item = workGalleryTrack.querySelector('.workgallery-item');
      if (!item) return 300;
      var style = getComputedStyle(workGalleryTrack);
      var gap = parseFloat(style.columnGap || style.gap || 20);
      return item.getBoundingClientRect().width + gap;
    }
    if (workGalleryPrev) workGalleryPrev.addEventListener('click', function () { workGalleryTrack.scrollBy({ left: -workGalleryScrollStep(), behavior: 'smooth' }); });
    if (workGalleryNext) workGalleryNext.addEventListener('click', function () { workGalleryTrack.scrollBy({ left: workGalleryScrollStep(), behavior: 'smooth' }); });
  }

  /* ---------- Gallery filter ---------- */
  var galleryFilters = document.querySelectorAll('#galleryFilters button');
  var galleryItems = document.querySelectorAll('#galleryGrid .gallery-item');
  galleryFilters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      galleryFilters.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var cat = btn.getAttribute('data-cat');
      galleryItems.forEach(function (item) {
        item.style.display = (cat === 'All' || item.getAttribute('data-cat') === cat) ? '' : 'none';
      });
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var wasOpen = item.classList.contains('is-open');
      document.querySelectorAll('.faq-item').forEach(function (i) { i.classList.remove('is-open'); });
      if (!wasOpen) item.classList.add('is-open');
    });
  });

  /* ---------- Donate modal (multi-step, site-wide) ---------- */
  (function () {
    var state = { step: 1, presetIdx: 1, custom: '', useCustom: false, freq: null, name: '', email: '', honor: '', anon: false };
    var PRESETS = [2000, 5000, 10000, 25000];
    var IMPACT = [
      'Packs a hygiene kit for one family.',
      'Supports two weeks of nutrition care for a malnourished child.',
      'Supplies a classroom with learning materials.',
      'Funds a water quality test for a community borehole.',
    ];

    var tpl = '' +
      '<div class="donate-modal-overlay" id="donateModalOverlay">' +
        '<div class="donate-modal" id="donateModal">' +
          '<div class="donate-modal__head">' +
            '<div class="donate-modal__brand"><img src="assets/img/logo-mark.png" alt="Sorasun Foundation"><span>Support Our Mission</span></div>' +
            '<button type="button" class="donate-modal__close" id="dmClose" aria-label="Close donate dialog"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg></button>' +
          '</div>' +
          '<div class="donate-modal__progress" id="dmProgress"><span class="donate-modal__seg" id="dmSeg1"></span><span class="donate-modal__seg" id="dmSeg2"></span><span class="donate-modal__seg" id="dmSeg3"></span></div>' +
          '<div class="donate-modal__steplabels" id="dmStepLabels"><span id="dmLab1">AMOUNT</span><span id="dmLab2">FREQUENCY</span><span id="dmLab3">DETAILS</span></div>' +
          '<div class="donate-modal__step" id="dmStep1">' +
            '<h3>Choose your gift</h3>' +
            '<div class="donate-modal__presets" id="dmPresets"></div>' +
            '<div class="field"><label for="dmCustomAmount">Or enter another amount</label><div style="position:relative">' +
              '<span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);font-weight:600;color:var(--color-text-subtle)">₦</span>' +
              '<input class="input" id="dmCustomAmount" type="text" inputmode="numeric" placeholder="0.00" style="padding-left:30px">' +
            '</div></div>' +
            '<p class="donate-modal__impact" id="dmImpactLine1"></p>' +
            '<button type="button" class="btn btn--primary btn--lg btn--block" id="dmNext1">Choose an amount</button>' +
          '</div>' +
          '<div class="donate-modal__step" id="dmStep2" style="display:none">' +
            '<h3>How often?</h3>' +
            '<div class="donate-modal__freq">' +
              '<button type="button" class="donate-modal__freq-opt" id="dmOnce"><strong>One-time</strong><span>A single gift, right where it&rsquo;s needed today.</span></button>' +
              '<button type="button" class="donate-modal__freq-opt" id="dmMonthly"><span class="donate-modal__badge">MOST IMPACT</span><strong>Monthly</strong><span>Steady support we can plan programmes around.</span></button>' +
            '</div>' +
            '<p class="donate-modal__impact" id="dmFreqLine"></p>' +
            '<div class="donate-modal__actions"><button type="button" class="btn btn--outline btn--lg" id="dmBack2">Back</button><div class="btn--flex"><button type="button" class="btn btn--primary btn--lg btn--block" id="dmNext2">Continue</button></div></div>' +
          '</div>' +
          '<div class="donate-modal__step" id="dmStep3" style="display:none">' +
            '<h3>Your details</h3>' +
            '<div class="field"><label for="dmName">Full name</label><input class="input" id="dmName" type="text" placeholder="Your full name"></div>' +
            '<div class="field"><label for="dmEmail">Email</label><input class="input" id="dmEmail" type="email" placeholder="you@example.com"></div>' +
            '<div class="field"><label for="dmHonor">Dedicate this gift (optional)</label><input class="input" id="dmHonor" type="text" placeholder="In honor of&hellip;"></div>' +
            '<label class="donate-modal__check"><input type="checkbox" id="dmAnon"><span>Keep my gift anonymous</span></label>' +
            '<div class="donate-modal__actions"><button type="button" class="btn btn--outline btn--lg" id="dmBack3">Back</button><div class="btn--flex"><button type="button" class="btn btn--primary btn--lg btn--block" id="dmNext3">Complete gift</button></div></div>' +
            '<span style="display:block;font-size:11px;color:var(--color-text-subtle);text-align:center">Design preview &mdash; no real payment is processed.</span>' +
          '</div>' +
          '<div class="donate-modal__step donate-modal__confirm" id="dmStep4" style="display:none">' +
            '<div id="dmProcessing"><span class="donate-modal__spinner"></span><p style="font-size:14px;color:var(--color-text-muted)">Preparing your gift&hellip;</p></div>' +
            '<div id="dmDone" style="display:none">' +
              '<span class="donate-modal__check-icon"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></span>' +
              '<h3 id="dmThanksName">Thank you.</h3>' +
              '<p id="dmSummaryLine"></p>' +
              '<p id="dmHonorText" style="display:none;font-size:13px;font-style:italic;color:var(--blue-700)"></p>' +
              '<p style="max-width:380px;font-size:13px;line-height:1.65;color:var(--color-text-muted)">A receipt is on its way to your inbox. You just moved a community forward &mdash; we&rsquo;ll show you exactly how.</p>' +
              '<button type="button" class="btn btn--outline btn--md" id="dmDoneBtn">Done</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var holder = document.createElement('div');
    holder.innerHTML = tpl;
    document.body.appendChild(holder.firstElementChild);

    var dmOverlay = document.getElementById('donateModalOverlay');
    var dmModal = document.getElementById('donateModal');

    function sym() { return '₦'; }
    function fmt(v) { return sym() + Math.round(v).toLocaleString('en-US'); }
    function effAmount() {
      if (state.useCustom) { var v = parseFloat(state.custom); return isNaN(v) || v <= 0 ? 0 : v; }
      return PRESETS[state.presetIdx];
    }
    function emailOk(v) { return /.+@.+\..+/.test(v); }

    function renderPresets() {
      var grid = document.getElementById('dmPresets');
      grid.innerHTML = '';
      PRESETS.forEach(function (v, i) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'donate-modal__preset' + (!state.useCustom && state.presetIdx === i ? ' is-selected' : '');
        btn.innerHTML = '<strong>' + fmt(v) + '</strong><span>' + IMPACT[i] + '</span>';
        btn.addEventListener('click', function () {
          state.presetIdx = i; state.useCustom = false; state.custom = '';
          document.getElementById('dmCustomAmount').value = '';
          renderPresets(); renderStep1();
        });
        grid.appendChild(btn);
      });
    }

    function renderStep1() {
      var amt = effAmount();
      var line = state.useCustom
        ? (amt > 0 ? 'Every naira of your ' + fmt(amt) + ' goes where it’s needed most.' : 'Enter an amount to see its impact.')
        : IMPACT[state.presetIdx];
      document.getElementById('dmImpactLine1').textContent = line;
      var btn = document.getElementById('dmNext1');
      btn.textContent = amt > 0 ? 'Continue with ' + fmt(amt) : 'Choose an amount';
      btn.disabled = amt <= 0;
    }

    function renderStep2() {
      document.getElementById('dmOnce').classList.toggle('is-selected', state.freq === 'once');
      document.getElementById('dmMonthly').classList.toggle('is-selected', state.freq === 'monthly');
      var amt = effAmount();
      document.getElementById('dmFreqLine').textContent = state.freq === 'monthly'
        ? fmt(amt) + ' a month keeps programmes running all year.'
        : state.freq === 'once' ? 'One-time gifts fund the most urgent needs first.' : '';
    }

    function renderStep3() {
      var btn = document.getElementById('dmNext3');
      var amt = effAmount(); var freq = state.freq || 'once';
      btn.textContent = 'Complete ' + (freq === 'monthly' ? 'monthly' : 'one-time') + ' gift · ' + fmt(amt);
      btn.disabled = !(state.name.trim() && emailOk(state.email));
    }

    function showStep(n) {
      for (var i = 1; i <= 4; i++) {
        var el = document.getElementById('dmStep' + i);
        if (el) el.style.display = i === n ? '' : 'none';
      }
      document.getElementById('dmProgress').style.display = n < 4 ? 'flex' : 'none';
      document.getElementById('dmStepLabels').style.display = n < 4 ? 'flex' : 'none';
      ['dmSeg1', 'dmSeg2', 'dmSeg3'].forEach(function (id, idx) {
        document.getElementById(id).classList.toggle('is-active', n >= idx + 1);
      });
      ['dmLab1', 'dmLab2', 'dmLab3'].forEach(function (id, idx) {
        document.getElementById(id).classList.toggle('is-active', n === idx + 1);
      });
      state.step = n;
      if (n === 1) renderStep1();
      if (n === 2) renderStep2();
      if (n === 3) renderStep3();
    }

    function openModal(presetIdx) {
      var idx = typeof presetIdx === 'string' ? parseInt(presetIdx, 10) : presetIdx;
      if (typeof idx === 'number' && !isNaN(idx) && PRESETS[idx] !== undefined) {
        state.presetIdx = idx; state.useCustom = false; state.custom = '';
      }
      document.getElementById('dmDone').style.display = 'none';
      document.getElementById('dmProcessing').style.display = '';
      renderPresets();
      showStep(1);
      dmOverlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      dmOverlay.classList.remove('is-open');
      document.body.style.overflow = '';
      if (state.step === 4) {
        state = { step: 1, presetIdx: 1, custom: '', useCustom: false, freq: null, name: '', email: '', honor: '', anon: false };
        document.getElementById('dmCustomAmount').value = '';
        document.getElementById('dmName').value = '';
        document.getElementById('dmEmail').value = '';
        document.getElementById('dmHonor').value = '';
        document.getElementById('dmAnon').checked = false;
      }
    }

    document.getElementById('dmClose').addEventListener('click', closeModal);
    dmOverlay.addEventListener('click', function (e) { if (e.target === dmOverlay) closeModal(); });
    dmModal.addEventListener('click', function (e) { e.stopPropagation(); });

    document.getElementById('dmCustomAmount').addEventListener('input', function (e) {
      e.target.value = e.target.value.replace(/[^0-9]/g, '');
      state.custom = e.target.value; state.useCustom = true;
      renderPresets(); renderStep1();
    });

    document.getElementById('dmNext1').addEventListener('click', function () { if (effAmount() > 0) showStep(2); });
    document.getElementById('dmOnce').addEventListener('click', function () { state.freq = 'once'; renderStep2(); });
    document.getElementById('dmMonthly').addEventListener('click', function () { state.freq = 'monthly'; renderStep2(); });
    document.getElementById('dmBack2').addEventListener('click', function () { showStep(1); });
    document.getElementById('dmNext2').addEventListener('click', function () { if (!state.freq) state.freq = 'once'; showStep(3); });
    document.getElementById('dmBack3').addEventListener('click', function () { showStep(2); });

    document.getElementById('dmName').addEventListener('input', function (e) { state.name = e.target.value; renderStep3(); });
    document.getElementById('dmEmail').addEventListener('input', function (e) { state.email = e.target.value; renderStep3(); });
    document.getElementById('dmHonor').addEventListener('input', function (e) { state.honor = e.target.value; });
    document.getElementById('dmAnon').addEventListener('change', function (e) { state.anon = e.target.checked; });

    document.getElementById('dmNext3').addEventListener('click', function () {
      if (!(state.name.trim() && emailOk(state.email))) return;
      showStep(4);
      document.getElementById('dmProcessing').style.display = '';
      document.getElementById('dmDone').style.display = 'none';
      setTimeout(function () {
        document.getElementById('dmProcessing').style.display = 'none';
        document.getElementById('dmDone').style.display = '';
        var first = state.anon ? 'friend' : (state.name.trim().split(' ')[0] || 'friend');
        document.getElementById('dmThanksName').textContent = 'Thank you, ' + first + '.';
        var amt = effAmount(); var freq = state.freq || 'once';
        document.getElementById('dmSummaryLine').textContent = fmt(amt) + ' · ' + (freq === 'monthly' ? 'Monthly' : 'One-time') + ' gift to Sorasun Foundation';
        var honorEl = document.getElementById('dmHonorText');
        if (state.honor.trim()) { honorEl.style.display = ''; honorEl.textContent = 'Dedicated in honor of ' + state.honor.trim(); }
        else { honorEl.style.display = 'none'; }
      }, 1100);
    });

    document.getElementById('dmDoneBtn').addEventListener('click', closeModal);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dmOverlay.classList.contains('is-open')) closeModal();
    });

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest && e.target.closest('[data-donate-trigger]');
      if (trigger) {
        e.preventDefault();
        var preset = trigger.getAttribute('data-preset');
        openModal(preset);
      }
    });
  })();

  /* ---------- Newsletter ---------- */
  var newsletterForm = document.getElementById('newsletterForm');
  var newsletterMsg = document.getElementById('newsletterMsg');
  newsletterForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('newsletterEmail').value;
    if (email) {
      newsletterForm.classList.add('is-hidden');
      newsletterMsg.classList.add('is-active');
    }
  });

  /* ---------- Contact form ---------- */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    var contactThanks = document.getElementById('contactThanks');
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      contactForm.classList.add('is-hidden');
      contactThanks.classList.add('is-active');
    });
    var contactAgain = document.getElementById('contactAgain');
    if (contactAgain) {
      contactAgain.addEventListener('click', function () {
        contactForm.reset();
        contactForm.classList.remove('is-hidden');
        contactThanks.classList.remove('is-active');
      });
    }
  }
})();
