/**
 * JB Consultancy — Navigation & Sticky Header Controller
 * Handles sticky header transition, active link sync, mobile drawer, and smooth anchor scrolling.
 */
(function () {
  'use strict';

  function initNavigation() {
    var header = document.getElementById('site-header');
    var mobileToggle = document.getElementById('mobile-nav-toggle');
    var mobileDrawer = document.getElementById('mobile-nav-drawer');
    var body = document.body;

    // 1. Sticky header scroll state
    function updateHeaderScroll() {
      if (!header) return;
      var alwaysSolid = header.getAttribute('data-header-mode') === 'solid';
      if (alwaysSolid || window.scrollY > 36) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    updateHeaderScroll();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });

    // 2. Mobile drawer toggle
    function setDrawerState(open) {
      if (!mobileToggle || !mobileDrawer) return;
      mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');

      if (open) {
        mobileDrawer.classList.add('is-open');
        body.style.overflow = 'hidden';
      } else {
        mobileDrawer.classList.remove('is-open');
        body.style.overflow = '';
      }
    }

    if (mobileToggle && mobileDrawer) {
      mobileToggle.addEventListener('click', function () {
        var isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
        setDrawerState(!isExpanded);
      });

      var drawerLinks = mobileDrawer.querySelectorAll('a');
      drawerLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          setDrawerState(false);
        });
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
          setDrawerState(false);
          mobileToggle.focus();
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth >= 992 && mobileDrawer.classList.contains('is-open')) {
          setDrawerState(false);
        }
      });
    }

    // 3. Smooth scrolling for same-page hash anchors
    var anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        var href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        var target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        var headerHeight = header ? header.offsetHeight : 78;
        var targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;
        var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: prefersReduced ? 'auto' : 'smooth'
        });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
})();
