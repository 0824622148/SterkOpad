/**
 * STERK OPAD ENTERTAINMENT — main.js
 * Vanilla JS only. No frameworks.
 *
 * Sections:
 * 1. Nav: scroll behaviour + mobile hamburger
 * 2. Scroll animations (IntersectionObserver)
 * 3. Lightbox
 * 4. Form handling
 * 5. Contact page tabs
 * 6. Active nav link
 * 7. Smooth scroll for anchor links
 * 8. Hero release carousel (homepage)
 * 9. Picker dialogs (e.g. Apple Music artist picker)
 * 10. Pre-release labels (any page)
 */

(function () {
  'use strict';

  /* ============================================================
     1. NAVIGATION
     ============================================================ */
  const nav = document.querySelector('.nav');
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileNav = document.querySelector('.nav__mobile');
  const mobileLinks = document.querySelectorAll('.nav__mobile a');

  // Sticky nav on scroll
  function handleNavScroll() {
    if (window.scrollY > 60) {
      nav && nav.classList.add('scrolled');
    } else {
      nav && nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // run on load

  // Mobile hamburger toggle
  function toggleMobileNav() {
    if (!hamburger || !mobileNav) return;
    const isOpen = hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMobileNav() {
    if (!hamburger || !mobileNav) return;
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger && hamburger.addEventListener('click', toggleMobileNav);
  mobileLinks.forEach(link => link.addEventListener('click', closeMobileNav));

  // Close mobile nav on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMobileNav();
  });

  /* ============================================================
     2. SCROLL ANIMATIONS (IntersectionObserver)
     ============================================================ */
  const animatedEls = document.querySelectorAll('.animate-in');

  // Reveal once 12% of an element is on screen. An element several screens
  // tall can never show 12% of itself at once (the 70-tile media gallery on a
  // phone peaks around 11%), so it would stay invisible forever. Those reveal
  // as soon as they enter the viewport instead.
  const REVEAL_RATIO = 0.12;

  if (animatedEls.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const tall = entry.boundingClientRect.height * REVEAL_RATIO >
                       (entry.rootBounds ? entry.rootBounds.height : window.innerHeight);
          if (tall || entry.intersectionRatio >= REVEAL_RATIO) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: [0, REVEAL_RATIO], rootMargin: '0px 0px -40px 0px' }
    );

    animatedEls.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback: show all immediately
    animatedEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ============================================================
     3. LIGHTBOX
     ============================================================ */
  const lightbox = document.getElementById('lightbox');

  if (lightbox) {
    const lightboxImg = lightbox.querySelector('.lightbox__img');
    const closeBtn = lightbox.querySelector('.lightbox__close');
    const prevBtn = lightbox.querySelector('.lightbox__prev');
    const nextBtn = lightbox.querySelector('.lightbox__next');
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item[data-src]'));

    let currentIndex = 0;

    function openLightbox(index) {
      currentIndex = index;
      lightboxImg.src = galleryItems[index].dataset.src;
      lightboxImg.alt = galleryItems[index].dataset.alt || '';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      lightboxImg.src = '';
    }

    function showPrev() {
      currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
      lightboxImg.src = galleryItems[currentIndex].dataset.src;
    }

    function showNext() {
      currentIndex = (currentIndex + 1) % galleryItems.length;
      lightboxImg.src = galleryItems[currentIndex].dataset.src;
    }

    galleryItems.forEach(function (item, index) {
      item.addEventListener('click', function () { openLightbox(index); });
    });

    closeBtn && closeBtn.addEventListener('click', closeLightbox);
    prevBtn && prevBtn.addEventListener('click', showPrev);
    nextBtn && nextBtn.addEventListener('click', showNext);

    // Click outside image to close
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    // Keyboard navigation
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    });
  }

  /* ============================================================
     4. FORM HANDLING
     ============================================================ */
  const forms = document.querySelectorAll('.contact-form');

  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      const successEl = form.querySelector('.form-success');
      const submitBtn = form.querySelector('[type="submit"]');

      // Validate all required fields
      const required = form.querySelectorAll('[required]');
      let allFilled = true;

      required.forEach(function (field) {
        if (!field.value.trim()) {
          allFilled = false;
          field.style.borderColor = 'var(--red)';
          field.addEventListener('input', function () {
            field.style.borderColor = '';
          }, { once: true });
        }
      });

      if (!allFilled) {
        e.preventDefault();
        return;
      }

      // If using mailto (default), let browser handle it.
      // If using Formspree or similar, intercept here:
      /*
      e.preventDefault();
      submitBtn && (submitBtn.textContent = 'Sending...');
      submitBtn && (submitBtn.disabled = true);

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (res.ok) {
          form.reset();
          successEl && successEl.classList.add('visible');
        }
      }).finally(function () {
        submitBtn && (submitBtn.textContent = 'Send Message');
        submitBtn && (submitBtn.disabled = false);
      });
      */
    });
  });

  /* ============================================================
     5. CONTACT PAGE TABS
     ============================================================ */
  const contactTabs = document.querySelectorAll('.contact-tab');
  const formSections = document.querySelectorAll('.form-section[data-tab]');

  if (contactTabs.length > 0) {
    function switchTab(tabName) {
      contactTabs.forEach(function (tab) {
        tab.classList.toggle('active', tab.dataset.tab === tabName);
      });
      formSections.forEach(function (section) {
        section.style.display = section.dataset.tab === tabName ? 'block' : 'none';
      });
    }

    contactTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        switchTab(tab.dataset.tab);
        // Update URL hash without scrolling
        history.replaceState(null, '', '#' + tab.dataset.tab);
      });
    });

    // On load, check hash to set initial tab
    const hash = window.location.hash.replace('#', '');
    const validTabs = Array.from(contactTabs).map(t => t.dataset.tab);
    if (hash && validTabs.includes(hash)) {
      switchTab(hash);
    } else if (contactTabs[0]) {
      switchTab(contactTabs[0].dataset.tab);
    }
  }

  /* ============================================================
     6. ACTIVE NAV LINK
     ============================================================ */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav__links a, .nav__mobile a');

  navLinks.forEach(function (link) {
    const href = link.getAttribute('href');
    if (
      href === currentPath ||
      (currentPath === '' && href === 'index.html') ||
      (currentPath === 'index.html' && href === 'index.html')
    ) {
      link.classList.add('active');
    }
  });

  /* ============================================================
     7. SMOOTH SCROLL FOR ANCHOR LINKS
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height')) || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ============================================================
     8. HERO RELEASE CAROUSEL (homepage)
     ============================================================ */
  var carousel = document.querySelector('.hero-carousel');

  if (carousel) {
    var slides = Array.from(carousel.querySelectorAll('.hero-slide'));
    var dots   = Array.from(carousel.querySelectorAll('.hero-carousel__dots button'));
    var prevBtnHero = carousel.querySelector('.hero-carousel__arrow--prev');
    var nextBtnHero = carousel.querySelector('.hero-carousel__arrow--next');

    // A slide takes ~1s to settle (0.8s crossfade + the staggered copy),
    // so this is roughly 3.5s of reading time per release.
    var AUTOPLAY_MS = 4500;
    var current = 0;
    var timer = null;

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function goTo(index) {
      current = (index + slides.length) % slides.length;

      slides.forEach(function (slide, i) {
        var active = i === current;
        slide.classList.toggle('is-active', active);
        // aria-hidden must be absent (not "false") on the visible slide,
        // otherwise its focusable CTA is announced as hidden.
        if (active) {
          slide.removeAttribute('aria-hidden');
        } else {
          slide.setAttribute('aria-hidden', 'true');
        }
      });

      dots.forEach(function (dot, i) {
        dot.setAttribute('aria-selected', i === current ? 'true' : 'false');
      });

      preload(current + 1);
    }

    // Every slide after the first is lazy — warm the next one so the crossfade never
    // reveals a half-loaded image.
    function preload(index) {
      var next = slides[(index + slides.length) % slides.length];
      if (!next) return;
      next.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
        img.loading = 'eager';
      });
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function stop() {
      clearInterval(timer);
      timer = null;
    }

    function start() {
      if (timer || reducedMotion.matches) return;
      timer = setInterval(next, AUTOPLAY_MS);
    }

    // Restart the clock after a manual move, so the new slide gets a full turn
    function jump(fn) {
      return function () {
        stop();
        fn();
        start();
      };
    }

    nextBtnHero && nextBtnHero.addEventListener('click', jump(next));
    prevBtnHero && prevBtnHero.addEventListener('click', jump(prev));

    dots.forEach(function (dot, i) {
      dot.addEventListener('click', jump(function () { goTo(i); }));
    });

    // Pause while the visitor is reading or tabbing through
    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', function (e) {
      if (!carousel.contains(e.relatedTarget)) start();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); } else { start(); }
    });

    // Arrow keys, scoped to the carousel so they don't fight the lightbox
    carousel.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft')  { jump(prev)(); }
      if (e.key === 'ArrowRight') { jump(next)(); }
    });

    // Swipe — ignore mostly-vertical drags so the page still scrolls
    var touchX = 0;
    var touchY = 0;

    carousel.addEventListener('touchstart', function (e) {
      touchX = e.changedTouches[0].clientX;
      touchY = e.changedTouches[0].clientY;
    }, { passive: true });

    carousel.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        jump(dx < 0 ? next : prev)();
      }
    }, { passive: true });

    // Honour the preference if it's toggled after load
    reducedMotion.addEventListener('change', function () {
      if (reducedMotion.matches) { stop(); } else { start(); }
    });

    goTo(0);
    start();
  }

  /* ============================================================
     9. PICKER DIALOGS
     Native <dialog> handles Escape and focus; we add open/close
     wiring, backdrop-click to close, and the page scroll lock.
     ============================================================ */
  document.querySelectorAll('[data-picker-open]').forEach(function (trigger) {
    const picker = document.getElementById(trigger.dataset.pickerOpen);
    if (!picker || typeof picker.showModal !== 'function') return;

    trigger.addEventListener('click', function () {
      picker.showModal();
      document.body.style.overflow = 'hidden';
    });

    picker.addEventListener('close', function () {
      document.body.style.overflow = '';
    });

    picker.querySelectorAll('[data-picker-close], a[href]').forEach(function (el) {
      el.addEventListener('click', function () { picker.close(); });
    });

    // A click on the dialog itself (not its panel) landed on the backdrop
    picker.addEventListener('click', function (e) {
      if (e.target === picker) picker.close();
    });
  });

  /* ============================================================
     10. MERCH OPTIONS
     Colour / logo radios on the apparel cards. Each change swaps
     the photo (images/merch/<merch>-<colour>-<print>.webp), its alt
     text, and the prefilled WhatsApp message to match.
     ============================================================ */
  const PRINT_LABELS = { left: 'logo on the left chest', centre: 'logo centred on the chest' };
  // Bump with the ?v= on the photo srcs in apparel.html when prep-catalog.py is re-run.
  const MERCH_PHOTO_VERSION = '20261103';

  document.querySelectorAll('.merch-card[data-merch]').forEach(function (card) {
    const radios = card.querySelectorAll('.merch-opt input[type="radio"]');
    if (!radios.length) return;

    const photo = card.querySelector('.merch-card__photo');
    const cta = card.querySelector('.merch-card__cta');

    function picked(kind) {
      const input = card.querySelector('input[name$="-' + kind + '"]:checked');
      return input ? input.value : '';
    }

    function update() {
      const colour = picked('colour');
      const print = picked('print');
      const colourName = colour.charAt(0).toUpperCase() + colour.slice(1);

      photo.src = 'images/merch/' + card.dataset.merch + '-' + colour + '-' + print + '.webp?v=' + MERCH_PHOTO_VERSION;
      photo.alt = card.dataset.name + ' in ' + colour + ' with the ' + PRINT_LABELS[print];

      const text = 'Hi SterkOpad, I\'d like to order the ' + card.dataset.name +
        ' (' + card.dataset.price + ') in ' + colourName + ', ' + PRINT_LABELS[print] + '. Size: ';
      cta.href = 'https://wa.me/27605234596?text=' + encodeURIComponent(text);
    }

    radios.forEach(function (radio) { radio.addEventListener('change', update); });
    update();
  });

  /* ============================================================
     10. PRE-RELEASE LABELS
     Anything inside an element with data-release-date="YYYY-MM-DD" that
     carries data-prerelease-text shows that text until the release day
     (local midnight), then keeps its normal markup text. So a "Pre-Save
     Now" button becomes "Listen Now" on the day without a redeploy.
     ============================================================ */
  document.querySelectorAll('[data-release-date]').forEach(function (scope) {
    var parts = scope.getAttribute('data-release-date').split('-').map(Number);
    var release = new Date(parts[0], parts[1] - 1, parts[2]);
    if (isNaN(release) || new Date() >= release) return;

    scope.querySelectorAll('[data-prerelease-text]').forEach(function (el) {
      el.textContent = el.getAttribute('data-prerelease-text');
    });
    scope.querySelectorAll('[data-prerelease-label]').forEach(function (el) {
      el.setAttribute('aria-label', el.getAttribute('data-prerelease-label'));
    });
  });

})();
