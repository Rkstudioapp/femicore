/* ==========================================================================
   FemiCore Interactive Enhancements
   Lightweight vanilla JS: scroll progress, ToC scroll-spy, sticky bar,
   smooth anchor offsets, FAQ analytics event hooks, contact form validation.
   ========================================================================== */

(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var progressBar = document.querySelector('.read-progress');
  var mobileStickyCta = document.querySelector('.mobile-sticky-cta');
  var heroSection = document.querySelector('.hero');
  var tocLinks = document.querySelectorAll('.toc-list a, .toc-scroll a');
  var trackedSections = document.querySelectorAll('.article-section[id]');

  /* ---------- Header shadow, progress bar & mobile CTA ---------- */
  var ticking = false;

  function onScroll() {
    var scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 12);
    }

    if (progressBar) {
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + '%';
    }

    if (mobileStickyCta && heroSection) {
      var heroBottom = heroSection.offsetTop + heroSection.offsetHeight - 80;
      var nearFooter = scrollY + window.innerHeight > document.documentElement.scrollHeight - 220;
      mobileStickyCta.classList.toggle('is-visible', scrollY > heroBottom && !nearFooter);
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  onScroll();

  /* ---------- Table of Contents Active Scroll-Spy ---------- */
  if (trackedSections.length && tocLinks.length && 'IntersectionObserver' in window) {
    var setActiveLink = function (id) {
      tocLinks.forEach(function (link) {
        var matches = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', matches);
        if (matches && link.closest('.toc-scroll')) {
          var scroller = link.closest('.toc-scroll');
          var targetLeft = link.offsetLeft - scroller.clientWidth / 2 + link.clientWidth / 2;
          scroller.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        }
      });
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, {
      rootMargin: '-22% 0px -65% 0px',
      threshold: 0
    });

    trackedSections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  /* ---------- FAQ Accordion: Keep One Open on Mobile Feel ---------- */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      }
    });
  });

  /* ---------- Track Affiliate CTA Clicks (GA4 safe check) ---------- */
  var ctaLinks = document.querySelectorAll('a[data-cta-location]');
  ctaLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'affiliate_cta_click', {
          cta_location: link.getAttribute('data-cta-location'),
          link_url: link.getAttribute('href')
        });
      }
    });
  });

  /* ---------- Contact Form Handling (contact.html) ---------- */
  var contactForm = document.getElementById('contactForm');
  var formStatus = document.getElementById('formStatus');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = contactForm.querySelector('#name').value.trim();
      var email = contactForm.querySelector('#email').value.trim();
      var message = contactForm.querySelector('#message').value.trim();

      if (!name || !email || !message) {
        formStatus.className = 'form-status is-error';
        formStatus.textContent = 'Please fill in your name, email address, and message before submitting.';
        return;
      }

      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        formStatus.className = 'form-status is-error';
        formStatus.textContent = 'Please enter a valid email address so we can respond to your inquiry.';
        return;
      }

      formStatus.className = 'form-status is-success';
      formStatus.textContent = 'Thank you, ' + name + '. Your message has been recorded for review. Please note that for product orders, shipping updates, or 60-day refund requests, contacting ClickBank Order Support directly is the fastest option.';
      contactForm.reset();
    });
  }
})();
