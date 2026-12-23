/**
 * JB Consultancy — Cinematic Animations & Scroll Reveal Controller
 * Handles page loader curtain, IntersectionObserver reveals, and subtle GPU parallax.
 */
(function () {
  'use strict';

  function initAnimations() {
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var urlParams = new URLSearchParams(window.location.search);
    var skipLoader = urlParams.get('autostart') === '1' || prefersReduced;

    var loader = document.getElementById('page-loader');

    function revealInitialHero() {
      document.body.classList.add('is-loaded');
    }

    if (loader) {
      if (skipLoader) {
        loader.classList.add('is-dismissed');
        revealInitialHero();
      } else {
        window.setTimeout(function () {
          loader.classList.add('is-dismissed');
          revealInitialHero();
        }, 420);
      }
    } else {
      revealInitialHero();
    }

    // Scroll-triggered reveals via IntersectionObserver
    var revealTargets = document.querySelectorAll('.reveal-up, .reveal-image, .gold-rule-animate');

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealTargets.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -40px 0px'
        }
      );

      revealTargets.forEach(function (el) {
        observer.observe(el);
      });
    }

    // Subtle compositor-only parallax on elements with [data-parallax]
    if (!prefersReduced) {
      var parallaxElements = document.querySelectorAll('[data-parallax]');
      if (parallaxElements.length > 0) {
        var ticking = false;

        var updateParallax = function () {
          var scrollY = window.scrollY;
          var vh = window.innerHeight;

          parallaxElements.forEach(function (el) {
            var speed = parseFloat(el.getAttribute('data-parallax')) || 0.14;
            var rect = el.parentElement ? el.parentElement.getBoundingClientRect() : el.getBoundingClientRect();
            if (rect.bottom >= -100 && rect.top <= vh + 100) {
              var offset = Math.max(-42, Math.min(42, (scrollY - (rect.top + scrollY - vh * 0.5)) * speed * 0.18));
              el.style.transform = 'translate3d(0, ' + offset.toFixed(2) + 'px, 0)';
            }
          });
          ticking = false;
        };

        window.addEventListener(
          'scroll',
          function () {
            if (!ticking) {
              window.requestAnimationFrame(updateParallax);
              ticking = true;
            }
          },
          { passive: true }
        );
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnimations);
  } else {
    initAnimations();
  }
})();
